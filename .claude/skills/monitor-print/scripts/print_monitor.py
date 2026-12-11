#!/usr/bin/env python3
"""Watch one plate print on the X2D: write what the printer says into the plate's print log, check
the print is still moving, take a chamber picture every few minutes and make a timelapse at the end.

    python3 .claude/skills/monitor-print/scripts/print_monitor.py <plate> [--every 30] [--lost-after 10]
        [--stall-after 15] [--snapshot-every 10]
    python3 .claude/skills/monitor-print/scripts/print_monitor.py <plate> --gif
    python3 .claude/skills/monitor-print/scripts/print_monitor.py <plate> --sent <hex> <tray> <grams> [--sent …]
    python3 .claude/skills/monitor-print/scripts/print_monitor.py <plate> --next [--after N] [--wait 9]
    python3 .claude/skills/monitor-print/scripts/print_monitor.py <plate> --look <frame> "<what it shows>"
    python3 .claude/skills/monitor-print/scripts/print_monitor.py <plate> --publish
    python3 .claude/skills/monitor-print/scripts/print_monitor.py --self-test

`<plate>` is a plate name (`sheets-04b`) or the path of its page. Run it from the main checkout
(the vault), like every `bambu` call, so the rows land in the log Omar opens from the page in
Obsidian.

Every `--every` seconds it asks `tools/bambu/bin/bambu status show --json` for the printer's
report (each call under a timeout) and compares it with the last one. A change worth knowing
becomes one row in the plate's print log, its own file beside the pages,
`docs/design/plates/print-logs/<plate>.md`. The first row makes the file and links it from the
page's frontmatter (`print_log: '[[print-logs/<plate>|print log]]'`). Rows are only ever added
at the end, and the plates gate (P10) refuses a change to one already on master:

    | Time (UTC) | Event | Layer | Done | What the printer said |

The events are the plates gate's `PRINT_EVENTS` (P10), so the monitor and the gate share one
list: `watching` (the first look), `preparing`, `printing`, `paused` (with the error code and
what it means), `resumed`, `progress` (25, 50, 75%), `error` (a new error with no pause),
`finished`, `failed`, `stopped` (the printer went idle, or moved to another job) and `lost` (no
reply for `--lost-after` minutes). The last four end the watch; a pause does not, because a
paused print is waiting on Omar and may resume. After a `lost`, start it again with `--pick-up`
once the printer answers: a print found already over is written as its end (`finished`, `failed`
or `stopped`), not as `watching`, which would never end.

**Is it moving?** While the printer says RUNNING, the layer or the percent should change. When
neither has for `--stall-after` minutes, the monitor writes a `stalled` row; when they move
again it writes `printing` ("moving again"). A stall does not end the watch either: the printer
has not given up, so the call is Omar's.

**Pictures.** Every `--snapshot-every` minutes (0 turns it off), and at every row it writes, it
saves one chamber frame with `bambu status camera` to `.bambu/monitor/<plate>/frames/<UTC>.jpg`.
When the watch ends it joins the frames into `.bambu/monitor/<plate>/timelapse.gif`; `--gif`
rebuilds that from the frames already there. A camera that does not answer is logged and
skipped: a missing picture never stops the watch.

**The send's row.** `--sent` writes one `sent` row and exits: the trays the send fed, each with
its color and the slice's grams for it (`fed #00ae42 from AMS 0 · slot 3, 27.28 g by the slice`;
a two-tray plate separates them with `; `). The send writes it, before the watch starts. The
shelf (`bambu shelf show`) takes those grams off the matching spool when the next `finished`,
`failed` or `stopped` row closes the print (order-driven-lab-design §9.2).

**The background watcher's side** (monitor-print's `watcher.md`). `--next` blocks until the run
log has a row, a picture, a timeout or the end past line `--after`, prints those lines and
`cursor=<n>` for the next call, and gives up after `--wait` minutes with `ev=quiet`, or at once
with `ev=watch_silent` (exit 3) when the log has gone three minutes with no line, which means
the watch itself has died. `--look` adds one line to `.bambu/monitor/<plate>/looks.md`: which
picture, and what the watcher saw in it.

**Publishing.** `--publish` puts the print on its page, small (Omar, 2026-10-10): the frames as
an animated WebP, 480 px wide, and the last frame as a WebP still, both with their metadata
stripped, into `docs/design/plates/<plate>-media/`, and a `## The print` section that shows them,
after `## Pictures`. A plate printed again keeps every print: the print log's `sent` rows split
the frames folder into prints, the timelapse and `--publish` use only the newest one, and a
reprint gets its own files (`timelapse-2.webp`, `finished-2.webp`, `timelapse-2.gif`) and its
own section (`## The second print`) after the first. It refuses, writing nothing, when zbarimg reads a code in any frame of either
(the repo is public, and the printer wears QR stickers), or when one is over 400 KB.
`--leave-out <frame>` (repeatable, the file name with or without `.jpg`) keeps a picture off the
page, for one that shows a person: sheets-04g-fit2's last frame caught Omar's hand lifting the
plate, and his call was to drop it (2026-10-10). A name that is not a frame refuses, so a typo
cannot publish the picture it meant to leave out.

A `finished` row is not a print record. The record (`docs/prints/`, the Timeline's `printed`
row) is written when the pieces are judged, as before.

The run log is `.bambu/monitor/<plate>.log` (gitignored): one line per step, a UTC time, the
pid and `ev=<event> key=value`, with a line before and after each poll so a stall shows where
it froze (`grep "ev=poll" <log> | tail -1`). Each new row is also printed to stdout as
`ev=row …`, each picture as `ev=snapshot path=…`, and the exit as `ev=exit …`, so a background
run can be followed by grepping them.
"""
from __future__ import annotations

import argparse
import datetime
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / ".claude" / "gates"))

import plates_gate as pg  # noqa: E402

BAMBU = ROOT / "tools" / "bambu" / "bin" / "bambu"
LOGS = ROOT / ".bambu" / "monitor"
POLL_TIMEOUT_S = 60
# One frame: the camera's own ffmpeg pull gives up at 20 s, plus the TLS relay and node start-up.
SNAPSHOT_TIMEOUT_S = 45
GIF_TIMEOUT_S = 120
TERMINAL = ("finished", "failed", "stopped", "lost")
MILESTONES = (25, 50, 75)
PICKED_UP = "found when the watch picked up again"

# What an error code means, in plain words. Only codes we have met and looked up: an unknown code
# is shown as its number, never guessed at. Source: Bambu's HMS list as mirrored in
# jmassardo/bambuddy-mobile hmsErrorCatalog.ts and hiwebsun0914 hms_errors.py (2026-10-03);
# 0300-400C from bambulab/BambuStudio issue #527 ("print cancelled from front panel");
# 0500-806E and 0500-8062 from Bambu Studio's own X2D list, Resources/hms/hms_en_20P.json (2026-10-07).
CANCELLED = "0300-400C"
KNOWN = {
    "0500-8051": "the plate on the bed is not the one the file was sliced for",
    "0500-806E": "the printer saw something on the bed and wants it checked and cleared",
    "0500-8062": "the printer could not see the plate's marker: check all four corners sit square, and keep strong light off the plate",
    CANCELLED: "the print was cancelled, from the printer's screen or an app",
}

INTRO = ("What the printer said while {page} printed, one row per change, written by the "
         "monitor-print skill's `print_monitor.py`. Rows are only ever added at the end: the "
         "plates gate refuses a change to a row already on master. A `finished` row is not a "
         "print record; that is written when the pieces are judged.")


def error_code(n) -> str | None:
    """`print_error` 83918929 → `0500-8051`; 0 or nothing → None."""
    try:
        n = int(n)
    except (TypeError, ValueError):
        return None
    if n <= 0:
        return None
    h = f"{n:08X}"
    return f"{h[:4]}-{h[4:]}"


def said(code: str | None, state: str) -> str:
    if not code:
        return state
    return f"{code}: {KNOWN[code]}" if code in KNOWN else f"{code} (not looked up yet)"


def is_ours(frame: dict, plate: str) -> bool:
    return str(frame.get("subtask_name") or "") in (f"{plate}.plate", plate)


def _no_reply(st: dict, now: float, lost_after_s: float) -> list[tuple[str, str]]:
    """The poll got nothing: lost once the silence has lasted the whole window."""
    if now - st.get("last_reply", st.setdefault("started", now)) >= lost_after_s:
        return [("lost", f"no reply for {int((now - st.get('last_reply', st['started'])) // 60)} min")]
    return []


def _not_ours(st: dict, frame: dict, now: float, plate: str, lost_after_s: float,
              state: str) -> list[tuple[str, str]]:
    """The printer is on some other job: a stop if ours was seen, lost if it never showed up."""
    if st.get("seen"):
        return [("stopped", f"the printer moved on to {frame.get('subtask_name') or 'nothing'} ({state})")]
    if now - st["started"] >= lost_after_s:
        return [("lost", f"{plate} never showed up; the printer is on "
                         f"{frame.get('subtask_name') or 'nothing'} ({state})")]
    return []


def _first_sight(st: dict, state: str, code: str | None) -> tuple[str, str]:
    st["seen"] = True
    # A watch picked up after a lost one (`--pick-up`) may find the print already over: the
    # end is its first row, or the log would say `watching` forever (split-02, 2026-10-15).
    if st.get("pick_up") and state in ("FINISH", "FAILED"):
        ended = ("finished" if state == "FINISH" else
                 "stopped" if code == CANCELLED else "failed")
        return ended, f"{said(code, state)}, {PICKED_UP}"
    return "watching", said(code, state)


def _change(state: str, prev: str | None, code: str | None) -> tuple[str, str] | None:
    """The row for a move from `prev` to `state`, or None for a state with no row."""
    if state in ("PREPARE", "SLICING"):
        return "preparing", state
    if state == "RUNNING":
        return ("resumed" if prev == "PAUSE" else "printing"), state
    if state == "PAUSE":
        return "paused", said(code, state)
    if state == "FINISH":
        return "finished", state
    if state == "FAILED":
        # A cancel reports FAILED too (sheets-04b, 2026-10-03); it is a stop, not a failure.
        return ("stopped" if code == CANCELLED else "failed"), said(code, state)
    if state == "IDLE":
        return "stopped", "the printer went idle"
    return None


def _milestones(st: dict, frame: dict) -> list[tuple[str, str]]:
    """The highest 25/50/75% mark newly passed, once each."""
    try:
        pct = int(frame.get("mc_percent") or 0)
    except (TypeError, ValueError):
        pct = 0
    rows = []
    done = st.setdefault("milestones", [])
    for m in MILESTONES:
        if pct >= m and m not in done:
            done.append(m)
            if m == max(x for x in MILESTONES if pct >= x):
                rows.append(("progress", f"{m}%"))
    return rows


def _stall(st: dict, frame: dict, now: float, prev: str | None,
           stall_after_s: float) -> list[tuple[str, str]]:
    """Is it moving? RUNNING with the same layer and percent for the whole window is a stall. The
    clock starts again on every move and on every return to RUNNING (a resume, the first layer)."""
    mark = (frame.get("layer_num"), frame.get("mc_percent"))
    if mark != st.get("mark") or prev != "RUNNING":
        rows = []
        if st.get("stalled") and prev == "RUNNING":
            rows.append(("printing", f"moving again: layer {mark[0]}, {mark[1]}%"))
        st["stalled"], st["mark"], st["moved_at"] = False, mark, now
        return rows
    if not st.get("stalled") and now - st["moved_at"] >= stall_after_s:
        st["stalled"] = True
        return [("stalled", f"no new layer or percent for {int((now - st['moved_at']) // 60)} min "
                            f"(layer {mark[0]}, {mark[1]}%)")]
    return []


def _is_whole(frame: dict) -> bool:
    """A report with a state and a job name, or the printer done with any job (IDLE or FINISH
    with no name): that is the printer moving on, so it is read as it is."""
    state = frame.get("gcode_state")
    return bool(state) and (bool(frame.get("subtask_name")) or state in ("IDLE", "FINISH"))


def _fill_in(frame: dict, last: dict) -> dict:
    """Any other report is a partial one: the printer sends only what changed, and Bambu's own
    clients lay it over the last report. The X2D sent ones with no state and no job name 16
    minutes into brick-figures-4 (2026-12-11), and the watch, reading them whole, ended twice as
    "the printer moved on to nothing (UNKNOWN)" while the print ran on. A field the partial one
    leaves out or empty keeps its last value, and so does one it sends as 0 over a real value (a
    0 layer or percent mid-print is not news). With no earlier report there is nothing to fill
    from, so the partial one reads as not ours, and a plate that never shows up is still lost."""
    if _is_whole(frame):
        return frame
    out = dict(last)
    for k, v in frame.items():
        if v in (None, "") or (v == 0 and last.get(k)):
            continue
        out[k] = v
    return out


def step(st: dict, frame: dict | None, now: float, plate: str, lost_after_s: float,
         stall_after_s: float = 900) -> tuple[dict, list[tuple[str, str]]]:
    """One poll's worth of change. `st` is the watch so far; returns it updated and the new
    (event, what-the-printer-said) pairs, in order. `frame` None means the poll got no reply."""
    st = dict(st)
    if frame is None:
        return st, _no_reply(st, now, lost_after_s)
    st.setdefault("started", now)
    # Only a report that says what the printer is doing counts as hearing from it: one with just
    # temperatures, or nothing, would otherwise keep a stuck printer from ever reading as lost.
    if frame.get("gcode_state") or frame.get("subtask_name"):
        st["last_reply"] = now
    elif lost := _no_reply(st, now, lost_after_s):
        return st, lost
    frame = _fill_in(frame, st.get("frame") or {})
    state = str(frame.get("gcode_state") or "UNKNOWN")
    code = error_code(frame.get("print_error"))
    st["frame"] = frame
    if not is_ours(frame, plate):
        return st, _not_ours(st, frame, now, plate, lost_after_s, state)

    prev = st.get("state")
    rows: list[tuple[str, str]] = []
    if not st.get("seen"):
        rows.append(_first_sight(st, state, code))
    elif state != prev and (row := _change(state, prev, code)):
        rows.append(row)
    if code and code != st.get("code") and not any(e in ("paused", "failed", "stopped", "watching") for e, _ in rows):
        rows.append(("error", said(code, state)))
    st["code"] = code

    if state == "RUNNING" and not any(e in TERMINAL for e, _ in rows):
        rows += _milestones(st, frame)
        rows += _stall(st, frame, now, prev, stall_after_s)
    st["state"] = state
    return st, rows


# ---------------------------------------------------------------------------
# the page
# ---------------------------------------------------------------------------

def cell(s: str) -> str:
    return re.sub(r"\s+", " ", str(s).replace("|", "/")).strip()


def row_line(when: str, event: str, frame: dict | None, text: str) -> str:
    f = frame or {}
    layer = f"{f.get('layer_num', '?')}/{f.get('total_layer_num', '?')}" if frame else ""
    done = f"{f.get('mc_percent', '?')}%" if frame else ""
    return f"| {when} | {event} | {layer} | {done} | {cell(text)} |"


def sent_line(when: str, trays: list[tuple[str, str, float]]) -> str:
    """The send's row: each tray it fed, its color and the slice's grams for it."""
    fed = []
    for hex_, tray, grams in trays:
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", hex_):
            raise ValueError(f"{hex_!r} is not a #rrggbb color")
        if not tray.strip() or "," in tray or ";" in tray:
            raise ValueError(f"tray {tray!r} must be a name with no comma or semicolon")
        if not grams >= 0:
            raise ValueError(f"grams for {tray} must be zero or more, not {grams}")
        fed.append(f"{hex_.lower()} from {tray.strip()}, {grams:g} g by the slice")
    if not fed:
        raise ValueError("a send feeds at least one tray")
    return row_line(when, "sent", None, "fed " + "; ".join(fed))


def new_log(plate: str) -> str:
    """A print log with no rows yet: its plate, a link back to the page, the table header."""
    return (f"---\nplate: {plate}\n---\n\n# {plate} — print log\n\n"
            f"{INTRO.format(page=f'[{plate}](../{plate}.md)')}\n\n"
            f"{pg.PRINT_LOG_HEAD}\n|---|---|---|---|---|\n")


def add_log_row(text: str, line: str) -> str:
    """The log with `line` added at the end. The table is the last thing in the file, and rows
    are only ever added there (P10 checks the log is append-only)."""
    return text.rstrip("\n") + "\n" + line + "\n"


def link_page(text: str, plate: str) -> str:
    """The page with `print_log:` in its frontmatter, after `plate:`, when it has none."""
    end = text.find("\n---", 4)
    if re.search(r"^print_log:", text[:end], flags=re.MULTILINE):
        return text
    return re.sub(r"^(plate: .*)$", rf"\1\nprint_log: '{pg.log_link(plate)}'", text, count=1,
                  flags=re.MULTILINE)


def page_of(plate: str) -> Path:
    p = Path(plate)
    return p.resolve() if p.suffix == ".md" else pg.PLATES / f"{plate}.md"


def log_of(page: Path) -> Path:
    return page.parent / pg.LOGS / f"{page.stem}.md"


def append_to_log(page: Path, line: str) -> None:
    """One row onto the plate's log; the first row makes the log and links it from the page."""
    log = log_of(page)
    if not log.is_file():
        log.parent.mkdir(exist_ok=True)
        log.write_text(new_log(page.stem), encoding="utf-8")
    log.write_text(add_log_row(log.read_text(encoding="utf-8"), line), encoding="utf-8")
    text = page.read_text(encoding="utf-8")
    linked = link_page(text, page.stem)
    if linked != text:
        page.write_text(linked, encoding="utf-8")


# ---------------------------------------------------------------------------
# the loop
# ---------------------------------------------------------------------------

class Log:
    def __init__(self, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.path = path

    def __call__(self, ev: str, **kv) -> None:
        now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        parts = [f"{k}={v}" if k != "msg" else f'msg="{v}"' for k, v in kv.items()]
        with self.path.open("a", encoding="utf-8") as f:
            f.write(" ".join([now, f"pid={os.getpid()}", f"ev={ev}", *parts]) + "\n")


def poll(log: Log) -> dict | None:
    log("poll_start")
    try:
        r = subprocess.run([str(BAMBU), "status", "show", "--json"], capture_output=True,
                           text=True, timeout=POLL_TIMEOUT_S, cwd=ROOT)
    except subprocess.TimeoutExpired:
        log("poll_timeout", timeout_s=POLL_TIMEOUT_S)
        return None
    if r.returncode != 0:
        log("poll_failed", rc=r.returncode, msg=cell(r.stderr)[:200])
        return None
    try:
        frame = json.loads(r.stdout)
    except json.JSONDecodeError:
        log("poll_failed", rc=0, msg="the reply was not JSON")
        return None
    log("poll_done", state=frame.get("gcode_state"), layer=frame.get("layer_num"),
        pct=frame.get("mc_percent"), err=error_code(frame.get("print_error")) or 0,
        job=cell(frame.get("subtask_name") or "none").replace(" ", "_"))
    return frame


def snapshot_due(last: float | None, now: float, every_s: float) -> bool:
    return every_s > 0 and (last is None or now - last >= every_s)


def frames_dir(name: str) -> Path:
    return LOGS / name / "frames"


def sends_of(name: str) -> list[str]:
    """The time of every `sent` row in the plate's print log, oldest first: one per print."""
    log = log_of(pg.PLATES / f"{name}.md")
    if not log.is_file():
        return []
    rows, _ = pg.print_log(log.read_text(encoding="utf-8"))
    return [when for when, event in rows if event == "sent"]


def this_print(name: str) -> tuple[list[Path], int]:
    """The frames of the plate's newest print, and which print it is (1 for the first send).

    The frames folder keeps every print's pictures, named by the UTC minute they were taken; the
    print log's `sent` rows say where one print ends and the next begins. bedface-2's reprint
    (2026-10-12) found this: the watch put its frames beside the first print's, so its timelapse
    would have played both prints as one, and publishing it would have replaced the first print's
    pictures on the page."""
    frames = sorted(frames_dir(name).glob("*.jpg"))
    sends = sends_of(name)
    if not sends:
        return frames, 1
    since = re.sub(r"\D", "", sends[-1])           # 2026-10-12 02:59 → 202610120259
    return [f for f in frames if re.sub(r"\D", "", f.stem)[:12] >= since], len(sends)


def print_suffix(n: int) -> str:
    """The first print's files keep the plain names; a reprint's carry its number."""
    return "" if n == 1 else f"-{n}"


def snapshot(name: str, log: Log) -> Path | None:
    """One chamber frame into the plate's frames folder, or None (logged) when the camera fails."""
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    out = frames_dir(name) / f"{stamp}.jpg"
    out.parent.mkdir(parents=True, exist_ok=True)
    log("snapshot_start", path=out.name)
    try:
        r = subprocess.run([str(BAMBU), "status", "camera", "-o", str(out)], capture_output=True,
                           text=True, timeout=SNAPSHOT_TIMEOUT_S, cwd=ROOT)
    except subprocess.TimeoutExpired:
        log("snapshot_timeout", timeout_s=SNAPSHOT_TIMEOUT_S)
        return None
    if r.returncode != 0 or not out.is_file():
        log("snapshot_failed", rc=r.returncode, msg=cell(r.stderr)[:200])
        return None
    log("snapshot_done", path=out.name, bytes=out.stat().st_size)
    print(f"ev=snapshot plate={name} path={out}", flush=True)
    return out


def gif_cmd(frames: list[Path], out: Path) -> list[str]:
    """Half a second a frame, the last held two seconds so the finished plate reads."""
    return ["magick", "-loop", "0", "-delay", "50", *map(str, frames[:-1]),
            "-delay", "200", str(frames[-1]), "-resize", "640x", "-layers", "Optimize", str(out)]


def make_gif(name: str, log: Log) -> Path | None:
    frames, n = this_print(name)
    if len(frames) < 2:
        log("gif_skipped", frames=len(frames))
        return None
    out = LOGS / name / f"timelapse{print_suffix(n)}.gif"
    log("gif_start", frames=len(frames))
    try:
        r = subprocess.run(gif_cmd(frames, out), capture_output=True, text=True, timeout=GIF_TIMEOUT_S)
    except subprocess.TimeoutExpired:
        log("gif_timeout", timeout_s=GIF_TIMEOUT_S)
        return None
    except FileNotFoundError:
        log("gif_failed", msg="magick is not on PATH (brew install imagemagick)")
        return None
    if r.returncode != 0:
        log("gif_failed", rc=r.returncode, msg=cell(r.stderr)[:200])
        return None
    log("gif_done", path=out, frames=len(frames), bytes=out.stat().st_size)
    print(f"ev=gif plate={name} frames={len(frames)} path={out}", flush=True)
    return out


# ---------------------------------------------------------------------------
# publishing: the timelapse and the finished plate onto the plate's page
# ---------------------------------------------------------------------------

# Omar, 2026-10-10: publish them, but small. Measured on sheets-04g-fit2's frames: an animated WebP
# at 480 px is about 120 KB where the 640 px GIF was 1.4 MB, and a WebP still about 10 KB where a
# PNG was 250 KB. The cap stops a long print from growing the repo by megabytes unnoticed.
MEDIA_WIDTH = 480
MEDIA_QUALITY = 60
MEDIA_MAX_BYTES = 400_000
# A long print makes more frames, and toys-1's 6 h 14 min (38 frames) came to 413,740 bytes at 60, 3%
# over the cap (2026-11-07). So a timelapse over the cap is made again a step lower each time; only
# one still over at the last step is refused. The first step that fits is the one published.
MEDIA_QUALITY_STEPS = (MEDIA_QUALITY, 50, 40)
PUBLISH_TIMEOUT_S = 180
PRINT_HEADING = "## The print"


def media_of(page: Path) -> Path:
    return page.parent / f"{page.stem}-media"


def webp_cmd(frames: list[Path], out: Path, quality: int = MEDIA_QUALITY) -> list[str]:
    """The GIF's timing, as an animated WebP: smaller, and with no picture metadata."""
    return ["magick", "-loop", "0", "-delay", "50", *map(str, frames[:-1]),
            "-delay", "200", str(frames[-1]), "-resize", f"{MEDIA_WIDTH}x", "-strip",
            "-quality", str(quality), str(out)]


def still_cmd(frame: Path, out: Path) -> list[str]:
    return ["magick", str(frame), "-resize", f"{MEDIA_WIDTH}x", "-strip",
            "-quality", str(MEDIA_QUALITY), str(out)]


def codes_in(paths: list[Path]) -> int:
    """How many codes zbarimg reads in these pictures, every frame of an animated one. The repo is
    public and the printer wears QR stickers, so a picture with a readable code is never published.
    What a code says is never printed: it may be the printer's serial.

    One file per call: given several, zbarimg exits 4 ("none found") when any one of them has no
    code, so a code in the timelapse hid behind a clean still (found by the self-test)."""
    n = 0
    for p in paths:
        r = subprocess.run(["zbarimg", "--quiet", "--raw", str(p)], capture_output=True, text=True,
                           timeout=PUBLISH_TIMEOUT_S)
        if r.returncode not in (0, 4):
            raise RuntimeError(f"zbarimg exited {r.returncode} on {p.name}: {cell(r.stderr)[:200]}")
        n += len([ln for ln in r.stdout.splitlines() if ln.strip()])
    return n


ORDINALS = {2: "second", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 7: "seventh",
            8: "eighth", 9: "ninth", 10: "tenth"}


def print_heading(n: int) -> str:
    """`## The print` for the first send, `## The second print` for a reprint, and so on."""
    if n == 1:
        return PRINT_HEADING
    return f"## The {ORDINALS[n]} print" if n in ORDINALS else f"## Print {n}"


def gap_in(log_text: str) -> tuple[str, str, str] | None:
    """When the newest print's watch lost the printer and a `--pick-up` found the print already
    over: (when it was lost, how it ended, when that was found), else None. The last picture is
    then the bed as the pick-up found it, maybe hours later and maybe cleared, not the print on it
    (split-02, 2026-10-15: lost at 69%, found finished with the pieces already off)."""
    lines = pg.table_lines(log_text)[2:]
    rows = [(r[1], r[2], r[3].rstrip().rstrip("|").rsplit("|", 1)[-1].strip())
            for ln in lines if (r := pg.LOG_ROW.match(ln))]
    sent = max((i for i, (_, ev, _) in enumerate(rows) if ev == "sent"), default=-1)
    rows = rows[sent + 1:]
    for i, (when, ev, _) in enumerate(rows):
        if ev == "lost" and i + 1 < len(rows):
            end_when, end_ev, said_ = rows[i + 1]
            if end_ev in TERMINAL and PICKED_UP in said_:
                return when, end_ev, end_when
    return None


def print_section(name: str, frames: list[Path], left_out: int = 0, n: int = 1,
                  gap: tuple[str, str, str] | None = None) -> str:
    def hm(f: Path) -> str:
        m = re.match(r"\d{8}T(\d\d)(\d\d)\d\dZ$", f.stem)
        return f"{m[1]}:{m[2]}" if m else f.stem
    dropped = (f" {left_out} picture{'s' if left_out > 1 else ''} with someone at the printer "
               f"left out." if left_out else "")
    if gap:
        lost, ended, found = (gap[0][-5:], gap[1], gap[2][-5:])
        dropped += (f" The watch lost the printer at {lost} UTC and found the print {ended} at "
                    f"{found}, when it picked up again; there are no pictures in between, and the "
                    f"last one is the bed as the watch found it then, not the print on it.")
    still = ("after the print: the bed as the watch found it when it picked up again" if gap
             else "finished, on the bed")
    m = re.match(r"(\d{4})(\d\d)(\d\d)T", frames[0].stem)
    which = ("The print" if n == 1 else
             f"The {ORDINALS.get(n, f'print number {n}')} print of this plate"
             + (f", on {m[1]}-{m[2]}-{m[3]}," if m else ","))
    sfx = print_suffix(n)
    return (f"{print_heading(n)}\n\n"
            f"{which} as the chamber camera saw it: {len(frames)} pictures from {hm(frames[0])} to "
            f"{hm(frames[-1])} UTC, half a second each, the last held.{dropped} Made by the monitor-print "
            f"skill's `print_monitor.py --publish`; what the printer said is in the print log.\n\n"
            f"![{name} printing, as the chamber camera saw it]({name}-media/timelapse{sfx}.webp)\n\n"
            f"![{name} {still}]({name}-media/finished{sfx}.webp)\n")


def with_print_section(text: str, section: str, n: int = 1) -> str:
    """The page with print `n`'s section replaced, or added after the last earlier print's
    section, else after `## Pictures` (before `## Your call` when it has no Pictures, at the end
    when it has neither). Another print's section is never touched."""
    def span(heading: str) -> tuple[int, int] | None:
        m = re.search(rf"^{re.escape(heading)}[ \t]*$", text, flags=re.MULTILINE)
        if not m:
            return None
        nxt = re.search(r"^## ", text[m.end():], flags=re.MULTILINE)
        return m.start(), (m.end() + nxt.start()) if nxt else len(text)
    block = section.rstrip("\n") + "\n\n"
    earlier = next((s for k in range(n - 1, 0, -1) if (s := span(print_heading(k)))), None)
    if s := span(print_heading(n)):
        out = text[:s[0]] + block + text[s[1]:]
    elif s := earlier:
        out = text[:s[1]] + block + text[s[1]:]
    elif s := span("## Pictures"):
        out = text[:s[1]] + block + text[s[1]:]
    elif m := re.search(r"^## Your call\b", text, flags=re.MULTILINE):
        out = text[:m.start()] + block + text[m.start():]
    else:
        out = text.rstrip("\n") + "\n\n" + block
    return out.rstrip("\n") + "\n"


def magick_ok(cmd: list[str], log: Log) -> bool:
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=PUBLISH_TIMEOUT_S)
    if r.returncode != 0:
        log("publish_failed", rc=r.returncode, msg=cell(r.stderr)[:200])
        print(f"print-monitor: magick failed: {cell(r.stderr)[:200]}", file=sys.stderr)
    return r.returncode == 0


def fit_timelapse(frames: list[Path], out: Path, log: Log) -> int | None:
    """The timelapse already made at the first quality step, made again a step lower while it is
    over the cap. The quality it ends at (maybe still over the cap: the caller refuses that), or
    None when magick failed."""
    quality = MEDIA_QUALITY_STEPS[0]
    for lower in MEDIA_QUALITY_STEPS[1:]:
        if out.stat().st_size <= MEDIA_MAX_BYTES:
            break
        log("publish_retry", quality=lower, bytes=out.stat().st_size)
        quality = lower
        if not magick_ok(webp_cmd(frames, out, quality), log):
            return None
    return quality


def publish(plate: str, log: Log, leave_out: list[str] = ()) -> int:
    """Make `<plate>-media/timelapse.webp` and `finished.webp` beside the page and show both in its
    `## The print` section, without the frames named in `leave_out`. Only the newest print's
    frames are used, and a reprint gets its own files (`timelapse-2.webp`) and its own section
    (`## The second print`) after the earlier ones, which stay as they are. Refuses, writing nothing,
    when a code reads in either, one is over the cap, or a left-out name is not a frame."""
    page = page_of(plate)
    name = page.stem
    if not page.is_file():
        print(f"print-monitor: no plate page {page}", file=sys.stderr)
        return 2
    taken, n = this_print(name)
    drop = {Path(x).name if x.endswith(".jpg") else f"{Path(x).name}.jpg" for x in leave_out}
    if unknown := drop - {f.name for f in taken}:
        print(f"print-monitor: not a picture of {name}'s newest print: {', '.join(sorted(unknown))}; "
              f"nothing published", file=sys.stderr)
        return 2
    frames = [f for f in taken if f.name not in drop]
    if len(frames) < 2:
        print(f"print-monitor: {len(frames)} pictures of {name}; a timelapse needs two", file=sys.stderr)
        return 2
    work = LOGS / name / "publish"
    work.mkdir(parents=True, exist_ok=True)
    sfx = print_suffix(n)
    made = {f"timelapse{sfx}.webp": webp_cmd(frames, work / f"timelapse{sfx}.webp"),
            f"finished{sfx}.webp": still_cmd(frames[-1], work / f"finished{sfx}.webp")}
    log("publish_start", print=n, frames=len(frames), left_out=len(drop))
    try:
        if not all(magick_ok(cmd, log) for cmd in made.values()):
            return 1
        quality = fit_timelapse(frames, work / f"timelapse{sfx}.webp", log)
        if quality is None:
            return 1
        codes = codes_in([work / f for f in made])
    except subprocess.TimeoutExpired:
        log("publish_timeout", timeout_s=PUBLISH_TIMEOUT_S)
        return 1
    except (FileNotFoundError, RuntimeError) as e:
        log("publish_failed", msg=cell(str(e))[:200])
        print(f"print-monitor: {e} (brew install imagemagick zbar)", file=sys.stderr)
        return 1
    if codes:
        log("publish_refused", codes=codes)
        print(f"print-monitor: {codes} readable code(s) in the pictures; nothing published. Look at "
              f"{work}, find the frame and name it with --leave-out.", file=sys.stderr)
        return 1
    big = {f: (work / f).stat().st_size for f in made if (work / f).stat().st_size > MEDIA_MAX_BYTES}
    if big:
        log("publish_refused", too_big=",".join(big))
        print(f"print-monitor: over {MEDIA_MAX_BYTES} bytes: {big}; nothing published", file=sys.stderr)
        return 1
    media = media_of(page)
    media.mkdir(exist_ok=True)
    for f in made:
        (media / f).write_bytes((work / f).read_bytes())
    log_md = log_of(page)
    gap = gap_in(log_md.read_text(encoding="utf-8")) if log_md.is_file() else None
    page.write_text(with_print_section(page.read_text(encoding="utf-8"),
                                       print_section(name, frames, len(drop), n, gap), n),
                    encoding="utf-8")
    sizes = " ".join(f"{f.split('.')[0]}_bytes={(media / f).stat().st_size}" for f in made)
    log("publish_done", print=n, frames=len(frames), left_out=len(drop), quality=quality, msg=sizes)
    print(f"ev=publish plate={name} print={n} frames={len(frames)} left_out={len(drop)} "
          f"quality={quality} {sizes} dir={media}", flush=True)
    return 0


# ---------------------------------------------------------------------------
# the background watcher's side: wait for the next thing worth a look, note what a picture showed
# ---------------------------------------------------------------------------

# The run-log events a watcher wakes for: a row, a picture, the end, and any call that timed out.
WAKE = re.compile(r" ev=(row|snapshot_done|exit|gif_done|gif_failed|gif_skipped|\w+_timeout) ")
# The watch polls every 30 s and logs before and after each poll, so this long with no line at
# all means the watch itself has died, not the printer.
SILENT_AFTER_S = 180


def next_events(lines: list[str], after: int) -> tuple[list[str], int]:
    """The wake-worthy lines past line `after` (1-based count already seen), and the new count."""
    return [ln for ln in lines[after:] if WAKE.search(ln + " ")], len(lines)


def wait_next(name: str, after: int, wait_s: float, every: float = 5) -> int:
    """Block until the run log has a line worth a look past `after`, or `wait_s` passes.

    Prints each such line, then `cursor=<n>` to pass as `--after` next time. Prints `ev=quiet`
    when the time ran out with nothing new, and `ev=watch_silent` when the log has had no line at
    all for SILENT_AFTER_S (the watch process is gone). Fits in one 10-minute Bash call."""
    path = LOGS / f"{name}.log"
    end = time.time() + wait_s
    while True:
        lines = path.read_text(encoding="utf-8").splitlines() if path.is_file() else []
        hits, cursor = next_events(lines, after)
        if hits:
            print("\n".join(hits))
            print(f"cursor={cursor}")
            return 0
        if path.is_file() and time.time() - path.stat().st_mtime > SILENT_AFTER_S:
            print(f"ev=watch_silent plate={name} quiet_s={int(time.time() - path.stat().st_mtime)}")
            print(f"cursor={cursor}")
            return 3
        if time.time() >= end:
            print(f"ev=quiet plate={name}")
            print(f"cursor={cursor}")
            return 0
        time.sleep(every)


def looks_of(name: str) -> Path:
    return LOGS / name / "looks.md"


def add_look(name: str, frame: str, note: str) -> str:
    """One line in `.bambu/monitor/<plate>/looks.md`: which picture, what the watcher saw in it."""
    when = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M")
    line = f"- {when} `{Path(frame).name}`: {cell(note)}"
    p = looks_of(name)
    p.parent.mkdir(parents=True, exist_ok=True)
    with p.open("a", encoding="utf-8") as f:
        f.write(line + "\n")
    return line


def watch(plate: str, every: float, lost_after_s: float, stall_after_s: float, snap_s: float,
          pick_up: bool = False) -> int:
    page = page_of(plate)
    name = page.stem
    if not page.is_file():
        print(f"print-monitor: no plate page {page}", file=sys.stderr)
        return 2
    log = Log(LOGS / f"{name}.log")
    log("start", plate=name, every_s=int(every), lost_after_s=int(lost_after_s),
        stall_after_s=int(stall_after_s), snapshot_every_s=int(snap_s), pick_up=int(pick_up))
    st: dict = {"pick_up": True} if pick_up else {}
    last_shot: float | None = None
    while True:
        frame = poll(log)
        now = time.time()
        st, rows = step(st, frame, now, name, lost_after_s, stall_after_s)
        ours = bool(frame and is_ours(frame, name))
        when = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M")
        end = None
        for event, text in rows:
            append_to_log(page, row_line(when, event, frame if ours else None, text))
            log("row", event=event, msg=cell(text))
            print(f"ev=row plate={name} event={event} msg=\"{cell(text)}\"", flush=True)
            if event in TERMINAL:
                end = event
                break
        # A picture at every row (the moment worth seeing) and on the clock while it is ours.
        if snap_s > 0 and (rows or (ours and snapshot_due(last_shot, now, snap_s))):
            snapshot(name, log)
            last_shot = now
        if end:
            if snap_s > 0:
                make_gif(name, log)
            log("exit", reason=end)
            print(f"ev=exit plate={name} reason={end}", flush=True)
            return 0 if end == "finished" else 1
        time.sleep(every)


# ---------------------------------------------------------------------------
# self-test
# ---------------------------------------------------------------------------

def _f(state, layer=0, pct=0, err=0, job="sheets-04b.plate"):
    return {"gcode_state": state, "layer_num": layer, "total_layer_num": 20, "mc_percent": pct,
            "print_error": err, "subtask_name": job}


def _run(frames, lost=600):
    st, out, t = {}, [], 0.0
    for fr in frames:
        st, rows = step(st, fr, t, "sheets-04b", lost)
        out += [e for e, _ in rows]
        t += 30
    return out


def self_test() -> int:
    import tempfile
    fails = 0

    def check(ok: bool, label: str, why: str = "") -> None:
        nonlocal fails
        fails += 0 if ok else 1
        print(f"self-test {'ok  ' if ok else 'FAIL'}: {label}" + ("" if ok else f" — {why}"))

    got = error_code(83918929)
    check(got == "0500-8051", "print_error 83918929 reads 0500-8051", got)
    check(error_code(0) is None and error_code(None) is None, "no error reads as none")

    want = ["watching", "printing", "progress", "progress", "finished"]
    got = _run([_f("PREPARE"), _f("RUNNING", 1, 3), _f("RUNNING", 6, 30), _f("RUNNING", 12, 60),
                _f("RUNNING", 13, 62), _f("FINISH", 20, 100)])
    check(got == want, "a clean print: one row per change, a milestone once each", got)

    got = _run([_f("RUNNING", 1, 3), _f("RUNNING", 16, 80)])
    check(got.count("progress") == 1, "a jump past two milestones writes one progress row", got)

    got = _run([_f("PREPARE"), _f("PAUSE", err=83918929), _f("PAUSE", err=83918929),
                _f("RUNNING", 1, 2)])
    check(got == ["watching", "paused", "resumed"],
          "a pause then a resume (the sheets-04b shape); the pause does not end the watch", got)
    st, rows = step({}, _f("PREPARE"), 0, "sheets-04b", 600)
    st, rows = step(st, _f("PAUSE", err=83918929), 30, "sheets-04b", 600)
    check(rows == [("paused", "0500-8051: " + KNOWN["0500-8051"])],
          "a paused row says the code and what it means", rows)

    st, rows = step({}, _f("PAUSE", err=0x0300_4FFF), 0, "sheets-04b", 600)
    check(rows == [("watching", "0300-4FFF (not looked up yet)")],
          "an unknown code is shown as its number, never guessed at", rows)

    st, rows = step({}, _f("PAUSE", err=83918929), 0, "sheets-04b", 600)
    st, rows = step(st, _f("FAILED", err=0x0300400C), 30, "sheets-04b", 600)
    check(rows == [("stopped", "0300-400C: " + KNOWN[CANCELLED])],
          "a cancel reports FAILED but is a stop (the sheets-04b end, 2026-10-03)", rows)

    got = _run([_f("RUNNING", 3, 10), _f("RUNNING", 4, 12, err=0x0700_2000)])
    check(got == ["watching", "error"], "a new error with no pause is its own row", got)

    got = _run([_f("RUNNING", 3, 10), _f("IDLE", job="")])
    check(got == ["watching", "stopped"], "the printer moved on: stopped ends the watch", got)
    got = _run([_f("RUNNING", 3, 10), _f("", job=""), _f("RUNNING", 4, 12)])
    check(got == ["watching"], "a partial report (no state, no job) is not a stop "
          "(brick-figures-4, 2026-12-11)", got)
    got = _run([_f("RUNNING", 3, 10), _f("", 3, 10, err=0x0700_2000, job="")])
    check(got == ["watching", "error"], "an error that comes in a partial report is kept", got)
    got = _run([_f("RUNNING", 3, 10), _f("PAUSE", 3, 10), _f("", job=""), _f("RUNNING", 3, 10)])
    check(got == ["watching", "paused", "resumed"],
          "a partial report keeps the last state: a pause still ends in resumed", got)
    got = _run([_f("", job="")] * 3, lost=60)
    check(got == ["lost"], "only partial reports and the plate never seen: lost in time", got)
    got = _run([_f("RUNNING", 3, 10)] + [{"nozzle_temper": 220}] * 2, lost=60)
    check(got == ["watching", "lost"], "a printer sending only temperatures is lost in time", got)
    got = _run([_f("RUNNING", 3, 10), {"gcode_state": "PAUSE"}, _f("RUNNING", 3, 10)])
    check(got == ["watching", "paused", "resumed"],
          "a partial report with a state but no job name is still ours", got)
    got = _run([_f("RUNNING", 3, 10), {"gcode_state": "RUNNING", "layer_num": 0, "mc_percent": 0},
                _f("RUNNING", 3, 10)])
    check(got == ["watching"], "a partial report's 0 layer and percent do not overwrite real ones", got)
    got = _run([_f("RUNNING", 3, 10), _f("FAILED", 3, 10, err=83918929)])
    check(got == ["watching", "failed"], "a failed print ends the watch", got)

    got = _run([_f("FINISH", job="sheets-04.plate")] * 3, lost=60)
    check(got == ["lost"], "a plate that never shows up is lost, with no rows before it", got)
    st, rows = step({}, _f("RUNNING", 3, 10), 0, "sheets-04b", 300)
    st, rows = step(st, None, 200, "sheets-04b", 300)
    check(rows == [], "a missed poll inside the window writes nothing", rows)
    st, rows = step(st, None, 330, "sheets-04b", 300)
    check([e for e, _ in rows] == ["lost"], "no reply for the whole window is lost", rows)
    # Picked up after a lost watch: a print already over is that end, one running is watching
    # (split-02, 2026-10-15: the printer left the Wi-Fi at 69% and came back FINISH 22/22).
    st, rows = step({"pick_up": True}, _f("FINISH", 20, 100), 0, "sheets-04b", 600)
    check([e for e, _ in rows] == ["finished"], "picked up on a finished print: finished ends it", rows)
    st, rows = step({"pick_up": True}, _f("FAILED", 3, 10, err=0x0300400C), 0, "sheets-04b", 600)
    check([e for e, _ in rows] == ["stopped"], "picked up on a cancelled print: stopped", rows)
    st, rows = step({"pick_up": True}, _f("RUNNING", 15, 80), 0, "sheets-04b", 600)
    check([e for e, _ in rows] == ["watching", "progress"],
          "picked up on a running print: watching, and the mark the lost watch missed", rows)
    st, rows = step({}, _f("FINISH", 20, 100), 0, "sheets-04b", 600)
    check([e for e, _ in rows] == ["watching"],
          "without --pick-up a first FINISH is still watching (it may be the last job's)", rows)

    # Is it moving: a stall after the window, once; moving again says so; a pause resets the clock.
    st, rows = step({}, _f("RUNNING", 5, 20), 0, "sheets-04b", 600, 900)
    st, rows = step(st, _f("RUNNING", 5, 20), 600, "sheets-04b", 600, 900)
    check(rows == [], "the same layer and percent inside the window writes nothing", rows)
    st, rows = step(st, _f("RUNNING", 5, 20), 900, "sheets-04b", 600, 900)
    check([e for e, _ in rows] == ["stalled"] and "15 min" in rows[0][1],
          "the same layer and percent for the whole window is a stall", rows)
    st, rows = step(st, _f("RUNNING", 5, 20), 1800, "sheets-04b", 600, 900)
    check(rows == [], "a stall is written once, not every poll", rows)
    st, rows = step(st, _f("RUNNING", 6, 21), 1830, "sheets-04b", 600, 900)
    check([e for e, _ in rows] == ["printing"] and "moving again" in rows[0][1],
          "a stalled print that moves again says so", rows)
    got = []
    st = {}
    for t, fr in [(0, _f("RUNNING", 5, 20)), (600, _f("PAUSE", 5, 20)), (1200, _f("RUNNING", 5, 20)),
                  (1800, _f("RUNNING", 5, 20))]:
        st, rows = step(st, fr, t, "sheets-04b", 600, 900)
        got += [e for e, _ in rows]
    check(got == ["watching", "paused", "resumed"],
          "time paused is not a stall: the clock starts again on the resume", got)
    st, rows = step({}, _f("PREPARE"), 0, "sheets-04b", 600, 900)
    st, rows = step(st, _f("PREPARE"), 1800, "sheets-04b", 600, 900)
    check(rows == [], "heating up is not a stall: only RUNNING is watched for movement", rows)

    # Pictures on the clock, and the timelapse command.
    check(snapshot_due(None, 0, 600) and not snapshot_due(0, 599, 600) and snapshot_due(0, 600, 600),
          "the first picture is at once, then one every window")
    check(not snapshot_due(None, 0, 0), "--snapshot-every 0 takes no pictures")
    cmd = gif_cmd([Path("a.jpg"), Path("b.jpg"), Path("c.jpg")], Path("t.gif"))
    check(cmd[:5] == ["magick", "-loop", "0", "-delay", "50"]
          and cmd[cmd.index("c.jpg") - 2:cmd.index("c.jpg")] == ["-delay", "200"] and cmd[-1] == "t.gif",
          "the GIF loops, half a second a frame, the last frame held", cmd)

    every = {e for e, _ in [("watching", 0), ("sent", 0)]} | set(TERMINAL) | {
        "preparing", "printing", "paused", "resumed", "progress", "error", "stalled"}
    check(every <= set(pg.PRINT_EVENTS), "every event the monitor writes is one the gate knows",
          sorted(every - set(pg.PRINT_EVENTS)))

    # The log: its own file beside the pages, made on the first row and linked from the page's
    # frontmatter; rows append in order, and the gate reads it back clean.
    page_text = ("---\nplate: x\nstage: sent\n---\n\n# x\n\n## Timeline\n\n"
                 "| Date | What happened | Where |\n|---|---|---|\n| 2026-10-03 | sent | x |\n")
    with tempfile.TemporaryDirectory() as tmp:
        p = Path(tmp) / "x.md"
        p.write_text(page_text, encoding="utf-8")
        append_to_log(p, row_line("2026-10-03 21:02", "watching", _f("PREPARE"), "PREPARE"))
        append_to_log(p, row_line("2026-10-03 21:09", "paused", _f("PAUSE"), "0500-8051: a | b"))
        log = log_of(p).read_text(encoding="utf-8")
        rows, problem = pg.print_log(log)
        check(problem is None and [e for _, e in rows] == ["watching", "paused"],
              "the print log reads back through the gate", f"{problem} {rows}")
        check("a / b" in log, "a | in the printer's words cannot break the table")
        check("[x](../x.md)" in log, "the log links back to its page")
        linked = p.read_text(encoding="utf-8")
        check(linked == page_text.replace("plate: x\n", f"plate: x\nprint_log: '{pg.log_link('x')}'\n"),
              "the page gains its print_log link once, and nothing else changes", linked[:80])
        found = pg.check_print_logs(Path(tmp), pg.read_pages(Path(tmp)))
        check(not found, "the gate finds nothing wrong with the log and the link", found)
        log_of(p).write_text(log.replace("| watching |", "| jammed |"), encoding="utf-8")
        found = pg.check_print_logs(Path(tmp), pg.read_pages(Path(tmp)))
        check(any("event 'jammed'" in f for f in found), "and the gate does read the log", found)

    # The send's row: the trays and grams in the words the shelf reads, before the monitor's rows.
    line = sent_line("2026-10-04 18:35", [("#00AE42", "AMS 0 · slot 3", 27.28), ("#000000", "AMS 0 · slot 0", 3.0)])
    check(line == "| 2026-10-04 18:35 | sent |  |  | fed #00ae42 from AMS 0 · slot 3, 27.28 g by the slice; "
                  "#000000 from AMS 0 · slot 0, 3 g by the slice |",
          "a sent row names each tray, its color and its grams", line)
    for bad in ([("green", "AMS 0 · slot 3", 27.0)], [("#00ae42", "AMS 1, slot 4", 27.0)], []):
        try:
            sent_line("2026-10-04 18:35", bad)
            check(False, f"a sent row refuses {bad}", "it wrote one")
        except ValueError:
            check(True, f"a sent row refuses {bad}")
    with tempfile.TemporaryDirectory() as tmp:
        p = Path(tmp) / "x.md"
        p.write_text(page_text, encoding="utf-8")
        append_to_log(p, line)
        append_to_log(p, row_line("2026-10-04 18:37", "watching", _f("RUNNING"), "RUNNING"))
        found = pg.check_print_logs(Path(tmp), pg.read_pages(Path(tmp)))
        check(not found, "a log that starts with the send's row reads back clean through the gate", found)

    # The background watcher wakes for rows, pictures, the end and timeouts, never for polls.
    log_lines = [
        "2026-10-10T15:23:00Z pid=1 ev=poll_start",
        "2026-10-10T15:23:01Z pid=1 ev=poll_done state=RUNNING layer=3 pct=8 err=0 job=x",
        "2026-10-10T15:23:37Z pid=1 ev=snapshot_done path=20261010T152335Z.jpg bytes=99074",
        '2026-10-10T15:32:11Z pid=1 ev=row event=progress msg="25%"',
        "2026-10-10T15:33:00Z pid=1 ev=poll_timeout timeout_s=60",
        "2026-10-10T16:20:00Z pid=1 ev=exit reason=finished",
    ]
    hits, cur = next_events(log_lines, 0)
    check([h.split(" ev=")[1].split(" ")[0] for h in hits] == ["snapshot_done", "row", "poll_timeout", "exit"]
          and cur == 6, "the watcher wakes for a picture, a row, a timeout and the end, not a poll", hits)
    hits, cur = next_events(log_lines, 3)
    check(len(hits) == 3 and hits[0].endswith('msg="25%"') and cur == 6,
          "the cursor skips what the watcher has already seen", hits)
    check(next_events(log_lines[:2], 0) == ([], 2), "polls alone wake nobody")
    with tempfile.TemporaryDirectory() as tmp:
        global LOGS, MEDIA_MAX_BYTES
        saved, LOGS = LOGS, Path(tmp)
        try:
            line = add_look("x", "/a/b/20261010T152335Z.jpg", "first layer down | flat")
            check(line.endswith("`20261010T152335Z.jpg`: first layer down / flat")
                  and looks_of("x").read_text(encoding="utf-8") == line + "\n",
                  "a look names its picture and keeps a | from breaking the line", line)
        finally:
            LOGS = saved

    # Publishing: the section lands after Pictures once, and a second publish replaces it.
    body = ("---\nplate: x\n---\n\n# x\n\n## Pictures\n\n![bed](x-media/bed.png)\n\n"
            "## What the slice lays down\n\nwalls\n\n## Your call\n\n- [ ] Approve\n")
    shots = [Path("20261010T151500Z.jpg"), Path("20261010T162000Z.jpg")]
    once = with_print_section(body, print_section("x", shots))
    check(once.index("## Pictures") < once.index(PRINT_HEADING) < once.index("## What the slice")
          and "2 pictures from 15:15 to 16:20 UTC" in once and "](x-media/timelapse.webp)" in once,
          "the print's section goes after the pictures, with both media linked", once)
    twice = with_print_section(once, print_section("x", shots[:1] * 3))
    check(twice.count(PRINT_HEADING) == 1 and "3 pictures" in twice
          and twice.replace(print_section("x", shots[:1] * 3), "") == once.replace(print_section("x", shots), ""),
          "publishing again replaces the section and leaves the rest of the page alone", twice)
    bare = with_print_section("# x\n\n## Your call\n\n- [ ] Approve\n", print_section("x", shots))
    check(bare.index(PRINT_HEADING) < bare.index("## Your call"), "no Pictures: before Your call", bare)

    # A reprint: its own section after the first, its own files, and the first left as it was.
    again = [Path("20261012T030000Z.jpg"), Path("20261012T045900Z.jpg")]
    two = with_print_section(once, print_section("x", again, 0, 2), 2)
    first = print_section("x", shots)
    check(first in two and two.index(first) < two.index("## The second print") < two.index("## What the slice")
          and "](x-media/timelapse-2.webp)" in two and "](x-media/finished-2.webp)" in two
          and "on 2026-10-12" in two and two.count("](x-media/timelapse.webp)") == 1,
          "a reprint's section goes after the first print's, with its own files, the first untouched", two)
    two_again = with_print_section(two, print_section("x", again[:1] * 3, 0, 2), 2)
    check(two_again.count("## The second print") == 1 and first in two_again and "3 pictures" in two_again,
          "publishing the reprint again replaces only its own section", two_again)
    check(with_print_section(two, first) == two, "publishing the first print again changes nothing else")

    # A watch that lost the printer and picked up a finished print: the section says so, and the
    # last picture is not captioned as the print on the bed (split-02, 2026-10-15).
    head = f"{pg.PRINT_LOG_HEAD}\n|---|---|---|---|---|\n"
    sent = "| 2026-10-15 20:24 | sent |  |  | fed #f5547c from AMS 0 · slot 0, 31.77 g by the slice |\n"
    lost_log = (head + sent + "| 2026-10-15 20:24 | watching | 0/22 | 0% | RUNNING |\n"
                "| 2026-10-15 22:03 | lost |  |  | no reply for 10 min |\n"
                f"| 2026-10-15 23:49 | finished | 22/22 | 100% | FINISH, {PICKED_UP} |\n")
    gap = gap_in(lost_log)
    picked = print_section("x", shots, 0, 1, gap)
    check(gap == ("2026-10-15 22:03", "finished", "2026-10-15 23:49")
          and "lost the printer at 22:03 UTC and found the print finished at 23:49" in picked
          and "finished, on the bed" not in picked and "](x-media/finished.webp)" in picked,
          "a lost watch picked up on a finished print: the section says so, the still is not the print", picked)
    clean_log = (head + sent + "| 2026-10-15 20:24 | watching | 0/22 | 0% | RUNNING |\n"
                 "| 2026-10-15 22:15 | finished | 22/22 | 100% | FINISH |\n")
    check(gap_in(clean_log) is None and print_section("x", shots, 0, 1, gap_in(clean_log)) == first,
          "a clean watch: the section as before")
    check(gap_in(lost_log + sent.replace("20:24", "23:55")) is None,
          "a reprint after a lost watch: the gap was the first print's, not this one's")
    with tempfile.TemporaryDirectory() as tmp:
        saved_logs, saved_plates = LOGS, pg.PLATES
        LOGS, pg.PLATES = Path(tmp) / "monitor", Path(tmp) / "plates"
        try:
            pg.PLATES.mkdir()
            p = pg.PLATES / "x.md"
            p.write_text(page_text, encoding="utf-8")
            fr = frames_dir("x")
            fr.mkdir(parents=True)
            for s in ("20261011T213349Z", "20261011T233352Z", "20261012T030042Z", "20261012T045941Z"):
                (fr / f"{s}.jpg").write_bytes(b"")
            got = this_print("x")
            check(got == (sorted(fr.glob("*.jpg")), 1), "no send row yet: every frame, the first print", got)
            append_to_log(p, sent_line("2026-10-11 21:33", [("#f5547c", "AMS 0 · slot 0", 32.24)]))
            append_to_log(p, row_line("2026-10-11 23:33", "finished", _f("FINISH"), "FINISH"))
            append_to_log(p, sent_line("2026-10-12 02:59", [("#f5547c", "AMS 0 · slot 0", 32.24)]))
            frames, n = this_print("x")
            check(n == 2 and [f.stem for f in frames] == ["20261012T030042Z", "20261012T045941Z"],
                  "a second send: only the frames since it, and it is print 2 (the bedface-2 reprint)",
                  f"n={n} {[f.stem for f in frames]}")
        finally:
            LOGS, pg.PLATES = saved_logs, saved_plates
    cmd = webp_cmd([Path("a.jpg"), Path("b.jpg"), Path("c.jpg")], Path("t.webp"))
    check(cmd[cmd.index("c.jpg") - 2:cmd.index("c.jpg")] == ["-delay", "200"] and "-strip" in cmd
          and f"{MEDIA_WIDTH}x" in cmd, "the WebP holds the last frame, is 480 px and drops metadata", cmd)

    # The by-design refusal, on real pictures: a frame showing a QR code (this one says
    # "print-monitor self-test", drawn by segno) in the middle of a timelapse publishes nothing.
    qr = ["#######..###.##...#######", "#.....#....####...#.....#", "#.###.#..###...##.#.###.#",
          "#.###.#.#.##.####.#.###.#", "#.###.#.#.#.##..#.#.###.#", "#.....#..##...#.#.#.....#",
          "#######.#.#.#.#.#.#######", ".........#..#.#.#........", "##...###.##.####....##...",
          ".#...#.#..#....#...##....", "##...#####.##.###...#..##", "####...#..##...#.#####...",
          "#.....##.##....#..##.#.##", "#.##......#.#..###.#.###.", "#..#####.#....##.########",
          "#.#....#..#.#...#.##.##.#", "#..####.#...#########.#.#", "........#.#...#.#...##.#.",
          "#######.#...#.#.#.#.###.#", "#.....#.#.##..#.#...#..#.", "#.###.#..################",
          "#.###.#..##.#....##..#.##", "#.###.#...#.#.##...#....#", "#.....#.##..#..###.#.#..#",
          "#######.#.#####.#....#..#"]
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        saved_logs, saved_plates = LOGS, pg.PLATES
        LOGS, pg.PLATES = t / "monitor", t / "plates"
        try:
            pg.PLATES.mkdir()
            (pg.PLATES / "x.md").write_text(body, encoding="utf-8")
            fr = frames_dir("x")
            fr.mkdir(parents=True)
            side = len(qr) + 8
            pbm = t / "qr.pbm"
            pbm.write_text(f"P1\n{side} {side}\n" + "\n".join(
                " ".join("1" if c == "#" else "0" for c in "...." + row + "....")
                for row in ["." * len(qr)] * 4 + qr + ["." * len(qr)] * 4) + "\n", encoding="ascii")
            for stamp, src in (("20261010T151500Z", None), ("20261010T152500Z", pbm),
                               ("20261010T153500Z", None)):
                art = ["xc:gray60"] if src is None else [str(src), "-scale", "400x400"]
                subprocess.run(["magick", "-size", "800x600", "xc:gray60", *art, "-gravity", "center",
                                "-composite", str(fr / f"{stamp}.jpg")], check=True, timeout=60)
            quiet = Log(t / "x.log")
            rc = publish("x", quiet)
            check(rc == 1 and not media_of(pg.PLATES / "x.md").exists()
                  and (pg.PLATES / "x.md").read_text(encoding="utf-8") == body,
                  "a QR code in a middle frame: refused, nothing written", f"rc={rc}")
            rc = publish("x", quiet, ["20261010T152600Z"])
            check(rc == 2 and not media_of(pg.PLATES / "x.md").exists()
                  and (pg.PLATES / "x.md").read_text(encoding="utf-8") == body,
                  "a left-out name that is no frame (a typo): refused, nothing written", f"rc={rc}")
            rc = publish("x", quiet, ["20261010T152500Z"])
            media = media_of(pg.PLATES / "x.md")
            sizes = [(media / f).stat().st_size for f in ("timelapse.webp", "finished.webp")
                     if (media / f).is_file()]
            text = (pg.PLATES / "x.md").read_text(encoding="utf-8")
            check(rc == 0 and len(sizes) == 2 and max(sizes) <= MEDIA_MAX_BYTES
                  and "2 pictures from 15:15 to 15:35 UTC" in text
                  and "1 picture with someone at the printer left out." in text
                  and (fr / "20261010T152500Z.jpg").is_file(),
                  "that frame left out by name: both WebPs beside the page, under the cap, the "
                  "section saying one was left out, and the frame itself kept in .bambu/",
                  f"rc={rc} sizes={sizes}")

            # The size cap (toys-1, 2026-11-07: 3% over at 60). Noisy frames, where quality moves
            # the size: measured at the first and last step, a cap between the two makes the first
            # try too big and a lower step fit; a cap under the last step refuses, writing nothing.
            for stamp in ("20261010T154500Z", "20261010T155500Z", "20261010T160500Z"):
                subprocess.run(["magick", "-size", "800x600", "plasma:", str(fr / f"{stamp}.jpg")],
                               check=True, timeout=60)
            noisy = [f for f in sorted(fr.glob("*.jpg")) if f.name != "20261010T152500Z.jpg"]
            hi, lo = MEDIA_QUALITY_STEPS[0], MEDIA_QUALITY_STEPS[-1]
            size = {}
            for q in (hi, lo):
                subprocess.run(webp_cmd(noisy, t / f"q{q}.webp", q), check=True,
                               timeout=PUBLISH_TIMEOUT_S)
                size[q] = (t / f"q{q}.webp").stat().st_size
            saved_cap = MEDIA_MAX_BYTES
            try:
                MEDIA_MAX_BYTES = (size[hi] + size[lo]) // 2
                shutil.rmtree(media)
                (pg.PLATES / "x.md").write_text(body, encoding="utf-8")
                rc = publish("x", quiet, ["20261010T152500Z"])
                lapse = media / "timelapse.webp"
                got = lapse.stat().st_size if lapse.is_file() else None
                check(size[hi] > size[lo] and rc == 0 and got is not None and got <= MEDIA_MAX_BYTES
                      and "ev=publish_retry" in (t / "x.log").read_text(encoding="utf-8"),
                      "a timelapse over the cap at the first quality: made again lower, published "
                      "under the cap", f"rc={rc} sizes={size} cap={MEDIA_MAX_BYTES} got={got}")
                MEDIA_MAX_BYTES = size[lo] - 1
                shutil.rmtree(media)
                (pg.PLATES / "x.md").write_text(body, encoding="utf-8")
                rc = publish("x", quiet, ["20261010T152500Z"])
                check(rc == 1 and not media.exists()
                      and (pg.PLATES / "x.md").read_text(encoding="utf-8") == body,
                      "still over the cap at the last quality: refused, nothing written", f"rc={rc}")
            finally:
                MEDIA_MAX_BYTES = saved_cap
        except (FileNotFoundError, subprocess.CalledProcessError) as e:
            check(False, "publishing needs magick and zbarimg", f"{e} (brew install imagemagick zbar)")
        finally:
            LOGS, pg.PLATES = saved_logs, saved_plates

    print(f"self-test: {'PASS' if not fails else f'FAIL ({fails})'}")
    return 1 if fails else 0


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("plate", nargs="?")
    ap.add_argument("--every", type=float, default=30, help="seconds between polls (default 30)")
    ap.add_argument("--lost-after", type=float, default=10,
                    help="minutes with no reply (or no sign of the plate) before giving up (default 10)")
    ap.add_argument("--stall-after", type=float, default=15,
                    help="minutes RUNNING with no new layer or percent before a stalled row (default 15)")
    ap.add_argument("--snapshot-every", type=float, default=10,
                    help="minutes between chamber pictures, 0 for none (default 10)")
    ap.add_argument("--gif", action="store_true",
                    help="only rebuild the plate's timelapse.gif from the frames already taken")
    ap.add_argument("--sent", nargs=3, action="append", metavar=("HEX", "TRAY", "GRAMS"),
                    help="only write the send's row: a tray it fed, its color and the slice's grams "
                         "(repeat for each tray), then exit")
    ap.add_argument("--next", action="store_true",
                    help="for the background watcher: wait until the run log has a row, a picture, "
                         "a timeout or the end past --after, print them and the new cursor, exit")
    ap.add_argument("--after", type=int, default=0,
                    help="with --next: the cursor the last --next printed (lines already seen)")
    ap.add_argument("--wait", type=float, default=9,
                    help="with --next: minutes to wait before printing ev=quiet (default 9, inside "
                         "one 10-minute Bash call)")
    ap.add_argument("--look", nargs=2, metavar=("FRAME", "NOTE"),
                    help="for the background watcher: add what one picture showed to "
                         ".bambu/monitor/<plate>/looks.md, then exit")
    ap.add_argument("--publish", action="store_true",
                    help="put the timelapse and the finished plate on the page, as small WebPs in "
                         "<plate>-media/, refusing any picture where a QR code reads")
    ap.add_argument("--leave-out", action="append", metavar="FRAME",
                    help="with --publish: a picture to keep off the page, such as one showing a "
                         "person (the frame's file name; repeat for each)")
    ap.add_argument("--pick-up", action="store_true",
                    help="take over after a watch that lost the printer: a print found already "
                         "finished or failed is written as that end, not as watching")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.plate:
        ap.error("name a plate")
    if a.next:
        return wait_next(page_of(a.plate).stem, a.after, a.wait * 60)
    if a.look:
        print(add_look(page_of(a.plate).stem, *a.look))
        return 0
    if a.publish:
        code = publish(a.plate, Log(LOGS / f"{page_of(a.plate).stem}.log"), a.leave_out or [])
        refresh_evidence_log()
        return code
    if a.sent:
        when = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M")
        try:
            line = sent_line(when, [(h, t, float(g)) for h, t, g in a.sent])
        except ValueError as e:
            ap.error(str(e))
        page = page_of(a.plate)
        if not page.is_file():
            ap.error(f"no plate page at {page}")
        append_to_log(page, line)
        print(f"ev=row {line}")
        return 0
    if a.gif:
        name = page_of(a.plate).stem
        return 0 if make_gif(name, Log(LOGS / f"{name}.log")) else 1
    code = watch(a.plate, a.every, a.lost_after * 60, a.stall_after * 60, a.snapshot_every * 60,
                 a.pick_up)
    refresh_evidence_log()
    return code


def refresh_evidence_log() -> None:
    """A print that ends puts its plate on the evidence log's waiting list (hook 56 checks it)."""
    sys.path.insert(0, str(ROOT / ".claude" / "skills" / "review-print" / "scripts"))
    import evidence_log
    said = evidence_log.refresh()
    if said:
        print(said)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
