---
date: 2026-12-19
repo: 3d-models
session: balloon letter plates (YARA, LANA)
branch: balloons-1, PR #1093
folded: no
---

## Snags
- `tools/bambu/src/preset-chain.ts` `COLLAPSED_TO_FIRST`: the first slice on Bambu PLA Silk failed the preset check on two drying keys that Studio saves as the list's first value. The check was right to fail loud. The fix was two more named keys and a test.
- `bambu slice compose --dry-run` refuses until the plate page exists and `plate_approve.py --iterate` has run, and `--iterate` then reports gate findings (minutes 0, no bed.png) that only the real slice can fill. The order that works: page with placeholders → `--iterate` → slice → pictures → `plates_gate.py --write`.
- A new worktree has no `.env.keys` and no `.bambu/imports` link. Compose warns about the first and can't find meshes without the second. Both had to be added by hand.
- `tools/bambu/src/group-layout.ts` `writePlacements`: a `group:` plate whose stock arrange spilled onto bed 2 kept the moved pieces listed under bed 2, so the slice failed with "plate 2: Nothing to be sliced". Fixed with `onePlate` and a test. Auto-arrange alone put only 5 of 8 standing letters on a bed where groups fit all 8.
- Splitting the request into one plate a name was my guess; Omar meant one plate. Ask "one plate or one a name?" when a request names two sets of pieces.
- `.claude/skills/maintain-use-cases/validate.py` sits at the skill root, not in `scripts/`; the first guess at the path failed.

## Worth copying
- Reading the maker's `Metadata/model_settings.config` inside the `.3mf` gave the exact per-object settings for a preset. `find-model/scripts/threemf_to_stl.py --info` now prints them.
- A plain numpy depth-by-distance-from-outline measure (no scipy) described the balloon puff profile well enough to brief the researchers with numbers.
