#!/usr/bin/env node
// Turn one LDraw library part into a printable STL, the route picked in
// docs/research/ldraw-figure-base-consolidated.md §3.1: three.js LDrawLoader + STLExporter.
//
//   node tools/ldraw/ldraw-to-stl.mjs 4485b --out src/BrickFigures/ldraw/4485b.stl [--scale 1] [--hi-res]
//
// - --hi-res swaps in the library's 48-sided primitives where they exist (see fetchHiRes); off by
//   default, so the figure parts' fits do not change.
// - Part files are fetched from the official library on first use and kept in tools/ldraw/.cache
//   (gitignored), so a rerun works offline.
// - Scaled 0.4 mm per LDraw unit times --scale, turned so LDraw's -Y up becomes +Z up, and moved so
//   the part sits on z = 0, centred on x and y.
// - Welded and checked: a part that does not come out closed fails loud (exit 1), since a slicer
//   would print it with holes. --allow-open writes it anyway.
// - Writes <out>.credit.txt: the attribution line §5 asks for, with every author in the part's tree.

import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { LDrawLoader } from "three/examples/jsm/loaders/LDrawLoader.js";
import { LDrawConditionalLineMaterial } from "three/examples/jsm/materials/LDrawConditionalLineMaterial.js";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";

const LIBRARY = "https://library.ldraw.org/library/official/";
const CACHE = join(dirname(fileURLToPath(import.meta.url)), ".cache");
const log = (ev, kv = "") => console.error(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${kv}`.trim());

function usage(msg) {
  console.error(`ldraw-to-stl: ${msg}\nusage: ldraw-to-stl.mjs <part id> --out <file.stl> [--scale N] [--allow-open]`);
  process.exit(2);
}

const args = process.argv.slice(2);
const part = args[0];
if (!part || part.startsWith("-")) usage("name the part, e.g. 4485b");
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
const out = flag("--out") ?? usage("--out is required");
const scale = Number(flag("--scale") ?? 1);
if (!(scale > 0)) usage("--scale must be a positive number");
const allowOpen = args.includes("--allow-open");
const hiRes = args.includes("--hi-res");

// Every file read, so the credit line can name every author and the newest library update.
const files = new Map(); // path -> text

// reply: an optional object that gets the server's status, for a caller that must tell a 404 from
// a failure (the loader fetches several files at once, so a shared "last status" would race).
async function fetchFile(path, reply = {}) {
  const local = join(CACHE, path);
  if (existsSync(local)) return readFileSync(local, "utf8");
  log("fetch_start", `path=${path}`);
  const res = await fetch(LIBRARY + path, { signal: AbortSignal.timeout(30000) });
  log("fetch_end", `path=${path} status=${res.status}`);
  reply.status = res.status;
  if (!res.ok) return null;
  const text = await res.text();
  mkdirSync(dirname(local), { recursive: true });
  writeFileSync(local, text);
  return text;
}

// --hi-res: use the library's 48-sided version of a primitive (p/48/<name>) where one exists, as
// LDView's "high-res primitives" setting does, instead of the 16-sided one the part names. A name
// with no p/48 twin (the library answers 404) is noted once in the cache (<path>.missing) so a rerun
// does not ask again. Any other failure (a 5xx, a rate limit, no network) falls back to the named
// primitive for this run only, and is not noted, so the next run asks again.
const hiResSwaps = new Set();
async function fetchHiRes(name) {
  const path = `p/48/${name}`;
  const missing = join(CACHE, `${path}.missing`);
  if (existsSync(missing)) return null;
  const reply = {};
  let text;
  try {
    text = await fetchFile(path, reply);
  } catch (err) {
    log("hi_res_fallback", `path=${path} msg="${err.message}"`);
    return null;
  }
  if (text === null) {
    if (reply.status === 404) { mkdirSync(dirname(missing), { recursive: true }); writeFileSync(missing, ""); }
    else log("hi_res_fallback", `path=${path} status=${reply.status}`);
    return null;
  }
  files.set(path, text);
  hiResSwaps.add(name);
  return text;
}

async function fetchData(fileName) {
  const name = fileName.replace(/\\/g, "/").toLowerCase();
  // Primitives only: a name with no folder that is not a part. Parts and subparts (s/) are left alone.
  if (hiRes && !name.includes("/") && name !== `${part}.dat`) {
    const text = await fetchHiRes(name);
    if (text !== null) return text;
  }
  // The loader sometimes passes a path that already names its folder ("parts/s/4485bs01.dat").
  const tries = /^(parts|p)\//.test(name) ? [name] : [`parts/${name}`, `p/${name}`];
  // A file already fetched is read from the cache, wherever it was found, before asking the server.
  const cached = tries.find((path) => existsSync(join(CACHE, path)));
  for (const path of cached ? [cached] : tries) {
    const text = await fetchFile(path);
    if (text !== null) { files.set(path, text); return text; }
  }
  throw new Error(`LDraw file "${fileName}" is in neither parts/ nor p/ of ${LIBRARY}`);
}

const loader = new LDrawLoader();
loader.setConditionalLineMaterial(LDrawConditionalLineMaterial);
loader.addDefaultMaterials();
loader.smoothNormals = false;
loader.partsCache.parseCache.fetchData = fetchData;

const mainText = await fetchData(`${part}.dat`);
const group = await new Promise((resolve, reject) => loader.parse(mainText, resolve, reject));

// Keep the faces only (LDraw also carries edge lines), in world space.
group.updateMatrixWorld(true);
const positions = [];
group.traverse((obj) => {
  if (!obj.isMesh) return;
  const geom = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
  const pos = geom.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
    // LDU -> mm, -Y up -> +Z up: (x, y, z) -> (x, z, -y).
    positions.push(v.x * 0.4 * scale, v.z * 0.4 * scale, -v.y * 0.4 * scale);
  }
});
if (positions.length === 0) { log("no_faces", `part=${part}`); process.exit(1); }

// --lay-flat: tip the part about the x axis (front to back) until the most of its underside rests
// on the bed. A cap's rim and peak lie on one slanted line in the library's frame (the head is
// level, the cap is not), so upright it would touch the bed at one point with its peak in the air.
if (args.includes("--lay-flat")) {
  let best = { deg: 0, span: -1 };
  // Whole steps, so 0 is exactly 0 (adding 0.05 600 times drifts).
  for (let step = -600; step <= 600; step++) {
    const deg = step * 0.05;
    const r = (deg * Math.PI) / 180, s = Math.sin(r), c = Math.cos(r);
    let lo = Infinity;
    for (let i = 0; i < positions.length; i += 3) lo = Math.min(lo, positions[i + 1] * s + positions[i + 2] * c);
    let yMin = Infinity, yMax = -Infinity;
    for (let i = 0; i < positions.length; i += 3) {
      if (positions[i + 1] * s + positions[i + 2] * c < lo + 0.05) { yMin = Math.min(yMin, positions[i + 1]); yMax = Math.max(yMax, positions[i + 1]); }
    }
    // On a tie the angle nearer 0 wins, as in fit.py's lay_flat_tilt.
    const span = yMax - yMin;
    if (span > best.span + 1e-6 || (Math.abs(span - best.span) <= 1e-6 && Math.abs(deg) < Math.abs(best.deg))) best = { deg, span };
  }
  const r = (best.deg * Math.PI) / 180, s = Math.sin(r), c = Math.cos(r);
  for (let i = 0; i < positions.length; i += 3) {
    const y = positions[i + 1], z = positions[i + 2];
    positions[i + 1] = y * c - z * s;
    positions[i + 2] = y * s + z * c;
  }
  // The part's own origin turns with it, so a cut along its axis must turn by the same angle.
  log("lay_flat", `part=${part} tilt_deg=${best.deg.toFixed(2)} resting_length_mm=${best.span.toFixed(2)}`);
}

// Sit on z = 0, centred on x and y. --keep-origin leaves the part where the library puts it (its
// origin at 0,0,0, still z up), so parts can be put together in the library's own pose.
const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < positions.length; i++) { const k = i % 3; min[k] = Math.min(min[k], positions[i]); max[k] = Math.max(max[k], positions[i]); }
const shift = args.includes("--keep-origin") ? [0, 0, 0] : [-(min[0] + max[0]) / 2, -(min[1] + max[1]) / 2, -min[2]];
for (let i = 0; i < positions.length; i++) positions[i] += shift[i % 3];
// Where the part's own origin landed: for a hat, the axis of its socket; for a head, of its stud.
log("origin", `part=${part} origin_mm="${shift.map((s) => s.toFixed(3)).join(" ")}"`);

// Weld at 0.01 LDU into shared vertices and triangles.
const tol = 0.004 * scale;
const verts = [];
const ids = new Map();
const vid = (i) => {
  const p = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
  const k = p.map((x) => Math.round(x / tol)).join(",");
  if (!ids.has(k)) { ids.set(k, verts.length); verts.push(p); }
  return ids.get(k);
};
let tris = [];
for (let t = 0; t < positions.length / 9; t++) {
  const a = vid(t * 3), b = vid(t * 3 + 1), c = vid(t * 3 + 2);
  if (a !== b && b !== c && a !== c) tris.push([a, b, c]);
}

/** Edges used by other than two triangles. */
function openEdges() {
  const count = new Map();
  for (const [a, b, c] of tris) for (const [p, q] of [[a, b], [b, c], [c, a]]) {
    const e = p < q ? `${p}_${q}` : `${q}_${p}`;
    count.set(e, (count.get(e) ?? 0) + 1);
  }
  return [...count].filter(([, n]) => n !== 2).map(([e]) => e.split("_").map(Number));
}

// Repair T-junctions. The library builds a part from smaller pieces, and where one piece's long
// edge meets two short edges of its neighbour, the corner between the short ones sits on the long
// edge without being one of its vertices: the surface is closed, but not edge to edge. Split each
// such long edge at that corner (the triangle becomes a fan), until no open edge has an open
// edge's end lying on it. Real holes are left, and still fail the check below.
const before = openEdges().length;
for (let round = 0; round < 10; round++) {
  const open = openEdges();
  if (!open.length) break;
  const ends = [...new Set(open.flat())];
  const onEdge = (a, b) => {
    const A = verts[a], B = verts[b];
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    const L2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
    const hits = [];
    for (const v of ends) {
      if (v === a || v === b) continue;
      const P = verts[v];
      const t = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1] + (P[2] - A[2]) * d[2]) / L2;
      if (t <= 1e-6 || t >= 1 - 1e-6) continue;
      const dist2 = [0, 1, 2].reduce((s, k) => s + (A[k] + t * d[k] - P[k]) ** 2, 0);
      if (dist2 < (2 * tol) ** 2) hits.push([t, v]);
    }
    return hits.sort((x, y) => x[0] - y[0]).map(([, v]) => v);
  };
  const openSet = new Set(open.map(([p, q]) => `${p}_${q}`));
  const isOpen = (p, q) => openSet.has(p < q ? `${p}_${q}` : `${q}_${p}`);
  let split = 0;
  const next = [];
  for (const tri of tris) {
    let done = false;
    for (let k = 0; k < 3 && !done; k++) {
      const a = tri[k], b = tri[(k + 1) % 3], c = tri[(k + 2) % 3];
      if (!isOpen(a, b)) continue;
      const mids = onEdge(a, b);
      if (!mids.length) continue;
      const chain = [a, ...mids, b];
      for (let i = 0; i + 1 < chain.length; i++) next.push([chain[i], chain[i + 1], c]);
      split++;
      done = true;
    }
    if (!done) next.push(tri);
  }
  tris = next;
  if (!split) break;
}
// Holes left are real (faces the library leaves out where parts join). They are repaired in
// Blender (.claude/skills/blender-mesh/scripts/repair.py), which also merges a part's overlapping pieces; this script only reports them.
const open = openEdges().length;
const size = [0, 1, 2].map((k) => (max[k] - min[k]).toFixed(2)).join(" x ");
log("mesh", `part=${part} triangles=${tris.length} open_edges=${open} open_before_repair=${before} size_mm="${size}"`
  + (hiRes ? ` hi_res_swaps=${hiResSwaps.size} swapped="${[...hiResSwaps].sort().join(" ")}"` : ""));
if (open > 0 && !allowOpen) {
  log("open_mesh", `part=${part} open_edges=${open} msg="not a closed solid; pass --allow-open and repair it with .claude/skills/blender-mesh/scripts/repair.py"`);
  process.exit(1);
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.Float32BufferAttribute(tris.flatMap((t) => t.flatMap((v) => verts[v])), 3));
geometry.computeVertexNormals();
const stl = new STLExporter().parse(new THREE.Mesh(geometry), { binary: true });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(stl.buffer));

// The credit line (research §5): every author in the tree, the title, the licence.
const title = (mainText.split("\n")[0] ?? "").replace(/^0\s*/, "").trim();
const authors = new Set();
let dual = false;
for (const text of files.values()) {
  const m = text.match(/^0\s+Author:\s*(.+)$/m);
  if (m) authors.add(m[1].trim());
  if (/CC BY 2\.0/.test(text)) dual = true;
}
const credit = [
  `${out.split("/").pop()}: converted from LDraw part ${part}.dat "${title}"`,
  `(${LIBRARY}parts/${part}.dat) and the LDraw sub-files and primitives it uses, by ${[...authors].join("; ")}.`,
  `LDraw.org Parts Library, licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)` +
    (dual ? `, some files also CC BY 2.0 (https://creativecommons.org/licenses/by/2.0/)` : "") + `.`,
  `Modified: converted to STL, rescaled ${scale}x.`,
  `LEGO® is a trademark of the LEGO Group, which does not sponsor or endorse this project.`,
].join("\n");
writeFileSync(`${out}.credit.txt`, credit + "\n");
log("wrote", `out=${out} files=${files.size} authors=${authors.size}`);
