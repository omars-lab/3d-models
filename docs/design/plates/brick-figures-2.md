---
plate: brick-figures-2
recipe: brick-figures-2.yaml
iteration: 2
stage: proposed
times_printed: 0
runs: []
answers: "Is there a printed cap that grips a real figure's head whichever hole the seat strip picks, and do other roles' emblems read at the size the CTO emblem picks?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 114
grams: 15
bed_plates: 1
risk: ok
pictures:
  - brick-figures-2-media/bed.png
---

# brick-figures-2 — two spare caps and other roles' emblems

**In short.** These are the extras you picked for brick-figures-1 on 2026-12-09: two more
true-size caps and a second shirt test with other roles' emblems. Added to that plate they made 16
pieces, and Studio's headless slice moved one onto a second bed plate, so you chose to print them
on their own plate. The recipe is [`brick-figures-2.yaml`](brick-figures-2.yaml). Minutes are the
headless slice's estimate (2026-12-09); grams are a guess until a Studio slice.

It is a one-color plate, like brick-figures-1: emblems are engraved, not a second color. Supports
come from the bed only (`supports-bed-only-0.20.json`), as on brick-figures-1: without them, the
5.00 mm cap had a floating region in the headless slice.

![brick-figures-2 on the bed: the 4.90 mm cap on the left, the 5.00 mm cap next to it, the roles shirt test on the right](brick-figures-2-media/bed.png)

## The two caps

The same cap as brick-figures-1's ([`BrickCap.scad`](../../../src/BrickFigures/BrickCap.scad)),
with its head hole at 4.90 mm and at 5.00 mm. With brick-figures-1's 4.95 mm cap, a cap that fits
already exists whichever hole the hat seat strip picks, with no second print. Two of the three
will be spares.

They look alike and carry no mark: dots pressed under the peak to tell them apart made Studio
report empty layers in the cap's crown ([the write-up](../../issues/brick-figures-1-second-bed-plate.md)).
So take them off the bed one at a time: **the left one is 4.90 mm, the right one 5.00 mm**, and put
each where its size is written.

**Hold before approving (2026-12-10):** these caps still print tilted on their peak, the way
brick-figures-1's cap printed. Its support filled the head hole and was very hard to remove, and
Omar chose upside down for the next cap; [brick-figures-3](brick-figures-3.md) tests that on the
1.5x cap. These true-size caps should follow whatever it shows before this plate goes out.

## The roles shirt test

[`ShirtTest.scad`](../../../src/BrickFigures/ShirtTest.scad) with `set="roles"`: The Maintainer,
The Philosopher and The Learner, the three busiest emblems after the CTO's, each at 2x and 3x its
size on a true-size figure's shirt, engraved 1 mm deep like the figure's own. The role's first letter and
the size are engraved under each (M, P, L). The CTO emblem alone picked the figure's size; a busier
emblem may need a bigger one.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The two caps | **Do:** Once the seat strip on brick-figures-1 has picked a hole, press the cap with that hole onto a real figure's head, and turn the figure upside down by the cap. **Look for:** whether it goes all the way down and holds. | The cap whose hole matches the strip's pick grips as well as that crown does. | It grips: it is the first real role hat, and the other hats use its hole. Neither of the three grips: the band binds, and needs its own fix before more hats. |
| The six emblems | **Do:** Look at each emblem from arm's length and up close. **Look for:** whether each line comes out as its own groove, not merged into one pit, at 3x and at 2x. | At 3x, the size the figure prints at, the lines are 1.8 mm wide, several nozzle widths, so all three should read. At 2x The Philosopher's small marks may merge. | All read at 3x: the 3x figure suits every role. One blurs at 3x: that role's figure prints larger, or its emblem is drawn with fewer lines. |

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-09 | proposed: the extras Omar picked for brick-figures-1, moved to their own plate on his "Own small plate" when 16 pieces split that plate's bed | [`brick-figures-2.yaml`](brick-figures-2.yaml), [the write-up](../../issues/brick-figures-1-second-bed-plate.md) |
