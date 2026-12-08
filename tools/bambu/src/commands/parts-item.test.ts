// A `parts:` item: ready-made meshes printed as one object, each part in its own color
// (print-infrastructure backlog item 1, D-133). The brick-figure shirt test is the first user: an
// OpenSCAD base with emblem pockets and the inlay that fills them, modelled in place.
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseManifest, resolveManifestItems } from "./compose.js";
import { assembleCoasters, stagePartsItem } from "./coaster.js";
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
