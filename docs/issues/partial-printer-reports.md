---
date: 2026-12-11
---

# A status read that came back without the printer's state

**What happened.** 16 and 18 minutes into brick-figures-4 (2026-12-11), the print monitor's poll
(`bambu status show --json`) came back with no `gcode_state`, no layer, no percent and no job name,
while the print ran on. The monitor read that as the printer moving on to another job, wrote
`stopped: the printer moved on to nothing (UNKNOWN)` and ended the watch, twice
(`.bambu/monitor/brick-figures-4.log`, the `poll_done state=None … job=none` lines).

**Why.** `MqttBackend.requestStatus` publishes `pushall` and then returned whatever it had after a
fixed 2.5 s wait. The printer also pushes small updates (only what changed, such as temperatures).
When the full report was slower than 2.5 s, only those small updates were in hand, so the "status"
had no state and no job. Every command that reads the printer goes through it, so the send's
printer check could have read the same partial status.

**What was tried first.** #1080 taught the monitor to fill a partial report in from the last one.
Three review runs each found new ways the fill-in rules went wrong (a long run of partial reports
read as lost, a 0 overwriting a real value, an error that could not clear, and more), and run 3
found more than run 1. The approach was wrong, not the details: it guessed, in the reader, at what
the reading code should have guaranteed.

**What replaced it.** `requestStatus` now waits, after the settle, until a full report has arrived
since it asked, up to 15 s, and throws if none comes (at once if the connection closes). A full
report carries both `gcode_state` and `subtask_name`: a small state-change push can carry the state
alone. A capture of the X2D mid-print showed a full report about every second, each `push_status`,
`msg: 0`, with the same 99 fields (`tools/bambu/src/backends/fixtures-x2d-full-report-keys.json`).
`bambu status monitor` treats one slow report as a missed poll, and `options set` / `for-bed` say
"sent, not verified" when only the read-back times out. Every
message is laid over the last, as Bambu's own clients keep the printer's state. The monitor went
back to its version before #1080: a failed read is a `poll_failed`, which its no-reply window
already handles, and a status it does get is always whole. Test:
`tools/bambu/src/backends/mqtt-status.test.ts`.
