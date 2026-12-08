---
plate: brick-figures-1
recipe: brick-figures-1.yaml
iteration: 1
stage: proposed
times_printed: 0
runs: []
answers: "Which hole size lets a printed hat grip a real brick figure's head: snug enough to lift the figure upside down, loose enough to go on without splitting?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 15
grams: 4
bed_plates: 1
risk: ok
pictures: []
---

# brick-figures-1 — the hat seat test for brick-figure hats

**In short.** You asked for your roles' hats to print on their own, separate from the figure
parts, so a hat can sit on a real, bought figure as well as on our own larger one. Before any hat
is printed for a real figure, this strip finds the hole that grips the head. It is seven short
crowns in a row, each with a hole for the stud on top of the figure's head, from 4.80 to 5.10 mm
across in 0.05 mm steps, with the size engraved under each crown. The recipe is
[`brick-figures-1.yaml`](brick-figures-1.yaml), the source is
[`HatSeatTest.scad`](../../../src/BrickFigures/HatSeatTest.scad) and the design is
[brick-figure-design.md](../pieces/brick-figure-design.md). Minutes and grams are estimates until
the first real slice.

## The strip

- **Seven crowns,** 9.4 mm across and 4 mm tall, 13 mm apart, joined by a 1.2 mm strip that
  carries the engraved sizes.
- **Holes 2.2 mm deep,** a little more than the 1.8 mm stud, so the crown's rim rests on the top
  of the head rather than on the stud.
- **Printed hole side up,** so each hole is a clean round wall, not a bridged ceiling.

## The shirt test, which goes out from Bambu Studio for now

[`ShirtTest.scad`](../../../src/BrickFigures/ShirtTest.scad) makes a flat plate with the CTO
emblem inlaid in a second color at 1, 2, 3 and 4 times its size on a true-size figure's shirt,
as two meshes: `shirt-test-base.stl` (color 1) and `shirt-test-inlay.stl` (color 2), already in
place relative to each other. `slice compose` would lay the two meshes out apart, and
`slice coaster` takes only bikar models, so until the coaster command takes ready-made color
parts (print-infrastructure backlog), load both files in Bambu Studio as **one object with two
parts**, give the inlay the second filament, and it can share this bed.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The seven crowns | **Do:** Take a real brick figure's head. Press each crown onto its stud, smallest hole first. For each one, note whether it goes on, whether it lifts the figure when held by the crown and turned upside down, and whether the crown splits or whitens. **Look for:** the smallest hole that goes on without splitting, and the largest that still lifts the figure. | Somewhere around 4.95 to 5.00 mm: the stud is about 4.9 mm across, and printed holes come out a little small on this printer (the coaster fits, `tools/fit_gap.py`). | The size between the two answers becomes the seat for every hat printed to fit a real figure. None goes on: print a strip from 5.10 to 5.40. All fall off: print one from 4.60 to 4.90. |

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-07 | proposed: on Omar's ask to print the roles' hats separate from the figure parts; the hat seat strip, with the shirt test beside it to go out from Bambu Studio | this page |
