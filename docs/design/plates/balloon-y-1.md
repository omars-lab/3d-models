---
plate: balloon-y-1
print_log: '[[print-logs/balloon-y-1|print log]]'
recipe: balloon-y-1.yaml
iteration: 1
stage: sent
times_printed: 0
runs: []
answers: "Does the 55% standing foil-balloon Y stay up to the top with a 5 mm brim?"
kind: repeat
maturity: experiment
bets: []
unblocks: []
minutes: 45
grams: 7
bed_plates: 1
risk: ok
pictures:
  - balloon-y-1-media/bed.png
---

# balloon-y-1 — the YARA Y again, with a brim

**In short.** On [balloon-names-1](balloon-names-1.md) the Y fell over about 71% of the way up, and
the rest of it printed into the air as spaghetti. The other seven letters finished. This plate prints
the Y alone, the same as before, with a 5 mm brim round its foot so it stays up. The plate is
[`balloon-y-1.yaml`](balloon-y-1.yaml).

## What it is

- **The letter.** The maker's standing Y (3D Printed Mom, personal use only, not in git), at 55%:
  about 46.6 x 19.7 x 47.6 mm.
- **Why it fell.** The Y stands on its stem alone: a footprint of about 16 x 12 mm under a letter
  47 mm wide and 48 mm tall, its arms held up by tree supports. The A, L, R and N stand on bases
  30 to 44 mm wide. Nothing caught it; the chamber pictures show it standing at 06:50 UTC and lying
  on its side at 07:01.
- **The change.** A brim: a flat ring of filament, 5 mm wide, round the foot on the first layer.
  It holds the stem to the bed and peels off after. Everything else is as balloon-names-1 printed
  it: the same preset, stock silk at 230 °C, 55%.

## Pictures

The slice: the Y on the bed with its brim.

![balloon-y-1 on the bed: the Y and its brim](balloon-y-1-media/bed.png)

## The print

The print as the chamber camera saw it: 9 pictures from 14:40 to 15:28 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![balloon-y-1 printing, as the chamber camera saw it](balloon-y-1-media/timelapse.webp)

![balloon-y-1 finished, on the bed](balloon-y-1-media/finished.webp)

## Cost and risk

One bed, about 45 min, 7.49 g of silk (local slice, 2026-12-20, X2D 0.4 nozzle, the foil-balloon
preset with a 5 mm outer brim, Textured PEI plate, tree supports on, the nozzle at 230 °C).

**Risk: ok.** One letter alone on the bed; the X2D's own spaghetti check is on.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The Y from this plate | 1. Peel the brim and the supports off. 2. Stand it beside the YARA letters. Did it print to the top, and does it match them? Yes, or no (say what is wrong) | Yes: the brim gives the stem a base about as wide as the other letters' | Yes: YARA is whole, and any later Y prints with a brim. No: try laying a wider base under the stem |

## Your call

- [ ] **Approve as it stands** — the Y at 55% with a 5 mm brim, silk at 230 °C, color picked at the send (blue/purple, like the rest)
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-20 | approved | Omar, in chat: "y" (to "Should I send balloon-y-1, the Y with the brim, in the blue/purple silk once the bed is clear?") | iteration 1 @ 60647e6a6d in #0047BB | sent 2026-12-20 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-20 | proposed — the Y fell on balloon-names-1; this reprints it alone with a 5 mm brim | this page |
| 2026-12-20 | sliced — local slice, about 45 min, 7.49 g, no slicer warnings | this page |
| 2026-12-20 | sent — by `bambu print send`; spends the approval of 2026-12-20, iteration 1 @ 60647e6a6d in #0047BB | this page |
