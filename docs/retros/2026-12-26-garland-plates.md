---
date: 2026-12-26
repo: 3d-models
session: Foil balloon letter 3MF gallery
branch: garland plates, PRs #1119 to #1128
folded: no
---

## Snags
- `.claude/skills/send-plate/plate-checks.yaml`: each check runs a bare `python3`; with Homebrew's
  3.14 first on PATH, `reach_check.py` died at a Pillow import and the send refused a good plate.
  Fixed for reach in #1128; other checks that import `print_review` would hit the same wall.
- `tools/bambu/src/header.ts` `buildHeader`: the send's draft record named the first loaded tray,
  not the fed one (slot 0 PLA Basic for a Silk+ print from slot 2). Fixed in #1127.
- A yes asked before the plate page was reviewed went stale when review corrected the page
  (L and N "printed before" was wrong). Ask for the yes after the plan PR's review, not before.
- `print_monitor.py`'s watcher agent stayed "waiting on 1 shell" after its report; the brief now
  says to end with nothing running. `.claude/skills/monitor-print/watcher.md` should say it too.

## Worth copying
- Sending the reviewer the rebased head SHA and holding pushes while it reviews: one paid review
  per PR, on the version that merges.
- Recording an answer as "in my words" when it does not cover every part of the question, so the
  record never claims what Omar did not say (the cord, on garland-sara-2).

## Didn't work
- `validate.py --refresh` to fix a moved pointer: it also moved the bikar pin and broke two
  unrelated pointers. `--repair` alone was enough.
