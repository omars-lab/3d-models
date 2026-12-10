---
date: 2026-12-08
repo: 3d-models
session: personalbook brick-figure trophy case (brick-figures-1 plate, cap)
branch: brick-figures, PR #1071 (hub fixes: 3d-model-hub #38, #39)
folded: no
---

## Snags
- `tools/bambu` `slice coaster`: left ready-made parts at their own 0,0, so pieces overlapped
  and the plate had no bed picture. Now lays them out and writes a bed map (c127c78b).
- `tools/bambu` `slice coaster -o`: an absolute path was joined under build/plates and the draft
  record took that long name. Fixed in 24be034c.
- A plate page on a branch hub had no comment watcher, so Omar's comment sat for hours. Start
  `.page-comments/run watch` (a Monitor, re-armed every 30 min) whenever a hub page is handed over.
- 3d-model-hub's [app.ts](https://github.com/omars-lab/3d-model-hub/blob/main/server/src/app.ts):
  kept the plate queue by plate name, so a new picture needed a hub restart. Fixed in
  3d-model-hub #39.

## Worth copying
- Before cutting a library mesh, cut it open in OpenSCAD (`-D section=true`, a render from the
  side) and check Bambu Studio's `--info` `number_of_parts`: both caught mistakes the numbers alone
  did not (a band thinner than assumed, sealed air pockets from a partial fill).

## Didn't work
- Guessing the cause of a doubled bed label in `tools/print_review.py` (closing pixel gaps,
  drawing edge lines): the loop was a real notch, and the fix belonged in the hub's labels.
