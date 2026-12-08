---
name: setup-bambu-x2d
description: Set up the Bambu Lab X2D (AMS combo) so Claude Code can drive it — install Bambu Studio, enable LAN + Developer Mode, wire the griches MCP, and stand up the tools/bambu CLI. Use when connecting the new printer to Claude, wiring up printing, choosing Bambu Studio stable vs beta, deciding Bambu Connect vs Developer Mode, or when `bambu setup doctor` reports something missing.
---

# Set up the Bambu X2D for Claude Code

This skill takes a boxed **Bambu Lab X2D AMS Combo** to the point where Claude can go from a bikar
`.bkr`/STL to a logged plate with one allow-listable command. It is the *judgment* layer; the
*mechanics* live in the [`tools/bambu`](../../../tools/bambu/README.md) CLI, and the *transport*
is a community MCP. Read this before touching the printer, then let the CLI's `--help` carry you.

## The three layers (why it's split this way)

```
this skill        → when/why, the decisions, the setup order        (judgment)
tools/bambu CLI   → our verbs, --help; bikar→slice→dispatch→record   (mechanics, one command)
  → griches MCP   → control/status/upload/AMS transport (status, dispatch and camera are now first-party: D-055, camera-tls-pin)
  → BambuStudio CLI → headless slicing
  → AppleScript   → GUI-only actions (Bambu Connect, some Studio dialogs)
Bambu firmware    → MQTT 8883 / FTPS 990 / X.509 (Developer Mode opens these on the LAN)
```

We **do not** reimplement the transport. The MQTT/FTPS/X.509 layer is exactly what Bambu's
firmware keeps changing (the January-2025 Authorization Control System is the current example), and
the community MCP already tracks it. We own only our glue — the setup order below and the
bikar→slice→dispatch→record workflow — and delegate everything else. (Consume, don't reimplement:
the same rule this repo applies to bikar.)

## Decisions (settled — don't re-litigate)

| Decision | Choice | Why |
|---|---|---|
| Control mode | **Developer Mode** (open MQTT/FTP on the LAN) | An MCP can only drive the machine over open MQTT/FTP; Bambu Connect alone only *routes slicer prints* and won't accept MCP control. |
| Transport MCP | **griches/bambu-mcp** | Best-maintained (MIT, `claude mcp add`), multi-printer, already handles the X.509 auth. Slicing lives in our CLI, not the MCP. |
| Bambu Studio | **Stable first, 2.8.x beta only if the X2D or dual-nozzle profiles are missing** | The X2D is new hardware; betas install side-by-side, but a beta 3MF can't upload to MakerWorld. |
| Build strategy | **Skill + CLI over the community MCP** | Reuse the moving-target transport; own only what's ours. |

**Bambu Connect vs Developer Mode** — the distinction that trips people up: Bambu Connect is the
*default, closed-source* path that lets a third-party slicer hand a sliced file to the printer
through an authorization broker; it does **not** expose the machine to arbitrary control. Developer
Mode is the *opt-in* that leaves MQTT, live stream, and FTP open on your LAN — which is what an MCP
needs. Enabling it means **you own the LAN security and Bambu won't support that mode.** We still
install Bambu Connect: it's the GUI/AppleScript fallback for actions with no headless path.

## The setup tasks (do in order)

1. **Network the printer, then find it.** Put the X2D on the LAN. Rather than reading the IP off
   the touchscreen, run `bambu setup discover`: it passively listens for the printer's own SSDP
   broadcast (receive-only — safe to run during an active print) and reports IP, serial, model,
   firmware, and — the tell — `connect cloud`. A printer still `cloud`-bound has **not** had LAN +
   Developer Mode enabled (step 3), so no host you configure will pass `doctor`'s LAN-reach yet.
2. **Install Bambu Studio** — stable: <https://bambulab.com/en/download/studio>. Launch it, add the
   X2D. If the printer or its dual-nozzle/auxiliary profiles are missing, install the **2.8.x beta**
   alongside (they coexist). X2D support reference:
   <https://bambulab.com/en/support/804923811139526656>.
   *Optional — Studio's **Network Plugin**: not needed for our CLI dispatch (`bambu print send` goes
   over MCP → MQTT/FTPS via Developer Mode, step 3). It is Studio's own component, required only to
   send or monitor a print **from inside Studio** — e.g. the print-model owner-gate's "open the sliced
   plate in Studio and hit Print" review path. Install it if you'll drive prints from Studio's GUI;
   skip it for the headless CLI path.*
3. **Enable LAN Mode, then Developer Mode** on the printer touchscreen — the button path is
   **gear / Settings → LAN Only Mode → ON → Developer Mode → ON** (Developer Mode only appears once
   LAN-only is on; on the X2D's H2-series firmware these sit under **WLAN / Network**). **Accept the
   disclaimer** — you own the LAN security from here. This is the step that opens **MQTT 8883 / FTP /
   live stream**; LAN-only *without* Developer Mode still won't accept MCP control. Then **read the
   access code** off that same network panel and record it with the **serial**. Labels shift between
   the X-series and H2-series UIs — if the wording differs, it is still the same two toggles.
   Step-by-steps: [enable LAN mode](https://wiki.bambulab.com/en/knowledge-sharing/enable-lan-mode) ·
   [enable Developer Mode](https://wiki.bambulab.com/en/knowledge-sharing/enable-developer-mode).
   Background on the authorization system:
   [Bambu Connect wiki](https://wiki.bambulab.com/en/software/bambu-connect) ·
   [Bambu's announcement](https://blog.bambulab.com/updates-and-third-party-integration-with-bambu-connect/).

   **Storing the access code (it is a secret).** Two options: (a) paste it into the gitignored
   `.mcp.json` (`bambu setup mcp` prints the block), or (b) — preferred — keep it encrypted-at-rest
   with **dotenvx**: `dotenvx set BAMBU_TOKEN "$(pbpaste)"` writes an encrypted `.env` (commit-safe;
   the private `.env.keys` is gitignored, never committed). `dotenvx set` decrypts every value in
   the file and runs a `$(command)` hidden in any of them, and anyone who can push can plant one.
   So before any `dotenvx set`, read the file the safe way: `tools/bambu/bin/bambu setup check-env .env`
   decrypts every value through a single-quoted copy and refuses one holding `$(`. If bambu or the
   commit check refuses a line of `.env`: open `.env` in an editor and delete that line (it names
   the line number). Then check the rest of the file with `tools/bambu/bin/bambu setup check-env .env`.
   Only when it passes, set the value again, typed at a hidden prompt rather than on the command
   line: `read -rs v && dotenvx set KEY "$v" -f .env; unset v`. That keeps it out of your shell
   history; dotenvx set takes no value on stdin, so it is in dotenvx's arguments while it runs
   (docs/issues/dotenvx-command-substitution.md). The CLI reads that `.env` itself,
   decrypting it with the key in `.env.keys`, so a bare `bin/bambu …` works; no `dotenvx run`
   wrapper is needed (config precedence is env → `.mcp.json` → `.env`). Add the non-secret
   `PRINTER_HOST` / `BAMBU_SERIAL` / `BAMBU_MODEL=x2d` the same way.
4. **Install Bambu Connect** (the GUI fallback path): <https://wiki.bambulab.com/en/software/bambu-connect>.
5. **Wire the MCP.** Copy [`.mcp.json.example`](../../../.mcp.json.example) to `.mcp.json` (gitignored
   — it carries the token) and fill in host/serial/token/model=`x2d`. `bambu setup mcp` prints the
   block. MCP repo: <https://github.com/griches/bambu-mcp>.
6. **Build the CLI.** `cd tools/bambu && npm install` (repo-pinned Node — see the README).
7. **Preflight:** `bambu setup doctor` (add `--probe-mcp` for a live handshake). Fix every `✗`
   before going further; a `!` is a warning you can proceed past.
8. **Pin the printer's certificate, then prove transport, read-only.** `bambu setup printer-pin`
   saves the printer's certificate once (it sends no credentials, and prints the issuer, expiry
   and fingerprint). Every connection checks it: MQTT, FTPS and the camera
   ([why](../../../docs/issues/camera-tls-pin.md)). Then `bambu status show` returns live temps/AMS. This reaches the
   printer *without sending anything* — trust the pipe before any dispatch. The **second read-only
   proof** is `bambu header --plate <plate.3mf>`: it joins the live frame with a sliced `.3mf` to
   fill the Plate-1 bench sheet's profile header, so a first-time setup learns the read path *and*
   the bench-sheet filler before first dispatch. It, too, moves nothing (one `pushall` + an `unzip`
   of the plate), and leaves the genuinely-manual fields (ambient/enclosure/caliper) as blanks.
   The **third read-only proof** is the camera: `bambu status camera -o bed.jpg` saves one frame.
   Open it. Every later `print send` takes one of these before it asks, so a send can show the bed
   is empty.
9. **Slice a test plate:** `bambu slice plate <model.stl>` (headless via the BambuStudio CLI;
   `--dry-run` prints the exact invocation, `--settings`/`--filament` pass profiles, and raw
   BambuStudio flags go after `--`). A `.bkr` must be rendered to STL first — slicing is not bikar's job.
10. **A dispatch needs Omar's approval on the plate's page.** `bambu print send <plate.3mf> --record`
    refuses unless the page in `docs/design/plates/` carries a live approval (D-093: his tick, or his yes in
    chat written onto the page; one approval per send, or a production plate's standing approval, D-095) and the printer is idle. Then it asks at a TTY;
    `--yes` skips only that question (`--dry-run` shows what it would send without sending).
    `--record` scaffolds a draft under the gitignored `.bambu/records/`.

## After setup — how we actually print

The CLI groups map to the workflow: `slice` (BambuStudio CLI) → `print send --record` (dispatch via
the MCP + scaffold a draft record under the gitignored `.bambu/records/`) → fill it in → `validate
record .bambu/records` (the record passes [`docs/design/printing/prints-tab-design.md`](../../../docs/design/printing/prints-tab-design.md)
§4 and the prints gate) → move the finished dir into `docs/prints/<date>-<slug>/`. Drafts stage in
`.bambu/` because the prints gate is **whole-tree**: an incomplete record under `docs/prints/` would
block every commit. `validate mesh <model.bkr>` runs bikar's min-strut/FDM `--check`, and `validate
plate` runs the 23-rung calibration table (`calibration-design.md` §7, D-014). A plate is
only a *prototype* if it answers a question — restate the questions first, exactly as the
[`prototype`](../prototype/SKILL.md) skill requires; if none would be answered, it's decoration.
Coupons that measure the *(machine, material, nozzle, profile)* settle a `CAL-*` bet via
[`calibrate`](../calibrate/SKILL.md), against the expectation table in
[`docs/design/printing/calibration-design.md`](../../../docs/design/printing/calibration-design.md) §7. Render/thumbnail checks are
[`validate-render`](../validate-render/SKILL.md)'s job. The per-print rubric the CLI reads at runtime
is in [`rubric.md`](rubric.md).

## Build plates and print options

The X2D runs its own checks before and during a print, and they are switched on the printer, not
in the slice. They live on the printer screen under **Settings > Print Options**, and in Bambu
Studio under **Device > Print Options** (Idle Heating Protection is in Studio's separate Safety
Options). The setting lives on the printer, so the screen and Studio show the same value. Whether
it survives a restart or a firmware update is not written anywhere found, so look at the screen
after either. Sources and confidence for every row:
[the plate research](../../../docs/research/2026-10-07-third-party-plates.md#recommendation).

**From the CLI** (Studio must be closed: the printer takes one connection at a time):

- `bambu options show` reads every switch and is safe to run any time. Its `non-Bambu plate`
  column is this table's right-hand side.
- `bambu options set <option> on|off` switches one: `foreign-object`, `plate-type`,
  `plate-alignment` or `displacement`. It refuses mid-print, sends the command the way Studio
  does, waits, then reads the switch back (`✓`, `✗`, or `?` when the printer does not report it).
  It changes the printer for every print after it, so run it only on Omar's go in chat for that
  change, and pass `--yes` only then. The AI checks are shown, not set; switch those at the
  printer. After the first `set` on this printer, look at the screen and confirm it agrees.
- `bambu options for-bed <plate> --yes` sets Foreign Object Detection and Type Detection to fit
  the plate the newest bed verdict saw: off for `--non-bambu`, on for `--bambu-plate`, and it
  refuses a verdict that says neither (one written before the flags existed). The
  send-plate skill runs it at every bed look, with no ask: Omar made these two switches standing
  on 2026-10-07 ([D-108](../../../docs/working-model/decisions-log.md)). The send's `options:`
  line refuses a switch that does not fit the plate.

| Option | Bambu's own plates (gold Textured PEI) | A non-Bambu plate (the glacier) |
|---|---|---|
| Foreign Object Detection | on | **off**: Bambu's X2D page says third-party plates give false alarms (0500-806E) |
| Build Plate Detection > Type Detection | on | **off**, or press "Ignore this and Resume" on 0500-8062 each print |
| Build Plate Detection > Alignment Detection | on | on; off only if 0500-808C fires on a plate that is plainly seated |
| Printed Part Displacement | on | on |
| AI checks (spaghetti, pile-up, clumping, air printing) | on | on |
| Filament Tangle, Idle Heating Protection | on | on |
| First Layer Inspection | not offered on the X2D | not offered on the X2D |

Both switches are printer-wide, so after a glacier print they stay off until the next send's
`options for-bed` sees a Bambu plate and switches them back on. With them off, nothing checks for
a print left on the bed or for a slice made for the wrong plate, so the bed photo and the slice's
plate type carry it alone.

**Slice for the plate on the bed.** The gold plate is `--plate-type textured_plate`. The glacier is
`--plate-type hot_plate` ("Smooth PEI Plate / High Temp Plate"): the X2D's start G-code lowers the
nozzle 0.02 mm for Textured PEI only, so a smooth plate sliced as Textured gets a squashed first
layer. PLA stays at 55 °C either way. The printer reports both plates as P0101, so the send takes a
smooth slice on P0101 only when the bed verdict names the plate it saw
([send-plate step 4](../send-plate/SKILL.md#a-non-bambu-plate-the-glacier)).

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `discover` finds nothing | wrong subnet / guest VLAN, or long broadcast gap | same LAN as the printer; raise `--timeout` (it broadcasts every ~30s) |
| `discover` shows `connect cloud` | LAN + Developer Mode not enabled | enable both on the touchscreen (step 3); the field flips off `cloud` |
| `printer config missing` | env + `.mcp.json` both unset | copy `.mcp.json.example`; `bambu setup mcp` |
| `LAN reach …:8883 no connection` | Developer Mode off, or wrong IP | re-enable LAN + Developer Mode; recheck the IP with `bambu setup discover` |
| `MCP handshake FAIL` | token/serial wrong, or model unsupported | re-copy the access code; verify `x2d` is accepted (`--probe-mcp`) |
| `no status-like tool found` | griches renamed/omitted a tool | run `--probe-mcp` to list tools; update the CLI's hints |
| `Bambu Studio not found` | not installed, or non-standard path | install it, or set `SLICER_PATH` |
| `ffmpeg is not on PATH` | ffmpeg absent | `brew install ffmpeg` (only for snapshots) |
| `no pinned printer certificate for <serial>` | the printer's certificate was never saved | `bambu setup printer-pin` once |
| `the printer's TLS check failed` / `the camera's TLS check failed` | a factory reset or a renewed certificate — or not the pinned printer | after a reset, `bambu setup printer-pin` again; otherwise check the IP is the X2D. Never turn the check off |
| `no certificate from <host>:8883` | LAN mode off, or wrong IP | turn LAN mode on at the touchscreen; recheck the IP |
| 0500-806E "foreign objects detected on heatbed" on an empty bed | a non-Bambu plate (sld-1 on the glacier, 2026-10-07) | a bed verdict with `--non-bambu`, then `bambu options for-bed <plate> --yes` ([build plates](#build-plates-and-print-options)); on a Bambu plate, clear the bed |
| 0500-8062 "print plate marker was not detected" | a plate whose marker the X2D cannot read, the glacier included | Type Detection off (`options for-bed` on a `--non-bambu` verdict), or "Ignore this and Resume"; Bambu also suggests cleaning the marker strip |
| 0500-8051 plate type does not match | the slice was made for another plate (sheets-04b) | slice again with `--plate-type` for the plate on the bed |
| 0500-808C alignment | the plate is not seated, or the toolhead camera misread it | reseat the plate; turn Alignment Detection off only if it fires on a plate that is plainly seated |
| `✗ plate: … the printer reports P0101` on a glacier slice | no bed verdict, or one that named Textured | look at the photo, then `bambu bed verdict <name> --plate-type hot_plate --non-bambu …` with a note naming the glacier |
| osascript timed out | a GUI dialog is blocking | dismiss the dialog in the app; GUI fallback can't proceed past a modal |
| no `bambu-x2d` machine target in bikar | `machines.ts` ships no X2D entry (Bambu side is x1c/p1s/a1/a1-mini) | add the `PrintTarget` in bikar (`packages/knobs/src/machines.ts`); it rides single-nozzle-labelled FDM per **D-053** — the dual nozzle lives in the label + profile header, not a widened schema. Build volume is read off the device, not invented |

## Rules

- **Developer Mode is a security decision you own.** Say so out loud before enabling it; it's
  outward-facing and owner-gated.
- **The token is a secret.** It lives only in the gitignored `.mcp.json`; never commit it, never
  print it in full (the CLI masks it).
- **Read-only before write.** `status show` must succeed before any `print send`.
- **A dispatch needs Omar's live approval on the plate page** (D-093), one per send. The CLI checks it,
  checks the printer is idle, and confirms before sending.
- **The safety boundary — our layer guards dispatch and secrets; the firmware guards the hardware.**
  We never emit raw motion G-code — we hand a slicer-produced `.3mf` to the MCP, so nothing here can
  drive the toolhead into the bed. Thermal cutoffs, stall / collision detection, homing,
  filament-runout and dual-nozzle collision avoidance are **all firmware**. The residual first-print
  risks are operator-side and **non-damaging**: poor first-layer adhesion (spaghetti), no filament
  loaded, or a dual-nozzle profile mismatch — worst case is a failed print and cleanup, **not a broken
  machine**. So the two controls that actually matter on a first print are **attend the first layer**
  and **keep dispatch confirm-before-send**. On Plate 1 this is doubly load-bearing: MC-6 towers print
  on **bare plate, no brim, by design** (that IS the adhesion test), so first-layer watching is the
  measurement, not just caution.
- Full sequencing and the build-vs-buy reasoning: [`first-print-campaign.md`](../guide-print/first-print-campaign.md).
