// `bambu slice coaster <plate.yaml>` — a multi-filament COLOR plate for the X2D AMS.
//
// A subverb of the `slice` command group, sibling to `slice compose`. Where `compose` renders each item
// as one solid (`--format stl`) and hands the loose STLs to BambuStudio's `--arrange 1 --export-3mf`,
// a COLOR plate cannot: a coaster's base/straps/border must stay coincident to register as ONE coaster
// (K10, plate-composer-design.md §12), and the headless CLI has no flag to assign an object to an AMS
// slot — the assignment must be baked into the INPUT 3MF (#9666). So this verb:
//   1. renders each item with `bikar render --format parts` → one STL per region body + a sidecar
//      tagging each body with its palette name + hex (bikar #215);
//   2. maps palette name → logical AMS slot across the whole plate (src/ams.ts, D-075);
//   3. ASSEMBLES the multi-part 3MF directly (src/threemf-assemble.ts) — each coaster one object, its
//      region bodies parts carrying `<metadata key="extruder">`, root `Application=BambuStudio-<ver>`;
//   4. VERIFIES geometry headless on a TAG-STRIPPED copy (the versioned tag SIGSEGVs the headless
//      slicer — docs/issues/coaster-3mf-filament-shape-and-export-hang.md §1), and leaves the color
//      check to a GUI load (`bambu slice open`), which the pivot doc §4 shows is the only honest signal.
//
// It reuses `compose.ts`'s manifest parse + item resolution (the D-072 iteration key: an item is the
// geometry half, so a coaster reprinted from either verb derives the SAME it-<sha12> and nothing forks),
// the bed-fit pre-check, and the record scaffolder. It NEVER dispatches — that is `print send`, owner-gated.

import { Command } from "commander";
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, isAbsolute, join, resolve } from "node:path";
import { runWithTimeout, ev } from "../log.js";
import { locateStudio, probeStudio } from "../backends/studio-cli.js";
import { locateBikarCli, bikarDir, bikarHead } from "../backends/bikar.js";
import {
  parseManifest,
  resolveBed,
  bedFitPrecheck,
  resolveManifestItems,
  itemRenderFlags,
  bedMapPathFor,
  injectObjectSettings,
  type Bed,
  type PartFootprint,
  type PlateManifest,
  type ResolvedItem,
} from "./compose.js";
import {
  buildAmsSlotMap,
  extruderForRegion,
  DEFAULT_AMS_SLOTS,
  type CoasterPartsSidecar,
  type AmsSlotMap,
  type FilamentDefaults,
} from "../ams.js";
import {
  buildThreeMfMembers,
  writeThreeMf,
  stripApplicationTag,
  type AssemblyCoaster,
} from "../threemf-assemble.js";
import { stlToIndexedMesh, stlBounds, footprint, type Bounds, type IndexedMesh } from "../mesh.js";
import { prepareSlicePresets } from "./slice.js";
import { scaffoldRecord, type ScaffoldObject } from "../records.js";
import { platesDir, repoRoot } from "../paths.js";
import { applyRecipePresets, loadProjectTemplate, widenProjectSettings, type RecipePreset } from "../project-settings.js";
import { flattenPreset, studioPresetLookup } from "../preset-chain.js";
import { resolvePresetList } from "./slice.js";

/** The recipe's presets with their chains and each level's own keys, for `applyRecipePresets`. */
function recipePresets(settings: string, filament: string, studioBin: string): RecipePreset[] {
  const root = profilesRootFor(studioBin);
  if (!root) throw new Error("Bambu Studio's profiles were not found");
  const lookup = studioPresetLookup(root);
  const out: RecipePreset[] = [];
  for (const [value, kind] of [[settings, "settings"], [filament, "filament"]] as const) {
    for (const path of resolvePresetList(value, kind, studioBin).split(";").filter(Boolean)) {
      const flat = flattenPreset(path, lookup);
      const levels = flat.chain.map((name, i) => {
        const file = i === 0 ? path : lookup(name, flat.type);
        if (!file) throw new Error(`preset "${name}" in ${flat.chain[0]}'s chain was not found`);
        return JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
      });
      out.push({ type: flat.type, chain: flat.chain, levels });
    }
  }
  return out;
}
import { reportPlacement } from "./plate-checks.js";
import { loadPrinterBed, pieceBoxes, profilesRootFor, towerSpot } from "../placement.js";
import { previewPathFor } from "../threemf.js";
import { svgRenderArgs, composeColorPreview, checkDrawing } from "../color-preview.js";

// **Default:** the plate's slot-1 filament — the material every color slot reuses and the id that keeps
// each slot off the external spool (a non-empty product id, §6). PLA / GFA00 (Bambu PLA Basic) / white.
// Resolving the id + color from the actual `profile.filament` preset JSON is a follow-up; a wrong id
// would only mis-label slot 1's product, not mis-assign a region (the region→slot map is exact). (D-075.)
const DEFAULT_FILAMENT: FilamentDefaults = { type: "PLA", id: "GFA00", hex: "#ffffff" };

interface CoasterOpts {
  out?: string;
  outputdir?: string;
  settings?: string;
  filament?: string;
  bed: string;
  pinch: string;
  maxSlots?: string;
  timeout: string;
  verifyGeometry: boolean;
  dryRun?: boolean;
  record?: boolean;
}

/** One rendered coaster: the resolved item, the sidecar bikar wrote, and where its region STLs live. */
interface RenderedCoaster {
  item: ResolvedItem;
  sidecar: CoasterPartsSidecar;
  dir: string; // the render output dir (STLs + sidecar), keyed to the iteration id
}

/** The union footprint of a coaster's region bodies (the bodies share a frame, so the plate packs a
 *  whole coaster, not loose bodies — the bbox is the union, not the sum). */
export function coasterFootprint(dir: string, sidecar: CoasterPartsSidecar): [number, number] {
  let u: Bounds | null = null;
  for (const p of sidecar.parts) {
    const b = stlBounds(join(dir, p.stl));
    u = u
      ? {
          min: [Math.min(u.min[0], b.min[0]), Math.min(u.min[1], b.min[1]), Math.min(u.min[2], b.min[2])],
          max: [Math.max(u.max[0], b.max[0]), Math.max(u.max[1], b.max[1]), Math.max(u.max[2], b.max[2])],
        }
      : b;
  }
  if (!u) throw new Error(`coaster "${sidecar.coaster}" has no region bodies to measure`);
  return footprint(u);
}

/** Render one resolved item with `bikar render --format parts`, returning its sidecar + output dir.
 *  Distinct recipes are rendered once and cached by iteration id (the geometry half of the key). */
async function renderParts(
  r: ResolvedItem,
  bikarCli: string,
  pinch: string,
  scratch: string,
): Promise<CoasterPartsSidecar> {
  const outDir = join(scratch, r.iteration);
  mkdirSync(outDir, { recursive: true });
  const args = [bikarCli, "render", resolve(bikarDir(), r.sourcePath), "--format", "parts", "--pinch", pinch, "-o", outDir];
  args.push(...itemRenderFlags(r));
  const res = await runWithTimeout("node", args, { timeoutMs: 180_000, label: "bikar_render_parts" });
  if (res.code !== 0 || res.timedOut) {
    const tail = (res.stderr || res.stdout || "").trim().split("\n").slice(-6).join("\n");
    throw new Error(`bikar render --format parts failed for ${r.entry} (${r.sourcePath}):\n${tail}`);
  }
  // bikar writes `<CoasterName>.parts.json`; there is exactly one coaster per source, so take the sidecar.
  const sidecarName = findSidecar(outDir);
  if (!sidecarName) {
    throw new Error(
      `${r.entry}: bikar rendered no <Coaster>.parts.json in ${outDir} — is there a coaster declaration ` +
        `with color regions in ${r.sourcePath}? (\`--format parts\` needs one.)`,
    );
  }
  const sidecar = JSON.parse(readFileSync(join(outDir, sidecarName), "utf8")) as CoasterPartsSidecar;
  return sidecar;
}

/** A `parts:` item needs no render: copy its checked meshes into the item's dir under their region
 *  names and write the sidecar bikar would have, so the slot map and the assembly treat it as a coaster
 *  whose regions are the parts. Coordinates are kept as modelled (the bodies share one frame). */
export function stagePartsItem(r: ResolvedItem, scratch: string): CoasterPartsSidecar {
  if (!r.partFiles) throw new Error(`${r.entry}: not a \`parts:\` item`);
  const outDir = join(scratch, r.iteration);
  mkdirSync(outDir, { recursive: true });
  const parts = r.partFiles.map((p) => {
    const stl = `${p.region}.stl`;
    copyFileSync(p.file, join(outDir, stl));
    return { region: p.region, stl, triangles: 0, paletteName: p.palette, hex: p.hex };
  });
  return { coaster: r.label || r.entry, pinch: "none", parts };
}

/** The single `*.parts.json` sidecar in a render dir (bikar writes exactly one per coaster source). */
function findSidecar(dir: string): string | null {
  return readdirSync(dir).find((f) => f.endsWith(".parts.json")) ?? null;
}

/** One distinct rendered recipe, ready to be expanded into `count` plate objects. */
export interface CoasterAssemblyInput {
  entry: string; // the manifest entry label (e.g. "1"), the object-name prefix
  count: number; // how many copies of this recipe the plate carries
  displayName: string; // bikar's coaster name (sidecar.coaster)
  key: string; // the slot-map coaster key (the iteration id the map was built under)
  parts: CoasterPartsSidecar["parts"];
  meshFor: (stl: string) => IndexedMesh; // resolves a region STL filename to its indexed mesh
}

/** Expand each recipe × its count into AssemblyCoaster objects: one object per copy, each region body
 *  carrying the logical extruder for its palette (via the slot map). A `#k` suffix distinguishes copies
 *  only when count > 1. Pure — the only disk access is behind `meshFor` — so the name/extruder/count
 *  invariants are unit-testable without bikar or BambuStudio (step 7 of runCoaster is this function). */
export function assembleCoasters(inputs: CoasterAssemblyInput[], map: AmsSlotMap): AssemblyCoaster[] {
  const coasters: AssemblyCoaster[] = [];
  for (const inp of inputs) {
    for (let c = 0; c < inp.count; c++) {
      const label = inp.count > 1 ? `${inp.displayName} #${c + 1}` : inp.displayName;
      coasters.push({
        name: `${inp.entry}: ${label}`,
        bodies: inp.parts.map((p) => ({
          region: p.region,
          name: `${label} · ${p.region}${p.paletteName ? ` (${p.paletteName})` : ""}`,
          extruder: extruderForRegion(map, inp.key, p.region),
          mesh: inp.meshFor(p.stl),
        })),
      });
    }
  }
  return coasters;
}

/** Where one plate object landed: its centre on the bed, in mm from the front-left corner. */
export interface CoasterPlacement {
  x: number;
  y: number;
}

/** Lay the plate's objects out on the bed so none overlaps: left to right in recipe order, a new row
 *  when the next would run off the bed, `gap` mm apart, the whole group centred. It moves each
 *  object's meshes (all bodies of one object move together, so an inlay stays in its pocket) and
 *  puts each object's lowest point on the bed. Without it every object kept its STL's own frame,
 *  and ready-made parts that all start at 0,0 sat on top of each other in the file: Studio spread
 *  them on open, but a picture drawn from the file showed one heap (brick-figures-1, 2026-12-08).
 *  Throws when the objects cannot fit. Mutates `coasters`' meshes; returns each object's centre. */
export function layOutCoasters(coasters: AssemblyCoaster[], bed: Bed, gap = 10): CoasterPlacement[] {
  const boxes = coasters.map((c) => {
    const b = { x0: Infinity, y0: Infinity, z0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const body of c.bodies) {
      const v = body.mesh.vertices;
      for (let i = 0; i + 2 < v.length; i += 3) {
        const [vx, vy, vz] = [v[i]!, v[i + 1]!, v[i + 2]!];
        b.x0 = Math.min(b.x0, vx);
        b.x1 = Math.max(b.x1, vx);
        b.y0 = Math.min(b.y0, vy);
        b.y1 = Math.max(b.y1, vy);
        b.z0 = Math.min(b.z0, vz);
      }
    }
    return b;
  });
  // Rows, in recipe order: each slot is the min corner of an object's box. Rows stay right of
  // bed.x0: the X2D's second nozzle cannot reach x < 20.5 (its extruder_printable_area), and on a
  // two-color plate Studio may give any piece to it, so a piece left of that is "laid over the
  // boundary of plate" in Studio (brick-figures-1, 2026-12-09).
  // Rows are filled at `gap` apart, then spread: each row centred on its own, and the spare room
  // shared out between the pieces and between the rows, up to SPREAD mm. Packed tight and centred
  // as one block, the figure's row ran to 4 mm from the bed's edge while the front half of the bed
  // stood empty (Omar, 2026-12-10: "bad placement").
  const SPREAD = 25;
  const left = bed.x0 ?? 0;
  const room = bed.x - left;
  const widthOf = (i: number) => boxes[i]!.x1 - boxes[i]!.x0;
  const fill = (limit: number) => {
    const out: number[][] = [];
    let x = 0;
    for (const i of boxes.keys()) {
      if (out.length === 0 || (x > 0 && x + widthOf(i) > limit)) {
        out.push([]);
        x = 0;
      }
      out[out.length - 1]!.push(i);
      x += widthOf(i) + gap;
    }
    return out;
  };
  // Fewest rows that fit, then the narrowest width that still needs no more rows, so the rows come
  // out even: filled to the bed's edge, nine figure parts ran to its edge and two hands sat alone.
  let rows = fill(room);
  for (let limit = Math.max(...boxes.map((_, i) => widthOf(i))); limit < room; limit += 1) {
    const tried = fill(limit);
    if (tried.length <= rows.length) {
      rows = tried;
      break;
    }
  }
  const rowWidths = rows.map((r) => r.reduce((s, i) => s + widthOf(i), 0) + gap * (r.length - 1));
  const rowDepths = rows.map((r) => Math.max(...r.map((i) => boxes[i]!.y1 - boxes[i]!.y0)));
  const width = Math.max(...rowWidths);
  const packedDepth = rowDepths.reduce((s, d) => s + d, 0) + gap * (rows.length - 1);
  if (width > room || packedDepth > bed.y) {
    throw new Error(
      `the pieces need ${width.toFixed(1)} × ${packedDepth.toFixed(1)} mm laid out ${gap} mm apart; the bed has ${room} × ${bed.y} that every nozzle reaches`,
    );
  }
  const spread = (spare: number, n: number) => Math.min(SPREAD, Math.max(gap, spare / (n + 1)));
  const gy = spread(bed.y - rowDepths.reduce((s, d) => s + d, 0), rows.length);
  const depth = rowDepths.reduce((s, d) => s + d, 0) + gy * (rows.length - 1);
  const corners: Array<{ x: number; y: number }> = [];
  let y = (bed.y - depth) / 2;
  for (const [r, row] of rows.entries()) {
    const sum = row.reduce((s, i) => s + widthOf(i), 0);
    const gx = spread(room - sum, row.length);
    let cx = left + (room - (sum + gx * (row.length - 1))) / 2;
    for (const i of row) {
      corners[i] = { x: cx, y };
      cx += widthOf(i) + gx;
    }
    y += rowDepths[r]! + gy;
  }
  return coasters.map((c, i) => {
    const b = boxes[i]!;
    const corner = corners[i]!;
    const dx = corner.x - b.x0;
    const dy = corner.y - b.y0;
    const dz = -b.z0;
    for (const body of c.bodies) {
      body.mesh.vertices = body.mesh.vertices.map((value, k) => value + (k % 3 === 0 ? dx : k % 3 === 1 ? dy : dz));
    }
    return { x: (b.x0 + b.x1) / 2 + dx, y: (b.y0 + b.y1) / 2 + dy };
  });
}

async function runCoaster(manifestPath: string, opts: CoasterOpts): Promise<void> {
  const absManifest = resolve(manifestPath);
  if (!existsSync(absManifest)) {
    console.error(`no such manifest: ${manifestPath}`);
    process.exitCode = 1;
    return;
  }

  // 1. Manifest + profile + bed (CLI -s/-f override the manifest `profile:`; same rules as compose).
  let manifest: PlateManifest;
  try {
    manifest = parseManifest(readFileSync(absManifest, "utf8"));
    const local = manifest.items.findIndex((it) => "stl" in it);
    if (local >= 0) {
      throw new Error(`items[${local}]: an \`stl:\` item has no color regions to split — put it on a \`slice compose\` plate`);
    }
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 2;
    return;
  }
  const settingsName = opts.settings ?? manifest.profile?.settings;
  const filamentName = opts.filament ?? manifest.profile?.filament;
  let bed: Bed;
  try {
    bed = resolveBed(opts.bed ?? manifest.bed ?? "x2d");
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 2;
    return;
  }
  if (!settingsName || !filamentName) {
    console.error(
      "a color plate needs one slice profile — set `profile.settings` + `profile.filament` in the " +
        "manifest, or pass -s/--settings and -f/--filament. Slot 1 is the plate's default filament.",
    );
    process.exitCode = 2;
    return;
  }
  const maxSlots = opts.maxSlots ? Math.max(1, Number(opts.maxSlots) || DEFAULT_AMS_SLOTS) : DEFAULT_AMS_SLOTS;

  // 2. bikar must be available — the composer renders each coaster's region bodies from source.
  const bikarCli = locateBikarCli();
  if (!bikarCli) {
    console.error(`bikar CLI not built at ${bikarDir()}/packages/cli/dist/index.js.`);
    console.error("Build bikar (npm run build there), or set BIKAR_DIR to your checkout.");
    process.exitCode = 1;
    return;
  }
  const bikarRef = await bikarHead();
  if (!bikarRef) {
    console.error(`could not read bikar HEAD at ${bikarDir()} — is it a git checkout?`);
    process.exitCode = 1;
    return;
  }

  // 3. Resolve items to geometry pins + iteration ids (shared with `slice compose`, so an it-<sha12>
  //    reprinted either way is the same recipe — no parallel id, nothing forks).
  const sliceProfile = { settings: settingsName, filament: filamentName };
  let resolved: ResolvedItem[];
  try {
    resolved = await resolveManifestItems(manifest.items, bikarRef, sliceProfile);
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 2;
    return;
  }

  // 4. Render each DISTINCT recipe once with `--format parts`; key by iteration id (the geometry half).
  const scratch = mkdtempSync(join(tmpdir(), "bambu-coaster-"));
  const rendered = new Map<string, RenderedCoaster>(); // iteration id → rendered coaster
  try {
    for (const r of resolved) {
      if (rendered.has(r.iteration)) continue;
      const sidecar = r.partFiles ? stagePartsItem(r, scratch) : await renderParts(r, bikarCli, opts.pinch, scratch);
      rendered.set(r.iteration, { item: r, sidecar, dir: join(scratch, r.iteration) });
    }
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 1;
    return;
  }

  // 5. Palette name → logical AMS slot across the whole plate. The slot map is keyed by a UNIQUE per-item
  //    key (the iteration id) so two items whose bikar coaster share a display name never collide; palette
  //    slots are plate-global (first-seen order = item order, then part order), so DISTINCT recipes seed it.
  const sidecarsForMap: CoasterPartsSidecar[] = [];
  const keyOf = new Map<string, string>(); // resolved.entry → slot-map coaster key (iteration id)
  for (const r of resolved) {
    if (keyOf.has(r.iteration)) {
      keyOf.set(r.entry, r.iteration);
      continue;
    }
    const rc = rendered.get(r.iteration)!;
    sidecarsForMap.push({ ...rc.sidecar, coaster: r.iteration });
    keyOf.set(r.entry, r.iteration);
  }
  let map: AmsSlotMap;
  try {
    map = buildAmsSlotMap(sidecarsForMap, { defaultFilament: filamentName, maxSlots });
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 1;
    return;
  }

  // 6. Bed-fit pre-check on whole-coaster footprints (union bbox per coaster × count).
  const parts: PartFootprint[] = [];
  for (const r of resolved) {
    const rc = rendered.get(r.iteration)!;
    const [x, y] = coasterFootprint(rc.dir, rc.sidecar);
    parts.push({ entry: r.entry, x, y, count: r.count });
  }
  const check = bedFitPrecheck(parts, bed);

  // 7. Assemble the AssemblyCoaster[] — each item × count is one object; region bodies are its parts.
  const coasters: AssemblyCoaster[] = assembleCoasters(
    resolved.map((r) => {
      const rc = rendered.get(r.iteration)!;
      return {
        entry: r.entry,
        count: r.count,
        displayName: rc.sidecar.coaster,
        key: keyOf.get(r.entry)!,
        parts: rc.sidecar.parts,
        meshFor: (stl: string) => stlToIndexedMesh(join(rc.dir, stl)),
      };
    }),
    map,
  );

  // 7b. Lay the objects out on the bed, apart, so the file itself is the layout (and a picture drawn
  //     from it, or the hub's bed outlines, match what prints). The bed map names each object.
  let placements: CoasterPlacement[];
  try {
    placements = layOutCoasters(coasters, bed);
  } catch (err) {
    console.error(`bed layout: ${(err as Error).message}`);
    process.exitCode = 1;
    return;
  }
  const bodyCount = coasters.reduce((n, c) => n + c.bodies.length, 0);
  const objectEntry: ResolvedItem[] = resolved.flatMap((r) => Array.from({ length: r.count }, () => r));
  const bedRows = placements.map((p, i) => {
    const r = objectEntry[i];
    if (!r) throw new Error(`bed map: object ${i + 1} has no recipe item (${objectEntry.length} items for ${placements.length} objects)`);
    const round = (v: number) => Math.round(v * 10) / 10;
    return {
      object: String(bodyCount + i + 1), // threemf-assemble numbers objects after the last mesh id
      entry: r.entry,
      label: r.label || r.entry,
      ...(r.group ? { group: r.group } : {}),
      piece: r.piece,
      params: r.params,
      iteration: r.iteration,
      filament: 1,
      x: round(p.x),
      y: round(p.y),
      turn_deg: 0,
    };
  });

  // 8. The output paths + the Application version tag (the shipped artifact keeps the versioned tag).
  // build/plates, like `slice compose`: the current dir put a stray 3MF in the repo root, untracked and
  // one `git add` from being committed (a scratch color plate, 2026-09-26).
  const outDir = opts.outputdir ? resolve(opts.outputdir) : platesDir();
  const outFile = opts.out ?? `${basename(absManifest).replace(/\.ya?ml$/i, "")}.plate.3mf`;
  // An absolute -o is taken as given: joined, `-o /tmp/x.3mf` landed in build/plates/tmp/x.3mf.
  const outPath = isAbsolute(outFile) ? outFile : join(outDir, outFile);
  const probe = await probeStudio();
  const studioVersion = probe.version?.match(/(\d+\.\d+\.\d+\.\d+)/)?.[1] ?? "02.08.02.61";
  const appVersion = `BambuStudio-${studioVersion}`;

  // Report the slot map — the operator loads the physical AMS to match (logical ≠ physical, K1).
  const slotTable = map.slots.map((s) => `  slot ${s.slot}: ${s.paletteName ?? "(plate default)"} ${s.hex ?? DEFAULT_FILAMENT.hex}`);

  if (opts.dryRun) {
    console.log(`color plate: ${resolved.length} coaster variant(s), ${coasters.length} object(s), bed ${bed.label}`);
    console.log("AMS logical slots (palette name → slot; physical spool bound at print time by color):");
    for (const line of slotTable) console.log(line);
    console.log(`bed-fit pre-check: ${check.ok ? "PASS (the pieces are then laid out in rows, 10 mm apart)" : "FAIL"}`);
    for (const f of check.failures) console.log(`  ✗ ${f}`);
    console.log(`would assemble → ${outPath} (Application=${appVersion}; ${coasters.length} objects)`);
    console.log(opts.verifyGeometry ? "would then verify geometry headless on a tag-stripped copy." : "geometry verify: skipped (--no-verify-geometry).");
    return;
  }

  if (!check.ok) {
    console.error("bed-fit pre-check FAILED — not assembling:");
    for (const f of check.failures) console.error(`  ✗ ${f}`);
    process.exitCode = 1;
    return;
  }

  // 9. Assemble the shipped (tagged) 3MF.
  mkdirSync(outDir, { recursive: true });
  let members;
  try {
    members = buildThreeMfMembers(coasters, map, DEFAULT_FILAMENT, appVersion);
    // The printer's whole profile, as Studio writes it, widened to this plate's slots: with only the
    // filament keys, Studio opened the plate on a 200 mm stand-in bed (plate-placement-check-design.md).
    const slotCfg = JSON.parse(members["Metadata/project_settings.config"] ?? "{}") as Record<string, string[]>;
    const studioForProfile = locateStudio();
    if (!studioForProfile) throw new Error("cannot write the printer profile: no Bambu Studio found for its presets");
    const project = applyRecipePresets(
      widenProjectSettings(loadProjectTemplate(repoRoot() ?? process.cwd()), {
        filament_colour: slotCfg.filament_colour ?? [],
        filament_type: slotCfg.filament_type ?? [],
        filament_ids: slotCfg.filament_ids,
      }),
      recipePresets(settingsName, filamentName, studioForProfile),
    );
    console.log(`printer profile: ${project.printer_settings_id}, ${project.print_settings_id}, ${(project.filament_settings_id as string[])[0]} × ${(project.filament_colour as string[]).length}`);
    // A two-color plate's prime tower: where both nozzles reach and clear of the pieces, not the
    // template's corner (which only the left nozzle reaches).
    if ((project.filament_colour as string[]).length > 1) {
      const studio = locateStudio();
      const profiles = studio ? profilesRootFor(studio) : null;
      const printer = String(project.printer_settings_id);
      const printerBed = profiles ? loadPrinterBed(printer, profiles) : null;
      if (!printerBed) throw new Error(`cannot place the prime tower: no Studio profile found for "${printer}"`);
      const models = new Map(Object.entries(members).filter(([k]) => k.endsWith(".model")).map(([k, v]) => [`/${k}`, v]));
      const pieces = pieceBoxes(models, members["Metadata/model_settings.config"] ?? "");
      const spot = towerSpot(pieces, printerBed, Number(project.prime_tower_width ?? 35));
      if (!spot) throw new Error("no room for the prime tower where both nozzles reach: take a piece off, or lay them out tighter");
      project.wipe_tower_x = [spot.x.toFixed(3)];
      project.wipe_tower_y = [spot.y.toFixed(3)];
      console.log(`prime tower: x ${spot.x}, y ${spot.y} (${spot.width} × about ${spot.depth} mm, where both nozzles reach)`);
    }
    members["Metadata/project_settings.config"] = JSON.stringify(project, null, 4) + "\n";
    // An item's `object_settings:` (supports, a brim) go on its objects alone, where Studio writes
    // them: the same lines `slice compose` adds. Each copy of an item is its own object.
    const settingsByName = new Map<string, Record<string, string>>();
    coasters.forEach((c, i) => {
      const s = objectEntry[i]?.objectSettings;
      if (s) settingsByName.set(c.name, s);
    });
    if (settingsByName.size > 0) {
      const config = members["Metadata/model_settings.config"];
      if (config === undefined) throw new Error("the assembled plate has no Metadata/model_settings.config to carry object_settings");
      members["Metadata/model_settings.config"] = injectObjectSettings(config, settingsByName);
      for (const [name, set] of settingsByName) {
        console.log(`object settings: ${name}: ${Object.entries(set).map(([k, v]) => `${k}=${v}`).join(" ")}`);
      }
    }
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 1;
    return;
  }
  ev("coaster_assemble", { manifest: basename(absManifest), coasters: coasters.length, slots: map.slots.length });
  try {
    writeThreeMf(members, outPath, join(scratch, "asm"));
  } catch (err) {
    console.error(`assembly failed: ${(err as Error).message}`);
    process.exitCode = 1;
    return;
  }
  const bedMapPath = bedMapPathFor(outPath);
  // The same shape `slice compose` writes, so print_review.py's `bed` and `footprints` read either.
  writeFileSync(bedMapPath, JSON.stringify({ plate: basename(outPath), bed: bed.name, objects: bedRows }, null, 2) + "\n");
  console.log(`bed map → ${bedMapPath} (each object laid out apart; draw it with \`python3 tools/print_review.py bed\`)`);
  const kb = Math.round(statSync(outPath).size / 1024);
  console.log(`assembled → ${outPath} (${kb} KB, ${coasters.length} coaster object(s), ${map.slots.length} AMS slot(s))`);
  console.log("AMS logical slots (load the physical AMS to match — logical ≠ physical, K1):");
  for (const line of slotTable) console.log(line);

  // 9a. Read the file back: every piece inside the bed of the printer it names. A failure stops here,
  //     the file kept so it can be opened to see the problem (plate-placement-check-design.md).
  if (!(await reportPlacement(outPath))) {
    console.error(`placement FAILED — fix the layout or the printer in the file before opening or sending ${basename(outPath)}.`);
    process.exitCode = 1;
    return;
  }

  // 9b. The plate picture Studio cannot draw headless: bikar's SVG of each distinct coaster, whose region
  //     fills are the sidecar hexes the slot map reports. A drawing that misses a slot color is named, and
  //     a failed picture never blocks the plate (it is a look, not a gate).
  try {
    const preview = await writeColorPreview(resolved, rendered, bikarCli, outPath, scratch);
    console.log(`plate picture → ${preview.path} (look before sending; one drawing per distinct coaster, not the bed layout)`);
    for (const m of preview.missing) console.log(`  ⚠ ${m}`);
  } catch (err) {
    console.error(`warning: no plate picture: ${(err as Error).message}`);
  }

  // 10. Verify GEOMETRY headless on a TAG-STRIPPED copy (the versioned tag SIGSEGVs the headless CLI;
  //     color is verified by a GUI load — `bambu slice open`). No `--export-3mf` (it hangs headless, §3).
  if (opts.verifyGeometry) {
    const studioBin = locateStudio();
    if (!studioBin) {
      console.log("geometry verify: skipped — no headless BambuStudio found (install it or --no-verify-geometry).");
    } else {
      const ok = await verifyGeometry(studioBin, members, coasters, settingsName, filamentName, opts.timeout, scratch, outPath.replace(/\.3mf$/i, ".verify.json"));
      if (!ok) {
        console.error("geometry verify FAILED — the assembled plate did not slice clean headless (tag-stripped).");
        process.exitCode = 1;
        return;
      }
    }
  }

  // 11. Scaffold the plate record (draft, gitignored) — provenance by iteration id; never dispatches.
  if (opts.record !== false) {
    const slug = outFile.replace(/\.(plate\.)?3mf$/i, "").replace(/[^a-z0-9-]+/gi, "-").toLowerCase();
    const objects: ScaffoldObject[] = resolved.map((r) => ({
      entry: r.entry,
      source: r.sourceAtRef,
      piece: r.piece || undefined,
      params: r.params,
      window: r.window || undefined,
      count: r.count,
      iteration: r.iteration,
    }));
    try {
      const dir = await scaffoldRecord({ slug, plateName: outFile, plateFile: outPath, objects, via: "bambu slice coaster" });
      console.log(`draft record → ${dir} (verify colors in the GUI: \`bambu slice open ${outPath}\`).`);
    } catch (err) {
      console.error(`warning: could not scaffold record: ${(err as Error).message}`);
    }
  }

  console.log(`color check is a GUI step: \`bambu slice open ${outPath}\` — the headless slice cannot read per-region color (see docs/issues/coaster-3mf-filament-shape-and-export-hang.md §4).`);
}

/** Draw each distinct recipe with `bikar render --format svg` (same source, piece, params as its parts
 *  render), check each drawing paints every region's slot color, and compose them into
 *  `<plate>.preview.png`. Returns the picture's path and any region a drawing does not show. */
async function writeColorPreview(
  resolved: ResolvedItem[],
  rendered: Map<string, RenderedCoaster>,
  bikarCli: string,
  outPath: string,
  scratch: string,
): Promise<{ path: string; missing: string[] }> {
  const svgs: string[] = [];
  const missing: string[] = [];
  const seen = new Set<string>();
  for (const r of resolved) {
    if (seen.has(r.iteration)) continue;
    seen.add(r.iteration);
    if (r.partFiles) {
      missing.push(`item ${r.entry}: ready-made parts, so bikar has no drawing of it — look at its colors in Studio (\`bambu slice open\`)`);
      continue;
    }
    const svg = join(scratch, `${r.iteration}.svg`);
    const args = svgRenderArgs(bikarCli, resolve(bikarDir(), r.sourcePath), r.piece || undefined, r.params, svg);
    const res = await runWithTimeout("node", args, { timeoutMs: 180_000, label: "bikar_render_svg" });
    if (res.code !== 0 || res.timedOut || !existsSync(svg)) {
      throw new Error(`bikar render --format svg failed for ${r.entry} (${r.sourcePath})`);
    }
    for (const m of checkDrawing(svg, rendered.get(r.iteration)!.sidecar.parts)) {
      missing.push(`item ${r.entry}: the drawing does not show region ${m}`);
    }
    svgs.push(svg);
  }
  if (svgs.length === 0) {
    for (const m of missing) console.log(`  ⚠ ${m}`);
    throw new Error("every item is ready-made parts, so there is no bikar drawing to compose");
  }
  const path = previewPathFor(outPath);
  await composeColorPreview(svgs, path);
  return { path, missing };
}

/** Slice a TAG-STRIPPED copy of the assembled members headless and assert exit 0 + the expected object
 *  count. The versioned Application tag is rewritten to bare `BambuStudio` (headless-safe); no
 *  `--export-3mf` (it hangs the headless build). Returns true on a clean geometry slice. */
export async function verifyGeometry(
  studioBin: string,
  members: ReturnType<typeof buildThreeMfMembers>,
  coasters: AssemblyCoaster[],
  settingsName: string,
  filamentName: string,
  timeout: string,
  scratch: string,
  keepResultAs?: string,
): Promise<boolean> {
  const strippedPath = join(scratch, "verify.3mf");
  writeThreeMf(stripApplicationTag(members), strippedPath, join(scratch, "verify-asm"));
  const outDir = join(scratch, "verify-out");
  mkdirSync(outDir, { recursive: true });
  // --load-settings takes preset FILE PATHS, not display names (the CLI does a filename lookup, not a
  // registry lookup — a bare "0.20mm Standard @BBL X2D" fails with "can not find setting file"). Resolve
  // the manifest's display names to their system-profile JSON paths, exactly as `slice compose` does.
  let loadSettings: string;
  try {
    // Flattened, as every slice is: the CLI does not follow a preset's `inherits` (preset-chain.ts).
    const prepared = prepareSlicePresets(settingsName, filamentName, studioBin, scratch);
    loadSettings = `${prepared.settings};${prepared.filament}`;
  } catch (err) {
    console.error(`geometry verify: ${(err as Error).message}`);
    return false;
  }
  // The pivot doc's honest headless command: --load-settings <paths>, --slice 0, NO --export-3mf.
  const args = ["--debug", "2", "--load-settings", loadSettings, "--slice", "0", strippedPath, "--outputdir", outDir];
  const timeoutMs = Math.max(30, Number(timeout) || 300) * 1000;
  ev("coaster_verify_start", { objects: coasters.length });
  const res = await runWithTimeout(studioBin, args, { timeoutMs, label: "studio_verify" });
  if (res.timedOut) {
    console.error(`geometry verify timed out after ${timeout}s.`);
    return false;
  }
  if (res.code !== 0) {
    const tail = (res.stderr || res.stdout).trim().split("\n").slice(-8).join("\n");
    console.error(`geometry verify: slicer exited ${res.code ?? "null"} (tag-stripped copy).`);
    if (tail) console.error(tail);
    return false;
  }
  // result.json (written by --debug 2) records the objects the slicer actually loaded. Color is NOT
  // checked here (§4: --load-settings overrides the embedded filament arrays); only geometry.
  const resultPath = join(outDir, "result.json");
  if (existsSync(resultPath)) {
    try {
      const result = JSON.parse(readFileSync(resultPath, "utf8")) as {
        sliced_plates?: Array<{ objects?: Array<{ name?: string }>; total_predication?: number; warning_message?: string }>;
      };
      // Keep Studio's own account beside the plate, and say what each bed plate holds: a plate that
      // Studio splits in two is otherwise invisible once the scratch dir is gone.
      if (keepResultAs) copyFileSync(resultPath, keepResultAs);
      (result.sliced_plates ?? []).forEach((p, i) => {
        const mins = Math.round((p.total_predication ?? 0) / 60);
        console.log(`geometry verify: bed plate ${i + 1}: ${p.objects?.length ?? 0} object(s), about ${mins} min (headless estimate)`);
        if (p.warning_message) console.log(`  warning: ${p.warning_message.replace(/\n/g, " ")}`);
      });
      const objects = result.sliced_plates?.[0]?.objects ?? [];
      const loaded = objects.length;
      ev("coaster_verify_done", { loaded, expected: coasters.length });
      // A slice that dropped an object is not a clean slice of this plate: name what is missing.
      if (loaded !== coasters.length) {
        const names = new Set(objects.map((o) => o.name ?? ""));
        const missing = coasters.map((c) => c.name).filter((n) => !names.has(n));
        console.error(
          `geometry verify: the slice loaded ${loaded} of ${coasters.length} objects` +
            (missing.length ? `; not loaded: ${missing.join(", ")}` : `; loaded: ${[...names].join(", ")}`),
        );
        return false;
      }
      console.log(`geometry verify: PASS — sliced clean headless, ${loaded} object(s) loaded (tag-stripped copy; color is a GUI check).`);
      return true;
    } catch {
      /* result.json unreadable — fall through to the exit-code-only verdict */
    }
  }
  console.log("geometry verify: PASS — sliced clean headless (tag-stripped copy; color is a GUI check).");
  return true;
}

/** Attach the `coaster` subcommand to the `slice` command group. */
export function registerCoaster(slice: Command): void {
  slice
    .command("coaster <plate.yaml>")
    .description("assemble a multi-filament COLOR plate (bikar --format parts → per-region AMS 3MF) for the X2D")
    .option("-o, --out <file>", "output filename (default: <manifest>.plate.3mf)")
    .option("-d, --outputdir <dir>", "output directory (default: build/plates at the repo root, else the current dir)")
    .option("-s, --settings <names|paths>", "machine + process, semicolon-joined — overrides the manifest profile")
    .option("-f, --filament <name|path>", "the plate's default (slot-1) filament — overrides the manifest profile")
    .option("--bed <name>", "bed footprint for the fit pre-check (x2d = 256×256 mm)", "x2d")
    .option("--pinch <strategy>", "how a coaster pinch is split: fillet|merge|error (bikar --format parts)", "fillet")
    .option("--max-slots <n>", "AMS capacity to cap the logical slot count at (default one unit, 4)")
    .option("--no-verify-geometry", "skip the headless tag-stripped geometry slice")
    .option("--no-record", "skip scaffolding the draft plate record")
    .option("-t, --timeout <seconds>", "geometry-verify slice timeout in seconds", "300")
    .option("--dry-run", "render + map + pre-check + print the plan, but do not assemble or verify", false)
    .action(async (manifest: string, opts: CoasterOpts) => {
      await runCoaster(manifest, opts);
    });
}
