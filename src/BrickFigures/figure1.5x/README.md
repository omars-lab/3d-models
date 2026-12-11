# The 1.5x figure's parts

Generated, not edited by hand, by `tools/ldraw/build-figure.sh 1.5` as it stood on 2026-12-10.
Only `print/` is kept in git, since it is what brick-figures-1 pins. The script now refuses to
write here, so these stay as that plate printed them; the next build is
[`figure1.5x-2/`](../figure1.5x-2/) (brick-figures-4).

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

**Changed in the next build, not in these files:** the shirt emblem is 1.75 times larger (about
17 mm, Omar's "atleast .1.75x bigger"), the cap carries no emblem but a 7 mm round sticker pocket
and prints upside down, and the neck, wrist and shoulder gaps are tighter (all three were loose
here). That build is [`figure1.5x-2/`](../figure1.5x-2/), on
[brick-figures-4](../../../docs/design/plates/brick-figures-4.md);
[brick-figures-3](../../../docs/design/plates/brick-figures-3.md) tests three gaps for each joint.

## Print turn

`print/<part>.stl` is each part turned the way it prints and set on the bed (`BrickFigure.scad`
`printed`): pins upright so their layers run along them.

Every part is a plain boolean cut, then mended by admesh and checked with Studio's own mesh check
(one piece, no open edges, at most 20 edges where surfaces touch); the build stops on a part that
fails. Why, and what was tried: `docs/issues/brick-figure-folded-faces.md`.
