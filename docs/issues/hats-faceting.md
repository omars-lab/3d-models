---
date: 2026-12-15
---

# Faceted hats: the 48-sided swap does not reach the domes; subdivision does

**Status:** a fix found and tried on screen for three of six hats. On screen only: nothing here was sliced or printed (printing is on hold, Omar,
2026-12-14).

## The problem

Omar did not like the hats-1 print. One of his three reasons was "faceted, blocky curves". The
backlog's "Next hats plate" row guessed at the cause: the LDraw parts name 16-sided primitives, and
`tools/ldraw/ldraw-to-stl.mjs` never swaps in the library's 48-sided `p/48/` versions. It said to
try that swap first.

## Tried first: the 48-sided primitive swap

`ldraw-to-stl.mjs --hi-res` now loads `p/48/<name>` before `p/<name>` when the library has one
(as LDView's "high-res primitives" setting does). It is off by default, so the figure parts' fits
do not change.

Each hat at 2.5x, left without the swap and right with it:

![Six hats, each without and with the 48-sided swap](hats-faceting-media/hi-res-swap.webp)

| Hat (part) | Primitives swapped | Triangles | Open edges after converting |
|---|---|---|---|
| Cap (4485b) | 8 | 570 → 956 | 0 → 382 |
| Top hat (3878) | 10 | 576 → 1472 | 64 → 224 |
| Hard hat (3833) | 11 | 566 → 998 | 88 → 424 |
| Chef's hat (3898) | 5 | 1084 → 1536 | 64 → 476 |
| Bowler (95674) | 6 | 768 → 1120 | 0 → 64 |
| Cowboy hat (3629) | 6 | 1502 → 1794 | 24 → 92 |

What it showed:

- Only the top hat got smooth: it is built from ready-made cylinders and rings.
- The domes of the cap, hard hat, chef's hat and bowler, and the cowboy hat's crown, are drawn
  face by face inside each part file, 16 faces a turn. No primitive swap reaches them, so they
  look the same.
- The swap opens seams where 48-sided primitives meet faces drawn for 16 sides: the cap went
  from a closed mesh to 382 open edges, which the repair step must then close.

So the swap is kept as an option, but it is not the fix.

## What worked: subdivision with sharp edges kept

`fit.py smooth` (in `.claude/skills/blender-mesh/`) joins the triangles into quads, marks every
edge sharper than 35° as a full crease, and applies three levels of Catmull-Clark subdivision.
That is the standard way modellers round a low-poly shape. The facets become one smooth curve, and
the creased edges (a brim's rim, the peak's edge, the bowler's band) stay crisp. The hat gets about
3% smaller in volume.

Before and after, the three hats whose converted mesh repairs by exact union:

![Cap, top hat and bowler, before and after smoothing](hats-faceting-media/smooth.webp)

| Hat | Triangles after | Volume change |
|---|---|---|
| Cap | 39,872 | -177 mm³ of 5,862 |
| Top hat | 31,360 | -364 mm³ of 14,471 |
| Bowler | 50,176 | -248 mm³ of 5,801 |

## Tried and dropped

A voxel remesh (0.15 mm) followed by a volume-keeping Laplacian smooth: 559,000 triangles, three
minutes, and the facets stayed. The smooth only softened their edges, since each facet is about
5 mm across at 2.5x.

## Smoothing before the repair (2026-12-15, later)

The hard hat, chef's hat and cowboy hat come out of the converter with holes. Each fails the exact
union for its own reason: the hard hat and cowboy hat keep open edges after it (338 and 70), and
the chef's hat stays three closed pieces. So `repair.py` falls back to a voxel rebuild of more than
a million faces, which `fit.py smooth` refuses. The way round: smooth the converter's own output
first (`fit.py smooth ... open`, which merges close points and makes the face winding agree first; pieces that only overlap can part a little along the join, which the voxels then seal), then repair.
The 0.1 mm voxels keep the smooth curve, and the volumes stay close (4,511 → 4,520, 10,548 →
10,268 and 7,381 → 7,286 mm³). Top row as converted, bottom row smoothed then repaired:

![Hard hat, chef's hat and cowboy hat, before and after smoothing](hats-faceting-media/smooth-before-repair.webp)

`SMOOTH=1 tools/ldraw/build-hats.sh` does this for every hat and writes to
`src/BrickFigures/hats-smooth/`, so the files hats-1 printed stay as they are. In the full build
two hats still fail a later check, so the script's `no_smooth` list leaves them faceted:

- **Cowboy hat:** the voxel repair pinches the smoothed brim. 396 edges are shared by more than two
  faces (admesh, which counts only open edges, sees none), and `fit.py slim` refuses it at any
  face count.
- **Chef's hat:** after the sticker pocket is cut, Studio's mesh check finds 21 edges shared by
  three or more faces, one over the 20 allowed.

The finished display pieces from that build (cap, top hat, hard hat and bowler at 2.5x, each with
its flat base and sticker pocket). All eight hats pass Studio's mesh check:

![Four smoothed display hats](hats-faceting-media/display-smooth.webp)

## Still open

- The cowboy hat and chef's hat, above. A finer voxel for the cowboy hat's brim, or a light cage
  (decimate, crease, subdivide) for either, are the next things to try.
- The smoothed hard hat: the wavy brim edge seen first went away once the face winding was made
  to agree before smoothing (#1092's review). Two small things remain in the render: the brim's
  outline still looks slightly many-sided from behind, and small nubs stand up where the ribs meet
  the sticker pocket. Check both in the slice preview before it prints.
- Smoothing fixes one of Omar's three reasons. The other two, toy shapes rather than real hats and
  a rough print finish, are not touched here, and nor is his wish for a hollow middle.
