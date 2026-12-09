# The 4x figure's parts, with their joint gaps

Generated, not edited by hand. Each part is in the assembled pose (`BrickFigure.scad`
`show="posed"`), with a gap cut into every socket around the part that goes into it, by
`tools/ldraw/fit.py`:

| Socket | Takes | Gap a side | Why this gap |
|---|---|---|---|
| head | torso's neck post | 0.15 mm | turns, holds its pose |
| cap | head's stud | 0.15 mm | stays on, comes off by hand |
| torso | both arms' shoulder pins | 0.2 mm | the pin's lip has to pass the hole |
| torso | hips | 0.1 mm | stays put |
| each arm | its hand's wrist pin | 0.15 mm | turns, holds its pose |
| each leg | hips' leg pins | 0.15 mm | swings, holds its pose |

The hips and hands go into a socket and have none of their own, so they are copied as posed.
The gaps are first guesses, settled by the first print (the plate page's "After the print").

Rebuild:

```
OpenSCAD -D 'show="posed"' -D 'name="<part>"' -o posed/<part>.stl src/BrickFigures/BrickFigure.scad
blender -b --factory-startup --python tools/ldraw/fit.py -- cut posed/<socket>.stl <out>.stl <gap> posed/<insert>.stl ...
```

The arms and legs come out of the cut with points a hair apart that an STL reads back as open
edges, so `fit.py` rebuilds them as a 0.05 mm voxel solid (logged as `method=voxel-0.05mm`); the
head, cap and torso keep the boolean's own faces.

## The emblem, carved

`torso-carved.stl` and `cap-carved.stl` are `torso.stl` and `cap.stl` with the CTO emblem cut 1 mm
deep into the front (Omar, 2026-12-09: "a version of the icon where its carved into hat and
shirt"). These are the ones that print. The emblem's size and place are in `BrickFigure.scad`
(`carve`); the cut is `tools/ldraw/fit.py carve`:

```
OpenSCAD -D 'show="emblem"' -D 'name="torso"' -o emblem.stl src/BrickFigures/BrickFigure.scad
blender -b --factory-startup --python tools/ldraw/fit.py -- carve src/BrickFigures/figure4x/torso.stl emblem.stl src/BrickFigures/figure4x/torso-carved.stl 1.0
```

The cap's cut comes out as a 0.05 mm voxel solid (`method=voxel-0.05mm`), the torso's keeps the
boolean's faces.
