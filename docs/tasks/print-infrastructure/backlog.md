# Backlog — the print line: config in, reviewed plate out

Loop: [`print-infrastructure.md`](../../../.claude/loop-prompts/print-infrastructure.md).
Done list: [`done.md`](done.md). How to feed it: [the loop README](../../../.claude/loop-prompts/README.md).

Goal: a new plate goes from a short YAML file to a sliced, previewed plate with filament
mapped to the loaded AMS trays — no hand edits, nothing only in someone's head, a picture to
look at, and a failure that names its cause.

## Open, in ROI order

Order within the list: a check that passes wrongly first, then a step done by hand on every
plate, then anything you can't see before sending, then config ergonomics.

1. **A `slice coaster` plate gets no minutes or grams.** The scripted full slice crashes on
   color plates, so minutes and grams only come from slicing in the Studio window by hand. (The
   bed picture is solved: since 2026-12-08 the command lays its pieces out apart and writes a
   bed map, so `print_review.py bed` and `footprints` draw it.) Find a headless route, for
   example slicing the tag-stripped copy the geometry check already slices and reading its
   `result.json`, and say on the page that the purge for the second color is not in it. Found on
   [brick-figures-1](../../design/plates/brick-figures-1.md), 2026-12-08, after Omar asked on the
   plate page why it had no picture.
2. **Studio says every `slice coaster` plate "has invalid config, load geometry data only".**
   Seen 2026-12-08 opening both [brick-figures-1](../../design/plates/brick-figures-1.md) and
   minis-01 with `bambu slice open` (Bambu Studio 2.8). The parts still load in their slot colors,
   so nothing prints wrong, but the plate's own settings are thrown away on open and Studio's
   are used instead. Find which member of the assembled 3MF (`threemf-assemble.ts`,
   `project_settings.config`) Studio rejects, and fix it so the plate opens with its settings.
3. **minis-04 no longer builds.** `bambu slice coaster docs/design/plates/minis-04.yaml` stops at
   bikar: "--format parts supports a flat slab with emboss relief only", because its frame coaster
   now carries a clause the color split refuses. Either drop the clause in the bikar source or
   move the plate to `slice compose` one color at a time. Found 2026-12-08.
4. **A plate-packing skill: try layouts, measure the empty bed, keep the best.** Lay a plate's
   pieces out several ways, measure each with `python3 tools/plate_grade.py --fill`, and keep
   the fullest that still slices clean. Worth less since D-098 (2026-10-04): the fill bar is 0,
   so packing no longer decides whether a plate is production; it now saves time and filament
   per print, and nothing more. Packing by hand has come up once (sheets-04d, rows), so per
   the [skill precedent](../../design/process/dsl-extension-skill-evaluation.md) a second plate
   that wants packing comes before the skill. Session task board, 2026-10-03.
- **Status reads: leftovers from #1081's review.** In `tools/bambu/src/backends/mqtt.ts` and
  `tools/bambu/src/commands/status.ts`, to ride with the next change there:
  - A full report is one with both `gcode_state` and `subtask_name`. That is checked on the X2D
    printing and just after a print (FINISH), not after a power-on with no job yet. The first
    status read after the next power-on: if it fails with "no full report", look at whether the
    answer leaves out `subtask_name`, and key the rule on what it does carry.
  - A small push that carried both fields could end the wait before the full answer; none was
    seen in two captures (16 messages, all full).
  - `status monitor` tells a fatal error from a slow one by its wording, and Ctrl+C can take up to
    17 s to stop it.
  - **Do first:** a read can still hang forever. The connected check passes (nothing runs between
    it and the publish), but a client that closes while the publish is in flight never calls the
    publish callback, and the 15 s deadline is only checked after that callback. Race the publish
    against the deadline.
    `publishRequest` (pause, resume, stop, options) has the same hang and no connected check.
  - `isFullReport` counts a field as present whatever its value, so a `gcode_state` of null or
    "" counts.
  - The finish-report fixture has the same field names as the mid-print one, and its test sets
    every value to 0, so it doesn't prove the job name is kept. Save the values too, or test the
    `subtask_name` value directly.
- **Print review renumbering: leftovers from #1083's review.** In `tools/print_review.py`, where
  it matches the bed map's rows to the 3MF's object ids (`renumbered`). Accepted in the review of
  #1083 (2026-12-12), to ride with the next change to print_review renumbering.
  - When a 3MF object has no name, `bed` stops with an error. It should fall back to naming the
    object by its id.
  - Object names read from `Metadata/model_settings.config` are not XML-unescaped, so a name with
    `&` or `<` in it won't match its row.
  - The `<object id="N">` match is exact text, so a different attribute order or an extra
    attribute stops it matching.
  - The coaster shortcut path skips the `#k` copy order, so copies of one piece may not be
    numbered in the order their `#k` gives.

- **A print watched from start to finish can be listed as not watched.** `watchedRuns` in
  `tools/bambu/src/timed-prints.ts` starts a run only on a print-log row at layer `0/`. The first
  `watching` row can still show the previous print's last layer (garland-sara-2's first row says
  368/368, balloon-names-1's says 297/297), so the whole run is missed. No order plan changes today.
  Done when a run whose first row is stale still counts from its first `printing 0/…` row, and a
  `printing` row after a stall still starts no run, with a test for each. Don't edit the log row: it
  is the printer's own record. Found in the review of #1122 (2026-12-24), outside its diff.

- **The pre-send `reach` check fails when the first `python3` has no Pillow.**
  `.claude/skills/send-plate/plate-checks.yaml` runs `reach_check.py` with a bare `python3`. In a
  shell where that is Homebrew's Python 3.14 (no Pillow), it stops at its `print_review` import, and
  the send refuses with `✗ reach` though the plate is fine (garland-lana-yara, 2026-12-24; it passed
  under the conda Python). The check draws nothing: it needs only `plate_objects`, but
  `tools/print_review.py` imports PIL at the top. Move `plate_objects` to a module that imports no
  PIL, as `tools/piece_grams.py` is, or import PIL only where `print_review.py` draws.
  Done when `reach_check.py` passes under a Python without Pillow, with a test.
  The check is a gate's script, so a change to it needs Omar's sign-off.

## Waiting on Omar

- **The bed-face slits: bedface-5's pieces wait to be judged.** bedface-1's preset was no cleaner
  in print than stock, bedface-2's rings moved the slits without closing them, and bedface-3's gold
  plate left fewer slits but the plate is out. [bedface-4](../../design/plates/bedface-4.md) found
  the fill pushed 55% into the wall leaves fewer slits than 30%, and 10% more first-layer plastic
  helps a little, with every piece still slit. [bedface-5](../../design/plates/bedface-5.md)
  printed in green on 2026-10-14: 75% and 100% into the wall, and 55% and 75% with the extra
  plastic. Its "After the print" rows need Omar's hands on the twelve pieces. Also still
  unanswered: bedface-2's rows 2 and 3 (`R` beside `F`, `FC1 1E` in `S` and `R`),
  and from bedface-1: round the carved letters (FC1 vs 4GH), how FC1 1A and 1C felt, and whether
  the kites stay in upside down. Found by the bedface-1 judging, 2026-10-11.
- **Two of the print review's six calls**, in
  [print-review-design.md](../../design/printing/print-review-design.md) §9: one queue for every
  plate (call 1) and the scoring weights (call 4). Call 6 (does a recipe change void a yes) was
  decided 2026-10-03 as D-097. Calls 2, 3 and 5 are tick boxes on the plate pages and sit in the
  [coaster-pipeline backlog](../coaster-pipeline/backlog.md)'s owner-gated list.
- **A send button on the hub's plate queue.** The queue is on the page and read-only (3d-model-hub
  #9). The send still happens by hand with `bambu print send`, which asks before it sends. A send
  button needs its own confirmation step, and it waits for two things: prints resuming (on hold,
  Omar 2026-09-30) and Omar saying how that confirmation should work. Found by hub step 3,
  2026-09-30.

- **Hub step 1: run the live printer reading on the hub page.** The read is built; running it is
  Omar's step, listed under "Things only you can do" on the
  [2026-09-29 open-calls page](../../working-model/feedback-requests/2026-09-29-open-calls.md).
  The hub's printer reading is read-only, trays and status with no send (D-111). The tray list
  for the Lab and the print-time color match both reuse this read, so they have nothing to serve
  until it runs. On macOS the background `node` may also need allowing under Local Network
  settings. From the session task board, 2026-11-02.

## Found elsewhere, maybe this loop's

- `layout report` production metrics for the tile wall (W3): plates at the declared bed size,
  spool count, calendar estimate —
  [`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §7.1. Not coaster work; take it only if a
  plate-count report for coasters needs the same code. Moved from
  [`../../working-model/backlog.md`](../../working-model/backlog.md) §6.2 on 2026-09-25.
