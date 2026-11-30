---
date: 2026-11-30
repo: 3d-models
session: consolidate-design-print-app
branch: rights-record-done (done lines for bikar #394 and 3d-models #1058 to #1060)
folded: no
---

## Snags
- bikar's push check reported "Docker daemon is not running" while Docker was running. The push command's `env PATH=…` left out `/usr/local/bin`, where `docker` lives, so 8 steps went NOT VERIFIED and the strict push failed after all 8,976 tests had passed. One 15-minute run lost. Put `/usr/local/bin` on any hand-written PATH for a bikar push, and run `docker info` before blaming Docker.
- `build/look` (this session's starting folder) is a folder inside the shared main checkout, not a worktree. A `git switch -c` there moved the shared checkout off master until it was switched back. Run `git rev-parse --show-toplevel` before making a branch from a folder you did not create.
- Two bikar pushes timed out on tests other repos' jobs had starved (load average 45 to 75). Waiting for the load to fall below 8 with a background `until` loop, then pushing, got through.
- The after-edit hook `check-decision-anchors.py` from the decision-tracking-manager plugin points at a file that does not exist, and errors on every edit. The edits still go through.
- Later the same day (branch legal-holds-to-assumptions): a bikar path written in backticks in the decisions log failed hook `35-doc-pointers`, because the gate looks for it in this repo. Write a sibling's path as plain text plus its PR link.

## Worth copying
- Taking a legal hold out of the store was wording only: its sync script read just the on-sale list, so the file was renamed and reworded, and the store sync's check saying "up to date, 18 themes, 0 active" proved nothing on the store changed. Read what the code actually reads before planning a code change.
- The rights-record agent wrote its PR body to the scratchpad with a placeholder for the last push's result, so the main session could fill it in and open the PR after the agent stopped.
