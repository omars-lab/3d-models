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
