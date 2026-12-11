---
plate: brick-figures-3
recipe: brick-figures-3.yaml
iteration: 1
stage: proposed
times_printed: 0
runs: []
answers: "Which gap makes the 1.5x figure's neck, shoulder and wrist hold, and does the cap print clean upside down with a sticker pocket?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 48
grams: 12
bed_plates: 1
risk: ok
pictures:
  - brick-figures-3-media/bed.png
  - brick-figures-3-media/cap.png
---

# brick-figures-3 — the figure's joint test, and the new cap

**In short.** brick-figures-1's figure came out with every joint too loose: "hands are too lose,
arms ars loose after snapping and head too loose" (Omar, 2026-12-10). Instead of guessing one new
number, this plate prints each joint's socket at three gaps, to try on the parts already printed.
It also carries the cap as Omar chose for the next figure: upside down, with no emblem, and a
round pocket for a sticker. The recipe is [`brick-figures-3.yaml`](brick-figures-3.yaml), built by
[`build-joint-test.sh`](../../../tools/ldraw/build-joint-test.sh). Time and weight are from the
real slice (`bambu slice plate`): 48 min, 12 g.

![brick-figures-3 on the bed: three heads, three arms, three shoulder pieces and the cap upside down](brick-figures-3-media/bed.png)

## The joint pieces

Each is the socket half of a joint, cut at three gaps a side. The pins they take are already
printed on brick-figures-1.

| Joint | Piece | Tried on | Gaps (1, 2, 3 marks) | brick-figures-1 had |
|---|---|---|---|---|
| Neck | a whole head | the printed torso's neck | 0.00, 0.05, 0.10 mm | 0.15 |
| Wrist | a whole right arm | a printed hand | 0.00, 0.05, 0.10 mm | 0.15 |
| Shoulder | the torso's right shoulder only, not the whole torso | a printed right arm | 0.05, 0.10, 0.15 mm | 0.2 |

- **The marks tell the pieces apart:** 1, 2 or 3 small slots low on a piece's back or side. The
  middle arm (WRIST-2) has no room for two slots, so it stands on a thin tag with two holes in it.
  One mark is always the tightest.
- **0.00 is the library's own fit,** not a guess at interference: the pieces as drawn touch.
  Printed holes come out a little small, so it may not go on at all, which is an answer too.
- **The shoulder keeps more room** because the arm's pin has a lip that must pass the hole. At 0.2
  it passed and then was loose.

## The cap

![The new cap: a round sticker pocket on the front of the crown, just above the peak, and no emblem](brick-figures-3-media/cap.png)

- **No emblem.** The 0.6 mm engraving came out wrong on brick-figures-1. Instead, a 7 mm round
  pocket, 0.6 mm deep, sits on the crown's front for a sticker of the role's icon (a 6 to 7 mm
  round sticker).
- **Upside down,** crown on the bed, head hole open to the top, so no support goes inside it. On
  brick-figures-1 it printed tilted on its peak, and the support that filled the head hole was very
  hard to remove. Upside down it rests on a small patch of the rounded crown and needs about three
  times the support, all on the outside.
- **Same head gap** as before (0.15 mm a side): the cap's fit on the head was not reported loose.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The three heads | **Do:** Press each head onto the printed torso's neck. Turn it, then hold the figure by the head upside down. **Look for:** the loosest head that still holds its turn and does not fall off. | 0.05 holds: 0.15 was loose by a clear margin, and printed holes come out a little small. | That gap becomes the neck's in `build-figure.sh`. None goes on: 0.10 to 0.15 is the range, and a second strip splits it. All fall off: print 0.00 again with a smaller head hole. |
| The three arms | **Do:** Push a printed hand into each arm's wrist. Turn it and shake it. **Look for:** the loosest that still holds the hand. | 0.05, for the same reason. | That gap becomes the wrist's. |
| The three shoulder pieces | **Do:** Snap a printed right arm into each. Swing it and hold it out. **Look for:** the loosest that snaps in and holds the arm out without dropping. | 0.10: the lip needs some room. | That gap becomes the shoulder's. None snaps in: the lip and the pin need different gaps, a change to `fit.py cut`. |
| The cap | **Do:** Take the support off. Press the cap onto a figure head. Look at the pocket and the crown. **Look for:** whether the support comes off cleanly, whether the crown's top shows marks, whether the pocket is round and flat enough for a sticker. | Support comes off the outside more easily than out of the head hole. The crown's top shows support marks. | Clean enough: every hat prints this way. The crown's marks look poor: try a flattened crown top, or go back to the tilt with a pointed roof on the head hole. |

## What comes after

The figure reprints with the three gaps this plate picks, the shirt emblem 1.75 times larger
(about 17 mm, Omar's ask), and this cap. Only the torso, head, arms and cap change; the hips,
legs and hands from brick-figures-1 are kept.

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-10 | proposed: on Omar's results from brick-figures-1 (joints loose, hat engraving wrong and its support hard to remove) and his choices: a joint test with 3 gaps each, the cap upside down with a sticker pocket and no emblem | [brick-figures-1](brick-figures-1.md) |
