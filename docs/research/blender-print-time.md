---
date: 2026-12-13
feeds:
  - '[[backlog]]'
---

<!--
provenance:
  date: 2026-12-13
  produced-by: Claude Code (Opus 5.5), one session in its own 3d-models worktree
  method: read bikar's pin and socket code (bikar main checkout at c13c8352, clean, CLI built
    2026-11-30), the plate recipes, plate pages and print records; Blender runs at 0.3 and 0.2 mm, Bambu Studio's
    mesh check and two local slices. Nothing was sent to the printer.
  feeds: docs/tasks/coaster-pipeline/backlog.md (the rows that replaced "See where Blender can
    save print time on other plates, starting with coaster pins")
-->

# Where Blender can save print time, starting with coaster pins

Omar asked, 2026-12-09: "track a task to see how we can use blender for other plates, especially
the pins on our coasters". Print time is what to optimize for. The order is fewer failed prints
first, then less support and plastic.

**The short answer:** Blender has one small job on coaster pins, and it is a test. bikar draws
every coaster pin, and the pin tips already have a lead-in. The socket a pin goes into has none.
Blender can cut one into a rendered piece today, so a test plate can judge it before bikar changes.
The other ideas in the backlog row either are done already or found nothing to fix.

## How coaster pins are made today

- **bikar draws every pin.** Two kinds share one shape. Coaster studs stand on the lower half and
  go into sockets in the upper half (`studs` in the split clause). Half pins join the two halves
  of a loose piece (`pin` in the split clause, from split-07 on).
  Source: `bikar/packages/core/src/kernel3d/coaster-split.ts`, functions `writeStud` and
  `writeSocket`, read at bikar c13c8352.
- **Each pin tip already has a lead-in.** `writeStud` narrows the top 0.2 mm of every pin at 45°
  (one layer, `STUD_CHAMFER_MM`). So "chamfer the pin tips" is done.
- **The socket has no lead-in.** `writeSocket` cuts a straight hole with a square edge at its mouth.
- **The pins need no support on the piece I measured.** A halved piece prints "each half printed
  face down", so its cut face is up (the split-07 recipe's own words). Pins stand up and sockets
  open upward. The socket mouth is on the top face, not the bed, so the first layer's squish does
  not narrow it. Measured on the one piece below: Studio used no support. Some pieces print on
  support for other reasons (closeout-1's sloped STAR-GRID), so this holds for the pins, not for
  every piece.
- **On that piece a pin stands 1.3 mm tall** (z 2.1 to 3.4 in the render, the last 0.2 mm the
  lead-in).
- **The gap is 0.25 mm across the diameter** for coaster studs and half pins alike
  (`HALF_PIN_GAP_DEFAULT_MM`; the plates set `stud_gap` and `pin_gap` to 0.25).

### What went wrong with pins in print

I searched the print records (`docs/prints/`), the plate pages and the decisions log for "pin"
near tight, broke, snapped, loose, forced or "fell out". What came back:

- star-2 (2026-11-02): the 0.8 mm pins broke and the halves turned. Omar: "right most pins were
  had to tell where to place, very thin and fragile". The 1.2 mm pins held. split-07 and
  closeout-1, the two pin recipes I read in full, both use 1.2 mm.
- split-07 (2026-10-26): the middle piece's "three pins sit wrong" and some joined pieces were
  loose. It was closed without its questions asked, so there is no more detail.
- brick-figures-4 asks after the print whether support stuck round the leg pins, or a shoulder
  pin broke. Those are questions on the page, not answers yet.

None of those files records a pin that would not go in. The pin problems so far were size and
strength, and they were fixed by bikar parameters. Blender has no part in that.

## Ideas, ranked

Ranked by print time saved: fewer failed prints first, then less support and plastic.

| Rank | Idea | Plates and pieces | Expected effect on print time | Effort | Evidence |
|---|---|---|---|---|---|
| 1 | **A lead-in at each socket's mouth.** A 0.2 mm, 45° countersink, like the one the pin tip already has. | Every split coaster (coaster studs) and every halved loose piece (half pins): split-0x, closeout-1, star-*. | A guess: a pin finds its hole and goes in on the first try more often, so fewer halves are forced, broken or reprinted. The cost is measured: no change in slice time or grams. | Small. A test ring on the next plate with pins, made with `fit.py lead-in`. If it wins, one change in bikar's `writeSocket`. | Cost measured (below). Benefit is a guess, resting on star-2's "had to tell where to place". |
| 2 | **Report support round pins on ready-made parts, and check the print turn against others.** The figure build already turns each part the way it prints (step 5 of `tools/ldraw/build-figure.sh`, turns set in `src/BrickFigures/BrickFigure.scad`); nothing measures how much support each turn needs. | Brick figures (hips, legs, arms), and any downloaded part with pins. | A guess: less support plastic, less clean-up, and fewer pins snapped while taking support off. | Medium: a new `fit.py` mode that measures downward-facing area in the build's turn and a few others. | None yet. Only worth building if brick-figures-4's answers say support stuck round the pins or broke one. |

### Looked at, not worth doing now

- **Chamfer or round the pin tips.** Done already: bikar puts a 0.2 mm lead-in on every pin tip.
- **Check every mesh is closed before a slice.** Measured, and it would have caught nothing:
  - bikar's meshes already pass bikar's own check: `slice compose` renders every bikar item with
    `--check`, which refuses a mesh that is not closed.
  - Ready-made STLs (`stl:` items) are copied with no check. So I ran Studio's mesh check
    (`BambuStudio --info`) on all 49 STLs the recipes name. None had an open edge.
  - 11 had edges shared by more than two faces. 10 are brick figure parts with 1 to 13 such
    edges. The figure build allows up to 20 on purpose: they are points where two surfaces touch,
    and splitting them broke the torso apart (`EDGES_SHARED` in `tools/ldraw/build-lib.sh`).
  - The 11th is the downloaded dragon egg, with 80. dragon-egg-1 printed it and Omar judged the
    result "Clean".
  - So a check that refused shared edges would have refused the egg, which printed clean, and the
    figure parts the build allows on purpose. A check for open edges would have found none.
- **A measured fit check of coaster pins (`fit.py measure`).** bikar sets the gap from the
  plate's numbers, so there is nothing to measure that bikar does not already decide. For
  downloaded parts with joints, the brick figure build already uses it.
- **Smoothing faceted curves.** bikar draws every pin and socket circle with 48 sides; a side
  sits 0.002 mm off a 1 mm circle. There is nothing to smooth on bikar's parts. No print record
  shows facets on a downloaded part.

## The one tried example: a socket lead-in on closeout-1's middle piece

The piece is MIDDLE-STOCK from [closeout-1](../design/plates/closeout-1.md): the middle piece
in two halves, joined by 7 half pins of 1.2 mm at 0.25 mm gap.

Commands, run from the repo root. `$SCRATCH` is any scratch folder. The render needs every
parameter as its own `--param` argument. In zsh, build them as an array: one string of
`--param a=1 b=2` reaches bikar as a single argument, which renders with the defaults.

```sh
# 1. Render the piece as the plate builds it (closeout-1's MIDDLE-STOCK parameters)
P=(size=112.5 stud=1.2 stud_gap=0.25 stud_spacing=6 stud_ring2=54.4 stud_ring2_n=10
   stud_ring2_turn=18 stud_ring3=13.0 stud_ring3_n=10 stud_ring3_turn=18 stud_ring4=25.1
   stud_ring4_n=10 stud_ring4_turn=0 stud_ring5=33.5 stud_ring5_n=10 stud_ring5_turn=18
   stud_boss=1 room=0.2 gap=0.1 stud_wall=0.7 halves=1 pin=1.2 pin_gap=0.25 pins_middle=7
   pins_kite=1 pins_star=1 slide=4 slide_gap=0.15 slide_height=0.8 slide_hex=1 slide_outer=1
   dots_middle=1)
ARGS=(); for kv in "${P[@]}"; do ARGS+=(--param "$kv"); done
node ~/Workspace/git/bikar/packages/cli/dist/index.js render \
  ~/Workspace/git/bikar/patterns/Constructions/gBV_JTt3Kxk-split-flange-coaster.bkr \
  --format stl --check --piece Middle "${ARGS[@]}" -o $SCRATCH/middle-stock.stl

# 2. Cut the lead-in (hole diameter = pin 1.2 + gap 0.25)
blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/fit.py -- \
  lead-in $SCRATCH/middle-stock.stl $SCRATCH/middle-stock-lead.stl 1.45 0.3

# 3. Studio's mesh check, on both
/Applications/BambuStudio.app/Contents/MacOS/BambuStudio --info $SCRATCH/middle-stock.stl
/Applications/BambuStudio.app/Contents/MacOS/BambuStudio --info $SCRATCH/middle-stock-lead.stl

# 4. Slice each on this Mac (no printer is involved), then read the estimate
tools/bambu/bin/bambu slice plate $SCRATCH/middle-stock.stl \
  --settings "Bambu Lab X2D 0.4 nozzle;0.20mm Standard @BBL X2D" \
  --filament "Bambu PLA Basic @BBL X2D 0.4 nozzle"
tools/bambu/bin/bambu slice plate $SCRATCH/middle-stock-lead.stl \
  --settings "Bambu Lab X2D 0.4 nozzle;0.20mm Standard @BBL X2D" \
  --filament "Bambu PLA Basic @BBL X2D 0.4 nozzle"
unzip -p $SCRATCH/middle-stock-lead.sliced.3mf Metadata/slice_info.config | grep -E 'prediction|weight|support_used'
```

What it measured:

| | As bikar draws it | With a 0.3 mm lead-in | With a 0.2 mm lead-in |
|---|---|---|---|
| Sockets found | | 7 (the 7 pins were left alone) | 7 |
| Plastic removed | | 1.63 mm³ | 0.69 mm³ |
| Studio's mesh check | manifold, 2 parts, 1033.1 mm³ | manifold, 2 parts, 1031.5 mm³ | not run |
| Slice estimate | 599 s, 1.22 g, no support | 600 s, 1.22 g, no support | not sliced |

The slice difference is one second either way, which is noise. The lead-in costs no print time
and no plastic worth counting.

Use 0.2 mm, not 0.3 mm, on the coaster studs' sockets. Those sockets keep a 0.7 mm wall
(`stud_wall`, D-119). A 0.3 mm lead-in would leave 0.4 mm at the mouth. The slice above lays
its outer wall 0.42 mm wide (`outer_wall_line_width` in its settings), so the top layer there
may print with no wall. The half pins' holes keep 0.9 mm, so either size fits them.

**What a lead-in costs the fit.** A pin holds by its straight length inside the socket. On this
piece the pin's straight part is about 1.1 mm (1.3 mm less its own 0.2 mm lead-in). A 0.2 mm
socket lead-in takes the top 0.2 mm of the socket's straight wall, so a little less of the pin
is held. The pin complaints on record are loose and turning, not "won't go in". So the test
must ask both: does it go in more easily, and do the halves still hold as well.

**How a Blender-cut piece gets onto a plate.** Recipes render `.bkr` items through bikar. A
piece cut by `fit.py lead-in` is a ready-made file, so it goes on the plate as an `stl:` item,
like the brick figure parts. It loses what bikar adds at render time, such as a carved id
(`no_id:` with a reason covers that). The direct route, if the test wins, is a lead-in knob in
bikar's `writeSocket`.

## What I did not verify

- **That a lead-in helps a pin go in.** Nothing was printed. That is a guess until a test plate
  answers it.
- **Whether the lead-in shows.** It sits on the cut face, which is hidden when the halves close.
  I did not look at a print of it.
- **The hole finder on other meshes.** `fit.py lead-in` was run on one bikar mesh. It needs 24 or
  more wall faces (triangles) round one axis. bikar draws 48 sides, so 96 or more. A voxel-built mesh or a coarse download may give
  fewer, and then the mode finds no hole and stops with an error.
- **The capped-hole skip.** `fit.py lead-in` skips a hole closed at its top (a well sunk up from
  the bed face). The piece above has none, so that branch has not run.
- **The coaster studs' sockets.** Only half-pin holes were cut. A coaster half has 40 sockets
  across 112.5 mm; I did not run it there.
- **The 0.2 mm lead-in in Studio.** Its volume is from Blender; Studio's check and a slice were
  run only on the 0.3 mm one.
- **The downloaded STLs.** They live in iCloud and are not in this worktree. I read them through
  the main checkout's `.bambu/imports` link.
- **bikar's age.** The render used the main bikar checkout (c13c8352), which is behind
  origin/main (01ba05c3). `slice compose` uses the same checkout, so this is what a plate would
  get today. Its triangle count matched the MIDDLE-STOCK that closeout-1 printed (7640).
