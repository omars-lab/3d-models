---
date: 2026-12-19
status: draft
produced-by: checker (Claude Opus 5.5 subagent), consolidating two independent research passes
sources:
  - docs/research/balloon-letters-check.md
  - docs/research/balloon-letters-a.md
  - docs/research/balloon-letters-b.md
---

# Foil-balloon letters from our own code (consolidated design)

**Status:** the design to act on. Nothing is printed or sliced yet. Meshes were made and checked
on screen only.

This doc merges two independent research passes. A checker re-opened their sources and re-ran
their scripts. The record it was built from:

- [Researcher A's research](../research/balloon-letters-a.md) and [design](balloon-letters-a.md).
- [Researcher B's research](../research/balloon-letters-b.md) and [design](balloon-letters-b.md).
- [The checker's verification log](../research/balloon-letters-check.md): each claim, its source,
  how it was read, and the re-run numbers. Section numbers below written "check §n" point there.

![Y, A, R, A from researcher B's proof of concept](balloon-letters-b-media/yara-poc.jpg)

*Above: Y, A, R, A from `tools/balloon_letter_poc.py` at researcher B's values. A render, not a
print. The seam bead and wrinkles are taste values nobody has judged yet.*

## 1. The answer in short

We make each letter as a 3D field in Python and mesh it with marching cubes.

1. Take the glyph outline from Fredoka Bold, an OFL font. Grow it 2 mm outward. On the A
   (the first test A, then the A in YARA and LANA) only the outer contour grows and the hole keeps
   the font's own size (section 3.3). The R in YARA is not decided yet (section 8, question 2).
2. For each grid point, compute `d`, the distance in from the outline.
3. Set the half-depth from `d` with a capped quarter-ellipse profile (section 3).
4. The body is every point with `|z| ≤ Z(x, y)`. Add the seam bead, the crimps and the
   wrinkles as `min` and `max` terms on the field. Cut a flat foot with one more `max`.
5. Mesh the field with scikit-image marching cubes, run through `uv run --with`. Write an STL.
6. Check the STL itself: one part, the profile bands, the plateau, the foot, the balance.

This route needs no boolean union, so bikar's limit does not apply. Both researchers reached it
on their own. It already runs: researcher B's tool builds a letter in 2 to 5 s.

We copy the look of a foil balloon. We do not copy the bought "3D Printed Mom" files. We use only
the numbers the coordinator measured from them, as a size target. No mesh of theirs is opened,
traced or sampled by our code.

## 2. Agreement map

| Point | Researcher A | Researcher B | Outcome |
|---|---|---|---|
| Height from distance to the outline, flat top | yes | yes | Agreed. Re-runs confirm it fits the bands. |
| Square-root Poisson inflation rejected | yes | yes | Agreed, with a hedge (section 3.2). |
| Distance rule creases on the medial axis | yes | yes | Agreed. Baran and Lehtinen say so (check §1, S3). |
| Profile shape | quarter ellipse, n = 2 | power root, p = 1.5 | Same formula family. Picked p = 2 (section 3.1). |
| Edge half-depth, reach | 2.4, 12 mm | 3.2, 9 mm | Picked 3.0, 12 mm (section 3.1). |
| Fredoka under OFL, shapes welcome | yes | yes | Agreed. Raw text confirmed (check §1, S7 to S12). |
| No Reserved Font Name | not checked | yes | B only. Confirmed. |
| Support threshold 30° from horizontal | yes | yes | Agreed. Cite Bambu's source, not PrintPal (check §1, S13). |
| Mesh is one closed part | planned | edge count only | admesh shows 1 part, but Bambu Studio reads the Y as not manifold (section 5). |
| Depth 29.5 against 35.9 mm | open | open | Open (section 8). |
| Letters that tip | F, P, 4; 7 marginal | F, P; 7 stands | Mesh re-run: F, P, 4 tip; 7 stands with 3.2 mm. A's list holds. |
| Y foot length | 18.8 mm | 22.8 mm | Each from its own glyph and grow. 22.8 mm at our values. |
| A counter | closes at a 3 to 4 mm grow | closes only at "a larger grow" | Closed or under a nozzle line at B's values already (check §2.6). |
| First plate | L, both ways | A standing, A halves, L standing | Merged (section 6). |
| Where the code lives | `tools/` | prototype, then bikar | Omar's call (section 7). |

## 3. The shape

### 3.1 The puff profile

For each point inside the outline, with `t = min(d / a, 1)`:

`Z(d) = z0 + (H − z0) · √(1 − (1 − t)^p)`

This is researcher B's formula. With `p = 2` it is researcher A's quarter ellipse, and it is the
formula our earlier [coaster lettering research](../research/coaster-bubble-lettering.md) already
proposed (its option A). So both researchers' rules are one family, and they meet at `p = 2`.

Why `p = 2`, `z0 = 3.0`, `a = 12`:

- **Both fits pass it.** At these values the formula stays inside every measured band at the
  narrowest and the widest measured stroke (half-width 14 and 23 mm) with 0.40 mm to spare. That
  is B's own test. A's tool, re-run at these values on the offset "L", passes every row too.
- **The plateau join is smooth.** At `p = 2` the slope falls to zero in a straight line and the
  curvature stays finite. At `p = 1.5` the curvature is unbounded where the shoulder meets the
  plateau. That it would show as a line on the print is a guess, not a measurement. Numbers in
  check §2.3.
- **The edge value sits in its band.** A's `z0 = 2.4` is under the 2.6 to 3.8 mm band on the
  formula. `z0 = 3.0` is inside it. The d = 0 row cannot settle this on a mesh (section 5).
- **Reach 12 has the widest margin at `p = 2`.** Reach 9 fails at `p = 2`; reach 10 is
  marginal; 11 to 13 pass, and 12 gives the most room (check §2.3).

What the pick gives up. Fredoka Bold with a 2 mm grow has stems about 25 mm wide: the centre
line of the stems of L, Y, A, R and N sits 12.5 to 12.8 mm in (median, check §2.7). With reach
12, a stem reaches the plateau only in a strip about 1 mm wide down its middle. So our stems are
round across, with almost no flat top, and the two faces meet at a soft crease. Branches of the
medial axis that run into convex corners sit under 12 mm and crease more. B's values (reach 9,
`p = 1.5`) give a flat strip about 7 mm wide, at the cost of the curvature line above. Omar
picked the rounder stems from renders of both, for the A and then YARA and LANA
([D-136](../working-model/decisions-log.md#d-136--the-balloon-a-then-yara-and-lana-use-the-rounder-stem-profile-reach-12-mm-p-2)). Wider strokes (Fredoka's `wdth` axis) would widen the plateau for either.

| Knob | Starting value | Basis |
|---|---|---|
| `z0`, half-depth of the seam band | 3.0 mm | Fitted to the bands. |
| `H`, plateau half-depth | 14.75 mm | The middle of the measured 14 to 15.5 mm plateau. |
| `a`, reach | 12 mm | Fitted (above). |
| `p`, shoulder shape | 2 | Fitted, and a finite curvature at the join. |

These four are **starting values, not defaults**. They were fitted to the same bands the
Validator uses, so passing it shows only that this formula *can* match the target. A print must
confirm them before any becomes a default, and then a calibration bet is registered.

Condition for the plateau: a stroke reaches `H` only where its half-width is at least `a`.
On the nine Fredoka Bold glyphs run (grow 2), the stem centre lines sit at 12.5 to 12.8 mm and
the joins reach 13.7 to 17.9 mm, so each of them reaches `H`. A thinner weight does not
(section 5, FAIL).

### 3.2 The rule not picked: square-root Poisson

The square root of a Poisson solve ([Baran and Lehtinen 2009](https://www.alecjacobson.com/weblog/media/notes-on-inflating-curves-2009-baran.pdf),
also used by [Monster Mash](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-dvoroznak-tog-mm-paper.pdf))
is smooth everywhere and has no medial crease. But its peak grows with stroke width: a long
strip of half-width `w` puffs to `√2·w`. No single scale keeps it inside the bands at both
stroke widths (best −3.26 mm, B's fit, re-run).

The hedge (K1): this rests on the reading that the bought plateau is flat at every stroke width.
That is an inference from pooled medians, not a measurement. A fixed-scale Poisson puts the wide
"L" at 17.35 mm half-depth, 34.7 mm deep, close to the bought 35.9 mm that our profile does not
reach. So Poisson is out as the base rule, not out as an add-on (section 8, question 1).

### 3.3 Glyph outline

**Default:** font Fredoka, weight 700, from Google Fonts under the SIL Open Font License 1.1
([OFL.txt](https://raw.githubusercontent.com/google/fonts/main/ofl/fredoka/OFL.txt)). Its OFL.txt
names no Reserved Font Name. The [OFL FAQ](https://openfontlicense.org/ofl-faq/) item 1.1 calls
"3D-printed/laser-cut shapes" a welcome use, and item 1.1.1 says the maker remains "the author and
copyright holder of that newly derived graphic or object".

- Read the font with fontTools and merge overlapping contours with `removeOverlaps` (needs
  skia-pathops). Fredoka's "R" has overlaps; B's tool refuses it without this step.
- Pin the weight. OpenSCAD's `font="Fredoka"` gives a thinner instance than
  `font="Fredoka:style=Bold"`; A's numbers reproduce only with Bold (check §2.2).
- Starting value: grow 2 mm. It widens strokes and rounds corners. Grown everywhere, it also
  shrinks counters by the same amount and shuts the A's hole (check §2.6). So on the A only the
  outer contour grows ([D-135](../working-model/decisions-log.md#d-135--our-balloon-a-keeps-its-hole-open)); other letters with a hole are not decided yet.
- Our letters are 3 to 10 mm narrower than the bought ones. Fredoka's `wdth` axis (up to 125) can
  widen them. Not tried yet.

### 3.4 The field

Frame: `x` across, `y` up the letter, `z` front to back. `s` is the signed distance in from the
outline.

- Body: `max(−s, |z| − Z)`. This gives the two puff faces and a straight seam band of half-height
  `z0` at the outline.
- Seam bead: a crimped tube round the outline at `z = 0`, joined with `min`. On the A it runs
  round the outer contour only; the hole gets no bead ([D-135](../working-model/decisions-log.md#d-135--our-balloon-a-keeps-its-hole-open)).
- Wrinkles: a ripple added to `Z`, strongest a few mm in, gone on the plateau. A real foil balloon
  crimps most near the rim ([Mylar balloon geometry](https://en.wikipedia.org/wiki/Mylar_balloon_(geometry))),
  but no source gives a wavelength or an amplitude.
- Foot: a flat cut, `max` with `(y_cut − y)`. The tool solves `y_cut` so the foot is 20 mm deep.
- Halves: `max` with `−z` or `z`. Each half is then a height field on its flat seam face, so
  nothing on it faces down.
- Lying flat: one half alone.

Taste values (both researchers say so; nobody has judged them):

| Knob | Starting value |
|---|---|
| Seam bead radius, offset out, crimp | 1.2 mm, 0.3 mm, 3 mm pitch ±25% (B) |
| Wrinkles | 8 mm wavelength, 0.5 mm amplitude, centred 3 mm in (B) |
| Foot depth | 20 mm, the middle of the measured 18 to 25 mm |
| Voxel | 0.3 mm |

Medial creases: where a stroke is narrower than `2a`, or a corner radius is under `a`, the faces
meet in a ridge. With `a = 12` that is a soft crease down most stems and a sharper one along
the corner branches (section 3.1). Fixes, by cost: blur `Z` with a small Gaussian before meshing
(A), a smaller reach with `p < 2` (B), or wider strokes. Judge on the render first.

**Transfer (K10).** Every length here is in mm for a letter 86.6 mm tall. It does not carry to
the 38 mm keychain or the 51 mm magnet as it is. Scale every length by the height ratio. Then
check the bead and the wrinkles against the 0.4 mm nozzle: under about one line width they will
not print.

## 4. Printing

**Default:** a standing print gets support where a face is flatter than 30° from horizontal,
Bambu Studio's default (`support_threshold_angle`, default 30, "Support will be generated for
overhangs whose slope angle is below the threshold", in
[PrintConfig.cpp](https://github.com/bambulab/BambuStudio/blob/master/src/libslic3r/PrintConfig.cpp);
read the same way in our [print-validation audit](../research/print-validation-grounding-audit.md), row 2).
"From horizontal" is our reading of "slope angle", not the tooltip's words.

Area under 30° when standing, at our values (check §2.5): L 0 mm², N 14, Y 20, R 383, 7 454,
A 468. So only letters with a crossbar or a closed bowl need much support. At our profile, a
downward edge needs support for the first 1.55 mm up from the seam. Across the depth that band
runs to 8.8 mm each side of the seam, so 17.6 mm of the 29.5 mm depth, including the flat seam
band (6 mm wide) and the bead. (My arithmetic on the formula; the areas come from B's tool, which
counts faces whose normal is within 30° of straight down, above the foot.)

| Way | Gives | Gives up | What it verifies |
|---|---|---|---|
| Standing, whole, tree supports | One piece. The faces print as walls, so layer lines are fine. The bought set prints this way. | Support marks under the A crossbar and inside counters. | Whether the marks are acceptable. |
| Two halves split at the seam, glued | No supports. The glue line sits in the seam bead. | The plateau prints as a top surface: top-fill lines and layer rings on the shoulders. Glue and pins. | Whether the bead hides the join and how the top surface looks. Variable layer height (Adaptive about 0.8, Smooth radius 5) should soften the rings ([smooth-curved-prints research](../research/smooth-curved-prints-consolidated.md)); that transfers because both are a near-flat top printed in layers. |
| Standing, whole, no supports | No marks, least time. | Droop under any downward edge. | Whether L, N, Y need support at all. |
| Lying flat, one half | No supports, no glue. | Does not stand. Flat back. | Nothing new: it is one half from the split print. |

The trade is face finish against support marks and glue. A picture does not settle that, so we
print it (quality over efficiency, CLAUDE.md).

## 5. Checks

**Validator:** the profile check reads the meshed STL, not the formula. It needs the STL and the
glyph outline. It casts a ray along `z` through the STL on a 0.25 mm grid in `x, y`, and keeps
the front hit as the half-depth. It leaves out the foot (1 mm above the cut). It bins the points
by `d`, the distance in from the grown outline, at 0.5, 1, 2, 3, 4 and 6 mm, each ±0.25 mm. The
median of each bin must sit inside its measured band. The plateau row is scored too: the median
of points 10 mm or more inside must sit in 14.0 to 15.5 mm, and a letter with no such point
fails. The d = 0 row prints as INFO and is not scored. Its bin straddles the vertical seam band,
and half of it falls outside the outline on the bead, so it reads the bin, not the shape (1.73 mm
on the "Y" below; 3.79 mm for the inside half alone). Researcher A said so first.

Two changes from B's tool. B takes medians of mesh vertices, which snap to the 0.3 mm grid planes
on the steep rim (every run reads 6.25 mm at d = 0.5). And B logs the plateau but does not score
it (check §2.4).

PASS: Fredoka Bold "Y", grow 2, at the picked values (z0 3.0, H 14.75, a 12, p 2), read by rays
through the STL (check §2.8): 6.33, 7.66, 9.46, 10.76, 11.75 and 13.17 mm at d = 0.5 to 6, each
inside its band. The plateau reads 14.73 mm over 9,918 points.

FAIL: Fredoka "L" at weight 400, no grow, same values. Its largest half-width is 6.2 mm, under
the 12 mm reach. By rays all six scored bands pass (6.33 to 13.13 mm), and B's tool exits 0. But
no point is 10 mm or more inside, so the plateau row has nothing to read and fails. This is the
hard case: a thin stroke that never reaches the plateau and still matches every band near the
edge.

**Validator:** the stand check. admesh reports 1 part. `BambuStudio --info` on the written STL
reports `manifold = yes` and 1 part. The foot is 18 to 25 mm deep, front to back. The solid
centre of mass, seen from the front, sits over the foot with at least 5 mm to spare at each end.
The 5 mm is a starting value (A's rule), not a default: a print with 8% infill and 3 walls has a
different centre of mass than the solid.

PASS: Fredoka Bold "L", grow 2, picked values: Bambu Studio reads `manifold = yes`, 1 part; foot
61.8 × 21.0 mm; centre of mass 19.7 mm inside the nearer end of the foot.

FAIL: Fredoka Bold "7", grow 2: foot 24.0 × 21.0 mm, centre of mass only 3.2 mm inside the foot
end. B's rule ("over the foot") passes it; this rule flags it. "F" (−2.7 mm), "P" (−4.6 mm) and
"4" (−3.8 mm) fall outside the foot altogether. These are the four the bought set adjusts.

FAIL: Fredoka Bold "Y", grow 2, picked values. It balances (foot 22.8 × 21.0 mm, 11.0 mm to
spare), and B's own check passes it ("every edge used twice"). But Bambu Studio reads the STL as
`manifold = no`, with 4 non-manifold edges, before and after an admesh pass. B's check counts
edges by vertex index; the slicer joins vertices by position, where the zero-area triangles that
marching cubes leaves (914 on this mesh) meet. So the mesher must join vertices by position and
drop zero-area triangles before it writes the STL, and the check must read the written file.

## 6. First test plate

One small plate answers two questions. Omar judges looks in the hand.

| Piece | Question it answers |
|---|---|
| "A" standing, whole, tree supports at 30° | Orientation, side one: how bad are the marks under the crossbar and in the counter? |
| "A" as two halves, seam face down, two pin holes each | Orientation, side two: does the bead hide the glue line; how do the top surfaces look? One half is also the lie-flat look. |
| "Y" standing, whole, no supports (after the mesher fix in section 5) | Balance: Y has the shortest foot of the name letters (22.8 mm, against the bought 50 to 73 mm). Also: does a letter with 20 mm² under 30° print with no support? |

Why "A" and not "L": the L has 0 mm² under 30°, so it cannot show the cost of supports. The A
has 468 mm², and "YARA" and "LANA" both need it. The A is also the hard case for the counter.

Before the plate goes on its review page:

1. **The A counter needs a call.** At grow 2 the bead closes the counter, or leaves a gap under a
   nozzle line (check §2.6). Render two options (an open counter, by growing only the outer
   contour and keeping the bead out of the counter; a sealed counter, a dimple each side) and put
   them on a feedback page. This is Omar's look call. On the same page, show the "A" at our
   profile (reach 12, `p = 2`, round stems) beside B's (reach 9, `p = 1.5`, a flat strip), so one
   page settles both looks (section 3.1).
   The page: [the A's hole and stem shape](../working-model/feedback-requests/2026-12-28-balloon-a-look.md),
   drawn with `tools/balloon_letter_poc.py --counter open|sealed`.
   **Decided 2026-12-28,** for the first test A, then YARA and LANA: the A's hole stays open ([D-135](../working-model/decisions-log.md#d-135--our-balloon-a-keeps-its-hole-open))
   and the stems use the rounder profile, reach 12, `p = 2` ([D-136](../working-model/decisions-log.md#d-136--the-balloon-a-then-yara-and-lana-use-the-rounder-stem-profile-reach-12-mm-p-2)).
2. Each piece carries a carved id on its foot or seam face, so the questions name pieces by id.
3. Slice in Bambu Studio for the X2D, 0.4 mm nozzle. Record time and grams for each piece.
4. Put the plate on a review page for approval (`prioritize-prints`), then `send-plate`.

The plate: [balloon-own-1](plates/balloon-own-1.md), built by `make balloon-own-1`. It also asks
the R's hole as a look call, drawn both ways.

After the print: the way Omar picks makes "YARA" and "LANA". F, P and 4 need a foot design before
any of them is printed (section 8, question 5).

## 7. Where the code lives

Today there are three scripts and two copies of the band table:
`tools/balloon_profile.py` (A, profile only, reads an OpenSCAD SVG),
`tools/balloon_profile_fit.py` (B, formula fit), and `tools/balloon_letter_poc.py` (B, mesher).
Three files with one table is the drift the repo's "one change, one home" rule warns about.

Next step, not a choice: make `tools/balloon_letter_poc.py` the one instrument. Give it the
picked values (grow 2 and the section 3.1 profile, D-136), the open hole for the A (D-135; today
`--counter` defaults to `grow`, which shuts the hole and still reports success), the ray reader, the scored plateau, the counter check, the 5 mm balance margin,
`--split` and `--flat` outputs, and an admesh call. Fold the formula fit into it. Then retire
the other two scripts in the same change.

The long-term home is Omar's call:

| Option | Pros | Cons | Implications |
|---|---|---|---|
| **Keep it a Python tool in this repo** | Already works. Seconds a letter. Marching cubes gives a smooth rim. Easy to change. | A second geometry path beside bikar, which is the producer of record. The Lab cannot drive it. | Letters stay outside the DSL. Fine if letters stay a side product. |
| **Move it into bikar's height-field kernel after the first print** (B's proposal) | One code path. Lab knobs later. The kernel is already a height field with no union, and a half balloon is that shape. | New kernel work: a two-sided field, the foot cut, a font bake. Its grid draws the steep rim as steps. Fredoka must pass bikar's bake checks, and its "R" has overlaps. | The Python tool becomes a throwaway prototype. Its checks must move with it. |

Recommendation: keep the Python tool until a print says the look is right; then decide. The repo
rule "robust over cheap" leans toward bikar if letters become a product line.

## 8. Open questions

1. **Depth.** Our letters are 29.5 mm deep; the bought ones are 35.9 mm. The median table cannot
   explain the extra 6.4 mm. A fixed-scale Poisson gives 34.7 mm on a wide stroke, so the bought
   letters may be deeper where they are wider. One measurement settles it: on the bought set, the
   largest half-depth of each stroke against that stroke's half-width, and where the 35.9 mm
   point sits. If depth grows with width, blend in a capped Poisson term. Ask the coordinator.
2. **Counters.** The A is decided, 2026-12-28: open ([D-135](../working-model/decisions-log.md#d-135--our-balloon-a-keeps-its-hole-open)).
   Still open: the other letters with a hole. YARA needs the R's settled before it is built. A look
   call for Omar.
3. **How "0 mm" was measured.** The profile is vertical at the outline, so the d = 0 reading
   depends on the bin. `z0` stays a fitted guess until we know the bin the coordinator used.
4. **Seam and wrinkle look.** No number exists for the bought set's seam or wrinkles. A real foil
   seam is flatter and wider than B's round bead. Omar judges on the first print.
5. **F, P, 4 and 7.** They tip or nearly tip. Options: move or widen the foot under the stem,
   lean the letter back, or add a clear stand. Not designed yet. Not needed for YARA and LANA.
6. **Glue and pins for the halves.** Which glue, and do pin holes in the seam face show through
   the bead?
7. **Selling.** The OFL FAQ welcomes 3D-printed shapes and says the maker owns the object. It
   does not speak directly about selling one; that selling is fine is our inference. A second
   question: we fitted our profile to numbers measured from a bought set under a personal-use
   licence. Our outlines, bead and wrinkles are our own, and no mesh of theirs is used. Whether
   that is fine for a product is a legal question. Both are Omar's, with a lawyer. None of the
   RAID rows read (A2 to A9, R1) covers either yet. We build as if both resolve in our favour.
