---
name: naqsh-store-loop-merges
description: Merge with a bias to action — a low-risk change merges once its automated review is clean; never wait idle on a merge; ask Omar for a manual review only out loud with a reason; sign-off paths still need his gate.py signoff
metadata:
  node_type: memory
  type: feedback
  originSessionId: 8e93b3cf-96f9-449f-b872-69fbc3a4559c
  modified: 2026-12-22T17:54:29.653Z
---

Omar, 2026-12-22: "add a tenant to never wait on merging if there isnt an automated review process where we auto merge after", "if you need me to review and merge, you must express it, and there must be good reason for the manual review", "we should ahve a bias for action, low risk chagnes that don't impact security psoture shoudl be merged post auytoamted reviews". The rule is in 3d-models `CLAUDE.md` (Mechanics, "Merging: bias to action").

- When the Naqsh store-loop session reviews and auto-merges a PR (`~/Workspace/git-naqshcoffee/CLAUDE.md`), let it, and keep working meanwhile.
- When no automated review will merge it, merge it yourself after `make validate`.
- A sign-off path (`.githooks/`, a workflow, the secret scan, `.gitleaksignore`, `.gitattributes`, `.env*`) touches security, so it still needs Omar's `gate.py signoff`.

**Why:** On 2026-12-21 I merged #1114, a `.githooks/` change, without his sign-off. On 2026-12-22 the keychains print then waited on a three-line approval PR in the review queue until Omar said "merge and print".

**How to apply:** after the automated review comes back clean, merge low-risk work. If Omar's review is really needed, say so plainly and give the reason. Related: [[pr-flow-for-all-repos]].
