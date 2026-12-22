---
date: 2026-12-19
produced-by: "research pass B (Claude subagent), independent of pass A"
feeds: "docs/design/print-settings-b.md"
---

# Print settings per plate iteration: raw findings, research pass B

Omar asked for three things: a skill that suggests print settings per print with a reason for
each, a JSON file with a JSON Schema that records the settings of each plate iteration, and Print
Hub views of both. This file holds what pass B found, in the code and on the web. The design built
on it is [print-settings-b.md](../design/print-settings-b.md).

## How the sources were read

Each source carries one mark:

- **fetched**: I read the page or file itself.
- **fetched (curl)**: WebFetch got HTTP 402 from wiki.bambulab.com, so I read the page with
  plain `curl` and stripped the HTML. Same text, different client.
- **fetched (gh)**: read through the GitHub CLI, pinned to a tag where it says so.
- **local**: a file on this Mac (the Bambu Studio app bundle, a sliced plate, a maker's project).
- **snippet**: seen only as a search-result summary. The page did not load or I did not open it.

**Not searched:** 3DPrinterOS, Printables print profiles, Thingiverse, the Fluidd docs beyond a
search result, any academic paper's full text, YouTube. So a "none of" below means none of the
sources listed here.

## 1. What this repo already has (code first)

### 1.1 How a plate names its settings today

- A recipe names its settings in one line: `profile.settings: "<machine>;<process>"`, plus
  `profile.filament`. The process may be a system preset name or a path to one of our presets.
  Example: [balloon-names-1.yaml](../design/plates/balloon-names-1.yaml) uses
  `tools/bambu/presets/foil-balloon-standing-0.16.json`. (local)
- Our presets are four files in `tools/bambu/presets/`. Each `inherits` a system preset and sets
  keys over it. The largest, `foil-balloon-standing-0.16.json`, sets 24 setting keys: 24 of the maker's 26 process keys. (local)
- A recipe item can also carry `object_settings:` (per-piece settings). The bedface plates use it
  for `infill_wall_overlap`. (local, [bedface-5.yaml](../design/plates/bedface-5.yaml))
- `tools/bambu/src/preset-chain.ts` flattens the `inherits` chain itself, because the Studio CLI
  does not follow `inherits` (a Bambu maintainer on BambuStudio #6836, quoted in the file's
  header). The merge is child over parent, key by key, a list replaced whole. (local)

### 1.2 What an "iteration" is, and what it does not cover

- Two ids carry the word "iteration":
  - **Plate iteration** `iteration: N`: a version of the plate recipe, kept in
    `.claude/skills/manage-approvals/approvals.yaml` as `{iteration, recipe, date}`. `recipe` is
    the first 12 hex of sha256 over the recipe YAML as canonical JSON. (local, `iterations.py`)
  - **Piece iteration** `it-<sha12>`: one piece at one parameter set and one slice profile
    (`tools/bambu/src/iteration.ts`). Its key includes `object_settings` and
    `slice_profile.settings`, but the profile is the *name* of the preset, not its content. (local)
- **Finding (gap).** Neither hash reads the content of a preset file. `recipe-hash.ts` and
  `iterations.py` hash only the recipe YAML. So an edit to
  `tools/bambu/presets/foil-balloon-standing-0.16.json` changes what prints, but makes no new
  plate iteration and does not reset the approval (D-097). The piece id does not change either.
  (local; read in both files)

### 1.3 What a print record holds

- Run records follow [prints-tab-design.md](../design/printing/prints-tab-design.md) §4.1: a
  `profile:` block of ten fields (machine, material, spool, nozzle, layer, `slicer_profile` as
  one name, and so on), `objects[]` with `iteration: it-…` and a `verdict`, and an optional
  `feedback: {symptom, cause, next}`. (local)
- The record holds no individual setting values. `slicer_profile` is a name only.
- A plate page's Approvals table ties a send to a plate iteration:
  `Covers: iteration 2 @ 1d2e1ff5c0`. The hub already pairs each print with the approval it spent (`PrintRun.approval`
  in the hub's server plates.ts). So "which prints came from iteration N" can be worked out; it
  does not need to be saved. (local)

### 1.4 What a sliced plate says about its settings

I unzipped three 3MF files. (local)

| File | Saved by | `different_settings_to_system` |
|---|---|---|
| minis-04.plate.3mf (ours) | our CLI pipeline | `["", "", ""]` |
| balloon-names-1.plate.3mf (ours, sliced today in a scratch folder) | our CLI pipeline | `["enable_prime_tower", "", ""]` |
| "Foil Balloon D - Standing.3mf" (the maker's project) | Bambu Studio 02.08.02.61, GUI | process: 26 keys, each filament: 7 keys, printer: none |

- **Finding.** Bambu Studio writes its own "differs from the system preset" list into
  `Metadata/project_settings.config` as `different_settings_to_system`: one `;`-joined string for
  the process, one per filament, one for the printer. A GUI save fills it. Our CLI slices leave it
  near empty, so we cannot read our own diff back from our own 3MF files. (local)
- Per-object settings live in `Metadata/model_settings.config` as
  `<metadata key="…" value="…"/>` lines under each `<object>`. The maker's file carries 25 of its 26
  process keys there too; `print_sequence`, a plate-wide setting, is not among them. (local)
- **Finding (scalar against a list).** On the X2D, many speed keys are lists, one value per
  extruder variant (`print_extruder_variant` has 6 entries). Stock `outer_wall_speed` for
  "0.16mm Standard @BBL X2D" is `["200","200","200","50","50","50"]`. Our preset sets the scalar
  `"40"`. The sliced balloon plate stores `["40"]`, and its G-code header says
  `; outer_wall_speed = 40,40`. So Studio applied 40 mm/s to both nozzles. A diff tool must treat
  a scalar as "every variant gets this value". (local)

### 1.5 The maker's settings that our recipe did not carry

The balloon letters came with the maker's Bambu Studio project. I compared it with our preset and
with the X2D stock presets in the app bundle (Bambu Studio 02.09.02.65). (local)

- **Filament keys dropped.** The maker printed silk at `nozzle_temperature` 220,
  `filament_max_volumetric_speed` 7.5, `filament_retraction_length` 0.5, `slow_down_layer_time` 8,
  `additional_cooling_fan_speed` 70, `filament_flow_ratio` 0.98. Stock "Bambu PLA Silk @BBL X2D
  0.4 nozzle" has 230, 12, 0.4, 6, (fan not read), 0.98. Our recipe uses the stock filament, so
  balloon-names-1 will print at 230 °C and up to 12 mm³/s, not the maker's 220 °C and 7.5 mm³/s.
  The page says "the maker's settings", which is true for the process only.
- **Process keys dropped.** `print_sequence: by object` and `flush_into_infill: 1` are in the
  maker's diff and not in our preset.
- **Keys that equal X2D stock.** The maker's diff was against the P2S 0.20 preset. I ran our own
  flattener (`flattenPreset` in `tools/bambu/src/preset-chain.ts`, from a scratch script) on
  each of our four presets against the stock chain in the app bundle. In
  `foil-balloon-standing-0.16.json`, 6 of the 24 keys equal X2D 0.16 stock and change nothing:
  `layer_height` 0.16, `support_type` tree(auto), `support_on_build_plate_only` 0,
  `seam_position` aligned, `seam_slope_type` none, `ironing_type` no ironing. Four more keys are not
  in the stock chain at all, so Studio's built-in default applies; all four differ from it
  (`wall_transition_angle` 10 to 50, `precise_outer_wall` false to 1, `top_one_wall_type` all top
  to not apply, `brim_type` auto_brim to no_brim, defaults read from `PrintConfig.cpp`
  v02.09.02.65). So 18 keys really differ. The other three presets have no key equal to stock.
  This is a K10 case: a diff made against one printer's stock does not carry to another's.
- **Stock varies by preset.** X2D 0.16 Standard sets `support_threshold_angle` 25. The built-in
  default in `PrintConfig.cpp` at v02.09.02.65 is 30. (local; fetched (gh))

### 1.6 Rules the repo already grounds

- `.claude/skills/print-model/best-practices.md` already says: start from the profile and justify
  each change; defer infill to the profile unless there is a stated cause; brim advice is thin and
  must be attributed; supports only past the threshold. (local)
- [smooth-curved-prints-consolidated.md](smooth-curved-prints-consolidated.md): for curved display
  pieces, variable layer height (Adaptive, then Smooth) is the one slicer change that matters;
  ironing and arc fitting do nothing for curves; keep the X2D 0.08 mm minimum layer. (local)

## 2. How slicers store presets, and whether a schema exists

| Source | Mark | What it says |
|---|---|---|
| Bambu Studio app bundle, `Contents/Resources/profiles/BBL/` | local | Process, filament and machine presets are JSON. Keys: `type`, `name`, `inherits`, `from`, `setting_id`, `instantiation`, `include`, `compatible_printers`, then settings. Values are strings or lists of strings. Bundle also holds `check_duplicated_setting_id.py`. No schema file. |
| `src/libslic3r/PrintConfig.cpp` at tag v02.09.02.65 | fetched (gh) | 802 `this->add("…")` option definitions, each with label, category (Quality 64, Support 50, Strength 46, Speed 25, Others 13, …), tooltip, min, max and default. This is the real key list. |
| Bambu Studio `UnsavedChangesDialog.cpp` at v02.09.02.65 | fetched (gh) | Changed settings are listed with "Preset(Old)" and "Modified Value(New)" columns. Buttons: "Save", "Discard Modified Value", "Use Modified Value". |
| OrcaSlicer `scripts/profile_library.schema.json` (main, last changed 2026-12-06) | fetched (gh) | A draft 2020-12 JSON Schema, but for a **filament and printer library** (`filaments`, `universal_filaments`, `printer_models`, each filament with `vendor`, `name`, `type`, nozzle temperature range). It does not describe preset settings keys. |
| OrcaSlicer `.claude/skills/orca-profiles/references/validation.md` and `process-profiles.md` | fetched (gh) | Orca checks presets with Python scripts and a C++ `OrcaSlicer_profile_validator` (dangling `inherits`, `setting_id` rules, compatible printers). A process leaf should hold only `type`, `name`, `inherits`, `from`, `setting_id`, `instantiation`, `compatible_printers`; its settings come from bases. No JSON Schema for settings. |
| OrcaSlicer wiki "How to create profiles" | snippet (orcaslicer.com returned 404 on fetch) | `inherits` resolves parent first; `instantiation` "false" marks a base; `setting_id` must be unique. |
| Bambu forum "What's inside the 3MF" | fetched | 3MF files are zip files; settings are stored "based on defaults", i.e. what the creator changed. No key list. |
| PrusaSlicer 3MF (`Metadata/Slic3r_PE.config`, `Slic3r_PE_model.config`) and INI config bundles | snippet | PrusaSlicer stores presets as INI and a project's config inside the 3MF. Source of the file names is a fork's `3mf.cpp`. Not checked further. |
| Prusa help "Compare presets" | fetched | A "special view" to compare two profiles, opened from Window → Compare presets. The page gives no layout detail. |

**Conclusion of this section.** None of the sources above publishes a JSON Schema for slicer
preset settings. The key list we can reuse is `PrintConfig.cpp` at the installed Studio tag, and
the "what differs" convention we can reuse is Studio's own `different_settings_to_system`.

## 3. How others record a print and its outcome

| Tool | Mark | Fields kept per print |
|---|---|---|
| Moonraker history (Mainsail, Fluidd read it) | fetched | `job_id`, `user`, `filename`, `exists`, `status` (completed, cancelled, error, …), `start_time`, `end_time`, `print_duration`, `total_duration`, `filament_used` (mm), `metadata` (the G-code's metadata), `auxiliary_data[]` (`provider`, `name`, `description`, `value`, `units`). No settings diff, no verdict. |
| Mainsail and Fluidd print history pages | snippet | Show Moonraker's history with totals. |
| OctoPrint PrintJobHistory plugin | fetched (README and Slicer-Settings wiki) | Result (success, fail, cancel), start and end, bed and tool temperature, user, file, notes (rich text), one photo, layers, spool and material, filament length, weight and cost, and **slicer settings read from `; key = value` comments in the G-code**, top and bottom of the file only. "Compare job slicer-settings" is listed only as a future idea. |
| SimplyPrint print history | fetched | Status with a cancel reason you can override, printer, user, start, end, duration, nozzle, temperature, layer height, infill, slicer name, spools per extruder with grams and metres, cost, custom fields, an event timeline (pauses, AI detections), the source file. |
| Obico Print API object | fetched | `started_at`, `finished_at`, `cancelled_at`, `alerted_at`, `alert_acknowledged_at`, `alert_overwrite` (the user's verdict `FAILED` or `NOT_FAILED`), video and poster URLs, `prediction_json_url`. No settings. |
| Spoolman README | fetched | Vendors, filaments, spools, custom extra fields, spool weight tracking. No print jobs, no slicer settings. |
| MakerWorld print profiles | snippet (Bambu wiki 402, not retried) | A print profile is a 3MF with settings; it needs a real photo of a print made with it; ratings are given after printing; MakerWorld re-slices with the user's printer and filament, not the uploader's. |
| OrcaSlicer calibration (flow ratio, pressure advance, max volumetric speed) | snippet | Each result is typed into the filament preset and saved. No separate calibration log. |
| Public FDM datasets (Mendeley, IEEE DataPort) | snippet | Experiments pairing layer height, temperature, speed and infill with measured outcomes. Not read. |

**What recurs.** Status and a human verdict, start and end, material and amount, a photo, notes,
and a few headline settings (layer, nozzle, temperature, infill). **What none of the tools listed
here keeps:** the reason a setting was changed, a suggestion with an accept or reject, or a
per-setting diff against the stock preset. The nearest is OctoPrint's G-code comment scrape and
Bambu's own `different_settings_to_system`.

## 4. Rules of thumb by model feature

| Feature | Rule | Source | Mark |
|---|---|---|---|
| Silk PLA | Outer wall 40 to 60 mm/s, try 50; keep it even across the model; turn on "Don't slow down outer walls" and cooling slowdown logic "Consistent Surface"; 0.16 mm layers on curved faces; top surface Archimedean Chords or Concentric; nozzle 235 °C first and other layers; display face upright. Reasons given: slower and even outer walls level better and look glossier. | Bambu wiki, Silk / Silk+ printing guide | fetched (curl) |
| Silk PLA | The maker of the balloon letters used 220 °C and 7.5 mm³/s instead. The two sources disagree on temperature by 15 °C. | maker's 3MF | local |
| Silk PLA | Third-party ranges 215 to 230 °C, 30 to 50 mm/s; some users found the slower wiki settings doubled time with no gain. | 3dsearch.app, Bambu forum | snippet |
| Overhangs | "Each new layer must be supported by the one beneath it." Threshold is the most horizontal slope printable without support; "build plate only" trims support but check the preview; organic supports are easy to remove. | Prusa help, Supports | fetched |
| Overhangs | Bambu: "Support will be generated for overhangs whose slope angle is below the threshold." Built-in default 30°, X2D 0.16 Standard sets 25°. | `PrintConfig.cpp` v02.09.02.65; app bundle | fetched (gh); local |
| Tall part, small base | Use a brim for "tall objects with a small base" and for many small objects; "at least a 3 mm brim". | Prusa help, Skirt and Brim | fetched |
| Large flat part | A brim helps adhesion; add a small sacrificial cylinder near a lifting corner; put problem areas toward the bed centre; slow down for high-warp materials; a draft shield holds heat. | Prusa help, Warping | fetched |
| Thin walls | Arachne varies line width to follow thin features; Classic keeps a fixed width and is predictable. Min feature size and min wall width set what is dropped or widened. | OrcaSlicer wiki, Wall generator | fetched |
| Visible seam | Aligned Back, Aligned or Back "work the best"; Random spreads weak points for strength; scarf seams hide the seam but cost time and do less on sharp corners. | OrcaSlicer wiki, Seam | fetched |
| Curved display tops | Variable layer height (Adaptive about 0.8, Smooth radius 5); ironing only helps flat tops. | smooth-curved-prints-consolidated.md (repo) | local |
| Infill on display parts | Defer to the profile; change only on a stated cause. | print-model best-practices.md (repo) | local |

## 5. UI patterns for diffs and accept or reject

| Pattern | Mark | What to borrow |
|---|---|---|
| Bambu Studio unsaved-changes dialog | fetched (gh) | Two value columns, old and new, grouped by preset; the user keeps or drops changes. Omar already knows this look. |
| PrusaSlicer Compare presets | fetched (the article) and snippet (the layout) | The article says only that it compares two profiles in a special view. "Each value side by side" comes from a search snippet of Prusa's Custom G-code article, not opened. |
| GitHub suggested changes | fetched | A reviewer proposes an exact replacement; the author clicks "Commit suggestion" or adds it to a batch; applying makes one commit with the suggester as co-author. The page describes no "reject" button. |
| Terraform plan | fetched | `+`, `-`, `~` per change, a one-line tally ("Plan: 2 to add, 1 to change, 2 to destroy"), and a saved plan so the apply runs exactly what was reviewed; re-check the plan before applying. |
| Renovate Dependency Dashboard | fetched | Updates wait for approval via a checkbox; a closed PR moves to "Closed/Ignored" and can be reopened by ticking a box. |

## 6. Leads not followed

- PrusaSlicer per-object storage in its 3MF: confirm by unzipping a PrusaSlicer project. We do not
  use PrusaSlicer, so this is low value.
- Whether `bambu-studio` has a CLI switch that prints its option list with defaults (as
  PrusaSlicer's `--help-fff` does). Not checked; would replace parsing `PrintConfig.cpp`.
- MakerWorld's profile pages and rating fields (Bambu wiki 402; I did not retry with curl).
