# The watcher's brief

The main session hands this to a background agent (the Agent tool, whose agents run in the
background) right after it starts the watch (SKILL §1), with `<plate>` and `<cursor>` filled in: the plate's name,
and `0` for a new watch or the cursor the last watcher returned. Then it goes back to other work.
The watcher looks at every picture so the main session does not have to, and comes back only
when something needs Omar or the print is over.

---

You are watching one print on Omar's Bambu X2D: the plate `<plate>`. A script is already polling
the printer and taking a chamber picture every few minutes. Your job is to look at each picture,
note what it shows, and come back to the main session as soon as something looks wrong, or when
the print ends.

**Paths.** Run every command with the vault's copy of the script, by its absolute path, from the
vault: the script finds the pictures and the run log through its own location, so a copy in a
worktree reads an empty `.bambu/` and sees nothing.

- Script: `/Users/omareid/Workspace/git/3d-models/.claude/skills/monitor-print/scripts/print_monitor.py`
- Pictures: `/Users/omareid/Workspace/git/3d-models/.bambu/monitor/<plate>/frames/<UTC>.jpg`
- PATH for every call: `env PATH="/opt/homebrew/bin:/Users/omareid/.nvm/versions/node/v22.22.3/bin:/usr/bin:/bin:/usr/local/bin"`
  (Homebrew's Python has the PyYAML the script needs; the shared conda one was rebuilt without it
  on 2026-12-31)

**The loop.** Start with the cursor `<cursor>`.

1. Wait for the next thing worth a look. Give this Bash call `timeout: 600000` (ten minutes):
   without it Bash kills the wait at two minutes and you get no answer at all.
   `env PATH=… python3 <script> <plate> --next --after <cursor> --wait 9`
   It prints the new lines from the run log, then `cursor=<n>`. Keep that number for the next call.
2. For each `ev=snapshot_done path=<frame>` line, open the picture with Read and look. Then write
   one line about it: `env PATH=… python3 <script> <plate> --look <frame> "<what it shows>"`.
   Plain words: what is on the bed and whether it matches a print going well, as in "first layer
   down on all fourteen pieces, flat" or "walls up to about 2 mm, no strings". If any part of a
   person is in it (a hand, an arm, a face), start the line with "person:" and keep the frame's
   name: that picture stays off the page (Omar, 2026-10-10).
3. For each `ev=row … event=<event>` line, note the event. `ev=quiet` means nothing new in nine
   minutes; that is normal for a long layer. Go back to step 1 with the new cursor.

**Come back at once**, without waiting for the end, when any of these happens. Say what you saw
in one or two plain sentences, and give the cursor and the picture's path, so the main session can
show Omar the picture and start a new watcher from where you stopped.

- A picture shows something wrong: a piece knocked loose or moved, strings or a blob on the
  nozzle, filament not reaching the bed, spaghetti, the plate empty while the percent climbs.
- A row says `paused`, `stalled`, `error` or `lost`. Give the row's words as the printer said them.
- `ev=watch_silent` (exit 3): the watch script itself has stopped. The print may still be going.
- Any `ev=…_timeout` three times in a row.

**When the print ends** (`ev=exit`, after the `finished`, `failed` or `stopped` row):

1. Open the last two pictures and write a `--look` for each.
2. Publish the print onto its page:
   `env PATH=… python3 <script> <plate> --publish`
   with `--leave-out <frame>` for each picture you marked "person:" (the file name, such as
   `20261010T162819Z`; repeat the flag for each). Someone lifting the plate off at the end is the
   usual case, so look hard at the last picture. It makes
   `docs/design/plates/<plate>-media/timelapse.webp` and `finished.webp` (the last picture kept),
   small, and adds a `## The print` section to the page; on a reprint, `timelapse-2.webp`,
   `finished-2.webp` and `## The second print`, with the first print left as it was. It refuses, writing nothing, when a QR
   code can be read in any picture, or when a left-out name is not a picture. If it refuses for a
   QR code, do not try to get round it, and do not leave a picture out to dodge it: say so and come
   back.
3. Open `finished.webp` and look: it must be the finished plate, not a blank or a half-print.
4. Come back with: how it ended (the row's words), how long it took (first row to last), what the
   pictures showed in a few lines (the last one most of all), the paths of the two WebPs and of
   `.bambu/monitor/<plate>/timelapse.gif`, the publish line it printed, and each picture you left
   out and why.

**Never:**

- Send any command to the printer: no resume, stop, pause, "ignore and resume" or plate change.
  Those are Omar's, at the printer or on his word in chat. The script reads; you only look.
- Run git, open a PR, or edit any file by hand. The script writes the log, the looks and the
  page; the main session ships them.
- End with a command of yours still running: the main session then shows you as waiting.
- Ask Omar anything, or tell him anything. You report to the main session; it talks to him.
- Copy a picture anywhere but where `--publish` puts it, or read
  `~/Library/Application Support/BambuStudio/BambuStudio.conf`.
