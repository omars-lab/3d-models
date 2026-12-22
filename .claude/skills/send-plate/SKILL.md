---
name: send-plate
description: Send one approved plate to the Bambu X2D end to end — check Omar's approval on the plate page, slice if needed, check the printer is idle, match the filament, look at the bed photo, send, and log the send on the page. Use for "send it", "print this plate", "send sheets-04b", "start the print", "reprint minis-03", right after Omar approves a plate in chat, and for "print this Lab design", where each design color is mapped to a loaded tray (and a missing one asked about) before any plate goes out. Not for deciding which plate to print (prioritize-prints), planning a new model's print (print-model), or a person walking a print at the machine (guide-print).
---

# send-plate — one approved plate, from page to printer

The checks that must never be skipped live in `bambu print send` itself
([`send-gate.ts`](../../../tools/bambu/src/send-gate.ts)): it refuses a plate whose page has no live
approval, and a printer that is busy or will not say its state. This skill puts the rest in order
and does the part only eyes can do: looking at the bed. The rules come from
[D-093](../../../docs/working-model/decisions-log.md).

**One approval covers one send.** The approval is a row in the page's `## Approvals` table
([D-096](../../../docs/working-model/decisions-log.md)): Omar's tick on the page, or his yes in
chat, written there by `.claude/skills/manage-approvals/scripts/plate_approve.py` with the date, his words and the recipe
iteration it covers (D-097).
Sending spends it: the row's `Spent by` gets the send's date. The table keeps every yes and the
timeline every send, so together they are the record of each approved reprint. A plate that
already went out needs a new yes, even when the last one was yesterday.

**Except a production plate** ([D-095](../../../docs/working-model/decisions-log.md)): it has a
standing approval, so it goes out again with no new yes. The CLI checks it live, through
`.claude/skills/manage-approvals/scripts/plate_approve.py --status`: the prints must still show production and the recipe must match the page's
`recipe_hash`. If either fails, the plate is back to one yes per send. Every plate today is an
experiment.

Run every `bambu` call from the main checkout (the vault), with the node 22 PATH, so it reads the
pages Omar ticks in Obsidian: `tools/bambu/bin/bambu …`.

## From a Lab design

A design from the Lab comes in colors, not plates. Each color becomes its own one-color plate
(call 16), and each send names the color it prints in (call 18). Before any of them goes out, map
the colors to the loaded trays, so a missing spool is a question now and not a plate printed in
the wrong color later ([the design](../../../docs/design/coaster/print-time-color-map-design.md#3-who-owns-the-mapping-and-where-the-code-lives),
Omar's call 19). The script never sends and never changes a printer setting; the only printer call
it makes is the tray read, and with `--trays <file>` it makes none.

1. **Map.** `python3 .claude/skills/send-plate/scripts/color_map.py plan <pieces.bkr> --name <prefix>`
   (any other `bambu plates by-color` option goes through as well, and BIKAR_DIR is set as for
   any by-color run). It writes one recipe per color and `color-map.json` beside them in `build/`.
   A color that matched a tray, or matched one running low, needs no question; the low one is
   noted on its page.
2. **Ask, one color at a time.** For each `ASK` row, ask Omar with AskUserQuestion: the question
   text, and the options the row lists (load it now, load it before that plate's send, use the
   nearest tray, a pick between two close trays, or stop), each with what it means. Never pick
   for him. Record each answer before asking the next:
   `python3 .claude/skills/send-plate/scripts/color_map.py answer <color-map.json> <plate> <answer>`.
   "Load it now" reads the trays again and maps every color again, since loading one spool can
   unload another, so look at the new questions before going on. "Stop" ends it: nothing more is
   mapped and no page is written.
3. **Pages.** `python3 .claude/skills/send-plate/scripts/color_map.py pages <color-map.json>`
   writes a color block on each plate page whose recipe is the one mapped: the designed color, the
   tray it prints from and that tray's hex, why, and the `--color` its send takes. Then it checks
   the map plate by plate (`check`, below) and lists each send's `--color`. A plate with no page
   yet is listed, not made: a page needs a slice first (steps 1 and 3 below).
4. **Each plate, one send.** From here each plate is an ordinary send. Its yes names the color
   (`plate_approve.py … --approved --color "<the tray's hex>"`, step 2), and the dry run and the
   send pass the same `--color` (step 4). The send reads the trays again; the map is a plan.

### Scripts — when to use each

| Script | What it does | When to use it | Command |
|---|---|---|---|
| `scripts/color_map.py plan` | Runs `bambu plates by-color` and `bambu filament map`, writes `color-map.json` beside the recipes, lists one question per color with no tray | A Lab design is to print, before any of its plates is approved or sent | `python3 .claude/skills/send-plate/scripts/color_map.py plan <pieces.bkr> --name <prefix> [--trays <file>]`, or `plan --by-color <by-color.json>` for a by-color run already made |
| `scripts/color_map.py answer` | Records Omar's answer to one color's question; `load` reads the trays and maps every color again | After each AskUserQuestion answer, one at a time | `python3 .claude/skills/send-plate/scripts/color_map.py answer <color-map.json> <plate> <tray\|runner-up\|nearest\|load\|later\|stop>` |
| `scripts/color_map.py pages` | Writes the color block on each mapped plate page, checks, and lists each send's `--color` | Every question is answered | `python3 .claude/skills/send-plate/scripts/color_map.py pages <color-map.json>` |
| `scripts/color_map.py check` | The design's §10 check, plate by plate: one row per color, each `--color` the hex of its tray, no tray shared unless Omar chose "use the nearest" | Before the sends, or after anything changed the map or the pages | `python3 .claude/skills/send-plate/scripts/color_map.py check <color-map.json>` |
| `scripts/color_map.py --self-test` | The §10 pass case (pink and black loaded, gold loaded on the ask) and fail case (gold and tan, one gold tray), on made-up trays, no printer | After changing the script; `make validate-prints` runs it | `python3 .claude/skills/send-plate/scripts/color_map.py --self-test` |
| `plate-checks.yaml` + `bambu plate-checks` | The checks every plate must pass before a send, one per past mistake; `print send` runs them, dry run too, and refuses on any `✗`. `verify` checks the list itself | Any send runs them; run `run` alone to check a plate early; add an entry when a new mistake gets a script | `tools/bambu/bin/bambu plate-checks run build/plates/<name>.plate.3mf`; `tools/bambu/bin/bambu plate-checks verify` (`make validate-plate-checks`) |
| `scripts/reach_check.py` | For each piece taller than 20 mm, reads what the sliced G-code lays on the first layer (walls, support bases, brim) and how far the piece reaches past that outline, seen from above; fails over 13 mm. The `reach` plate check | Every send runs it through `plate-checks.yaml`; by hand on a fresh slice of a tall, top-heavy piece (a standing letter, a figure) before asking for a yes; `--all` prints every piece | `python3 .claude/skills/send-plate/scripts/reach_check.py build/plates/<name>.plate.3mf [--all]`; tests: `--self-test` (`make validate-prints`) |

`--trays <file>` takes a saved `bambu filament --json` in place of the printer, for testing or
for planning against trays read earlier; the map then says where its trays came from.

## 1. Find the plate

The plate is `docs/design/plates/<name>.yaml`, its page is `docs/design/plates/<name>.md`, and the sliced file is
`build/plates/<name>.plate.3mf`. No page means no send: the page is where the yes lives.

## 2. The approval

Ask the tool, which reads the table the way the CLI will:
`python3 .claude/skills/manage-approvals/scripts/plate_approve.py docs/design/plates/<name>.md --status`.

- **Live:** `approved on <date> (…), for its first send` or `for send N`: an `approved` row with
  `Spent by` empty. Go on.
- **Ticked, not recorded:** the Approve box is ticked but no open row backs it. Read the tick back
  first (`plate_approve.py <page> --approved --by "Omar, tick on this page"`), ship it as below,
  then go on. A tick left over from a send made outside the CLI is the case this catches: if the
  timeline shows a send after the last row, ask him whether the tick is a new yes before you
  record it.
- **Standing (production only):** the dry run's `✓ approval: standing approval: …` line. Go on;
  the send leaves the box alone and logs a `sent` row that names the standing approval. A
  `no standing approval:` reason on a refusal means the plate slipped or its recipe changed: say
  which, and ask Omar for a yes for this send, or grade it (grade-plate).
- **Omar said yes in chat for this plate, this send:** write it down before anything else. On a
  branch off `origin/master`:
  `python3 .claude/skills/manage-approvals/scripts/plate_approve.py docs/design/plates/<name>.md --approved --by 'Omar, in chat: "<his words>"'`.
  When his yes names the color (a one-color plate), add `--color "#RRGGBB"`: the send then
  refuses any other `--color` on that yes.
  It adds the row, sets `stage: approved` and leaves the box unticked. Ship it (PR, merge), then fast-forward the vault (`git -C <vault> merge --ff-only origin/master`)
  so the CLI reads it. His yes must name this plate. A general "go ahead" from earlier in the
  session does not cover a plate he has not seen.
- **Spent or missing:** stop. Say which, quoting the CLI's `✗ approval:` line, and ask him to tick
  the box or say yes.

Never write a yes he did not give. A plate whose last print showed the setup was wrong gets its
fix first and a new yes after.

## 3. Slice, if needed

If the `.3mf` is missing, or made from an older recipe, slice it again with the verb the recipe names in its header (`bambu slice compose docs/design/plates/<name>.yaml`, or
`slice sheet` for a sampler sheet), then
`bambu validate sliced build/plates/<name>.plate.3mf`. A slice that changes the plate's minutes,
grams or picture goes on the page as a `sliced` row. A recipe change resets the approval
([D-097](../../../docs/working-model/decisions-log.md)): record it with
`plate_approve.py <name> --iterate` (manage-approvals skill), ship it, and ask Omar again. A
comment-only edit is not a change, so a reprint as-is keeps its yes.

The slice verbs write the recipe's hash beside the `.3mf` (in its `.warnings.json`), and the send
compares it with the recipe now: `✗ slice` means the recipe changed since, or the slice predates
the check, and either way it gets sliced again. A `.bkr` edited in bikar under the same recipe is
not caught, so after a bikar change, slice again by hand.

A slice is made for one build plate, and the plate type changes the G-code itself: the bed
temperature, and on the X2D a first-layer offset only the Textured PEI Plate gets. The slice verbs
take the plate Bambu Studio is set to, or `--plate-type textured_plate` (and the like) when you
name it; the log says which (`plate type: Textured PEI Plate (…)`). When the plate on the bed
changes, slice again: a slice made for another plate is refused at the send, and a slice made
without a plate type is refused too. sheets-04b went out sliced for a Cool Plate with a Textured
PEI Plate on the bed, and the X2D paused it at layer 0 with 0500-8051
([the issue](../../../docs/issues/sliced-for-wrong-plate.md)).

## 4. The printer, the filament, the bed

1. `bambu status show`: the printer is idle (IDLE, FINISH or FAILED) and nothing is mid-job.
   `bambu storage show`: a storage card is in and has room, since the upload writes to the card.
   No card is Omar's to fix at the printer (the sheets-04b send, 2026-10-03). Old plates can come
   off with `bambu storage list` and `bambu storage rm <name>`, which deletes from his printer, so
   ask him first.
2. `bambu filament-sync --plate build/plates/<name>.plate.3mf`: the plate's colors match loaded
   trays. A mismatch is Omar's to fix at the AMS; say which tray needs which spool. Every
   one-color plate's color is picked at the send (call 18): its recipe names no color, so pass
   the color Omar named with his yes, `--color "#RRGGBB"`, on the dry run and the send alike, and
   the dry run's `color:` line and tray match show which spool it took. A yes recorded with
   `--color` covers that color only, and the send refuses another. With neither `--color` nor
   `--ams-mapping`, the send refuses a one-color plate, dry run too, rather than print it in the
   slice's own color (Studio's default green). Two exceptions go out without it: a multi-color
   plate (phones-01) matches its list tray by tray, and a frozen production plate that still
   fixes its color (phones-02, D-095) goes out in that color.
3. `bambu print send build/plates/<name>.plate.3mf --dry-run`. Every line must be green:
   `✓ approval`, `✓ printer`, `✓ plate`, `✓ nozzle`, `✓ slice`, `✓ storage`, the warnings sidecar, the
   filament plan. It saves a bed photo under `.bambu/bed/` and prints its path (or take one with
   `bambu bed photo <name>`). The `plate:` line compares the plate the slice is for with the one
   the printer reports. `⚠ plate` means the printer named a plate id we have not matched yet, or
   none: the photo settles it in the next step. The `nozzle:` line compares the nozzle sizes the
   slice was made for with the ones fitted; `✗ nozzle` means slice again. The `bed:` line is `✗`
   on this first dry run, because nobody has looked at the photo yet.
   It also runs the **plate checks** (`plate-checks.yaml` beside this file): one line per past
   mistake a script can catch, e.g. `✓ ledge` (split-06's bitten pin ledges) and `✓ sliced`
   (minis-05's second bed). Any `✗` refuses the send, a check that cannot run is a `✗`, and no flag
   skips one. Fix the plate, or the list (`make validate-plate-checks`). To run them alone:
   `bambu plate-checks run build/plates/<name>.plate.3mf`.
4. **Open the photo and look, then write down what it shows.** Say what is on the bed: empty or
   not, the build plate seated or not, and which plate it is (the Textured PEI Plate is gold and
   grainy; Omar's glacier plate, from 2026-10-07, is smooth light blue with a honeycomb strip on
   its right edge). The printer reports both as P0101, so only the photo tells them apart. For
   the glacier plate, see [a non-Bambu plate](#a-non-bambu-plate-the-glacier) below before going
   on. Then record it, since the send refuses without it:
   `bambu bed verdict <name> --plate-type <the plate you saw> --bambu-plate --by "Claude, opened the photo" --clear --seated`,
   with `--non-bambu` in place of `--bambu-plate` when the plate is not Bambu's own (the glacier),
   or `--no-clear` / `--no-seated` with a `--note` saying what is wrong. The verdict must say one
   of the two: a verdict that was silent on it once read as a Bambu plate and left the glacier's
   checks on (sld-1, 2026-10-07), so `for-bed` and the send now refuse one.
   Anything left from the last print, or no plate, or no photo at all: stop and ask Omar to clear
   or check the bed in person. Never send on a photo you did not open, and never write a verdict
   for one.
5. **Set the plate switches to fit that plate:** `bambu options for-bed <name> --yes`. It reads
   the verdict you just wrote and switches Foreign Object Detection and Type Detection off for a
   non-Bambu plate, on for a Bambu one, then reads each back (`✓`). It sends nothing when they
   already fit. Omar made this standing on 2026-10-07 ([D-108](../../../docs/working-model/decisions-log.md):
   "can you do this automatically per our skill? when you look at plates pre print"), so it needs
   no ask; it covers these two switches only. The printer takes one connection at a time, so if
   Bambu Studio is open, quit it first (`osascript -e 'tell application "BambuStudio" to quit'`),
   then take a screenshot to catch a save prompt. A `✗` read-back: stop and tell Omar.
6. **Run the dry run again** with `--no-bed-photo` (a new photo would need a new look). The `bed:`
   line must now be `✓`, and so must the `options:` line, which holds the two switches against the
   plate the verdict saw.

### A non-Bambu plate (the glacier)

sld-1 went out on the glacier plate (2026-10-07), sliced for Textured PEI, and the X2D stopped
before the first layer twice: first "foreign objects detected on heatbed" (0500-806E) on an empty
plate, then "the print plate marker was not detected" (0500-8062). It ran as soon as Omar put the
gold plate in. What to do instead, from
[the plate research](../../../docs/research/2026-10-07-third-party-plates.md#recommendation):

1. **Slice it as Smooth PEI:** `--plate-type hot_plate` ("Smooth PEI Plate / High Temp Plate").
   Not Textured PEI: the X2D's start G-code lowers the nozzle 0.02 mm for Textured only, which
   squashes the first layer on a smooth plate. Bambu's PLA profile keeps the bed at 55 °C.
2. **Record the bed verdict for that plate:** `--plate-type hot_plate --non-bambu`, with a
   `--note` that names the glacier plate. The printer still reports P0101, which we also read as
   Textured PEI; the dry run's `plate:` line then shows `⚠ … the bed verdict decides: it saw a
   High Temp Plate` instead of refusing. With no verdict, or one that saw Textured, it still
   refuses.
3. **Switch the printer's two checks off with `options for-bed` (item 5 above).** Foreign Object
   Detection and Type Detection must be off for this plate, or the X2D stops before layer 0.
   `for-bed` reads `--non-bambu` off the verdict and switches both off (D-108). Both are
   printer-wide, so they stay off until the next send's `for-bed` sees a Bambu plate and switches
   them back on. The rest of the checks stay on; the walk-through is in the
   [printer setup skill](../setup-bambu-x2d/SKILL.md#build-plates-and-print-options).

What the send checks on its own, and why there is no git hook for it:
[the issue](../../../docs/issues/sliced-for-wrong-plate.md#checked-before-every-send).

## 5. Send

`bambu print send build/plates/<name>.plate.3mf --record --yes`. Pass `--yes` only after steps
2 to 4 are all green in this run. The CLI checks the approval, the printer, the plate, the nozzles
and the bed verdict again on its own. It takes no new photo: it reads the newest one, which must
be under 30 minutes old and carry a verdict for those exact bytes.

When it goes through, the CLI rewrites the page in the vault through `plate_approve.py --sent`:
the open row's `Spent by` becomes `sent <today>`, the box unticked, `stage: sent`, and a dated
`sent` row on the timeline naming the approval it spent. It also rewrites the plate queue in
`docs/design/plates/README.md`, since the queue ranks by stage. Ship both: copy the page and the
README into a work branch off `origin/master`, PR, merge, then put the vault's copies back to the
merged ones (`git -C <vault> checkout -- docs/design/plates/<name>.md docs/design/plates/README.md`
only after `git diff` shows they match) and fast-forward. A README left changed in the vault stops
the next fast-forward, for this session and for any other working in the vault. The `--record` draft stays in `.bambu/records/` until the pieces are judged.

It also writes the send's `sent` row into the plate's print log
(`docs/design/plates/print-logs/<name>.md`), through the monitor-print skill's
`print_monitor.py --sent`: each tray it fed, the tray's color and the slice's grams for it. The
shelf (`bambu shelf show`) takes those grams off the spool when the print ends, so ship the log
with the page. The dry run's `sent row:` line shows the row first. A `⚠ sent row:` line means
one tray could not be named and no row is written: the print will show on the shelf as not
counted. Say so in the report, and write the row by hand with
`print_monitor.py <name> --sent <hex> <tray> <grams>` if Omar wants it counted.

If the send is refused, or a permission check denies the call, report it as it came. Never retry
another way and never send from Bambu Studio for him.

## 6. Watch it

Right after the send goes through, hand the print to the
[monitor-print](../monitor-print/SKILL.md) skill: start its script in the background, start its
watcher agent, and go back to other work. The script writes the printer's state into the plate's
print log, checks the print is still moving and takes a chamber picture every 10 minutes; the
watcher looks at each picture, comes back only when something needs Omar or the print is over,
and puts a small timelapse and the finished plate on the page. A send with no watch after it is
not finished.

## 7. Report

In plain words: what was sent, the bed as the photo showed it, the printer state after the send,
the minutes and grams, that the monitor is watching it, and that the approval is spent, so a
reprint needs a new yes.
