---
plate: balloon-own-1
recipe: balloon-own-1.yaml
iteration: 1
stage: proposed
times_printed: 0
runs: []
answers: "Do our own balloon letters print better standing with supports or as two glued halves, and does our Y stand up on its own foot?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 324
grams: 107
bed_plates: 1
risk: ok
pictures:
  - balloon-own-1-media/bed.png
  - balloon-own-1-media/a-standing.png
  - balloon-own-1-media/a-half.png
  - balloon-own-1-media/y-standing.png
  - balloon-own-1-media/r-hole.png
---

# balloon-own-1 — our own balloon A, two ways, and a Y

**In short.** The first print of our own foil-balloon letters: not the bought set, but Fredoka Bold
puffed by our own tool. You picked the look on the [balloon A page](../../working-model/feedback-requests/2026-12-28-balloon-a-look.md):
the hole stays open and the stems are the rounder ones
([D-135](../../working-model/decisions-log.md#d-135--our-balloon-a-keeps-its-hole-open),
[D-136](../../working-model/decisions-log.md#d-136--the-balloon-a-then-yara-and-lana-use-the-rounder-stem-profile-reach-12-mm-p-2)).
This plate prints that A two ways, standing and as two halves, and one standing Y, so you can
decide in the hand how YARA and LANA print. The plate is [`balloon-own-1.yaml`](balloon-own-1.yaml);
the design is [balloon-letters.md](../balloon-letters.md#6-first-test-plate), section 6.

![The slice: the A standing, two A halves lying seam face down, and the Y standing](balloon-own-1-media/bed.png)

## What it is

Each letter is 86 mm tall and 29.5 mm deep, the size every check in the design was made at. The id
on each piece is its plate's code over its own letter (LT1 over S, F, K or Y).

- **S: the A standing,** whole, on its foot, with tree supports under its crossbar. It shows how bad
  the support marks are, under the crossbar and inside the hole.

  ![S: the A standing, as printed](balloon-own-1-media/a-standing.png)

- **F and K: the A in two halves,** front and back, split down the seam, each printed seam face
  down with no supports. Glued together they make one A. They show whether the seam bead hides the
  glue line, and how the domed tops look when they print as top surfaces.
  Each seam face has two pin holes, 2.2 mm wide and 5 mm deep, for a 1.75 mm piece of filament as a
  pin, with glue. That is 0.45 mm of room across, about 0.22 mm a side: the "sliding" fit class
  (0.2 to 0.3 mm) in the [pin research](../../research/split-with-studs-research.md#q6-pin-and-dowel-clearance-press-slip-loose).
  It transfers because both are a printed hole round a stiff part. Small printed holes come out a
  little narrow, so the pins may be tight; the print tells.

  ![F and K: an A half, seam face down](balloon-own-1-media/a-half.png)

  ![An A half's seam face: two pin holes and the id](balloon-own-1-media/a-half-seam.png)

- **Y: the Y standing,** whole. Our Y has the shortest foot of the name letters, 22.8 by 21.0 mm,
  and its balance point sits 11 mm inside the foot. It shows whether the Y stays up to the top.
  The slicer put no supports under its arms.

  ![Y: the Y standing, as printed](balloon-own-1-media/y-standing.png)

![The four ids, seen from below: S and Y on the foot, F and K on the seam face](balloon-own-1-media/ids.png)

Supports and the 5 mm brim are set for the whole plate, because the slicing tool sets nothing for
one piece of a mesh it did not make. In the slice, all support is under the standing A (up to
16.8 mm high); the Y and the halves have none. The halves get the brim too: trim it off the seam
bead, where the glue line goes.

## A look call for YARA: the R's hole

You picked the open hole for the A. YARA also has an R, and its hole is not decided. This plate does
not print an R, so it waits for nothing, but YARA does. Both looks are drawn with the same tool and
the same profile as the A.

![The R in YARA: an open hole on the left, sealed with a dip each side on the right](balloon-own-1-media/r-hole.png)

| | Pros | Cons | What it leads to |
|---|---|---|---|
| **1. Open (my pick)** | Matches the A you picked, so YARA's two hole letters look alike. Reads as an R from across a room. | The top of the hole faces down when standing, so it may need support inside. Not printed yet. | The R prints like S or like F and K, whichever way you pick for the A |
| **2. Sealed** | No inside to support. Stronger. | Looks unlike the open A beside it. The dip is shallow and may look like a flaw. | The R prints with a dip each side |

- [ ] 1. Open
- [ ] 2. Sealed
- Notes:

## Cost and risk

One bed, about 5 h 24 min, 107 g of silk (local slice, 2026-12-28, X2D 0.4 nozzle, the standing
foil-balloon preset with tree supports and a 5 mm outer brim, Textured PEI plate, stock silk at
230 °C). No slicer warnings.

**Risk: ok.** The standing letters stand on feet at least 22.8 by 21 mm with a brim, wider than the
bought Y that fell over at 55% (about 16 by 12 mm, before its brim). The X2D's own spaghetti check
is on.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| S | 1. Peel off the brim and the supports. 2. Look under the crossbar and inside the hole. Are the support marks fine for a gift? Yes, or no (say where) | Some marks under the crossbar: it is the one wide overhang | Yes: standing whole is a choice for YARA and LANA. No: halves, or a sealed hole |
| F and K | 1. Trim the brims. 2. Cut two 9 mm pieces of 1.75 mm filament. 3. Glue the halves with the pins in. Does the seam bead hide the join? Yes, or no | Yes: the join sits inside the bead | Yes: halves are a choice. No: a wider bead, or standing whole |
| F and K | Look at the domed tops in the light. Smooth, or ringed? | Some rings on the shoulders, where the slope is gentle | Ringed: try finer layers on the shoulders next |
| S beside F+K | Which A would you put in YARA and LANA? | No guess | It picks how the names print |
| Y | Did it print to the top, standing? Are its arms clean with no supports? Yes, or no | Yes: its balance point is 11 mm inside a foot with a brim | No: a wider foot under the Y |
| All | Do they read as foil balloons? Say what looks wrong (the seam bead, the wrinkles, the depth) | No guess: the bead and wrinkles are taste values nobody has judged | Tunes the bead and wrinkles |

## Your call

- [ ] **Approve as it stands** — the four pieces above, silk at 230 °C, color picked at the send
- [ ] **Hold** — say why in the notes

Notes:

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-28 | proposed — the first test plate of our own balloon letters, after Omar picked the open hole and the rounder stems (D-135, D-136) | this page |
| 2026-12-28 | sliced — local slice, about 5 h 24 min, 107 g, no slicer warnings | this page |
