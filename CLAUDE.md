# 3d-models

Product end of a three-repo system. **bikar** (`~/Workspace/git/bikar`) is the DSL + geometry
engine and producer of record; **qiyas** (`~/Workspace/git/qiyas`) validates renders. This repo
holds OpenSCAD sources, design docs, the gallery and the gh-pages deploy, and consumes bikar.
**Learning from tutorial videos is youtube's** (`~/Workspace/git/youtube`: its loop and queue).

## Mechanics

- **Node**: prefix every `git`/`npm`/`tsx`/`vitest` invocation with
  `export PATH="$HOME/.nvm/versions/node/v22.22.3/bin:$PATH"`; the system Node is too old and fails in ways that look like code bugs.
- **Hooks**: `core.hooksPath = .githooks` (`make setup-hooks` once per clone);
  each sees only staged files, and `make validate` runs all of them over the
  whole tree. `00-branch` refuses a commit on master (`BRANCH_OK=1` overrides).
  `20-use-cases` **blocks** a commit staging a file the map pins (`USE_CASES_OK=1`
  overrides): `validate.py --refresh` re-pins hashes and *reports* moved anchors;
  `--repair` then moves the ones whose anchor is on exactly one line.
- **Build**: `make orbs` (bikar CLI → STL + views), `make cookie-cutters`, `make deploy`
  (gh-pages worktree). `gh-pages` is deliberately diverged — never merge it into `master`.
- **CI**: there is none — no workflows, so `make validate` (alias `make local.ci`,
  the siblings' spelling) is the only run there is and `make deploy` needs no
  runner. A billing block is not a red build (`gh run view <id> --json jobs` →
  `"steps": []` in 2–3 s: nothing measured) and never stops a merge or deploy — [runbook](docs/guides/local-ci-runbook.md).
- **Merging: bias to action.** `make validate` passes before any merge, whoever merges (no CI here,
  and the hooks read staged files only). A low-risk change that does not touch security (secrets,
  the secret scan, access or permissions, a sign-off path) merges once its automated review is
  clean; never sit waiting on it: if an automated review merges it, work on; if none will, merge
  such a change yourself. A sign-off path never self-merges: it needs Omar's `gate.py signoff`.
  That covers hooks and the scripts they run (`.githooks/`, `.husky/`, `.claude/hooks/`), a new
  hook or allowed command in `.claude/settings.json`, workflows, and the secret-scan and env
  files; the full list is "Standing approvals" in `~/Workspace/git-naqshcoffee/CLAUDE.md`. When
  unsure whether a change touches security or a sign-off path, treat it as one and leave it for
  Omar: that includes a change to an existing hook's command, and any script a hook or gate runs,
  wherever it lives (`.claude/gates/`, `tools/`, a skill's `scripts/`). A pull request the review
  session is holding stays with it; "merge such a change yourself" is only for one no review will
  look at. Ask him for a manual review out loud, with the reason, never assumed (Omar, 2026-12-22).
- **Downloaded models** (other people's STLs and `.3mf` projects) never go in git: they live in
  iCloud at `~/Library/Mobile Documents/com~apple~CloudDocs/CloudDesktop/data/3d-models/`
  (`imports/` meshes, `projects/` slicer files, a README row each). Each checkout's gitignored
  `.bambu/imports` is a link to that `imports/` folder, so recipes name `.bambu/imports/<file>`.
- **New D-/Q- ids**: `python3 tools/next_id.py next D`, never last id + 1 from your
  checkout (D-051, D-055 were taken twice); hook `46-decision-ids` blocks a clash.
- **RAID log**: [`docs/raid.md`](docs/raid.md) lists what waits on Omar and the risks and assumptions we
  work under. The session-start notice counts only its decisions and steps, so read its open risks
  and assumptions before work they touch. **Build as if each open assumption resolves in our
  favour**; its risk row holds the mitigation and the fallback. An open legal question is an
  assumption row, never a hold in code (D-132). Selling rights and legal questions are Omar's, with
  a lawyer: don't work them (A2 to A9, R1).
- **Skills** (each `.claude/skills/<name>/SKILL.md` description says when it fires): `ground-design-doc` (audit a doc's sources), `calibrate` (UNGROUNDED-and-empirical → a `CAL-*` bet), `prototype`, `maintain-use-cases`, `import-construction` (a GeoGebra construction → naqsh → coaster), `manage-tasks` (move a finished or open task to the right `docs/tasks/<loop>/` file), `print-coaster-samples` (a minis plate, mating styles as pairs), `maintain-cookbook` (a naqsh recipe with a one-knob picture; `make validate` fails when a keyword has neither a recipe nor a not-yet line), `vault-setup` (audit the docs/ Obsidian vault: properties, Bases views, links, plugins), `request-feedback` (Omar's open calls as a vault page with pictures and tick boxes, read back into the decisions log), `prioritize-design` (which pattern becomes a coaster next: three scores kept apart, the difference measured by `tools/design_difference.py`, answered on a feedback page), `prioritize-prints` (which plate to print next and why: a review page per plate in `docs/design/plates/` with approval, pictures and times printed, and a queue the plates gate computes), `send-plate` (one approved plate to the printer: approval on the page, idle, filament, bed photo, send; one approval per send, D-093), `monitor-print` (watch a running print in the background: state into its print log, a stall check, a watcher agent that looks at a chamber picture every 10 minutes, a small WebP timelapse on the page at the end), `grade-plate` (a plate's maturity — experiment, repeatable, production — from its prints and bed fill; production is one kept run as laid out with no fill bar, D-098, standing-approved and frozen, a change derived as a new experiment, D-095), `manage-approvals` (a yes covers one recipe iteration; an edit is recorded with `--iterate`, which resets the yes, D-097), `consolidate-branches` (every branch and worktree back to main: proven dead by content, tips snapshotted to `refs/snapshots/<date>/`, conflicts worked by hand), `color-themes` (color themes for a loose-piece coaster from real filament, drawn, checked and costed, into a gallery page per construction), `review-theme` (six simulated coffee-drinker personas score each theme from its picture; not customer research), `simulate-buyers` (six made-up buyers react to a coaster's picture at a ladder of prices, in their own words, drawn on a price page with cost by order size and margin, real orders on top later; not customer research, D-104), `launch-store` (the pre-launch checklist: everything the store needs before it opens, each line with who and where it is tracked, call ticks checked against their Decided lines), `draw-side-view` (a labeled cut-through side view — halves, pieces, lips, studs, dovetails, first and last layers — from a short YAML description, as SVG and PNG), `simulate-first-layer` (the bottom face as the slicer plans it — a setting beside stock, or a plate a row a piece — with how far that plan has tracked Omar's verdicts; the plan, not the print), `iterate-first-layer` (rounds of up to three ideas against the bottom slits: an ideation agent proposes, a simulation agent scores, the main session keeps the ledger; ends in a round record and a plate proposal), `teach-simulator` (one printer setup taught from its judged prints: slits marked in the photos, a Fitted reading fit and held out a plate at a time, a profile per setup, a dated prediction before the next plate), `judge-page` (a finished plate ready to judge on the hub: its questions readable, one picture per piece, the page looked at in a browser, then the link to Omar), `make-stencil` (a thin 0.6 mm tracing card for drawing a shape on a sheet of paper: outline from an SVG, sized to fill the sheet, grown for crayons, a plate page), `maintain-vocabulary` (the print vocabulary: skirt, brim, pin, dovetail and the rest, a card a term with a real picture, on the vault and the hub; hook `54-vocabulary` flags a plate knob no term names).

---

## Design-doc rules

Seven adversarial grounding audits of seven design docs here produced ~104
findings. Four failure kinds recur, are preventable by knowing about them, and are
*not* caught by any gate. Definitions, counts and `file:line` anchors:
[`docs/guides/grounding-defect-taxonomy.md`](docs/guides/grounding-defect-taxonomy.md).

### K1 — Do not strip a qualifier (7/7 audits)

Carry the source's hedge into the claim. Also carry **our own survey's** hedge:
a survey that says a risk "may be fatal, or may be resolvable" must not become
a doc that says "ruled out."

> *Failure mode:* `hemisphere-split` §3.2 hardened its own survey's open
> question into a ruling. `c2-assembly` §3 turned "slicers drop imported
> objects **by default, unless the user opts into the multipart workflow**"
> into an unconditional "all drop them."

### K2 — Do not assert exhaustiveness over a space you did not search (7/7)

"No system does X", "every surveyed ecosystem does Y", "all six presets" —
each is a claim about a set. Either enumerate the set in the doc, or write
"none of the N systems surveyed here."

> *Failure mode:* `piece-composition` claimed "every surveyed ecosystem
> conflates" a distinction that BOSL2's `screws.scad` separates — a library
> *inside* the surveyed set. `hemisphere-split` §1.1 said "all six presets"
> when nine ship, and the ninth (Custom) breaks the conclusion.

### K7 — Read the doc against itself before shipping it (4/7)

A contradiction between two sections needs no source to find and no research to
fix. Check: does every worked example satisfy the doc's own formula? Can the
flagship example be built by the machinery the doc ships? Does the status line
agree with the appendix?

> *Failure mode:* `tile-wall` §4 called the engaged clip "unstressed" while
> requiring it to pull bowed tiles flush. `piece-composition` §4.1's headline
> `hole grub radial` is classified out of scope by the same doc's §8.
> `hemisphere-split`'s status line claimed an audit that did not exist while
> Appendix B said "pending."

### K10 — State the transfer conditions when porting a rule (6/7)

A constant, rule or convention established under one process, material or
domain does not automatically carry to another. Write the sentence that says
what must hold: *"this transfers because …"* — and if you cannot write it, the
rule does not transfer.

> *Failure mode:* `tile-wall` ported a rigid-run rule from sun-exposed,
> tightly-interlocked garage floors to indoor decor with open 1.2 mm gaps.
> `print-validation` used Cura's from-vertical `h·tanθ` without saying so;
> PrusaSlicer measures from horizontal and uses `h/tanθ`, and they agree only
> at the 45° default — "a silent porting hazard." `lego-lab` reused a 0.2 mm
> inter-part **moulding relief** as a pattern-registration tolerance.

### Related, and enforced rather than remembered

`.claude/gates/docs_gate.py` runs on staged markdown via
`.githooks/pre-commit.d/30-docs-gate`, and on the whole tree via
`make validate-docs`. Write the marker and the gate checks the rest.

- **K4 → D3.** State a default with the `**Default:**` marker, followed by the
  value and then either a citation link or a `CAL-*` bet id in the same
  paragraph. Nothing else counts. If no source can settle the number, that is
  exactly what `calibrate` is for; a bet id is a legitimate answer and a bare
  number is not.
- **K6 → D2.** State a validator as `**Validator:** …` and follow it, in the same
  section, with a `PASS:` line and a `FAIL:` line. Every K6 instance was found by an
  auditor hand-constructing the counterexample the doc never wrote: `c2-assembly`'s
  ±0.05 fit windows overlap at gap 0.10; `lego-lab`'s grid-fit formula scores a
  hexagonal lattice 1.0 while its own table says it cannot; `tile-wall`'s anchor
  validator "will essentially never fire." The gate cannot check that your `FAIL:`
  is the *hard* case, and one substitution keeps passing it: **an aggregate cannot
  discharge a claim about every part.** `lego-lab` §14 certified every triangle CCW
  and measured one signed volume — one reversed triangle in 3,764 leaves it positive.
- **K9 → D1.** Every relative link must resolve on disk, `#heading` included — a renamed
  heading breaks links like a renamed file (15 of 54 were dead when this was added); universal, no marker.
- **K1 → D4. A withdrawal is corpus-wide, not a local edit.** When an audit kills a
  number, grep every doc before calling it fixed and add the literal to `WITHDRAWN`
  in `docs_gate.py`. `±0.1–0.2 mm printer accuracy` died 2026-07-29, was rebuilt in
  two docs, and stood five more days in `tile-wall` under "the load-bearing facts".
  D4 catches literals only — §2's "10–20× beyond FDM tolerance" escaped it.
- **K9 → the pointer gate.** A backticked path is a claim too, and
  `.claude/gates/doc_pointers.py` (hook `35-doc-pointers`) holds it to this repo,
  to a sibling **at a git ref** — not whatever someone else has checked out — or
  to a reasoned entry in `doc-pointer-baseline.json`, a ratchet that shrinks freely
  and grows only deliberately. An unwritten file belongs in it; stale does not.
- **A knob a coupon prescribes is a claim too.** Every `--param`, `--piece` and
  `--brick-fit` in `.claude/skills/prototype/catalog.md` must name something the
  entry's `.bkr` declares — `catalog_models.py`, hook `36-catalog-models`. Built by
  W-F1's missing model file and LG-F1's `--param rib_mm`. Declaration keywords and
  `BrickFit` fields are **harvested from bikar**, not listed: a listed set omitted
  `clip` and made findings of two correct entries.
- **Ground a claim in a link the hook re-checks against the diff.** A line number is a
  claim; the anchor grounds it. Write `` `3d-models:Makefile:L289 "orbs:"` `` — repo,
  path, line, literal — in *any* markdown here; `validate.py` scans the whole tree, reads
  each at the pinned commit, and when an edit moves the target it names where it went, so
  the reminder *is* the repair. Only `` `repo:path:L137` `` is exempt. Unanchored, **23 of
  44** drifted; scanning only the map let an `L99999` pointer pass three gates at exit 0.
- **A count is a claim too, and a number a tool can print is not typed.**
  `<!--count:NAME-->` pins a number to the tool that prints it (`counts_gate.py`,
  hook `37-counts`). Tag-presence is checked (C3) only in the form that measured
  **9 hits, 9 real**, not the 60-char window's 117 at ~4%: **measure a rule before
  gating on it**, and read across the wrap — two stale numbers were words. **Nor is
  the list beside the number:** the quantity §8 exempted to avoid "owning it twice"
  was wrong at 2 of its 3 sites while all 24 marked ones were right, and 16 of those
  24 sit next to the ids they count — so C4 checks the list, since rewriting the
  digit alone turns a blocking failure into a silent K2. [D-020](docs/working-model/decisions-log.md)

### Research is checked in

`ground-design-doc` requires it: research lives in `docs/research/*.md` under a
provenance header (date, produced-by, which doc it feeds), preserved verbatim, not
only in a transcript. A doc pointing at a research file the repo does not have is
a **K9** — it shipped twice, which is why D1 exists.

---

## The graduation rule

When a defect is found and fixed, **always** write the test or the doc correction
that fails before the fix and passes after — that is the whole obligation in the
normal case. **Only** write a durable narrative record when the fix also produces
a *tenet*, a rule that changes how the next doc gets written; then it goes in this
file, or in the taxonomy, not in a register.

There is deliberately **no issue catalog** and no link checker, both [rejected on
measurement](docs/design/process/issue-register-evaluation.md) (~11% false alarms vs a <1% dead-link rate).

**Self-improvement is part of finishing.** A *recurring* manual step gets fixed in the PR that hit
it, as a defect gets a guard ([migrations](docs/constructions/ledger.md) each fill the last gap).
**Use what we ship before calling it done:** a new keyword gets a real recipe and picture, not a
not-yet line; a tool that can't draw it is the finding (Omar, 2026-10-01, `loose`). **A page Omar
decides from opens on a marked-up picture, gives each option its own, and is looked at in Obsidian
before he hears of it** ([rules](.claude/skills/request-feedback/page-template.md#rules); 2026-10-12).

**Deciding on an experience is a visual decision, never text in a terminal.** A call about how
anything looks or behaves on screen (color, contrast, layout, a phone view) is built as real
options, each rendered in the real app at 1280 and 390 px, and picked on a `request-feedback`
page. Never as an AskUserQuestion. (Omar, 2026-11-29, after the side bar's three look calls were asked in chat: "deciding on
expeirences should be a visuaol decision ... not one driven by text in a termainl".)

**Fewer prints, and a waiting plate goes stale.** A new plate first takes in every open question still
worth its grams, so one small plate closes many (closeout-1). Never assume Omar still has a plate's pieces:
once a later plate moves a question on, or weeks pass, offer reprint or superseded-by-<plate> (2026-11-05).

## Robustness over ease — especially when offering the choice

Ease is visible at the moment of choosing and robustness is not, so the trade is systematically
mis-priced unless written down. When you present options, the cheapest is not the default, "do
nothing" is not neutral, and each must say **what it verifies** — or be named as verifying nothing.

> *Failure mode, 2026-08-03:* both machine-card options made 23 STLs and **neither checked one** ([D-014](docs/working-model/decisions-log.md)).

Corollary: **quality over efficiency.** The product is the coaster in the hand. A way that is
faster to build or print but looks or feels worse is never the default or the pick, and its option
says what it gives up beside what it saves (Omar, 2026-10-06: "we are sacrificing quality" — after
way c was picked as the quickest split print, though its face comes out one color).

Corollary: **the by-design failure is the load-bearing case.** A gate asserting "everything passes"
must be wrong about a deliberate failure or skip it, and skipping stops it testing why it exists.

Corollary: **robust and simple beat cheap and easy, even at more work.** The cheap fix routes
around the defect; the robust one deletes it. Two code paths that disagree — or one name with two
meanings — *are* the defect: remove it rather than hide it, price the cascade, and pay it. A
migration never buys a fork — [D-041](docs/working-model/decisions-log.md), [D-052](docs/working-model/decisions-log.md).

## Precedent

Before proposing a new skill or hook, read
[`docs/design/process/dsl-extension-skill-evaluation.md`](docs/design/process/dsl-extension-skill-evaluation.md)
and [`docs/design/process/issue-register-evaluation.md`](docs/design/process/issue-register-evaluation.md): both
evaluated a proposed skill against measured recurrence and both concluded *no skill, a gate
instead*. Anthropic's own guidance on this file applies to this file — bloat makes it ignored, so
keep it under 200 lines and prefer deleting a rule or converting it to a hook over adding prose.
