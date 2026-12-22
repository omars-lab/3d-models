import { describe, expect, it } from "vitest";
import { checkLayerRanges, layerRangesMissing, layerRangesXml, layerTopsByObject, scaleLayerRanges } from "./layer-ranges.js";
import { parseManifest } from "./commands/compose.js";

// The maker's A (Foil Balloon A - Cord Hole.3mf): 0.16, 0.12, then 0.08 mm to the top.
const A = [
  { from_mm: 15.8, to_mm: 16.354, layer_mm: 0.16 },
  { from_mm: 16.354, to_mm: 16.764, layer_mm: 0.12 },
  { from_mm: 16.764, to_mm: 28.84, layer_mm: 0.08 },
];

describe("checkLayerRanges", () => {
  it("takes the maker's ranges", () => {
    expect(checkLayerRanges(A, "items[0]")).toEqual(A);
  });
  it("refuses an empty list, an upside-down range, an overlap, a height out of range and a stray key", () => {
    expect(() => checkLayerRanges([], "w")).toThrow(/must be a list/);
    expect(() => checkLayerRanges([{ from_mm: 5, to_mm: 4, layer_mm: 0.1 }], "w")).toThrow(/not above/);
    expect(() => checkLayerRanges([A[0], { from_mm: 16, to_mm: 17, layer_mm: 0.1 }], "w")).toThrow(/inside the range before/);
    expect(() => checkLayerRanges([{ from_mm: 1, to_mm: 2, layer_mm: 0.06 }], "w")).toThrow(/from 0.08 to 0.28/);
    expect(() => checkLayerRanges([{ from_mm: 1, to_mm: 2, layer_mm: 0.1, z: 1 }], "w")).toThrow(/not a range setting/);
  });
  it("is refused on a bkr item, and parsed on an stl item", () => {
    const head = 'profile: { settings: "m;p", filament: "f" }\nitems:\n';
    const ranges = "    layer_ranges: [{ from_mm: 1, to_mm: 2, layer_mm: 0.08 }]\n";
    expect(() => parseManifest(`${head}  - bkr: "bikar:patterns/x.bkr"\n${ranges}`)).toThrow(/only an `stl:` item takes `layer_ranges:`/);
    const m = parseManifest(`${head}  - stl: .bambu/imports/a.stl\n    sha256: ${"a".repeat(64)}\n    no_id: "x"\n${ranges}`);
    expect((m.items[0] as { layer_ranges?: unknown }).layer_ranges).toEqual([{ from_mm: 1, to_mm: 2, layer_mm: 0.08 }]);
  });
});

describe("scaleLayerRanges", () => {
  it("scales heights by z, not the layer height", () => {
    expect(scaleLayerRanges([A[0]!], 0.6)).toEqual([{ from_mm: 9.48, to_mm: 9.812, layer_mm: 0.16 }]);
  });
});

// model_settings.config lists objects by id; 3dmodel.model's build lists them in Studio's load order.
const settings = (objs: [number, string][]) =>
  `<config>\n${objs.map(([id, n]) => `  <object id="${id}">\n    <metadata key="name" value="${n}"/>\n    <part id="${id - 1}">\n      <metadata key="name" value="${n}"/>\n    </part>\n  </object>\n`).join("")}</config>`;
const model = (ids: number[]) => `<model><resources/><build>\n${ids.map((id) => `  <item objectid="${id}" printable="1"/>\n`).join("")}</build></model>`;

describe("layerRangesXml", () => {
  it("keys each object by its 1-based place in the model's build, not its 3MF id or its place in model_settings", () => {
    // garland-sara-1, 2026-12-20: keyed by model_settings order, letters got each other's ranges.
    const xml = layerRangesXml(
      model([2, 4, 6]),
      settings([[2, "it-d.stl"], [6, "it-a.stl"], [4, "it-y.stl"]]),
      new Map([["it-a.stl", [A[0]!]]]),
    );
    expect(xml).toContain('<object id="3">');
    expect(xml).not.toContain('<object id="2">');
    expect(xml).toContain('<range min_z="15.8" max_z="16.354">');
    expect(xml).toContain('<option opt_key="layer_height">0.16</option>');
  });
  it("gives every copy of a piece its ranges", () => {
    const xml = layerRangesXml(model([2, 4]), settings([[2, "it-a.stl"], [4, "it-a.stl"]]), new Map([["it-a.stl", A]]));
    expect(xml.match(/<object id=/g)).toHaveLength(2);
  });
  it("refuses a name the plate does not hold, and a build item with no settings", () => {
    expect(() => layerRangesXml(model([2]), settings([[2, "it-d.stl"]]), new Map([["it-x.stl", A]]))).toThrow(/no object named it-x.stl/);
    expect(() => layerRangesXml(model([2, 4]), settings([[2, "it-d.stl"]]), new Map())).toThrow(/build item 4/);
  });
});

// A G-code with three objects, two copies of it-a: a fine one steps 0.2 to 1.0 then 0.08 to 1.4; the rest stay at 0.2.
const info = `<object identify_id="47" name="it-a.stl" skipped="false" />\n<object identify_id="58" name="it-d.stl" skipped="false" />\n<object identify_id="69" name="it-a.stl" skipped="false" />`;
function gcode(...fineFor: string[]): string {
  const lines: string[] = [];
  const zs = [0.2, 0.4, 0.6, 0.8, 1.0, 1.08, 1.16, 1.24, 1.32, 1.4];
  for (const z of zs) {
    lines.push(`; Z_HEIGHT: ${z}`);
    for (const id of ["47", "58", "69"]) {
      if (fineFor.includes(id) || Math.round(z * 100) % 20 === 0) lines.push(`; start printing object, unique label id: ${id}`);
    }
  }
  return lines.join("\n");
}

describe("layerRangesMissing: the read-back from the G-code", () => {
  const want = [{ name: "it-a.stl", ranges: [{ from_mm: 1.0, to_mm: 1.4, layer_mm: 0.08 }] }];
  it("PASS: the piece with ranges prints its fine layers, the other none", () => {
    expect(layerRangesMissing(layerTopsByObject(gcode("47", "69"), info), want, 0.2)).toEqual([]);
  });
  it("FAIL: the ranges landed on the wrong object, as a wrong id in the XML would put them", () => {
    const problems = layerRangesMissing(layerTopsByObject(gcode("58", "69"), info), want, 0.2);
    expect(problems).toContain("it-a.stl (object 47): no 0.08 mm layer between 1 and 1.4 mm");
    expect(problems.some((p) => p.startsWith("it-d.stl (object 58): 5 layer(s) finer"))).toBe(true);
  });
  it("FAIL: two letters with overlapping bands got each other's ranges, which a check by height alone would pass", () => {
    // R's 0.08 band from 1.0, T's from 1.2, both to 1.4: T printed R's (fine from 1.0), R printed T's (fine from 1.2).
    // 0.2 mm tops up to the band's start, then 0.08 mm to 1.4 (to 0.01 mm, as the G-code writes them).
    const r2 = (z: number) => Math.round(z * 100) / 100;
    const zs = (from: number) => [
      ...Array.from({ length: Math.round(from / 0.2) }, (_, i) => r2(0.2 * (i + 1))),
      ...Array.from({ length: Math.round((1.4 - from) / 0.08) }, (_, i) => r2(from + 0.08 * (i + 1))),
    ];
    const g = [...new Set([...zs(1.0), ...zs(1.2)])].sort((a, b) => a - b).flatMap((z) => [
      `; Z_HEIGHT: ${z}`,
      ...(zs(1.2).includes(z) ? ["; start printing object, unique label id: 1"] : []),
      ...(zs(1.0).includes(z) ? ["; start printing object, unique label id: 2"] : []),
    ]);
    const twoInfo = `<object identify_id="1" name="it-r.stl" skipped="false" />\n<object identify_id="2" name="it-t.stl" skipped="false" />`;
    const problems = layerRangesMissing(layerTopsByObject(g.join("\n"), twoInfo), [
      { name: "it-r.stl", ranges: [{ from_mm: 1.0, to_mm: 1.4, layer_mm: 0.08 }] },
      { name: "it-t.stl", ranges: [{ from_mm: 1.2, to_mm: 1.4, layer_mm: 0.08 }] },
    ], 0.2);
    expect(problems).toEqual([
      "it-r.stl (object 1): its fine layers begin at 1.2 mm, not at its range's 1 mm",
      "it-t.stl (object 2): its fine layers begin at 1 mm, not at its range's 1.2 mm",
    ]);
  });

  it("FAIL: one of two copies missed its ranges, which a check by name would pass", () => {
    expect(layerRangesMissing(layerTopsByObject(gcode("69"), info), want, 0.2)).toEqual([
      "it-a.stl (object 47): no 0.08 mm layer between 1 and 1.4 mm",
    ]);
  });
});
