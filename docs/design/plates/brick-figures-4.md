---
plate: brick-figures-4
print_log: '[[print-logs/brick-figures-4|print log]]'
recipe: brick-figures-4.yaml
iteration: 3
stage: sent
times_printed: 0
runs: []
answers: "Do three whole 1.5x figures, shirts LANA, YARA and the larger CTO emblem, print clean and hold together, and which of three gaps makes each loose joint hold?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 206
grams: 58
bed_plates: 1
risk: ok
pictures:
  - brick-figures-4-media/bed.png
  - brick-figures-4-media/shirts.png
  - brick-figures-4-media/face.png
---

# brick-figures-4 — three whole figures: LANA, YARA and the CTO emblem

**In short.** Omar asked for this plate on brick-figures-3's page (2026-12-11): "i want ta plate
with the whole lego body ... on the shirt part ... i want one with LANA and another with YARA and
thrid with the bigger icon (i want to be able to make 3 full lego people with the materials".
That is 30 pieces: three figures of ten parts each. Omar then asked "are we also adding the
permutation of sizes that we can test?", so brick-figures-3's nine joint-test pieces ride along
too, the same files: 39 pieces, and one print answers both. The recipe is
[`brick-figures-4.yaml`](brick-figures-4.yaml), built by
[`build-figure.sh 1.5 figure1.5x-2 emblem LANA YARA`](../../../tools/ldraw/build-figure.sh) and
[`build-joint-test.sh 1.5`](../../../tools/ldraw/build-joint-test.sh). Time and weight come from the
real slice (`bambu slice plate`): 3 h 26 min, 57.6 g, no warnings. The figures alone were
2 h 46 min, 46.6 g.

![brick-figures-4 on the bed: three figures' parts and the nine joint-test pieces](brick-figures-4-media/bed.png)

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

Hips, legs and hands are the same files as on brick-figures-1.

**The joint test rides along.** brick-figures-3's nine pieces print on this plate: three heads
(neck 0.00, 0.05, 0.10), three right arms (wrist 0.00, 0.05, 0.10) and three right-shoulder pieces
(0.05, 0.10, 0.15). Each carries 1, 2 or 3 marks, and one mark is the tightest. Heads and shoulder
pieces have slots on their back, and the arms stand on a tag with holes. The figures' own heads
and arms carry no marks, which is how to tell them apart. Try each one on this plate's own figure
parts. If the figures' middle gap turns out wrong, the test shows the right one, and only those
parts are reprinted. brick-figures-3 itself no longer needs printing.

## The cap

The same cap as brick-figures-3: upside down, no emblem, and a 7 mm round pocket on the crown for
a sticker of an icon.

## The face

![A figure's head from the front: two round eyes and a smile, lightly engraved](brick-figures-4-media/face.png)

Omar on this plate's page (2026-12-11): "can we add an ecnraving for eyes and smile ? slight
engraving". Each figure's head has two eyes (1.4 mm across, 4.8 mm apart) and a smile (an arc
0.8 mm wide, 5.9 mm across), engraved 0.5 mm deep. The smile is two nozzle passes wide. The
joint test's heads stay plain, which is one more way to tell them from the figures' heads.

## How it was built

- **One torso per shirt.** Every other part is one file used three times, so any head, arm or leg
  fits any figure.
- **Every part is one closed piece** in Studio's own mesh check. The YARA torso's mend first turned
  it inside out (see the timeline). The mend step now catches that and redoes it.
- **A new folder,** `src/BrickFigures/figure1.5x-2/`. brick-figures-1's `figure1.5x/` keeps the
  files that plate printed, and the build script refuses to overwrite it.

## After the print

It finished at 19:54 UTC on 2026-12-11. The print log's two `stopped` rows, at 16:31 and 16:33,
are not stops: the print ran on, and the watch read a partial status as the printer moving on
([why](../../issues/partial-printer-reports.md)).

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The three shirts: TORSO-EMBLEM, TORSO-LANA, TORSO-YARA | **Do:** Look at LANA, YARA and the emblem from arm's length. **Look for:** whether every letter and the emblem's lines are clean and readable. | They read: the strokes are about 0.7 mm, carved 1 mm deep. | Unclear letters: thicker letters, or a two-color shirt. |
| Heads, arms, hands: HEAD-1, HEAD-2, HEAD-3, ARM-R-1, ARM-R-2, ARM-R-3, ARM-L-1, ARM-L-2, ARM-L-3, HAND-1, HAND-2, HAND-3, HAND-4, HAND-5, HAND-6 | **Do:** Put all three figures together. Turn each head, swing each arm, and shake the figure. **Look for:** joints that won't go on, or that fall off. | They hold: these gaps are tighter than brick-figures-1's, which were loose by a clear margin. | Too tight or still loose: reprint only that part at the gap the joint test picks. |
| The joint test (pieces with slots or tag holes): NECK-1, NECK-2, NECK-3, WRIST-1, WRIST-2, WRIST-3, SHOULDER-1, SHOULDER-2, SHOULDER-3 | **Do:** Press each marked head onto a torso's neck, push a hand into each marked arm, and snap a right arm into each shoulder piece. **Look for:** the loosest of each three that still holds. | The middle one (2 marks), the gap the figures use. | That gap goes into `build-figure.sh`; if it isn't the middle one, the figures' heads, arms or torsos are reprinted with it. |
| The caps: CAP-1, CAP-2, CAP-3 | **Do:** Take the support off and put each cap on a head. **Look for:** clean support removal, and a crown pocket flat enough for a sticker. | As on brick-figures-3. | As on brick-figures-3. |
| The shirts' support: TORSO-EMBLEM, TORSO-LANA, TORSO-YARA | **Do:** Take the support off each shirt. **Look for:** how hard it was (by hand, needed pliers or a knife, or wouldn't come off), and any trouble: a broken stud or edge, support left in a corner, a rough face where it sat. | Off by hand, with a slightly rough face where it touched: the slicer's usual gap. | Hard, or it marked the part: a bigger support gap, or the part turned so less of it needs support. |
| The heads' support: HEAD-1, HEAD-2, HEAD-3 | **Do:** Take the support off each head. **Look for:** how hard it was, and any trouble: support stuck in the neck hole or round the face, a broken stud. | As for the shirts. | As for the shirts. |
| The hips' support: HIPS-1, HIPS-2, HIPS-3 | **Do:** Take the support off each hip piece. **Look for:** how hard it was, and any trouble: support stuck round the leg pins, a pin that broke. | As for the shirts. | As for the shirts. |
| The legs' support: LEG-R-1, LEG-R-2, LEG-R-3, LEG-L-1, LEG-L-2, LEG-L-3 | **Do:** Take the support off each leg. **Look for:** how hard it was, and any trouble: support stuck in the hip socket, a rough foot. | As for the shirts. | As for the shirts. |
| The arms' support: ARM-R-1, ARM-R-2, ARM-R-3, ARM-L-1, ARM-L-2, ARM-L-3 | **Do:** Take the support off each arm. **Look for:** how hard it was, and any trouble: support stuck in the wrist hole, a shoulder pin that broke. | As for the shirts. | As for the shirts. |
| The hands' support: HAND-1, HAND-2, HAND-3, HAND-4, HAND-5, HAND-6 | **Do:** Take the support off each hand. **Look for:** how hard it was, and any trouble: a hand too small to hold, a broken wrist peg. | The hardest of the figure: the smallest parts. | As for the shirts; a hand that broke is reprinted with the joint test's wrist gap. |
| The joint test's support: NECK-1, NECK-2, NECK-3, WRIST-1, WRIST-2, WRIST-3, SHOULDER-1, SHOULDER-2, SHOULDER-3 | **Do:** Take the support off each test piece. **Look for:** how hard it was, and anything left inside a hole or socket that would change how the joint feels. | As for the shirts. | Support left in a joint makes it read tighter than it is: clean it before trying the joint. |

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-11 | approved | Omar, in chat: "are we ready to rpint" ... "in green" | iteration 3 @ 26a9982aa8 in #00AE42 | sent 2026-12-11 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-11 | proposed: Omar's comment on brick-figures-3's page asked for three whole figures with LANA, YARA and the larger emblem. Joints set to the middle of brick-figures-3's gaps, since it hasn't printed. While building, the YARA torso mended inside out (admesh's normal pass started from a face at a letter's corner) and the words ran off the shirt front; both fixed. Real slice 2 h 46 min, 46.6 g, no warnings | [brick-figures-3](brick-figures-3.md) |
| 2026-12-11 | changed (iteration 2): brick-figures-3's nine joint-test pieces added, on Omar's "are we also adding the permutation of sizes that we can test?". 39 pieces; real slice 3 h 24 min, 57.8 g, no warnings | this page |
| 2026-12-11 | changed (iteration 3): a face, two eyes and a smile engraved 0.5 mm, on each figure's head, on Omar's "can we add an ecnraving for eyes and smile ? slight engraving". Real slice 3 h 26 min, 57.6 g, no warnings | this page |
| 2026-12-11 | sent — by `bambu print send`; spends the approval of 2026-12-11, iteration 3 @ 26a9982aa8 in #00AE42 | this page |
| 2026-12-12 | changed: the after-print questions name each piece by its label, so the judging page can point at them on the bed; a support question added for each kind of part, on Omar's "i also want questions on the support for each and how tough it was to take off" | this page |

## The print

The print as the chamber camera saw it: 28 pictures from 16:15 to 19:54 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![brick-figures-4 printing, as the chamber camera saw it](brick-figures-4-media/timelapse.webp)

![brick-figures-4 finished, on the bed](brick-figures-4-media/finished.webp)
