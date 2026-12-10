# The 1.5x figure's parts

Generated, not edited by hand: `tools/ldraw/build-figure.sh 1.5` builds every file here from the
LDraw library (a few minutes). Only `print/` is kept in git, since it is what the plate recipe
pins; the in-between files are rebuilt by the script.

The figure was first built at 4x (16 cm tall), which came to about 18 hours; Omar chose "make
smaller, one plate" (2026-12-09), so it went to 3x (12 cm). At 3x it overflowed Studio's bed, and
Omar asked for 1.5x (2026-12-10: "can we do 1.5x in size instead of 3/4x"): 6 cm tall, about an
eighth of the 3x plastic.

## Joint gaps

A gap is cut into every socket around the part that goes into it, by
`.claude/skills/blender-mesh/scripts/fit.py cut`. The gaps are the printer's, not the figure's, so
they are the same at every size, and at 1.5x they are a larger share of each joint.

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

The CTO emblem is cut 1 mm deep into the shirt front (10.8 mm across, 1.5x the true-size shirt
box) and the cap's crown (7.2 mm), by `fit.py carve` (Omar, 2026-12-09: "a version of the icon where
its carved into hat and shirt"). Its lines are about 0.9 mm wide on the shirt, a little over two
nozzle widths, so they may come out soft; the shirt test on the same plate shows whether 1.5x reads.

## Print turn

`print/<part>.stl` is each part turned the way it prints and set on the bed (`BrickFigure.scad`
`printed`): pins upright so their layers run along them.

Every part is a plain boolean cut, a few thousand faces. A cut may read back from the STL with up
to 1,000 hairline open edges, which Studio slices clean; past that `fit.py` falls back to a voxel
rebuild, and that is a finding to look into, not a result to trust
(`docs/issues/brick-figure-folded-faces.md`).
