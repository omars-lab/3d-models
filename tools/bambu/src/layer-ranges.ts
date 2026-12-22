/**
 * Layer heights by height on one piece (`layer_ranges:` on an `stl:` item): the plate's layer height
 * below and between the ranges, and each range's own height inside it, as Bambu Studio's "height
 * range modifier" does.
 *
 * Why: the maker of the flat foil-balloon letters (3D Printed Mom) prints each letter's rounded face
 * at 0.16, 0.12 and then 0.08 mm toward the top, so the dome comes out smooth, and keeps 0.2 mm below.
 * Each letter's project file holds its own ranges. A slice of the maker's A at a flat 0.2 mm laid 139
 * layers and took 1 h 43 min; with its ranges, 224 layers and 2 h 15 min. A whole plate at a flat
 * 0.12 mm took 18 h 53 min against 10 h 25 min at 0.2 (garland-sara, 2026-12-20).
 *
 * How Studio reads them (2026-12-20): `Metadata/layer_config_ranges.xml` holds one `<object id="N">`
 * per piece with ranges, where N is the piece's 1-based place among the build items of
 * `3D/3dmodel.model`, not its 3MF id. `min_z`/`max_z` are heights on the bed, from the piece's lowest
 * point. Seen: on a two-letter plate, a range for N = 1 changed the A only and one for N = 2 the D.
 * On garland-sara-1, N taken from `model_settings.config`'s order gave letters other letters'
 * ranges (the read-back failed); N taken from the build order passed per object on both garland
 * plates, each letter's fine layers starting at its own range.
 *
 * The recipe gives the ranges in the mesh's own size, as the maker's file holds them; compose scales
 * them by the item's z scale. Every function here is PURE.
 */

/** One range: from and to are heights in mm above the piece's lowest point, at the mesh's own size. */
export interface LayerRange {
  from_mm: number;
  to_mm: number;
  layer_mm: number;
}

/** The layer heights a range may take: the X2D 0.4 nozzle's own `min_layer_height` and
 *  `max_layer_height` (0.08 and 0.28, read from a garland-sara slice's project_settings.config). A value
 *  outside is refused rather than left for Studio to clamp without a word. */
const MIN_LAYER = 0.08;
const MAX_LAYER = 0.28;

/** Check a recipe's `layer_ranges:`: a list of `{from_mm, to_mm, layer_mm}`, each from below its to, in
 *  order with no overlap, every layer height from 0.08 to 0.28 mm. Throws naming the item and the range. */
export function checkLayerRanges(raw: unknown, where: string): LayerRange[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error(`${where}: \`layer_ranges:\` must be a list of { from_mm, to_mm, layer_mm }, lowest first`);
  }
  const out: LayerRange[] = [];
  raw.forEach((r, i) => {
    const at = `${where}: \`layer_ranges[${i}]\``;
    if (!r || typeof r !== "object" || Array.isArray(r)) throw new Error(`${at} must be a mapping of from_mm, to_mm, layer_mm`);
    const m = r as Record<string, unknown>;
    for (const k of Object.keys(m)) {
      if (!["from_mm", "to_mm", "layer_mm"].includes(k)) throw new Error(`${at}.${k} is not a range setting; it takes from_mm, to_mm, layer_mm`);
    }
    const num = (k: string) => {
      const v = m[k];
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0) throw new Error(`${at}.${k} must be a number of mm, 0 or more, got ${JSON.stringify(v)}`);
      return v;
    };
    const range = { from_mm: num("from_mm"), to_mm: num("to_mm"), layer_mm: num("layer_mm") };
    if (range.to_mm <= range.from_mm) throw new Error(`${at}: to_mm ${range.to_mm} is not above from_mm ${range.from_mm}`);
    if (range.layer_mm < MIN_LAYER || range.layer_mm > MAX_LAYER) {
      throw new Error(`${at}.layer_mm must be from ${MIN_LAYER} to ${MAX_LAYER} mm, got ${range.layer_mm}`);
    }
    const prev = out[out.length - 1];
    if (prev && range.from_mm < prev.to_mm) throw new Error(`${at} starts at ${range.from_mm}, inside the range before it (to ${prev.to_mm})`);
    out.push(range);
  });
  return out;
}

/** The ranges at the size the piece is printed: heights times the item's z scale, to 0.001 mm. */
export function scaleLayerRanges(ranges: LayerRange[], zScale: number): LayerRange[] {
  const r3 = (v: number) => Math.round(v * zScale * 1000) / 1000;
  return ranges.map((r) => ({ from_mm: r3(r.from_mm), to_mm: r3(r.to_mm), layer_mm: r.layer_mm }));
}

/** Studio's `layer_config_ranges.xml` for an arranged plate: each object of a named piece gets its
 *  ranges under its 1-based place among the `<item objectid>`s of `3D/3dmodel.model`'s build, which
 *  is the order Studio loads objects in. Its name comes from `model_settings.config` by that id; that
 *  file's own order is never used (keyed by it, garland-sara-1's letters got each other's ranges). Throws when a name matches no object, or a
 *  build item has no name, since then the file is not the plate this recipe arranged. PURE. */
export function layerRangesXml(modelXml: string, settingsXml: string, byName: Map<string, LayerRange[]>): string {
  const nameById = new Map<string, string>();
  for (const m of settingsXml.matchAll(/<object id="(\d+)">([\s\S]*?)<\/object>/g)) {
    const name = /<metadata key="name" value="([^"]*)"\/>/.exec((m[2] ?? "").split(/<part\b/)[0] ?? "")?.[1];
    if (name !== undefined) nameById.set(m[1]!, name);
  }
  const build = (/<build\b[^>]*>([\s\S]*?)<\/build>/.exec(modelXml)?.[1] ?? "").matchAll(/<item\b[^>]*\bobjectid="(\d+)"/g);
  const names = [...build].map((m) => {
    const name = nameById.get(m[1]!);
    if (name === undefined) throw new Error(`build item ${m[1]} has no object of that id in model_settings.config`);
    return name;
  });
  const missing = [...byName.keys()].filter((n) => !names.includes(n));
  if (missing.length > 0) throw new Error(`no object named ${missing.join(", ")} in the arranged plate`);
  const blocks = names.flatMap((name, i) => {
    const ranges = byName.get(name);
    if (!ranges) return [];
    const rows = ranges.map(
      (r) =>
        `  <range min_z="${r.from_mm}" max_z="${r.to_mm}">\n` +
        `   <option opt_key="extruder">0</option>\n` +
        `   <option opt_key="layer_height">${r.layer_mm}</option>\n` +
        `  </range>\n`,
    );
    return [` <object id="${i + 1}">\n${rows.join("")} </object>\n`];
  });
  return `<?xml version="1.0" encoding="utf-8"?>\n<objects>\n${blocks.join("")}</objects>\n`;
}

/** Each object's layer tops in the G-code, one entry per object (its label id), named from
 *  `slice_info.config`: a layer counts for an object when the object prints on it. Per object, not
 *  per name, since an item's `count` copies share a name and one copy can miss its ranges. PURE. */
export function layerTopsByObject(gcode: string, sliceInfoXml: string): { name: string; label: string; tops: number[] }[] {
  const nameOf = new Map<string, string>();
  for (const m of sliceInfoXml.matchAll(/<object identify_id="(\d+)" name="([^"]*)"/g)) nameOf.set(m[1]!, m[2]!);
  const tops = new Map<string, number[]>();
  let z: number | null = null;
  for (const line of gcode.split("\n")) {
    if (line.startsWith("; Z_HEIGHT:")) z = Number(line.slice(11));
    const m = /^; start printing object, unique label id: (\d+)/.exec(line);
    if (m && z !== null) {
      const list = tops.get(m[1]!) ?? [];
      if (list[list.length - 1] !== z) list.push(z);
      tops.set(m[1]!, list);
    }
  }
  return [...tops].map(([label, t]) => ({ name: nameOf.get(label) ?? `label ${label}`, label, tops: t }));
}

/** What the read-back found wrong: every object of a piece with ranges must begin its fine layers at
 *  its first range's start (within one plate layer) and print some layer of each range's height
 *  inside that range, and every other object no layer finer than the plate's own; [] when the G-code
 *  is as the recipe says. PURE. */
export function layerRangesMissing(
  objects: { name: string; label: string; tops: number[] }[],
  want: { name: string; ranges: LayerRange[] }[],
  plateLayer: number,
): string[] {
  const problems: string[] = [];
  const wanted = new Map(want.map((w) => [w.name, w.ranges]));
  for (const o of objects) {
    const st = o.tops.slice(1).map((z, i) => ({ z, h: Math.round((z - o.tops[i]!) * 1000) / 1000 }));
    const who = `${o.name} (object ${o.label})`;
    const ranges = wanted.get(o.name);
    if (!ranges) {
      const fine = st.filter((s) => s.h < plateLayer - 0.01);
      if (fine.length > 0) problems.push(`${who}: ${fine.length} layer(s) finer than the plate's ${plateLayer} mm, the recipe sets no ranges for it`);
      continue;
    }
    // Where the fine layers begin: Studio starts them at the first plate-layer top at or above the first
    // range's start, so the first thinner layer's bottom sits in [start, start + one plate layer). A check
    // that only finds each height somewhere would pass two letters with overlapping bands and swapped
    // ranges. Two starts less than one plate layer apart still cannot be told apart this way.
    const first = st.find((s) => s.h < plateLayer - 0.01);
    const start = ranges[0]!.from_mm;
    const bottom = first ? first.z - first.h : NaN;
    if (first && (bottom < start - 0.01 || bottom > start + plateLayer - 0.01)) {
      problems.push(`${who}: its fine layers begin at ${Math.round(bottom * 1000) / 1000} mm, not at its range's ${start} mm`);
    }
    for (const r of ranges) {
      const hit = st.some((s) => Math.abs(s.h - r.layer_mm) < 0.006 && s.z > r.from_mm && s.z <= r.to_mm + 0.01);
      if (!hit) problems.push(`${who}: no ${r.layer_mm} mm layer between ${r.from_mm} and ${r.to_mm} mm`);
    }
  }
  for (const w of want) if (!objects.some((o) => o.name === w.name)) problems.push(`${w.name}: not in the G-code`);
  return problems;
}
