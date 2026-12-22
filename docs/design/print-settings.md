---
status: draft
date: 2026-12-19
produced-by: "checker (Claude subagent), consolidating research passes A (PR #1097) and B (PR #1098)"
research: "docs/research/print-settings-check.md"
---

# Print settings per plate: a reason for every change, suggestions Omar accepts or rejects

**In short.** Each plate and each house preset gets one small JSON file. It holds only decisions:
why each setting differs from stock Bambu, and each suggestion with Omar's yes or no in his words.
Everything else is worked out when it is read: the full settings, the diff against stock, and which
prints came from which iteration. A new command, `bambu settings <plate> --json`, works out the
diff. A new skill, `tune-settings`, writes the reasons and the suggestions. The Print Hub gets a
Settings tab with three panels: "Changed from stock", "Suggestions" (Accept, Reject), and "Across
iterations and prints". A preset edit becomes a new iteration, as a recipe edit is today.

This is the doc to act on. It is built from two independent research passes,
[A (PR #1097)](https://github.com/omars-lab/3d-models/pull/1097) and
[B (PR #1098)](https://github.com/omars-lab/3d-models/pull/1098), and the checker's re-checks in
[print-settings-check.md](../research/print-settings-check.md). Paths of files this design proposes,
and paths in the hub repo (3d-model-hub, read at 0602215), are written in plain text, because they
do not exist in this repo yet.

**Measured on 2026-12-19; master has moved since.** The counts in sections 1 to 9 were taken that
day unless a line says otherwise. Since then #1100 and #1111 cut the foil-balloon preset to the
maker's own choices, balloon-names-1 printed at iteration 2, and the silk test plates
balloon-temp-1 (230 °C) and balloon-temp-2 (235 °C) printed. Re-measured on 2026-12-21 at the merge
of master into this branch: **14 recipes name a house preset** (ball-1, balloon-names-1,
balloon-temp-1, balloon-temp-2, balloon-y-1, bedface-1, brick-figures-1 to -4, garland-sara-1 and
-2, hats-1, toys-1), and **none holds a live approval** (`plate_approve.py --status` on each). The
foil-balloon preset **sets 15 keys: 12 differ from X2D 0.16 stock, 3 replace Studio's built-in
default, and none restates stock.** The mockup and the examples still show the preset as it stood on
2026-12-19; they illustrate the shape of the view, not today's values.

## 1. What the design must fix

Each item was found by both passes unless marked, and re-checked
([check §1](../research/print-settings-check.md#1-the-load-bearing-claims)).

1. **A preset edit is invisible to approvals.** The recipe hash reads only the recipe YAML. Editing
   `tools/bambu/presets/supports-bed-only-0.20.json` left hats-1 at the same hash and the same
   iteration (re-run). The send's freshness check compares the same hash, so an old slice passes.
   Nine recipes named a house preset on 2026-12-19; 14 do on 2026-12-21.
2. **We cannot read our own diff back from our 3MF.** Studio's `different_settings_to_system` in our
   CLI slices is `['enable_prime_tower', '', '']`. The diff must come from the preset chain.
3. **Our largest preset had six dead lines.** On 2026-12-19 the foil-balloon preset set 24 keys: 14
   differed from X2D 0.16 stock, 4 replaced Studio's built-in default, and 6 equalled stock and did
   nothing. #1100 and #1111 removed them by hand; it sets 15 keys now (12 + 3 + 0). Nothing stops
   the next dead line, which is what this item is about.
4. **A misspelled key we write passes** (A only). The slice check prints a key missing from the
   slice as a note and passes. That is right for Bambu's renamed keys, wrong for ours.
5. **Prints are matched to iterations by order** (B only). The hub pairs "sent" rows with Approvals
   rows by index. A missing or out-of-order row shifts every pairing after it.
6. **"The maker's settings" is not a value list** (checker). Studio's flag list in the maker's
   project flags keys that equal stock. The maker's 220 °C is stock Generic PLA Silk on a P2S. The
   30° threshold and 3 bottom layers are P2S stock too, yet on the X2D they were live changes
   (X2D 0.16 stock is 25° and 4 layers) that nobody chose, until #1100 dropped both lines. "What the maker changed" must be a
   value comparison.
7. **No reason is written for any changed key.** None of the balloon preset's keys (24 then, 15 now) has one, outside the
   recipe's header comment.

## 2. The data: what is stored, what is worked out

The rule is "store decisions, work out the rest".

| Thing | Stored or worked out | Where |
|---|---|---|
| A preset's overrides; a piece's object_settings; the filament | Stored (exists) | `tools/bambu/presets/`, the recipe |
| Why a house preset key differs from stock | **Stored, new** | tools/bambu/presets/NAME.reasons.json |
| Why a plate-level choice differs (piece setting, blocker, filament, plate type) | **Stored, new** | docs/design/plates/PLATE.settings.json |
| What the plate is for (`intent`) | **Stored, new**, asked once | the plate file |
| Each suggestion and Omar's yes or no, in his words | **Stored, new** | the plate file only; a suggestion that changes a shared preset is filed on the plate that prompted it |
| The iteration and Studio version a send used | **Stored, new** (they happened) | the print log's `sent` row, copied from the slice's warnings sidecar |
| Stock value, diff, state of each key | Worked out | `bambu settings` |
| Which prints came from which iteration | Worked out | the `sent` rows (by iteration, no longer by order) |
| Labels and categories ("Outer wall speed", "Speed") | Generated, marked generated | a key catalog harvested from Studio's `PrintConfig.cpp` at the installed tag |

**Why reasons sit beside the preset.** Six plates name `tools/bambu/presets/supports-bed-only-0.20.json`.
A reason written once per plate would be six copies that drift. Nothing in this repo globs the
presets folder for `*.json` today (grep, 2026-12-19). The preset loader and any future preset lint
must skip `*.reasons.json`.

**Why one file per plate, not one per iteration.** A suggestion is made on iteration 1 and applied
in iteration 2. One file keeps that link. Reasons are written once with `since_iteration`, not
copied into each iteration (A's shape; B nested them per iteration).

### 2.1 The diff states

`bambu settings` puts each key a plate sets in one of three states. Stock is read in three layers:
Studio's built-in default, then the system preset chain, then our preset or piece setting.

| State | Meaning | Example (foil-balloon preset) |
|---|---|---|
| differs | ours is not the stock chain's value | `wall_loops`: stock 2, ours 3 |
| replaces built-in | the stock chain does not set it; stock is Studio's built-in default | `precise_outer_wall`: not in the X2D chain, ours 1 |
| restates stock | same value as stock: a dead line | `layer_height` 0.16 (in the balloon preset until #1100) |

A single value over a per-variant key means every variant gets it. The balloon slice wrote
`outer_wall_speed = 40,40`, so the diff reads "200/50 → 40" as one change.

### 2.2 Stock moves when Studio is upgraded

Stock comes from the installed Studio (02.09.02.65 today). After an upgrade, the same recipe and
preset can slice differently with no new iteration. The design covers this in two ways:

- The send copies `studio_version` from the slice's warnings sidecar onto its `sent` row. The view
  marks a print "stock moved since" when the version differs from today's.
- An old print's stock can be rebuilt from the BambuStudio repository at that tag (the profiles
  are in git there). This needs the network; a cache per version is the fallback.

Whether to also save a snapshot of the resolved settings at each send is open call 1.

### 2.3 The view `bambu settings` prints

Its shape is [settings-view.schema.json](print-settings/settings-view.schema.json) (adapted from
A's view schema). For each iteration it gives the commit it read, the profile, one row per
setting that is not plain stock (address, label, Studio category, state, ours, stock, which layer
set ours, why, changed from the iteration before), and the runs. It also gives each suggestion with
its worked-out "from" value, and the lints. It is never committed.

**Which commit an iteration is read at.** A sent or approved iteration is read at the commit in its
Approvals row's Covers cell ("iteration 2 @ 1d2e1ff5c0" names a master commit): the state Omar
approved. An iteration with no approval is read at the first master commit whose recipe hashes to
it. Until build step 1 lands, a preset can change after that commit without a new hash, which is
one more reason the approval commit wins.

## 3. The JSON Schema

One schema covers both files:
[print-settings.schema.json](print-settings/print-settings.schema.json) (draft 2020-12,
`naqsh.print_settings.v1`). Shape:

```json
{
  "schema": "naqsh.print_settings.v1",
  "subject": { "plate": "balloon-names-1" },
  "intent": { "use": "gift", "look": ["glossy-face", "smooth-curves"], "words": "…" },
  "reasons": { "send:filament": { "why": "…", "source": { "kind": "maker", "ref": "…" }, "since_iteration": 1 } },
  "suggestions": [
    { "id": "S1", "against_iteration": 1, "address": "filament:1:nozzle_temperature", "to": "235",
      "why": "…", "trade": "…", "source": { "kind": "vendor", "ref": "https://…", "read": "fetched" },
      "confidence": "attributed", "status": "open" }
  ]
}
```

What the schema enforces:

- `subject` is one plate or one house preset, never both.
- An address is `process:KEY`, `machine:KEY`, `filament:SLOT:KEY`, `object:LABEL:KEY`,
  `blocker:LABEL`, or `send:filament|plate_type|color`. A filament house preset (such as
  `tools/bambu/presets/silk-235-x2d-0.4.json`) has no slot, so its reasons file writes
  `filament:KEY`; a plate file may not use that form. The key keeps Studio's spelling.
- A value is a string or a list of strings, as Studio stores it. No suggestion stores a "from"
  value; it is worked out from `against_iteration`.
- Every reason and suggestion names a source: omar, maker, vendor, rule, research, print or cal,
  with an optional `read` mark (fetched, local, snippet).
- An accepted or rejected suggestion carries `decided` with Omar's words; an open one does not.
  `applied_in_iteration` only on an accepted or superseded one; `superseded_by` on a superseded
  one. Superseding changes only the old row's status and adds `superseded_by`; its words and
  `applied_in_iteration` stay.
- No extra properties anywhere, so a resolved value cannot creep in.

What the schema cannot check, and the checker does (section 6): the key is a real Studio option,
the reasoned key really differs from stock, every differing key has a reason, an accepted
suggestion's value reached its iteration, suggestion ids are unique in the file, and each
`superseded_by` names a suggestion in the same file.

**Examples** (in [print-settings/examples/](print-settings/examples/)):
[balloon-names-1.settings.json](print-settings/examples/balloon-names-1.settings.json) (passes),
[foil-balloon-standing-0.16.reasons.json](print-settings/examples/foil-balloon-standing-0.16.reasons.json)
(passes the schema; it is partial, 3 of 15 live keys, so it would fail the reasons check in
section 6), and
[fail-accepted-without-words.settings.json](print-settings/examples/fail-accepted-without-words.settings.json)
(fails). The suggestions in the examples are proposals, not Omar's answers. A preset file may hold
reasons only; the schema refuses `suggestions` or `intent` on it. The command and its
output are in section 6.

## 4. The skill: `tune-settings`

**New, or part of print-model?** On 2026-09-16 Omar put settings reasoning inside print-model
(filament, orientation, settings, plan), and its description already answers "what
settings/orientation for X?". So the triggers overlap. The split this design proposes: print-model
keeps "what settings for this *new* model"; `tune-settings` takes a plate recipe that exists.
print-model plans a *new* model up to the slice. Its supports,
infill and brim step is advice for that first plan, and it never edits a recipe that exists. Settings
work on an existing plate (bedface, hats, balloon) has no front door today. Both passes chose a new
skill; so does this design. print-model is left unchanged now. Pointing its settings step at
`tune-settings` changes an existing skill's behaviour, so it waits for an A/B test (build step 7).

The precedent docs ([dsl-extension](process/dsl-extension-skill-evaluation.md),
[issue-register](process/issue-register-evaluation.md)) each found the proposed mechanism mostly
built already and chose a detector over a new skill. The enforced
part here is a gate and a command (sections 6 and build order). The skill is the judgment part:
suggestions, which Omar asked for.

**Name.** `tune-settings` (B). It follows the repo's verb-noun names (send-plate, grade-plate,
judge-page). A's `plate-settings` reads as a noun.

**Description (frontmatter).** "See, explain and suggest the slicer settings of one plate that
exists: what differs from stock Bambu and why, suggestions with a source each, Omar's yes or no on
each, and how settings changed across iterations and prints. Use for 'what settings does PLATE
use', 'why is SETTING set', 'suggest settings for PLATE', 'tune the settings', 'compare
iterations', after a print's verdicts, and for a plate whose page says 'the maker's settings'. Not
for planning a new model (print-model), sending (send-plate) or judging a print (review-print)."

**Steps.**

1. Read the plate: recipe, page, and the settings file. If `intent` is missing, ask Omar once
   what the plate is for. That is the one question asked in chat.
2. Run `bambu settings PLATE --json`. Read the lints first: dead lines, unreasoned keys, keys
   Studio does not know, single values over per-variant keys.
3. Fix what needs no judgment. Write a reason for a key whose source is plain (the maker's
   project, a research file, an earlier plate). Never invent one; with no source, leave the lint
   open. Remove a dead line as a plain preset edit, not a suggestion: it changes nothing printed.
   After build step 1 it still makes a new iteration for every plate naming that preset, so batch
   dead-line removals with a real change.
4. Read the features that drive settings: filament type, tallest piece against its footprint,
   overhang share, thinnest wall, large flat bottom, curved display top. print-model's mesh reading
   supplies these; this skill does not measure meshes.
5. Match the features against the rules file beside SKILL.md (rules.yaml, read at run time).
   For a plate from a maker's project, compare the maker's resolved values with ours **by value**,
   never by Studio's flag list, and name the maker's printer and filament (K10).
6. Read the past: this plate's earlier iterations and print verdicts, and rejected suggestions on
   any plate with the same address and rule. Do not repeat a rejected suggestion for the same
   reason.
7. Write each suggestion as `open`, with why, trade, source and confidence. Validate. Open a PR.
   The hub shows them.
8. When Omar accepts on the hub, apply the edit, run `plate_approve.py PLATE --iterate`, re-slice,
   and set `applied_in_iteration`. A production plate's recipe is frozen (D-095): derive a new
   experiment plate from it (grade-plate), file the accepted suggestion there with his words, and
   apply it there. The production plate's row stays accepted with no `applied_in_iteration`.
   None of the 14 plates naming a house preset is production today (13 experiment, 1 repeatable). An accepted suggestion is never a yes to send (D-093). When he
   rejects, nothing changes; his words stay.

**Rules for a suggestion.** One setting per suggestion. A wants-cal rule is offered as a test
piece beside stock, never as a plate setting (Omar, 2026-10-12: test on pieces, several settings
per bed). Two sources that disagree (silk at 230 stock or 235 guide) are both named, and the card
offers "test both on one plate". Never suggest a setting that only saves time on a display piece
(quality over efficiency). Say nothing when no rule fires.

**Scripts, when to use each (proposed).**

| Script | What it does | When | Command |
|---|---|---|---|
| bambu settings (a verb in the bambu CLI, since flattening is TypeScript) | Prints the diff view for every iteration, with lints | every run; the hub | `bambu settings balloon-names-1 --json` |
| settings_file.py | The only writer of the settings files: create, add a suggestion, record a decision | steps 3, 7, 8; the hub's decide call | `python3 .claude/skills/tune-settings/scripts/settings_file.py decide balloon-names-1 S1 accept --words "…"` |
| settings_check.py | Schema plus the checks in section 6; staged files in a hook, the whole tree in `make validate` | hook and `make validate` | `python3 .claude/skills/tune-settings/scripts/settings_check.py` |

**The rules file, seed rules.** Each rule has an id, when it fires, the address and value, why,
the source URL with its read mark, the transfer sentence (K10), and a confidence.

| Rule id | Fires when | Suggests | Source | Confidence |
|---|---|---|---|---|
| silk.outer-wall-speed | silk filament | outer wall 40–60 mm/s, try 50 | Bambu wiki, silk (fetched, re-read) | attributed (X1 manual) |
| silk.outer-wall-constant | silk | `no_slow_down_for_cooling_on_outwalls` 1, `cooling_slowdown_logic` consistent_surface | same | attributed |
| silk.nozzle-235 | silk | 235 °C (X2D stock silk is 230) | same | attributed |
| silk.layer-016 | silk, curved faces | 0.16 mm layers | same | attributed |
| silk.top-pattern | silk, a visible top | concentric or Archimedean chords | same | attributed |
| curve.variable-layer | curved display top | variable layer height | [smooth-curved-prints-consolidated](../research/smooth-curved-prints-consolidated.md) | grounded |
| support.z-gap-same-filament | supports in the body filament | top Z distance about 0.2, not 0 | Bambu wiki, Support (A fetched) | grounded |
| brim.tall-small-base | tall piece, small footprint | a brim | Bambu wiki, Auto brim (A); Prusa, Skirt and brim (B) | attributed |
| walls.thin-arachne | walls near one line width, text | Arachne walls | Prusa KB (A), OrcaSlicer wiki (B) | attributed |
| seam.by-shape | sharp corners, round, one display side | aligned or nearest, random or scarf, rear | Prusa KB (A), OrcaSlicer wiki (B) | attributed |
| infill.defer | any | leave infill to the profile without a stated cause | [print-model best practices](../../.claude/skills/print-model/best-practices.md) | grounded |
| tall.slow-down | tall thin piece | slow with height | forum threads (snippet only) | wants-cal |

Rules we proved on our own printer are `source.kind: print` and outrank web rules.

## 5. Hub components (3d-model-hub)

A new **Settings** tab on the plate page, beside Prints, Approvals, Questions, Timeline, Print log
and Recipe. The mockup is B's, with the two silk cards corrected:

![Settings tab at 1280 px](print-settings/mockup-1280.png)

The phone render is [mockup-390.png](print-settings/mockup-390.png) (390 px, taken with device
emulation, not cropped): the diff table becomes one card a setting, and the suggestion cards
stack. Source: [mockup.html](print-settings/mockup.html). Its S4 card (rejected) and its
iteration 2 column are made up to show those states, and say so on the page.

1. **Changed from stock.** Tabs for Process, Filament, Per piece and Machine. Rows grouped by
   Studio's own category (Speed, Support, Strength, Quality). Each row: label and key, stock value
   struck through, this plate's value, the why with its source. A dead line shows grey with "Same as
   stock: remove". A row with no reason shows "No reason yet". The header counts changed, dead and
   unreasoned lines (a Terraform-style tally). Unchanged settings fold into one "show all" line.
   The look copies Studio's own unsaved-changes dialog, which Omar knows.
2. **Suggestions.** One card a suggestion: old → new, why, trade, source chip, a words box, Accept
   and Reject. A banner says what Accept does: the plate becomes a new iteration and needs a new
   yes before it is sent. Reject needs words. A card with two disagreeing sources offers "Test both
   on one plate". Decided cards fold, with Omar's words.
3. **Across iterations and prints.** Settings that differ from stock in any iteration are rows;
   iterations are columns; a changed cell is shaded. Below: approval, the print (date, minutes,
   grams), and verdicts from the print record. This is how "did the change help" is read.

**Reuse, do not duplicate.** The page already has "What sets it apart" (pieces of one kind against
the piece labelled -STOCK). Its "stock" means our stock piece. On the Settings tab, the column says
"Bambu stock", and labels come from one place: the generated key catalog replaces the hand-written
label map in the hub's plate.ts.

**Server.**

- GET /api/plates/PLATE/settings runs `bambu settings PLATE --json` in the read-only worktree,
  through the hub's existing adapter (server/src/bambu/adapter.ts uses execFile). The hub runs as a
  launch agent on the same Mac as Bambu Studio, so it needs no copy of the profiles. If Studio is
  missing, the call fails loud and names it.
- POST /api/plates/PLATE/suggestions/ID with a decision and words writes through the hub's one
  write path (server/src/prwriter.ts): it runs `settings_file.py decide` in the writable worktree
  and opens or extends a PR. The hub never edits a recipe or a preset; a session applies an accepted
  suggestion (skill step 8).
- The prints-to-iteration pairing reads the iteration from the `sent` row when present, and falls
  back to order only for older rows.

**Plates index.** One chip per plate: "3 open suggestions" or "2 dead lines".

## 6. How to check it

**Validator:** the schema check. Every settings and reasons file passes
`print-settings.schema.json` under a draft 2020-12 validator. Command, run from the repo root on
2026-12-19 (jsonschema 4.26):

```sh
jsonschema -V Draft202012Validator -i docs/design/print-settings/examples/balloon-names-1.settings.json docs/design/print-settings/print-settings.schema.json
```

PASS: `balloon-names-1.settings.json` and `foil-balloon-standing-0.16.reasons.json` exit 0 with no
output.

FAIL: `fail-accepted-without-words.settings.json` exits 1 with two errors: `'filament:nozzle_temperature' should not be valid under {'pattern': '^filament:[a-z]'}`
(no filament slot in a plate file; re-run 2026-12-21) and `'decided' is a required property` (accepted with no words).

The jsonschema command line is deprecated; the build uses check-jsonschema, the maintained tool
its warning names, or the library inside settings_check.py.

**Validator:** every key we write reaches the slice. A key in a house preset or an object_settings
line that is missing from the slice's project settings fails the slice. Bambu's own retired keys
(11 on balloon-names-1) stay a note.

PASS: balloon-names-1 slices; every foil-balloon key (24 on 2026-12-19) is in its project settings.

FAIL: the same preset with `wall_loop` (misspelled). Today it lands in the "not options in this
Studio build" note and the slice passes (A ran this; the code path is re-read in the check doc).
Under this check the slice fails and names the key.

**Validator:** every key we write that is not dead has a reason; no reason names a dead key.

PASS: the foil-balloon preset with a reasons file covering its 15 live keys (12 differ, 3 replace
built-ins; 2026-12-21).

FAIL: the foil-balloon preset as it stands: 15 live keys, no reasons file. Also: a reason for
`process:layer_height`, which restates stock 0.16 (the line #1100 removed); both files pass the schema, and only the
worked-out diff sees it.

**Validator:** an accepted suggestion took effect. Its `applied_in_iteration` exists in
`approvals.yaml`, and `bambu settings` shows the suggested value at that iteration.

PASS: S2 accepted, the next iteration (N) recorded, the view shows `filament:1:no_slow_down_for_cooling_on_outwalls` = 1 at iteration N.
A production plate's accepted row has no `applied_in_iteration` (section 4 step 8), and this check
skips it; the derived experiment plate's copy is checked instead.

FAIL: S2 marked accepted with `applied_in_iteration: N`, but iteration N's recipe still names
stock silk, so the view shows 0. The file claims a change the print never had. This is the hard
case; the schema passes it.

**Validator:** suggestion ids are unique in a file, and each `superseded_by` names a suggestion in
the same file. The schema cannot see across rows, so settings_check.py checks both.

PASS: the example plate file: S1, S2, S3, each once, none superseded.

FAIL: two rows with id S2, or S1 superseded with `superseded_by: S9` when the file has no S9.
Both pass the schema.

**Validator:** a preset edit makes a new iteration.

PASS: after the hash change, edit `tools/bambu/presets/foil-balloon-standing-0.16.json`; balloon-names-1's
`plate_approve.py --status --json` shows a new recipe hash, and `--iterate` records the next
iteration (3 on 2026-12-21).

FAIL: today. The checker added a key to `tools/bambu/presets/supports-bed-only-0.20.json`;
hats-1 stayed at recipe 5505f5a317b7, iteration 2, byte for byte.

**Validator:** a scalar over a per-variant key is one change.

PASS: `outer_wall_speed` "40" over stock 200,200,200,50,50,50 shows as one row, 200/50 → 40,
matching the slice's `40,40`.

FAIL: the view shows it as unchanged, or as six rows.

## 7. Build order, by value for effort

| # | Step | Value | Effort | Repo |
|---|---|---|---|---|
| 1 | Fold each named house preset's content into the recipe hash (`iterations.py` and `recipe-hash.ts` together, tested against each other) | Closes a real hole in approvals and the send check | Small; 14 plates re-iterate once, none with a live approval (2026-12-21) | 3d-models |
| 2 | Fail the slice on a missing key we wrote | Catches a silent typo | Very small (one branch in `enforceSliceCarriesPresets`) | 3d-models |
| 3 | `bambu settings PLATE --json` with lints | The diff everything else reads | Medium (reuses `flattenPreset`, `carries`) | 3d-models |
| 4 | Schema, settings_file.py, settings_check.py, hook | Reasons and decisions get a home and a gate | Small | 3d-models |
| 5 | Sent row carries iteration and Studio version (from the slice sidecar) | Exact pairing; stock that moved is visible | Small | 3d-models |
| 6 | Hub Settings tab, GET and POST routes | What Omar sees and clicks | Medium | 3d-model-hub |
| 7 | `tune-settings` skill and rules.yaml; then point print-model's settings step at it after an A/B test | Suggestions | Medium | 3d-models |
| 8 | Key catalog from `PrintConfig.cpp`; drop the hub's hand label map | Plain labels and categories | Small | both |

The new skill and new files need no A/B test (net-new). Step 7's print-model change does.

## 8. Read against itself (K7)

- The numbers agree everywhere: on 2026-12-19, 24 = 14 + 4 + 6 and nine plates; on 2026-12-21,
  15 = 12 + 3 + 0, 15 live keys need reasons, 14 plates, none with a live approval.
- Suggestions live only in plate files, in section 2, the schema and the skill steps.
- The schema stores no value but `to`; the view is the only place values appear (section 2).
- Accepting a suggestion edits the plate and resets the approval in section 4 step 8, the
  suggestion banner in section 5, and the fourth validator. On a production plate the same holds
  for the derived experiment plate; the production plate itself is never edited (D-095).
- The silk example suggests 235 °C from the vendor, not 220 °C from the maker (check §2).

## 9. Omar's calls

1. **Save a snapshot of the settings at each send, or work them out each time?** The brief asked
   for the settings recorded per iteration.

   | Option | Pros | Cons | Commits us to |
   |---|---|---|---|
   | **A. Generated snapshot at the send** (recommended) | A send happened, so its settings are a fact; survives Studio upgrades exactly; the hub reads it fast | One generated JSON per send, written only by the send, never edited | A small file in the plate's media folder per send |
   | B. Work out on read only | Nothing extra stored | An old print's stock needs the network and the old tag; slow | Network reads from the BambuStudio repo |
   | C. Committed file per iteration | Matches the brief's words | Stores worked-out values; a preset edit rewrites many files | Breaks "store decisions" |

2. **Fold preset content into the recipe hash, or keep a second hash?**

   | Option | Pros | Cons | Commits us to |
   |---|---|---|---|
   | **A. Fold it in** (recommended; both passes) | One rule; a preset edit resets every plate naming it, as D-097 wants | 14 plates hash differently once and need one `--iterate` each; none holds a live approval (checked 2026-12-21) | A preset edit is a print change everywhere |
   | B. Second hash beside the recipe, for new iterations only | No re-iterate today | Two values that can disagree | A second check to keep in step |

3. **Silk on balloon-names-1 before it prints?** Settled by print, not by this doc. Option A ran:
   [balloon-temp-1](plates/balloon-temp-1.md) printed the A at 230 °C and
   [balloon-temp-2](plates/balloon-temp-2.md) at 235 °C. Omar called the 230 °C A great ("lets do
   them all that way") and saw "no difference" side by side, so balloon-names-1 printed iteration 2
   at the stock 230 °C. #1100 also dropped the P2S support angle and bottom layers from the preset,
   so the plate takes X2D stock for both. The example file's S1 (235 °C) is a sample of the shape;
   on the real plate it would now be filed as rejected, with those words.

4. **Dead lines: gate failure or warning?** A dead line (equals stock) changes nothing today, but
   hides a change if stock moves.

   | Option | Pros | Cons | Commits us to |
   |---|---|---|---|
   | **A. Fail only in a staged preset** (recommended) | New dead lines stop; old ones are fixed when the file is next touched | Any dead line already in a preset stays until then (none in the balloon preset since #1100) | Hook reads staged files, as all hooks here do |
   | B. Fail everywhere now | Clean at once | Blocks unrelated commits until fixed | One cleanup PR first |
   | C. Warning only | No friction | Dead lines grow | Hub shows them; nothing enforces |

5. **Accept on the hub: apply at once, or record the yes for a session to apply?**

   | Option | Pros | Cons | Commits us to |
   |---|---|---|---|
   | **A. Record the yes; a session applies** (recommended; both passes) | A preset edit can touch other plates; a session checks that and re-slices | Slower: Accept is not instant | The hub stays a writer of decisions only |
   | B. Hub applies the edit | Faster for Omar | The hub edits presets and recipes; more ways to go wrong | The hub owns recipe edits |

## 10. Leftovers (not blocking)

- A's 54 G-code outer-wall lines at 50 mm/s on the balloon slice are not explained.
- Why X2D 0.16 Standard lowers the support threshold to 25° when 0.20 keeps 30° is unknown.
- Sources not reached by either pass: PrusaSlicer's INI docs, Printables profiles, 3DPrinterOS.
- Whether Studio flags the maker's filament keys because of list width (12 values over 3) was not
  tested.
