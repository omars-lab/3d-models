---
date: 2026-12-09
---

# The 3x figure's cap, torso and legs had folded faces

**Status:** cause found and fixed in the build script; rebuilt parts checked before the plate moves on.

## What happened

Omar looked at brick-figures-1 in Bambu Studio and said the hat "seems wrong": dark triangles all
over the figure's cap. Every part passed the closed-solid check (one piece, no open edges,
consistent winding), yet Blender found faces crossing each other in four parts:

| Part | Faces | Crossing |
|---|---|---|
| figure cap | 394,358 | 13,737 |
| left leg | 399,424 | 4,275 |
| right leg | 399,986 | 2,998 |
| torso | 399,998 | 2,122 |

The parts that never went through the thinning step had 2 to 18 (head, hips, arms, true-size cap).

## What was tried

1. **Blame the thinning.** These four were rebuilt as 0.05 mm voxel solids (`fit.py`'s fallback)
   and thinned to 200,000 triangles with Blender's edge collapse, which has no guard against
   folding. Replaced it with MeshLab's quadric collapse with flips refused
   (`.claude/skills/blender-mesh/scripts/thin.py`). The cap still had 12,318 crossing faces after it. MeshLab's
   own crossing count was no help either: it reported tens of thousands on the raw voxel mesh,
   so it cannot be trusted on these files.
2. **Ask why there were voxels at all.** Cut by hand from fresh files, the cap's joint gap came
   out of the plain boolean: one closed piece that reads back clean, about 7,000 faces, no voxels.

## The cause

`tools/ldraw/build-figure.sh`'s `cut` started from `figure<k>x/<part>.stl` whenever that file
existed. That was meant for the torso, cut twice in one run, but on a rebuild it picked up the
**previous build's output**. Each rebuild cut the gap again into an already-cut part, the boolean
result stopped reading back clean, the voxel fallback ran, and the thinning folded it. The script
also printed `build_done` after six `fit_failed` lines, because it only checked that each file
existed, and the old file always did.

## What replaced it

- A part cut twice continues from this run's own first cut, kept in the work folder.
- Any `fit_failed`, `thin_failed` or `repair_failed` line stops the build, and the read-back lines
  show in its log.
- `thin.py` stays in the skill for a mesh that truly needs thinning, but it is not the fix, and
  its crossing count is not a gate.

## Second round: the carve, and a check that proves the file (2026-12-10)

The hat still looked wrong in Studio after the first fix, and Studio's own panel said why: the 3x
cap had 124 broken edges (edges shared by more than two faces) and reversed faces. The build had
called it good because the read-back counted only open edges, allowed up to 1,000 of them, and
"it sliced alone" was taken as proof. It isn't: Studio slices a broken mesh without complaint.

What was tried, each judged by Studio's mesh check (`BambuStudio --info <file.stl>`):

| Try | 1.5x cap after it | Kept? |
|---|---|---|
| Carve shallower (0.6, 0.4 mm instead of 1) | 189 broken edges | no: depth was not the cause |
| Nudge the shifted copy 0.01 mm sideways | 190 | no |
| Blender's exact solver instead of Manifold | fell back to voxels | no |
| Merge points closer than 0.0001 or 0.001 mm | 138 | no |
| **Cut with (emblem minus the part moved 1 mm back), not (part minus its skin)** | **1** | **yes** |
| admesh on every printed part | 1 (open edges 0, faces turned outward) | yes |
| MeshLab split of the shared edges | torso broke into 7 pieces | no |

Logging each step inside Blender showed every stage clean in memory; the break came when the
result was written. The old carve's last cut subtracted a solid whose outer face *was* the part's
own surface, and the file written from that came back with hundreds of broken edges. The new
cutter is the same material, built so it shares no surface with the part.

What replaced it:

- `fit.py carve` cuts with the emblem minus the moved part.
- `build-figure.sh` mends every printed part with admesh (the standard STL repair tool), then runs
  Studio's mesh check on each: one piece, no open edges, at most 20 shared edges, else the build
  stops. The 1.5x parts pass with 0 to 13 shared edges, the volume unchanged by the mend (the cap
  1206.14 mm³ before and after), so those edges are places where two surfaces touch, not holes.
  Splitting them broke the parts apart; 20 is far under the 124 of the cap that looked wrong.
- `HAIRLINES` is back to 400 and is only the trigger for the voxel fallback, not a quality check.

The plate file named no printer, so Studio opened it on a 200 mm stand-in printer and flagged
pieces past that as "over the boundary". On Studio's own X2D printer every piece fits. Three tries
at writing a few X2D settings into the file were each refused as "invalid config". Fixed the same
day by writing Studio's whole profile, widened to the plate's filament count, and guarded by a
placement check that runs after every plate is built and before every send:
docs/design/printing/plate-placement-check-design.md.
