import { describe, expect, it } from "vitest";
import { bedFromProfile, checkPlacement, parseArea, pieceBoxes, plateOffset, towerFromProject, towerSpot, type PieceBox, type PrinterBed } from "./placement.js";

// The X2D's numbers, as its Studio profile gives them (Bambu Lab X2D 0.4 nozzle.json).
const X2D: PrinterBed = bedFromProfile("Bambu Lab X2D 0.4 nozzle", {
  printable_area: ["0x0", "256x0", "256x256", "0x256"],
  printable_height: "261",
  extruder_printable_area: ["0x0,256x0,256x256,0x256", "20.5x0,256x0,256x256,20.5x256"],
});

const piece = (name: string, min: [number, number, number], max: [number, number, number], slots = [1]): PieceBox => ({ name, min, max, slots });

/** A unit cube object, and a plate placing it with the given item transforms. */
function plate(items: string[], components = false): Map<string, string> {
  const cube = `<object id="1" type="model"><mesh><vertices>${[0, 1]
    .flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => `<vertex x="${x * 10}" y="${y * 10}" z="${z * 10}"/>`)))
    .join("")}</vertices></mesh></object>`;
  const root = components
    ? `<model><resources><object id="2"><components><component p:path="/3D/Objects/o.model" objectid="1" transform="1 0 0 0 1 0 0 0 1 5 0 0"/></components></object></resources><build>${items.map((t) => `<item objectid="2" transform="${t}"/>`).join("")}</build></model>`
    : `<model><resources>${cube}</resources><build>${items.map((t) => `<item objectid="1" transform="${t}"/>`).join("")}</build></model>`;
  const m = new Map([["/3D/3dmodel.model", root]]);
  if (components) m.set("/3D/Objects/o.model", `<model><resources>${cube}</resources></model>`);
  return m;
}

describe("parseArea", () => {
  it("reads both shapes Studio writes", () => {
    expect(parseArea(["0x0", "256x0", "256x256", "0x256"])).toEqual([0, 0, 256, 256]);
    expect(parseArea("20.5x0,256x0,256x256,20.5x256")).toEqual([20.5, 0, 256, 256]);
  });
  it("throws on something that is not an area", () => {
    expect(() => parseArea("")).toThrow(/bed area/);
  });
});

describe("pieceBoxes", () => {
  it("applies the item's move", () => {
    const [b] = pieceBoxes(plate(["1 0 0 0 1 0 0 0 1 100 50 0"]), "");
    expect(b!.min).toEqual([100, 50, 0]);
    expect(b!.max).toEqual([110, 60, 10]);
  });
  it("applies a quarter turn to every vertex, not just the box", () => {
    // 90° about z: x' = -y, y' = x
    const [b] = pieceBoxes(plate(["0 1 0 -1 0 0 0 0 1 100 100 0"]), "");
    expect(b!.min.map(Math.round)).toEqual([90, 100, 0]);
    expect(b!.max.map(Math.round)).toEqual([100, 110, 10]);
  });
  it("follows a component into another model file, then the item", () => {
    const [b] = pieceBoxes(plate(["1 0 0 0 1 0 0 0 1 100 0 0"], true), "");
    expect(b!.min).toEqual([105, 0, 0]);
  });
  it("leaves a support blocker part out of the piece's box (a blocker placed low reads as no sink)", () => {
    const m = plate(["1 0 0 0 1 0 0 0 1 100 0 0"], true);
    // A second component: a blocker cube that reaches 5 mm below the piece's floor.
    m.set("/3D/3dmodel.model", m.get("/3D/3dmodel.model")!.replace(
      "</components>",
      '<component p:path="/3D/Objects/o.model" objectid="9" transform="1 0 0 0 1 0 0 0 1 0 0 -5"/></components>',
    ));
    m.set("/3D/Objects/o.model", m.get("/3D/Objects/o.model")!.replace(
      "</resources>",
      '<object id="9" type="model"><mesh><vertices><vertex x="0" y="0" z="0"/><vertex x="2" y="2" z="2"/></vertices></mesh></object></resources>',
    ));
    const blocker = `<config><object id="2"><metadata key="name" value="K"/><part id="1" subtype="normal_part"></part><part id="9" subtype="support_blocker"></part></object></config>`;
    expect(pieceBoxes(m, blocker)[0]!.min[2]).toBe(0);
    expect(pieceBoxes(m, "")[0]!.min[2]).toBe(-5); // the control: counted as geometry, it sinks
  });
  it("takes names and filament slots from the model settings", () => {
    const settings = `<config><object id="1"><metadata key="name" value="CAP"/><part id="1"><metadata key="extruder" value="2"/></part></object></config>`;
    const [b] = pieceBoxes(plate(["1 0 0 0 1 0 0 0 1 0 0 0"]), settings);
    expect(b!.name).toBe("CAP");
    expect(b!.slots).toEqual([2]);
  });
});

describe("the prime tower", () => {
  const pieces = [piece("A", [30, 30, 0], [240, 190, 20])];
  it("goes in the back-right, where both nozzles reach, clear of the pieces", () => {
    const t = towerSpot(pieces, X2D, 35)!;
    expect(t.x + t.width).toBeLessThanOrEqual(256 - 5);
    expect(t.x).toBeGreaterThanOrEqual(20.5);
    expect(t.y).toBeGreaterThanOrEqual(190 + 5);
  });
  it("has no spot when the pieces fill the bed", () => {
    expect(towerSpot([piece("ALL", [0, 0, 0], [256, 256, 5])], X2D, 35)).toBeNull();
  });
  it("is refused in the strip only the left nozzle reaches (the template's corner, brick-figures-1)", () => {
    const out = checkPlacement(X2D.printer, X2D, pieces, { x: 15, y: 200, width: 35, depth: 50 });
    expect(out.some((f) => !f.ok && /prime tower .*outside the area both nozzles reach/.test(f.line))).toBe(true);
  });
  it("is refused on top of a piece", () => {
    const out = checkPlacement(X2D.printer, X2D, pieces, { x: 100, y: 100, width: 35, depth: 50 });
    expect(out.some((f) => !f.ok && /overlaps A/.test(f.line))).toBe(true);
  });
  it("passes a spot Studio chose itself near the back (phones-01: y 209.9), judged to the back edge", () => {
    const out = checkPlacement(X2D.printer, X2D, [piece("A", [30, 30, 0], [150, 150, 5])], { x: 165, y: 209.883, width: 35, depth: 50 });
    expect(out.every((f) => f.ok)).toBe(true);
  });
  it("is read from the project only for a multi-filament plate with the tower on", () => {
    const cfg = { filament_colour: ["#1", "#2"], enable_prime_tower: "1", wipe_tower_x: ["165"], wipe_tower_y: ["209.9"], prime_tower_width: "35" };
    expect(towerFromProject(cfg)).toMatchObject({ x: 165, y: 209.9, width: 35 });
    expect(towerFromProject({ ...cfg, filament_colour: ["#1"] })).toBeNull();
  });
});

describe("checkPlacement", () => {
  it("refuses a file that names no printer: Studio would open it on a stand-in bed", () => {
    const [f] = checkPlacement("", X2D, [piece("A", [30, 30, 0], [40, 40, 5])]);
    expect(f!.ok).toBe(false);
    expect(f!.line).toMatch(/names no printer/);
  });
  it("refuses an unknown printer rather than guessing a bed", () => {
    expect(checkPlacement("Mystery", null, [])[0]!.ok).toBe(false);
  });
  it("passes pieces inside the bed", () => {
    const out = checkPlacement(X2D.printer, X2D, [piece("A", [30, 30, 0], [240, 240, 20])]);
    expect(out).toHaveLength(1);
    expect(out[0]!.ok).toBe(true);
  });
  it("names the piece and how far past the edge it is", () => {
    const out = checkPlacement(X2D.printer, X2D, [piece("FIG-HAND-L", [250, 100, 0], [262.1, 110, 10])]);
    expect(out[0]!.ok).toBe(false);
    expect(out[0]!.line).toContain("FIG-HAND-L");
    expect(out[0]!.line).toContain("6.1 mm past the right edge");
  });
  it("refuses a piece taller than the printer", () => {
    expect(checkPlacement(X2D.printer, X2D, [piece("T", [30, 30, 0], [40, 40, 270])])[0]!.line).toMatch(/too tall/);
  });
  it("refuses a piece that floats above the bed", () => {
    expect(checkPlacement(X2D.printer, X2D, [piece("F", [30, 30, 1.2], [40, 40, 5])])[0]!.line).toMatch(/floats 1.2 mm/);
  });
  it("on a two-filament plate, refuses a piece the second nozzle cannot reach", () => {
    const out = checkPlacement(X2D.printer, X2D, [piece("A", [12, 30, 0], [30, 40, 5], [1]), piece("B", [100, 30, 0], [120, 40, 5], [2])]);
    expect(out.filter((f) => !f.ok).map((f) => f.line).join()).toMatch(/A .*both nozzles reach/);
  });
  it("on a one-filament plate, lets a piece use the strip only one nozzle reaches", () => {
    expect(checkPlacement(X2D.printer, X2D, [piece("A", [5, 30, 0], [30, 40, 5], [1])])[0]!.ok).toBe(true);
  });
  it("refuses a file with no pieces", () => {
    expect(checkPlacement(X2D.printer, X2D, [])[0]!.line).toMatch(/no pieces/);
  });
  it("judges a piece on bed 2 on its own bed, one bed and a fifth to the right (fixture-03-11100)", () => {
    const second = { ...piece("B", [499 - 20, 50, 0], [499, 70, 5]), plate: 2 };
    expect(checkPlacement(X2D.printer, X2D, [piece("A", [30, 30, 0], [40, 40, 5]), second])[0]!.ok).toBe(true);
    expect(plateOffset(2, 2, X2D)).toEqual([256 * 1.2, -0]);
    expect(plateOffset(3, 4, X2D)).toEqual([0, -256 * 1.2]);
  });
  it("ignores float noise at an edge", () => {
    expect(checkPlacement(X2D.printer, X2D, [piece("A", [0, 0, -0.001], [256.005, 10, 5])])[0]!.ok).toBe(true);
  });
});
