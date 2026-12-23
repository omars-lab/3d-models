---
plate: keychains-lana-yara
print_log: '[[print-logs/keychains-lana-yara|print log]]'
recipe: keychains-lana-yara.yaml
iteration: 2
stage: sent
times_printed: 0
runs: []
answers: "Do the maker's foil-balloon letter keychains print clean on the X2D in PLA Basic, standing with tree supports, with the ring hole clear?"
kind: new
maturity: experiment
bets: []
unblocks: []
bed_plates: 1
minutes: 400
grams: 97
risk: ok
pictures:
  - keychains-lana-yara-media/bed.png
  - keychains-lana-yara-media/slice.png
---

# keychains-lana-yara — LANA and YARA as letter keychains, in green

**In short.** You asked for small keychains of LANA and YARA in green, at 40% of the size. This
plate prints eight keychains, one for each letter: L, A, N, A and Y, A, R, A. Each one is about
38 mm tall, 47 mm with its loop. The plate is [`keychains-lana-yara.yaml`](keychains-lana-yara.yaml).

## What it is

- **The keychains.** The maker's keychain set (Foil Balloon Letter Keychains A-Z by 3D Printed
  Mom): puffy on both sides, a loop on top with a 4.7 mm hole for a 10 mm split ring.
- **Why not scaled to 40%.** 40% of the full-size letter (93 mm) is about 37 mm, and these
  keychains are already 38 mm. Scaling them to 40% would make 15 mm letters, and the ring hole
  would shrink to about 1.9 mm, too small for a split ring.
- **Green.** AMS slot 3: Bambu PLA Basic #00AE42, which prints matte, not shiny like silk.
- **The maker's settings, on the X2D's stock.** The preset
  `tools/bambu/presets/foil-balloon-keychain-0.12.json` keeps the maker's choices: 0.12 mm layers,
  tree supports, 3 Arachne walls, a slow 40 mm/s outer wall. 100% infill for the whole letter, which
  is the maker's own advice when their solid-loop box can't come along. The X2D's stock auto brim
  stays on, because the Y stands on a small spot.
- **No support in the ring holes.** Each maker file has a "no supports at the loop" box. The plate
  puts a blocker at the centre of that box on each letter. Without it, the slice grew support
  inside each 4.7 mm ring hole.

The files are not in git. The license is personal use only, gifts included. So they sit in your
iCloud imports folder, and the recipe holds each to its hash.

**What I assumed, for you to change:**

- **One keychain for each letter.** If you wanted one keychain for each name, that is a
  different design.

## Why print it

You asked for it: keychains for Lana and Yara.

## Pictures

The bed from above. The slicer placed the eight keychains; each label names its letter and name.

![keychains-lana-yara on the bed](keychains-lana-yara-media/bed.png)

The slice, seen at an angle: each keychain standing, loop on top.

![keychains-lana-yara slice](keychains-lana-yara-media/slice.png)

| Piece | Copies | Size (mm, standing) |
|---|---|---|
| LANA L | 1 | 32.1 x 15.8 x 46.8 |
| LANA and YARA A | 4 | 40.6 x 15.8 x 46.8 |
| LANA N | 1 | 38.5 x 15.8 x 46.0 |
| YARA Y | 1 | 36.2 x 15.3 x 46.8 |
| YARA R | 1 | 36.3 x 15.8 x 46.8 |

## The print

The print as the chamber camera saw it: 33 pictures from 18:28 to 04:43 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![keychains-lana-yara printing, as the chamber camera saw it](keychains-lana-yara-media/timelapse.webp)

![keychains-lana-yara finished, on the bed](keychains-lana-yara-media/finished.webp)

## Cost and risk

- **6 h 40 min, 96.6 g** of green, from the slice. The green spool reads 44% left, about 440 g if
  it is a 1 kg spool.
- **Checks passed:** the slice check, with no slicer warnings; the plate checks (placement, one
  bed, reach); the support blocker read-back; no support inside any of the eight ring holes. The
  ring hole check was run at each hole's centre: the slice before the blockers failed it on the L,
  and a spot beside the hole passed.
- **Risk: the Y stands on a small spot.** The stock auto brim lays a brim where the slicer thinks
  it is needed, and the reach check passed.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| All eight keychains | 1. Peel the supports off. 2. Look through each ring hole. 3. Push a 10 mm split ring through one loop. Are the holes clear, and does the ring go through? | Clear, with the ring through: the slice has no support inside any hole, and the hole is the maker's 4.7 mm | Clear: the blocker at the loop is how keychains print. Support in a hole: the blocker needs a larger radius |
| The Y | Did it stand to the top, with no wobble marks near the loop? | Yes: the brim holds its small foot, as the brim held balloon-y-1 | A wobble: the next Y gets a 5 mm brim, as balloon-y-1 did |

## Approvals

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-22 | approved | Omar, in chat: "yes" (to sending keychains-lana-yara in the green #00AE42 once #1115 merged) | iteration 2 @ f99f5d6fe7 in #00AE42 | sent 2026-12-22 |

## Timeline

| Date | Event | Where |
|---|---|---|
| 2026-12-22 | proposed — Omar, in chat: "can we print a small keycahin lana and yara in green? 40% of size?" | this page |
| 2026-12-22 | sliced — 6 h 40 min, 96.6 g; iteration 2 adds a support blocker at each loop | [bed](keychains-lana-yara-media/bed.png) |
| 2026-12-22 | sent — by `bambu print send`; spends the approval of 2026-12-22, iteration 2 @ f99f5d6fe7 in #00AE42 | this page |
