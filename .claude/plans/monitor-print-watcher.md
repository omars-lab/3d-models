# Open work of the monitor-print-watcher session, 2026-11-11

Written so a new session can pick this up cold. Omar asked on 2026-11-11 for every session's open
work to go into one plan file like this one, with finished work moved to the done lists.

## Goal

Grow what customers can buy and see: new coaster designs, themes and toys from our patterns, a
current public gallery, and the bookkeeping that keeps Omar's decisions findable. Highest value
next: **build the pattern Omar ticks on the round 3 page** (below), since it is the next new coaster.

## Which work this is

The session that is not plates-and-feedback. By the routing rule in
[`.claude/loop-prompts/README.md`](../loop-prompts/README.md) ("Which session runs which loop") it
owns consolidation, catalog-expansion, parked, the parts of print-infrastructure that are not
plates or judging (the plate-packing skill, the gallery and its deploy), D- id and FAQ bookkeeping.
Anything a shopper or the store touches belongs to the storefront repo; its list is
`~/Workspace/git-naqshcoffee/coffee-house-storefront/docs/tasks/open.md`.

The backlogs stay where they are; this file points at them:
[catalog-expansion](../../docs/tasks/catalog-expansion/backlog.md),
[parked](../../docs/tasks/parked/backlog.md),
[print-infrastructure](../../docs/tasks/print-infrastructure/backlog.md),
[consolidation](../../docs/tasks/consolidation/backlog.md).

## How to work here

- Every command needs the newer Node first:
  `export PATH="$HOME/.nvm/versions/node/v22.22.3/bin:$PATH"`.
- Work in your own worktree off `origin/master`, never in the shared checkout
  `~/Workspace/git/3d-models` (fast-forward it only). Stage files by name, run
  `git branch --show-current` before each commit, `make validate` before each PR.
- PRs go to `omars-lab/3d-models`. The manager session merges them, unless Omar authorizes this
  session in chat, as he did on 2026-11-11.
- Every print send needs Omar's own yes. Never send printer commands from this session; plates
  belong to plates-and-feedback.
- A gallery deploy (`make deploy`) has Omar's standing yes since 2026-11-12: deploy as needed
  ([`docs/raid.md`](../../docs/raid.md) row D1). Any other public change still needs his yes in
  this session's chat.

## Where things stand, and what each item waits on

### Waiting on Omar

1. **Round 3: which pattern becomes the next coaster.** Seven patterns ranked on
   [the round 3 page](../../docs/working-model/feedback-requests/2026-11-05-next-coaster-round-3.md)
   (#881). Nothing ticked yet in master's copy. When he ticks one: read the page back the
   request-feedback way (a decisions-log entry, a `**Decided <date>:**` line), add a round-log
   line to `.claude/skills/prioritize-design/scoring.md`, add the import as a catalog-expansion
   backlog item, then run the `import-construction` skill on it. Get the D- id from
   `python3 tools/next_id.py next D`. The same call is entry D in [plates-and-feedback's list of plate decisions](plates-and-feedback.md#plate-decisions-waiting-on-omar-from-every-session).
2. **Spinner coaster: five choices. On hold** (Omar, 2026-11-28: "i want to hold on all spinner
   related peices"); see [the lower-priority backlog](../../docs/tasks/backlog.md#on-hold). The design is
   [spinner-coaster-design.md](../../docs/design/pieces/spinner-coaster-design.md) (#957); the
   choices page with a picture per option is
   [2026-11-08-spinner-coaster-choices.md](../../docs/working-model/feedback-requests/2026-11-08-spinner-coaster-choices.md)
   (#960): what spins, how thick, which bearing, how the pause gets into the file, pause or split
   halves. Backlog: the spinner paragraph at the top of the catalog-expansion backlog. No plate and
   no print until he answers; then the first test piece (a small pocket coupon with no steel in it)
   goes to plates-and-feedback. The design side stays here; the plate side is entry E in
   [plates-and-feedback's list of plate decisions](plates-and-feedback.md#plate-decisions-waiting-on-omar-from-every-session).
3. **Cup-band pictures in the pattern catalog**, catalog-expansion item 8. Waits on Omar's cup
   pick for the store (store-launch call 1-08). Then one bikar PR adds the 13 cup-band coasters to
   the Lab's coaster list with a thumbnail each, then a catalog sync here. Don't add a second
   picture path to the catalog script.
4. **FAQ: keep or drop the last candidate** (the use-case ids). Parked backlog, "The FAQ".
   Regenerate the proposal first with `python3 tools/session_reflect.py update-faq`. Never write an
   FAQ answer yourself.
5. **Orbs printed whole, with supports only outside.** Design
   [whole-orb-outside-supports-design.md](../../docs/design/orb/whole-orb-outside-supports-design.md)
   (#950); its §8 holds five questions for Omar (how far PLA bridges, whether the top half sags,
   the bed-contact floor, strut width, woven orbs). Not on any backlog yet. Its first step, a
   slice with no print then one top-cap test piece, would be a plate, so it goes to
   plates-and-feedback once Omar answers. Survey script: `uv run tools/orb_support_survey.py --self-test`.
   The questions that decide what gets printed are entry G in [plates-and-feedback's list of plate decisions](plates-and-feedback.md#plate-decisions-waiting-on-omar-from-every-session); the design side stays here.
6. **Cable spiral** (Omar, 2026-11-11: an open-topped disc to wrap a cable round, thin and
   stackable). Model `src/CableSpiral/cable-spiral.scad` and design
   [cable-spiral-design.md](../../docs/design/pieces/cable-spiral-design.md), merged in
   3d-models #1023. The research is #1020, #1021 and the checker's
   #1022, all merged. The design doc passed the readability review
   13 of 13 on round 11. Waits on Omar: his cables measured with calipers (the model is set to
   4 mm), then the design fork in open question 1 (walls that cannot bend in the S-bend and on the
   first and last half turn of each spiral arm) after test strips K and P print. The test-piece plate goes to
   plates-and-feedback (a line in its backlog says what to lay out); never sent from here.
7. **Fidget toys from our patterns.** Design
   [fidget-toys-from-patterns.md](../../docs/design/pieces/fidget-toys-from-patterns.md) (#948);
   its §9 holds five questions (how the toys-1 star came out, size, sliding or turning, which
   pattern, mixing). Not on any backlog yet. The toys-1 and fidget-star-1 prints are recorded in
   the coaster-pipeline lists; fidget-star-1 is kept (#987). bikar would need ring outlines and a
   ring-toy declaration before any build. The questions that decide what gets printed are entry F
   in [plates-and-feedback's list of plate decisions](plates-and-feedback.md#plate-decisions-waiting-on-omar-from-every-session); the design side stays here.

### Waiting on another session or a date

8. **Code map trial (graphify on bikar, D-129).** Parked backlog, "Code graph trial". Runs to
   2026-11-20. The side-by-side test came back 2026-11-10 and does not pass (#993). Still owed on
   2026-11-20: rerun the FAQ tool over bikar sessions and judge it against the design's PASS and
   FAIL lines ([code-graph.md](../../docs/design/process/code-graph.md) §6). Omar said on
   2026-11-11 to let it run to that planned end (approvals log, #1009), so no early stop.
9. **A post about the code map**, written with the social session (claude-techniques, in
   social-presence-hub). Numbers and design only; don't copy employer content from that repo.
10. **`nmEjCTzMbDg` (CS-9): R fixed 2026-11-11**, catalog-expansion item 1. youtube had already
   made the fix (d72fc2a, 2026-09-29); bikar's copy was stale and was re-imported in bikar PR
   #371, merged 2026-11-11. The 3d-models half is 3d-models #1014 (branch
   `cs9-nmej-root-fix`): the re-vendored `src/Coasters/nmEjCTzMbDg-coaster.bkr` and its
   `-standard.stl` (rendered with the bikar branch's CLI, mesh check passed, 162,492 triangles),
   ledger row 145 (`FAIL 34/3 | PASS 1.0/1.0`) and its note, backlog item 1, and the correction
   section at the end of `docs/research/ledger-oracle-runs-2026-11-10.md`. Left, in order:
   1. **bikar #371 merged; 3d-models #1014 merges next.** The bikar
      branch was pushed on 2026-11-11 with `/usr/local/bin` on PATH, so the full pre-push run
      verified all 50 steps, the Docker ones included. #371's text corrects the commit message:
      the old O2 cell's 0.2589 was precision, not edge-SSIM. A later bikar push from a fresh
      shell needs the same PATH or the Docker steps go unverified:
      `env PATH="$HOME/.nvm/versions/node/v22.22.3/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin" THREED_MODELS_DIR=<a 3d-models worktree at master> git -C ~/Workspace/git/bikar-else push`.
   2. Done in #1024: the catalog picture redrawn from bikar main, and the print review
      (print-worthy; the spokes' tips fill in round a solid centre about 12 mm across, which
      changes only the look). A plate for it is the plates session's and Omar's.
   3. To redo any comparison: O1 is `make -C ~/Workspace/git/youtube naqsh-coords
      ID=nmEjCTzMbDg NAQSH=<bkr> OUT=<scratch>/o1 BIKAR_DIR=<bikar worktree>`, O2 is
      `make -C ~/Workspace/git/youtube naqsh-score ID=nmEjCTzMbDg NAQSH=<bkr>`. In a fresh bikar
      worktree, build every package (`npm ci`, then root `npm run build`), not only core and the
      CLI: without `bikar-knobs` and `qiyas-schema` the Lab thumbnail script never finishes
      (now in the `bikar-build-and-test-traps` memory note).

### Can be done without anyone

11. **Gallery freshness.** `make validate-gallery` said on 2026-11-10: 2 unpublished changes, both
    print records on the prints page (ball-1, dragon-egg-1, fidget-star-1), inside the 7-day
    window. Past 7 days it warns; then ask Omar in chat for a deploy, and follow the last deploy
    line in the [consolidation done list](../../docs/tasks/consolidation/done.md) (restore the
    build folder from gh-pages, `make coasters`, `make deploy`, check the live site).
12. **Shrinking the complexity list**, parked backlog, one function a PR; 52 over 10 on 2026-11-11 by the commit hook (the backlog line's "68 left" is older). The `self_test`
    functions are skipped on purpose. Read `.claude/gates/complexity-baseline.json` before picking.
    Low value for customers; do it only between higher items.
13. **16 youtube reconstructions not yet imported here** (the SessionStart line lists them).
    Catalog-expansion has been parked since 2026-10-06 by Omar's call; import only what he asks for,
    which today means the round 3 pick.
14. **Plate-packing skill**, print-infrastructure item 1. Waits until a second plate needs packing.
15. **One application for designing and printing** (Omar, 2026-11-11). The approved plan moves the
    Print Hub's pages into bikar beside the editor and labs, with every answer given in the app.
    Step 0a (two broken links) is done in 3d-models #1017 and hub #37, both merged. Step 0b, the
    design doc, scored 13 of 13 for readability: `docs/design/process/users-and-surfaces-design.md`,
    D-130, use case UC35, merged in 3d-models #1019. Step 1 (slice 1: one page list, one top bar,
    one set of colors, Coaster Lab and print history in the Studio, the Lab's own `studio.html`
    index removed) shipped 2026-11-12 in bikar #372, checked in a browser at 1280 and 390 px. Its
    paired 3d-models change (`LAB_PAGES`, the site graph, the gallery link, the hub entry, the map
    pointers) shipped in the PR that carries this line. The gallery deploy of 2026-11-12
    (gh-pages 9788141d) put the bar live and removed `studio.html`. Next is slice 2, "Waiting on
    you" on the bar. Slices 2 to 5 change pages the plates-and-feedback session uses daily; the
    heads-up is in its plan file (section 6, #1029). On 2026-11-12 Omar said to start slices 2 to 5
    without waiting for that reply (`docs/raid.md` D4). Slice 2 ships as 2A first: new pages
    beside the old ones. 2A's first bikar PR (#374, branch `one-app-judge`, open: its merge is
    Omar's) is the always-on app:
    `make app-serve` on 127.0.0.1:7136, forwarding `/api/print/<x>` to the Print Hub as `/api/<x>`
    so the hub needs no change, refusing callers not on this Mac, and a launch agent Omar loads
    (`docs/raid.md` T1). Checked by serving the real build against a stand-in hub. 2A's second
    PR (#375, merged 2026-11-12) is the Judge and Waiting pages, plus a top bar fix: opening
    one menu closes the other. Both pages read through #374's forward, so until #374 merges
    they show "not reachable" and stay hidden. bikar #376 (merged 2026-11-12) adds page comments
    to the app: `make comments` puts the comment server on 7137 in front of 7136, so the Studio's
    pages take comments before 2B shuts the Print Hub's. Linking the Judge page's bed pins to
    comment threads is left for later. Slice 3 moved five Print Hub pages into the Studio's Print
    menu, read-only and reading through the same forward: bikar #377 (merged 2026-11-12) the
    plates list and one plate page, and bikar #378 the printer page (status and print records
    only, never a command to the printer), the printed plates gallery and the print words page
    (the hub's vocabulary page). Each was checked in a browser at 1280 and 390 px against a
    scratch Print Hub with saving off, and with it stopped. Then 2B, after one real
    judging reaches its PR through the new page: redirects, deletions, callers. Slices 4 and 5
    wait on calls 2, 4 and 7 (D5 to D7).
    The launcher repo (`~/Workspace/git/hubs`) is not to be touched.

### Open pull requests from this session

Omar authorized merging on 2026-11-11. Merged that day: 3d-models #1017 to #1023 (the judging
port, the plan sort, the one-application design, the cable spiral research and the cable spiral
itself), Print Hub #36 and #37 (the hub checkout was fast-forwarded and `make agent-install` run),
and bikar #371. Still to merge: 3d-models #1014, the `nmEjCTzMbDg` coaster re-vendored on the
fixed R (this PR).

## Things to know

- **Store names live in the storefront**: before naming a theme or pattern a shopper will read,
  check the storefront repo's `docs/naming/names.yaml`. The all-green gBV theme is "Emerald green"
  by Omar's 2026-10-11 pick (#999).
- **Branches and worktrees**: don't delete or switch any until the plan PRs merge; then the
  manager runs one cleanup per repo with the `consolidate-branches` skill.
