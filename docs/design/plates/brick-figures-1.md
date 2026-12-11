---
plate: brick-figures-1
print_log: '[[print-logs/brick-figures-1|print log]]'
recipe: brick-figures-1.yaml
iteration: 11
stage: sent
times_printed: 0
runs: []
answers: "Which hole size lets a printed hat grip a real brick figure's head, how small can a role emblem print on a figure's shirt and still read, and do the parts of a 1.5x figure snap together and hold?"
kind: new
maturity: experiment
bets: []
unblocks: []
minutes: 92
grams: 31
bed_plates: 1
risk: ok
pictures:
  - brick-figures-1-media/bed.png
---

# brick-figures-1 — both brick-figure tests and a 1.5x figure on one bed

**In short.** One print answers the two questions the brick figures wait on. You asked for your
roles' hats to print on their own, separate from the figure parts, so a hat can sit on a real,
bought figure as well as on our own larger one: the **hat seat strip** finds the hole that grips a
figure's head. The **shirt test** finds how small a role's emblem can print on the shirt and still
read, which picks the size the figures print at. You asked on 2026-12-08 to put both on one plate,
and then to add one real hat: the **cap**, at true size, with the hole the strip is expected to pick.
On 2026-12-09 you asked for a whole figure that goes together like a real one, wearing a cap, with
the emblem carved into the shirt and the hat, on this plate: the **1.5x figure**, ten parts, about
6 cm tall assembled. It was first built at 4x (16 cm), about 18 hours of printing, and you chose
"make smaller, one plate"; at 3x (12 cm) it overflowed Studio's bed, and on 2026-12-10 you asked
for 1.5x.
The recipe is [`brick-figures-1.yaml`](brick-figures-1.yaml), the sources are
[`HatSeatTest.scad`](../../../src/BrickFigures/HatSeatTest.scad) and
[`ShirtTest.scad`](../../../src/BrickFigures/ShirtTest.scad), and the design is
[brick-figure-design.md](../pieces/brick-figure-design.md). Minutes and grams are from Omar's
Studio slice of iteration 11 (2026-12-10: 1 h 32 min, 31 g, 10.23 m, one PLA slot on the main
nozzle, "Slice ok"). The headless estimate said about 247 min; it loads a bare copy without the
plate's own settings, so it runs long. The file carries the X2D's whole printer profile, so Studio
opens it on the X2D's bed with every piece on it
([placement check](../../design/printing/plate-placement-check-design.md)).

It is a one-color plate: any single filament, no color changes and no purge tower. Every emblem is
engraved 1 mm deep, not inlaid in a second color (Omar, 2026-12-10: "i want to do icons as
engravings not a different color .. expecting single color on plate"). A light or bright filament
shows the engraving's shadow best.

![brick-figures-1 on the bed: the hat seat strip with its seven crowns on the left, the shirt test plate in the middle, the cap on the right, 10 mm apart](brick-figures-1-media/bed.png)

The bed as `slice coaster` lays it out (drawn with `python3 tools/print_review.py bed`).

## The hat seat strip

- **Seven crowns,** 9.4 mm across and 4 mm tall, 13 mm apart, joined by a 1.2 mm strip that
  carries the engraved sizes, holes from 4.80 to 5.10 mm in 0.05 mm steps.
- **Holes 2.2 mm deep,** a little more than the 1.8 mm stud, so the crown's rim rests on the top
  of the head rather than on the stud.
- **Printed hole side up,** so each hole is a clean round wall, not a bridged ceiling.

## The shirt test

- **A 2.4 mm plate** with the CTO emblem engraved 1 mm deep, the figure's own carve, at 1, 2, 3
  and 4 times its size on a true-size figure's shirt (a 7.2 mm box at 1x, so its lines are 0.6 mm
  wide), the size engraved under each.
- **One mesh, one filament:** no inlay and no second slot.

## The cap

- **The library's cap,** LDraw part 4485b "Minifig Cap with Long Flat Peak", 12 × 18 × 7 mm. It
  is the one library hat that converts as a closed solid. Converted by the new
  `tools/ldraw/ldraw-to-stl.mjs`, and changed in
  [`BrickCap.scad`](../../../src/BrickFigures/BrickCap.scad). The credit line is in
  `src/BrickFigures/ldraw/4485b.stl.credit.txt`.
- **Its stud hole is opened from 4.8 to 4.95 mm.** The library draws it at the stud's own size, with
  no gap. 4.95 mm is our guess at what the strip will pick. The outside is not changed.
- **Laid on its rim and peak,** tipped 9.8°. Upright, it would touch the bed at one point with the
  peak in the air.
- **Filled solid above the head's top.** The library's hole is a short tube hanging from the
  crown's ceiling, and laid flat its lower end would print over air. A real head has nothing above
  its top but the stud, so the fill costs nothing. The band that wraps the head is left as drawn: it
  is the head's own 10.4 mm across, with a 0.75 mm wall, too thin to open further.

## The 1.5x figure

![The figure put together on screen (drawn at 4x; the 1.5x one is the same shape): red cap, yellow head and hands, blue torso and arms, gray hips and legs](brick-figures-1-media/figure-4x.png)

- **Ten parts, from the LDraw library at 1.5x,** built by `tools/ldraw/build-figure.sh 1.5`: head, torso, two arms, two hands, hips, two legs
  and the cap. They are put together in the library's own pose in
  [`BrickFigure.scad`](../../../src/BrickFigures/BrickFigure.scad), and the credit lines are in
  `src/BrickFigures/ldraw1.5x/`.
- **Repaired in Blender.** The torso, hips, arms and hands come from the library as overlapping
  pieces with faces missing; `.claude/skills/blender-mesh/scripts/repair.py` makes each one closed piece.
- **A measured gap at every joint.** The library draws joints with no gap, and 1.5x of no gap is
  still none, so printed as drawn the parts would not go together. `.claude/skills/blender-mesh/scripts/fit.py` cuts a gap
  into each socket shaped like the part that goes into it: 0.15 mm at the neck, cap, wrists and
  legs (they turn and hold their pose), 0.2 mm at the shoulders (the arm's pin has a lip that must
  pass the hole), 0.1 mm where the hips go into the torso (they should stay put). The table is in
  `src/BrickFigures/figure1.5x/README.md`. These are first guesses; this print settles them.
- **The CTO emblem carved 1 mm deep** into the shirt front (10.8 mm across, 1.5x the true-size
  shirt box) and the cap's crown (7.2 mm). Its lines are about 0.9 mm wide, a little over two
  nozzle widths, so they may come out soft; the shirt test beside it shows whether 1.5x reads.

  ![The carved emblem on the torso and on the cap's crown, close up (drawn at 4x)](brick-figures-1-media/figure-4x-emblems.png)

- **Each part turned so its pins print strong:** torso, head, hips and legs stand as they do on
  the figure (neck post and hip pins upright, layers along them); each arm stands with its
  shoulder pin pointing up; each hand with its wrist pin up; the cap tipped onto its peak like the
  true-size one.
- **Supports from the bed only,** for the whole plate (`supports-bed-only-0.20.json`). From the bed
  only, a support cannot start inside a joint socket and scar its 0.15 mm fit. The head, hips and
  arms touch the bed at almost nothing, so they stand on supports. Studio's own automatic brim
  goes where a part's footprint is small. Per-piece supports and brims were tried first; with any
  supports but these, Studio's headless slice split the plate onto two bed plates
  ([the write-up](../../issues/brick-figures-1-second-bed-plate.md)). Where the supports land, and
  that the plate stays one bed plate in Studio itself, is checked in Studio before any send.

## After the print

| Pieces | The question | What we expect, and why | What each answer changes |
|---|---|---|---|
| The seven crowns | **Do:** Take a real brick figure's head. Press each crown onto its stud, smallest hole first. For each one, note whether it goes on, whether it lifts the figure when held by the crown and turned upside down, and whether the crown splits or whitens. **Look for:** the smallest hole that goes on without splitting, and the largest that still lifts the figure. | Somewhere around 4.95 to 5.00 mm: the stud is about 4.9 mm across, and printed holes come out a little small on this printer (the coaster fits, `tools/fit_gap.py`). | The size between the two answers becomes the seat for every hat printed to fit a real figure. None goes on: print a strip from 5.10 to 5.40. All fall off: print one from 4.60 to 4.90. |
| The four emblems | **Do:** Look at each emblem from arm's length and up close, under a low light from the side: this plate went out in black, where an engraving shows only by its shadow, so a size that looks unclear head-on may still be clean. **Look for:** the smallest size where the arrow and the box's engraved lines come out as separate grooves, not merged into one pit, with clean walls and floors. | 1x (0.6 mm lines, under two nozzle widths) will blur; 3x is the likely first clean size, the 3 to 4 times true size the plan assumed. | The smallest clean size sets the figures' print scale. 1x or 2x clean: figures can print near true size. Only 4x clean: the figures print at about 16 cm tall. None clean: thicken the emblem lines (the outline tool's `--stroke` width) and test again. |
| The 1.5x figure's joints | **Do:** Put the figure together: hips into the torso, legs onto the hips, arms into the shoulders, hands into the arms, head onto the neck, cap onto the head. Then move each joint. **Look for:** a part that will not go in, one that falls out when the figure is turned over, and one that will not hold a pose. | The 0.15 mm joints turn and hold; the hips stay in the torso. The shoulders are the riskiest: the arm's pin has a lip, and the 0.2 mm gap may still be too tight to push it through, or too loose to hold. | A joint too tight: widen its gap by 0.05 mm in `fit.py`'s call and reprint that part alone. Too loose: narrow it. The numbers that work become the defaults for every figure at this scale. |
| The 1.5x figure's surfaces | **Do:** Look at the head, cap and arms closely, and at the carved emblems. **Look for:** flat facets on round faces, and whether the emblem's lines come out clean and separate. | The library draws curves with 16 flat sides, so the head and cap show some facets even at 1.5x. The carved lines are about 0.9 mm (shirt) and 0.6 mm (cap) wide, near the nozzle's limit, so they may blur. | Facets that look poor: smooth the curves in Blender before the next figure (backlog: Blender for other plates). Emblem lines that blur: carve deeper or wider. |
| The cap | **Do:** Press the cap onto a real figure's head. Hold the figure by the cap and turn it upside down. **Look for:** whether it goes all the way down, whether it holds, and whether the peak and crown came out clean. | It grips if the strip's 4.95 crown grips. The band may bind, since it has no gap round the head. | It grips: the cap is the first real role hat, and other hats follow with the same hole. Its hole differs from the strip's pick: change `seat` in `BrickCap.scad` and reprint. The band binds while the hole fits: the band needs its own fix before more hats. |

### What came out (2026-12-10, Omar, in chat)

- **Joints too loose.** "hands are too lose, arms ars loose after snapping and head too loose": the
  wrist (0.15 mm a side), shoulder (0.2 mm) and neck (0.15 mm) gaps are all too wide. The arms'
  lip did pass, so the shoulder needs less room on the shaft behind the lip, not at the lip.
- **Shirt emblem too small.** "the logo on shirt shoudd be atleast .1.75x bigger": the 1.5x
  figure's 9.9 mm emblem (0.9 mm lines) should be at least about 17 mm. The shirt front is
  19.2 mm tall and about 16 mm wide at the shoulders, so 17 mm only just fits.
- **The cap's engraving looks wrong, and its support was very hard to remove:** "engraging on hat
  werid and support really hard to trake off on hat". The cap printed tilted onto its peak, with
  its stud hole facing down, so support filled the hole. Measured on the printed cap: tilted, it
  has 213 mm² on the bed and 135 mm² of overhang; upside down, 12 mm² on the bed and 386 mm² of
  overhang. Upside down rests on the domed crown and needs about three times the support.
- Not answered yet: which hat-seat hole grips, and which shirt-test size reads clean.

### What Omar chose for the next round (2026-12-10)

- **Hats print upside down, with no engraving.** In his words: "i would rather an emblem / circle
  patch placehodler where we cna put a sticker of an icon". He chose this over the same tilt with
  a pointed roof on the hole, knowing it rests on a small patch of the rounded top.
- **The shirt emblem goes to 1.75x**, about 17 mm across.
- **Joints are settled by a test print first:** small test pieces with 3 gaps each for the neck,
  the shoulder and the wrist. The figure reprints after that.

## Approvals

Every yes or hold Omar gives this plate, one row each, oldest first (D-096). A tick under Your call, or a yes in chat, becomes a row here through the manage-approvals skill's `plate_approve.py`; a send spends the open approval, and a recipe change resets it.

| Date | Decision | By | Covers | Spent by |
|---|---|---|---|---|
| 2026-12-10 | approved | Omar, in chat after his Studio slice ("sklice ok", 1h32m, 31 g): "i want to send the plate in black" | iteration 11 @ 0f73d36aa9 in #000000 | sent 2026-12-10 |

## Timeline

| Date | What happened | Where it is written |
|---|---|---|
| 2026-12-07 | proposed: on Omar's ask to print the roles' hats separate from the figure parts; the hat seat strip, with the shirt test beside it to go out from Bambu Studio | this page |
| 2026-12-08 | changed: both tests on one recipe (iteration 2), on Omar's "can we not test multiple things on same plate": `slice coaster` now takes ready-made color parts | this page |
| 2026-12-08 | changed: bed picture and bed outlines added, on Omar's comment on the hub's plate page that it had no picture; `slice coaster` now lays its pieces out apart instead of leaving them at their own 0,0 | this page |
| 2026-12-08 | changed: a real cap added (iteration 3), on Omar's "add the cap" on the hub's plate page. He had asked why the bed held no hats | this page |
| 2026-12-09 | changed: a 4x figure added (iterations 4 and 5), ten parts with measured joint gaps and the CTO emblem carved into the shirt and the cap, on Omar's "is the lego man composable like actual legos" and his pick "On this plate, at 4x" | this page |
| 2026-12-09 | changed: the figure made 3x (iterations 6 and 7: supports moved from per piece to the whole plate, from the bed only), on Omar's "make smaller, one plate" after the headless slice put the 4x figure at about 18 hours | this page |
| 2026-12-09 | changed: the figure's cap, torso and legs rebuilt (iteration 8), on Omar's "hat seems wrong" in Studio: they had thousands of faces folded through each other. The build had been re-cutting its own old output, which pushed them onto a voxel rebuild whose thinning folded them; now every part is a plain cut, a few thousand faces each | [the write-up](../../issues/brick-figure-folded-faces.md) |
| 2026-12-10 | changed: the figure made 1.5x, 6 cm tall (iteration 9), on Omar's "the lego man is too big .. and the hats" and "can we do 1.5x in size instead of 3/4x", after the 3x plate overflowed Studio's bed; pieces also kept right of x = 20.5 mm, which the X2D's second nozzle cannot reach. Headless about 245 min | [`figure1.5x/README.md`](../../../src/BrickFigures/figure1.5x/README.md) |
| 2026-12-10 | changed: the hat and shirt carve left broken edges that Studio drew as dark patches (the 3x cap had 124); the carve cut changed, admesh mends every part, and the build now runs Studio's own mesh check. Rows balanced and spread over the bed, on Omar's "bad placement" (iteration 10). Headless about 243 min | [the note](../../issues/brick-figure-folded-faces.md) |
| 2026-12-10 | changed: one color (iteration 11, 0f73d36aa9), on Omar's "i want to do icons as engravings not a different color .. expecting single color on plate": the shirt-test emblems are now engraved 1 mm like the figure's, so the plate is one mesh per piece and one filament. Studio slice: 92 min, 31 g | this page |
| 2026-12-10 | sent — by `bambu print send`; spends the approval of 2026-12-10, iteration 11 @ 0f73d36aa9 in #000000 | this page |
