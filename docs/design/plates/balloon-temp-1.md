---
plate: balloon-temp-1
print_log: '[[print-logs/balloon-temp-1|print log]]'
recipe: balloon-temp-1.yaml
iteration: 1
stage: sent
times_printed: 0
runs: []
answers: "Is a 55% standing foil-balloon A smoother and shinier in silk at 230 °C or at 235 °C (balloon-temp-2) on the X2D?"
kind: new
maturity: experiment
bets: []
unblocks: [balloon-names-1]
minutes: 52
grams: 10
bed_plates: 1
risk: ok
pictures:
  - balloon-temp-1-media/bed.png
---

# balloon-temp-1 — one balloon A in silk at 230 °C

**In short.** Half of the two-letter test you asked for. This plate prints one standing
foil-balloon A at 55%, the size of the YARA and LANA plate, in silk at **230 °C**.
[balloon-temp-2](balloon-temp-2.md) prints the same A at 235 °C. Put the two side by side; the better one sets the
temperature for [balloon-names-1](balloon-names-1.md). The plate is
[`balloon-temp-1.yaml`](balloon-temp-1.yaml).

## What it is

- **The letter.** The maker's standing A (3D Printed Mom, personal use only, not in git), at
  55%: about 50.8 x 19.7 x 47.6 mm.
- **The settings.** The same preset as balloon-names-1: the maker's choices on the X2D's own
  stock 0.16 mm profile.
- **The filament.** Bambu PLA Silk, the X2D's stock silk preset (230 °C).
- **Why two plates, not two letters on one bed.** A temperature belongs to a filament. One bed
  at two temperatures needs two filament slots, and on the X2D that means two nozzles or a
  filament swap every layer. Two short plates change only the temperature.

**Print both in the same silk spool and color**, one after the other, so the temperature is the
only difference.

## Why print it

The maker's project printed at 220 °C, but that was only the stock value of Generic PLA Silk on
their P2S, not a choice. The X2D's stock Bambu PLA Silk is 230 °C, and Bambu's silk guide says
235 °C. About 52 minutes and 10 g each settles it before a 5.5-hour plate.

## Pictures

The slice: the one A on the bed.

![balloon-temp-1 on the bed: one A](balloon-temp-1-media/bed.png)

| Piece | Size (mm) | Where on the bed (mm from front left) |
|---|---|---|
| A 230 | 50.8 x 19.7 x 47.6 | 138.2, 128.0 |

## The print

The print as the chamber camera saw it: 9 pictures from 20:30 to 21:25 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![balloon-temp-1 printing, as the chamber camera saw it](balloon-temp-1-media/timelapse.webp)

![balloon-temp-1 finished, on the bed](balloon-temp-1-media/finished.webp)

## Cost and risk

One bed, about 52 min, 10.17 g of silk (local slice, 2026-12-19, X2D 0.4 nozzle, the
foil-balloon preset, Textured PEI plate, tree supports on, the nozzle at 230 °C in the G-code).

**Risk: ok.** The slicer gave no warnings. One letter alone on the bed; the X2D's own spaghetti
check is on.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The A from this plate (marked 230 by its plate) and the A from balloon-temp-2 (marked 235) | 1. Print both plates in the same spool. 2. Peel the supports off both. 3. Put a small piece of tape on each, writing its temperature. 4. Hold them side by side under a lamp. Which has the smoother, shinier face, with fewer strings and blobs? 230, 235, or no difference | No firm guess: 230 °C is the X2D's stock, and Bambu's silk guide says 235 °C for more shine | 230 better: balloon-names-1 prints at 230 °C. 235 better: it prints at 235 °C. No difference: it stays at the stock 230 °C |

## Judged

Omar's answers to the rows of After the print, word for word, one row each, oldest first. They are written by the review-print skill's `after_print.py answer` (the hub's Judge a print page calls it); the newest answer to a row is the one that counts. A session turns them into the print record with review-print.

| Row | Answer | His words | Date |
|---|---|---|---|
| 1 | in my words | the a we just printed is great, lets do them all that way | 2026-12-19 |
| 1 | No difference | no difference | 2026-12-19 |

## Your call

- [ ] **Approve as it stands** — one A at 55%, silk at 230 °C, color picked at the send (the same color as balloon-temp-2)
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-19 | approved | Omar, in chat: "blue/purple" (to "Shall I send the 230 °C test letter, balloon-temp-1, to the printer, and which silk color should it use?"); the blue silk in AMS slot 2 | iteration 1 @ 695b0bb1d2 in #0047BB | sent 2026-12-19 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-19 | proposed — at Omar's ask ("lets do the two letter test"): one A at 230 °C, paired with balloon-temp-2 at 235 °C | this page |
| 2026-12-19 | sliced — local slice, about 52 min, 10.17 g, no slicer warnings | this page |
| 2026-12-19 | sent — by `bambu print send`; spends the approval of 2026-12-19, iteration 1 @ 695b0bb1d2 in #0047BB | this page |
| 2026-12-19 | judged — by Omar, in chat: "the a we just printed is great, lets do them all that way"; balloon-names-1 prints at 230 °C and balloon-temp-2 is retired | this page |
