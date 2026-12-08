---
plate: brick-figures-1
recipe: brick-figures-1.yaml
iteration: 3
stage: proposed
times_printed: 0
runs: []
answers: "Which hole size lets a printed hat grip a real brick figure's head, and how small can a role emblem print on a figure's shirt and still read?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 70
grams: 16
bed_plates: 1
risk: ok
pictures:
  - brick-figures-1-media/bed.png
---

# brick-figures-1 — both brick-figure tests on one bed

**In short.** One print answers the two questions the brick figures wait on. You asked for your
roles' hats to print on their own, separate from the figure parts, so a hat can sit on a real,
bought figure as well as on our own larger one: the **hat seat strip** finds the hole that grips a
figure's head. The **shirt test** finds how small a role's emblem can print on the shirt and still
read, which picks the size the figures print at. You asked on 2026-12-08 to put both on one plate,
and then to add one real hat: the **cap**, at true size, with the hole the strip is expected to pick.
The recipe is [`brick-figures-1.yaml`](brick-figures-1.yaml), the sources are
[`HatSeatTest.scad`](../../../src/BrickFigures/HatSeatTest.scad) and
[`ShirtTest.scad`](../../../src/BrickFigures/ShirtTest.scad), and the design is
[brick-figure-design.md](../pieces/brick-figure-design.md). Minutes and grams are estimates (the
second color adds filament changes and purge) until the first real slice.

It is a two-color plate: slot 1 is any light filament, slot 2 black. It goes through
`bambu slice coaster`, which keeps the emblem inside its pockets; `slice compose` would lay the two
meshes out apart. Checked 2026-12-08: it slices clean headless, and in Bambu Studio the black
emblem sits in its pockets at all four sizes.

![brick-figures-1 on the bed: the hat seat strip with its seven crowns on the left, the shirt test plate in the middle, the cap on the right, 10 mm apart](brick-figures-1-media/bed.png)

The bed as `slice coaster` lays it out (drawn with `python3 tools/print_review.py bed`). The
emblem is flush with the shirt plate's top, so it does not show from above; Studio shows it in
black.

## The hat seat strip

- **Seven crowns,** 9.4 mm across and 4 mm tall, 13 mm apart, joined by a 1.2 mm strip that
  carries the engraved sizes, holes from 4.80 to 5.10 mm in 0.05 mm steps.
- **Holes 2.2 mm deep,** a little more than the 1.8 mm stud, so the crown's rim rests on the top
  of the head rather than on the stud.
- **Printed hole side up,** so each hole is a clean round wall, not a bridged ceiling.

## The shirt test

- **A 2.4 mm plate** with the CTO emblem inlaid flush, 1.2 mm deep (D-126), at 1, 2, 3 and 4
  times its size on a true-size figure's shirt (a 7.2 mm box at 1x, so its lines are 0.6 mm
  wide), the size engraved under each.
- **Two parts of one object:** the plate in slot 1, the emblem in slot 2.

## The cap

- **The library's cap,** LDraw part 4485b "Minifig Cap with Long Flat Peak", 12 × 18 × 7 mm. It
  is the one library hat that converts as a closed solid. Converted by the new
  `tools/ldraw/ldraw-to-stl.mjs`, and changed in
  [`BrickCap.scad`](../../../src/BrickFigures/BrickCap.scad). The credit line is in
  `src/BrickFigures/ldraw/4485b.stl.credit.txt`.
- **Its stud hole is opened from 4.8 to 4.95 mm.** The library draws it at the stud's own size, with
  no gap. 4.95 mm is our guess at what the strip will pick. The outside is not changed.
- **Laid on its rim and peak,** tipped 9.8°. Upright, it would touch the bed at one point with the
  peak in the air.
- **Filled solid above the head's top.** The library's hole is a short tube hanging from the
  crown's ceiling, and laid flat its lower end would print over air. A real head has nothing above
  its top but the stud, so the fill costs nothing. The band that wraps the head is left as drawn: it
  is the head's own 10.4 mm across, with a 0.75 mm wall, too thin to open further.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The seven crowns | **Do:** Take a real brick figure's head. Press each crown onto its stud, smallest hole first. For each one, note whether it goes on, whether it lifts the figure when held by the crown and turned upside down, and whether the crown splits or whitens. **Look for:** the smallest hole that goes on without splitting, and the largest that still lifts the figure. | Somewhere around 4.95 to 5.00 mm: the stud is about 4.9 mm across, and printed holes come out a little small on this printer (the coaster fits, `tools/fit_gap.py`). | The size between the two answers becomes the seat for every hat printed to fit a real figure. None goes on: print a strip from 5.10 to 5.40. All fall off: print one from 4.60 to 4.90. |
| The four emblems | **Do:** Look at each emblem from arm's length and up close. **Look for:** the smallest size where the arrow and the box's lines come out as separate black lines, not merged into a blob, and with no light plastic smeared over the black. | 1x (0.6 mm lines, under two nozzle widths) will blur; 3x is the likely first clean size, the 3 to 4 times true size the plan assumed. | The smallest clean size sets the figures' print scale. 1x or 2x clean: figures can print near true size. Only 4x clean: the figures print at about 16 cm tall. None clean: thicken the emblem lines (the outline tool's `--stroke` width) and test again. |
| The cap | **Do:** Press the cap onto a real figure's head. Hold the figure by the cap and turn it upside down. **Look for:** whether it goes all the way down, whether it holds, and whether the peak and crown came out clean. | It grips if the strip's 4.95 crown grips. The band may bind, since it has no gap round the head. | It grips: the cap is the first real role hat, and other hats follow with the same hole. Its hole differs from the strip's pick: change `seat` in `BrickCap.scad` and reprint. The band binds while the hole fits: the band needs its own fix before more hats. |

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-07 | proposed: on Omar's ask to print the roles' hats separate from the figure parts; the hat seat strip, with the shirt test beside it to go out from Bambu Studio | this page |
| 2026-12-08 | changed: both tests on one recipe (iteration 2), on Omar's "can we not test multiple things on same plate": `slice coaster` now takes ready-made color parts | this page |
| 2026-12-08 | changed: bed picture and bed outlines added, on Omar's comment on the hub's plate page that it had no picture; `slice coaster` now lays its pieces out apart instead of leaving them at their own 0,0 | this page |
| 2026-12-08 | changed: a real cap added (iteration 3), on Omar's "add the cap" on the hub's plate page. He had asked why the bed held no hats | this page |
