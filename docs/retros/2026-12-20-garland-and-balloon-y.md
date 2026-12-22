---
date: 2026-12-20
repo: 3d-models
session: 8e93b3cf
branch: garland-sara-1, PR #1113 (also #1104–#1112)
folded: no
---

## Snags
- `tools/bambu/src/commands/compose.ts` two-pass slice: `model_settings.config` lists objects in a different order from `3D/3dmodel.model`'s build. Per-object metadata keyed by position must use the build order (layer ranges did; see `tools/bambu/src/layer-ranges.ts`).
- `tools/bambu/src/plate-checks.test.ts` was left red by PR #1111, which added the reach check without updating the test's expected lists. A new `plate-checks.yaml` entry needs that test touched in the same PR.
- `group:` layout (`tools/bambu/src/group-layout.ts`) stacks a group in one column, so flat 75 mm letters cannot be grouped by word on the X2D bed. The stock arrange fit them.
- A proposed plate page must not carry `print_log:` (D1 dead wikilink); the send adds it.
- `obsidian://open?vault=docs` fails on this Mac (the docs vault isn't registered in the running Obsidian). The hub on 127.0.0.1:4717 refreshes every 10 minutes, so a fresh merge isn't visible there at once.

## Worth copying
- Reading back from the sent G-code per object, not from the XML, caught both mis-keyed ranges and a check too loose to catch swapped overlapping bands.
- Measuring scale options by real slices (55/60/62/65%) before asking gave the size question real numbers.

## Didn't work
- Writing to a file with `open(p,'w').write(open(p).read())` in one Python line empties it. Restored from git.
