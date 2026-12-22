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

- `make validate` passes before any merge, whoever merges.
- When the Naqsh store-loop session reviews and merges a PR (`~/Workspace/git-naqshcoffee/CLAUDE.md`), let it, and keep working meanwhile. A PR that session holds for its gate stays with it.
- Low-risk means it does not touch security: no secrets, no secret scan, no access or permissions change, no sign-off path. Only such a change merges on a clean automated review; when no automated review will merge it, merge it yourself.
- A sign-off path never self-merges: it needs Omar's `gate.py signoff`. It covers hooks and the scripts they run (`.githooks/`, `.husky/`, `.claude/hooks/`), a new hook or allowed command in `.claude/settings.json`, workflows, and the secret-scan and env files. The full list is "Standing approvals" in `~/Workspace/git-naqshcoffee/CLAUDE.md`.
- In doubt, it counts: a change to an existing hook's command, or to any script a hook or gate runs (in `.claude/gates/`, `tools/`, or a skill's `scripts/`), is left for Omar. A PR the review session holds stays with it; self-merge is only for a PR no review will look at.

**Why:** On 2026-12-21 I merged #1114, a `.githooks/` change, without his sign-off. On 2026-12-22 the keychains print then waited on a three-line approval PR in the review queue until Omar said "merge and print".

**How to apply:** after the automated review comes back clean, merge low-risk work. If Omar's review is really needed, say so plainly and give the reason. Related: [[pr-flow-for-all-repos]].
