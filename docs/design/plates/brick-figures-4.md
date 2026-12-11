---
plate: brick-figures-4
recipe: brick-figures-4.yaml
iteration: 1
stage: proposed
times_printed: 0
runs: []
answers: "Do three whole 1.5x figures, shirts LANA, YARA and the larger CTO emblem, print clean and hold together at the tighter joint gaps?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 166
grams: 47
bed_plates: 1
risk: ok
pictures:
  - brick-figures-4-media/bed.png
  - brick-figures-4-media/shirts.png
---

# brick-figures-4 — three whole figures: LANA, YARA and the CTO emblem

**In short.** Omar asked for this plate on brick-figures-3's page (2026-12-11): "i want ta plate
with the whole lego body ... on the shirt part ... i want one with LANA and another with YARA and
thrid with the bigger icon (i want to be able to make 3 full lego people with the materials".
That is 30 pieces: three figures of ten parts each. The recipe is
[`brick-figures-4.yaml`](brick-figures-4.yaml), built by
[`build-figure.sh 1.5 figure1.5x-2 emblem LANA YARA`](../../../tools/ldraw/build-figure.sh). Time and
weight come from the real slice (`bambu slice plate`): 2 h 46 min, 46.6 g, no warnings.

![brick-figures-4 on the bed: three torsos, three heads, three caps upside down, three hips, six legs, six arms and six hands](brick-figures-4-media/bed.png)

## The shirts

![The three torsos from the front: the CTO emblem, LANA and YARA](brick-figures-4-media/shirts.png)

- **LANA and YARA** are carved 1 mm deep in bold capitals, about 3.6 mm tall and 15 mm across.
  They sit low on the shirt front, where it is wide enough. At the emblem's height and 17 mm
  across, the first and last letters ran off the front onto the sloped sides.
- **The CTO emblem** is 1.75 times its size on brick-figures-1, about 17 mm across, as Omar asked
  ("atleast .1.75x bigger").
- **The letters' strokes are about 0.7 mm**, under two passes of a 0.4 mm nozzle. They should read,
  but this is the first word carved on a figure.

## The joints

The neck, wrist and shoulder were all loose on brick-figures-1. brick-figures-3 tests three gaps
for each, but it hasn't printed yet, so these figures take the middle gap of the three:

| Joint | brick-figures-1 | This plate | brick-figures-3 tries |
|---|---|---|---|
| Neck | 0.15 mm a side | 0.05 | 0.00, 0.05, 0.10 |
| Wrist | 0.15 | 0.05 | 0.00, 0.05, 0.10 |
| Shoulder | 0.2 | 0.10 | 0.05, 0.10, 0.15 |
| Hips, legs, cap on head | unchanged | unchanged | not tested |

If a joint still comes out wrong, brick-figures-3 gives the right number, and only those parts are
reprinted. Hips, legs and hands are the same files as on brick-figures-1.

## The cap

The same cap as brick-figures-3: upside down, no emblem, and a 7 mm round pocket on the crown for
a sticker of an icon.

## How it was built

- **One torso per shirt.** Every other part is one file used three times, so any head, arm or leg
  fits any figure.
- **Every part is one closed piece** in Studio's own mesh check. The YARA torso's mend first turned
  it inside out (see the timeline). The mend step now catches that and redoes it.
- **A new folder,** `src/BrickFigures/figure1.5x-2/`. brick-figures-1's `figure1.5x/` keeps the
  files that plate printed, and the build script refuses to overwrite it.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The three shirts | **Do:** Look at LANA, YARA and the emblem from arm's length. **Look for:** whether every letter and the emblem's lines are clean and readable. | They read: the strokes are about 0.7 mm, carved 1 mm deep. | Unclear letters: thicker letters, or a two-color shirt. |
| Heads, arms, hands | **Do:** Put all three figures together. Turn each head, swing each arm, and shake the figure. **Look for:** joints that won't go on, or that fall off. | They hold: these gaps are tighter than brick-figures-1's, which were loose by a clear margin. | Too tight or still loose: reprint only that part at the gap brick-figures-3 picks. |
| The caps | **Do:** Take the support off and put each cap on a head. **Look for:** clean support removal, and a crown pocket flat enough for a sticker. | As on brick-figures-3. | As on brick-figures-3. |

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-11 | proposed: Omar's comment on brick-figures-3's page asked for three whole figures with LANA, YARA and the larger emblem. Joints set to the middle of brick-figures-3's gaps, since it hasn't printed. While building, the YARA torso mended inside out (admesh's normal pass started from a face at a letter's corner) and the words ran off the shirt front; both fixed. Real slice 2 h 46 min, 46.6 g, no warnings | [brick-figures-3](brick-figures-3.md) |
