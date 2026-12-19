---
date: 2026-12-19
produced-by: research pass A (Claude subagent, one of two independent researchers)
feeds: docs/design/print-settings-a.md
---

# Research A: print settings per plate iteration, a skill to suggest them, and hub views

**The question.** Omar prints on a Bambu Lab X2D, slicing with the Bambu Studio command line in
LAN mode. He wants three things. First, a skill that suggests print settings for each print, with
the reason for each. Second, a JSON file with a JSON Schema that records each plate iteration's
settings: which differ from the stock Bambu preset, why, and what happened when it printed. Third,
Print Hub views that show the settings, the reasons and the suggestions.

**How to read the sources.** Each source is marked **fetched** (I read the page or file itself) or
**snippet** (I saw only a search summary). A number that rests on a snippet is flagged. Some pages
refused the plain fetch tool (the Bambu wiki answered 402). I fetched those with `curl` and a
browser user agent, and they are marked fetched. A fetch through the web tool returns a model's
answer about the page, not the page text; quotes taken that way are close to the page but not
checked word for word. The OrcaSlicer, Spoolman and Bambu wiki quotes came from the raw file or
page text and are exact.

**What was surveyed.** 17 web pages or repo files fetched, 9 sources seen only as snippets, and
five local measurements on this machine (§1.4 to §1.8). Every "none" below is about that set.

## 1. How slicers store presets

### 1.1 Bambu Studio and OrcaSlicer: JSON, one file per preset, `inherits`

- **Local Bambu Studio 02.08.02.61 profiles (fetched, read on disk).** Process presets live in
  `/Applications/BambuStudio.app/Contents/Resources/profiles/BBL/process/`. Each is a JSON object
  whose values are strings or lists of strings. A selectable preset names a parent with `inherits`.
  The X2D has 16 process presets there. `0.16mm Standard @BBL X2D` resolves through
  `fdm_process_dual_0.16_nozzle_0.4` → `fdm_process_dual_common` → `fdm_process_common`, to 218
  keys.
- **OrcaSlicer's own Claude skill for profiles (fetched, `.claude/skills/orca-profiles/SKILL.md`
  and `references/process-profiles.md`, `references/validation.md`, in the OrcaSlicer repo, read
  with `gh api`).** Load-bearing lines, quoted:
  - "Values are strings or arrays of strings."
  - "Unknown keys are dropped silently. Confirm every new key exists in
    `src/libslic3r/PrintConfig.cpp` ... `check` rejects, and `normalize` removes, known obsolete
    keys, but neither detects an arbitrary misspelling."
  - "Write overrides only. Inherit the bundle's bases and restate just what differs."
  - "Write a variant key at full width or not at all. A key in the four variant sets holds exactly
    `N` values in the selectable preset that writes it."
  - Process names follow `"<layer height>mm <quality> @<target>"`, with a quality ladder tied to
    the layer height over nozzle ratio (Standard = 0.5×, so 0.20 mm on a 0.4 nozzle).
  - Its checks (`check_profile.sh`: `profile_tool`, `version_bump`, `legacy_compat`,
    `validate_system`, `validate_slice`, ...) check vendor bundles, not a user's per-print choices.
- **OrcaSlicer `scripts/profile_library.schema.json` (fetched).** A draft 2020-12 JSON Schema, but
  for a catalog of filament products and printer models ("orca.profile_library.v1"). It does not
  list process keys or their types.
- **Bambu Studio wiki home (fetched).** Links only; no page on preset format.
- **This repo already knows the CLI's limit.** `tools/bambu/src/preset-chain.ts` quotes a Bambu
  maintainer on BambuStudio #6836: the CLI does not follow `inherits`, so we flatten the chain
  ourselves (child over parent, lists replaced whole).

**Is there a published schema or key list to reuse?** None found in the four places checked: the
OrcaSlicer repo (its scripts folder and its profiles skill), the Bambu Studio wiki, the local Bambu
Studio install, and one web search. The key list is the C++ source (`PrintConfig.cpp`) in both
slicers. The practical stand-in is the full project settings Studio writes into every sliced plate
(579 keys in this repo's template, `tools/bambu/profiles/x2d-0.4-one-filament.project_settings.json`).

### 1.2 The 3MF project file

Measured on plates this repo sliced (no web source):

- `Metadata/project_settings.config` holds the whole resolved config as JSON, with
  `print_settings_id` naming the process preset.
- `Metadata/model_settings.config` holds per-object settings as `<metadata key value>` lines
  (read and written by `tools/bambu/src/commands/compose.ts`, `object_settings:`).
- The G-code (`Metadata/plate_1.gcode`) carries a `; CONFIG_BLOCK_START` ... `; CONFIG_BLOCK_END`
  section of `; key = value` lines: 565 lines on minis-04. This is the as-sliced config.
- `different_settings_to_system` is a list Studio fills with the keys a project changed from its
  system preset. See §1.5: it does not help us.

### 1.3 PrusaSlicer

- **OctoPrint PrintJobHistory wiki, "Slicer Settings" (fetched).** It reads `; key = value` comment
  lines from the G-code "after a print finishes", scanning "a few lines from the top and bottom",
  and says PrusaSlicer writes them by default. "Compare job slicer-settings" sits under "Future
  features (only ideas)".
- PrusaSlicer's own INI format was not fetched. That it is `key = value` lines rests on the
  PrintJobHistory page above, which is second-hand.
- **Prusa Knowledge Base, "Compare presets" (fetched).** "You can easily compare the differences
  between 2 profiles with a special view. Enable it by selecting Window-Compare presets." The page
  says nothing more. A search snippet says the window can "transfer the values from left to right"
  (**snippet**, not on the page I fetched).

### 1.4 Measurement: our house presets against stock

Run with this repo's own `flattenPreset` and `studioPresetLookup` (`tools/bambu/src/preset-chain.ts`)
over the local Studio 02.08.02.61 profiles, 2026-12-19. Each key a house preset sets falls in one of
three states:

| House preset | Parent | Differs from stock | Restates stock | Not in the stock chain (Studio's built-in default) |
|---|---|---|---|---|
| `bed-face-0.20.json` | 0.20mm Standard @BBL X2D | 3 | 0 | 0 |
| `supports-0.20.json` | 0.20mm Standard @BBL X2D | 1 | 0 | 0 |
| `supports-bed-only-0.20.json` | 0.20mm Standard @BBL X2D | 3 | 0 | 0 |
| `foil-balloon-standing-0.16.json` | 0.16mm Standard @BBL X2D | 14 | 6 | 4 |

The foil-balloon preset's six restated keys are `layer_height`, `support_type`,
`support_on_build_plate_only`, `seam_position`, `seam_slope_type` and `ironing_type`. Its four
built-in-default keys are `wall_transition_angle`, `precise_outer_wall`, `top_one_wall_type` and
`brim_type`. Their stock value is not in the JSON chain. It is a C++ default. The 0.20 template
shows `10`, `0`, `all top` and `auto_brim`, but that template is a 0.20 mm project, not 0.16, so it
is a hint, not the 0.16 stock value.

Five foil-balloon keys (`outer_wall_speed`, `inner_wall_speed`, `top_surface_speed`,
`outer_wall_acceleration`, `top_surface_acceleration`) are lists of six in stock, one value per
extruder variant (`Direct Drive Standard`, ..., `Bowden E3D High Flow`). The house preset writes one
value. OrcaSlicer's rule says "full width or not at all".

### 1.5 Measurement: what Studio writes for a house preset

Sliced `balloon-names-1` (the foil-balloon preset) into the scratch folder, 2026-12-19, with
`bambu slice compose ... --no-record`. The slice passed the repo's own preset check.

- `different_settings_to_system` was `['enable_prime_tower', '', '']`. It did **not** list the
  18 keys the house preset changes (14 that differ and 4 Studio defaults). Reason (my reading, not tested further): we hand Studio a
  flattened file with no system parent, so Studio has nothing to compare against. So this field
  cannot be our "differs from stock" list. We must work it out ourselves from the chain.
- `outer_wall_speed` came out as `['40']` in `project_settings.config` and as `40,40` in the
  G-code config block (two extruders). So Studio widened the one value. In the G-code moves under
  `; FEATURE: Outer wall`, 22,477 feed lines are `F2400` (40 mm/s) and 54 are `F3000` (50 mm/s);
  the rest are slower. So the planned outer wall is 40 mm/s almost everywhere. The 54 faster lines
  are not explained, and what the printer did was not checked.
- `print_settings_id` named the house preset: `Naqsh foil balloon standing 0.16mm @BBL X2D`.
- The slice reported "11 key(s) the presets set are not options in this Studio build (not in the
  slice at all)". All 11 come from Bambu's own system presets (for example
  `adaptive_layer_height`, `only_one_wall_top`), not from ours. The report prints them and passes.
  So a misspelled key in a house preset would also print and pass. Tested without a new slice:
  `compareSliceToPresets` on this slice's project settings, with `"wall_loop": "4"` added to a copy
  of the preset, put `wall_loop` in the not-in-slice list and added no mismatch. (The one mismatch
  it gave, `enable_prime_tower`, comes with or without the bad key; the slice command lets it
  through.) This is the "dropped silently" case OrcaSlicer's skill warns about.

### 1.6 Measurement: what a recipe hash covers

`tools/bambu/src/recipe-hash.ts` and `iterations.py` hash the recipe YAML's content only. A recipe
names its house preset by path (`settings: "Bambu Lab X2D 0.4 nozzle;tools/bambu/presets/...json"`).
So an edit to the preset file changes the print but not the recipe hash. No new iteration is made,
and the approval is not reset. Nine plate recipes name a house preset today, outside comments
(grep of `docs/design/plates/*.yaml`, 2026-12-19):

| House preset | Recipes |
|---|---|
| `supports-bed-only-0.20.json` | ball-1, brick-figures-1, brick-figures-2, brick-figures-3, brick-figures-4, hats-1 |
| `foil-balloon-standing-0.16.json` | balloon-names-1 |
| `bed-face-0.20.json` | bedface-1 |
| `supports-0.20.json` | toys-1 |

`slice-fresh.ts` says the same of bikar sources: "a .bkr edited under an unchanged recipe is not
seen here."

### 1.7 Measurement: stock values the silk rules touch

Read with the same `flattenPreset` over the local profiles, 2026-12-19:

| Preset | Key | Stock value |
|---|---|---|
| Bambu PLA Silk @BBL X2D 0.4 nozzle | `nozzle_temperature` | 230 (all six variants) |
| Bambu PLA Silk @BBL X2D 0.4 nozzle | `no_slow_down_for_cooling_on_outwalls` | 0 |
| Bambu PLA Silk @BBL X2D 0.4 nozzle | `cooling_slowdown_logic` | uniform_cooling |
| 0.16mm Standard @BBL X2D | `top_surface_pattern` | monotonicline |
| 0.16mm Standard @BBL X2D | `support_top_z_distance` | 0.16 |

The value Studio stores for the menu choice "Consistent Surface" was not looked up.

### 1.8 Measurement: where the hub runs

The hub's `hub.yaml` says `runs_under: launchd`, and its `deploy/launchd.plist.in` passes
`THREED_MODELS_DIR` and `THREED_MODELS_RW_DIR`. So the hub is a launch agent on this Mac, next to
the Bambu Studio install.

## 2. How others record per-print settings and outcomes

| Tool | Source | What it keeps per print |
|---|---|---|
| Moonraker (Klipper; behind Mainsail and Fluidd) | history API docs (**fetched**) | `job_id`, `user`, `filename`, `exists`, `status`, `start_time`, `end_time`, `print_duration`, `total_duration`, `filament_used` (mm), `metadata` ("G-code metadata at the time of the job"), `auxiliary_data`. No outcome rating, no notes. |
| OctoPrint PrintJobHistory | README (**fetched**) and wiki (**fetched**) | Result (success, fail, cancel), duration, bed and one tool temperature, a WYSIWYG note, one image, spool name, material, length, weight, cost, file, layers. Slicer settings from G-code comments. Comparing settings across jobs is an idea, not built. |
| Spoolman | `spoolman/api/v1/models.py` in its repo (**fetched** with `gh`) | Vendor, Filament (material, density, diameter, `settings_extruder_temp`, `settings_bed_temp`, color) and Spool (remaining, used weight and length, location, lot). No print or job entity. |
| SimplyPrint | feature page `print-history.md` (**fetched**) | Status, a failure or cancel reason you can override, nozzle, temperature, layer height, infill, slicer name, spools per extruder, grams and metres, duration, start and end, custom fields, cost. No rating or notes field named. |
| MakerWorld print profiles | Bambu blog and forum (**snippet**) | A "print profile" is a 3MF with geometry and settings. Cloud slicing re-slices with the chosen presets, so the profile's settings may not be what prints (**snippet**). |
| OrcaSlicer calibration | calibration guide (**fetched**) | Ten tests in a fixed order: temperature, max volumetric speed, pressure advance, flow ratio, retraction, then cornering, input shaping, VFA, adaptive PA, tolerance. "Follow them in the order shown." Where each result is stored is not stated on the page. |
| Obico, 3DPrinterOS, Printables profiles | not reached | Not fetched this pass. |

**What none of them keep (in this set).** None of the five fetched tools records *why* a setting
was chosen, or links a setting change to the next print's result. The two that keep settings
(SimplyPrint, PrintJobHistory) keep a handful of keys read from the G-code, not a diff against a
stock preset. This repo's print records already keep more than any of them: a verdict per piece, the
words Omar used, and the iteration id (`docs/prints/*/index.md`).

## 3. Rules of thumb, by model feature

Bambu Studio and PrusaSlicer both measure the support threshold from the horizontal, so a Prusa
threshold rule ports to Bambu's `support_threshold_angle` unchanged. That transfers because both
docs define the angle against the horizontal plane (Bambu: "slope angle to the horizon"; Prusa:
"measured from the horizontal plane"). Cura measures from the vertical and does not transfer as is.

| Feature | Rule | Source | Fetched? |
|---|---|---|---|
| Overhangs | "The default threshold angle is 30 degrees. For most materials, this is a safe angle to print without support." Larger angle, more support. | Bambu wiki, Support | **fetched** |
| Overhangs (X2D) | The X2D 0.16 mm stock preset sets `support_threshold_angle` to 25; the 0.20 mm stock preset and the 0.20 template set 30, as the wiki says. So the stock value depends on the layer height preset. | local profiles (§1.4) | measured |
| Support removal | With the body filament as the interface, top Z distance "not ... 0 but about 0.2, or the support structure will be really hard to remove". Remove supports within 2 hours. | Bambu wiki, Support | **fetched** |
| Supports | "Support on build plate only" is "a quick way to remove excess supports, especially on organic shapes"; check the preview. Contact Z distance of 50–75% of the layer height "seem[s] to work well". | Prusa KB, Supports | **fetched** |
| Tall, thin parts | "A taller part with a smaller footprint usually needs a wider brim"; Auto brim weighs shape, filament and speed. Brim settings "are all per-object parameters". | Bambu wiki, Auto brim | **fetched** |
| Tall, thin parts | Slow down as height grows; print several copies so each layer cools. No sourced height-to-base ratio found. | Prusa forum threads via search | **snippet** |
| Thin walls, text, logos | Arachne "automatically widens or thins perimeters as needed"; default in PrusaSlicer since 2.5.0. Some users with a 0.6 nozzle saw gaps (comments, anecdotal). | Prusa KB, Arachne | **fetched** |
| Seams | Nearest or Aligned for sharp corners; Random viable for smooth cylinders; Rear for parts shown in one orientation; scarf joints help smooth surfaces, not sharp corners. | Prusa KB, Seam position | **fetched** |
| Silk PLA | Outer wall 40–60 mm/s, try 50; turn on "Don't slow down outer walls" with "Consistent Surface"; 0.16 mm layers; Archimedean Chords or Concentric top; nozzle about 235 °C (range 210–240). 0.6 and 0.8 nozzles not recommended. Print the display surface upright. | Bambu wiki, Printing with silk filaments | **fetched** |
| Large flat parts (warping) | A brim keeps edges down; materials that shrink (ABS) need a wider one. Brim ears exist for corners. | Bambu wiki, Auto brim (**fetched**); Brim ears (**snippet**) | mixed |
| Filament tuning order | Temperature, max volumetric speed, pressure advance, flow ratio, retraction. | OrcaSlicer calibration guide | **fetched** |

**Transfer notes (K10).** The Prusa seam and Arachne rules name PrusaSlicer options. Bambu Studio
has options of the same names (`seam_position`, `wall_generator = arachne`), and both slicers come
from the same Slic3r line. That makes the port likely, not proven: the option names match, but I
did not compare the code. The silk rules are Bambu's own and name Bambu Studio menus, so they
transfer to the X2D as written, except that the page is under the X1 manual.

## 4. UI patterns for config diffs and accept or reject

| Pattern | Source | What it does | Fetched? |
|---|---|---|---|
| GitHub suggested changes | GitHub Docs, "Incorporating feedback" | A reviewer proposes an edit inside a comment. The author picks **Commit suggestion**, or **Add suggestion to batch** then one commit. The suggester becomes co-author. | **fetched** |
| Terraform plan | HashiCorp docs, `terraform plan` | `+` create, `-` destroy, `~` update in place, `-/+` replace; a summary line "Plan: 2 to add, 1 to change, 2 to destroy." A saved plan (`-out`) is applied later; re-check before applying. | **fetched** |
| Renovate | docs, configuration options | `dependencyDashboardApproval`: "Controls if updates need manual approval from the Dependency Dashboard issue before PRs are created." The PR body table (`prBodyColumns`) was not reached. | **fetched** (part) |
| PrusaSlicer Compare presets | Prusa KB | A side-by-side view of two presets' differences. | **fetched** (one paragraph) |
| OctoPrint PrintJobHistory | wiki | A "compare job slicer-settings" view is listed as a future idea only. | **fetched** |

## 5. Sources not reached

- PrusaSlicer's INI format documentation; Printables print profiles; 3DPrinterOS; Obico's print
  history.
- Bambu wiki pages for seams and for model warping (the URLs I tried returned 404).
- A sourced height-to-base ratio for tall parts (none found).
- Renovate's `prBodyColumns` text (the page is 382 KB; I read two thirds of it).

## 6. Source list

Fetched:

1. OrcaSlicer repo, `.claude/skills/orca-profiles/SKILL.md`, `references/process-profiles.md`,
   `references/validation.md`, `scripts/profile_library.schema.json` (github.com/SoftFever/OrcaSlicer, via `gh api`).
2. Bambu Studio wiki home: https://github.com/bambulab/BambuStudio/wiki
3. Bambu wiki, Support: https://wiki.bambulab.com/en/software/bambu-studio/support
4. Bambu wiki, Auto brim: https://wiki.bambulab.com/en/software/bambu-studio/auto-brim
5. Bambu wiki, Printing with silk filaments: https://wiki.bambulab.com/en/x1/manual/printing-with-silk-filaments
6. Prusa KB, Seam position: https://help.prusa3d.com/article/seam-position_151069
7. Prusa KB, Arachne: https://help.prusa3d.com/article/arachne-perimeter-generator_352769
8. Prusa KB, Supports: https://help.prusa3d.com/article/supports_1698
9. Prusa KB, Compare presets: https://help.prusa3d.com/article/compare-presets_301482
10. Moonraker history API: https://moonraker.readthedocs.io/en/latest/external_api/history/
11. OctoPrint PrintJobHistory: https://github.com/OllisGit/OctoPrint-PrintJobHistory and its wiki page "Slicer-Settings"
12. Spoolman models: github.com/Donkie/Spoolman, `spoolman/api/v1/models.py` (via `gh api`)
13. SimplyPrint print history: https://simplyprint.io/features/print-history.md
14. OrcaSlicer calibration guide: https://www.orcaslicer.com/wiki/guides/calibration_guide.html
15. GitHub Docs, suggested changes: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/incorporating-feedback-in-your-pull-request
16. Terraform plan: https://developer.hashicorp.com/terraform/cli/commands/plan
17. Renovate configuration options: https://docs.renovatebot.com/configuration-options/

Snippet only:

1. OrcaSlicer "How to create profiles" (orcaslicer.com wiki, 404 on fetch).
2. Prusa compare presets "transfer the values from left to right" (search summary).
3. MakerWorld one-step printing blog and Bambu forum threads on print profiles.
4. Prusa forum threads on tall, thin prints.
5. Bambu wiki, Brim ears.
6. Silk PLA vendor and forum pages (Polymaker, Amolen, Bambu forum).
7. OrcaSlicer wiki calibration pages (search summary).
8. Obico OrcaSlicer guides (search results only).
9. Tom's Hardware brim article (fetched, but the body was cut off).
