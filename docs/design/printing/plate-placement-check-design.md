# Plate placement check: no plate file leaves the tool with a piece off the bed

**Premise.** Every plate file[^plate-file] we write is checked, the moment it is written and again
before it is sent, so that each piece sits inside the area the printer can print, and the file
tells the slicer[^slicer] which printer that is. A plate that fails stops there with a message that
says what to fix. There is no flag to skip the check.

## 1. The problem

On 2026-12-10, brick-figures-1 (iteration 10) opened in Bambu Studio with the figure's torso, head
and hands past the right edge of the bed (everything right of about x 200; the true-size cap, at
x 162 to 174, was on it). This was the second time that day the same plate had looked wrong in
Studio.

The pieces were not off our bed. Measured from the file, all 13 pieces sit between x 34 and 242 mm
and y 57 and 199 mm, well inside the X2D's 256 × 256 mm bed. The plate file names no printer,
though. `slice coaster` (which writes two-color plates itself) put only the filament settings into
it. Studio therefore opens it on a stand-in printer whose bed is 200 × 200 mm (measured: a headless
slice of the file reports `printable_area = 0x0,200x0,200x200,0x200`), and anything past that line
is "off the plate". Plates from `slice compose` were never affected: Studio's own command line
writes those files, with the whole printer profile in them. A sweep of 62 older plates on this Mac
found the same gap in two older coaster plates (sheets-02, sheets-03) and none in the 60 compose
plates.

Who feels it: Omar, every time he opens a plate in Studio to look before approving it. He has to
spot the stand-in printer, pick "Bambu Lab X2D 0.4 nozzle" by hand, and trust that nothing else
moved. Nothing in our tools noticed, because no check looks at placement at all:

- the fit pre-check before layout only asks whether each piece, and their total area, could fit;
- the layout code places pieces inside the bed, but nothing reads the file back afterwards;
- the send gate's `sliced` check reads the slicer's warnings, so it only fires after a slice, and
  only against whatever bed the slicer used.

## 2. Why it matters, and why now

- **A wrong look is worse than no look.** Omar approves plates from what Studio shows. If Studio
  shows a different bed from the one that prints, the approval rests on the wrong picture.
- **A real off-bed piece would cost a print.** The X2D's right nozzle cannot reach the left
  20.5 mm of the bed. A two-color piece placed there would slice on a one-nozzle bed and fail on
  the printer. Today nothing would catch it before the send.
- **The fix is being found by eye.** Omar has asked for this twice: "still have stuff off plate …
  forces the fixing of these issues". A check that fails the build turns his look into a
  confirmation, not a search.

## 3. The idea

Treat the plate file like a parcel at a weighing station: weigh it every time it is packed, and
again at the door. The packer (the tool that writes the plate) runs the check as its last step. If
the check fails, the tool fails loud and the plate is not handed on. The door (the send gate) runs
the same check again, because a person may have moved pieces in Studio and saved over the file
since.

The check asks three questions of the file alone, with no slicer run:

1. **Does the file name the printer?** If not, Studio will guess, and its guess is wrong.
2. **Does every piece sit inside that printer's bed?** Its outline on the bed, and its height.
3. **Can every nozzle a piece uses reach the whole piece?** On the X2D the right nozzle stops
   20.5 mm short of the left edge, so a piece that uses it must sit right of that line.

The bed sizes come from Studio's own printer profiles[^profile] on this Mac, not from numbers we
copy, so a new Studio release or a new printer brings its own correct bed.

## 4. Context and interactions

```mermaid
flowchart LR
  omar([Omar]) -- "opens, looks, may move pieces, saves" --> studio[Bambu Studio]
  claude([Claude session]) -- "bambu slice compose / coaster" --> tool[Plate tool]
  tool -- "writes" --> file[(Plate file .3mf)]
  tool -- "last step: check" --> check{{Placement check}}
  check -- "reads" --> file
  check -- "reads bed + nozzle reach" --> profiles[(Studio printer profiles)]
  studio -- "reads / saves" --> file
  send[Send gate] -- "runs before every send" --> check
  send -- "only if every check passes" --> printer[[X2D printer]]
```

Legend: the plate tool[^plate-tool] writes the plate file; the placement check reads it and Studio's
printer profiles; the send gate[^send-gate] runs the same check before anything reaches the
printer.

## 5. Use cases

```mermaid
flowchart LR
  claude([Claude session])
  omar([Omar])
  uc1((Build a plate that is ready to open))
  uc2((Learn exactly which piece is off, and by how much))
  uc3((Open a plate in Studio on the right printer))
  uc4((Send only plates that still fit after hand edits))
  uc5((Check any plate file on demand))
  claude --> uc1
  claude --> uc2
  omar --> uc3
  omar --> uc4
  claude --> uc5
  omar --> uc5
```

- A Claude session building a plate cannot finish while a piece is off the bed, so the fix happens
  in that session, not after Omar opens the plate.
- Omar opens a plate and Studio shows the X2D's bed, with no printer to pick by hand.
- Omar moves a piece in Studio and saves; the next send refuses if the move put it off the bed.

## 6. The user-facing surface

No page or button changes. The surface is the command line:

- `bambu slice compose` and `bambu slice coaster` print one new line at the end,
  `✓ placement: 13 piece(s) inside the Bambu Lab X2D 0.4 nozzle bed`, or a `✗` line per problem
  and a non-zero exit.
- `bambu plate-checks placement <plate.3mf>` (new command, beside the existing `plate-checks run`)
  runs the same check on any file, for example after saving from Studio.
- `bambu slice coaster` also prints `prime tower: x …, y …` for a two-color plate.
- `bambu print send`, dry run too, shows a `placement` line beside the existing `ledge` and
  `sliced` lines.

## 7. The pieces and where they live

All of it is inside the `tools/bambu` package, plus one entry in the send gate's list.

| Piece | Where | New / changed | Why |
|---|---|---|---|
| `checkPlacement()` | `tools/bambu/src/placement.ts` | new | the pure check: boxes and bed in, ✓/✗ lines out, so the tests need no Studio |
| profile reader | same file | new | reads the printer's Studio profile through the existing `flattenPreset` (`preset-chain.ts`), so the bed numbers come from Studio, not from `BEDS.x2d` |
| box reader | same file, `pieceBoxes` | new | each build item's box, item and component transforms applied to every vertex |
| tower placer | same file, `towerSpot` | new | the prime tower's spot, where both nozzles reach and clear of the pieces |
| `bambu plate-checks placement` | `tools/bambu/src/commands/plate-checks.ts` | changed | the on-demand command; also what the send gate's list calls |
| last step of compose and coaster | `tools/bambu/src/commands/compose.ts`, `tools/bambu/src/commands/coaster.ts` | changed | run the check after writing the file; exit 1 on ✗ |
| `placement` entry | `.claude/skills/send-plate/plate-checks.yaml` | changed | the send gate runs it on every plate, dry run too |
| printer in the file | `tools/bambu/src/project-settings.ts`, `tools/bambu/profiles/` | new | Studio's own one-filament X2D project settings, widened to the plate's filament count (§8.5) |

```mermaid
classDiagram
  class PrinterBed {
    name: string
    area: polygon
    height: mm
    nozzleReach: polygon[]
  }
  class Footprint {
    object: string
    min: x,y,z
    max: x,y,z
    nozzles: int[]
  }
  class PlacementResult {
    ok: bool
    lines: string[]
  }
  PrinterBed <.. PlacementResult : checked against
  Footprint <.. PlacementResult : checked
```

`PrinterBed` and `Footprint` are new; `PlacementResult` follows the shape the send gate's other
checks already return (one ✓/✗ line each).

## 8. How it works

### 8.1 Reading the printer

The check reads `printer_settings_id` from the file's project settings[^project-settings]. If it is
missing, that is the first ✗: "the plate file names no printer, so Studio will open it on a
stand-in bed". It then opens that profile in Studio's bundle
(`BambuStudio.app/Contents/Resources/profiles/BBL/machine/<name>.json`) and follows `inherits` until
it has `printable_area`, `printable_height` and `extruder_printable_area`. If the profile cannot be
found, that is a ✗ too, never a guess.

### 8.2 Reading the pieces

For each build item, the check applies the item's transform and its components' transforms to the
mesh vertices and takes the box around them. A piece's filament slots come from the `extruder` each
of its parts is assigned in the file's model settings. A slot is not a nozzle (Studio maps slots to
nozzles itself), so the check never guesses which nozzle prints a piece: on a plate with more than
one filament, every piece must sit where every nozzle reaches, the same rule `layOutCoasters`
already lays out to.

### 8.3 The rules

Each rule gives one line naming the piece and the distance:

| Rule | Fails when | Line |
|---|---|---|
| printer named | no `printer_settings_id` | `✗ no printer in the file: Studio opens it on a stand-in bed` |
| on the bed | a box corner is outside `printable_area` | `✗ FIG-HAND-L: 6.1 mm past the right edge (x 262.1 > 256)` |
| under the roof | top above `printable_height` | `✗ TOWER: 12 mm too tall (273 > 261)` |
| nozzle reach | a plate with 2+ filaments has a piece outside the area every nozzle reaches | `✗ SHIRT (x 12.0 to 60.0) is outside the area both nozzles reach (x 20.5 to 256)` |
| on the floor | lowest point is not at z = 0 (±0.01) | `✗ CAP: floats 1.2 mm above the bed` |
| prime tower | on a 2+ filament plate, the tower[^tower] is outside the area every nozzle reaches, or overlaps a piece | `✗ the prime tower (x 15.0 to 50.0, y 220.0 to 270.0) is outside the area both nozzles reach` |
| has pieces | the file has no build items | `✗ the plate file has no pieces on it` |

The file states the tower's corner and width, but not its depth: Studio works that out when it
slices. So the check judges the tower as 50 mm deep or to the back edge, whichever is less. A spot
Studio picked itself passes (phones-01's tower starts at y 209.9).

A file with more than one bed (an order that fills two) holds every piece in one space, with bed 2
drawn one bed and a fifth to the right. Studio's layout puts the beds in a grid √n wide, so a bed
in a later row sits further back. The check reads which bed each piece is on from the model
settings, then judges it against its own bed. This was proved on the two-bed order fixture, whose
second bed's pieces sit at x 499.

Pieces that touch or overlap are not judged here; Studio's arrange and our layout already keep the
gap, and an overlap shows plainly in Studio.

### 8.4 Where it runs

```mermaid
flowchart LR
  write[compose / coaster writes the file] --> c1{{placement check}}
  c1 -- "✗" --> stop1[exit 1, ev=placement_failed, file kept for a look]
  c1 -- "✓" --> done[plate ready to open]
  done --> edit[Omar may edit in Studio and save]
  edit --> send[print send, dry run or real]
  send --> c2{{placement check, again}}
  c2 -- "✗" --> stop2[send refused]
  c2 -- "✓" --> rest[the other send checks]
```

The file is kept on a failure so it can be opened to see the problem; the non-zero exit and the
`ev=placement_failed` log line are what stop the next step.

### 8.5 The root cause: put the printer in the file

The check made the coaster plates fail on rule 1, which is the point: it forced the fix. The fix
writes the printer into the file the way Studio itself does. A project Studio writes carries its
whole, flattened profile (579 keys, `"from": "project"`); ours carried 4 filament keys. Three
earlier tries at adding a few printer keys were refused by Studio as "invalid config", which fits a
partial profile being rejected.

Two routes were tried, in order:

1. **Studio's own export.** Studio's command line hangs on `--export-3mf` for a multi-filament
   plate (docs/issues/coaster-3mf-filament-shape-and-export-hang.md §3), so it cannot write our
   two-color file for us.
2. **A Studio-written profile, widened (chosen).** `tools/bambu/profiles/` keeps the project
   settings of a one-filament X2D plate Studio wrote (phones-02), and the same plate with two
   filaments (phones-01). Comparing them gives the rule for n filaments: 131 keys hold one block
   per filament; `filament_self_index` holds the slot number per extruder variant; the purge table
   `flush_volumes_matrix` is n × n per nozzle; two bookkeeping lists hold n + 2 entries.
   `widenProjectSettings` applies it, and a test proves that widening the one-filament file to two
   gives Studio's two-filament file exactly, apart from the purge table Studio works out from the
   colors and the prime tower's spot.

Proof: the rebuilt brick-figures-1 opened in Studio as "Bambu Lab X2D", both 0.4 nozzles, two PLA
Basic slots, "0.20mm Standard @BBL X2D", every piece on the 256 mm bed, no printer picked by hand.

That proof found one more problem: the prime tower kept the template's spot (x 15, y 220), inside
the strip only the left nozzle reaches. So `slice coaster` now places the tower itself
(`towerSpot`: back-right first, where both nozzles reach, 5 mm clear of every piece and edge, a
50 mm depth assumed since Studio works the real depth out from the purge volume), and the check has
the "prime tower" rule above. Purge volumes between colors default to 900 mm³, the highest Studio
wrote on phones-01: safe against color bleed, at some purge time; Studio's "Purging volumes" button
recomputes them from the colors.

The template holds one process and one filament: "0.20mm Standard" and PLA Basic. A recipe may
ask for something else. brick-figures asks for "Naqsh supports bed only", which is built on
0.20mm Standard and turns supports on. `applyRecipePresets` checks each preset the recipe names.
A preset built on the template's own has its extra settings laid on top, and its name goes into the
file. Any other preset, such as another filament or nozzle, stops the build with a message to add
a template for it. So a plate never ships with settings its recipe did not ask for.

The sweep after these rules: 77 files, every plate in `build/plates/` and every order fixture. 75
pass. sheets-02 and sheets-03 fail because they are older coaster plates that name no printer; a
rebuild with `slice coaster` fixes them.

## 9. Alternatives and the decision

| Option | What it buys | What it costs or risks | What it checks |
|---|---|---|---|
| **A. Our own check from the file, at write and at send (chosen)** | runs in under a second, no slicer, names the piece and the distance, catches hand edits | we read Studio's profile format; a format change breaks the reader (loudly) | the file's real geometry against Studio's own bed numbers |
| B. Rely on Studio's slice ("partly inside, can not be sliced") | Studio's own rule, nothing to build | needs a slice, which crashes on our two-color plates (exit 139); checks against whatever printer the file names, so it passes the stand-in bed's view or misses the nozzle-reach rule | only the bed the slicer happened to load |
| C. A Claude Code hook after every `bambu slice` command | runs whatever tool or person typed the command | only fires inside Claude sessions; misses a plate built from `make` or the hub, and misses Studio saves | the same as A, in fewer places |
| D. A git pre-commit check | blocks a commit | plate files are build output and are not committed, so it never sees them | nothing |
| E. Only fix the printer in the file, no check | Studio shows the right bed | the next real off-bed piece, or nozzle-reach miss, is again found by eye | nothing |

**Decision (D-134 in the decisions log): A, plus the root fix in §8.5.** It is the only option that runs for every way a plate
gets made and every send, and it is the one that names the problem. B stays useful as the slicer's
own second opinion through the existing `sliced` send check. Standard practice backs this shape:
validate an artifact in the step that produces it, and again at the gate that consumes it.

**What would reverse it:** Studio's command line slicing our plates reliably with the right
printer. Then B would see everything A sees, and A could become a thin reader of the slicer's
warnings.

**Did this need web research?** No. Every open question had a better source on this Mac than the
web: Studio's binary holds its own off-bed message ("partly inside, can not be sliced"); files
Studio wrote show the full profile it expects and how it grows with the filament count; the X2D's
bed and nozzle reach are in Studio's profile in the app bundle; and opening the result in Studio
proved it. Had a Studio-shaped profile still been refused, Studio's public source, searched for
the error text, was the next step.

## Glossary

[^plate-file]: **Plate file**: the `.3mf` file our tool writes for one print: the meshes, where each
    sits on the bed, and the settings. Studio opens it; the printer is sent a sliced copy.
[^slicer]: **Slicer**: the program (here Bambu Studio) that turns the plate file into the
    printer's step-by-step instructions, layer by layer.
[^profile]: **Printer profile**: a JSON file in Studio's app bundle that describes one printer and
    nozzle size: its bed outline, its height, how far each nozzle reaches. Profiles inherit from
    more general ones, so the numbers may sit a few files up the chain.
[^plate-tool]: **Plate tool**: `tools/bambu/bin/bambu slice compose` (plates from a recipe) and
    `bambu slice coaster` (colored and multi-part plates). Both write the plate file.
[^send-gate]: **Send gate**: `bambu print send`, which refuses to send unless every check in
    `.claude/skills/send-plate/plate-checks.yaml` passes and Omar has said yes.
[^tower]: **Prime tower**: a small block Studio prints beside the pieces on a multi-color plate,
    where the nozzle purges the old color at each change. On the X2D both nozzles must reach it.
[^project-settings]: **Project settings**: `Metadata/project_settings.config` inside the plate
    file, a JSON list of slicer settings. When it names no printer, Studio uses a stand-in.

## Appendix

### A.1 Measured footprints of brick-figures-1, iteration 10 (2026-12-10)

Every build item has the identity transform, so the vertices are bed coordinates. X2D bed 0 to
256 in x and y; the right nozzle reaches x ≥ 20.5.

| Object | x (mm) | y (mm) | z (mm) |
|---|---|---|---|
| SEATS | 92.5 to 183.9 | 57.5 to 77.9 | 0 to 4.0 |
| SHIRT plate / emblem | 34.9 to 147.9 | 102.9 to 146.7 | 0 to 2.4 |
| CAP | 162.3 to 174.4 | 102.9 to 120.8 | 0 to 7.4 |
| FIG-TORSO | 188.8 to 211.6 | 102.9 to 114.9 | 0 to 26.4 |
| FIG-HEAD | 226.0 to 241.6 | 102.9 to 118.5 | 0 to 16.7 |
| FIG-CAP | 34.4 to 52.6 | 171.7 to 198.5 | 0 to 11.1 |
| FIG-HIPS to FIG-HAND-L | 66.5 to 242.1 | 171.7 to 183.7 | 0 to 22.0 |

All inside the X2D bed. The emblem part (SHIRT, object 3) starts at z 1.2 because it is the inlay
inside the plate, not a separate piece; rule "on the floor" is judged per build item, not per part.

### A.2 The X2D profile

`/Applications/BambuStudio.app/Contents/Resources/profiles/BBL/machine/Bambu Lab X2D 0.4 nozzle.json`
(inherits `fdm_bbl_3dp_002_common`): `printable_area` 0x0, 256x0, 256x256, 0x256;
`printable_height` 261; `extruder_printable_area` "0x0,256x0,256x256,0x256" and
"20.5x0,256x0,256x256,20.5x256".

### A.3 Related

- The check: `tools/bambu/src/placement.ts:L267 "export function checkPlacement("`; the tower
  placer `tools/bambu/src/placement.ts:L230 "export function towerSpot("`.
- The widening: `tools/bambu/src/project-settings.ts:L83 "export function widenProjectSettings("`.
- Fit pre-check: `tools/bambu/src/commands/compose.ts:L807 "export function bedFitPrecheck("`.
- Layout: `tools/bambu/src/commands/coaster.ts:L204 "export function layOutCoasters("` (already keeps x ≥ 20.5).
- Send gate list: `.claude/skills/send-plate/plate-checks.yaml`; its loader
  `tools/bambu/src/plate-checks.ts:L123 "export function loadPlateChecks("`.
- The printer-settings problem as first met: `docs/issues/brick-figure-folded-faces.md`, last section.
