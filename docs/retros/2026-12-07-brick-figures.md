---
date: 2026-12-07
repo: 3d-models
session: personalbook brick-figure trophy case (planning + print paperwork)
branch: brick-figures
folded: no
---

## Snags
- `.claude/skills/make-stencil/scripts/svg_outline.py`: took only one filled outline, so a
  line-drawn emblem came out empty. Added `--stroke WIDTH`; any line-art source needs it.
- `tools/bambu` `slice compose`: each mesh is placed on its own, so a two-part inlay (base +
  emblem) can't go out headless. Logged as print-infrastructure backlog item 1.
- `.claude/gates/color_spelling.py`: British "colour" in new docs failed `make validate` late;
  write "color" from the start in this repo (D-083).
- `.claude/skills/maintain-use-cases/validate.py`: a whole-file `:L1` pointer with no anchor blocks
  any commit touching that file. Fixed by anchoring it on the title line, then `--refresh`.

## Worth copying
- Two independent researchers plus a checker who re-ran the conversion caught that the 48-segment
  curve swap breaks closed parts, which a single pass had recommended.

## Didn't work
- Pointing at a sibling repo's file as a backticked repo path: `doc_pointers.py` reads it as a
  path in this repo. Use a GitHub link for files in other repos.
