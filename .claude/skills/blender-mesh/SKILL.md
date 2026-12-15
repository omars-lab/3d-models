---
name: blender-mesh
description: Fix and shape a printable mesh with Blender, run without a window - repair a part that is not one closed solid, cut a measured fit gap into a socket around the part that goes into it, carve a shape a set depth into a face, set a part on the bed and report how much of it touches, and thin a mesh with millions of triangles. Use for "repair this mesh", "is this STL closed", "it comes out as several pieces", "give this joint a gap", "the pins won't fit", "carve the emblem into it", "the STL is too big", "Blender". NOT for designing new geometry (that is bikar or OpenSCAD) and NOT for slicing (that is the bambu skill).
---

# blender-mesh: repair, fit and carve meshes in Blender

Blender (installed with `brew install --cask blender`, 2026-12-09) runs here with no window:
`blender -b --factory-startup --python <script> -- <args>`. Omar chose it as the most capable mesh
tool. The question to ask of every use is the one he set: **does it save print time**, by
getting a print right the first time or by using less plastic and support.

Every script logs one line per step, `ev=<name> key=value`, and ends with a success line or a
`*_failed` line and exit 1. A fallback is always logged, never silent.

## Scripts — when to use each

| Script | What it does | When to use | Exact command |
|---|---|---|---|
| `scripts/repair.py` | Merges coinciding points, fills holes, joins overlapping pieces with an exact self-union. Falls back to a 0.1 mm voxel solid only if that fails. | A mesh that is not one closed solid: several pieces, open edges, or faces missing (LDraw parts, downloads). | `blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/repair.py -- in.stl out.stl` |
| `scripts/fit.py measure` | Reports how much two parts overlap as drawn, how much a given gap would cut, and the box that cut reaches (`cut_box`, x,y,z ranges in mm). | Before cutting a joint: to see which parts meet, and where. Both meshes must share one frame (the assembled pose). | `... fit.py -- measure socket.stl insert.stl 0.2` |
| `scripts/fit.py cut` | Grows each insert by the gap and subtracts it from the socket (Manifold boolean). Drops slivers, reads the written file back, rebuilds as a 0.05 mm voxel solid if it would read back open, then thins it. | A joint drawn with no gap (pins, studs, sockets) that must go together when printed. The gap is the printer's, so it is the same at any scale. | `... fit.py -- cut socket.stl out.stl 0.15 insert.stl [insert2.stl ...]` |
| `scripts/fit.py carve` | Cuts a shape a set depth into the faces that look toward -y, keeping the depth on curved faces. Fails if it takes more than the shape's outline times the depth: the prism then reached faces inside the part (start it in front of them). | An emblem or label cut into a part's front. The shape is an extruded prism (from OpenSCAD) in the part's frame. | `... fit.py -- carve part.stl prism.stl out.stl 1.0` |
| `scripts/fit.py place` | Sets a part on z = 0, centred, and reports its size and how much area touches the bed. | Before a part goes on a plate: near-zero bed contact means it needs supports or a brim. | `... fit.py -- place in.stl out.stl` |
| `scripts/fit.py trim` | Keeps only what lies in a box, then marks the piece with 1 to n small slots on the first allowed side with room (`back`, `front`, `right`, `left`, `top`), or holes in a thin tag on the bed when none has room (`tag` alone skips the slots). Checks the box cut and the tag really took (Manifold can return its input unchanged), retrying with the exact solver, and fails if the part covers the tag's holes or a side name is unknown. Its output may keep hairline open edges where a tag meets a curve (logged as `needs_mend=1`): mend it with admesh and run Studio's check (`mend` and `studio_check` in `tools/ldraw/build-lib.sh`) before it prints. | A fit test cut from a large part, or several look-alike test pieces that must be told apart off the bed (`tools/ldraw/build-joint-test.sh`). A box of ±999 keeps the whole part. Place the box with `measure`'s `cut_box`, so it holds the whole joint. | `... fit.py -- trim in.stl out.stl xmin xmax ymin ymax zmin zmax 2 [back,front]` |
| `scripts/fit.py display` | Makes a hat a solid display piece: fills everything under it within `fill_r` of its socket's axis (0.2 mm columns up to the first face above, so creases and pleats keep their shape), drops any air the fill sealed in, rests it flat (`auto` = the lay-flat tilt), cuts the base flat one layer up, and cuts a round sticker pocket 0.4 mm deep straight down into the crown's top, plugging a crease that runs through it. `auto` sticker picks the largest round size sold by the inch that sits on the crown. Logs `ev=displayed` with size, bed contact and pocket size. | A hat (or anything that sits on a head) printed for a shelf, with no head inside: Omar's "Display only, no head" (2026-12-13). Input converted with `ldraw-to-stl.mjs --keep-origin` and repaired. `tools/ldraw/build-hats.sh` runs it for every hat. | `... fit.py -- display hat.stl out.stl 13.75 auto 12.7` (fill radius mm, tilt deg or `auto`, sticker mm or `auto`, [depth mm]) |
| `scripts/fit.py lead-in` | Cuts a 45° countersink, `run` mm deep, at the mouth of every round hole of the given diameter that opens upward. Finds holes from their wall faces (24 or more on one axis, facing it from all round), so pins are left alone, and two holes on one axis at different heights are two holes. Skips and logs: a wall that is not a full circle (a slot's round end), a hole capped at its top (a well from the bed face), and a hole too shallow for the run. Cuts one cone at a time, so close sockets don't make a crossing cutter. Refuses an input that already has open edges (mend it first). Keeps the piece count (a plate object may hold two halves), reads the file back, fails when no hole is found. | To try a lead-in on pin sockets before bikar draws one: the diameter is the pin plus its gap (1.2 + 0.25 = 1.45 on the coasters). Tried on closeout-1's MIDDLE-STOCK, 7 sockets: 0.3 mm took 1.63 mm³ and left the slice time unchanged; 0.2 mm took 0.69 mm³ and was not sliced ([research](../../../docs/research/blender-print-time.md)). | `... fit.py -- lead-in in.stl out.stl 1.45 0.2` |
| `scripts/fit.py smooth` | Rounds off a low-poly closed mesh's flat facets. Joins its triangles into quads, marks every edge sharper than `sharp_deg` (default 35) as a full crease so rims and steps stay crisp, and applies Catmull-Clark subdivision (`levels`, default 3, four times the faces per level). Refuses a mesh that would pass 200,000 faces, such as one `repair.py` rebuilt from voxels. Logs `ev=smoothed` with the creased edge count and the volume change (about 3% smaller). | An LDraw hat whose dome is drawn as 16 flat faces a turn: the 48-sided primitive swap (`ldraw-to-stl.mjs --hi-res`) does not reach those ([issue](../../../docs/issues/hats-faceting.md)). With `open` it takes the converter's own output (open edges and overlapping pieces allowed; points merged within 0.1 µm and face winding made to agree first; pieces that only overlap can part along the join, so check the render), writes it unchecked, and leaves closing it to `repair.py`: the route for hats whose repair falls back to voxels. `SMOOTH=1 tools/ldraw/build-hats.sh` runs it that way on every hat. | `... fit.py -- smooth in.stl out.stl [35] [3] [open]` |
| `scripts/fit.py slim` | Thins a mesh to 200,000 triangles (through `thin.py`) and checks it is still closed. | A voxel-built mesh, or any STL so large the plate builder runs out of memory. | `... fit.py -- slim in.stl out.stl` |
| `scripts/thin.py` | MeshLab's quadric collapse with face flips refused (Blender's own collapse folded faces through each other), plus a crossing-face count. Runs under `uv`, not Blender. | Called by `fit.py slim`; by hand to thin a dense mesh or to report crossings (a report only: its count is unreliable on voxel meshes). | `uv run --with pymeshlab python .claude/skills/blender-mesh/scripts/thin.py in.stl out.stl [--max 200000]` or `... thin.py --check a.stl b.stl` |

## Rules learned the hard way

- **Run one Blender job at a time on big meshes.** Four at once, each loading 300–660 MB, ran the
  Mac out of memory and took every background server down with them (2026-12-09).
- **Thin before counting.** The piece count walks every face in Python; on millions of faces it
  takes many minutes. `slim` runs Blender's own collapse first.
- **Never trust "closed" in memory.** An STL keeps no links between faces, so a mesh can read back
  with open edges. `fit.py` writes the file and reads it back before it passes.
- **A fallback is a finding, not a fix.** If `fit.py` logs `fit_fallback`, find out why the boolean did not read back clean before trusting the voxel part; the brick figure's folded faces came from a build re-cutting its own old output (docs/issues/brick-figure-folded-faces.md).
- **Judge a finished part with Studio's mesh check, not "it sliced".** `BambuStudio --info
  <file.stl>` reports pieces, open edges and broken edges; Studio slices a broken mesh without a
  word (the 3x carved cap sliced with 124 broken edges and showed dark patches). Mend with admesh
  (the standard STL repair tool) before checking. `build-figure.sh` does both on every part.
- **Never cut with a solid that shares the part's own surface.** Clean in memory, the result
  writes an STL with hundreds of broken edges; build the cutter so it stands clear of the surface
  (`fit.py carve`, 2026-12-10).
- **A file over 100 MB cannot be pushed to GitHub.** Thin it before committing, and keep generated
  in-between meshes out of git (rebuild them instead).

## Where it is used

- The brick figure: `tools/ldraw/build-figure.sh <k> <folder> [shirt ...]` runs `repair.py` on
  each LDraw part and `fit.py` for the joints, the carved shirts and the print turn
  (`src/BrickFigures/figure1.5x/README.md`).
- The display hats: `tools/ldraw/build-hats.sh` runs `repair.py`, `fit.py slim` and
  `fit.py display` on each hat in its table (`src/BrickFigures/hats/`, plate hats-1).
- Pin sockets: `fit.py lead-in` made the test piece for a socket lead-in (2026-12-13). What else
  Blender can do for print time, ranked, is in
  [docs/research/blender-print-time.md](../../../docs/research/blender-print-time.md).
