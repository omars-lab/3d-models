---
status: draft
produced-by: research pass A (Claude subagent), 2026-12-19
research: docs/research/print-settings-a.md
---

# Print settings per plate iteration: a skill, a JSON record and hub views (design A)

**In short.** Omar wants help picking print settings for each plate, a JSON record of each plate
iteration's settings (what differs from stock, why, and what happened), and Print Hub views for
both. This design keeps the setting *values* where they already live (the recipe and the house
preset files) and works out the diff against stock on read. The new JSON file stores only
decisions: the reason for each change, and each suggestion with Omar's yes or no. A new skill,
`plate-settings`, writes that file and makes suggestions from a rules file with a source per rule.
The hub gets a Settings tab: a diff against stock, the suggestions with Accept and Reject, and a
table across iterations linked to the prints. The research behind it is
[print-settings-a](../research/print-settings-a.md).

**One change from the brief.** The brief asked for a JSON file per plate iteration that records
the settings. This design does not commit the settings values per iteration. The committed JSON
holds the reasons and the suggestions; the per-iteration settings, the diff and the print links are
a JSON view printed on demand, with its own schema, and never committed. The reason is the repo's
rule "store decisions, work out the rest": the values already live in the recipe and the presets.
If Omar wants a committed file per iteration anyway, the view can be written as a generated file
(marked generated, written only by its tool). That is his call (open question 7).

Paths for files this design proposes, and paths in the hub repo, are written in plain text, not as
code: the proposed files do not exist yet, and the hub is another repo (read at commit 0602215).

## 1. What exists today, and the gaps

| Need | What exists | Gap |
|---|---|---|
| Setting values | The recipe names a process preset; house presets in [tools/bambu/presets](../../tools/bambu/presets/) set overrides and `inherits` a Bambu system preset. [`preset-chain.ts`](../../tools/bambu/src/preset-chain.ts) flattens the chain. Per-piece settings are `object_settings:` in the recipe. | None for values. |
| The slice holds the values | `enforceSliceCarriesPresets` in [`slice.ts`](../../tools/bambu/src/commands/slice.ts) fails a slice whose project settings differ from the flattened presets. | A key the slice does not have at all is printed as a note and passes. A misspelled house key would pass ([research §1.5](../research/print-settings-a.md#15-measurement-what-studio-writes-for-a-house-preset)). |
| Diff against stock | Nothing. Studio's own `different_settings_to_system` was `enable_prime_tower` only on a house-preset slice. | Must be worked out from the chain. |
| Why a setting differs | Comments in the recipe YAML and in the plate page prose. | Not per key, not machine-readable, nothing in a preset (JSON has no comments). |
| Iterations | [approvals.yaml](../../.claude/skills/manage-approvals/approvals.yaml) holds a recipe hash per iteration (D-097). | The hash covers the recipe YAML only. Editing a house preset changes the print with no new iteration and no approval reset (research §1.6). Nine recipes name a house preset. |
| What happened | Plate page `runs:`, print log, Approvals table, print records in `docs/prints/`. | Not joined to settings. |
| Suggestions | [print-model](../../.claude/skills/print-model/SKILL.md) advises a *new* model's plan (nozzle, orientation, supports) from its rubric. | No per-key suggestion on an existing plate, no record of yes or no. |

[print-metadata-and-reprint-design.md](printing/print-metadata-and-reprint-design.md) already
proposes an `iteration:` block in each print record (PMR-2) and the `it-<sha12>` id per piece. This
design does not add a third identity. It uses the plate iteration number from approvals.yaml for
the plate, and it links to print records by run key.

## 2. The data: what is stored, what is worked out

**Store decisions, work out the rest.** A value can be worked out from the recipe and the preset
chain at a commit, so the new file never stores a value, except the one value a person decided on
in a suggestion (`to`).

| Item | Stored or worked out | Where |
|---|---|---|
| A preset's overrides | Stored (exists) | tools/bambu/presets/<name>.json |
| A piece's settings, support blocker | Stored (exists) | the recipe's items |
| Filament, plate type, color | Stored (exists) | the recipe's `profile.filament`; the send |
| The stock value of each key | Worked out | the Bambu system preset chain in the local Studio install |
| Which keys differ, and how (differs, restates stock, Studio default) | Worked out | the view |
| Why a preset key differs | **Stored (new)** | tools/bambu/presets/<name>.reasons.json |
| Why a plate-level choice differs | **Stored (new)** | docs/design/plates/<plate>.settings.json |
| Each suggestion, and Omar's yes or no with his words | **Stored (new)** | the same plate file |
| The value a suggestion would replace | Worked out | from `against_iteration` |
| What happened when it printed | Worked out (linked) | plate page Approvals and print log, print records |

Reasons for a house preset live beside the preset, because several plates share one preset (for
example `supports-bed-only-0.20.json` is named by ball-1, brick-figures-1 to -4 and hats-1; research §1.6).
Writing the reason once per plate would make copies that drift.

### 2.1 The setting address

One string names where a setting lives: `process:<key>`, `filament:<key>`,
`piece:<item label>:<key>`, `blocker:<item label>`, `send:filament`, `send:plate_type`,
`send:color`. The Studio key is kept as Studio spells it, so a key can be checked against the slice.

### 2.2 The stored file (JSON Schema, draft 2020-12)

The full schema is [settings-reasons.schema.json](print-settings-a/settings-reasons.schema.json).
Its shape:

```json
{
  "schema": "naqsh.print-settings.reasons.v1",
  "subject": { "plate": "balloon-names-1" },
  "reasons": {
    "send:filament": {
      "why": "Silk PLA for the foil-balloon look.",
      "source": { "kind": "maker", "ref": "the recipe header ..." },
      "since_iteration": 1
    }
  },
  "suggestions": [
    {
      "id": "S1",
      "against_iteration": 1,
      "address": "filament:no_slow_down_for_cooling_on_outwalls",
      "to": ["1"],
      "why": "Keep the outer wall at one speed so the silk shine is even.",
      "source": { "kind": "rule", "ref": "silk.outer-wall-constant" },
      "confidence": "grounded",
      "status": "open"
    }
  ]
}
```

Rules the schema enforces:

- `subject` is a plate or a house preset, never both.
- `source.kind` is one of omar, maker, rule, print, cal, research.
- A suggestion that is not open must carry `decided` (date, Omar's words, where he said it). An
  open one must not.
- `applied_in_iteration` only on an accepted suggestion; `superseded_by` on a superseded one.
- No extra properties, so a stored value cannot creep in.

Two worked examples, both valid against the schema:
[the plate file](print-settings-a/example.balloon-names-1.settings.json) and
[the foil-balloon preset's reasons](print-settings-a/example.foil-balloon-standing-0.16.reasons.json).
Their reasons come from the balloon-names-1 recipe header. Both suggestions are open; no real answer
exists.

### 2.3 The worked-out view

A proposed `bambu settings <plate> --json` prints a view for every iteration. Its schema is
[settings-view.schema.json](print-settings-a/settings-view.schema.json). For a run, it reads the
commit on that run's Approvals row (the commit Omar approved). For an iteration not yet sent, it
reads the first master commit whose recipe hashes to it. Until option A in §2.4 lands, a preset can
change after that first commit, so the approved commit is the one that counts. At that commit it
flattens the presets, reads the reasons files, and compares each key with the stock chain. It lists
the runs from the plate page.

**Stock moves when Studio is upgraded.** The stock values come from the Bambu Studio install. After
an upgrade, an old iteration's diff is worked out against the new stock, which may not be what
printed. The Studio version at each send is a fact that happened, so it is saved with the send:
the sliced plate already names it (`version` in its project settings, 02.08.02.61 on our
template), and the send's log row or print record should carry it. The view then marks a row
"stock moved since this print" when the version differs. Keeping the old Studio profiles to rebuild
the old stock exactly is out of scope (open question 8). Each row has one of three states:

| State | Meaning | Example (foil-balloon preset) |
|---|---|---|
| differs | ours is not the stock chain's value | `wall_loops`: stock 2, ours 3 |
| builtin-default | the stock chain does not set the key; stock is Studio's C++ default | `brim_type` |
| restates-stock | same value as stock: a dead override | `seam_position` aligned |

The view also lists lints that need no source: a dead override, a key with no reason, a key the
Studio build does not have, and a per-variant key written as one value (OrcaSlicer's rule is "full
width or not at all"; our slice showed Studio widened `outer_wall_speed` 40 to `40,40`).

The view is never committed. The hub asks for it, the same way it runs other 3d-models scripts with
`--json` today.

### 2.4 Closing the preset gap

Today a house preset edit does not make a new iteration. Two ways to fix it:

| Option | Pros | Cons | What it commits us to |
|---|---|---|---|
| **A. The recipe hash also covers the content of each house preset the recipe names** (recommended) | One rule. A preset edit resets every plate that names it, as D-097 wants for a recipe edit. | Every plate naming that preset gets a new iteration; existing hashes change once, so a one-time `--refresh` of approvals.yaml is needed. Touches `iterations.py` and `recipe-hash.ts` together (they are tested against each other). | A preset edit is a print change, everywhere. |
| B. The settings file pins each preset's sha256 per iteration | No change to the hash. | Two places say what an iteration is. The pin is a worked-out value, saved. | A second check that can disagree with the first. |

Option A deletes the defect; B hides it. This design assumes A. It is Omar's call, because it
changes D-097's reach.

## 3. The skill: `plate-settings`

**Extend or add?** The two precedent evaluations
([dsl-extension](process/dsl-extension-skill-evaluation.md),
[issue-register](process/issue-register-evaluation.md)) found a gate beat a new skill. Here the
gate part is real (§5), but the work also has steps a gate cannot do: read a model's features, pick
rules, ask Omar, and edit a preset. print-model owns the plan for a *new* model and never edits a
recipe after it exists. So this design adds one skill for an *existing* plate, and print-model
calls it for the settings step instead of keeping a second copy of the settings rules.

| Skill | Fires for |
|---|---|
| print-model | "how should I print this new model", orientation, nozzle, how many fit |
| plate-settings (new) | "what settings does <plate> use", "why is X set on <plate>", "suggest settings for <plate>", "compare settings across iterations", after a verdict: "what should change next on <plate>" |

**Proposed description (frontmatter).** "See, explain and suggest the print settings of one plate
recipe that already exists: what differs from the stock Bambu preset and why, suggestions with a
source each, Omar's yes or no on each, and how settings changed across iterations and prints. Use
for 'what settings does <plate> use', 'why is <setting> set', 'suggest settings for <plate>',
'compare iterations', or after a print's verdicts. Not for planning a new model (print-model) or
sending (send-plate)."

**Steps.**

1. Show the view: run the settings view for the plate. Read the lints first.
2. Fill missing reasons. For a key with no reason, find it in the recipe comments, the plate page
   or the maker's project, and write it with its source. Never invent a reason; if none is known,
   write "not known" as a lint left open.
3. Suggest. Read the plate's features (filament type, tallest piece and its footprint, overhang
   share from the slice, thin walls, display faces) and match them against the rules file. Say
   nothing when no rule fires. Each suggestion names its rule and its confidence.
4. Ask on the hub, not in chat: the suggestions show on the Settings tab with Accept and Reject.
5. Apply an accepted suggestion as a recipe or preset edit, then run
   `plate_approve.py <plate> --iterate`. The approval resets (D-097). An accepted suggestion is
   never a yes to send (D-093).
6. After a print, read the verdicts. A suggestion whose iteration printed gets its runs in the
   view; the skill proposes a rule change only when the same result holds on two plates.

**Scripts — when to use each (proposed, in the skill's scripts folder).**

| Script | What it does | When | Command |
|---|---|---|---|
| settings view (in the bambu CLI, since flattening is TypeScript) | prints the view | every run; the hub | bambu settings <plate> --json |
| settings.py check | validates every reasons file against the schema and runs the checks in §5 | in a hook and `make validate` | python3 .claude/skills/plate-settings/scripts/settings.py check |
| settings.py suggest | matches rules to a plate's features and appends open suggestions | step 3 | python3 .claude/skills/plate-settings/scripts/settings.py suggest <plate> |
| settings.py decide | records Accept or Reject with Omar's words (the hub calls it) | step 4 | python3 .claude/skills/plate-settings/scripts/settings.py decide <plate> S1 accept --words "..." |

**The rules file** (rules.yaml beside SKILL.md, read at run time). One rule per entry: an id, when
it fires (a feature test), the address and value it suggests, why, the source URL, fetched or
snippet, the transfer sentence (K10), and a confidence. Seed rules from the research, each with its
source:

| Rule id | Fires when | Suggests | Source | Confidence |
|---|---|---|---|---|
| silk.outer-wall-speed | filament type is silk | outer wall 40–60 mm/s, try 50 | Bambu wiki, silk (fetched) | attributed |
| silk.outer-wall-constant | silk | `no_slow_down_for_cooling_on_outwalls` = 1, slowdown logic "Consistent Surface" | Bambu wiki, silk (fetched) | attributed (the stored value of "Consistent Surface" is not checked) |
| silk.nozzle-235 | silk | nozzle 235 °C (X2D silk stock is 230) | Bambu wiki, silk (fetched) | attributed |
| silk.layer-016 | silk with curved faces | 0.16 mm layers | Bambu wiki, silk (fetched) | attributed |
| silk.top-pattern | silk with a visible top | top pattern concentric or Archimedean chords | Bambu wiki, silk (fetched) | attributed |
| support.z-gap-same-filament | supports on, interface in the body filament | top Z distance about 0.2, not 0 | Bambu wiki, Support (fetched) | grounded |
| support.threshold | overhangs | threshold 30° (X2D 0.20 stock is 30, X2D 0.16 stock is 25) | Bambu wiki, Support (fetched); local profiles | attributed (the 0.16 preset lowers it on purpose, reason unknown) |
| support.bed-only | organic shape with inner hollows | on build plate only, then look at the preview | Prusa KB, Supports (fetched) | attributed (Prusa option; same name in Studio) |
| brim.tall-small-footprint | tall piece on a small footprint | a brim (Auto, or wider) | Bambu wiki, Auto brim (fetched) | grounded (Studio's own feature, not printer-specific) |
| walls.thin-arachne | walls near one line width, text, logos | Arachne walls | Prusa KB, Arachne (fetched) | attributed |
| seam.by-shape | sharp corners / smooth round / one display side | aligned or nearest / random or scarf / rear | Prusa KB, Seam (fetched) | attributed |
| tall.slow-down | tall thin piece | slow down with height, or print copies together | forum threads (snippet) | wants-cal |

The silk rules are "attributed", not "grounded": the page sits in the X1 manual, and the X2D's
own silk preset already differs from it (230 °C, not 235 °C). They become grounded for us once a
silk plate prints with them. The support Z-gap rule is grounded because it is about the filament
pairing, not the printer.

The repo's own learned rules (print-model's best practices, the bed-face preset, the first-layer
simulator) join the file as `source.kind: print` rules, so a rule we proved on our printer outranks
a web rule.

By rule, a suggestion is offered only when its rule fires and its confidence is grounded or
attributed; a wants-cal rule is offered as a test piece, never as a plate setting. This follows
print-model's "Say nothing when nothing fires" and the calibration rule in
[best-practices.md](../../.claude/skills/print-model/best-practices.md#proactive-advisory-rules-design-7).

## 4. Hub components (3d-model-hub)

The plate page (in the hub repo, web/src/plate.ts at commit 0602215) has tabs. This design adds a **Settings** tab
with three parts. A mockup with the real foil-balloon values, built from the hub's own `style.css`:

![Settings tab mockup at 1280 px](print-settings-a/mockup-settings-tab-1280.png)

Source: [mockup-settings-tab.html](print-settings-a/mockup-settings-tab.html). The 390 px render
came out cropped, because headless Chrome kept a wider window than asked; the phone view still
needs a real check at 390 px when this is built.

1. **Differs from stock.** A summary line in the Terraform style ("14 differ, 4 set where stock has
   none, 6 restate stock"), then one row per setting: a mark (`~` differs, `+` Studio default,
   `=` restates stock), the key, stock, ours, and the why. Rows group by scope: plate preset,
   piece, at the send. A restated row is greyed with "drop this line from the preset?".
2. **Suggestions.** One card per open suggestion, in the GitHub suggested-change style: the key,
   `− old  + new`, why, source, confidence, a box for Omar's words, Accept and Reject. Each card
   says "Accepting edits the plate: it becomes iteration N+1 and needs a new yes before it is
   sent." Decided suggestions fold below, with Omar's words.
3. **Across iterations.** Keys as rows, iterations as columns, only keys that changed at least once.
   A changed cell is shaded. Below, one row per iteration with its runs and a verdict count
   (keep, adjust, drop) linking to the print record.

**Server.** Two routes, following the hub's existing patterns:

- GET /api/plates/:plate/settings runs the 3d-models settings view with `--json`, from the
  read-only worktree, as the hub already runs other scripts there.
- POST /api/plates/:plate/suggestions/:id with `{decision, words}` writes through the hub's one
  write path (in the hub repo, server/src/prwriter.ts at commit 0602215): it runs settings.py decide in the writable
  worktree, commits, and opens or extends a PR. The hub never edits a preset or a recipe; the
  session applies an accepted suggestion (skill step 5).

**Stock values on the hub.** The hub runs as a launch agent on the same Mac as Bambu Studio (its
hub.yaml says `runs_under: launchd`; research §1.8), and the view reads the Studio install, so the
hub needs no copy of the profiles. If Studio is missing, the view fails loud and names it.

## 5. How to check it

**Validator:** every reasons file passes the schema, and the schema refuses a stored value or an
undecided "accepted".

PASS: both example files in docs/design/print-settings-a/ validate with zero errors (run with
`jsonschema` Draft 2020-12 on 2026-12-19).

FAIL: an accepted suggestion with no `decided` block, an address like `process:Wall Loops`, or a
reason carrying a `value` field. Each gave one error in the same run.

**Validator:** every house preset key reaches the slice. A key in a house preset that is not in the
slice's project settings fails the slice, instead of the note it prints today. Bambu's own keys in
the note (11 on balloon-names-1) stay a note.

PASS: balloon-names-1 slices; all 24 keys of the foil-balloon preset are in its project settings.

FAIL: a house preset with `wall_loop` (misspelled). Tested on 2026-12-19 by running
`compareSliceToPresets` on the balloon-names-1 slice with that key added: it landed in the
not-in-slice note and added no mismatch, so today it passes. Under this check it fails and names
the key.

**Validator:** every key a house preset sets that does not restate stock has a reason (the reasons
file beside it), and every plate-level choice has one in the plate file. A key that restates stock
needs no reason; it is a lint.

PASS: the foil-balloon example reasons file covers its 18 keys that do not restate stock (14 differ,
4 Studio defaults); its 6 restating keys are lints.

FAIL: add `"ironing_type": "top"` to the preset without a reason; the check names
`process:ironing_type`. A restated key needs no reason, but is a lint.

**Validator:** an accepted suggestion took effect. Its `applied_in_iteration` exists in
approvals.yaml, and the view shows the suggested value at that iteration.

PASS: S1 accepted, iteration 2 recorded, the view shows `filament:no_slow_down_for_cooling_on_outwalls`
= 1 at iteration 2.

FAIL: S1 marked accepted with `applied_in_iteration: 2`, but the recipe at iteration 2 still names
the stock silk filament, so the view shows 0. The check names S1. This is the hard case: the file
claims a change the print never had.

**Validator:** a preset edit makes a new iteration (option A in §2.4).

PASS: edit `foil-balloon-standing-0.16.json`, run `--iterate` on balloon-names-1; a new iteration
row appears and the approval is reset.

FAIL: today, the same edit leaves the recipe hash unchanged, so `--iterate` records nothing.

## 6. Read against itself (K7)

- The worked example's numbers match the measurement: 14 differ, 4 Studio defaults, 6 restate, 24
  keys in all (research §1.4). The reasons example covers 18 keys: the 14 and the 4.
- The schema stores no value but `to`, and the view schema is the only place values appear, which
  is what §2 says.
- An accepted suggestion edits the recipe, which resets the approval; §3 step 5, §4 part 2 and the
  fourth validator say the same.

## 7. Open questions

1. **Option A or B for the preset gap (§2.4).** A changes D-097's reach. Omar's call.
2. **A scalar over a per-variant key.** Studio widened `outer_wall_speed` 40 to `40,40`, and the
   G-code's outer-wall moves are `F2400` (40 mm/s) on 22,477 lines, with 54 lines at `F3000`
   (50 mm/s) not explained (research §1.5). So the plan follows the scalar; what the printer did is
   not checked. The lint warns but does not fail.
3. **The stored value for "Consistent Surface"** (`cooling_slowdown_logic`) was not looked up.
4. **Why the X2D 0.16 mm preset lowers the threshold to 25°**, when the 0.20 mm preset keeps the
   common 30°. The rule stays attributed until a print settles it.
5. **The hub phone view** was not checked at 390 px (the render was cropped).
6. **print-model calling the new skill** changes an existing skill's steps, so it needs the A/B
   test (`trim-manager:ab-test-instructions`) before it lands. The new skill itself does not.
7. **A committed file per iteration, or a view on demand** (see "One change from the brief").
8. **Old stock after a Studio upgrade.** Save the Studio version per send (proposed). Keeping old
   profile folders to rebuild old stock exactly is not proposed.
9. **Sources not reached**: PrusaSlicer's INI docs, Printables profiles, 3DPrinterOS, Obico, Bambu's
   warping page. None changes the data model; some may add rules.
