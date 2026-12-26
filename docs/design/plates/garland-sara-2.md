---
plate: garland-sara-2
print_log: '[[print-logs/garland-sara-2|print log]]'
recipe: garland-sara-2.yaml
iteration: 3
stage: printed
times_printed: 1
runs: [2026-12-24-garland-sara-2]
answers: "Do the flat foil-balloon garland letters and spacer beads print clean on the X2D at 80%, and does the cord thread through letters and beads?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 662
grams: 184
bed_plates: 1
risk: ok
pictures:
  - garland-sara-2-media/bed.png
---

# garland-sara-2 — HAPPY BIRTHDAY SARA garland, plate 2 of 2: BIRTHDAY and the beads

**In short.** You asked for HAPPY BIRTHDAY SARA as a foil-balloon garland, then for 80% on two
plates. This is plate 2 of 2: BIRTHDAY, eight letters, each about 75 mm tall, lying flat with a
hidden cord tunnel near the top, and the 18 spacer beads that go between the letters. Plate 1,
[garland-sara-1](garland-sara-1.md), holds HAPPY and SARA. The plate is
[`garland-sara-2.yaml`](garland-sara-2.yaml). It is a gift print, not a coaster question.

## What it is

- **The letters.** The Foil Balloon Letters by 3D Printed Mom, the "With Cord Hole" version,
  bought and downloaded on 2026-12-19. Each letter lies flat, puffy on top like a foil balloon,
  with a hidden tunnel near the top for the cord. The spacer bead threads between letters so they
  don't slide together.
- **80% size.** About 75 mm (3 in) tall, against the maker's 93 mm. The cord hole shrinks with
  the letter, from 5 mm to about 4 mm: thin cord, twine or narrow ribbon.
- **The maker's choices, on the X2D's own stock.** The preset
  `tools/bambu/presets/foil-balloon-flat-0.20.json` starts from the X2D's stock 0.20 mm
  profile and keeps what the maker changed: 3 Arachne walls, 8% gyroid, 7 top layers, a slow
  40 mm/s outer wall for smooth silk. No supports, as the maker prints them.
- **Fine layers on the rounded top.** Each letter carries the maker's own layer ranges, copied
  from its project file: 0.2 mm below, then 0.16, 0.12 and 0.08 mm up the dome, so the face prints
  smooth. The slicer reads them per letter, and compose checks the G-code prints them. A flat
  0.12 mm everywhere would take nearly twice as long.
- **Silk+ PLA in pink (#F7ADA6), both plates, sliced with Bambu's Silk+ preset.** At the X2D's stock 230 °C, which balloon-temp-1
  and balloon-temp-2 showed is as good as 235 °C.

The files are not in git. The license is personal use only, gifts included, and the files may
not be shared or uploaded anywhere. So they sit in your iCloud imports folder, and the recipe
holds each to its hash.

**What I assumed, for you to change:**

- **18 beads**: one in each of the 14 gaps inside the words, and two in each gap between words.
- **Enough pink silk for both plates.** They need 368 g together, 184 g each. The pink Silk+
  spool in AMS slot 2 read 100% left on 2026-12-23; check it again before the second send.

## Why print it

You asked for it, a birthday garland for Sara.

## Pictures

The slice: BIRTHDAY and the 18 beads on the bed, seen at an angle. The slicer placed them; each label names its word.

![garland-sara-2 on the bed](garland-sara-2-media/bed.png)

| Piece | Copies | Size (mm, lying flat) |
|---|---|---|
| BIRTHDAY B | 1 | 66.9 x 74.6 x 22.6 |
| BIRTHDAY I | 1 | 48.5 x 74.6 x 23.8 |
| BIRTHDAY R | 1 | 66.1 x 74.6 x 23.9 |
| BIRTHDAY T | 1 | 57.5 x 74.6 x 25.0 |
| BIRTHDAY H | 1 | 68.0 x 74.6 x 26.0 |
| BIRTHDAY D | 1 | 63.5 x 74.6 x 24.4 |
| BIRTHDAY A | 1 | 74.9 x 74.6 x 22.3 |
| BIRTHDAY Y | 1 | 67.8 x 74.6 x 24.6 |
| spacer bead | 18 | 14.4 x 14.4 x 9.2, standing on one end |

## The print

The print as the chamber camera saw it: 35 pictures from 04:50 to 15:54 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![garland-sara-2 printing, as the chamber camera saw it](garland-sara-2-media/timelapse.webp)

![garland-sara-2 finished, on the bed](garland-sara-2-media/finished.webp)

## Cost and risk

One bed, about 11 h 2 min, 183.82 g of Silk+ (local slice, 2026-12-23, Silk+ preset, X2D 0.4 nozzle, the flat
foil-balloon preset on the X2D's stock 0.20 mm profile with each letter's fine top layers, Bambu PLA
Silk+ at 230 °C, Textured PEI plate, no supports). The fine tops add about 2 h 40 min over a flat
0.2 mm slice of the same plate (9 h 10 min).

**Risk: ok.** The slicer gave no warnings, and every pre-send check passes. Each letter lies flat on
its whole back, so its first layer covers its footprint: the reach check reads 0.5 mm past the first
layer on every letter, against a 13 mm limit. The slicer's stock auto brim added none: the G-code has no brim lines. The beads stand 9.2 mm tall on a 10 mm foot, under the reach check's 20 mm height, so it skips them; the maker prints them the same way.
The compose read-back checked the G-code: every letter prints its 0.16, 0.12 and 0.08 mm layers in
its own ranges, starting at its own range's height, and no other piece prints finer than 0.2 mm.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| BIRTHDAY B, I, R, T, H, D, A, Y and the 18 spacer beads (no carved ids; each letter is its own name, and the beads are all alike) | 1. Take the pieces off the bed. 2. Look at the rounded fronts. 3. Push a piece of your cord through two letters and a bead. Is each front smooth, and does the cord go through? All good, some marks, or the cord won't go through | All good: the maker prints them flat with no supports, and these are her layers | All good: string the garland. Some marks: say where, and we look at that letter's layers. Cord won't go through: use thinner cord, or reprint that letter larger |

## Judged

Omar's answers to the rows of After the print, word for word, one row each, oldest first. They are written by the review-print skill's `after_print.py answer` (the hub's Judge a print page calls it); the newest answer to a row is the one that counts. A session turns them into the print record with review-print.

| Row | Answer | His words | Date |
|---|---|---|---|
| 1 | in my words | print done, looks great | 2026-12-26 |

## Your call

- [ ] **Approve as it stands** — BIRTHDAY and the beads at 80%, the maker's fine top layers, pink Silk+ (#F7ADA6), 230 °C
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-23 | approved | Omar, in chat: "lets proceede with the two plates for happy birthday sara", then "Pink silk, both (Recommended)" | iteration 2 @ afab59a1c7 in #F7ADA6 | reset 2026-12-23 |
| 2026-12-23 | approved | Omar, in chat: "Yes, both in pink Silk+ (Recommended)" (to sending both plates re-sliced with the Silk+ preset, one send each) | iteration 3 @ dd3ab27625 in #F7ADA6 | sent 2026-12-23 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-20 | proposed — at Omar's ask: HAPPY BIRTHDAY SARA as a foil-balloon garland, then "qxtually 80% two plates" | this page |
| 2026-12-20 | sliced — iteration 2 (no word blocks; the slicer's own arrange), fits one bed, about 11 h 2 min, 191.06 g, no slicer warnings, every plate check passes | this page |
| 2026-12-23 | sliced — iteration 3 (filament preset Bambu PLA Silk+, to match the pink Silk+ spool in AMS slot 2), about 11 h 2 min, 183.82 g, no slicer warnings | this page |
| 2026-12-23 | sent — by `bambu print send`; spends the approval of 2026-12-23, iteration 3 @ dd3ab27625 in #F7ADA6 | this page |
| 2026-12-26 | printed — all 352 layers, 04:50 to 15:54 UTC on 2026-12-24 in pink Silk+; Omar in chat: "print done, looks great". Next: reuse the garland recipe for other names | [the record](../../prints/2026-12-24-garland-sara-2/index.md) |
