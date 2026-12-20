# print-model best practices (read at run time)

Grounded rules the print-model design doc establishes, **plus our own real examples** as we practice
them. This file is **self-healing**: a defect found on a real plate graduates into an example that
fails-before / passes-after the next plan — the repo's graduation rule
([`CLAUDE.md`](../../../CLAUDE.md), "The graduation rule") applied to printing. Grounded rules and their
hedges are attributed in the print-model design doc (docs/design/printing/print-model-design.md, PR #191) and its
research file; this file adds *our* data on top.

> **How to read this file.** Every rule below carries a **confidence tag** so a plan can weight it
> honestly — a master states how sure they are, not just what they'd do:
> - **[grounded]** — cited to a source the research file records as actually fetched.
> - **[attributed]** — from a named community/secondary source, carried *with its hedge* (K1); we have
>   not measured it on this machine, so it is advice, not a datum.
> - **[wants-CAL]** — unmeasured on *our* X2D; a real plate would settle it. The bet id, where one is
>   registered, is named so a reading can close it.
> - **[measured]** — our own datum from a plate that came off *this* machine. There are none yet; task
>   #46 wires the graduation that fills this tag, and every [attributed]/[wants-CAL] rule is a candidate
>   to be *replaced* by a [measured] one the first time a plate settles it.
>
> Numbers and their `**Default:**` markers live in the design doc (docs/design/printing/print-model-design.md §5.x),
> which owns them; this file states the *rule* and its confidence and points there — it never restates a
> default (DRY, one owner per number).

## Our examples (real, from this project)

- **Known-good X2D Plate-1 slice trio.** machine `Bambu Lab X2D 0.4 nozzle` · process
  `0.20mm Standard @BBL X2D` · filament `Bambu PLA Basic @BBL X2D 0.4 nozzle`. Slices clean end-to-end
  to an X2D-headed `.3mf` (`printer_model = Bambu Lab X2D`, `nozzle_diameter = 0.4,0.4`). Source: memory
  *bambu-x2d-bringup* and the Plate-1 bench sheet.
- **MC-4 overhang fan → supports OFF.** The calibration fan coupon is sliced deliberately with supports
  off (its whole point is to read unsupported overhang) — a calibration case where the setting is a
  *measurement*, not a choice. Pre-flight eyeballed OK (full 360° funnel, base on bed, flare up).
- **The whole 23-rung machine card slices onto one plate in one command.** No composite STL and no CLI
  change: pass one rung as the `slice plate <model>` positional and the other 22 after `--`, with
  `--arrange` — the verb forwards the trailing STLs to BambuStudio as model files and libnest2d packs
  them (`bambu slice plate MC1BoreSweep.stl --arrange -s "Bambu Lab X2D 0.4 nozzle;0.20mm Standard @BBL
  X2D" -f "Bambu PLA Basic @BBL X2D 0.4 nozzle" -- <22 more .stl>`). Sliced 2026-09-17 to a valid
  23-object X2D `.3mf` (89.7 cm³, one material/profile/session — the card's hard requirement).
- **Card slice → brim OFF is not a no-op; the default profile fights you.** The shipped
  `0.20mm Standard @BBL X2D` process carries `brim_type = auto_brim`, which **silently brims the MC-6
  towers** (found on the 2026-09-17 slice: a `; FEATURE: Brim` block inside MC6Tower05's footprint) —
  brim on an adhesion coupon invalidates `CAL-BED-01`, and on the MC-5 plate would mask warp
  (`CAL-WRP-01`). The bench-sheet pre-flight already *requires* "bare plate, no brim/raft"; this is the
  mechanism that makes it non-trivial. Fix: force `brim_type = no_brim` plate-wide. Headless, an
  *inheriting stub* (`"inherits": "0.20mm Standard @BBL X2D"`) is rejected `process not compatible with
  printer` (the parent's `compatible_printers` is dropped); **materialize the full process JSON with only
  `brim_type` flipped** and pass it as the process token. (The cause is wider than the stub: the Studio CLI
  does not follow `inherits` at all, BambuStudio #6836, so *any* preset handed over unflattened slices on
  Studio's built-in values for every key a parent sets. `bambu slice plate`/`compose` now flatten every
  chain themselves and check the 3MF afterwards — `tools/bambu/src/preset-chain.ts`; a stub passed through
  `bambu` has not been re-tried.) Re-sliced: brim 0, supports 0, raft 0. (A loose
  skirt remains — neither brim nor raft, not attached to a coupon, so it does not touch the reads.)
  **Runnable form:** [`scripts/slice-machine-card.sh`](scripts/slice-machine-card.sh) does both (materialize
  no-brim + one-command 23-rung slice) — the fallback until a `bambu slice plate … --no-brim` flag lands
  (rubric §Self-healing, Reusable scripts).
- **N copies of ONE MakerWorld model onto one plate — same mechanism, no `--copies` flag (2026-09-18).**
  The fun-print ask "print 20 of this egg" (find-model pulls the *Mini Twisted Dragon Egg*,
  makerworld.com/en/models/2993035 → here to pack). There is no `bambu slice --copies N`; `--arrange`
  packs the objects *present*, it does not *multiply* one. The card example already showed the trick:
  N total instances = 1 positional + (N−1) of the **same file** after `--`, with `--arrange`; libnest2d
  packs them. **Runnable form:** [`scripts/slice-copies.sh`](scripts/slice-copies.sh) `<model> <N>` —
  defaults to the X2D trio, `OUT`/`OUTDIR` env-overridable — the fallback until a `bambu slice plate …
  --copies N` flag lands. Verified N=3 and N=5 on the egg STL → valid X2D plate, objects = N, 0.4 mm.
  Gotchas found doing it for real:
  - **A decorative/organic model raises a by-design "floating regions" warning per copy** (the egg is a
    supportless overhang by design; raw-STL `--arrange` = 1 warning/copy, so N=20 → 20). The calibration-
    grade `bambu print send` gate is **fail-closed** and blocks on them; so does `validate sliced` (its
    warnings check is baked in — no flag tolerates a by-design advisory). For a fun print, **send from the
    Bambu Studio GUI** (`bambu slice open <plate>` → Print) — it shows the note but does not block. Only
    whitelist in `.claude/gates/expected-slicer-warnings.json` if it is genuinely by-design *and* you want
    the gated CLI path. **Do not "fix" it with supports** on a model built to print without them. This is
    why `slice-copies.sh` treats a warnings-but-sliced exit as a *note* and runs `validate sliced` only for
    the displayed facts (objects/machine/nozzle/realized brim) rather than as a hard gate on a warnings slice.
  - **An authored `.3mf` warns less than the raw STL.** Slicing the vendor's oriented `.3mf` raised only
    1 floating-regions warning where 20 raw-STL copies raised 20 — the author's on-bed orientation removes
    most of the overhang the auto-arrange re-introduces. Prefer the authored `.3mf` when the vendor ships one.
  - **`-o` footgun: pass a BASENAME, steer with `-d`.** `slice plate` resolves `-o` relative to the input
    model's directory, so an **absolute** `-o` gets *concatenated* onto the input dir (`…/Downloads//private/
    tmp/…`) and the slice fails (exit 243). `slice-copies.sh` always passes `-o <basename>` + `-d <OUTDIR>`.
  - **NOT the `.3mf` regex-repack path.** Hand-editing the `.3mf` `<build>` to replicate the build item
    works but is a second, fragile code path (segfaults BambuStudio if `Metadata/*.config` members are
    dropped; must preserve `<build p:UUID=…>`). `--arrange` over repeated positionals reuses a capability
    the slicer already owns — one code path, no surgery (repo tenet "a migration never buys a fork").
- **Spread copies on an EVEN grid derived from the shape — the default for a display layout (2026-09-18).**
  Tight packing (`--arrange`/`slice-copies.sh`) minimizes bed use — right for production, wrong when the
  ask is "lay these out evenly with room between them and a margin around the edge". **Default rule for
  spacing multiple copies of one piece as a display:** divide the bed into N equal cells per axis and
  **centre one piece in each cell**. With bed `B`, footprint `f`, `N` cells on an axis: `pitch = B/N`;
  cell centres at `pitch·(i+0.5)`; **inter-piece gap = pitch − f**, and **edge margin = (pitch − f)/2 =
  gap/2** — so the gaps between pieces are all equal *and* the wall clearance is half a gap, which reads
  as uniform and always leaves an edge margin. This uses the whole bed for a given N, so it is the
  **maximum even spread at that count**. **The grid dimension is derived from shape size:** the most cells
  that still fit a min gap is `N = floor(B/(f + min_gap))` — that is why 25 twisted-dragon-eggs land as
  5×5 (footprint ~29.8 mm on the 256 mm X2D bed → pitch 51.2, gap 21.4, edge margin 10.7 mm). Requires
  `pitch ≥ f` or the pieces collide (the tool refuses it). **Runnable form:**
  [`scripts/grid-plate.sh`](scripts/grid-plate.sh) `<model> <rows> <cols>` (or `--count N`) →
  [`scripts/grid_plate.py`](scripts/grid_plate.py) bakes the grid positions into a `.3mf` and the wrapper
  slices with **`--arrange` OFF** so BambuStudio keeps the authored positions. A fallback until a
  `bambu slice plate … --grid RxC` / `--layout even` flag lands. **Bonus found doing it:** the grid `.3mf`
  raised only **2** floating-regions warnings vs **25** for raw-STL `--arrange` at the same count — baking
  the STL's authored orientation and *not* re-arranging avoids the re-orientation that reintroduces the
  overhang. Use `slice-copies.sh` for a tight production pack; `grid-plate.sh` for a spaced display grid.
- **LEGO sources slice clean at 0.4 mm.** `ClassicBrick.stl`, `RosetteBrick.stl`, and `StarBrick.stl`
  all slice by preset name to a valid X2D plate at 0.4 mm — no profile-specific surprise before Plate 2.
- **Loaded filament, read live (2026-09-17).** `bambu filament` read AMS 0 slot 0 =
  PLA Basic · #F5547C · GFA00 · 100%, plus a loaded external `vir_slot`. Confirms the discovery seam the
  filament decision depends on.
- **Open the sliced plate in Bambu Studio for visual approval (2026-09-17).** At the owner gate, the
  sliced `.3mf` opens in the real slicer for a full-fidelity look before dispatch:
  `open -b com.bambulab.bambu-studio <plate>.3mf`. Proven on the Plate-1 machine card (all 23 rungs load
  with the toolpath preview). It **opens a file and dispatches nothing** — a read-only review surface on
  the operator's side of the gate; the recorded dispatch path stays `bambu print send --record`. Footgun:
  `open -a "Bambu Studio" …` fails ("Unable to find application named 'Bambu Studio'") — the `.app`
  bundle name is `BambuStudio` with no space, so use the bundle id `com.bambulab.bambu-studio` (stable
  across a display-name rename), not the display name.
- **Try a changed slicer setting beside stock, on one bed (2026-10-11).** When a revision from the
  recovery loop is a slicer setting, print it on one piece and the same piece on stock beside it,
  on the same bed, rather than on a plate of its own. [bedface-1](../../../docs/design/plates/bedface-1.md)
  put the bed-face preset (rings, a 30% overlap and a narrower first line) on its own plate. Its
  plan scored the coaster 0.26% bare against 1.10% for an older stock slice, yet the print came out
  no cleaner, and one plate on another day could not say which of three suspects was to blame
  ([the issue](../../../docs/issues/bed-face-preset-failed-in-print.md),
  [the record](../../../docs/prints/2026-10-11-bedface-1/index.md)).
  [bedface-2](../../../docs/design/plates/bedface-2.md) puts a stock coaster `S` beside a ring coaster
  `R` instead, with the settings on `R` alone through `object_settings:` in the plate recipe
  ([the composer design, §4](../../../docs/design/printing/plate-composer-design.md#4-the-manifest)).
  The plate, the day, the spool and the squash are then the same for both, and only the setting
  differs. Three limits: only settings Studio was seen to honor per piece can split this way
  (today `bottom_surface_pattern` and `infill_wall_overlap`); `initial_layer_line_width` applies to
  the whole plate, so testing it still takes a plate of its own, and the page says so; and the
  plan's bare share is a guess that already ranked bedface-1 the wrong way, so the print decides.
- **The piece beside stock can be a slice of the shape (2026-10-12).** bedface-1 to 3 each spent a
  plate of one or two whole coasters on one or two settings, though the coaster repeats ten times
  round and one repeat already holds the straps, star hole and rim the slits were seen between. So the rule above goes one
  step further: print one repeat (straps, a star hole, the rim) per setting, several on one bed,
  with a stock repeat among them. Which piece, the sentence that says why it answers for the whole,
  and when the whole shape is still the right print: [`experiments.md`](experiments.md).

## Grounded rules, by decision

The rules the design doc grounds, organized in the order a run works the decisions (§4). Each names the
design section that owns its numbers and carries the source's own hedge.

### Nozzle (design §5.1, research Topic 8)

- **[grounded] Start from the default, then justify every deviation.** The default nozzle is the design
  §5.1 `**Default:**` marker (advisory — the source that sets it was bot-blocked, so §5.1 flags it as
  such); a plan states it and only moves off it for a *stated* cause.
- **[grounded] Min-feature drives it down.** A fine feature or fine text below the default's comfortable
  floor calls for the smaller nozzle; a large/functional part with no fine feature can go up for speed.
- **[attributed] The larger-nozzle speed win (~30–40% faster than the default) is attributed, not
  measured.** It rides in as a community figure; it **[wants-CAL]** a real timing bet before a plan
  treats it as fact.
- **[grounded] Sanity bounds.** Layer height sits at roughly a quarter-to-three-quarters of the nozzle
  diameter, and the single-wall floor is about one nozzle diameter — use these to catch an impossible
  combination before slicing (see the footgun below).
- **[wants-CAL] One nozzle diameter per plate on the X2D's dual head is a K2 upper bound**, not a
  confirmed capability — `[X2D-UNCONFIRMED — H2-proxy]` in the research. Never promise mixed-nozzle on
  one plate as if it were tested.

### Orientation (design §5.2)

- **[grounded] Orientation minimizes support burden, not strength.** Score candidate bases by the
  support they require; pick the cheapest sound base. This is what the surveyed tools (Tweaker-3 and
  peers) actually optimize.
- **[grounded] Layer-line strength is *reported*, never *claimed-optimized* (K1).** If a load axis runs
  across the layer lines, say so as a weakness advisory — no surveyed tool orients for strength, so a
  plan must not imply it did.
- **[grounded] Reorienting to delete supports beats adding them.** If a cheaper base removes the support
  a part would otherwise need, that is the offer — surfaced by the §7 footgun sweep.

### Supports / infill / brim (design §5.3)

- **[grounded] Supports are tree-type and threshold-gated.** Advise supports only past the overhang
  threshold the design grounds; below it, none.
- **[grounded] Defer infill to the profile.** Density and pattern default to the slicer profile; advise a
  change only on a *stated* cause — load-bearing → denser, pure display → lighter. A bare infill number
  is a D3 violation and a preference masquerading as a fact.
- **[attributed] Brim/raft is thin-sourced — attribute, never assert.** Any brim/raft advice carries its
  named community source (§5.3 marks the sources as thin/secondary). It **[wants-CAL]**; when a real
  plate settles adhesion, the community rule is replaced by our datum here.
- **[datum] A tall piece needs its first layer to reach under it; that is our datum now.** balloon-names-1
  (2026-12-20): a standing balloon Y touched the bed with its 13 x 10 mm stem alone and reached 17.3 mm
  past it; it fell at 71%. The seven letters that stood reached 7.8 mm at most. `brim_type: no_brim`,
  copied from the maker's project, had switched off the X2D's stock `auto_brim`, which brims a small
  foot on its own (it gave that Y a brim on the same plate). Keep the stock brim unless a stated cause
  says otherwise, and read the `reach` plate check (`.claude/skills/send-plate/scripts/reach_check.py`) on the slice:
  over 13 mm, widen the brim (balloon-y-1, the Y with a 5 mm brim at 12.5 mm, stood). [Why](../../../docs/issues/balloon-y-fell.md).
- **[datum] A maker's layer ranges travel with the recipe, not the STL.** A project file can set
  finer layers by height on one object (Studio's height range modifier); the flat foil-balloon
  letters print their domed face at 0.16, 0.12, then 0.08 mm over a 0.2 mm base. The STL drops
  them, and a flat 0.2 mm slice of the A took 1 h 43 min against the maker's 2 h 15 min. The find-model
  skill's `threemf_to_stl.py` prints them as `layer_ranges:` lines; copy them onto the `stl:` item
  at the mesh's own size, and compose scales them and checks the G-code prints them on every copy
  (garland-sara-1 and -2). A flat 0.12 mm everywhere instead took 18 h 53 min against 10 h 25 min.

### Arrangement (design §5.4, research Topic 4)

- **[grounded] Count and footprint are inputs, not guesses.** Pack the given repeats; rotate-to-fit is an
  in-plane **Z-rotation**, never a re-orientation (that would undo the §5.2 decision).
- **[grounded] Nesting honours spacing.** The libnest2d NFP pack tries 0/45/90/135° and honours the
  `spacing` minimum gap; a by-object sequence expands each arrange polygon by `max(spacing,
  extruder_radius)`.
- **[grounded] A rotate advisory fires only on a strict win.** Offer a rotation only when it strictly
  increases the count or strictly frees bed; never churn the layout for a tie.
- **[grounded] Tight pack vs. even display grid is an *intent* choice — ask which, then use the matching
  tool.** libnest2d packing (above) minimizes bed use (production: fit the most / free the most bed). A
  **display** layout wants the opposite — copies spread evenly with a margin around the edge. Default for
  the display case: an **even grid derived from the shape footprint** (bed ÷ N equal cells, one piece
  centred per cell → equal gaps, edge margin = gap/2; grid dim `N = floor(bed/(footprint+min_gap))`). The
  spacing is exact arithmetic (grounded in geometry, not a machine bet); slice-verified on eggs at 5×5
  (25 objects placed where computed) — but the **print quality** of a spread grid is **[wants-CAL]** until
  a plate comes off *this* X2D. See "Our examples" for the formula and the runnable
  [`scripts/grid-plate.sh`](scripts/grid-plate.sh); the tight-pack path is
  [`scripts/slice-copies.sh`](scripts/slice-copies.sh).
- **[wants-CAL] Dual-nozzle bed-zoning is an unconfirmed upper bound** (`[X2D-UNCONFIRMED]`), same K2
  caveat as the nozzle note.

### Filament (design §5.5)

- **[grounded] Match the loaded filament, state the match, ask only when several are plausible.** Bias to
  action: one clear match is chosen and *stated*; `AskUserQuestion` is reserved for the genuinely
  ambiguous case (design §5.5, and the global "stop and ask" rule).
- **[grounded] Wrong-filament-for-the-use is a footgun, not a silent accept.** PLA on a functional or
  heat-exposed part is surfaced as a §7 advisory pointing at this decision.
- **[grounded] Low remaining is a footgun.** A tray too low to finish the plate is flagged before slicing,
  not discovered mid-print.

### Freshness (design §6.3)

- **[grounded] A record is fresh or it is anecdote.** A reading without its profile header, or a stale
  record, is not calibration; the freshness hook/gate (task #39) keeps records current so a reprint reads
  from a number, not a memory.

## Proactive-advisory rules (design §7)

The §7 sweep is an *offer* layer, never an auto-change — these are the rules it applies (the run-time
procedure is [`rubric.md`](rubric.md) §Proactive advisories):

- **[grounded] Fill unused bed** only when the leftover area is ≥ one more part footprint; reuse the
  §5.4 pack, and stay silent on a near-full plate.
- **[grounded] Scale-up is for no-fixed-dimension parts only.** Never offer to scale a dimensioned or
  functional part (a LEGO stud, an orb at spec, a coupon, any mating part) — scaling breaks it — and it
  is always a question, never an assumption.
- **[grounded] The footgun catches are collected from the decisions that own them** (thin wall §5.1,
  removable supports §5.2, fragile layer-line §5.2, wrong filament §5.5), not re-derived in the sweep.
- **[grounded] Say nothing when nothing fires.** No invented advice.

## The one footgun that is a hard stop, not an offer

- **[grounded] A wall thinner than the chosen nozzle's single-wall floor cannot print.** Catch it before
  slicing rather than let the slicer silently drop the wall or Arachne it to a single bead. The fix is a
  *smaller nozzle*, not a silent drop — surfaced as the §7 thin-wall footgun, and grounded against the
  MC-2 wall ladder once `CAL-FEA-01` settles the floor on our machine.

## The calibration exception

Calibration coupons (`settles: CAL-…`) never take advice from this file: their settings are measurements
fixed by the bench sheet. See [`prototype`](../prototype/SKILL.md) / [`calibrate`](../calibrate/SKILL.md).

## How a finding graduates here (self-healing, design §8)

The full run-time procedure — what graduates, the tag-flip-over-new-rule preference, the fails-before /
passes-after shape, and the "no register" discipline — is [`rubric.md`](rubric.md) §Self-healing. In
short:

1. A plate comes off **our** machine and a defect (or a confirmed-good setting) is observed and recorded
   against the print record's `feedback` block + `photos[]` (design §6). The record is the evidence.
2. It graduates here only if it is **physical, new** (not a re-hit catalog defect), and a **practice**
   finding — a `settles: CAL-…` coupon reading is *not* a practice finding; it closes a bet through the
   [`prototype`](../prototype/SKILL.md) / [`calibrate`](../calibrate/SKILL.md) propagate loop, never
   this file (the boundary in the rubric).
3. Carrying its plate's process identity (the `how`: machine / material / nozzle / layer / profile — a
   finding without a profile header is anecdote, not a datum), it either **flips an existing rule's
   confidence tag to `[measured]`** with our number and the plate (preferred — one owner per fact,
   D-052) or becomes a new `[measured]` example under "Our examples".
4. It is stated so the *next plan honors it* — a plan made before would have repeated the defect, one
   made after does not: the repo's fails-before / passes-after obligation, applied to printing. No
   register is opened; this example *is* the durable record.
