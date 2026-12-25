---
title: Print evidence log
---

# Print evidence log

What the prints have taught us, each line linked to the print that shows it. This page is
written by `.claude/skills/review-print/scripts/evidence_log.py` from the print records, the
decisions log, the issue write-ups, the calibration bets and the plate pages. Do not edit it by
hand: change the record, then run the script with `--write`.

## Decisions

Each decision a print led to, from the record's `feedback.decisions`. The full reasoning is in the [decisions log](../working-model/decisions-log.md).

| Decision | What it says | Print record | Plate page | Printed |
|---|---|---|---|---|
| [D-098](../working-model/decisions-log.md#d-098--production-is-one-good-run-as-laid-out-with-no-fill-bar) | Production is one good run as laid out, with no fill bar | [2026-10-04-phones-02](2026-10-04-phones-02/index.md) | [phones-02](../design/plates/phones-02.md) | 2026-10-04 |
| [D-115](../working-model/decisions-log.md#d-115--on-a-coupon-the-upper-halfs-id-goes-on-its-outer-face) | On a coupon, the upper half's id goes on its outer face | [2026-10-09-spl-1](2026-10-09-spl-1/index.md) | [spl-1](../design/plates/spl-1.md) | 2026-10-09 |
| [D-116](../working-model/decisions-log.md#d-116--a-split-coasters-stud-gap-is-025-mm) | A split coaster's stud gap is 0.25 mm | [2026-10-09-spl-2](2026-10-09-spl-2/index.md) | [spl-2](../design/plates/spl-2.md) | 2026-10-09 |
| [D-117](../working-model/decisions-log.md#d-117--the-coaster-bottom-slits-try-the-gold-plate-with-both-coasters) | The coaster-bottom slits: try the gold plate, with both coasters | [2026-10-12-bedface-2](2026-10-12-bedface-2/index.md) | [bedface-2](../design/plates/bedface-2.md) | 2026-10-12 |
| [D-119](../working-model/decisions-log.md#d-119--the-flange-coasters-socket-wall-is-07-mm) | The flange coaster's socket wall is 0.7 mm | [2026-10-25-split-08](2026-10-25-split-08/index.md) | [split-08](../design/plates/split-08.md) | 2026-10-25 |

## Issues

Write-ups in `docs/issues/` that a print record links: a print that went wrong and changed how we work.

| Issue | Print records that link it |
|---|---|
| [The bed-face preset: clean in the slicer's plan, no cleaner in print](../issues/bed-face-preset-failed-in-print.md) | [2026-10-11-bedface-1](2026-10-11-bedface-1/index.md), [2026-10-12-bedface-2](2026-10-12-bedface-2/index.md), [2026-10-12-bedface-3](2026-10-12-bedface-3/index.md), [2026-10-13-bedface-4](2026-10-13-bedface-4/index.md), [2026-10-14-bedface-5](2026-10-14-bedface-5/index.md) |
| [sheets-04g: the kites too tight, the middle piece too loose](../issues/sheets-04g-fit.md) | [2026-10-04-sheets-04g](2026-10-04-sheets-04g/index.md) |
| [sheets-04b was sliced for the wrong build plate](../issues/sliced-for-wrong-plate.md) | [2026-10-03-sheets-04b](2026-10-03-sheets-04b/index.md) |

## Assumptions

Calibration bets a print record names: a number we print by before a print has settled it. The state comes from `.claude/skills/calibrate/bets.md`.

| Bet | What it is about | State | Print records |
|---|---|---|---|
| CAL-FIT-01 | `FIT_GAP_MM` press/snug/sliding/free gap ladder | provisional | [2026-09-26-minis-03](2026-09-26-minis-03/index.md), [2026-09-26-minis-04](2026-09-26-minis-04/index.md), [2026-10-03-sheets-04b](2026-10-03-sheets-04b/index.md) |
| CAL-HOL-01 | `PrinterProfile.holeCompMm` per material | provisional | [2026-10-03-sheets-04b](2026-10-03-sheets-04b/index.md) |

## Risks

Plates printed and finished but not judged yet. Until they are, what they test is still a guess, and the longer they wait the more a later plate may replace them.

- [balloon-names-1 — YARA and LANA in standing foil-balloon letters](../design/plates/balloon-names-1.md): 0 of 1 questions answered. Still open:
  - Row 1: 1. Take the letters off the bed. 2. Peel the supports off the undersides. 3. Stand YARA and LANA on a shelf. Does each letter stand on its own, and is the front face smooth? All good, some marks, or a letter falls over
- [balloon-temp-1 — one balloon A in silk at 230 °C](../design/plates/balloon-temp-1.md): 1 of 1 questions answered. Still open:
- [balloon-temp-2 — one balloon A in silk at 235 °C](../design/plates/balloon-temp-2.md): 1 of 1 questions answered. Still open:
- [balloon-y-1 — the YARA Y again, with a brim](../design/plates/balloon-y-1.md): 0 of 1 questions answered. Still open:
  - Row 1: 1. Peel the brim and the supports off. 2. Stand it beside the YARA letters. Did it print to the top, and does it match them? Yes, or no (say what is wrong)
- [brick-figures-4 — three whole figures: LANA, YARA and the CTO emblem](../design/plates/brick-figures-4.md): 0 of 11 questions answered. Still open:
  - Row 1: whether every letter and the emblem's lines are clean and readable.
  - Row 2: joints that won't go on, or that fall off.
  - Row 3: the loosest of each three that still holds.
  - Row 4: clean support removal, and a crown pocket flat enough for a sticker.
  - Row 5: how hard it was (by hand, needed pliers or a knife, or wouldn't come off), and any trouble: a broken stud or edge, support left in a corner, a rough face where it sat.
  - Row 6: how hard it was, and any trouble: support stuck in the neck hole or round the face, a broken stud.
  - Row 7: how hard it was, and any trouble: support stuck round the leg pins, a pin that broke.
  - Row 8: how hard it was, and any trouble: support stuck in the hip socket, a rough foot.
  - Row 9: how hard it was, and any trouble: support stuck in the wrist hole, a shoulder pin that broke.
  - Row 10: how hard it was, and any trouble: a hand too small to hold, a broken wrist peg.
  - Row 11: how hard it was, and anything left inside a hole or socket that would change how the joint feels.
- [closeout-1 — one plate to close the flange coaster's open questions](../design/plates/closeout-1.md): 0 of 5 questions answered. Still open:
  - Row 1: a face that is flat out to its points, with no curve at the edges, and whether any of the four is flatter than STAR-GRID.
  - Row 2: halves that close flat and do not turn, where STAR-STOCK can turn round its one pin; and a bottom as clean as STAR-STOCK's.
  - Row 3: halves that close flat and hold without rocking. MIDDLE-STOCK has a centre pin and six round it, MIDDLE-PINS5 a centre pin and four.
  - Row 4: which kites go in without forcing and do not rattle. Both copies should agree.
  - Row 5: a brim kite whose bottom edge is straighter and whose corners are sharper than its plain twin, with no lip left from the brim, and whether it still fits the pocket like its twin.
- [garland-lana-yara — LANA and YARA as a foil-balloon garland, one plate](../design/plates/garland-lana-yara.md): 0 of 1 questions answered. Still open:
  - Row 1: 1. Take the pieces off the bed. 2. Look at the rounded fronts. 3. Push your cord through two letters and a bead. Is each front smooth, and does the cord go through? All good, some marks, or the cord won't go through
- [garland-sara-1 — HAPPY BIRTHDAY SARA garland, plate 1 of 2: HAPPY and SARA](../design/plates/garland-sara-1.md): 0 of 1 questions answered. Still open:
  - Row 1: 1. Take the pieces off the bed. 2. Look at the rounded fronts. 3. Push a piece of your cord through two letters. Is each front smooth, and does the cord go through? All good, some marks, or the cord won't go through
- [garland-sara-2 — HAPPY BIRTHDAY SARA garland, plate 2 of 2: BIRTHDAY and the beads](../design/plates/garland-sara-2.md): 0 of 1 questions answered. Still open:
  - Row 1: 1. Take the pieces off the bed. 2. Look at the rounded fronts. 3. Push a piece of your cord through two letters and a bead. Is each front smooth, and does the cord go through? All good, some marks, or the cord won't go through
- [hats-1 — display hats: six styles at 2.5x, and the cap at 2x and 3x](../design/plates/hats-1.md): 0 of 7 questions answered. Still open:
  - Row 1: the size that reads best as a display piece.
  - Row 2: any hat that rocks or tips over.
  - Row 3: how hard it was (by hand, needed pliers or a knife, or wouldn't come off), and any mark it left under the chef's puff or under a brim.
  - Row 4: a clean flat underside, or any droop or rough patch.
  - Row 5: a flat, clean floor, and whether the sticker lies flat and fits.
  - Row 6: whether the filled part looks right, or spoils the hat's shape.
  - Row 7: which read clearly as their hat from across the room.
- [keychains-lana-yara — LANA and YARA as letter keychains, in green](../design/plates/keychains-lana-yara.md): 0 of 2 questions answered. Still open:
  - Row 1: 1. Peel the supports off. 2. Look through each ring hole. 3. Push a 10 mm split ring through one loop. Are the holes clear, and does the ring go through?
  - Row 2: Did it stand to the top, with no wobble marks near the loop?
- [toys-1 — a magic cube, an airless ping-pong ball and an 8-point fidget star](../design/plates/toys-1.md): 0 of 3 questions answered. Still open:
  - Row 1: 1. Take the cube off the bed. 2. If it has moving parts, try to move them. Does it come out clean and, if it is meant to move, does it move? Clean, rough, or stuck
  - Row 2: 1. Take the ball off the bed. 2. Pull off any support, inside and out, and look at its bottom, where it stood. 3. Squeeze it gently. Did it print round all the way up, did the supports come out, and does it bounce? Clean, supports stuck inside, rough, or failed
  - Row 3: 1. Take the star off the bed. 2. Pull off any support. 3. Try to move its rings and points. Do they move freely, or are any stuck to each other? Free, stiff, or stuck
