---
status: draft
date: 2026-12-19
produced-by: "research pass B (Claude subagent); one of two independent passes, before a checker consolidates"
research: "docs/research/print-settings-b.md"
---

# Print settings per plate iteration: a reason for every change, suggestions you accept or reject

**In short.** Each plate gets one small JSON file that holds only what was decided about its
slicer settings: why each changed setting is changed, and each suggestion with Omar's yes or no.
Everything else is worked out when it is read: the full settings, the difference from the stock
Bambu preset, and which prints came from which iteration. A new `bambu settings` command works
out the difference. A gate fails a plate whose preset sets a value equal to stock, or changes a
setting with no reason. A thin skill, `tune-settings`, writes the suggestions. The Print Hub
shows three panels: "Changed from stock", "Suggestions" with Accept and Reject, and "Across
iterations and prints".

The raw findings are in [print-settings-b.md](../research/print-settings-b.md). The
schema files and examples are in [print-settings-b/](print-settings-b/).

## 1. What we found that the design must fix

These come from reading the code and three real 3MF files, not from the web.

**Measured at commit c7833225 (2026-12-19), and master has moved since.** Every count below and
in sections 2, 3.2 and 7 is from that commit. #1100 then cut the balloon preset to the maker's
real choices (the six lines equal to stock, the support angle and the bottom layers are gone) and
moved balloon-names-1 to iteration 2 at 55%; #1111 dropped its `brim_type` line, so it sets 15
keys now, not 24. The tree at this merge has 7 presets and 80 plate recipes, 14 of which name a
preset file. Re-measure before building the gate; the findings stand as what one day of drift
looked like.

1. **Our presets copy a maker's diff that was made for another printer.** The balloon preset
   `tools/bambu/presets/foil-balloon-standing-0.16.json` sets 24 keys. Six of them equal the
   X2D 0.16 stock value and change nothing. The maker's diff was against a P2S 0.20 preset. So
   "differs from stock" must be computed against our printer's stock, never copied or stored
   (research §1.5).
2. **The maker's filament settings did not reach the recipe.** The maker printed silk at
   220 °C and 7.5 mm³/s. balloon-names-1 uses stock Bambu PLA Silk at 230 °C and 12 mm³/s. The
   plate page says "the maker's settings", which is true for the process only. This was most
   likely not a choice: find-model's `threemf_to_stl.py` reports only the per-object settings
   in the maker's `model_settings.config`, and the filament values sit in
   `project_settings.config`, which it does not read. PR #1093 does not mention them. The maker
   also used Generic PLA Silk on a P2S, so 220 °C may not carry to Bambu silk on the X2D (K10). The design needs filament and
   per-piece scopes, not only process (research §1.5).
3. **A preset edit does not make a new iteration.** The plate iteration hash and the piece id
   `it-…` both read the recipe YAML and the preset's *name*, not the preset's content. So an edit
   to a preset file changes the print but keeps the approval (research §1.2). The send's
   freshness check (`tools/bambu/src/slice-fresh.ts`) compares the same recipe hash, so a slice
   made before the preset edit also passes as fresh. No hook or gate here names the presets
   folder (grep of `.githooks`, `.claude/gates` and the manage-approvals scripts). This breaks D-097's
   intent for settings changes.
4. **We cannot read our own diff back from our 3MF.** Bambu Studio writes
   `different_settings_to_system` when the GUI saves a project. Our CLI slices leave it almost
   empty (research §1.4).
5. **A scalar over a list works.** On the X2D, `outer_wall_speed` is a list of six values, one per
   extruder variant. Our preset sets `"40"`. The sliced plate's G-code says `40,40`. So the diff
   must read a scalar as "every variant" (research §1.4).
6. **No published schema covers preset settings.** OrcaSlicer's `profile_library.schema.json` is
   a filament and printer library, not a settings schema. None of the sources in research §2
   publishes one. The reusable key list is `PrintConfig.cpp` at the installed Studio tag
   (802 options with label, category, default, min and max).

## 2. New skill or not

CLAUDE.md asks us to read two precedent docs first. The DSL-skill evaluation found the skill's
premise false and built a gate instead: "the fix is a detector, not more documentation"
([dsl-extension-skill-evaluation.md](process/dsl-extension-skill-evaluation.md) §3). The
issue-register evaluation found that all three proposed mechanisms already existed and that "the
missing piece is not a register at all"
([issue-register-evaluation.md](process/issue-register-evaluation.md)). Both measured before
building.

What is measured here: 4 presets, and per-piece settings in 18 of 75 plate recipes. On the one
preset taken from a maker, 6 of 24 keys do nothing, and the maker's filament values (at least 4
that differ from our stock silk) were lost. None of the 24 keys carries a written reason today. That is one careful plate with three separate faults, which a gate
catches and a skill alone would not.

**So the enforced part is a gate and a CLI command.** The skill is a thin front door, because
Omar asked for suggestions, and suggestions need judgment a gate cannot make.

| Option | What it buys | What it costs | What it commits us to |
|---|---|---|---|
| **A. New skill `tune-settings` + gate + `bambu settings` (recommended)** | One home for the settings rules and the file; print-model calls it at its "supports / infill / brim" step | One more skill; print-model's settings rules move into it | Print-model's settings section becomes a pointer, so the rules are never in two places |
| B. A new step inside print-model | No new skill | print-model is for planning a new model; settings edits on an old plate (bedface, hats) do not go through it | A long skill grows longer; a reprint with a tweak has no front door |
| C. Gate and CLI only, no skill | Smallest | No suggestions, which is half of what Omar asked for | Reasons get written, but nobody proposes changes |

Recommend A: Omar asked for suggestions, and B hides them in a planning skill that edits of old
plates never open.

## 3. What is stored and what is worked out

The rule is "store decisions, work out the rest" (global CLAUDE.md).

| Thing | Stored or worked out | Where |
|---|---|---|
| The settings a plate uses | Stored (already) | The recipe's `profile:` line, our preset files, `object_settings:` |
| Why a setting in a shared preset differs from stock | **Stored, new** | A sidecar beside the preset: tools/bambu/presets/&lt;name&gt;.why.json |
| Why a per-piece or plate-only setting differs | **Stored, new** | The plate's file, `iterations[].reasons` |
| Each suggestion, and Omar's accept or reject in his words | **Stored, new** | The plate's file, `iterations[].suggestions` |
| What the plate is for (display, gift, functional) | **Stored, new** (Omar's answer, asked once) | The plate's file, `intent` |
| The full resolved settings | Worked out | `bambu settings`, with the repo's `flattenPreset` |
| Which settings differ from stock, and the stock value | Worked out | The same command, against the installed Studio's presets |
| A setting that equals stock (a line that does nothing) | Worked out, and a gate failure | Same |
| Which prints came from which iteration | Worked out today by order; one new fact proposed (below) | The print log's `sent` rows, paired in order with the Approvals rows "sent …", whose `Covers` names the iteration |
| Minutes and grams per iteration | Worked out | The slice (already on the page frontmatter) |
| Labels and categories ("Outer wall speed", "Speed") | Generated, marked generated | A key catalog harvested from `PrintConfig.cpp` at the installed Studio tag |

**How a print finds its iteration today.** The hub's server plates.ts pairs each `sent` row of
the plate's print log with the Approvals rows whose "Spent by" starts with "sent", **by order**
(its own comment: both of split-10's rows say only "sent 2026-10-27"). Both tables are in git,
so this works from the hub's read-only worktree. It breaks if a send has no Approvals row or a
row is added out of order. The print records under `.bambu/records/` are gitignored, and the
records in `docs/prints/` carry piece ids `it-…`, not the plate iteration.

**One fact to store, at the send.** The `sent` row of the print log should name the plate
iteration and the Bambu Studio version that sliced it, for example
"sent iteration 2 @ 1d2e1ff5c0, Studio 02.09.02.65". Both happened, so storing them is allowed.
The iteration makes the pairing exact instead of by order. The Studio version fixes the next
problem.

**Stock moves with Studio.** A Studio update can change a stock value. For an iteration that was
never printed, the diff is worked out against today's Studio. For a print, the diff is worked
out against the presets of the Studio version on its `sent` row, read from the BambuStudio
repository at that tag. Nothing else about stock is saved.

**Three layers, not two.** A setting's stock value comes from, in order: Studio's built-in
default (`PrintConfig.cpp`), then the system preset chain, then our preset or per-piece setting.
Four keys in the balloon preset are not in the stock chain at all, so their stock value is the
built-in default (for example `brim_type` auto_brim). The diff shows which layer set each value.

### 3.1 Where the file lives

- One file per plate: docs/design/plates/&lt;plate&gt;.settings.json. It holds every iteration
  that has a reason or a suggestion, oldest first.
- It keys on the **plate iteration** `iteration: N` from `approvals.yaml`, and copies that
  iteration's recipe hash so a mismatch is caught. The **piece id** `it-…` is not stored; the
  hub works it out from the recipe when it draws a per-piece row.
- Why one file a plate, not one a iteration: suggestions carry across iterations (accepted in 1,
  applied in 2), and one file keeps that link in one place.

### 3.2 Fix the iteration hash (proposed, not made here; its cost is an open question)

Finding 3 needs one fix in one home: the plate recipe hash should cover the content of every
preset file the recipe names by path. Then a preset edit makes a new iteration and resets the
approval, as a recipe edit does, and the send's freshness check sees it too.
`iterations.py` and `tools/bambu/src/recipe-hash.ts` compute the hash and are tested against
each other, so both change together.

**The cascade.** 9 of the 75 recipes name a preset file today (ball-1, balloon-names-1,
bedface-1, brick-figures-1 to 4, hats-1, toys-1). On the day the hash rule changes, each of the
9 hashes differently with no content change. The plates gate (P9) would then see a recipe whose
hash is not its last iteration's, and each would need one `--iterate`, which resets any open
approval (balloon-names-1 has none yet; check the others). Past rows in `approvals.yaml` and past
"Covers" hashes stay as they are. A softer form: add the preset hashes as a second value beside
the recipe hash, checked only for new iterations. Which form is open question 7.

## 4. The JSON Schema

Draft 2020-12. The full schema is inline at the end of this section. Files:
[plate-settings.schema.json](print-settings-b/plate-settings.schema.json) for the plate file and
[preset-reasons.schema.json](print-settings-b/preset-reasons.schema.json) for the preset sidecar.
The worked example is
[balloon-names-1.settings.json](print-settings-b/examples/balloon-names-1.settings.json).

The shape, in short:

```json
{
  "schema": "naqsh.plate_settings.v1",
  "plate": "balloon-names-1",
  "intent": { "use": "gift", "look": ["glossy-face", "smooth-curves"], "words": "…" },
  "iterations": [
    {
      "iteration": 1,
      "recipe": "514ae0a04735",
      "suggestions": [
        {
          "id": "S-1", "scope": "filament:1", "key": "nozzle_temperature", "to": "220",
          "why": "The maker printed these letters at 220 C …",
          "source": { "kind": "maker", "ref": "Foil Balloon D - Standing.3mf", "read": "local" },
          "trade": "Bambu's silk guide says 235 C …",
          "status": "open"
        }
      ]
    }
  ]
}
```

A reason on one piece looks like this (a bedface item, since an outside mesh such as a balloon
letter takes no per-piece settings):

```json
"reasons": { "object:OVERLAP 55 A": { "infill_wall_overlap": { "why": "…", "source": { "kind": "research", "ref": "…" } } } }
```

What the schema enforces (structure only):

- `scope` is `process`, `machine`, `filament:<n>` or `object:<label>`.
- A value is a string or a list of strings, as Studio writes it.
- Every reason and suggestion names a `source` of a known kind: maker, vendor, research, rule,
  calibration, print or omar.
- An `accepted` or `rejected` suggestion must carry a `decision` with Omar's words. An `open` one
  must not. `applied_in` is allowed only on an accepted one.
- No suggestion stores the "from" value. The from value is stock or the current iteration's
  value, and both are worked out.

What the schema does not check, and the gate does (section 7): that a key is a real Studio
option, that a reason's key really differs from stock, that every differing key has a reason, and
that the recipe hash matches `approvals.yaml`.

The full plate schema, as in [plate-settings.schema.json](print-settings-b/plate-settings.schema.json):

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://github.com/omars-lab/3d-models/blob/master/docs/design/print-settings-b/plate-settings.schema.json",
  "title": "A plate's print-settings decisions, naqsh.plate_settings.v1",
  "description": "What a person decided about one plate's slicer settings: the reason for each setting that differs from the stock Bambu preset, and each suggestion with its accept or reject. Only decisions are stored. The resolved settings, the diff against stock, the time and grams, and the prints of each iteration are worked out when read (docs/design/print-settings-b.md, section 3).",
  "type": "object",
  "required": ["schema", "plate", "iterations"],
  "additionalProperties": false,
  "properties": {
    "schema": { "const": "naqsh.plate_settings.v1" },
    "plate": {
      "description": "The plate's name, the same as docs/design/plates/<plate>.yaml.",
      "$ref": "#/$defs/plate_name"
    },
    "intent": { "$ref": "#/$defs/intent" },
    "iterations": {
      "description": "One entry per plate iteration that has a reason or a suggestion, oldest first. An iteration with nothing to say has no entry.",
      "type": "array",
      "minItems": 1,
      "items": { "$ref": "#/$defs/iteration" }
    }
  },
  "$defs": {
    "plate_name": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,63}$" },
    "setting_key": {
      "description": "A Bambu Studio option name, as PrintConfig.cpp defines it at the installed Studio's tag. The gate checks the name against that list; the schema checks only its shape.",
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$"
    },
    "scope": {
      "description": "Where the setting is set: the process preset, a filament slot (filament:1 is the first), or one recipe item by its label (object:<label>).",
      "type": "string",
      "pattern": "^(process|machine|filament:[1-9][0-9]?|object:.+)$"
    },
    "setting_value": {
      "description": "A value as Studio writes it: a string, or one string per extruder variant. A string set over a list means every variant gets it (the sliced balloon plate wrote outer_wall_speed = 40,40).",
      "oneOf": [
        { "type": "string" },
        { "type": "array", "items": { "type": "string" }, "minItems": 1 }
      ]
    },
    "source": {
      "description": "Where a reason or a suggestion comes from. A rule or research source names its link; a calibration bet names its CAL id; Omar's own call quotes him.",
      "type": "object",
      "required": ["kind", "ref"],
      "additionalProperties": false,
      "properties": {
        "kind": { "enum": ["maker", "vendor", "research", "rule", "calibration", "print", "omar"] },
        "ref": {
          "description": "A URL, a repo path, a CAL-* id, a run key such as 2026-12-14-hats-1, or Omar's words.",
          "type": "string",
          "minLength": 1
        },
        "read": {
          "description": "Whether the source itself was read (fetched) or only seen as a search snippet.",
          "enum": ["fetched", "snippet", "local"]
        }
      }
    },
    "reason": {
      "type": "object",
      "required": ["why", "source"],
      "additionalProperties": false,
      "properties": {
        "why": { "type": "string", "minLength": 8 },
        "source": { "$ref": "#/$defs/source" }
      }
    },
    "intent": {
      "description": "What the plate is for. Omar's answer, asked once per plate; it steers the suggestions.",
      "type": "object",
      "required": ["use"],
      "additionalProperties": false,
      "properties": {
        "use": { "enum": ["display", "functional", "gift", "experiment", "calibration"] },
        "look": {
          "description": "What matters most about how it looks.",
          "type": "array",
          "items": { "enum": ["glossy-face", "smooth-curves", "sharp-detail", "flat-bed-face", "hidden-seam", "strength"] },
          "uniqueItems": true
        },
        "words": { "description": "Omar's own words, if he gave them.", "type": "string" }
      }
    },
    "decision": {
      "type": "object",
      "required": ["by", "date", "words"],
      "additionalProperties": false,
      "properties": {
        "by": { "type": "string", "minLength": 1 },
        "date": { "type": "string", "format": "date" },
        "words": { "description": "Omar's words, quoted. Required for a reject too, so the next suggestion knows why.", "type": "string", "minLength": 1 }
      }
    },
    "suggestion": {
      "type": "object",
      "required": ["id", "scope", "key", "to", "why", "source", "status"],
      "additionalProperties": false,
      "properties": {
        "id": { "description": "S-<n>, unique within the file, never reused.", "type": "string", "pattern": "^S-[1-9][0-9]*$" },
        "scope": { "$ref": "#/$defs/scope" },
        "key": { "$ref": "#/$defs/setting_key" },
        "to": { "$ref": "#/$defs/setting_value" },
        "why": { "type": "string", "minLength": 8 },
        "source": { "$ref": "#/$defs/source" },
        "trade": { "description": "What it costs or risks, in plain words (time, grams, a known downside).", "type": "string" },
        "status": { "enum": ["open", "accepted", "rejected", "withdrawn"] },
        "decision": { "$ref": "#/$defs/decision" },
        "applied_in": {
          "description": "The plate iteration whose recipe or preset carries the accepted change.",
          "type": "integer",
          "minimum": 1
        }
      },
      "allOf": [
        {
          "if": { "properties": { "status": { "enum": ["accepted", "rejected"] } } },
          "then": { "required": ["decision"] }
        },
        {
          "if": { "properties": { "status": { "const": "open" } } },
          "then": { "not": { "required": ["decision"] } }
        },
        {
          "if": { "required": ["applied_in"] },
          "then": { "properties": { "status": { "const": "accepted" } } }
        }
      ]
    },
    "iteration": {
      "type": "object",
      "required": ["iteration", "recipe"],
      "additionalProperties": false,
      "properties": {
        "iteration": { "description": "The plate iteration number in approvals.yaml.", "type": "integer", "minimum": 1 },
        "recipe": { "description": "That iteration's recipe hash, copied from approvals.yaml so a mismatch is caught.", "type": "string", "pattern": "^[0-9a-f]{12}$" },
        "reasons": {
          "description": "Why each setting set in the recipe or its own preset differs from stock, by scope then key. A key set in a shared preset takes its reason from that preset's sidecar file instead.",
          "type": "object",
          "propertyNames": { "$ref": "#/$defs/scope" },
          "additionalProperties": {
            "type": "object",
            "propertyNames": { "$ref": "#/$defs/setting_key" },
            "additionalProperties": { "$ref": "#/$defs/reason" }
          }
        },
        "suggestions": {
          "type": "array",
          "items": { "$ref": "#/$defs/suggestion" }
        }
      }
    }
  }
}
```

## 5. The skill `tune-settings`

**Triggers.** "what settings for this plate", "why is this setting changed", "suggest settings",
"tune the settings", "compare settings across iterations"; print-model at its supports, infill
and brim step; a plate whose page says "the maker's settings".

**Not for.** Picking orientation, nozzle or filament (print-model), sending (send-plate),
judging a print (review-print).

**Steps.**

1. Read the plate: recipe, page, `intent` from the settings file. If `intent` is missing, ask
   Omar once what the plate is for. That is the one question this skill asks in chat.
2. Run `bambu settings <plate> --json`. It returns every setting that differs from stock, its
   stock value, its layer, its reason or "no reason", and the "same as stock" lines.
3. Fix what needs no judgment: write a reason for each differing key whose source is plain (the
   maker's file, a research doc, an earlier plate), and remove a line that equals stock. Removing
   a line is a recipe or preset edit, so it makes a new iteration (section 3.2). Writing a reason
   edits only the plate's settings file or the preset's sidecar (section 3), changes no setting,
   and makes none.
4. Read the features that drive settings: overhang share, tallest part against its footprint,
   thinnest wall, large flat bottom, curved display top, the loaded filament (silk, matte, PETG).
   print-model's mesh reading supplies these; this skill does not measure meshes itself.
5. Match the features against the rules file beside the skill (seeded from research §4 and
   print-model's best-practices.md, each rule with its source and the hedge the source gave).
   When the plate came from a maker's project, also compare the maker's
   `different_settings_to_system` lists with ours and suggest each key we dropped.
6. Read the past: this plate's earlier iterations and print records (verdict, `feedback.symptom`),
   and rejected suggestions on any plate with the same key and the same reason. A suggestion Omar
   rejected for the same reason is not made again.
7. Write each suggestion to the settings file as `open`, with `why`, `source` and `trade`. Validate
   and open a PR. The hub shows them.
8. When Omar accepts on the hub, apply the change to the recipe, its preset or the item's
   `object_settings`, run `plate_approve.py --iterate`, re-slice for minutes and grams, and set
   `applied_in`. When he rejects, nothing changes; his words stay.

**Scripts (proposed, in the skill's scripts folder):** `settings_file.py` (create, add a
suggestion, record a decision; the only writer of the file, as `plate_approve.py` is for
approvals), `settings_check.py` (the gate in section 7). The diff itself is one new command in
the bambu CLI, `bambu settings`, because it reuses `tools/bambu/src/preset-chain.ts`.

**What `bambu settings` reuses and what is new.** The slice verb already flattens our preset
(`flattenPreset`, `studioPresetLookup`) and checks that the slice carries every value the chain
sets (`compareSliceToPresets`, which writes the `*.plate.verify.json` beside each slice). Its
private `carries()` already holds the scalar-over-a-list rule (a scalar must hold in every
element), and `PRESET_META_KEYS` and `COLLAPSED_TO_FIRST` already list the keys to skip or read
specially. New: a second comparison of the *same* flattened values against the stock chain (the
`inherits` parent flattened alone) plus Studio's built-in defaults, the "same as stock" flag, the
join with the reasons, and labels and categories from the key catalog. `carries()` would be
exported, not copied.

**Rules for a suggestion.** One setting per suggestion. A suggestion with a snippet-only source
says so. Two sources that disagree (silk at 220 or 235 °C) are both named, and the suggestion
offers "test both on one plate" (Omar, 2026-10-12: test a print question on pieces, several
settings per bed). Never suggest a setting that only saves time on a display piece (quality over
efficiency).

## 6. The hub panels

Mockup: [mockup.html](print-settings-b/mockup.html), in the hub's colors. Rendered at
1280 px and at 390 px (phone).

![Settings panels at 1280 px](print-settings-b/mockup-1280.png)

The phone render is [mockup-390.png](print-settings-b/mockup-390.png): the diff table becomes
one card a setting, and the suggestion cards stack.

**6.1 Changed from stock.** A table on the plate page, one tab each for process, filament, per
piece and machine. Rows are grouped by Studio's own category (Speed, Support, Strength,
Quality). Each row: label and key, stock value struck through, this plate's value, and the why
with its source link. A line equal to stock shows in grey with "Same as stock: remove". A row
with no reason shows "No reason yet". The header counts changed, no-op and unreasoned lines.
Everything at stock is folded into one "show all" line. This copies the look of Studio's own
"Preset(Old) / Modified Value(New)" dialog, which Omar already knows.

**6.2 Suggestions.** One card a suggestion: the change as old → new, the why, the trade, the
source as a chip, a words box, and Accept and Reject. A banner says what Accept does: it edits
the recipe or preset, makes a new iteration and resets the approval. Reject needs words. A card
with two disagreeing sources also offers "Test both on one plate". Decided cards fold and show
the verdict and the words. Like GitHub's suggested changes, accepting applies the exact change;
unlike them, a reject is a first-class answer with a reason, as on Renovate's dashboard.

**6.3 Across iterations and prints.** A matrix: one row a setting that differs from stock in any
iteration, one column a iteration, a green cell where the value changed from the iteration
before. Under it, rows for approval, the print (date, minutes, grams) and the verdicts from the
print record. This is how "did the change help" is read. It is worked out from the Approvals
table and the print records, so it stores nothing.

**How it reaches 3d-models.** The hub writes only through its existing writer (the hub's
server prwriter.ts): one PR from its writable worktree, running
`settings_file.py decide <plate> <id> accept|reject -n <words>`. The same path answers.ts uses for after-print answers. The hub
reads the settings file and runs `bambu settings` from its read-only worktree at origin/master,
through the existing adapter.

**Plates index.** One chip per plate: "3 open suggestions" or "2 lines do nothing", so a plate
with work waiting shows in the list.

## 7. How to check it

Two checks, because the schema sees one file and the gate sees the file against the recipe,
the preset and Studio.

**Validator:** the schema check. A plate settings file passes
`plate-settings.schema.json`, and a preset sidecar passes `preset-reasons.schema.json`, under a
draft 2020-12 validator with format checking (python `jsonschema` 4.x, installed here).

PASS: [balloon-names-1.settings.json](print-settings-b/examples/balloon-names-1.settings.json)
and [foil-balloon-standing-0.16.why.json](print-settings-b/examples/foil-balloon-standing-0.16.why.json)
both pass (run 2026-12-19).

FAIL: [fail-accepted-without-words.settings.json](print-settings-b/examples/fail-accepted-without-words.settings.json)
marks S-1 `accepted` with `applied_in: 2` and no `decision`. The schema refuses it with
"'decision' is a required property" (run 2026-12-19).

**Validator:** the gate, `settings_check.py`. For each plate: every `iterations[].recipe` equals
that iteration's hash in `approvals.yaml`; every key named is an option in `PrintConfig.cpp` at
the installed Studio tag; every setting that `bambu settings` reports as differing from stock has
a reason in the plate file or the preset's sidecar; no reason names a key that equals stock; and
no preset or `object_settings` line equals its stock value.

PASS: the bed-face preset `tools/bambu/presets/bed-face-0.20.json` sets 3 keys, all 3 differ
from X2D 0.20 stock (measured 2026-12-19). With a sidecar giving each a reason, it passes.

FAIL: the balloon preset as it stood at commit c7833225 (24 keys). Its `layer_height: "0.16"`
equals the stock 0.16, so it fails even though both files pass the schema; only the worked-out
diff can see it. It also has 15 differing keys with no reason, against the 3 reasons in the
example sidecar. Master has since removed that line and the `support_threshold_angle` line the
example sidecar gives a reason for (#1100), so against today's preset the sidecar itself fails
"no reason names a key that equals stock"; re-measure this case before the gate is built.

**Validator:** `bambu settings` reads a scalar over a list as every variant getting that value.

PASS: the balloon preset's `outer_wall_speed: "40"` over stock `["200","200","200","50","50","50"]`
is reported as one change, 200/50 → 40, matching the sliced G-code header `40,40`.

FAIL: the same preset reported as "unchanged" or as six separate changes.

## 8. What this does not do

- It does not pick orientation, nozzle or filament. print-model does.
- It does not measure the mesh. print-model's reading supplies the features.
- It does not change a setting without Omar's accept, except removing a line that does nothing
  and writing a reason that has a plain source. Removing a line still makes a new iteration and
  resets the approval; writing a reason changes no setting and makes none.
- It does not store resolved settings or diffs.

## 9. Open questions

1. **Does the plates gate (hook 39) accept a new file type in docs/design/plates/?** If not, the
   file goes beside `approvals.yaml` in the manage-approvals skill folder instead. Not checked.
2. **Should Accept on the hub apply the change itself, or record the yes for a session to
   apply?** This design records the yes and lets the skill apply it, because a preset edit can
   touch other plates. Applying at once is faster for Omar.
3. **Is there a Studio CLI switch that prints every option with its default?** If yes, it
   replaces harvesting `PrintConfig.cpp`. Not checked.
4. **Silk temperature: 220 °C (maker) or 235 °C (Bambu guide)?** The sources disagree. This is a
   print question, not a design one: suggestion S-1 offers to test both.
5. **Should the six no-op keys and the dropped maker filament keys be fixed on balloon-names-1
   before it prints?** Its page was at stage proposed at c7833225. This design does not change
   it; the caller should raise it with Omar. Since then #1100 removed the six no-op keys and the
   plate's page is at stage sent on iteration 2; the dropped filament keys are still open.
6. **Past prints' stock.** Reading old presets from the BambuStudio repository at a tag needs the
   network. If that is too slow for the hub, a generated cache per Studio version is the fallback.
7. **How to fix the iteration hash (section 3.2):** cover preset content in the recipe hash
   (9 recipes re-iterate once), or keep preset hashes as a second value checked only for new
   iterations (no re-iterate, two values to keep in step).
