// Does every piece on a plate file sit where the printer can print it?
//
// brick-figures-1, 2026-12-10: Studio showed the figure's head, torso and hands past the bed's right
// edge. They were not off our bed (all inside x 34 to 242 of the X2D's 256); the plate file named no
// printer, so Studio opened it on a 200 mm stand-in bed. Nothing in our tools read placement back from
// the file, so it was found by eye, twice. Design: docs/design/printing/plate-placement-check-design.md.
//
// The check reads the file alone, no slicer: the printer it names, that printer's bed from Studio's
// own profile, and each build item's box with its transforms applied. One ✓/✗ line per finding. PURE
// core (`checkPlacement`) over parsed inputs; the IO (`readPlateGeometry`, `loadPrinterBed`) apart, so
// the tests need no zip and no Studio.

import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { flattenPreset, studioPresetLookup } from "./preset-chain.js";
import { listMembers, readMember } from "./threemf.js";

export interface Box {
  min: [number, number, number];
  max: [number, number, number];
}

/** One build item: what the person calls it, its box on the bed, and the filament slots its parts use. */
export interface PieceBox extends Box {
  name: string;
  slots: number[];
  plate?: number; // which bed (from 1) the piece is on; 1 when the file has one
}

/** A printer's bed, from its Studio profile. Areas are axis-aligned rectangles [x0, y0, x1, y1]. */
export interface PrinterBed {
  printer: string;
  area: [number, number, number, number];
  height: number;
  /** One area per nozzle (`extruder_printable_area`); empty for a one-nozzle printer. */
  nozzleAreas: [number, number, number, number][];
}

export interface PlacementFinding {
  ok: boolean;
  line: string;
}

/** How far a piece may sit past an edge, or off the floor, before it counts: float noise, not a miss. */
export const PLACEMENT_TOLERANCE_MM = 0.01;

// ── Pure parsing ─────────────────────────────────────────────────────────────────────────────────────

type Mat = number[]; // 12 numbers, 3MF row-vector form: x' = x*m0 + y*m3 + z*m6 + m9, …

const IDENTITY: Mat = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];

function parseMat(s: string | undefined): Mat {
  if (!s) return IDENTITY;
  const m = s.trim().split(/\s+/).map(Number);
  if (m.length !== 12 || m.some((n) => !Number.isFinite(n))) throw new Error(`bad 3MF transform "${s}"`);
  return m;
}

/** a then b (apply a, then b), both row-vector 3MF matrices. */
function compose(a: Mat, b: Mat): Mat {
  const r: Mat = new Array(12).fill(0);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      const ai = (k: number) => (i < 3 ? a[i * 3 + k]! : a[9 + k]!);
      r[i * 3 + j] = ai(0) * b[j]! + ai(1) * b[3 + j]! + ai(2) * b[6 + j]! + (i === 3 ? b[9 + j]! : 0);
    }
  }
  return r;
}

function apply(m: Mat, x: number, y: number, z: number): [number, number, number] {
  return [
    x * m[0]! + y * m[3]! + z * m[6]! + m[9]!,
    x * m[1]! + y * m[4]! + z * m[7]! + m[10]!,
    x * m[2]! + y * m[5]! + z * m[8]! + m[11]!,
  ];
}

interface ModelObject {
  vertices: number[]; // flat x,y,z
  components: { path: string | null; objectId: string; transform: Mat }[];
}

/** The objects of one 3MF model file, by id. */
export function parseModelObjects(xml: string): Map<string, ModelObject> {
  const out = new Map<string, ModelObject>();
  for (const m of xml.matchAll(/<object\b([^>]*)>([\s\S]*?)<\/object>/g)) {
    const id = m[1]!.match(/\bid="([^"]*)"/)?.[1];
    if (id === undefined) continue;
    const body = m[2]!;
    const vertices: number[] = [];
    for (const v of body.matchAll(/<vertex\s+x="([^"]+)"\s+y="([^"]+)"\s+z="([^"]+)"/g)) {
      vertices.push(Number(v[1]), Number(v[2]), Number(v[3]));
    }
    const components = [...body.matchAll(/<component\b([^>]*)\/?>/g)].map((c) => ({
      path: c[1]!.match(/\bp:path="([^"]*)"/)?.[1] ?? null,
      objectId: c[1]!.match(/\bobjectid="([^"]*)"/)?.[1] ?? "",
      transform: parseMat(c[1]!.match(/\btransform="([^"]*)"/)?.[1]),
    }));
    out.set(id, { vertices, components });
  }
  return out;
}

/** The names and filament slots Studio keeps per object in Metadata/model_settings.config. */
export function parseObjectSettings(xml: string): Map<string, { name: string; slots: number[] }> {
  const out = new Map<string, { name: string; slots: number[] }>();
  for (const block of xml.match(/<object\s+id="[^"]*">[\s\S]*?<\/object>/g) ?? []) {
    const id = block.match(/<object\s+id="([^"]*)"/)?.[1];
    if (id === undefined) continue;
    const name = block.match(/<metadata\s+key="name"\s+value="([^"]*)"/)?.[1] ?? `object ${id}`;
    const slots = [...block.matchAll(/<metadata\s+key="extruder"\s+value="(\d+)"/g)].map((s) => Number(s[1]));
    out.set(id, { name, slots: [...new Set(slots)].sort((a, b) => a - b) });
  }
  return out;
}

/**
 * Every build item's box on the bed. PURE. `models` maps a model file's archive path ("/3D/3dmodel.model",
 * "/3D/Objects/object_1.model") to its XML. Item transform and every component transform are applied
 * to every vertex, so a turned piece gets its true box, not its unturned one.
 */
export function pieceBoxes(models: Map<string, string>, settingsXml: string): PieceBox[] {
  const root = models.get("/3D/3dmodel.model");
  if (!root) throw new Error("the plate file has no 3D/3dmodel.model");
  const parsed = new Map<string, Map<string, ModelObject>>();
  const objectsOf = (path: string) => {
    let p = parsed.get(path);
    if (!p) {
      const xml = models.get(path);
      if (xml === undefined) throw new Error(`the plate file names ${path} but does not hold it`);
      p = parseModelObjects(xml);
      parsed.set(path, p);
    }
    return p;
  };
  const settings = parseObjectSettings(settingsXml);
  const plates = parseObjectPlates(settingsXml);
  // A support blocker or modifier part does not print, so it is no part of the piece's box: a blocker
  // placed low (support_blocker at_mm) would otherwise read as the piece sinking into the bed.
  const unprinted = new Set(
    [...settingsXml.matchAll(/<part\s+id="([^"]*)"\s+subtype="([^"]*)"/g)].filter((m) => m[2] !== "normal_part").map((m) => m[1]!),
  );
  const build = root.match(/<build\b[\s\S]*?<\/build>/)?.[0] ?? "";
  const out: PieceBox[] = [];
  for (const item of build.matchAll(/<item\b([^>]*)\/?>/g)) {
    const objectId = item[1]!.match(/\bobjectid="([^"]*)"/)?.[1];
    if (objectId === undefined) continue;
    const box: Box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
    const walk = (path: string, id: string, m: Mat, depth: number) => {
      if (depth > 8) throw new Error(`object ${id} nests too deep`);
      const obj = objectsOf(path).get(id);
      if (!obj) throw new Error(`object ${id} is not in ${path}`);
      const v = obj.vertices;
      for (let i = 0; i < v.length; i += 3) {
        const p = apply(m, v[i]!, v[i + 1]!, v[i + 2]!);
        for (let k = 0; k < 3; k++) {
          if (p[k]! < box.min[k]!) box.min[k] = p[k]!;
          if (p[k]! > box.max[k]!) box.max[k] = p[k]!;
        }
      }
      for (const c of obj.components) {
        if (unprinted.has(c.objectId)) continue;
        walk(c.path ?? path, c.objectId, compose(c.transform, m), depth + 1);
      }
    };
    walk("/3D/3dmodel.model", objectId, parseMat(item[1]!.match(/\btransform="([^"]*)"/)?.[1]), 0);
    if (!Number.isFinite(box.min[0])) throw new Error(`build item ${objectId} has no vertices`);
    const s = settings.get(objectId);
    out.push({ ...box, name: s?.name ?? `object ${objectId}`, slots: s?.slots ?? [], plate: plates.get(objectId) ?? 1 });
  }
  return out;
}

/** Which bed (Studio's "plate", from 1) each object is on, from the `<plate>` blocks of the model
 *  settings. An object no block names is on bed 1, as in a file that has one bed. */
export function parseObjectPlates(xml: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const block of xml.match(/<plate>[\s\S]*?<\/plate>/g) ?? []) {
    const plate = Number(block.match(/<metadata\s+key="plater_id"\s+value="(\d+)"/)?.[1] ?? 1);
    for (const m of block.matchAll(/<metadata\s+key="object_id"\s+value="([^"]*)"/g)) out.set(m[1]!, plate);
  }
  return out;
}

/**
 * Where Studio draws bed `plate` (from 1) of `count`, relative to bed 1: beds sit in a grid
 * ceil(√count) wide, one bed plus a fifth apart, later rows further back in -y (Studio's PartPlate,
 * LOGICAL_PART_PLATE_GAP = 1/5). Checked on the two-bed order fixture (fixture-03-11100), whose second
 * bed's pieces sit at x 499.
 */
export function plateOffset(plate: number, count: number, bed: PrinterBed): [number, number] {
  const cols = Math.ceil(Math.sqrt(Math.max(1, count)));
  const i = plate - 1;
  const w = bed.area[2] - bed.area[0];
  const d = bed.area[3] - bed.area[1];
  return [(i % cols) * w * 1.2, -Math.floor(i / cols) * d * 1.2];
}

/** "0x0,256x0,256x256,0x256" or ["0x0","256x0",…] → the rectangle around those points. */
export function parseArea(v: unknown): [number, number, number, number] {
  const pts = (Array.isArray(v) ? v.join(",") : String(v ?? ""))
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => p.split("x").map(Number));
  if (pts.length < 3 || pts.some((p) => p.length !== 2 || p.some((n) => !Number.isFinite(n)))) {
    throw new Error(`cannot read a bed area from ${JSON.stringify(v)}`);
  }
  const xs = pts.map((p) => p[0]!);
  const ys = pts.map((p) => p[1]!);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** A printer's bed from its flattened Studio profile. */
export function bedFromProfile(printer: string, cfg: Record<string, unknown>): PrinterBed {
  const height = Number(cfg.printable_height);
  if (!Number.isFinite(height) || height <= 0) throw new Error(`profile "${printer}" has no printable_height`);
  const nozzles = Array.isArray(cfg.extruder_printable_area) ? cfg.extruder_printable_area : [];
  return {
    printer,
    area: parseArea(cfg.printable_area),
    height,
    nozzleAreas: nozzles.filter((a) => String(a).trim() !== "").map(parseArea),
  };
}

// ── The prime tower ──────────────────────────────────────────────────────────────────────────────────
// A plate with more than one filament prints a prime tower, where the nozzle purges at each color
// change. Its front-left corner is the project's `wipe_tower_x` / `wipe_tower_y`; its width is
// `prime_tower_width`; its depth Studio works out from the purge volume. brick-figures-1, 2026-12-10:
// the tower kept the one-filament template's spot (15, 220), inside the strip only the left nozzle
// reaches, so a two-color plate had a tower its second nozzle could not print.

/** The tower's depth we plan for: an estimate, not Studio's number (Studio put a 35 mm tower's front
 *  edge at y 209.9 on phones-01, about 46 mm from the back). Room to spare keeps it clear of pieces. */
export const TOWER_DEPTH_MM = 50;
/** Space kept between the tower and any piece or edge. */
export const TOWER_GAP_MM = 5;

export interface Tower {
  x: number; // front-left corner
  y: number;
  width: number;
  depth: number;
}

const overlaps = (a: [number, number, number, number], b: [number, number, number, number]) =>
  a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** The common area every nozzle reaches, or the bed when the printer has one nozzle. */
export function commonReach(bed: PrinterBed): [number, number, number, number] {
  return bed.nozzleAreas.reduce(
    (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])],
    bed.area,
  );
}

/**
 * Where to put the tower: the first spot, from the back-right corner, inside the area every nozzle
 * reaches and `TOWER_GAP_MM` clear of every piece and edge. PURE. null when there is no room, which
 * the caller reports: the layout has to leave room, not the tower squeeze in.
 */
export function towerSpot(pieces: Box[], bed: PrinterBed, width: number, depth = TOWER_DEPTH_MM): Tower | null {
  const g = TOWER_GAP_MM;
  const [rx0, ry0, rx1, ry1] = commonReach(bed);
  const boxes = pieces.map((p) => [p.min[0] - g, p.min[1] - g, p.max[0] + g, p.max[1] + g] as [number, number, number, number]);
  for (let y = ry1 - g - depth; y >= ry0 + g; y -= 1) {
    for (let x = rx1 - g - width; x >= rx0 + g; x -= 1) {
      const t: [number, number, number, number] = [x, y, x + width, y + depth];
      if (!boxes.some((b) => overlaps(b, t))) return { x, y, width, depth };
    }
  }
  return null;
}

/**
 * Is the tower inside the common reach and clear of every piece on bed 1? One line, or none. The
 * file states the tower's corner and width, not its depth (Studio works that out at slice time), so
 * a tower is judged as deep as the planning depth or to the back edge, whichever is less: a spot
 * Studio chose itself (phones-01's tower at y 209.9) passes, and the corner and width still must be
 * where both nozzles reach.
 */
export function towerProblem(tower: Tower, pieces: PieceBox[], bed: PrinterBed): string | null {
  const r = commonReach(bed);
  const depth = Math.max(0, Math.min(tower.depth, r[3] - tower.y));
  const t: [number, number, number, number] = [tower.x, tower.y, tower.x + tower.width, tower.y + depth];
  pieces = pieces.filter((p) => (p.plate ?? 1) === 1);
  if (t[0] < r[0] || t[1] < r[1] || t[2] > r[2] || tower.y >= r[3]) {
    return `placement: the prime tower (x ${f1(t[0])} to ${f1(t[2])}, y ${f1(t[1])} to ${f1(t[3])}) is outside the area both nozzles reach (x ${r[0]} to ${r[2]}, y ${r[1]} to ${r[3]})`;
  }
  const hit = pieces.find((p) => overlaps([p.min[0], p.min[1], p.max[0], p.max[1]], t));
  return hit ? `placement: the prime tower (x ${f1(t[0])}, y ${f1(t[1])}) overlaps ${hit.name}` : null;
}

// ── The check ────────────────────────────────────────────────────────────────────────────────────────

const f1 = (n: number) => n.toFixed(1);

/**
 * May this plate go on? PURE. `printer` is the file's `printer_settings_id` ("" when it names none),
 * `bed` that printer's bed (null when its profile could not be found). Rules:
 *   - the file names a printer, or Studio opens it on a stand-in bed;
 *   - every piece inside the bed, and under its height;
 *   - every piece on the floor;
 *   - on a plate that uses more than one filament, every piece inside the area every nozzle reaches
 *     (a filament slot is not a nozzle, so the safe rule is the common area, as the layout uses).
 */
export function checkPlacement(printer: string, bed: PrinterBed | null, pieces: PieceBox[], tower: Tower | null = null): PlacementFinding[] {
  const t = PLACEMENT_TOLERANCE_MM;
  if (!printer) {
    return [{ ok: false, line: "placement: the plate file names no printer, so Studio opens it on a stand-in bed (about 200 mm) and shows pieces off the plate. Write the printer's profile into the file" }];
  }
  if (!bed) return [{ ok: false, line: `placement: no Studio profile for the printer "${printer}" the file names, so its bed is unknown` }];
  if (pieces.length === 0) return [{ ok: false, line: "placement: the plate file has no pieces on it" }];
  // A piece on bed 2 or later is judged on its own bed: shift it back by where Studio draws that bed.
  const beds = Math.max(...pieces.map((p) => p.plate ?? 1));
  pieces = pieces.map((p) => {
    const [dx, dy] = plateOffset(p.plate ?? 1, beds, bed);
    if (dx === 0 && dy === 0) return p;
    return { ...p, name: `${p.name} (bed ${p.plate})`, min: [p.min[0] - dx, p.min[1] - dy, p.min[2]], max: [p.max[0] - dx, p.max[1] - dy, p.max[2]] };
  });
  const out: PlacementFinding[] = [];
  const [ax0, ay0, ax1, ay1] = bed.area;
  const slots = new Set(pieces.flatMap((p) => p.slots));
  let reach: [number, number, number, number] = bed.area;
  if (slots.size > 1 && bed.nozzleAreas.length > 1) {
    reach = bed.nozzleAreas.reduce(
      (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])],
      bed.area,
    );
  }
  for (const p of pieces) {
    const [x0, y0, z0] = p.min;
    const [x1, y1, z1] = p.max;
    const past: string[] = [];
    if (x0 < ax0 - t) past.push(`${f1(ax0 - x0)} mm past the left edge`);
    if (x1 > ax1 + t) past.push(`${f1(x1 - ax1)} mm past the right edge (x ${f1(x1)} > ${ax1})`);
    if (y0 < ay0 - t) past.push(`${f1(ay0 - y0)} mm past the front edge`);
    if (y1 > ay1 + t) past.push(`${f1(y1 - ay1)} mm past the back edge (y ${f1(y1)} > ${ay1})`);
    if (past.length > 0) out.push({ ok: false, line: `placement: ${p.name} is off the ${bed.printer} bed: ${past.join(", ")}` });
    else if (reach !== bed.area && (x0 < reach[0] - t || x1 > reach[2] + t || y0 < reach[1] - t || y1 > reach[3] + t)) {
      out.push({
        ok: false,
        line: `placement: ${p.name} (x ${f1(x0)} to ${f1(x1)}) is outside the area both nozzles reach (x ${reach[0]} to ${reach[2]}); a two-color plate needs every piece there`,
      });
    }
    if (z1 > bed.height + t) out.push({ ok: false, line: `placement: ${p.name} is ${f1(z1 - bed.height)} mm too tall (${f1(z1)} > ${bed.height})` });
    if (Math.abs(z0) > t) out.push({ ok: false, line: `placement: ${p.name} ${z0 > 0 ? "floats" : "sinks"} ${f1(Math.abs(z0))} mm ${z0 > 0 ? "above" : "into"} the bed` });
  }
  const towerLine = tower ? towerProblem(tower, pieces, bed) : null;
  if (towerLine) out.push({ ok: false, line: towerLine });
  if (out.length === 0) {
    const where = reach !== bed.area ? ", where both nozzles reach" : "";
    const t = tower ? `; prime tower at x ${f1(tower.x)}, y ${f1(tower.y)}, clear of them` : "";
    out.push({ ok: true, line: `placement: ${pieces.length} piece(s) inside the ${bed.printer} bed${where}${t}` });
  }
  return out;
}

// ── IO ───────────────────────────────────────────────────────────────────────────────────────────────

/** The Studio profiles folder beside a Studio binary, or null. */
export function profilesRootFor(studioBin: string): string | null {
  const root = join(dirname(dirname(studioBin)), "Resources", "profiles");
  return existsSync(root) ? root : null;
}

/** The bed of printer `name` from Studio's bundled profiles, following `inherits`. null when not found. */
export function loadPrinterBed(name: string, profilesRoot: string): PrinterBed | null {
  const lookup = studioPresetLookup(profilesRoot);
  const leaf = lookup(name, "machine");
  if (!leaf) return null;
  return bedFromProfile(name, flattenPreset(leaf, lookup).config);
}

/** The prime tower a project prints, or null: only with more than one filament and the tower on. */
export function towerFromProject(cfg: Record<string, unknown>, depth = TOWER_DEPTH_MM): Tower | null {
  const filaments = Array.isArray(cfg.filament_colour) ? cfg.filament_colour.length : 1;
  if (filaments < 2 || String(cfg.enable_prime_tower ?? "0") !== "1") return null;
  const first = (v: unknown) => Number(Array.isArray(v) ? v[0] : v);
  const x = first(cfg.wipe_tower_x);
  const y = first(cfg.wipe_tower_y);
  const width = Number(cfg.prime_tower_width ?? 35);
  if (![x, y, width].every(Number.isFinite)) throw new Error("the project's prime tower position cannot be read");
  return { x, y, width, depth };
}

/** The printer the file names, its prime tower, and every piece's box, read from the zip. */
export async function readPlateGeometry(threemf: string): Promise<{ printer: string; pieces: PieceBox[]; tower: Tower | null }> {
  const project = await readMember(threemf, "Metadata/project_settings.config");
  let printer = "";
  let tower: Tower | null = null;
  if (project) {
    const cfg = JSON.parse(project) as Record<string, unknown>;
    printer = typeof cfg.printer_settings_id === "string" ? cfg.printer_settings_id.trim() : "";
    tower = towerFromProject(cfg);
  }
  const models = new Map<string, string>();
  for (const m of await listMembers(threemf)) {
    if (!m.endsWith(".model")) continue;
    const xml = await readMember(threemf, m);
    if (xml === null) throw new Error(`could not read ${m} from ${threemf}`);
    models.set(`/${m}`, xml);
  }
  const settings = (await readMember(threemf, "Metadata/model_settings.config")) ?? "";
  return { printer, pieces: pieceBoxes(models, settings), tower };
}
