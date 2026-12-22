---
plate: balloon-names-1
print_log: '[[print-logs/balloon-names-1|print log]]'
recipe: balloon-names-1.yaml
iteration: 2
stage: sent
times_printed: 0
runs: []
answers: "Do YARA and LANA print clean in standing foil-balloon letters on the X2D at 55%, with the maker's settings on the X2D's own stock, and does each letter stand up on a shelf?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 338
grams: 78
bed_plates: 1
risk: ok
pictures:
  - balloon-names-1-media/bed.png
---

# balloon-names-1 — YARA and LANA in standing foil-balloon letters

**In short.** You asked for standing balloon letters for YARA and LANA, both names on one plate,
then for a plate of about 5 hours. This plate is all eight letters (Y, A, R, A and L, A, N, A), each
at 55% of the maker's size, about 47.6 mm tall, standing up the way the maker prints them. YARA is
in the left half of the bed and LANA in the right, so each name comes off together. The plate is
[`balloon-names-1.yaml`](balloon-names-1.yaml). It is a gift print, not a coaster question.

**Prints at 230 °C, the X2D's stock silk temperature.** [balloon-temp-1](balloon-temp-1.md) printed one A
that way, and Omar called it great: "lets do them all that way". The 235 °C letter,
[balloon-temp-2](balloon-temp-2.md), printed too; side by side Omar saw "no difference", so this plate stays at the stock 230 °C.

## What it is

- **The letters.** The Standing Foil Balloon Letters by 3D Printed Mom, bought and downloaded
  on 2026-12-19. Each letter is puffy on both sides, with a crimped seam round the middle, and
  stands on a small flat spot under its rounded bottom, like a balloon letter on a table.
- **55% size.** About 47.6 mm (1.9 in) tall and 19.7 mm deep. Full size was 86.6 mm and
  19 h 28 min; 55% brings the plate to about 5 h 38 min.
- **The maker's choices, on the X2D's own stock.** The preset
  `tools/bambu/presets/foil-balloon-standing-0.16.json` starts from the X2D's stock 0.16 mm
  profile and keeps only what the maker changed on top of their own stock profile: supports on,
  3 Arachne walls, 8% gyroid, 7 top layers, a slow 40 mm/s outer wall for smooth silk, no brim.
  The maker printed on a P2S. Their 30° support angle and 3 bottom layers were only the P2S's
  stock values, so this plate takes the X2D's own 25° and 4 layers instead.
- **Silk PLA, one color, picked at the send.** Silk is what gives the foil shine. Both names
  print in the same color.

The files are not in git. The license is personal use only, gifts included, and the files may
not be shared or uploaded anywhere. So they sit in your iCloud imports folder, and the recipe
holds each to its hash.

**What I assumed, for you to change:**

- **0.16 mm layers**, as the files ship. The maker printed hers at 0.08 mm for the smoothest
  silk face. That takes about twice as long.
- **One color for both names.** Two colors means two plates, or a color swap on one.

## Why print it

You asked for it, as gifts for Yara and Lana.

## Pictures

The slice: the eight letters on the bed, seen at an angle, so some hide behind others.

![balloon-names-1 on the bed: YARA and LANA standing](balloon-names-1-media/bed.png)

| Piece | Size (mm) | Where on the bed (mm from front left) |
|---|---|---|
| YARA A | 50.8 x 19.7 x 47.6 | 38.9, 115.1 |
| YARA A | 50.8 x 19.7 x 47.6 | 95.6, 115.1 |
| YARA Y | 46.6 x 19.7 x 47.6 | 36.8, 140.9 |
| YARA R | 45.4 x 19.7 x 47.6 | 88.9, 140.9 |
| LANA A | 50.8 x 19.7 x 47.6 | 160.4, 115.1 |
| LANA A | 50.8 x 19.7 x 47.6 | 217.1, 115.1 |
| LANA N | 48.2 x 19.7 x 47.6 | 159.1, 140.9 |
| LANA L | 40.2 x 19.7 x 47.6 | 209.3, 140.9 |

Each name is a block of its own: YARA from x 13.5 to 121.0 mm, LANA from x 135.0 to 242.5 mm,
both from y 105.2 to 150.7 mm.

## The print

The print as the chamber camera saw it: 38 pictures from 02:57 to 08:39 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![balloon-names-1 printing, as the chamber camera saw it](balloon-names-1-media/timelapse.webp)

![balloon-names-1 finished, on the bed](balloon-names-1-media/finished.webp)

## Cost and risk

One bed, about 5 h 38 min, 77.79 g of silk (local slice, 2026-12-19, X2D 0.4 nozzle, the
foil-balloon preset on the X2D's stock 0.16 mm profile, Bambu PLA Silk at 230 °C, Textured PEI
plate, tree supports on).

**Risk: ok.** The slicer gave no warnings. Each letter stands on a small flat spot under its round
bottom, 47.6 mm tall, and the tree supports hold the curves. The thing to watch is a letter rocking
loose late in the print and knocking a neighbour; the X2D's own spaghetti check is on. The maker
prints them with no brim, and so does this plate.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| YARA Y, A, R, A and LANA L, A, N, A (no carved ids; each letter is its own name) | 1. Take the letters off the bed. 2. Peel the supports off the undersides. 3. Stand YARA and LANA on a shelf. Does each letter stand on its own, and is the front face smooth? All good, some marks, or a letter falls over | All good: the maker balanced each letter on a flat spot and printed them with these choices | All good: keep these settings for more names. Some marks: try 0.12 or 0.08 mm layers next time. A letter falls over: look at its foot |

## Your call

- [ ] **Approve as it stands** — YARA and LANA at 55%, 0.16 mm, one silk color picked at the send, at the temperature the two-letter test picks
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-19 | approved | Omar, in chat: "the a we just printed is great, lets do them all that way" (after the 230 °C A in blue/purple silk); the blue silk in AMS slot 2, at 230 °C | iteration 2 @ 695b0bb1d2 in #0047BB | sent 2026-12-19 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-19 | proposed — at Omar's ask: standing balloon letters for YARA and LANA, both names on one plate | this page |
| 2026-12-19 | sliced — local slice fits one bed, about 19 h 28 min, 327.86 g, no slicer warnings | this page |
| 2026-12-19 | changed — iteration 2, at Omar's ask, every letter at 55% ("55%") so the plate is about 5 h 38 min, 77.79 g; the preset trimmed to the maker's own choices on the X2D's stock ("configure the x2d with its own settings but our config"); waits for the two-letter test | this page, balloon-temp-1, balloon-temp-2 |
| 2026-12-19 | judged — the test letter: balloon-temp-1's A at 230 °C, "the a we just printed is great, lets do them all that way"; this plate stays at 230 °C, no recipe change | [balloon-temp-1](balloon-temp-1.md) |
| 2026-12-19 | sent — by `bambu print send`; spends the approval of 2026-12-19, iteration 2 @ 695b0bb1d2 in #0047BB | this page |
