---
plate: hats-1
print_log: '[[print-logs/hats-1|print log]]'
recipe: hats-1.yaml
iteration: 2
stage: sent
times_printed: 0
runs: []
answers: "Which size and which of six hat styles read best as solid display pieces on a shelf, do they stand, does the bed support come off clean, and is the sticker pocket on the crown flat?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 98
grams: 48
bed_plates: 1
risk: ok
pictures:
  - hats-1-media/bed.png
  - hats-1-media/hats.png
---

# hats-1 — display hats: six styles at 2.5x, and the cap at 2x and 3x

**In short.** Omar, 2026-12-13, after brick-figures-4 printed: "refocus our efforts on making hats
... iterate on just the hats, make them bigger, etc, make different versions of them". Asked what
the bigger hats sit on, he chose **"Display only, no head"**: hats at 2x to 3x that stand on a stand
or the trophy-case shelf, with no fit to any head. That removes the socket-grip problem entirely.
This plate prints six hat styles at 2.5 times true size, and the cap again at 2x and 3x, so holding
the three caps picks a size. The recipe is [`hats-1.yaml`](hats-1.yaml), built by
[`build-hats.sh`](../../../tools/ldraw/build-hats.sh). Time and weight come from the real slice
(`bambu slice plate`): 1 h 38 min, 48.0 g, no warnings. It was sent to the printer at 22:28 local
on 2026-12-13 (04:28 UTC on 2026-12-14); see "The print" below.

![hats-1 on the bed: the three caps in front, then the top hat, hard hat, chef's hat, bowler and cowboy hat](hats-1-media/bed.png)

## What earlier hats taught

The cap has printed three ways. Each taught one thing:

- **Tilted on its peak** ([brick-figures-1](brick-figures-1.md)): support filled the stud hole and
  was very hard to take off. The engraving looked wrong.
- **Upside down** ([brick-figures-3](brick-figures-3.md), [brick-figures-4](brick-figures-4.md)):
  Omar, in chat, 2026-12-13, on brick-figures-4: the crown's sticker pocket came out empty after
  the support came off, and the top of the peak was very rough. "we should go back to printing the
  hat normally, not up side down but see if we can make the support easier to take off". He also
  said the supports in general were "too thick / hard to take off".
- **A sticker, not an engraving.** He wants a round patch on the crown for a sticker of an icon.

So these hats print the right way up, solid, and the sticker pocket faces up.

## The hats

![The eight hats: the cap at 2x, 2.5x and 3x, then the top hat, hard hat, chef's hat, bowler and cowboy hat, all at 2.5x](hats-1-media/hats.png)

Each style is a hat from the LDraw parts library, picked to match a hat shape on Omar's role icons.

| Piece | LDraw part | Role-icon hats it stands for | Size (mm, wide x deep x tall) | Sticker | Pocket |
|---|---|---|---|---|---|
| CAP-2X | 4485b, cap with long flat peak | Baseball cap (all five), badge cap (both), toy cap, snapback (both), trucker hat | 24 x 36 x 15 | 3/8 in (9.5 mm) | 10.3 mm |
| CAP-2.5X | 4485b | as above | 30 x 45 x 18 | 1/2 in (12.7 mm) | 13.5 mm |
| CAP-3X | 4485b | as above | 36 x 54 x 22 | 1/2 in (12.7 mm) | 13.5 mm |
| TOP-HAT | 3878, top hat | Top hat | 40 x 40 x 21 | 1 in (25.4 mm) | 26.2 mm |
| HARD-HAT | 3833, construction helmet | Hard hat | 34 x 39 x 17 | 1/2 in (12.7 mm) | 13.5 mm |
| CHEF | 3898, cook's hat | Chef's hat | 36 x 36 x 24 | 1/2 in (12.7 mm) | 13.5 mm |
| BOWLER | 95674, bowler | Bowler | 37 x 41 x 21 | 5/8 in (15.9 mm) | 16.7 mm |
| COWBOY | 3629, cowboy hat | Cowboy hat | 46 x 46 x 20 | 1/2 in (12.7 mm) | 13.5 mm |

**Order stickers by the Sticker column.** Each is a round size sold by the inch. The pocket is
0.8 mm wider, so the sticker drops in. Four sizes cover the plate: 1/2 in for five hats,
plus 3/8 in, 5/8 in and 1 in for one hat each.

**Left out, and why.** The fedora (three of the role-icon hats) has a pinched crown with no flat
area for a sticker unless the crown is reshaped. The wizard hat is a cone with a bent tip, with no
crown that faces up. Both can come in a later round if the sticker can go elsewhere.

## How each hat is made

- **Solid.** Everything under the hat within the head's radius is filled: the head's room, the
  stud's socket and any gap around it. Nothing prints inside the hat, so no support goes in the
  stud hole, which is what went wrong on brick-figures-1. The fill follows the hat's own inside,
  so the outside keeps its shape.
- **Upright, on its own rim.** The cap rests on the back of its band and its peak (turned 9.9°, the
  same tilt brick-figures-1 used), and the chef's hat rests on its band (turned 5.7°). The others
  stand straight. The base is cut flat one layer up, so it sits flat on the bed and on a shelf.
- **A flat sticker pocket on top of the crown.** The pocket is cut straight down, so its floor is
  flat and faces up and prints with no support. Its floor sits 0.4 mm under the lowest point of the
  crown inside the circle. On a round crown it is deeper toward the middle, up to 1.6 mm. Where a
  crease runs through the circle (the cowboy hat's crown, the chef's pleats, the hard hat's ribs),
  the crease is filled up to the floor inside the circle: that flattens a small area for the
  sticker.
- **Checked closed.** Each hat is one closed piece in Studio's own mesh check, after admesh.
- **Support from the bed only**, as on brick-figures-4. The repo has no gentler support preset yet
  (only `supports-0.20.json` and `supports-bed-only-0.20.json` in `tools/bambu/presets/`). In the
  slice, only the chef's hat (under its puff), the cowboy hat (under its brim) and the bowler
  (under its brim's curled edge) get support. The caps, the top hat and the hard hat get none.

**What it replaces.** brick-figures-4's cap questions (CAP-1 to CAP-3: how the support came off,
and whether the crown's pocket was flat) are answered by Omar's notes above. The display cap here
takes that question on, printed the right way up.

## After the print

Omar's verdict on 2026-12-14 (he did not like these hats, and printing is on hold) changes what
two answers do, not which questions are asked: all seven stay open. The cap size picked in the
first row, and the styles kept in the last, are now a guide for remodelled hats, not something that
carries straight onto the next plate. Both rows say so. See the backlog's
[Next hats plate](../../tasks/coaster-pipeline/backlog.md) row.

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The three caps: CAP-2X, CAP-2.5X, CAP-3X | **Do:** Put the three caps side by side on the shelf, then hold each one. **Look for:** the size that reads best as a display piece. | 2.5x or 3x: 2x is only 36 mm long, about the size of a bottle cap. | ~~The size picked becomes the size of every style on the next plate.~~ Since 2026-12-14: a guide for the remodelled hats' size. |
| Every hat: CAP-2X, CAP-2.5X, CAP-3X, TOP-HAT, HARD-HAT, CHEF, BOWLER, COWBOY | **Do:** Stand each hat on a flat shelf and tap it lightly. **Look for:** any hat that rocks or tips over. | They all stand: each rests on a flat base cut one layer up, and the solid fill keeps the weight low. | A hat that rocks gets a wider base, or a different tilt, on the next plate. |
| The hats that had support: CHEF, BOWLER, COWBOY | **Do:** Take the support off each one. **Look for:** how hard it was (by hand, needed pliers or a knife, or wouldn't come off), and any mark it left under the chef's puff or under a brim. | Off by hand, with a slightly rough face where it touched. It sits outside the hat, where it is easy to reach, not in the stud hole. | Hard, or it marked the hat: a gentler support setting on the next plate (a bigger gap between the support and the hat). |
| The hats with no support: CAP-2X, CAP-2.5X, CAP-3X, TOP-HAT, HARD-HAT | **Do:** Look at the underside of the caps' peaks and the top hat's and hard hat's brims. **Look for:** a clean flat underside, or any droop or rough patch. | Clean: they rest flat on the bed and need no support. | Rough: the tilt or the cut is looked at again for that hat. |
| Every sticker pocket: CAP-2X, CAP-2.5X, CAP-3X, TOP-HAT, HARD-HAT, CHEF, BOWLER, COWBOY | **Do:** Look into each pocket, then lay a sticker of the size in the table (or a paper circle cut to it) in it. **Look for:** a flat, clean floor, and whether the sticker lies flat and fits. | Flat and clean: the floor faces up and prints with no support. On the round crowns the pocket is deeper in the middle (up to 1.6 mm), so the sticker sits a little low there. | Rough: a smaller pocket, or a raised flat pad in its place. A sticker that sits too low: a shallower pocket, or a flat pad on top of the crown. |
| The creased crowns: COWBOY, CHEF | **Do:** Look at where the pocket crosses the cowboy hat's crease and the chef's pleats. **Look for:** whether the filled part looks right, or spoils the hat's shape. | It reads as a flat badge on the crown, though the crease is shorter. | Spoils it: the sticker goes on a pad on the crown's front instead, or the style is dropped. |
| Every style: TOP-HAT, HARD-HAT, CHEF, BOWLER, COWBOY, and the cap | **Do:** Pick the styles worth keeping for the next round. **Look for:** which read clearly as their hat from across the room. | The cap, top hat and cowboy hat: the strongest shapes. | ~~Kept styles go on the next plate at the picked size; dropped ones come off.~~ Since 2026-12-14: a guide to which shapes to remodel first. The fedora and the wizard hat are still to add. |

## The print

The print as the chamber camera saw it: 13 pictures from 04:28 to 06:15 UTC, half a second each, the last held. Made by the monitor-print skill's `print_monitor.py --publish`; what the printer said is in the print log.

![hats-1 printing, as the chamber camera saw it](hats-1-media/timelapse.webp)

![hats-1 finished, on the bed](hats-1-media/finished.webp)

## Your call

- [ ] **Approve as it stands** — eight hats, one bed, 1 h 38 min, 48 g
- [ ] **Hold** — say why in the notes

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-13 | approved | Omar, in chat: "lets print it" | iteration 2 @ 1d2e1ff5c0 | sent 2026-12-13 |

## Timeline

Dates under Approvals and Timeline are local time (US Central), as `plate_approve.py` stamps them.
The print log and "The print" above use UTC. So the send at 22:28 local on 2026-12-13 is the
04:28 UTC row on 2026-12-14 in the print log: one send, two clocks.

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-13 | proposed: Omar chose "Display only, no head" for bigger hats after brick-figures-4. Six styles at 2.5x and the cap at 2x and 3x, built solid with a flat base and a sticker pocket on the crown. Real slice 1 h 38 min, 48.0 g, no warnings | this page |
| 2026-12-13 | sent — by `bambu print send`; spends the approval of 2026-12-13, iteration 2 @ 1d2e1ff5c0 | this page |
