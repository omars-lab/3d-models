---
plate: balloon-temp-2
print_log: '[[print-logs/balloon-temp-2|print log]]'
recipe: balloon-temp-2.yaml
iteration: 1
stage: sent
times_printed: 0
runs: []
answers: "Is a 55% standing foil-balloon A smoother and shinier in silk at 235 °C or at 230 °C (balloon-temp-1) on the X2D?"
kind: new
maturity: experiment
bets: []
unblocks: [balloon-names-1]
minutes: 52
grams: 10
bed_plates: 1
risk: ok
pictures:
  - balloon-temp-2-media/bed.png
---

# balloon-temp-2 — one balloon A in silk at 235 °C

**In short.** Half of the two-letter test you asked for. This plate prints one standing
foil-balloon A at 55%, the size of the YARA and LANA plate, in silk at **235 °C**.
[balloon-temp-1](balloon-temp-1.md) prints the same A at 230 °C. Put the two side by side; the better one sets the
temperature for [balloon-names-1](balloon-names-1.md). The plate is
[`balloon-temp-2.yaml`](balloon-temp-2.yaml).

## What it is

- **The letter.** The maker's standing A (3D Printed Mom, personal use only, not in git), at
  55%: about 50.8 x 19.7 x 47.6 mm.
- **The settings.** The same preset as balloon-names-1: the maker's choices on the X2D's own
  stock 0.16 mm profile.
- **The filament.** Bambu PLA Silk with the nozzle at 235 °C, from `tools/bambu/presets/silk-235-x2d-0.4.json` (Bambu's silk guide gives 235 °C; everything else is the stock silk preset).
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

![balloon-temp-2 on the bed: one A](balloon-temp-2-media/bed.png)

| Piece | Size (mm) | Where on the bed (mm from front left) |
|---|---|---|
| A 235 | 50.8 x 19.7 x 47.6 | 138.2, 128.0 |

## The print

The print as the chamber camera saw it: 9 pictures from 01:29 to 02:24 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![balloon-temp-2 printing, as the chamber camera saw it](balloon-temp-2-media/timelapse.webp)

![balloon-temp-2 finished, on the bed](balloon-temp-2-media/finished.webp)

## Cost and risk

One bed, about 52 min, 10.17 g of silk (local slice, 2026-12-19, X2D 0.4 nozzle, the
foil-balloon preset, Textured PEI plate, tree supports on, the nozzle at 235 °C in the G-code).

**Risk: ok.** The slicer gave no warnings. One letter alone on the bed; the X2D's own spaghetti
check is on.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The A from this plate (marked 235 by its plate) and the A from balloon-temp-1 (marked 230) | 1. Print both plates in the same spool. 2. Peel the supports off both. 3. Put a small piece of tape on each, writing its temperature. 4. Hold them side by side under a lamp. Which has the smoother, shinier face, with fewer strings and blobs? 235, 230, or no difference | No firm guess: 230 °C is the X2D's stock, and Bambu's silk guide says 235 °C for more shine | 235 better: balloon-names-1 prints at 235 °C. 230 better: it prints at 230 °C. No difference: it stays at the stock 230 °C |

## Judged

Omar's answers to the rows of After the print, word for word, one row each, oldest first. They are written by the review-print skill's `after_print.py answer` (the hub's Judge a print page calls it); the newest answer to a row is the one that counts. A session turns them into the print record with review-print.

| Row | Answer | His words | Date |
|---|---|---|---|
| 1 | No difference | no difference | 2026-12-19 |

## Your call

- [ ] **Approve as it stands** — one A at 55%, silk at 235 °C, color picked at the send (the same color as balloon-temp-1)
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-19 | approved | Omar, in chat: "actually lets do an a on the other settings we were thinking for mw to compare and ctonrast" (after the 230 °C A); the same blue/purple silk as balloon-temp-1, AMS slot 2 | iteration 1 @ 695b0bb1d2 in #0047BB | sent 2026-12-19 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-19 | proposed — at Omar's ask ("lets do the two letter test"): one A at 235 °C, paired with balloon-temp-1 at 230 °C | this page |
| 2026-12-19 | sliced — local slice, about 52 min, 10.17 g, no slicer warnings | this page |
| 2026-12-19 | retired: not needed. Omar called the 230 °C A from [balloon-temp-1](balloon-temp-1.md) great ("lets do them all that way"), so [balloon-names-1](balloon-names-1.md) prints at 230 °C | [balloon-temp-1](balloon-temp-1.md) |
| 2026-12-19 | changed — back from retired, at Omar's ask: "actually lets do an a on the other settings we were thinking for me to compare and contrast"; same recipe, no new iteration | this page |
| 2026-12-19 | sent — by `bambu print send`; spends the approval of 2026-12-19, iteration 1 @ 695b0bb1d2 in #0047BB | this page |
