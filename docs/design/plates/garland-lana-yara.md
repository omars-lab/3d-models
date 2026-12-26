---
plate: garland-lana-yara
print_log: '[[print-logs/garland-lana-yara|print log]]'
recipe: garland-lana-yara.yaml
iteration: 1
stage: printed
times_printed: 1
runs: [2026-12-24-garland-lana-yara]
answers: "Do LANA and YARA print as clean as the HAPPY BIRTHDAY SARA garland letters at 80%, and does the cord thread through letters and beads?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 680
grams: 172
bed_plates: 1
risk: ok
pictures:
  - garland-lana-yara-media/bed.png
---

# garland-lana-yara — LANA and YARA as a foil-balloon garland, one plate

**In short.** After the HAPPY BIRTHDAY SARA garland printed, you asked for one more plate like it:
the same size, with LANA and YARA and the small beads. This is it: eight letters, each about
75 mm tall, lying flat with a hidden cord tunnel near the top, and 10 spacer beads, all on one
bed. The plate is [`garland-lana-yara.yaml`](garland-lana-yara.yaml). It is a gift print, not a
coaster question.

## What it is

- **The letters.** The Foil Balloon Letters by 3D Printed Mom, the "With Cord Hole" version, as on
  [garland-sara-1](garland-sara-1.md) and [garland-sara-2](garland-sara-2.md). L and N were taken
  out of the maker's projects on 2026-12-24 for this plate. A, Y and R are the same meshes as the
  SARA garland.
- **80% size.** About 75 mm (3 in) tall, the same as the SARA garland. The cord hole is about 4 mm.
- **The same settings as the SARA garland.** The preset
  `tools/bambu/presets/foil-balloon-flat-0.20.json`, the maker's own fine layers up each letter's
  rounded top, no supports, and Bambu's Silk+ filament preset at the X2D's stock 230 °C.

The files are not in git. The license is personal use only, gifts included, and the files may
not be shared or uploaded anywhere. So they sit in your iCloud imports folder, and the recipe
holds each to its hash.

**What I assumed, for you to change:**

- **10 beads**: one between each pair of letters in a name, and one at each end of each name.
  That is 5 per name.
- **Pink Silk+ (#F7ADA6)**, the color you named at the send, the same as the SARA garland.

## Why print it

You asked for it: LANA and YARA as a garland, like the SARA one.

## Pictures

The slice: the eight letters and the 10 beads on the bed, seen at an angle. The slicer placed
them; each label names its name. The green is the slicer's default color, not the print color.

![garland-lana-yara on the bed](garland-lana-yara-media/bed.png)

| Piece | Copies | Size (mm, lying flat) |
|---|---|---|
| LANA L | 1 | 58.5 x 74.6 x 23.4 |
| A (two in LANA, two in YARA) | 4 | 74.9 x 74.6 x 22.3 |
| LANA N | 1 | 70.1 x 74.6 x 27.5 |
| YARA Y | 1 | 67.8 x 74.6 x 24.6 |
| YARA R | 1 | 66.1 x 74.6 x 23.9 |
| spacer bead | 10 | 14.4 x 14.4 x 9.2, standing on one end |

## The print

The print as the chamber camera saw it: 36 pictures from 18:31 to 05:55 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![garland-lana-yara printing, as the chamber camera saw it](garland-lana-yara-media/timelapse.webp)

![garland-lana-yara finished, on the bed](garland-lana-yara-media/finished.webp)

## Cost and risk

One bed, about 11 h 20 min, 172.40 g of Silk+ (local slice, 2026-12-24, Silk+ preset, X2D 0.4 nozzle,
the flat foil-balloon preset on the X2D's stock 0.20 mm profile with each letter's fine top layers,
Bambu PLA Silk+ at 230 °C, Textured PEI plate, no supports).

**Risk: ok.** The slicer gave no warnings. A, Y, R and the beads, with these settings, finished on
garland-sara-1 and garland-sara-2, and you said the print "looks great"; whether the cord goes
through is not recorded yet. L and N have not printed before: they are the same maker's letters, at
the same size and settings. The compose read-back checked the G-code: every letter prints its own
fine layers in its own ranges, and nothing else prints finer than 0.2 mm.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| LANA L, A, N, A and YARA Y, A, R, A, and the 10 spacer beads (no carved ids; each letter is its own name, and the beads are all alike) | 1. Take the pieces off the bed. 2. Look at the rounded fronts. 3. Push your cord through two letters and a bead. Is each front smooth, and does the cord go through? All good, some marks, or the cord won't go through | All good: you said the SARA garland, with the same A, Y, R, beads and settings, looks great. L and N, and the cord, are not proven yet (see Risk above) | All good: string the garland. Some marks: say where, and we look at that letter's layers. Cord won't go through: use thinner cord, or reprint that letter larger |

## Judged

Omar's answers to the rows of After the print, word for word, one row each, oldest first. They are written by the review-print skill's `after_print.py answer` (the hub's Judge a print page calls it); the newest answer to a row is the one that counts. A session turns them into the print record with review-print.

| Row | Answer | His words | Date |
|---|---|---|---|
| 1 | in my words | L and N are good, prints are good | 2026-12-26 |
| 1 | All good | L and N are good, prints are good; then: good on cord and beads | 2026-12-26 |

## Your call

- [ ] **Approve as it stands** — LANA and YARA and 10 beads at 80%, the maker's fine top layers, in the color you name
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-24 | approved | Omar, in chat: "Yes, pink Silk+ (Recommended)", then, told L and N have never printed and the cord fit is not checked, "Yes, print it now (Recommended)" | iteration 1 @ 0ee1961158 in #F7ADA6 | sent 2026-12-24 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-24 | proposed — at Omar's ask: "one more similar plate, smae size with LANA and YARA with the small beads too" | this page |
| 2026-12-24 | sliced — iteration 1, fits one bed, about 11 h 20 min, 172.40 g, no slicer warnings | this page |
| 2026-12-24 | sent — by `bambu print send`; spends the approval of 2026-12-24, iteration 1 @ 0ee1961158 in #F7ADA6 | this page |
| 2026-12-26 | printed — all 365 layers, 18:31 UTC on 2026-12-24 to 05:55 UTC on 2026-12-25 in pink Silk+; judged in chat: All good ("L and N are good, prints are good"; "good on cord and beads"). Next: reuse the garland recipe for any name | [the record](../../prints/2026-12-24-garland-lana-yara/index.md) |
