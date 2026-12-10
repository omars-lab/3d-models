// A `parts:` item: ready-made meshes printed as one object, each part in its own color
// (print-infrastructure backlog item 1, D-133). The brick-figure shirt test is the first user: an
// OpenSCAD base with emblem pockets and the inlay that fills them, modelled in place.
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseManifest, resolveManifestItems } from "./compose.js";
import { assembleCoasters, layOutCoasters, stagePartsItem } from "./coaster.js";
import { buildAmsSlotMap } from "../ams.js";
import { stlBounds, stlToIndexedMesh } from "../mesh.js";

/** One ASCII triangle whose corners start at (x, y): two of these at different spots stand in for a
 *  base and an inlay that must keep their own coordinates. */
function tri(x: number, y: number): string {
  return [
    "solid t",
    "facet normal 0 0 1",
    "outer loop",
    `vertex ${x} ${y} 0`,
    `vertex ${x + 1} ${y} 0`,
    `vertex ${x} ${y + 1} 1`,
    "endloop",
    "endfacet",
    "endsolid t",
    "",
  ].join("\n");
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const BASE = tri(0, 0);
const INLAY = tri(10, 5);

describe("parseManifest — a `parts:` item", () => {
  const recipe = (...lines: string[]) => ["items:", ...lines].join("\n");
  const part = (stl: string, extra = "") => `      - { stl: ${stl}, sha256: ${"a".repeat(64)}${extra} }`;

  it("takes a list of pinned meshes, colored or in the plate default", () => {
    const m = parseManifest(recipe("  - parts:", part("a.stl", ", region: base"), part("b.stl", ', region: emblem, palette: Black, hex: "#000000"')));
    expect((m.items[0] as { parts: unknown[] }).parts).toHaveLength(2);
  });

  it("refuses a palette without its hex, a bad hex, a repeated region and an unknown key", () => {
    expect(() => parseManifest(recipe("  - parts:", part("a.stl", ", palette: Black")))).toThrow(/together/);
    expect(() => parseManifest(recipe("  - parts:", part("a.stl", ", palette: Black, hex: black")))).toThrow(/#RRGGBB/);
    expect(() => parseManifest(recipe("  - parts:", part("a.stl", ", region: x"), part("b.stl", ", region: x")))).toThrow(/already another part/);
    expect(() => parseManifest(recipe("  - parts:", part("a.stl", ", scale: 2")))).toThrow(/unknown key/);
  });

  it("refuses an empty list, a path out of the repo, and item fields that render or scale", () => {
    expect(() => parseManifest(recipe("  - parts: []"))).toThrow(/non-empty/);
    expect(() => parseManifest(recipe("  - parts:", part("../x.stl")))).toThrow(/inside this repo/);
    expect(() => parseManifest(recipe("  - parts:", part("a.stl"), "    filament: 1"))).toThrow(/cannot also carry `filament:`/);
  });
});

describe("resolveManifestItems + stagePartsItem — the parts keep one frame", () => {
  const profile = { settings: "X2D;0.20 Std", filament: "PLA Basic" };
  const root = mkdtempSync(join(tmpdir(), "parts-item-"));
  mkdirSync(join(root, "src"), { recursive: true });
  writeFileSync(join(root, "src", "base.stl"), BASE);
  writeFileSync(join(root, "src", "inlay.stl"), INLAY);
  const item = (hex = "#000000") => ({
    parts: [
      { stl: "src/base.stl", sha256: sha(BASE), region: "base" },
      { stl: "src/inlay.stl", sha256: sha(INLAY), region: "emblem", palette: "Black", hex },
    ],
    label: "SHIRT",
  });

  it("pins every file, and a changed color is another recipe", async () => {
    const [a, b, again] = await resolveManifestItems([item(), item("#111111"), item()], "ref", profile, root);
    expect(a!.partFiles).toHaveLength(2);
    expect(a!.sourceAtRef).toBe("3d-models:src/base.stl+src/inlay.stl");
    expect(b!.iteration).not.toBe(a!.iteration);
    expect(again!.iteration).toBe(a!.iteration);
  });

  it("refuses a part whose file changed", async () => {
    const bad = item();
    bad.parts[1]!.sha256 = "b".repeat(64);
    await expect(resolveManifestItems([bad], "ref", profile, root)).rejects.toThrow(/parts\[1\].*not the b{64}/);
  });

  it("stages the meshes unmoved, and the assembly gives each its own slot in one object", async () => {
    const [r] = await resolveManifestItems([item()], "ref", profile, root);
    const scratch = mkdtempSync(join(tmpdir(), "parts-stage-"));
    const sidecar = stagePartsItem(r!, scratch);
    const dir = join(scratch, r!.iteration);
    expect(readFileSync(join(dir, "emblem.stl"), "utf8")).toBe(INLAY);
    expect(stlBounds(join(dir, "emblem.stl")).min).toEqual([10, 5, 0]); // not recentred

    const map = buildAmsSlotMap([{ ...sidecar, coaster: r!.iteration }], { defaultFilament: "PLA Basic" });
    const [obj, ...rest] = assembleCoasters(
      [{ entry: r!.entry, count: 1, displayName: sidecar.coaster, key: r!.iteration, parts: sidecar.parts, meshFor: (s) => stlToIndexedMesh(join(dir, s)) }],
      map,
    );
    expect(rest).toHaveLength(0);
    expect(obj!.bodies.map((b) => [b.region, b.extruder])).toEqual([
      ["base", 1],
      ["emblem", 2],
    ]);
  });
});

describe("layOutCoasters", () => {
  const box = (x0: number, y0: number, x1: number, y1: number, z0 = 0) => ({
    vertices: [x0, y0, z0, x1, y0, z0, x1, y1, z0 + 1, x0, y1, z0 + 1],
    triangles: [0, 1, 2, 0, 2, 3],
  });
  const bed = { name: "x2d", x: 256, y: 256, x0: 20.5, label: "test bed" };

  it("pulls apart objects that share a frame, and keeps an inlay in its base", () => {
    // brick-figures-1: the hat strip and the shirt base both start at 0,0.
    const coasters = [
      { name: "seats", bodies: [{ region: "seats", name: "s", extruder: 1, mesh: box(0, 0, 91.4, 20.4) }] },
      {
        name: "shirt",
        bodies: [
          { region: "plate", name: "p", extruder: 1, mesh: box(0, 0, 113, 43.8) },
          { region: "emblem", name: "e", extruder: 2, mesh: box(4.3, 12.2, 107.8, 38.6, 1.2) },
        ],
      },
    ];
    const at = layOutCoasters(coasters, bed);
    const xs = (m: { vertices: number[] }) => m.vertices.filter((_, i) => i % 3 === 0);
    const ys = (m: { vertices: number[] }) => m.vertices.filter((_, i) => i % 3 === 1);
    const seats = coasters[0]!.bodies[0]!.mesh;
    const base = coasters[1]!.bodies[0]!.mesh;
    const inlay = coasters[1]!.bodies[1]!.mesh;
    // Side by side would be 214 mm wide: fits, so one row, no overlap, the spare room shared out:
    // 10 to 25 mm apart.
    const apart = Math.min(...xs(base)) - Math.max(...xs(seats));
    expect(apart).toBeGreaterThanOrEqual(10);
    expect(apart).toBeLessThanOrEqual(25);
    // The inlay moved with its base: still 4.3 mm in from the base's left edge.
    expect(Math.min(...xs(inlay)) - Math.min(...xs(base))).toBeCloseTo(4.3, 5);
    expect(Math.min(...ys(inlay)) - Math.min(...ys(base))).toBeCloseTo(12.2, 5);
    // Every piece is where both nozzles reach (x 20.5 to 256), the group centred across that.
    for (const m of [seats, base, inlay]) {
      expect(Math.min(...xs(m))).toBeGreaterThanOrEqual(20.5);
      expect(Math.max(...xs(m))).toBeLessThanOrEqual(256);
    }
    expect(Math.min(...xs(seats)) - 20.5).toBeCloseTo(256 - Math.max(...xs(base)), 5);
    expect(at).toHaveLength(2);
  });

  it("starts a new row when the next piece would run off the bed, and refuses what cannot fit", () => {
    const wide = () => ({ name: "w", bodies: [{ region: "r", name: "r", extruder: 1, mesh: box(0, 0, 150, 40) }] });
    const two = [wide(), wide()];
    const at = layOutCoasters(two, bed);
    const [first, second] = [at[0]!, at[1]!];
    // Two 40 mm rows on a 256 mm bed: the spare room spreads them the most allowed, 25 mm apart.
    expect(second.y - first.y).toBeCloseTo(65, 5);
    expect(second.x).toBeCloseTo(first.x, 5);
    expect(() => layOutCoasters([wide(), wide(), wide(), wide(), wide(), wide()], bed)).toThrow(/the bed has 235.5 × 256 that every nozzle reaches/);
  });

  it("keeps every piece right of the X2D's second-nozzle limit (x0 = 20.5)", () => {
    const wide = () => ({ name: "w", bodies: [{ region: "r", name: "r", extruder: 1, mesh: box(0, 0, 110, 40) }] });
    const at = layOutCoasters([wide(), wide()], bed);
    // Two 110 mm pieces and a 10 mm gap make 230 mm: they fit beside each other only right of 20.5.
    expect(at[0]!.y).toBeCloseTo(at[1]!.y, 5);
    expect(at[0]!.x).toBeGreaterThanOrEqual(20.5);
  });
});
