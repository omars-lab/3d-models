---
plate: balloon-32-1
print_log: '[[print-logs/balloon-32-1|print log]]'
recipe: balloon-32-1.yaml
iteration: 1
stage: sent
times_printed: 0
runs: []
answers: "Does a standing 32 at the banner's size print clean and stand on its own?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 210
grams: 50
bed_plates: 1
risk: ok
pictures:
  - balloon-32-1-media/front.png
  - balloon-32-1-media/bed.png
---

# balloon-32-1 — a standing 32, the banner's size

**In short.** A foil-balloon 3 and 2 that stand on their own, for a 32nd birthday, as tall as the
letters of the HAPPY BIRTHDAY SARA banner ([garland-sara-1](garland-sara-1.md)). One bed, about
3 h 30 min, 50 g. The plate is [`balloon-32-1.yaml`](balloon-32-1.yaml).

![The banner's A beside the standing 3 and 2, drawn to one scale: all three are 74.6 mm tall](balloon-32-1-media/front.png)

The banner's A beside the standing 3 and 2, drawn from their meshes to one scale. The two lines are
74.6 mm apart.

## What it is

- **The numbers.** The standing 3 and 2 by 3D Printed Mom, from the set you bought on 2026-12-19:
  puffy on both sides, flat under the foot. Personal use only, gifts included, so the files are not
  in git.
- **The size.** 74.6 mm tall, the banner letters' height. Each is exactly as wide as the banner
  set's own 3 or 2 would be at 80%. Digits are narrower than most letters, so they are narrower
  than the A in the picture.
- **A small stretch.** The standing set is shorter than the banner set, because its bottom is cut
  flat. So these print at 80% across and 86.2% up, which makes them 7.7% taller than their true shape.
- **Two pieces.** The 3 and the 2 are separate, so you set the gap between them.
- **How it prints.** The maker's standing settings with the 5 mm brim that kept
  [the Y](balloon-y-1.md) standing, and tree supports under the overhangs. Silk+ PLA at 230 °C, as
  for the banner; the color is picked at the send.

## Why print it

You asked for it: "in the same hight and width of the letters in the banner, can we also print a
standing 32", "for 32 yo".

## Pictures

The slice: the 3 and the 2 on the bed, seen from above at an angle. Supports and brims are not drawn.

![balloon-32-1 on the bed: the 3 and the 2](balloon-32-1-media/bed.png)

| Piece | Copies | Size (mm, standing) |
|---|---|---|
| NUMBER 3 | 1 | 59.9 x 28.7 x 74.6 |
| NUMBER 2 | 1 | 57.5 x 28.7 x 74.6 |

## The print

The print as the chamber camera saw it: 25 pictures from 18:44 to 22:21 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![balloon-32-1 printing, as the chamber camera saw it](balloon-32-1-media/timelapse.webp)

![balloon-32-1 finished, on the bed](balloon-32-1-media/finished.webp)

## Cost and risk

One bed, about 3 h 30 min, 49.97 g of Silk+ (local slice, 2027-01-01, X2D 0.4 nozzle, the standing
foil-balloon preset with a 5 mm outer brim, Textured PEI plate, tree supports on, the nozzle at 230 °C).

**Risk: ok.** The slicer gave no warnings. The reach check, written after the Y fell over, passes:
neither number reaches more than 13 mm past its first layer. Both print supports, up to about
54 mm, so expect light marks where they peel off.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The 3 and the 2 (no carved ids; each is its own name) | 1. Peel off the brims and supports. 2. Stand both on a table beside a banner letter. Do they stand on their own, look clean from the front, and match the banner's height? All good, some marks, or one tips over | All good: the foot is flat and the height is set to the banner's | All good: the 32 is done. Some marks: say where, and we look at the supports there. Tips over: we widen the foot |

## Your call

- [ ] **Approve as it stands** — the 3 and the 2 at the banner's height, Silk+ at 230 °C, color picked at the send
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2027-01-01 | approved | Omar, in chat: "yes" | iteration 1 @ 510730f4ae in #F7ADA6 | sent 2027-01-01 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2027-01-01 | proposed — Omar asked for a standing 32 in the height and width of the banner's letters, for a 32nd birthday | this page |
| 2027-01-01 | sliced — local slice, about 3 h 30 min, 50 g, no slicer warnings | this page |
| 2027-01-01 | sent — by `bambu print send`; spends the approval of 2027-01-01, iteration 1 @ 510730f4ae in #F7ADA6 | this page |
