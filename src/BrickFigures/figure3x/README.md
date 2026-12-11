# The 3x figure's parts

Generated, not edited by hand, by `tools/ldraw/build-figure.sh 3` as it stood on 2026-12-09
(about 15 minutes). Only `print/` is kept in git, since it is what the plate recipe pins. The
script now takes a folder (`build-figure.sh <k> <folder> [shirt ...]`) and refuses to write here,
so these files stay as they were built.

The figure was first built at 4x (16 cm tall). Its headless slice came to about 18 hours, and Omar
chose "make smaller, one plate" (2026-12-09), so it prints at 3x: 12 cm tall, about 42% of the
plastic.

## Joint gaps

A gap is cut into every socket around the part that goes into it, by `.claude/skills/blender-mesh/scripts/fit.py cut`.
The gaps are the printer's, not the figure's, so they are the same at every size.

| Socket | Takes | Gap a side | Why this gap |
|---|---|---|---|
| head | torso's neck post | 0.15 mm | turns, holds its pose |
| cap | head's stud | 0.15 mm | stays on, comes off by hand |
| torso | both arms' shoulder pins | 0.2 mm | the pin's lip has to pass the hole |
| torso | hips | 0.1 mm | stays put |
| each arm | its hand's wrist pin | 0.15 mm | turns, holds its pose |
| each leg | hips' leg pins | 0.15 mm | swings, holds its pose |

These are first guesses, settled by the first print (the plate page's "After the print").

## The emblem

The CTO emblem is cut 1 mm deep into the shirt front (21.6 mm across, 3x the true-size shirt box)
and the cap's crown (14.4 mm), by `fit.py carve` (Omar, 2026-12-09: "a version of the icon where
its carved into hat and shirt").

## Print turn

`print/<part>.stl` is each part turned the way it prints and set on the bed (`BrickFigure.scad`
`printed`): pins upright so their layers run along them.

Where a cut would leave the file open when read back, `fit.py` rebuilds that part as a 0.05 mm
voxel solid and thins it to about 200,000 triangles (the legs, the carved torso and the cap); each
such step is logged.
