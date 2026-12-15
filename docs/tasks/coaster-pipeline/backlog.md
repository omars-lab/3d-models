# Backlog — first print and calibration

Loop: [`coaster-pipeline.md`](../../../.claude/loop-prompts/coaster-pipeline.md). Done list:
[`done.md`](done.md). How to feed it: [the loop README](../../../.claude/loop-prompts/README.md).

Goal: minis-01 printed, its record in [`docs/prints/`](../../prints), the CAL-CST bets it
covers settled (P4.3), and the standard-size plate (P5.2) built from the measured numbers.

## Open, in ROI order

Split coasters and split pieces are the main goal since 2026-10-06 (Omar: "i want to wrap up
consturciotn and move back to split coasters and split inflills"), so they come first.

The plates-and-feedback session owns this whole loop since 2026-11-03: sends, watches, print
logs, plates built or rebuilt, the hub's questions and comments, and the print records
([who runs which loop](../../../.claude/loop-prompts/README.md#which-session-runs-which-loop)).
Items below still tagged "print session" or "records session" are both its; that split ended when
the coaster-print session closed on 2026-11-02.

**Judge [toys-1](../../design/plates/toys-1.md) on the hub, then write its record.** The magic
cube, the ping-pong ball and the fidget star printed in silk blue on 2026-11-07, in 6 h 14 min,
and finished clean (#928). Its three questions wait on Omar's hands on the pieces; the print
record and the Timeline's `printed` row follow his answers. Two calls he made on 2026-11-08,
relayed by the other sessions, go into that record and the next prints:

- **The ball: supports outside only.** His words: "for the ball, i only want support outside the
  orb, not inside". toys-1 had supports on for the whole bed (`tools/bambu/presets/supports-0.20.json`),
  so the slicer filled the lattice too. Next time the ball prints, slice it with supports that
  stand only on the bed (Bambu Studio's "on build plate only", `support_on_build_plate_only`),
  which cannot start inside the ball, and check the slice picture that none do. Built as
  [ball-1](../../design/plates/ball-1.md): "on build plate only" alone still grew support into the
  hollow, so the recipe adds a support blocker (a sphere inside the ball, placed by the plate tool)
  and plain supports. The G-code check finds three ~1 mm nubs in lower windows, none in the
  hollow. Printed and judged: "Ball good." ([its record](../../prints/2026-11-09-ball-1/index.md), #983),
  so the ball prints this way from now on.
- **The star on its own.** His words: "i want to create an individual plate with just the
  start", read as the star. Built as [fidget-star-1](../../design/plates/fidget-star-1.md), no
  supports. Printed and judged: its rings turned freely
  ([its record](../../prints/2026-11-08-fidget-star-1/index.md), #987), so more stars print with
  no supports.

**Send [cables-1](../../design/plates/cables-1.md), the cable plate, once Omar says yes in this
session's chat.** On 2026-11-10 Omar asked for "a plat wit hthese": two MakerWorld models for
keeping USB-C cables tidy on his desk. Both are downloaded and in the iCloud imports folder, out
of git, with a README row each:

- the 3-slot [Universal Cable Holder](https://makerworld.com/en/models/1003508-universal-cable-holder),
  34 × 16.75 × 15 mm;
- the [Cable clips](https://makerworld.com/en/models/1733675-cable-clips), a row of 13,
  79.2 × 5.6 mm and 5 mm tall, turned the way the maker's project file lays them.

The plate is built, sliced and merged (3d-models #1001): one of each, no supports, about 19
minutes and 4.67 g. They are for his desk, not an experiment, so no carved ids. It waits on
Omar's yes in green, given in chat in the session that sends it. A yes passed on by another
session is not one. Then record it, check the bed, send, and watch.

**Lay out a plate for the cable spiral's test piece, once Omar has measured his cables.** The
model is `src/CableSpiral/cable-spiral.scad` (`part="coupon"`) and the
[design doc](../../design/pieces/cable-spiral-design.md) is in 3d-models #1023. The test piece is
ten small parts, about 18 g, each with its carved id: bars A, C and E (three mouth widths), F (no
lip), G and H (the thinner disc), J (two channels sharing a wall), K (the tightest curve, solid on
one side) and stacking discs L and P. K and P answer the doc's open question 1: whether the cable
presses in where a wall cannot bend. First comes Omar's caliper reading of his cables' thickness,
since the model is set to 4 mm until then; render with `-D d=<his size>`. Then the after-print
questions are the doc's "After the print, for each bar A to J and the curve K" and "For L and P" steps, a short procedure each. Cables-1
could share the bed if both wait at once.

1. **The kite fits split-10 dropped.** On Omar's word, split-10's iteration 4 left out
   KITE-G10 (gap 0.10 mm a face) and KITE-PIN20 and KITE-PIN15 (pin holes 0.20 and 0.15 mm wider
   than the pin), keeping only stock and gap 0.08. Put them on the next kite plate once
   [closeout-1](../../design/plates/closeout-1.md)'s kite question (row 4, which took split-10's
   over) says whether 0.08 is snug: G10 brackets the gap from the other side, and the pin holes
   settle whether loose kites are loose in the hole or between the halves. Found by split-10
   iteration 4, 2026-10-27.
2. **Turn a finished print into data** — waits on Omar printing minis-01, or a
   `bambu print capture` showing up. Then follow the `print-model` skill's compare loop:
   record in `docs/prints/<date>-minis-01/`, settle the CAL-CST bets it measures, update the
   counts in §1 of the register below. Record what was measured, not what was
   expected. (P4.3. minis-01's first print left no answer, 3d-models #629.)
3. **Keep [minis-01](../../design/plates/minis-01.yaml) ready to send.** Re-compose after any coaster
   change; slice, preflight and filament-sync against the live AMS trays; check each item's
   bikar pin against bikar main. Stops at the send.
4. **Tooling that blocks this plate** — fix only friction that stops minis-01. General tooling
   goes in the [print-infrastructure backlog](../print-infrastructure/backlog.md), new designs
   in the [catalog backlog](../catalog-expansion/backlog.md).
   - **Check the send payload against one Bambu Studio send.** `bed_type`, `md5`, and the tray
     numbers in `ams_mapping` are still unconfirmed on the X2D (the
     [first-party dispatch note](../../issues/first-party-dispatch.md) lists them). Needs the
     printer config on this machine (`bambu setup doctor` says it is missing) and one send from
     Studio while the request topic is read. Until then, plates go out from Bambu Studio.
     Found by the minis-01 run, 2026-09-25.
5. **Standard-size plate (P5.2)** — only after item 2 settles the CAL-CST numbers (board #6).
6. **Two small brick-figure test prints (D-133), on one plate.** Both are cheap and share one bed
   (Omar, 2026-12-08: "can we not test multiple things on same plate"). The Lego clutch ladder
   (Plate 2 below) stays off it: its rung count is still an open question (§ "How many LG-F1
   rungs") and its pieces are one-color bikar renders; it can join once that is settled.
   - **Shirt test:** one flat plate with the CTO emblem inlaid in a second color at 1, 2, 3 and 4
     times true shirt size (true size is about 13 mm tall), flush fill 1.2 mm deep (D-126). Decides
     the scale of our printed figures: the smallest size where the emblem still reads.
   - **Hat seat test:** a strip of hat-seat holes from 4.8 to 5.1 mm across in 0.05 steps, each
     pressed onto a real figure's head stud. Decides the hole size for hats printed to fit real
     figures. Hats are their own prints, separate from figure parts.
   Plate: [brick-figures-1](../../design/plates/brick-figures-1.md) (both tests, two colors,
   sliced clean with `slice coaster`, which now takes ready-made color parts). Sources: `src/BrickFigures/`. Design:
   [brick-figure-design.md](../../design/pieces/brick-figure-design.md). Found by the
   personalbook trophy-case plan, 2026-12-07.
- **Brick figure build: review leftovers, to ride with the next figure rebuild.** Accepted in the
  reviews of #1076 and #1077 (2026-12-10 and 11), each in `tools/ldraw/`,
  `src/BrickFigures/BrickFigure.scad` or `.claude/skills/blender-mesh/scripts/fit.py`:
  - Wide capitals (M, W) can push a 4 to 6 letter shirt word past the flat front: measure the
    carved prism's width instead of guessing from the letter count.
  - `build-figure.sh` doesn't check the folder matches k, doesn't read the pinned folders from the
    plate recipes (the list is typed by hand; figure1.5x-2 joined it when brick-figures-4 was
    sent), and doesn't refuse `emblems/`.
  - The 6-letter cap counts bytes under LANG=C, so it refuses accented words it should take.
  - The inside-out mend and long-word fixes have no test that fails before the fix.
  - Stale `torso_carved` and `head_file` defaults in `BrickFigure.scad`; `carve_depth` is set in
    both it and `build-lib.sh`.
  - `fit.py carve` has no lower bound for a short pocket; `fit.py measure`'s intersections can
    silently do nothing; the trimmed log's notch_mm3 goes negative on a tag.
  - The build command on `brick-figures-4.md` names `figure1.5x-2`, which `build-figure.sh` now
    refuses (it printed): the next rebuild names a new folder there (#1079's review).
- **Try a lead-in at the mouth of each pin socket, on the next plate with pins.** bikar already
  narrows every pin tip by 0.2 mm at 45°, but the socket it goes into has a square edge. A small
  countersink there may help a pin find its hole on the first try (star-2: "had to tell where to
  place"). That benefit is a guess. The cost is measured: on closeout-1's middle piece, Blender cut
  it into all 7 sockets, the part stayed closed, and the slice stayed at 599 to 600 s and 1.22 g.
  Make a test ring with `fit.py lead-in` (none, 0.2 mm, 0.3 mm on half-pin holes; 0.2 mm at most on
  the coaster studs' sockets: a 0.3 mm lead-in leaves their 0.7 mm wall 0.4 mm at the mouth,
  thinner than the slice's 0.42 mm outer wall line). The cut pieces go on the plate as `stl:` items. Fold them into the next plate
  that has pins, not a plate of its own. Ask two things: does each pin go in more easily, and do
  the halves still hold as well (the lead-in shortens what holds the pin; the pin complaints on
  record are loose and turning). If it wins, the lead-in moves into bikar's `writeSocket` so every
  plate gets it. [Research](../../research/blender-print-time.md),
  2026-12-13.
  - Left from #1084's review, for the next change to `fit.py lead-in` (none blocks the test ring,
    which runs on bikar's own clean sockets):
    - Each cone's cut is checked only for taking something, not against the countersink's
      expected volume, so a cone that clips a nearby feature passes.
    - A hole capped by a sloped roof is not skipped: the capped check looks only for a flat
      downward face at the wall's top.
    - Edges shared by three or more faces are reported as "open edges" (`stats` counts any edge
      without exactly two faces), so the message can name the wrong fault.
    - `run` and the hole diameter are not checked for zero or negative values.
    - `wall_axes` can split one coarse hole into two groups and logs nothing when it does, so a
      hole can get two cones, or none, with no line saying why.
- **Next hats plate: on hold; Omar did not like hats-1.** Omar, in chat, 2026-12-14: "i didnt
  really like the hats"; "i thought the middle woudl be empty"; "i want to hold with printing for
  now". Asked what put him off, he picked three: the curves are faceted and blocky, they look like
  toy hats rather than real ones, and the print finish was rough. Tested on screen on 2026-12-15
  ([write-up](../../issues/hats-faceting.md)): the 48-sided primitive swap
  (`ldraw-to-stl.mjs --hi-res`) smooths only the top hat, since the other domes are drawn face by
  face in the part files, and it opens seams. `fit.py smooth` (subdivision, with edges sharper than
  35° kept crisp) makes the cap, top hat and bowler smooth. `SMOOTH=1 tools/ldraw/build-hats.sh`
  now smooths the converter's output before the repair (`fit.py smooth ... open`), which also takes
  the hard hat, and writes to `src/BrickFigures/hats-smooth/`, leaving hats-1's files alone. Two
  hats stay faceted for now, each named with its reason in the script's `no_smooth` list: the
  cowboy hat (the 0.1 mm voxel repair pinches its thinned brim, and `fit.py slim` refuses it) and
  the chef's hat (21 shared edges at Studio's mesh check, one over the 20 allowed). The research
  behind this is [smooth-curved-prints-consolidated](../../research/smooth-curved-prints-consolidated.md):
  round the mesh first; then slice on the X2D's "0.12mm High Quality" profile with variable layer
  height (Adaptive, then Smooth); arc fitting, ironing and a coarser Resolution do not help.
  Smoothing makes ring-brimmed hats about 2.5% narrower and about 1% lower; whether to scale the
  width back is open. He expected a
  hollow hat, but `fit.py display` fills the middle solid. So a next plate is not "hats-1 at a
  picked size". It needs smooth curves (`SMOOTH=1`, with the cowboy and chef hats still to fix), real-hat
  shapes (likely modelled by us rather than copied from LDraw), an open middle, and a cleaner
  finish. The open middle undoes what the solid fill was for: a hat printed upright and hollow has
  its crown's inside as an overhang, so support grows inside it (brick-figures-1's stud-hole
  trouble). ball-1's support blocker is the likely answer for a round crown: it kept support out of
  a hollow ball whose inside roof curves the same way, and that printed well ("Ball good"). A
  flat-topped crown (the top hat) has a flat inside roof, a bridge rather than a curve, which no
  print here has tried.
  Printing upside down with the brim on the bed is not a free option: brick-figures-3 and -4 printed
  the cap that way, the sticker pocket came out empty and the peak's top was rough, and Omar said
  "we should go back to printing the hat normally, not up side down"
  ([hats-1](../../design/plates/hats-1.md#what-earlier-hats-taught)), so it needs his say first. Nothing is printed until he lifts the hold. hats-1 printed in black, sent 22:28 local on 2026-12-13 (04:28
  UTC on 2026-12-14), and ran 1 h 47 min; the watcher's 13 photos showed no strings, blobs or
  loose parts, which says nothing about the faceting or the finish he saw in hand. Its page's
  "After the print" table holds seven questions; they stay open but no longer decide the next plate:
  1. Which cap size reads best (2x, 2.5x or 3x). A guide for the remodelled hats, no longer a
     size every style just takes.
  2. Does each hat stand without rocking?
  3. How did the support come off the chef's hat, bowler and cowboy hat, and did it leave a mark?
  4. Are the undersides of the caps' peaks and the top hat's and hard hat's brims clean?
  5. Are the sticker pockets flat, and does a sticker fit?
  6. Does the pocket spoil the cowboy hat's crease or the chef's pleats?
  7. Which styles to keep.
  - Still open for the next one: add the fedora and wizard hat.
    [hats-1](../../design/plates/hats-1.md#after-the-print)
  - Left from #1085's review: a sticker size set by hand on `fit.py display` skips the fill
    checks, so a hand-set size can leave a void under the sticker with no warning.
- **If brick-figures-4 says support stuck round the pins, report support before slicing.** Its
  page asks whether support stuck round the leg pins and whether a shoulder pin broke. If either is
  yes, add a `fit.py` mode that measures the downward-facing area of a ready-made part in the turn
  the figure build gives it and in a few others, and print each part in the turn that needs least
  support. Expected: less support plastic
  and fewer pins snapped during clean-up (a guess). If both are no, drop this row.
  [Research](../../research/blender-print-time.md), 2026-12-13.

## Owner-gated

Sending a print and which filament to load.

- **The joins plates, [minis-05](../../design/plates/minis-05.md) and
  [minis-06](../../design/plates/minis-06.md)** — waiting on Omar's tick on each page. One mated pair
  per join on CS-1 at 80 mm: plain frame, butterfly key (with keys at clearance 0.05 / 0.10 /
  0.15) and tab on minis-05, dovetail and slim dovetail on minis-06. The pages carry the review
  sheets, the bed pictures and the cost. minis-05 as written spills one key coaster onto a
  second bed (found 2026-09-30); its page has the three fixes. The order between them is on
  [the plates page](../../design/plates/README.md). The send and the filament are Omar's.
- **The sampler sheets, [sheets-01](../../design/plates/sheets-01.md) to
  [sheets-05](../../design/plates/sheets-05.md)** — sheets-01 (edge and top) is built in full and waits
  on Omar's tick: one bed, about 1 h 48 m and 46 g. sheets-04 (the gBV fit) printed 2026-10-02,
  and all the small pieces fell right through the floorless minimal coaster's holes
  ([record](../../prints/2026-10-02-sheets-04/index.md)). Its follow-up
  [sheets-04b](../../design/plates/sheets-04b.md) is pieces only for the coaster Omar already has, 4 mm
  tall and flat, at gaps 0.05, 0, −0.05 and −0.10 (bikar #300): one bed, 41 minutes, 12 g,
  waiting on Omar's tick; failure detection is the X2D's own (D-092). The other three are at `planned`, with no recipe, slice or tick box yet. Each of their
  pages lists what it waits on (the builds are catalog-expansion item 6). Their order by value is
  computed on [the plates page](../../design/plates/README.md), not kept here. Prints are held for last.
- **The split coaster plates, [split-01](../../design/plates/split-01.md) (lip) and
  [split-02](../../design/plates/split-02.md) (flange)** — the gBV coaster at 112.5 mm cut in two
  halves that close over its loose pieces (D-100, 2026-10-05). split-02 printed in pink on
  2026-10-15 and was judged and recorded on 2026-10-22 (3d-models #748–#751). split-01 (one bed, 89
  minutes and 30 g) waits on Omar's tick, with the color in the yes. Whether the halves are glued
  is still the split design's call 3.
- **The split design's open calls, and whether to buy a SuperTack plate.** The
  [split-with-studs design](../../design/pieces/split-with-studs-design.md#10-open-calls-for-omar)
  §10 still lists calls 1 to 5 as Omar's: which bed plate gives the two faces, the edge
  round-over, glue or press fit, how many studs, and where the split lives. Call 1's recommended
  option is a Cool Plate SuperTack, which is a purchase, so buying one is part of that call. Call 6,
  how a split coaster holds its loose pieces, is decided (D-100). Later work leans on some of
  these (the stud gap is D-116), but the design has no
  Decided line for them yet. Waits on Omar. From the session task board (#539, call 6 from #556),
  2026-11-02.
- **Judge the rest of [sheets-04g](../../design/plates/sheets-04g.md)'s pieces.** It printed in
  green on 2026-10-04, and Omar judged two kinds of piece by hand: the small kites too tight, the
  middle piece too loose. The outer pieces and the coaster are still `not-judged` in
  [the record](../../prints/2026-10-04-sheets-04g/index.md). Waits on Omar's hands on the pieces
  off the bed; then the records session fills in the verdicts. From the session task board,
  2026-11-02.
- **Judge [split-07](../../design/plates/split-07.md), the whole flange coaster with every loose
  piece cut in two and joined.** It is split-06 again with the 0.7 mm wall Omar picked on split-08
  (D-119). Each loose piece is cut at its middle and printed as two face-down halves, with pins on
  the middle, kites and stars and a slide on the hexagons and outer pieces (D-120). It printed on
  2026-10-26. It waits on Omar judging the pieces off the bed (8 questions on the hub). Then the
  records session writes its print record, and any reprint goes to the print session.
- **split-06's remaining questions** — its print record is written (3d-models #823), but six
  pieces are not judged yet and the hexagons are marked "adjust". Waits on Omar answering those
  questions on the hub; then the records session adds them to the record. Found 2026-11-02.
- **[star-1](../../design/plates/star-1.md), the sloped star with no base** (print session) — built
  2026-10-28 (3d-models #818). It printed in green on 2026-10-31 (#841). Omar's first comments on
  2026-11-01: grid supports best, brim hard to take off, copies could not be told apart, move every
  star to three pins on a triangle. Those comments became star-2. The print is finished. It waits
  on Omar taking the halves off the bed and judging them on the hub, whose judging page now shows
  the first-layer picture with supports and brim (3d-models #847). Then the records session writes
  its print record (updated 2026-11-02).
- **[star-3](../../design/plates/star-3.md), the flat star with three 1.2 mm pins** (print session) —
  printed in green on 2026-11-03 (3d-models #871). It waits on Omar judging the two stars on the
  hub (2 questions). Then the records session writes its print record. The 1.0 mm pins were not
  named on star-2, so they stay untried rather than out.
- **stud-1, pkt-2 and split-01** (print session) — on hold until the stud gap from the spl-2 print
  is settled. Then each one needs Omar's yes before the print session sends it.
- **Cut the pieces too, so every face is a first layer** — waiting on Omar's two answers in the
  [finish techniques brainstorm](../../design/printing/finish-techniques-brainstorm.md#5-open-for-omar):
  which plate the glacier plate is, and whether to start with way a (each piece cut at the
  coaster's cut, both halves printed face down, held by the lips). After a yes on a: one bikar
  knob on `hold lip` and a coupon of whole and cut pieces in one split-01 (found 2026-10-05, at
  Omar's ask). Omar leans towards c (printed in place): its first build, a pocket printed in
  place in bikar and a coupon at one and two layers of air
  ([§1.4](../../design/printing/finish-techniques-brainstorm.md#14-way-c-making-the-two-piece-halves-feel-like-one)),
  is built (bikar #320, 3d-models #590), and its plate [pkt-1](../../design/plates/pkt-1.md)
  printed on 2026-10-09: one layer of air fuses, two leave the piece free
  ([the record](../../prints/2026-10-09-pkt-1/index.md)).
  On 2026-10-05 Omar said of way a "Only one of the faces will be glossay here, and I want the
  coaster to be flat ... leaning towards c", and asked "can two pieces sldie into each other /
  clip or be screwed onto each other?" The
  [joining note](../../design/pieces/join-halves-design.md) answers it (2026-10-05): a slide
  coupon (SLD-1) if a, b or d; in c no join between the piece halves, the coaster halves join
  once at their studs; snap rows to add to SPL-1; the screw is out. Omar then said "for joints i
  want to try the dovetail" (D-107): the dovetail coupon is built and its plate,
  [sld-1](../../design/plates/sld-1.md), 12 minutes and 2.4 g, printed on 2026-10-07 and Omar
  judged it: "alos 10, 15, and 20 all worked ..." ([the record](../../prints/2026-10-07-sld-1/index.md)).
  Next, a kite pair at the gap that reads best, which waits on Omar saying which of the three
  felt best and whether each pair stays together when shaken (the note's validator).
- **Print the four swatches of the colors on the printer (D-105)** —
  [swatch-10204](../../design/plates/swatch-10204.md) Hot Pink,
  [swatch-13903](../../design/plates/swatch-13903.md) Neon City,
  [swatch-10101](../../design/plates/swatch-10101.md) Black and
  [swatch-10501](../../design/plates/swatch-10501.md) Bambu Green, each about 18 minutes and 5 g,
  waiting on a tick on its page. A color bought for a theme gets its swatch with
  `swatch.py recipe <code>` (the color-themes skill).
- **The first themes (D-106) are parked until the store launches**, Omar's call: buying the 11
  colors and printing the 14 plates on the
  [theme plates page](../../design/coaster/themes/gbv-theme-plates.md) is a line on the
  [store launch checklist](../../../.claude/skills/launch-store/checklist.md#prints-and-supplies),
  with the three things to know before printing (session task board, 2026-11-06).
- **Did [minis-02](../../design/plates/minis-02.md) print?** It went out from Bambu Studio on
  2026-09-25 and has no record. Its page has the tick boxes; a yes means writing the record.
  minis-01, sent the same day, is answered: Omar does not remember, so it is printed again with
  carved ids (3d-models #629).

Other owner-gated work lives where its loop is:
bikar CI secrets and the Supabase pattern upload in the [consolidation backlog](../consolidation/backlog.md), the FAQ review
in [parked](../parked/backlog.md).

## After this plate

The prints beyond minis-01 — the machine card, the LEGO ladder, the W-series joint, the first
full orb — are sequenced in §2 of the register below, with every coupon and bet in §3. When
this goal is met, the next print is taken from there.

---

## The print-gated register — what a printer unblocks, and in what order

Moved here on 2026-09-25 from `docs/working-model/backlog.md` (git history has it), keeping its section
numbers so older references like "backlog §3.8" still find their section. Its §6, the work
that needed something other than a printer, went elsewhere: the open items to the
[parked backlog](../parked/backlog.md) and the
[print-infrastructure backlog](../print-infrastructure/backlog.md), the closed and shipped
ones (§6.3, §6.4) to the [parked done list](../parked/done.md). "This file" below means this
register.

Status: **PLANNING DOCUMENT, NOTHING MEASURED.** No print has ever been made on
this project. Every physical number in every design doc here is either read out
of someone else's literature or is an explicitly-labelled unmeasured default,
and the generated bet registry agrees:
[`.claude/skills/calibrate/bets.md`](../../../.claude/skills/calibrate/bets.md) reads
**33 <!--count:cal-bets--> registered bets · 28 <!--count:cal-records-->
`Calibrated` records — 28 provisional, 0 measured · 11
<!--count:cal-bets-no-record--> bets with no record in bikar**.

Scope: this file sequences the work that is blocked on *owning a printer*, and
separates it from the work that has queued up behind it but is not printer-gated
at all. It invents no numbers. Where the repo states a mass, a volume or a time,
it is quoted with its source; where it does not, the cell says **not stated**,
and where the repo's own figure is labelled an estimate, that label travels with
it.

Three related documents already exist and this one does not replace them:
[`.claude/skills/prototype/catalog.md`](../../../.claude/skills/prototype/catalog.md)
is the per-coupon detail and the place results get logged;
[`calibration-design.md`](../../design/printing/calibration-design.md) is the machine card's coupon
design doc; [`.claude/skills/calibrate/protocol.md`](../../../.claude/skills/calibrate/protocol.md)
is the measurement ceremony. This file is the *order*, the *cost*, and the
*ledger of what is still missing*.

---

## 1. Where the project actually stands

**What has been searched, so the claims below can be read for what they are.**
`CAL-*` ids were grepped across all three repos of the system: `3d-models`
(`docs/` and `.claude/`), `bikar` (read-only, via the `bikar-lego-lab` worktree),
and `qiyas`. 33 <!--count:cal-bets--> ids are registered in `CAL_BETS` <!--count:partial--> (twelve at the original
sweep, plus the two mural bets `CAL-REG-01`/`CAL-CLB-01` and the two brick-anchor
bets `CAL-ANC-01`/`CAL-INW-01` registered 2026-08-02, plus the frame-band bet
`CAL-FRM-01` registered 2026-08-03, plus the two text bets
`CAL-TXT-01`/`CAL-TXT-02` registered 2026-08-04, plus the body-clearance bet
`CAL-CLR-01` registered 2026-08-19);
one more, `CAL-SEA-01`, appears twice in `3d-models` only, in both cases as a bet that
[`hemisphere-split-design.md`](../../design/orb/hemisphere-split-design.md) §Appendix B and its
grounding audit deliberately **declined to mint**. `qiyas` contains no `CAL-*`
id at all. That is the whole set as it exists on disk today; it is not a claim
about bets that could be minted.

| | Count | Note |
|---|---|---|
| Registered `CAL-*` bets | 33 <!--count:cal-bets--> | 28 with a coupon, 11 <!--count:cal-bets-no-record--> without a record in bikar (`CAL-OVH-01`, `CAL-STR-01`, the two mural bets `CAL-REG-01`/`CAL-CLB-01`, the two brick-anchor bets `CAL-ANC-01`/`CAL-INW-01`, the equivalence bets `CAL-EQV-01`/`CAL-EQV-02`, the interlock tab-neck bet `CAL-CST-06`, the coaster color-split pinch bet `CAL-PIN-01`, and the loose-piece gap bet `CAL-LSE-01`) |
| `Calibrated<T>` records | 28 <!--count:cal-records--> | all provisional, all listed in bikar's `.calibration-baseline.json` |
| Bets settled by the machine card (MC-1…MC-8) | 10 <!--count:cal-bets-mc--> | 15 <!--count:cal-mc-records--> of the 28 <!--count:cal-records--> records |
| Bets settled by design-specific coupons | 18 <!--count:cal-bets-design--> | `CAL-RIB-01` (LG-F1), `CAL-STK-01` (LG-S1), `CAL-DET-01` + `CAL-CLP-01` (W-C1), `CAL-REG-01` (LG-P1), `CAL-CLB-01` (LG-P2), `CAL-ANC-01` + `CAL-INW-01` (LG-B2), `CAL-FRM-01` (W-P1), `CAL-GRP-01` (LG-D1), `CAL-CST-01` + `CAL-CST-02` + `CAL-CST-03` + `CAL-CST-04` + `CAL-CST-05` + `CAL-CST-06` (CS-1), `CAL-CST-07` (CS-4), `CAL-CST-08` (CS-5) — but only 13 <!--count:cal-design-records--> records, because five of the eighteen have a coupon and no `Calibrated` record yet |
| Bets with no coupon anywhere | 5 <!--count:cal-bets-no-coupon--> | `CAL-STR-01`, Z-layer strength ratio — registry says it "needs a load rig, which does not exist"; `CAL-EQV-01` and `CAL-EQV-02`, the O2 and O3 coverage floors — not print quantities, settled by the corpus ladder; `CAL-PIN-01`, the coaster color-split pinch floor — needs a two-filament interface coupon, not yet designed; `CAL-LSE-01`, the loose-piece gap per face — settled by the plate `sheets-04g-fit`, not a catalog coupon |
| Entries in the prototype catalog | 51 <!--count:catalog-entries--> | 29 coupons (P1–P8, MC-1…MC-8, W-F1, W-C1, W-P1, LG-F1/F2/S1/R1/D1/B1/B2/P1/P2, LP-1) + the 6 deliverables C1, C2, W1, W2 (catalogued 2026-08-03, §3.5) and the coasters CS-1…CS-18 (P3.3, D-069, D-070, D-071, D-087; CS-7 the octagon-framed lEfWSogWscs, CS-8 the square-framed eight-fold rDuxHF3xMOc, CS-9 the round-framed n-fold flower nmEjCTzMbDg, CS-10 the square-framed 12-6-4 star n3IidKfXE1I, CS-11 the hexagon-framed Royal Alcazar tessellation sDO9fpu76v8, CS-12 the round-framed one cell of the Imamzadeh Isma'il kite tile bknVRSMcLj0, CS-13 the Itimad-ud-Daula ten-fold rosette gBV_JTt3Kxk, CS-14 the seven-and-four-fold star field jlTmt_279M4, CS-15 the Mustansiriya ten-fold star band NtnlGMTElBk, CS-16 Samira Mian's ten-fold rosette grid 0ke_GpoBa-s, CS-17 Eman Zainab's sixteen-petal rosette 88q-u2eWZqg, the last five minimal-style). Count is the one `make validate-catalog` prints, not a hand tally |
| `.bkr` coupon files that exist today | 13 <!--count:coupon-dir-bkr--> + 2 | 13 is the file count of `bikar/patterns/Coupons/` at `origin/main`, not a tally: `Machine-Card`, `Fit-Coupon`, `Clipseat-Fit-Coupon`, `Clip-Coupon`, `Lego-Clutch-Coupon`, `Frame-Band-Coupon`, and `Sampler-Cards` (the labeled card the sampler sheets stand on, bikar #294 — not a calibration coupon, but a print coupon in the same directory), `Loose-Fit-Coupon` (LP-1, sampler sheet 4, bikar #296), `Swatch-Chip` (the filament swatch card, D-105, bikar #307 — a print coupon too, not a calibration one), and `Dovetail-Coupon` (SLD-1, the dovetail join for split piece halves, D-107, bikar #309), `Split-Fit-Coupon` and `Split-Trap-Coupon` (SPL-1, the split coaster's stud fit and trapped piece, bikar #319), and `Split-Pocket-Coupon` (pkt-1, way c: a piece half printed in place in its pocket, bikar #320). The other 2 live with the bricks and no directory listing separates them from ordinary models, so they are **enumerated instead of counted** — `patterns/Lego/Seam-Coupon.bkr` (LG-P1), `patterns/Lego/Rosette-Brick.bkr` (LG-B2) |

**What is already built, so no one re-does it.** The machine card is authored and
every rung renders: [`calibration-design.md`](../../design/printing/calibration-design.md) §7 carries a
23-piece verification table with euler, watertightness, triangle count and volume
per piece, and its own status line says **"AUTHORED, UNPRINTED … no calibration
bet is settled."** The Lego engine phases M6/M7/P0/P1/P2/P3 are all marked
complete in [`lego-lab-design.md`](../../design/pieces/lego-lab-design.md) §10, and that table records
the reason the LG coupons stopped gating M6: a knob can ship unmeasured where a
baked constant cannot ([`decisions-log.md`](../../working-model/decisions-log.md) D-005, superseding
D-003). So the printer is no longer a *build* blocker anywhere in the system —
it is a **truth** blocker.

**Which printer.** The repo does not record a purchased machine. What it records
is a menu: bikar's `packages/knobs/src/machines.ts` ships ten `PrintTarget`
entries, of which four are Bambu Lab (X1 Carbon, P1S, A1, A1 mini), two Prusa,
one Creality, two powder services and one `Custom…`. Treat "a Bambu A1 / P1S /
X1C class machine" as the *expectation* it is, not as a fact this repo asserts —
and note that under
[`.claude/skills/calibrate/protocol.md`](../../../.claude/skills/calibrate/protocol.md)
it does not matter for planning, because every number below is a property of the
*(machine, material, color, spool, nozzle, layer, profile)* tuple and has to be
re-earned on any other one.

---

## 2. The headline sequence

Ordered by **downstream work unblocked per plate**, not by document age. Each
plate names what it settles and what it releases.

### Plate 1 — the machine card, all six coupons, one session

`MC-1` bore & fit · `MC-2` wall ladder · `MC-3` bridge plate · `MC-4` overhang fan
· `MC-5` warp plate · `MC-6` bed-contact towers.

**Why first, and why nothing else can honestly go first.** The card measures the
*(printer, material, nozzle, profile)* tuple once. 10 <!--count:cal-bets-mc--> of the
33 <!--count:cal-bets--> registered bets and 15 <!--count:cal-mc-records--> of the
28 <!--count:cal-records--> provisional records are settled by an MC-series coupon —
seven of those bets on the six rungs above, the two text bets on `MC-7`, which
is catalogued but cannot be authored until bikar can emit text at all
([`text-emit-design.md`](../../design/language/text-emit-design.md) §8 T2), and the body-clearance bet
on `MC-8`, catalogued 2026-08-19 and authorable today — it is unwritten because
printing is user-held, not because anything blocks it. Four
separate design coupons — W-F1, W-C1, LG-F1 and P1 — each independently planned
to measure some of warp, wall floor and bore fit before the card existed;
[`calibration-design.md`](../../design/printing/calibration-design.md) §1 is the argument for
collapsing them, and both W-F1 Q2 and LG-F1 Q5 have already been **re-pointed**
at MC-5 and MC-2 respectively in the catalog. Printing a design coupon before the
card means measuring the printer inside a clip, a brick and an orb, and then not
being able to tell a design result from a machine result.

`calibration-design.md` §9 asks for the whole card in **one material, one
profile, one session** where the bed allows it — "a card printed across two
sessions has two profile headers and is two half-cards." Whether all 23 pieces
fit one plate depends on the machine, which is why the doc states the constraint
rather than asserting the plate.

**Cost, as the repo states it:** total solid volume across all 23 pieces
**89.7 cm³**, "roughly 111 g of PLA at 100% infill, less in practice"
([`calibration-design.md`](../../design/printing/calibration-design.md) §7). `MC3BridgePlate` alone is
27.5 cm³ and `MC5WarpPlate` 15.3 cm³. Print time: **not stated**.

**Three things this plate will not do.** `MC-2`'s four sub-floor rungs FAIL
`--check` by design and must be rendered without it (§3.1). `MC-3`'s and `MC-4`'s
`--check` PASS says nothing about the 2 mm bridged ceiling or the 2.00 mm fan
wall — both are outside the min-feature computation (§8). And
`MIN_BED_CONTACT_RATIO` is **not directly measured** by MC-6 at all: a rod's
first layer is its widest, so the ratio reads 100% on every rung and the constant
"rides the same bet and gets settled by inference from the absolute figure"
(§8). None of these is a defect to fix before printing; all three are recorded
so a reading is not over-claimed afterwards.

**What releases.** `FIT_GAP_MM` / `FIT_TOL_MM` / `CLIP_CLEARANCE_MM`,
`holeCompMm` and the two `*_calibrated` printer profiles, `DEFAULT_MIN_FEATURE_MM`
/ `KEYHOLE_FRONT_FLOOR_MM` / `PERIMETER_WIDTH_MM`, `BRIDGE_SPAN_MAX_MM`, the F5
overhang threshold, `warpMm` (today literally absent), and both F7 bed-contact
triggers. Downstream: `c2-assembly` B.3 and B.6, `piece-composition` B.2,
`print-validation` B.2 and B.4, `w2-connector` B.3 and B.5, `lego-lab` B.5, and
`hemisphere-split`'s whole constants table. Also W-F1's blade-clearance conversion
and, per the catalog, "P1 Q1 … is MC-2's question asked in strut form."

### Plate 2 — the LEGO clutch ladder: LG-F1, LG-F2 and LG-R1

All three are `--piece` renders of the **same file**,
`bikar/patterns/Coupons/Lego-Clutch-Coupon.bkr`
(`CouponAnchorPlate`, `CouponStudPlate`, `CouponPinStrip`), and all three are
three-plate 2×4-class bodies. **They can share a plate** to the extent the bed
allows — the constraint is rung count, not compatibility: LG-F1 alone is a
five-rung `ribMm` ladder crossed with three `engage` values, and LG-F2 and LG-R1
are five rungs each. The repo states no volume or mass for any of them.

**Why second.** The catalog's own framing is unusually strong here: "**No usable
clutch dimension can be derived on paper**", because LEGO's clutch is authored
from a tangency condition but realised as an elastic interference, no source
publishes a metrologically-obtained anti-stud tube diameter, and — per the
grounding audit — **no public source anywhere reports caliper measurements on a
printed LEGO-compatible stud, or a clutch durability cycle count**. LG-F2 and
LG-D1 "would be the first public data of their kind"
([`lego-lab-design.md`](../../design/pieces/lego-lab-design.md) §8). `CAL-RIB-01` is named in that
doc's Appendix B.8 as **"the largest unverified bet in the document."**

**What it decides that is not a number.** LG-F2 Q1 decides whether `studs full`
and `studs edge` ship at all, or ship disabled with a documented nozzle
requirement while `studs none` carries the feature ([`lego-lab-design.md`](../../design/pieces/lego-lab-design.md)
§11 Q1). LG-R1 Q3 decides whether 1×N footprints are supported or refused with a
pointer (§11 Q2). Two shipped-surface decisions from one plate.

**Carry these three conditions onto the bench sheet.** (a) Every rung mates
against a **real LEGO part the user owns** — the catalog is explicit that
compatibility with our own output proves nothing. (b) Print without `--check`;
the tube wall at 0.857 mm and the 0.1 mm rib are sub-floor by design. (c) Record
**spool and dryness**, not just machine and material — the catalog cites Bambu's
own documentation that "dry filament results in a looser fit", which if true here
means a LEGO profile is valid for a spool rather than for a printer.

**One published counterexample worth reading before slicing.** LG-F2's print
target asks for one ladder at 0.4 mm and, if available, one at 0.2–0.3 mm,
because Brickset printed the same brick both ways and reported the **0.4 mm**
part clutching *better*. "Just use a finer nozzle" is not an established escape
hatch, and §11 Q1 says the answer may be "neither nozzle, without a rib."

### Plate 3 — the W-series connector joint: W-F1 then W-C1

W-F1 is the blade-clearance fit coupon; W-C1 is the CornerClip joint that
consumes its number. The catalog blocks W-C1 on W-F1, so these are **two plates
in sequence, not one shared plate**. Whether MC-1 might supply W-F1's number
outright was §7 item 1's open question; it was resolved on 2026-08-02 as **no**
([`decisions-log.md`](../../working-model/decisions-log.md) D-008) — MC-1 measures a bore-and-pin
joint, and a blade that drops down a channel and then twists under load can pass
the drop and still bind on the twist. Two plates it is.

**Why third rather than second.** W-C1 settles two bets (`CAL-DET-01`,
`CAL-CLP-01`) against LG-F1's one, but it settles them for a feature whose
deliverable — `patterns/Walls/Clip-Wall.bkr`, "the first full wall once the joint
is proven" — is a *later* build, whereas the LEGO surface is already shipped and
running on unmeasured knobs. W-C1's headline is a **grammar default**: rebate
versus proud, judged in raking light on a real four-corner joint
([`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §10 Q1, and the same question
as [`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §10 Q1 — one print closes both).

**Conditions.** Clips in PETG; dummy tiles in the wall's tile material, to match
shrinkage. `--check` on the **clip** part reports FAIL by design — its bayonet
blade is ~0.6 mm — and whether that thin flexing blade survives repeated
seat/unseat is W-C1 Q3, i.e. the mesh-gate exemption is itself under test.
W-C1 Q2 (warp) has already been re-pointed: it **checks the clip's capture floor
against MC-5's number** rather than deriving one
([`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §9 and §11 Q3, corrected in
commit `14e1625`).

**The third W coupon is not in this sequence.** W-P1 (§3.3) settles
`CAL-FRM-01`, the perimeter band width, and it is blocked on nothing: no fit
feeds it and it feeds no fit. It is four `FrameTile` copies read against four
1:1 paper rungs, so it rides **whichever plate has bed room first** — including
Plate 1 — rather than waiting behind W-F1. Sequencing it here would be an
invented dependency, and an invented dependency is the cheapest way to leave a
bet open for months.

### Plate 4 — the first full orb: P2 Star-Orb at defaults

`bikar/patterns/Orbs/Star-Orb.bkr` at declared defaults (R=60, struts 3×2.4) —
`build/stls/StarOrb.stl`, **5,040 tris, 45.7 cm³** (catalog P2). This is the
first plate on the list that settles **no `CAL-*` bet**, and it is here anyway
because it is the flagship deliverable: it feeds the harness print-prototype
task, the gallery's "what does an orb cost" note, and photography of a real
object. Its Q5 (point bed contact on a sphere) is inherited from MC-6's threshold
rather than measured here — the bets registry says MC-6 "supersed[es] the
prototype catalog P2 Q5 measurement".

P1, the three-rung strut coupon, is **not** ahead of it any more: the catalog
says P2 is "blocked on P1's answer to Q1 only if P1 fails at 3 mm", and P1's Q1
is MC-2's question in strut form. If Plate 1's MC-2 puts the wall floor at or
below 1.2 mm, P1 becomes an optional confirmation rather than a gate. The three
P1 STLs are already rendered on disk at
`build/stls/coupons/P1-StrutCoupon-W{1.5,2,3}.stl` (2026-07-27) at
**15.8 / 20.3 / 28.2 cm³, ≈80 g PLA for the trio**, so it is cheap to add
alongside if the bed has room.

### Plate 5 and beyond

In catalog order, each gated on the plate above it: **P3** hemisphere split (cut
in the slicer on the `vertex` axis, not the equator — needs P2's support-scar
baseline to compare against); **P4** Rosette-Orb fine-feature fidelity;
**LG-D1** clutch durability (needs a *passing* LG-F1 rung); **LG-B1** the first
patterned brick (needs LG-F1's clutch number); **LG-S1** the printed-onto-printed
stack; **P5** the weave family, which the catalog expects to *fail or disappoint
on FDM* and pairs with an SLS/MJF service order; **P6** size extremes; **LG-B2**
the off-grid rosette brick, whose `.bkr` **has since been authored** —
`patterns/Lego/Rosette-Brick.bkr`, bikar `bf6c602`, riding the `footprint outline`
mode that shipped in the same commit, so what it still waits on is LG-F1's rung
and not a model; **LG-P1** the mural seam-registration pair (needs LG-F1's rung; its
minimal `Seam-Coupon.bkr` is authored — bikar `73514f1`); **LG-P2** the clone-plate clutch
differential (needs LG-F1's rung and clone plates bought); **P7** material and
finish.

**MC-8 comes before P5, and is on no plate above.** The in-situ clearance ladder
is off the card (§3.1) and its own job, so it has no position in Plates 1–4 — but
P5 asks a ribbon-gap question over the clearance floor MC-8 settles, so printing
P5 first measures the design and the machine at once. §3.4 carries the argument.

**K10 — where the FDM findings stop.** P5 deliberately crosses a process
boundary: it prints the same ribbon gap on FDM and orders it from an SLS/MJF
service. Nothing measured on Plates 1–4 transfers across that boundary. A powder
process has no bed adhesion in the FDM sense (MC-6), no first-layer elephant's
foot, no unsupported bridge (MC-3) and no overhang angle (MC-4) — the part is
supported by unfused powder throughout — and its shrinkage and clearance
behaviour is a different physics from differential-cooling warp (MC-5). So the
service result in P5 Q3 must be recorded as its own profile header under
[`protocol.md`](../../../.claude/skills/calibrate/protocol.md), and **no `CAL-*` bet
may be closed from it**: every one of those bets is scoped to a filament machine.
The same applies to P7's resin candidate.

---

## 3. The print-gated register

Every item this audit found that cannot be settled without a printer. "Exists"
means a `.bkr` (or a documented CLI line over an existing `.bkr`) is on disk
today. Volumes and masses are quoted only where the repo states them.

### 3.1 Machine card — the shared substrate

| id | measures | demanded by | unblocks | `.bkr` | cost as stated |
|---|---|---|---|---|---|
| MC-1 | bore ⌀ drift 3–10 mm, and which gap seats as press/snug/sliding/free | [`calibration-design.md`](../../design/printing/calibration-design.md) §5.1 | `CAL-FIT-01`, `CAL-HOL-01`; `c2-assembly` B.3+B.6, `piece-composition` B.2; W-F1's conversion | exists — `Machine-Card.bkr`, 9 pieces | 11.8 + 7.5 cm³ plates + 6 pins ≤1.2 cm³ each |
| MC-2 | thinnest wall that prints as a handleable feature, **and the direction of the error** | §5.2 | `CAL-FEA-01` (3 records); `lego-lab` B.5 and the §7.4 floor override; P1 Q1; LG-F1 Q5 | exists — 7 tube rungs | 0.2–1.3 cm³ per rung |
| MC-3 | first bridge span that **sags** (not fails), ⌀4–25 mm | §5.3 | `CAL-BRG-01`; `w2-connector` B.3, `print-validation` B.4, `lego-lab` §11 Q4 / V12 | exists — 1 plate | 27.5 cm³ |
| MC-4 | first overhang angle showing curl or droop, 20–60° from vertical | §5.4 | `CAL-OVH-01`; `print-validation` B.2 and the F5 tier split | exists — 1 revolve | 11.9 cm³ |
| MC-5 | first-plate corner warp, four corners on a flat reference | §5.5 | `CAL-WRP-01`; `w2-connector` B.5 and §11 Q3; W-F1 Q2 and W-C1's capture floor | exists — 1 plate | 15.3 cm³ |
| MC-6 | smallest footprint that holds a 40 mm column; elephant's foot | §5.6 | `CAL-BED-01`; `print-validation` F7; P2 Q5; `hemisphere-split` A0's headline | exists — 4 towers | 0.3–4.5 cm³ each |

Whole card: **89.7 cm³ / ≈111 g PLA at 100% infill**, repo-stated. Time: not stated.

**Off the card, print-gated all the same: MC-7 and MC-8.** Both are catalogued
coupons, so both are already inside the entry count §3.6 reconciles — but
neither had a row above until 2026-08-26, which made §3.1 the one section of this
register that did not list every print-gated item it claims to. Neither is a rung
of `Machine-Card.bkr`, so the 89.7 cm³ and the 23 pieces are unchanged by adding
them: [`catalog.md`](../../../.claude/skills/prototype/catalog.md) says each "is its own
job; the six above them are what one job settles."

| id | measures | demanded by | unblocks | `.bkr` | cost |
|---|---|---|---|---|---|
| MC-7 | engraved vs embossed legibility at arm's length; the smallest cap height that still reads; whether 0.6 mm of relief is enough | `CAL-TXT-01`, `CAL-TXT-02`; [`text-emit-design.md`](../../design/language/text-emit-design.md) §8 T2 | the cap-height and relief-depth defaults in that doc | **cannot be authored** — needs the `text` statement, which bikar does not have. Engine-gated first, printer-gated second | not stated |
| MC-8 | the smallest gap at which two surfaces printed *in place* come off the plate as two objects rather than one — six wall pairs on a shared foot at **0.1 / 0.2 / 0.3 / 0.4 / 0.6 / 0.8 mm** | `CAL-CLR-01`; [`decisions-log.md`](../../working-model/decisions-log.md) D-039 | `MIN_BODY_CLEARANCE_MM`, and with it every woven orb's amplitude floor (§3.4) | **model to author** — catalogued 2026-08-19; [`catalog.md`](../../../.claude/skills/prototype/catalog.md) MC-8 names the file, and the pointer baseline carries it as a forward reference until it is written. Unwritten because printing is user-held, not because anything blocks it | not stated |

MC-8's sub-floor rungs are **expected to FAIL** `linkageGate` by design, the same
way MC-2's four sub-floor rungs fail `--check` (§2 Plate 1): a clearance ladder
that passes at every rung has not found the floor. Print it flat, **no supports and
no brim** — the catalog is explicit that "a brim laid across the gap is a bridge
between the walls, which is the failure this coupon is trying to observe."

### 3.2 LEGO ladder

| id | measures | demanded by | unblocks | `.bkr` | cost |
|---|---|---|---|---|---|
| LG-F1 | which `ribMm` (0/0.05/0.10/0.15/0.20) clutches a real LEGO stud; whether rung 0 clutches at all; whether `engage 1.6` sags as §3.6 predicts | [`lego-lab-design.md`](../../design/pieces/lego-lab-design.md) §8, B.8 | `CAL-RIB-01`; the `engage` default; LG-D1, LG-B1, LG-B2 all gate on it | exists — `Lego-Clutch-Coupon.bkr --piece CouponAnchorPlate` | not stated |
| LG-F2 | realised-vs-authored stud ⌀ at five rungs; **whether `studs full`/`studs edge` ship at all** | §8, §11 Q1 | the `studDia` profile entry; the Lab's nozzle requirement | exists — `--piece CouponStudPlate` | not stated |
| LG-R1 | whether a printed ⌀3.2 solid pin clutches, and whether FDM anisotropy shears it | §8, §11 Q2, §5.2 | the `pinDia` entry; the anchor solver's 1×N branch; whether 1×N ships or errors | exists — `--piece CouponPinStrip` | not stated |
| LG-S1 | max total radial interference two **printed** parts swallow before the joint will not push together | §10 P1, [`decisions-log.md`](../../working-model/decisions-log.md) D-006 | `CAL-STK-01`; `STUD_ENTRY_MAX_MM`; whether the fit profile grows a printed-pair entry; the warning text bikar emits on every `Brick-Stack` render | exists — `Brick-Stack.bkr --format parts` | not stated |
| LG-D1 | does clutch survive 100 seat/unseat cycles, and where does it fail | §8 | the material recommendation; §11 Q6's compliance-proxy question; B.8's "durable or one-shot" | reuses LG-F1's winning rung | not stated |
| LG-B1 | do relief and clutch coexist; is an 8-fold star legible at 4×4 (31.8 mm) | §8 | `relief depth` and `engage` defaults; the P1 compatibility matrix's first ✅ row | exists — `patterns/Lego/Star-Brick.bkr` | not stated |
| LG-B2 | does rotation lock hold on an incommensurable outline; **how much clutch is lost giving up the tangent side wall** | §8, §5.3, B.2 | B.2's rotation-lock criterion; V8's WARN-not-ERROR call; the 5-fold matrix row | **authored** (bikar `bf6c602`) — `patterns/Lego/Rosette-Brick.bkr`, a ten-fold rosette (five-fold girih family) riding the `footprint outline` mode that shipped in the same commit; six tubes at the default radius, corner-swept by the Lab | not stated |
| LG-P1 | lateral jog of a relief line crossing a mural seam on a real baseplate; whether the 0.2 mm gap reads as a groove | [`lego-pattern-set-design.md`](../../design/pieces/lego-pattern-set-design.md) §3 | `CAL-REG-01`; D-013's reversal condition; the gallery's "seam 0.2 mm" chip | **authored** (bikar `73514f1`) — `patterns/Lego/Seam-Coupon.bkr` (a 2×1-piece mural, two bars crossing the seam; one bar would delete the 2×2 pieces' only anchor — see the catalog entry); Star-Mural exists but is not minimal | not stated |
| LG-P2 | whether LG-F1's winning rib also clutches a clone plate; clone pitch error accumulated over 8 studs | `lego-pattern-set-design.md` §5, [`lego-baseplate-seam-survey.md`](../../research/lego-baseplate-seam-survey.md) | `CAL-CLB-01`; the K2 hedge "LEGO-brand verified, clone unmeasured" | reuses LG-F1's winning rung; needs plates bought, not modelled | not stated |

### 3.3 W-series wall

Two of the three are connector coupons; **W-P1 deliberately is not.** It measures
a proportion — how wide a perimeter margin has to be before it reads as a frame
rather than as a wall that ran out of tiles — and so it is not blocked on either
of the other two, nor they on it.

| id | measures | demanded by | unblocks | `.bkr` | cost |
|---|---|---|---|---|---|
| W-F1 | the blade clearance that seats a clip firmly without forcing; whether it differs by tile material | [`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §8 | the clip-joint half of `CAL-FIT-01`; the `--fit-profile` W-C1 and `Clip-Wall.bkr` inherit | exists — `Clipseat-Fit-Coupon.bkr`, 6 pieces (written 2026-08-02, D-008) | not stated |
| W-C1 | rebate vs proud in raking light; detent past-centre feel; PETG jaw survival; front-face lippage | §8, §10 Q1; [`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §10 Q1 | `CAL-DET-01`, `CAL-CLP-01`; the `clipseat` grammar default; the mesh-gate sub-floor exemption for bayonet clips | exists — `Clip-Coupon.bkr`, 3 pieces | not stated |
| W-P1 | which band width reads as a deliberate margin — a 4-rung ladder (6/12/20/30 mm) around one fixed 2×2 field, so only the margin varies; whether the answer moves with viewing distance | [`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §10 Q3; [`decisions-log.md`](../../working-model/decisions-log.md) D-017 | `CAL-FRM-01`, and with it the `frame` statement's 12 mm default | exists — `Frame-Band-Coupon.bkr` (written 2026-08-03): one `FrameTile`, printed ×4, read against four 1:1 SVG rungs. The band itself is not printable geometry | not stated |

### 3.4 Orb ladder

| id | measures | demanded by | unblocks | `.bkr` | cost |
|---|---|---|---|---|---|
| P1 | smallest `strut_width` that prints clean; whether the floor needs to be orientation-aware; star-tip acute voids; tree-support scarring | catalog P1 | `strut_width`/`strut_depth` mins in every `patterns/Orbs/*.bkr`; the mesh-gate FDM floor. **Q1 is MC-2's question in strut form** | exists — CLI param override, STLs already on disk | 15.8 / 20.3 / 28.2 cm³; **≈80 g PLA for the trio** |
| P2 | whole-sphere printability; print time and mass at defaults; dimensional accuracy; handling strength; bed contact | catalog P2; [`orb-lab-design.md`](../../design/orb/orb-lab-design.md) §5 | the harness print-prototype task; gallery print notes | exists — `Star-Orb.bkr` at defaults | 45.7 cm³, 5,040 tris |
| P3 | whether flat-down halves beat the whole print by enough to justify engine work; seam visibility; hand alignment; `vertex` vs `face` cut plane | [`hemisphere-split-design.md`](../../design/orb/hemisphere-split-design.md) §9.2 | the split-export go/no-go — the doc **recommends not building** and hands P3 the verdict | slicer-side cut of `StarOrb.stl`; no engine work | not stated |
| P4 | do petal-zigzag sliver voids resolve or fuse; does `inner` at its 16 mm floor print | catalog P4 | `inner`/`shoulder` ranges; the Lab's default-preset choice | exists — `Rosette-Orb.bkr` | 47.0 cm³ |
| P5 | does FDM at a 0.8 mm ribbon gap print free-moving ribbons, fuse them, or fill them; the SLS/MJF result at the same gap | catalog P5 | the Lab's tier-3 weave/FDM notice; `amplitude` defaults; the ✓/fused threshold | exists — `Rosette-Weave-Orb.bkr` | 27.9 cm³ |
| P6 | R=40 graceful shrink; R=110 warp/adhesion/time; whether strut width should scale with radius | catalog P6 | the `radius` range; the Lab ceiling-margin rule (`2R ≤ min(XYZ) − 10`) | exists — `radius` baked via the Lab | not stated |
| P7 | which material/finish matches the gallery's gold renders in person | catalog P7 | gallery photography; per-material notes in the Lab machine table | whichever orb P2–P4 crowns | not stated |

**What D-039 moved in this ladder, 2026-08-19.** P5's row is unchanged in what it
asks and changed in what it asks it *over*. All five woven sources used to carry a
prose rule — amplitude at or above `(strut_depth + 0.4) / 2` — that nothing
enforced, and `linkageGate` measured it wrong: it is a claim about where two ribbon
centrelines sit, and a ribbon has width. Weave-Orb and Rosette-Weave-Orb ship
identical struts, so the rule prescribed the same amplitude for both; Weave-Orb
fused **all 75** ribbon pairs into one body while Rosette-Weave-Orb held 0.049 mm.
Four of the five were outright interpenetrating and the fifth sat at an eighth of
the floor — every woven orb the gallery had ever shipped would have printed as one
object ([`decisions-log.md`](../../working-model/decisions-log.md) D-039). All five amplitudes were
re-cut from measurement and `make orbs` now reports `fusedPairs=0` on all five.

Two consequences for this ladder, neither of them settled by printing an orb:

- **P5 now asks its ribbon-gap question above a floor that is itself unmeasured.**
  `MIN_BODY_CLEARANCE_MM = 0.4` was lifted from the very rule D-039 discredited and
  survives it only as inherited doubt — the gap term "was always about what a
  nozzle can leave open." `CAL-CLR-01` is the bet and **MC-8** is the coupon.
- **So MC-8 comes before P5**, for the reason §2 gives for the card as a whole: a
  fused ribbon read off an orb cannot be told apart from a machine that cannot hold
  that gap at all. Print the ladder first and P5 measures the design; print the orb
  first and P5 measures both at once.

### 3.5 The four deliverables — catalogued 2026-08-03

These four are demanded by a design doc and, until 2026-08-03, had **no entry**
in [`catalog.md`](../../../.claude/skills/prototype/catalog.md). They now do: entries
**C1**, **C2**, **W1** and **W2**, in a `# Deliverables` section at the end of
that file, placed last because nothing else in the catalog depends on them.
Every figure in them is from a render of the shipped model at bikar `d9b3c84`,
not an estimate. §4 item 6 is closed.

| item | catalog | measures | demanded by | `.bkr` |
|---|---|---|---|---|
| W1 2×2 tile pilot | **W1** | a real ≈100 mm relief tile's mass and print time — the doc's own figures are **"estimates until the W1 2×2 pilot measures a real tile"** | [`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §7.1 | exists — `patterns/Walls/Nail-Wall.bkr`, `patterns/Pieces/Nail-Tile.bkr` |
| C1 Nail-Tile deliverable | **C1** | whether the girih tile with a countersunk nail bore prints and hangs as designed | [`piece-composition-design.md`](../../design/pieces/piece-composition-design.md) | exists — `patterns/Pieces/Nail-Tile.bkr` |
| C2 Pinned-Tiles deliverable | **C2** | whether authored ⌀2.90 press / ⌀3.15 sliding sockets against ⌀3.00 printed pins behave as the fit windows claim | [`c2-assembly-design.md`](../../design/pieces/c2-assembly-design.md) §8 | exists — `patterns/Assemblies/Pinned-Tiles.bkr` |
| Clip-Wall first full wall | **W2** | whether the proven joint scales to a four-tile wall — hanging on **four** screws, one keyhole per tile, not the one §8 used to claim | [`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §8 | exists — `patterns/Walls/Clip-Wall.bkr` |

The tile-wall estimates, quoted with their hedge: a ≈100 mm relief tile at
"~40–60 g, ~2–4 h at 0.2 mm on a modern small printer", giving ~36 tiles /
~5 days / ~2 kg for a 0.6 × 0.6 m focal panel and ~200 tiles / ~4 weeks / ~10 kg
for a 1.2 × 1.8 m accent wall. §7.1 labels the whole table "*estimates*", and
[`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §7.1 makes computing them for real
a W3 deliverable of `layout report`.

### 3.6 Blocked on more than a printer

| item | why a printer is not enough |
|---|---|
| `CAL-STR-01` — Z-layer strength ratio | The registry's own coupon field reads **"none — measuring it needs a load rig, which does not exist; registered so the gap is visible."** Consumers: [`c2-assembly-design.md`](../../design/pieces/c2-assembly-design.md) B.5. |
| Adhesive seam strength per mm² on an FFF lap face (P3 Q2) | [`hemisphere-split-design.md`](../../design/orb/hemisphere-split-design.md) Appendix B declines to mint `CAL-SEA-01` for a feature the same doc recommends not building. A print gives the halves; the *number* needs a tensile setup this repo does not have. Recorded, deliberately, as an open question rather than a bet. |
| PLA clip creep — "creeps loose within months" | [`research/tile-wall-grounding-audit.md`](../../research/tile-wall-grounding-audit.md) records this as an extrapolation with "no cited source giv[ing] a loosening timeline at wall-tile stress levels." Settling it ourselves needs a printed clip **held under load for months**, i.e. calendar time and a fixture, not a print. |
| P5's SLS/MJF rung | needs a **service order**, not a printer — and per §2's K10 note, no FDM constant transfers to it. |

**Count: 51 <!--count:catalog-entries--> catalog entries = 51
<!--count:catalog-entries--> print-gated items**,
plus 4 items that are blocked on apparatus, calendar time or a vendor beyond the
printer.

### 3.7 Print-gated residue in the research files that no coupon claims

A separate sweep of all 17 files in [`research/`](../../research) for their
"could not be grounded" / "Errata" / "Misgrounded or missing citations" sections
found that the overwhelming majority of the residue needs a *download, a fetch or
a decision* — not a printer. Three items in the printer-needing minority are
already owned above (the lattice-top support question by MC-4/P3, the
interrupted-rim adhesion question by MC-6, the bow band by MC-5/W-C1). One is
not owned anywhere:

| item | what the research says | owner |
|---|---|---|
| Magnet pocket interference | [`research/tile-wall-grounding-audit.md`](../../research/tile-wall-grounding-audit.md) flags the "−0.1 mm standard recipe" as resting on an unverified Printables page, and notes that magnet guides **recommend the opposite** — a +0.15–0.4 mm clearance plus glue. [`research/hemisphere-split-survey.md`](../../research/hemisphere-split-survey.md) §8 rates it "probably irrelevant at 3 mm strut scale," which is a hedge, not a dismissal. | none — no coupon, no `CAL-*` id, no catalog entry |

If magnets stay in any design, this needs either a citation or a pocket ladder on
a plate. It is listed here rather than in §3.5 because no design doc currently
*demands* it — which is exactly why it would otherwise be lost.

### 3.8 The task board's print items, folded in here 2026-08-26

The working task board carried exactly one print item — *"Print Plate 1 (machine
card) then Plate 4 (P2 Star-Orb) — user-held"* — and it is now closed, moved here.
Nothing was lost in the move, because the board item held no fact this file did not
already hold in more detail:

| the board item said | where it lives here |
|---|---|
| blocked on owning a printer; nothing engine-side blocks it | §1 "the printer is no longer a *build* blocker anywhere in the system — it is a **truth** blocker" |
| all 23 machine-card rungs render (`make coupons`) | §4 "Already done" item 1 and "Not done" item 1, struck 2026-08-03 |
| `Star-Orb.bkr` is at defaults, 45.7 cm³, 5,040 tris | §2 Plate 4 and §3.4's P2 row, both from the catalog |
| Plate 1 settles most of the bets; Plate 4 settles none | §2 Plate 1's counts and §2 Plate 4's explicit "settles **no** `CAL-*` bet" |
| buy caliper / flat reference / feeler gauges / real LEGO parts | §4 "Not done" item 4, with the bagging rule the board item omitted |
| record the profile header before measuring | §4 "Not done" item 5 |
| eyeball MC-4's fan in a slicer | §4 "Not done" item 7 |
| a Bambu A1 / P1S / X1C class machine | §1 "Which printer" — recorded as the *expectation* it is, with the reason the class barely matters for planning |

**And the move is the argument for making it.** The board item's own settle counts
had gone stale where this file's had not:

- the board said "Plate 1 settles 9 of 19 CAL bets and 14 of 19 provisional records" <!--count:quote-->

against the 10 <!--count:cal-bets-mc--> of 33 <!--count:cal-bets--> and 15
<!--count:cal-mc-records--> of 28 <!--count:cal-records--> that `bets.md` prints
today. Both numbers here are tagged and `counts_gate.py` re-checks them against the
registry on every commit; the board item was a hand tally nothing re-ran, which is
the same failure §8 records this file committing three times before the gate
existed. A print queue on a board decays; a print queue next to the tool that
prints its numbers does not.

**So: this file is the print queue, and the board is not.** Print work that turns
up later belongs in §3's register with a row, not in a task item — and the register
is what §2 sequences.

**Folded in again, 2026-09-02.** The board that carried the d3 stream and the
2.x work reached the same single print item — `#37`, *"first physical print
prototype (printer-held)"* — and it too is closed into this section rather than
tracked on the board. It is the same first print §2 sequences: Plate 1 (the
machine card) then Plate 4 (P2 Star-Orb), gated only on owning a printer, with
nothing engine-side blocking it (§1). The register already carries every rung it
would touch, so the task held no fact this file does not. The tenet is unchanged:
print work lives in §3's register, and the board carries no print queue.

**Folded in again, 2026-09-02 (the prints-tab board's print-gated items).**
The board that carried the prints-tab S-series and the innerHTML/T9 work reached
a pair of items gated on owning a printer, both now closed into this file rather
than tracked on the board:

- *"Prints tab S2: print Plate 1 and fill the first run record at the bench"* —
  the first print §2 already sequences: Plate 1 (the machine card), gated only on
  owning a printer, nothing engine-side blocking it (§1). "Fill the first run
  record" is not a new fact either — it is §5's landing sequence (the
  `Calibrated<T>` status flip, the baseline shrink, the regenerated `bets.md`,
  the two-way tag, the dated catalog row) and the log lives in
  [`catalog.md`](../../../.claude/skills/prototype/catalog.md), not on a board.
- *"Prints tab S4: add gate rule R3 (two-way propagation) after the first bet
  flips"* — `prints_gate.py` shipped R1/R2/R4 with hook `39-prints` (that work is
  done); R3 is the rule that would enforce §5's two-way link (landing-sequence
  item 4). It is printer-gated **by construction**: there is no measured record
  for it to check, and no flipped bet for it to hold, until the first print lands
  — so it waits behind §2 Plate 1 and the §5 propagate step, not on the board.

The register already carries every rung both would touch, so neither held a fact
this file does not. The tenet is unchanged: print work — and the gate that guards
the propagate step — lives in §3's register and §5, and the board carries no
print queue.

---

## 4. Before the first print

Checked against the repo, not against memory. Done / not done is stated per item.

**Already done — do not redo.**

1. The machine card is authored and every rung's geometry is verified —
   23 pieces, euler, watertightness and volume in
   [`calibration-design.md`](../../design/printing/calibration-design.md) §7, plus independent
   silhouette and Pappus checks on MC-4 and z-level checks on MC-3.
2. All 13 <!--count:coupon-dir-bkr--> coupon `.bkr` files exist in
   `bikar/patterns/Coupons/`. This line said **four** until 2026-08-03, two
   coupons after it stopped being true — §2's row above and this one are the
   two sites, and only one of them was ever updated.
3. The measurement ceremony exists in full:
   [`protocol.md`](../../../.claude/skills/calibrate/protocol.md) carries the profile
   header, the technique rules (three readings, median, two orthogonal bore
   diameters, light jaw pressure, 30 minutes of cooling), the per-coupon
   judgement scales and a blank bench data sheet.
4. The propagation gate exists and is CI-blocking: bikar's
   `scripts/check-calibration.ts` requires every provisional record to be listed
   in `.calibration-baseline.json`, requires each bet to name a coupon, and
   blocks the file from growing without `CALIBRATION_BASELINE_MAY_GROW=1`.
5. The build envelope check exists: the Lab's machine dropdown and
   `radiusCeilingMm` already clamp the radius knob to `min(XYZ) − 10`.
6. The bikar CLI is built in the working checkout, so every render command in
   [`calibration-design.md`](../../design/printing/calibration-design.md) §6 runs today.

**Not done — do these first.**

1. ~~**Render the machine card to disk.**~~ — **done 2026-08-03**. All 23 rungs
   are in `build/stls/coupons/machine-card/`, rendered per §6 (the
   `--check`-less lines for `MC2Wall04/06/08/10`, `--check print` for the MC-6
   towers), from bikar `60383b5`. Every rung matches
   [`calibration-design.md`](../../design/printing/calibration-design.md) §7's table — euler,
   watertight, degenerate, minFeature, verdict, triangles, volume — and the 23
   volumes sum to the 89.7 cm³ §7 states. `build/` is not tracked on master, so
   the STLs are a local artifact; `make coupons` reproduces them.
2. ~~**Decide whether a `make coupons` target is worth it.**~~ — **done
   2026-08-03**, [`Makefile`](../../../Makefile) `coupons` + `validate-coupons`. The
   deciding argument was not convenience: §6's command lines carry two
   non-obvious rules — `--piece` on every line, and *no* `--check` on the four
   sub-floor MC-2 rungs — that a hand-typed session can drop without any error
   appearing. The target does not restate them; it runs
   [`build/verify_machine_card.py`](../../../build/verify_machine_card.py), which
   reads the rung list and the expected results out of §7 and diffs the actual
   mesh gate against them, so the doc and the geometry cannot drift apart
   quietly. It also runs `--check` on the four by-design failures specifically
   to assert that they *fail*, which is the one thing §6's own command line
   cannot show. `make validate-coupons` mutates a scratch copy of the doc seven
   ways and confirms the verifier fires on each.
3. ~~**Reconcile W-F1's `.bkr` with its catalog entry**~~ — **done 2026-08-02**,
   see §7 item 1 and [`decisions-log.md`](../../working-model/decisions-log.md) D-008. The coupon it
   needed did not exist and was written; nothing here waits on a printer.
4. **Buy or locate the instruments the protocol assumes**: a caliper (make and
   resolution recorded, zeroed at session start), a flat reference — granite
   plate or float glass — and feeler gauges for MC-5, and at least one **real
   LEGO plate and one real LEGO 2×4 brick** for the LG series. Bags and a marker:
   §3.2 of the coupon doc is explicit that rung identity does not survive onto
   the part, so "bag each rung as it comes off the plate" is a stated operational
   requirement, and a mis-assigned rung "is worse than a missing one because it
   produces a confident wrong number."
5. **Record the profile header before anything is measured.** The card's series
   note says the header *is* the deliverable and "the numbers are meaningless
   without it."
6. ~~**Add the four uncatalogued items in §3.5 to
   [`catalog.md`](../../../.claude/skills/prototype/catalog.md)**~~ — **done 2026-08-03**.
   All four are in, as entries **C1**, **C2**, **W1** and **W2** under a
   `# Deliverables` heading at the end of that file. Each was grounded by
   rendering the shipped model rather than by reading the design doc: that is
   how the W2 entry found the **"hanging on one screw"** claim that
   [`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §2 and §8 both carried and
   the compiler had been contradicting all along — a wall mints one keyhole per
   *tile*, so the deliverable hangs on four. Corrected in that doc, in
   [`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §9 and in §3.5 above, and the
   design question it was silently deciding is now W2 §11 Q6.
7. **Look at the fan in a slicer before committing filament** —
   [`calibration-design.md`](../../design/printing/calibration-design.md) §8 lists "no raster render
   was eyeballed" as a known weakness, and MC-4 is the piece whose failure mode
   would be a silently wrong dimension.

**Slicer settings the docs pin, per coupon.** These are measurements, not
preferences, and getting them wrong makes the coupon answer a different question.

| coupon | pinned setting | why |
|---|---|---|
| MC-1 plates | flat, bores vertical | bores print as vertical holes, which is how designs use them |
| MC-1 pins | upright on the ⌀ face | a pin printed lying down is elliptical |
| MC-2 tubes | upright | the wall is a vertical perimeter loop |
| MC-3 plate | flat, **bore mouths on the bed** | flipped, there is nothing to bridge |
| MC-4 fan | upright, base on bed, **supports off** | "an overhang number measured with supports is not an overhang number" |
| MC-5 plate | flat; record brim/raft **and part-fan settings verbatim** | those are precisely what the conflicting sources disagree about |
| MC-6 towers | upright, **bare plate, no brim, no raft** | the brim is the mitigation F7 exists to recommend, so printing with one measures the brim |
| LG series | record spool **and dryness**; mate against real LEGO | fit reportedly moves with moisture |
| W-C1 | clips in PETG, tiles in the wall's tile material | to match shrinkage across the joint |

---

## 5. After each print — the propagate step

`calibrate` describes harvest → cluster → design → measure → **propagate**, and
its own rules say the bet stays open until every one of five things has
happened. The step that gets skipped is the last one, "because the catalog
already *looks* updated"
([`.claude/skills/prototype/catalog.md`](../../../.claude/skills/prototype/catalog.md)
workflow, "Close the CAL bet").

For any reading, the full landing sequence is:

1. the constant's value **and** its `Calibrated<T>` `provenance.status` flip
   together, from `provisional` to a `measured` record naming machine, material,
   nozzle, profile, date and coupon;
2. the entry comes **out** of bikar's `.calibration-baseline.json` — the baseline
   may only shrink, and "a closed bet that stays baselined is the gate lying";
3. `bets.md` is **regenerated** (`npm run registry:calibration`), never
   hand-edited — the file's own header says an edit "reads as a fact while it is
   only a stale opinion";
4. the design doc's Appendix B entry carrying that `[CAL-…]` tag closes with the
   measured value — the tag is a two-way link;
5. the catalog entry's Status flips, its questions are answered **by number**,
   an iteration row is dated, and commit hashes are cited in both repos.

### Which measurement lands on which constant, and what then changes behaviour

| reading | lands on | the gate or test that then behaves differently |
|---|---|---|
| MC-1 bore drift, per ⌀ | `PRINTER_PROFILES.holeCompMm` (`kernel3d/fit-profile.ts`) | `--fit-profile pla_calibrated` / `petg_calibrated` stop being names that "claim a calibration that has not happened"; `check-calibration.ts` loses a baseline row |
| MC-1 hand-judged fit classes | `FIT_GAP_MM`, and `FIT_TOL_MM` re-derived | the assembly fit-window check in `c2`; note the card's own `MC1Fit` assembly **stops evaluating** if the ladder is edited without re-cutting — that is the drift guard, and it fires either way |
| MC-2 thinnest handleable wall | `DEFAULT_MIN_FEATURE_MM` (`mesh-gate.ts`), `KEYHOLE_FRONT_FLOOR_MM`, `PERIMETER_WIDTH_MM` | the mesh gate's PASS/FAIL for **every** part in the repo; `lego-lab` §7.4's 0.70 mm brick invariant is re-argued against a real number; P1's strut floor |
| MC-3 first sagging span | `BRIDGE_SPAN_MAX_MM` (`grid-gate.ts`) | V12's warn threshold on every brick; `print-validation` F6 |
| MC-4 first curling angle | the overhang threshold in `print-gate.ts` | F5's error/warn tier split — and the reading must record **from-vertical vs from-horizontal**, since the two coincide at 45°, "which is exactly how convention bugs hide" |
| MC-5 four corner gaps | `PrinterProfile.warpMm` — today literally absent | consumers stop falling back to `capture = max(1.0, 2 × warp)`; W-C1's capture floor gets a real basis; `tile-wall` §8's "placeholder until W2" row |
| MC-6 which towers detached | `MIN_BED_CONTACT_MM2`, and `MIN_BED_CONTACT_RATIO` **by inference only** | F7 could move off warn-only; `hemisphere-split` A0's headline claim rests on this floor |
| LG-F1 winning `ribMm` | `RIB_MM_CAL` (`kernel3d/lego.ts`) | the Lego Lab fit panel's per-value provenance stops reading *unmeasured* for that row; `engage` default |
| LG-F2 realised stud ⌀ | the `studDia` LEGO profile entry | whether `studs full` / `studs edge` are enabled at all |
| LG-R1 pin result | the `pinDia` entry; the solver's 1×N branch | whether 1×N footprints compile or error with a pointer |
| LG-S1 entry ceiling | `STUD_ENTRY_MAX_MM` (`kernel3d/lego.ts`) | the port-contract error on `Brick-Stack`; the warning text in `brick-ports.ts` and the K10 paragraph in bikar's `docs/language-reference.md`, both of which currently name this coupon as the thing that has not happened |
| W-C1 detent depth | `CLIP_DETENT_MM_CAL` (`corner-clip.ts`) | the shipped detent geometry ([`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §12) |
| W-C1 seated Z bias | `CLIP_Z_BIAS_MM_CAL` | the anti-rattle preload and sub-flush setback |
| W-C1 rebate vs proud | not a constant — a **grammar default** | the `clipseat` default in `patterns/Walls/*.bkr`; closes `tile-wall` §10 Q1 too |

A reading that **refutes** the design is a success outcome of `calibrate` and
must not be deleted: "bury it and the next person re-runs the print." A ladder
that brackets wrong — every rung passing, or every rung failing — is also a
result, and [`calibration-design.md`](../../design/printing/calibration-design.md) §2 says so before
the fact precisely so it is not logged as "the coupon didn't work."

---

## 7. What could not be determined, per item

Stated so the next reader does not mistake an unanswered question for a settled
one.

1. ~~**What W-F1 actually is.**~~ **Resolved 2026-08-02 —
   [`decisions-log.md`](../../working-model/decisions-log.md) D-008.** Three descriptions disagreed:
   [`catalog.md`](../../../.claude/skills/prototype/catalog.md) asked clipseat
   questions over a `Fit-Coupon.bkr` model line, that file being a five-bore ⌀
   ladder with no clipseat, no tile and no `gap` param;
   [`c2-assembly-design.md`](../../design/pieces/c2-assembly-design.md) §8 described the same file
   correctly as C2's step gauge; and
   [`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §8 named a **third**
   filename, `Fit-Step-Gauge.bkr`, which had never existed.
   Reading the geometry settled it: the catalog's prose was describing a coupon
   nobody had written. A bore-and-pin number does not transfer to a bayonet blade
   that drops then twists, so W-F1 is now
   `patterns/Coupons/Clipseat-Fit-Coupon.bkr` — a new five-rung blade-clearance
   ladder on its own plate. It is **not** subsumed by MC-1, and Plate 3 stays two
   prints in sequence.
2. ~~**Whether `Fit-Coupon.bkr`'s ladder is still the shipped ladder.**~~
   **Resolved 2026-08-02 — same entry.** It was not: it stepped
   −0.10 / 0 / +0.10 / +0.20 / +0.30 against a shipped `FIT_GAP_MM` of
   −0.10 / +0.05 / +0.15 / +0.35. **Re-cut, not retired** — it keeps the
   bore-and-pin role that MC-1 extends rather than replaces — and it now carries
   one `connect` per fit class, so the next edit to the constant stops the file
   evaluating instead of drifting silently. The root cause was that four of its
   five rungs were unasserted; `Machine-Card.bkr` had the same hole (one connect,
   four rungs) and was closed with it.
3. **Which machine is arriving.** The repo records a ten-entry menu, not a
   purchase. Every plate above is machine-independent in geometry but not in
   result, and the A1 mini's 180 mm envelope versus the 256 mm class changes how
   many coupons share a plate — and MC-3 at 160 mm long is the piece that would
   feel it first.
4. **Print time for anything.** No document in this repo states a print-time
   estimate for any coupon. The only time figures found anywhere are
   [`tile-wall-design.md`](../../design/pieces/tile-wall-design.md) §7.1's, and that section labels
   its whole table as estimates pending the W1 pilot.
5. **Mass or volume for the LG and W series.** The catalog states volumes for the
   P-series and [`calibration-design.md`](../../design/printing/calibration-design.md) §7 states them
   for all 23 MC pieces. Neither states one for any LG or W coupon, and I did not
   compute any — a render would give a number, but it would be mine and not the
   repo's.
6. **Whether the whole machine card fits one plate.** §9 asks for one session
   "where the bed allows it" and does not resolve the conditional, because it was
   authored without knowing the machine.
7. **How many LG-F1 rungs are actually wanted.** §8 specifies a five-rung `ribMm`
   ladder crossed with three `engage` values, which reads as fifteen parts, but
   neither the catalog nor the design doc says whether all fifteen print or
   whether `engage` is sampled. I did not resolve it.
8. **Whether the W-series "on hold" is lifted by a printer arriving.**
   [`w2-connector-design.md`](../../design/pieces/w2-connector-design.md) §8 says only "printing is
   currently on hold, so both entries land as `planned`", and
   [`decisions-log.md`](../../working-model/decisions-log.md) D-003 gives the cause as a printer that
   is "owner-held and on hold". The stated cause is the absent machine, but the
   doc does not say the hold is *only* that, so I have not asserted it lifts
   automatically.
9. **Whether `hemisphere-split-design.md`'s bet table is current.** It states
   that `CAL_BET_IDS` "registers ten ids" and lists ten. The generated registry
   now reads fourteen — `CAL-CLP-01`, `CAL-STK-01` and the mural pair
   `CAL-REG-01`/`CAL-CLB-01` were added later. The doc is
   stale on a count rather than wrong on a conclusion, but I could not tell
   whether anything downstream in that doc depends on the ten.
10. **What LG-B2's `.bkr` should look like.** The catalog says the model does not
    exist and that "authoring it is the first step of this coupon, not a lookup",
    and points at `patterns/Rosettes/*.bkr` as the nearest source of the outline —
    but those are 2D patterns with no `brick` declaration. The authoring work is
    named, not specified — and, checked on 2026-08-02 at bikar `73514f1`, it is
    **blocked on a missing DSL surface**: the pattern-outline body is specified
    in [`lego-lab-design.md`](../../design/pieces/lego-lab-design.md) §5.2/§7.2 and the kernel
    honours `BrickSpec.bodyOutline` (tests exercise it), but no `BrickStmt` in
    the grammar reaches it — `evaluateBrickDecl` builds every DSL brick
    rectangular, and none of the seven shipped presets is pattern-outline.
    Authoring `Rosette-Brick.bkr` therefore means first extending the brick
    declaration (a reserved-word / corpus-sweep / decision-doc change in bikar),
    not writing a file against today's grammar. An auto rule that silently
    flipped existing `inscribe` bricks to pattern-outline would rebuild
    Star-Brick's body; the surface has to be explicit.
    **Resolved 2026-08-02**: the explicit surface shipped as `footprint outline`
    (bikar `bf6c602`, decision doc
    `bikar:docs/decisions/2026-08-02-pattern-outline-footprint.md`, designed in
    [`pattern-outline-brick-design.md`](../../design/pieces/pattern-outline-brick-design.md)), and
    `Rosette-Brick.bkr` was authored against it in the same commit.
11. ~~**Whether a `make coupons` target is wanted.**~~ **Resolved 2026-08-03**:
    yes, and the precedent question resolved itself. The repo's preference for
    a gate over new machinery
    ([`dsl-extension-skill-evaluation.md`](../../design/process/dsl-extension-skill-evaluation.md),
    [`issue-register-evaluation.md`](../../design/process/issue-register-evaluation.md)) does not
    transfer to a build target, as noted here — but what shipped is a gate that
    happens to have a target as its entry point, so the preference is satisfied
    rather than bypassed. See §4 item 2 and
    [`decisions-log.md`](../../working-model/decisions-log.md) D-014.

---

## 8. Reading this file against itself

Five checks, run before shipping it, in the spirit of
[`grounding-defect-taxonomy.md`](../../guides/grounding-defect-taxonomy.md) K7.

- **The headline sequence and the register agree.** §2 puts the machine card
  first; §3.1 shows no MC coupon blocked on anything. §2 puts the LG ladder
  second; §3.2 shows LG-F1/F2/R1 blocked on nothing, with LG-D1, LG-B1, LG-B2,
  LG-P1 and LG-P2 correctly shown as gated on LG-F1. §2 puts W-F1 before W-C1; §3.3 shows the
  same order, and §7 item 1 — which used to record that the ordering itself was
  uncertain — now records it as settled two-plates-in-sequence (D-008). W-P1 is
  the one W coupon with **no** position in the sequence, and both sections say
  so in the same words: it gates on nothing and nothing gates on it.
  MC-7 and MC-8 joined §3.1 on 2026-08-26 and are the other two coupons with no
  plate position: §2 Plate 1 says both are off the card, §3.1 now says it in a row
  as well, and the one ordering either of them implies — MC-8 before P5 — is
  stated in both §2 Plate 5 and §3.4 rather than in only one of them.
- **P2 is not claimed to settle a bet.** §2 Plate 4 says so explicitly and §3.4's
  P2 row lists no `CAL-*` id — consistent with the registry, which gives P2 Q5's
  measurement to MC-6.
- **Counts reconcile — and are copied from the thing that prints them, not
  re-derived here.** 33 <!--count:cal-bets--> bets = 10 <!--count:cal-bets-mc--> on the card + 18 <!--count:cal-bets-design--> on design coupons
  (`CAL-RIB-01` LG-F1, `CAL-STK-01` LG-S1, `CAL-DET-01` + `CAL-CLP-01` W-C1,
  `CAL-REG-01` LG-P1, `CAL-CLB-01` LG-P2, `CAL-ANC-01` + `CAL-INW-01` LG-B2,
  `CAL-FRM-01` W-P1, `CAL-GRP-01` LG-D1, `CAL-CST-01` + `CAL-CST-02` + `CAL-CST-03` + `CAL-CST-04` + `CAL-CST-05` + `CAL-CST-06` CS-1, `CAL-CST-07` CS-4, `CAL-CST-08` CS-5) + 5 <!--count:cal-bets-no-coupon--> with no coupon (`CAL-STR-01`, `CAL-EQV-01`, `CAL-EQV-02`, `CAL-PIN-01`, `CAL-LSE-01`). The card's 10 are the
  seven on rungs MC-1…MC-6 plus `CAL-TXT-01`/`CAL-TXT-02` on `MC-7` and
  `CAL-CLR-01` on `MC-8` — the last two entries are catalogued and unauthored,
  and neither is on the card itself, which is why the label reads MC-1…MC-8 and
  the plate count is three.
  28 <!--count:cal-records--> records = 15 <!--count:cal-mc-records--> on the
  card + 13 <!--count:cal-design-records--> on design coupons — five design-coupon bets (the mural pair, the
  brick-anchor pair the interlock tab-neck bet `CAL-CST-06`, and the coaster color-split pinch bet `CAL-PIN-01`) have a coupon but no bikar record yet, which is why the
  record count does not track the bet count. 51 <!--count:catalog-entries--> print-gated items = 51 <!--count:catalog-entries--> catalog
  entries — 29 coupons (P8, the Maclado orbs, joined 2026-08-08; MC-8, the
  in-situ clearance ladder, 2026-08-19) plus the four
  deliverables catalogued on 2026-08-03 and the coasters CS-1…CS-18 (P3.3, D-087). The
  magnet-pocket item in §3.7 is deliberately **outside** that 31: no design doc
  demands it, so counting it would inflate the register with work nobody has
  asked for. §3.7 says so in place rather than leaving the arithmetic to look
  wrong.

  On 2026-08-03 every number in this bullet and in §2's table was **wrong** —
  stale by three merges, while the bullet's own job was to catch exactly that.
  A hand tally is a claim with no owner: nothing re-runs it. So each number now
  names what prints it — `make validate-catalog` for the entry count,
  [`bets.md`](../../../.claude/skills/calibrate/bets.md) (generated by bikar's
  `registry:calibration`, do not hand-edit) for the bet and record counts — and
  re-checking this bullet is running those two commands, not recounting a list.

  Naming the authority in prose is still a thing a human has to re-read, so it
  graduated ([`decisions-log.md`](../../working-model/decisions-log.md)
  D-019): `.claude/gates/counts_gate.py` (hook `37-counts`,
  `make validate-counts`) reads each authority and compares it to the number written
  here. The counts carry an invisible `<!--count:NAME-->` tag, and a tagged
  number that disagrees with its authority fails the commit. The gate's
  load-bearing self-test fixture is **this exact defect**: a document whose
  table is correct and whose §8 bullet, restating the same figure, was not
  updated with it. A gate that checked only the first occurrence would pass that
  fixture, which is why it is the one that had to be written.

  **Ten quantities are tagged**, and the gate prints how many sites each is
  asserted at on every run, so a number asserted twice and tagged once shows up
  in the output instead of hiding: `cal-bets`, `cal-records`,
  `cal-bets-no-record`, `cal-mc-records`, `cal-design-records`, `cal-bets-mc`,
  `cal-bets-design`, `cal-bets-no-coupon`, `catalog-entries`, `coupon-dir-bkr`.

  The last three were added on 2026-08-04, and **the argument for leaving them
  out is the reason they are in.** This bullet used to name the bet split as
  deliberately untagged, reasoning that the registry already prints the *record*
  split and a second derivation of the *bet* split from the same table would be
  a number this repo then owned twice. That exemption was the only quantity here
  not checked by anything, and it was wrong at two of its three sites — §2's row
  and this bullet's own list both said 5 where the registry says 9 — while all
  24 tagged sites were correct. Owning a number twice is not the hazard;
  *deriving* it twice is. It is now derived once, in `authority_bets`, from the
  rows the record split already came from. The two `patterns/Lego/` coupon models
  stay untagged for a different and still-good reason: no directory listing
  separates them from ordinary brick models, so they are enumerated rather than
  counted, and an enumerated set is not a count claim.

  Extending the gate on 2026-08-03 immediately found the shape it was built for
  a second time, in an untagged quantity: §4 item 2 read "All **four** coupon
  `.bkr` files exist in `bikar/patterns/Coupons/`" while §2's row above it said
  six. Two sites, one updated — again — which is why `coupon-dir-bkr` is now the
  directory's own file count at `origin/main` rather than anybody's tally.

  **Both of those defects were at sites nobody had tagged**, which C1 and C2 are
  by construction blind to, so the same day the question "does anything check
  that a claim is tagged *at all*?" was answered by measuring two candidate
  rules over all 62 documents of `docs/` and `.claude/` — the method
  [`issue-register-evaluation.md`](../../design/process/issue-register-evaluation.md) and the
  rejected link checker both used. A number within 60 characters of the
  quantity's vocabulary scored **117 hits, ~5 real**; a number *immediately* in
  front of a curated noun phrase scored **9 hits, 9 real**, and six of those
  nine were wrong. The narrow rule shipped as **C3** and the loose one did not.
  What C3 found, all in this file, all surviving the two PRs that built the gate:

  - the opening status paragraph quoting the registry as "12 registered bets · 16 records" — under a claim that the registry **agrees**; <!--count:quote-->
  - §4's "Seven of the fourteen registered bets and twelve of the sixteen provisional records"; <!--count:quote-->
  - §3.6's "Count: 28 catalog entries = 28 print-gated items", while the tagged copy in this bullet already said 29 — two sites, one updated, a third time. <!--count:quote-->

  Writing those three is what proved the opt-out is needed rather than merely
  nice: a paragraph whose subject is *"here are the numbers that were wrong"*
  cannot be written at all without it, and the same is true of D-019's own
  validator section, which recites a fixture literal. The marker suppresses the
  **line** — which is why each item above is one unwrapped line — and it
  suppresses **C1 as well as C3**, because a line that quotes a tagged number is
  not asserting it either. A marker that silenced the lines after it would be a
  silencer; this one is a quotation mark.
  Two of the six were spelled as **words**, which no digit-keyed rule would have
  seen, and one wrapped mid-phrase across a line break, which no line-at-a-time
  rule would have seen; both are now self-test fixtures.

  C3 also opened a hole and closed it in the same hour. Tagging one of the
  corrections put the number at the end of a line and its tag at the start of
  the next, and the tag-parse was line-scoped: C1 never saw the pair, C3 saw a
  tag and fell silent, and the site vanished from the per-quantity counts. The
  run said `cal-bets-no-record=1 site(s)` when the file asserted it twice. A tag
  that quietly stops being read is worse than a missing one, because a missing
  one is a C2 finding — so `marks_in` now reads across the wrap too, and
  `FIXTURE_WRAPPED_MARKER` is the case that fails without it. The per-quantity
  site count is what made this visible at all, which is the argument for
  printing it.
- **Every residue item names what would close it.** Added 2026-08-03, because
  this check did not exist and §6.3 (the research residue, now in the
  [parked done list](../parked/done.md)) failed it. Two of that section's three
  clusters were **already fixed when it was written** on 2026-08-02 — the
  piece-composition misattributions and the angle-convention line in `7fdb7e1`
  (2026-07-27, the same commit as the audit that asked for them), the w2 ones in
  `981d7bc` (2026-07-28) — and the section still listed them as
  outstanding, one of them as "it costs one line and it is not written yet."
  Nothing was wrong with the research; the summary of it had simply aged, and a
  summary of another document's open items is a **claim about that document's
  current state**, decaying the moment the item is fixed. So each residue entry
  now carries the anchor that would settle it — a doc, a section, the phrase to
  look for — which turns re-checking the list into a grep instead of a reread.
  The entries that stay open (the five LDraw items and the remaining table rows,
  both now in the [parked backlog](../parked/backlog.md)) each say what they are waiting on for the same reason. This sentence
  named the unsourced-number cluster until 2026-08-03, when that cluster closed
  — the decay is not hypothetical and it is not slow.
- **No hedge was hardened.** Where a source says "may", "expected to",
  "predicted", "estimates" or "not ruled out", this file carries the word.
  The three places that matter most: P5 is *expected to* fail or disappoint on
  FDM, not known to; LeoCAD's empty-model outcome is *predicted from a source
  reading*, not observed; and every MC rung range is a **bracket around an
  unknown, not a prediction**.
