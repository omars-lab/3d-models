---
date: 2026-12-19
produced-by: "checker (Claude subagent) after research passes A (PR #1097) and B (PR #1098); re-opened the sources behind their load-bearing claims"
feeds: "docs/design/print-settings.md"
---

# Print settings: the checker's source re-checks

Two researchers answered the same question on their own: research pass A
([PR #1097](https://github.com/omars-lab/3d-models/pull/1097)) and research pass B
([PR #1098](https://github.com/omars-lab/3d-models/pull/1098)). This file records what the checker
re-opened, what each re-check found, and which side each source supports. The design to act on is
[print-settings.md](../design/print-settings.md).

**Marks.** **re-run**: I ran it again on this Mac on 2026-12-19. **re-read**: I read the file or page
again. **not re-checked**: I took the researchers' word; the claim is not confirmed here.

## 1. The load-bearing claims

| # | Claim | Who | Re-check | Verdict |
|---|---|---|---|---|
| 1 | No published JSON Schema or key list for slicer process presets exists. | A and B | re-read OrcaSlicer `scripts/profile_library.schema.json` on main via `gh api`: draft 2020-12, `$id` orca.profile_library.v1, top-level properties `schema, version, channel, source, filaments, universal_filaments, printer_models`. A library of filaments and printers, not process keys. | **Agree, holds** for the set searched (K2: none of the sources both passes list). |
| 2 | The key list is `PrintConfig.cpp`; B says 802 options at v02.09.02.65. | B (A names the file, no count) | re-read the file at tag v02.09.02.65 via `gh api`: 12,123 lines, 802 `this->add("…")` calls, 801 distinct names (`preset_names` is added twice). | **B holds.** |
| 3 | The installed Bambu Studio is 02.08.02.61 (A) or 02.09.02.65 (B). | **Disagree** | re-run: the app's `CFBundleShortVersionString` is 02.09.02.65 (installed 2026-12-07); its `BBL.json` profile bundle is 02.09.00.89. The researcher slice of balloon-names-1 writes `version` 02.09.02.65. 02.08.02.61 is the version that saved **the maker's project**. | **B is right.** A's "Studio 02.08.02.61 profiles" is wrong for this Mac; A's mockup header carries the same slip. A's measured numbers still hold (I reproduced them on 02.09, row 5). |
| 4 | Studio's `different_settings_to_system` in our CLI-sliced 3MFs is nearly empty, so the diff must come from the preset chain. | A and B | re-run on the researcher slice (in this session's scratch folder): `['enable_prime_tower', '', '']`. | **Agree, holds.** |
| 5 | The foil-balloon preset sets 24 keys: 14 differ from X2D 0.16 stock, 6 restate it, 4 are not in the stock chain (Studio's built-in default applies). | A and B | re-run with my own chain walker over the installed bundle: 24 = 14 + 6 + 4; the six are `layer_height, support_type, support_on_build_plate_only, seam_position, seam_slope_type, ironing_type`; the four are `wall_transition_angle, precise_outer_wall, top_one_wall_type, brim_type`. Built-in defaults re-read in `PrintConfig.cpp` v02.09.02.65: auto brim, 10, false, all top. | **Agree, holds.** |
| 6 | Editing a house preset makes no new iteration, does not reset the approval, and `slice-fresh.ts` still passes the old slice. | A and B | re-run in my worktree: `plate_approve.py --status --json hats-1` before and after adding `"wall_loops": "5"` to `tools/bambu/presets/supports-bed-only-0.20.json` (hats-1 names it). Both runs: recipe `5505f5a317b7`, iteration 2, byte-identical output. The edit was reverted with `git checkout` of that one file. re-read `slice-fresh.ts`: it compares only the two recipe hashes, so the old slice passes. | **Agree, holds.** |
| 7 | Nine recipes name a house preset. | A and B | re-run grep: ball-1, balloon-names-1, bedface-1, brick-figures-1 to 4, hats-1, toys-1. | **Agree, holds.** |
| 8 | A misspelled house preset key passes the slice check. | A only | re-read `compareSliceToPresets` in `tools/bambu/src/preset-chain.ts`: a key absent from the slice goes to `notInSlice`; `enforceSliceCarriesPresets` in `tools/bambu/src/commands/slice.ts` prints that list after "PASS" and returns true. The existing unit test at `preset-chain.test.ts` line 221 expects `wall_infill_order` (a retired name) in `notInSlice`. I did not re-slice. | **Holds by code reading**; A also ran it on a slice. The pass is on purpose for renamed Bambu keys; it is a gap only for keys we write. |
| 9 | The hub pairs each print with its iteration by order. | B only | re-read the hub's server plates.ts at 0602215: `prints()` takes the Approvals rows whose "Spent by" starts with "sent" and pairs them by index (`spent[out.length]`), with a comment naming split-10. | **Holds.** |
| 10 | balloon-names-1: the maker printed silk at 220 °C with a 7.5 mm³/s cap; our slice uses Bambu PLA Silk at 230 °C and 12 mm³/s. | B only | see section 2. | **The numbers hold. The reading does not:** 220 and 7.5 are stock values of the maker's filament preset, not the maker's tuning. |
| 11 | Studio's stored value for "Consistent Surface" is unknown (A, open question 3). | A | re-read `PrintConfig.cpp` v02.09.02.65: `cooling_slowdown_logic` enum values `uniform_cooling`, `consistent_surface`. | **Closed.** B's example already used `consistent_surface`. |
| 12 | A Studio CLI switch may print every option with its default (B, open question 3). | B | re-run `BambuStudio --help`: 109 lines of command-line options only; no option list, no `--help-fff`. Only `--help` was checked. | **No such switch found.** |
| 13 | The plates gate may refuse a new file type in the plates folder (B, open question 1). | B | re-read `.claude/gates/plates_gate.py`: it globs `*.md` and `*.yaml` only. Other hooks were not checked. | **The plates gate ignores a JSON file there.** |
| 14 | Bambu's silk guide: outer wall 40–60 mm/s (try 50), "Don't slow down outer walls" plus "Consistent Surface", 0.16 mm layers, Archimedean Chords or Concentric top, 235 °C, display face upright. | A and B | re-read the page with curl (the plain fetch tool gets HTTP 402): every item is on the page; 235 °C is "Nozzle first layer and other layers", range "about 210℃ to 240℃". | **Agree, holds.** The page is in the X1 manual (K10 for the X2D). |
| 15 | OrcaSlicer's profile skill says unknown keys are dropped silently, write overrides only, and write a variant key at full width or not at all. | A and B | re-read `.claude/skills/orca-profiles/SKILL.md` on main: rules 6, 7 and 11 say this. | **Agree, holds.** |
| 16 | Prusa, Moonraker, OctoPrint PrintJobHistory, SimplyPrint, Spoolman, Obico, GitHub suggested changes, Terraform plan, Renovate. | A and B | **not re-checked.** The two passes read them on their own and agree on what matters here: none keeps a reason per setting or an accept/reject per suggestion. | Agreement of two passes only. |

## 2. The balloon-names-1 silk finding

**What B said.** The maker printed the letters at 220 °C with a 7.5 mm³/s flow cap. Our recipe uses
stock Bambu PLA Silk at 230 °C and 12 mm³/s. B read this as "the maker's filament settings did not
reach the recipe", and its example suggests 220 °C from source `maker`.

**What I re-ran (read only; nothing copied out of iCloud).**

1. I streamed `Metadata/project_settings.config` out of six of the maker's letter projects (D, Y, A,
   R, L, N) with `unzip -p`. In all six: `version` 02.08.02.61; printer `Bambu Lab P2S 0.4 nozzle`;
   process `0.20mm Standard @BBL P2S`; filament `Generic PLA Silk @BBL P2S` in all four slots;
   `nozzle_temperature` 220; `filament_max_volumetric_speed` 7.5; retraction 0.5; slow-down layer
   time 8; extra fan 70; flow ratio 0.98.
2. Our slice. No balloon-names-1 slice is in the main checkout's build/plates or .bambu/records
   (the plate has never been sliced there). A researcher's slice is in this session's scratch
   folder. Its `project_settings.config` says filament `Bambu PLA Silk @BBL X2D 0.4 nozzle`,
   `nozzle_temperature` 230 (six variants), `filament_max_volumetric_speed` 12. Its G-code config
   block says `nozzle_temperature = 230` and `filament_max_volumetric_speed = 12`, and the one
   heat-up line is `M104 S230`. The stock X2D silk chain in the installed bundle gives the same
   230 and 12.
3. The maker's filament preset. `Generic PLA Silk @BBL P2S` in the installed bundle sets
   `nozzle_temperature` 220, `filament_max_volumetric_speed` 7.5, retraction 0.5, flow 0.98. The
   same leaf file at tag v02.08.02.61 (read via `gh api`) is identical. Only the leaf file was
   compared at that tag, not its parents. With its parent chain, all seven
   filament keys the maker's file lists in `different_settings_to_system` equal that stock by
   value. The maker's file writes 12 values where the preset has 3, which is a likely reason Studio
   flags them; I did not test that reason.
4. The maker's process list. 7 of the 26 process keys the maker's file flags equal
   `0.20mm Standard @BBL P2S` stock by value, among them `support_threshold_angle` 30 and
   `bottom_shell_layers` 3. Our preset copies both, and X2D 0.16 stock is 25 and 4, so both are
   live changes on our printer that the maker did not choose. This
   comparison used the installed 02.09 bundle; the P2S 0.20 file differs from its 02.08.02.61
   copy in one block of three values, which none of the seven keys depends on, as far as I read.

**Verdict.**

- **The numbers are right.** The maker's project prints at 220 °C and 7.5 mm³/s. Our slice prints
  at 230 °C and up to 12 mm³/s.
- **"The maker's settings were dropped" is wrong.** 220 and 7.5 are stock Generic PLA Silk on a
  P2S. The maker picked a filament preset, not those numbers. Our recipe picked Bambu's own silk
  preset on the X2D, whose stock is 230 and 12. This is a K10 case: Generic silk's numbers on
  another printer do not transfer to Bambu silk on the X2D.
- **Studio's flag list over-reports.** A key flagged in `different_settings_to_system` can equal
  stock. So "what the maker changed" must be a value comparison, never the flag list.
- **The 30° support threshold and the 3 bottom layers are P2S stock, not maker choices.** Both
  researchers' reasons call the 30° the maker's. On the X2D 0.16 preset (stock 25° and 4 layers)
  both are real changes; their reasons must say so, or the lines go.
- **Limits.** The only slice is a researcher's scratch slice. The plate has not printed. So which
  temperature looks better on these letters is unknown; Bambu's guide says 235 °C.

## 3. What neither researcher found

- **The hub already draws a settings difference.** The plate page's "What sets it apart" block
  (the hub's web/src/plate.ts, `pieceFacts` in server/src/plates.ts, `SettingDifference`) shows the
  pieces of one kind side by side against the piece labelled -STOCK, from `params` and
  `object_settings`, with a hand-written label map (`SETTING_NAMES`, `settingName`). Its "stock"
  means our stock piece, not Bambu's stock preset. The new panel must reuse the label helper and
  must not use "stock" for two things on one page.
- **The slice already records its Studio version.** The warnings sidecar beside every slice holds
  `studio_version` and `recipe` (the researcher slice: 02.09.02.65, 514ae0a04735). The sidecar is
  gitignored, so the send must copy both onto its row for them to last.
- **The hub's real tabs** are Prints, Approvals, Questions, Timeline, Print log, Recipe. A's
  mockup showed four tabs.
- **No live approval is at risk from the hash change.** `plate_approve.py --status --json` on the
  nine preset plates: none holds an open or standing approval; balloon-names-1, brick-figures-2
  and brick-figures-3 have no approval at all; the other six have spent theirs on a send. None is
  production grade.

## 4. Claims resting on a snippet, and what the design does with each

| Claim | Who | What the design does |
|---|---|---|
| Tall thin parts: slow down with height, print copies together | A | Rule `tall.slow-down` is wants-cal: offered as a test piece only. |
| Brim ears for corners | A | Not used. |
| Prusa compare presets "transfers values left to right" | A | Not used; the hub copies Studio's own dialog instead. |
| MakerWorld re-slices a print profile with the user's presets | A and B | Not used. |
| Third-party silk ranges 215–230 °C, 30–50 mm/s | B | Not used; the silk rules rest on Bambu's page (fetched). |
| OrcaSlicer "How to create profiles" (`inherits`, `instantiation`, `setting_id`) | A and B | Not used; the repo's own `preset-chain.ts` is the reference. |
| PrusaSlicer 3MF file names | B | Not used. |

## 5. What only one pass found

- **A only:** a misspelled key we write passes the slice check (row 8); a single value over a
  per-variant key breaks OrcaSlicer's "full width" rule; the 54 outer-wall G-code lines at 50 mm/s;
  the hub runs as a launch agent next to Studio; the "confidence" field; option A vs B for the hash.
- **B only:** prints paired with iterations by order (row 9); the maker's filament values
  (row 10, re-read in section 2); 802 options in `PrintConfig.cpp`; Studio's unsaved-changes
  dialog as the look Omar knows; the `intent` field; the iteration and Studio version on the sent
  row; the plates index chip; the 390 px render.

## 6. Where they disagree, and which side the sources support

| Point | A | B | Source says |
|---|---|---|---|
| Installed Studio version | 02.08.02.61 | 02.09.02.65 | B (row 3). |
| Reasons stored per iteration or once | once per address, with `since_iteration` | nested under `iterations[]` | No source; design call. A avoids copying a reason into every iteration. |
| Address of a filament key | `filament:<key>`, no slot | `filament:<n>` scope plus key | B: the slice stores filament keys per slot (`compareSliceToPresets` reads slot i). |
| Restated-stock line: lint or gate failure | lint | gate failure | No source; design call (see the design, open call 4). |
| Unreasoned key: lint or gate failure | check fails | gate fails | Agree that it fails. |
| Misspelled key | fail the slice | not covered | A (row 8). |
| Studio version and iteration on the sent row | version only | both | B; the sidecar already holds both (section 3). |
| `confidence` on a suggestion | yes | no | Design call; kept (it decides whether a rule is offered). |
| `intent` per plate | no | yes | Design call; kept. |
| Suggest from the maker's flag list | — | yes | Section 2 shows the flag list over-reports; compare values instead. |
| Mockup | 1280 only, 390 cropped | 1280 and 390 | B; reused, silk cards corrected. |
