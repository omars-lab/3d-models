---
status: draft
---

# Foil balloon letters from our own code (researcher B)

**Status:** proposal, 2026-12-19. One of two independent research passes; a checker will merge
them. Nothing printed. **Grounded in:** [balloon-letters-b research](../research/balloon-letters-b.md).

![Y, A, R, A built by the proof of concept](balloon-letters-b-media/yara-poc.jpg)

*Above: Y, A, R, A from `tools/balloon_letter_poc.py`, Fredoka Bold, 86 mm tall. A render, not a
print. The seam bead and wrinkles use taste values nobody has judged yet.*

## 1. What we want

A letter or number that looks like an inflated foil balloon:

- puffy on both sides, steep at the edge and flat in the middle;
- a crimped seam ridge round the middle of the edge;
- soft wrinkle bands near the edge;
- either standing on a flat foot, or lying flat.

The size target is the bought set we measured: 86.6 mm tall, strokes 28 to 47 mm wide, a puff
profile given as bands ([research §1](../research/balloon-letters-b.md#1-measured-target-handed-over-not-measured-by-this-pass)).
The shape must be our own. We use only the summary numbers of the bought set, never its meshes.

## 2. Recommendation

Build a small Python tool that treats the letter as a **field**, not as a mesh:

1. Take the glyph outline from an OFL font (Fredoka Bold to start).
2. For every grid point, compute `d`, the signed distance in from the outline.
3. Set the puff half-depth from `d` with a **capped profile**:
   `Z(d) = z0 + (H − z0)·√(1 − (1 − min(d/a, 1))^p)`.
4. Add the wrinkles and the seam bead as small terms in the same field.
5. Cut the foot flat by clipping the outline with a line.
6. Mesh the field with marching cubes (scikit-image, run through `uv run --with`, no install).
7. Write an STL and check it: closed, the profile bands, the foot, the balance, the overhang.

A working proof of concept is in this PR: `tools/balloon_letter_poc.py`. It builds L, Y, A, R and
N in 2 to 5 s each. Each mesh is closed and each passes every profile band. It is 29.5 mm deep,
not the bought 35.9 mm (§6)
([research §6.2](../research/balloon-letters-b.md#62-a-whole-letter--toolsballoon_letter_pocpy)).

Why this route:

- **It fits the table.** A capped profile stays inside every band of the measured table for the
  narrowest and the widest stroke at once: 0.5 mm to spare at its best fit, 0.25 mm with the values
  we ship. The textbook inflation (Baran's square-root Poisson, also used by Monster Mash) does not
  fit if the same bands hold at every stroke width: its depth grows with stroke width. It misses a
  band by 2.89 mm at its best scale; it fits the narrowest stroke alone, on a band edge, but misses
  the widest stroke alone by 1.16 mm ([research §6.1](../research/balloon-letters-b.md#61-which-profile-formula-fits-the-measured-bands--toolsballoon_profile_fitpy)).
  That the bands hold at every width is our inference from pooled medians, not a measurement (K1).
- **It does not fit the total depth.** No profile that depends only on `d` and stays in the
  14 to 15.5 mm plateau band can reach the bought 35.9 mm depth: that needs a half-depth near
  18 mm. This is the same kind of miss as Poisson's, on a number the table does not explain (§6).
- **It needs no boolean union.** Joining the body, the bead and the foot is `min` and `max` on
  numbers. bikar has no union, and this route does not need one.
- **It is closed by construction.** Marching cubes (Lewiner) on one field gives one closed
  surface. All six test meshes had zero open edges.
- **It is cheap to change.** Every look is a number (puff, reach, bead, wrinkle). A new letter is a
  new character, not new work.

### 2.1 The shape is a two-sided height field

Every part of this letter has the form `|z| ≤ Z(x, y)`: the body, the seam band, the round bead
(outside the outline, `Z = √(r² − (s+e)²)`), and the wrinkles. The foot cut is a line cut of the
outline in `x, y`. So the whole letter is one height field, mirrored front to back.

This matters for two reasons:

- **Split halves need no supports.** Cut at `z = 0`, each half is a height field on a flat base.
  Nothing on it faces down.
- **bikar can own it later.** bikar's coaster kernel already builds "a per-cell top surface, a
  vertical wall down every boundary loop, and a per-cell flat base" with no union (bikar
  `docs/design/coaster-height-field.md` at `origin/main` 01ba05c3). A half balloon is that shape
  with a new height formula. A whole balloon needs a mirrored top in place of the flat base.

## 3. Options compared

| Option | How | Pros | Cons | Implications |
|---|---|---|---|---|
| **A. Python field tool (recommended now)** | Distance field → capped profile → marching cubes. | Fits the bands. No union. Closed meshes. Seconds per letter. Already works on 5 letters. | A second geometry path beside bikar. Grid edges: a 0.3 mm voxel limits the finest bead and wrinkle. Distance fields crease along the medial axis where a stroke is narrower than `2a` (§6). | Fast to the first print. If the look is right, decide where it lives (§8, question 1). |
| **B. Square-root Poisson (Baran; Monster Mash)** | Solve `∇²h = −4`, `z = √h`. | Smooth everywhere, no medial crease. Well-known method. | Depth grows with stroke width (`√2·w` on a strip): misses the measured bands by 3.26 mm at best. Needs a sparse solver (no scipy here). | Only useful as a smoothing step under a remap (`Z = f(√h)`), not alone. Extra work for a gain we have not seen yet. |
| **C. bikar height-field kernel** | Add a `balloon` piece to bikar's coaster-style assembler. | Producer of record. One code path. Lab knobs later. | New kernel work (two-sided field, foot clip, font bake). A 0.4 mm grid draws the steep rim as steps. A bubble face must pass bake check B1, and Fredoka's `R` has overlapping contours. | The right long-term home once a print says the look is right. Not the first step. |
| **D. Blender cloth with pressure** | Inflate a flat letter mesh with cloth pressure. | Real wrinkles and a real seam could come out of the physics. | Not repeatable across letters without tuning. Forum reports say some letters inflate and some do not (snippets). Depth would grow with width, like B. Hard to check against the bands. | A look reference at most. Not a production path. |
| **E. OpenSCAD** | Stacked `offset()` slabs, `minkowski` with a sphere, or `roof()`. | Familiar tool; boolean union exists. | `roof()` is not in the installed 2021.01 (tested). Stacked offsets terrace the faces. Inset offsets of glyph shapes break (earlier coaster research). Minkowski with a sphere gives a round tube, not a capped pillow. | Out. |
| **F. Buy a generator** (Puffy Text Maker, Meshy) | Use a ready tool. | No code. | Not our own design. Licence and host unknown (pages not read, 403 or snippet). Not parametric in our stack. | Out for a product. |

## 4. Parameters

These are start values. Most are fitted to the measured bands or are taste values. None is a
default yet: a print must confirm them first, then a calibration bet is registered in bikar
(proposed name `CAL-BAL-01` for the profile; not registered).

| Name | Start value | Where it comes from |
|---|---|---|
| `z0`, seam-band half-height at the outline | 3.2 mm | Fitted to the bands (`tools/balloon_profile_fit.py`). |
| `H`, plateau half-depth | 14.75 mm | Fitted; measured plateau 14 to 15.5 mm. |
| `a`, reach of the puff (where the plateau starts) | 9.0 mm | Best fit is 10.8 mm (0.50 mm margin, with p 1.5); 8 mm with p 1.2 also keeps 0.50 mm; the shipped 9 mm with p 1.5 keeps 0.25 mm. Smaller `a` means fewer medial creases (§6). |
| `p`, roundness of the shoulder | 1.5 | Fitted. `p` = 1 is a slope break; `p` = 2 is a quarter ellipse. |
| Foot depth (front to back) | 20 mm | Middle of the measured 18 to 25 mm. The tool solves the cut: `Z(c) = 10` gives `c` = 2.2 mm in from the outline. |
| Letter height | 86.6 mm | Measured target. |
| Glyph grow | 2 mm | Taste. Widens strokes and rounds corners; shrinks counters by the same. |
| Seam bead radius, offset, crimp | 1.2 mm, 0.3 mm out, 3 mm pitch ±25% | Taste. Not measured on the bought set. |
| Wrinkles | 8 mm wavelength, 0.5 mm, centred 3 mm in | Taste. Real foil crimps most near the rim (research §2.4). |
| Voxel | 0.3 mm | Below the 0.4 mm nozzle line. Not tested finer. |

**Default:** font Fredoka at weight 700, from Google Fonts under the SIL OFL 1.1
([OFL.txt](https://github.com/google/fonts/blob/main/ofl/fredoka/OFL.txt)). Its OFL.txt names no
Reserved Font Name. The OFL FAQ lists 3D-printed shapes as a welcome use
([FAQ 1.1](https://openfontlicense.org/ofl-faq/)).

**Default:** a standing print reads a support threshold of 30° from horizontal, Bambu Studio's
default ([PrintPal supports guide](https://printpal.io/wiki/supports-guide); Bambu's own wiki
refused our fetch). The overhang numbers in §5 use this reading.

## 5. Printing: four ways, try two in print

Overhang areas below are from the proof of concept, standing, with the faces flatter than 30°
from horizontal counted ([research §6.2](../research/balloon-letters-b.md#62-a-whole-letter--toolsballoon_letter_pocpy)).
L 0 mm², N 14, Y 21, R 397, A 486. So A and R need support under the counter tops and the
crossbar; L, N and Y barely do.

| Way | What it gives | What it gives up | What it verifies | Implications |
|---|---|---|---|---|
| **1. Standing, one piece, tree supports** (the maker's way) | Faces print as near-vertical walls, so the puff is smooth and the layer lines run across the letter. Stands on its own foot. | Support marks inside A and R counters and under crossbars; silk shows marks. About 10 h and 165 g for 4 letters (maker's figure). | That the foot holds the letter up, and how bad the counter marks are. | The default if the marks are acceptable. |
| **2. Two halves split at the seam, glued** | No supports at all: each half is a height field on a flat base (§2.1). The join sits on the seam bead, where a real balloon has its seam. | The flat middle prints as near-flat top layers, so the plateau shows terraces where the slope is shallow. Needs pins to line up, and glue. Two parts per letter. | Whether the bead hides the glue line, and whether the terraces show on silk. | Needs pin holes in the field (a `max` term) and the `pins` work we have. Variable layer height may reduce terraces (not tested here). |
| **3. Lying flat, one face puffed, flat back** | No supports, one part, the variant the bought set also has. | Does not stand. Back is flat, so it is half a balloon. Terraces on the top, as in way 2. | Only the front look. | Same tool with a `--flat` cut at `z = 0`. Cheap to add later. |
| **4. Standing, no supports** | No marks, least time. | A and R counter tops and crossbar undersides may droop. | How much droop A shows with no support. | A cheap test piece; L, N, Y may not need supports at all. |

Recommendation: a first plate that tries **way 1 and way 2 on the letter A** (the hardest letter
here), with **L standing (way 4)** as the easy control. Omar judges the look in the hand. This
follows the repo rule to try a join in print rather than decide from a picture.

## 6. Known weak spots

- **Medial creases.** The height depends only on `d`. Where a stroke's half-width is less than
  `a`, the two sides of the stroke meet on the medial axis with a ridge. Convex corners with a
  radius below `a` show a ridge running from the corner inward. The "plain A" render shows faint
  ridges at the foot corners. This is Baran's objection to distance fields (research §2.1).
  Condition on the font: stroke half-width ≥ `a`, and corner radius ≥ `a`, or accept the ridges.
  Fixes, if needed: a smaller `a`, a larger grow (rounds corners), or blurring `d` before the
  profile.
- **Depth.** Our letters are 29.5 mm deep; the bought ones are 35.9 mm. The median table cannot
  explain the extra 6.4 mm (research §1). We match the table, not the total depth, and no check
  here tests depth. A slow rise past `a` (a new term) could close it once we know where the
  extra depth sits.
- **Width.** Our letters are 3 to 10 mm narrower than the bought ones at the same height. Fredoka's
  width axis (`wdth` up to 125) or a larger grow can close it. Not tried.
- **Counters.** A larger grow closes the counters of A and R. The tool does not yet check counter
  width.
- **Balance is a solid-body estimate.** The tool checks the centre of mass of a solid letter.
  A print with 8% infill has a different centre of mass. Y stands on a 22.8 mm foot, far shorter
  than the bought 50 to 73 mm patches. P and F fall over as drawn (§8); their legs need moving,
  as the maker does.

## 7. First prototype plan

1. Promote `tools/balloon_letter_poc.py` from proof of concept: add a counter-width check, a
   `--flat` and a `--split` output (two halves with pin holes), and a run log file.
2. Build the plate in §5: A standing with tree supports, A in two halves, L standing with no
   supports. Slice with Bambu Studio and read the time and grams for each.
3. Put the three on a plate page with renders, and get Omar's approval before sending
   (`prioritize-prints`, `send-plate`).
4. After the print, Omar judges: puff, bead, wrinkles, marks, terraces, does it stand.
5. Then YARA and LANA in the way he picks.

## 8. Checks

**Validator:** the profile check, in two parts.

1. The formula: `tools/balloon_profile_fit.py` holds the profile to every measured band at the
   narrowest **and** the widest measured stroke (half-width 14 and 23 mm) at once. A fit on one
   width, or an average over both, does not count.
2. The built mesh: `tools/balloon_letter_poc.py` takes the letter's front surface points, bins them
   by distance `d` in from the outline (bins at 0, 0.5, 1, 2, 3, 4 and 6 mm, ±0.25 mm), leaves
   out the foot, and takes the median half-depth of each bin. Every bin must sit inside its band.
   These bins pool all strokes of the letter; part 1 is what holds each stroke width.

This check does not test the total depth (§6).

- PASS: part 1, the shipped smooth cap (z0 3.2, H 14.75, a 9, p 1.5) gives a worst margin of
  +0.25 mm (all bands, both widths; the script prints `smooth_cap_poc_start ... 0.25`). Part 2,
  the drawn L gives medians 3.25, 6.25, 7.75, 9.58, 11.05, 11.95, 13.56 mm against bands 2.6–3.8,
  5.4–6.8, 6.7–8.1, 8.4–10.1, 9.8–11.6, 11–12.8, 12.6–14.2: all inside.
- FAIL: part 1, the square-root Poisson profile at its best scale (`k` = 0.575, set by the widest
  stroke): on the narrowest stroke it gives 9.3 mm at `d` = 6, under the 12.6 mm band edge. The
  script prints `worst_margin_mm=-3.26`. With a seam offset, held to the widest stroke alone, it
  still prints `-1.16`.

**Validator:** the stand check. The mesh must be closed (every edge used by exactly two faces).
The foot must be 18 to 25 mm deep. The solid centre of mass must sit over the foot, across the
letter's width.

The check tests foot depth, not foot length.

- PASS: Fredoka Y, grow 2: zero open edges, foot 21.0 mm deep, centre of mass at x = 38.4 mm over
  a foot from 26.7 to 49.5 mm (11.1 mm margin). Its foot is only 22.8 mm long.
- FAIL: Fredoka P, grow 2, as drawn: centre of mass at x = 29.1 mm, foot from 1.6 to 24.3 mm,
  so it hangs 4.8 mm past the foot. The tool logs `over_foot=no` and exits 1. F fails the same way
  (2.6 mm). These are letters the maker moves for balance; 7 passes with only 3.4 mm.

## 9. Read against itself (K7)

- The PASS example in §8 uses the same profile as §4 (z0 3.2, H 14.75, a 9, p 1.5), and scores
  that set (+0.25 mm), not the best fit (+0.50 mm): yes.
- The foot example: `Z(2.2)` with those values is 10.0 mm, so the body is 20 mm deep at the cut,
  inside 18 to 25. The tool reads 21.1 mm because the wrinkle ripple (±0.5 mm, strongest 3 mm in)
  adds to both faces there. So the wrinkle amplitude moves the foot depth too.
- §2 says "no union". The seam bead and the foot are `min` and `max` on the field: no union.
- §2.1 says the whole letter is a height field; the wrinkle term changes `Z` only, and the bead
  term is single-valued in `z` outside the outline: yes. A pin hole drilled along `z` is also a
  height-field change; a hole drilled sideways would not be.

## 10. Open questions

1. **Where does the tool live?** A Python tool beside bikar is a second geometry path. The repo
   rule is one code path (D-041, D-052). Proposal: keep it as a prototype instrument until a print
   says the look is right, then build it into bikar (option C) and delete the Python one. This is
   Omar's call.
2. **Selling.** The OFL FAQ welcomes 3D-printed shapes and says the artwork is not under the OFL.
   It does not speak directly about selling a printed object. Selling rights are Omar's, with a
   lawyer (RAID A2 to A9). Assumed here: personal prints are fine.
3. **Matching the bought profile.** We match the summary numbers of the bought set (heights by
   distance from the edge). Whether a close match of a competitor's measured profile is fine for
   a product is the same legal question as 2. Our outlines, bead and wrinkles are our own.
4. **The extra 6.4 mm of depth** in the bought letters: a slow rise at the widest joins, wrinkle
   peaks, or something else? A measurement of the bought set's depth against `d` beyond 6 mm, at
   the joins, would settle it.
5. **Feet for P, F (and likely 4).** They fall over as drawn. Move the leg, widen the foot, or add
   a flat stand? Not designed yet.
6. **Seam and wrinkle look.** No numbers exist for the bought set's seam or wrinkles. The render
   shows a beaded seam; a real foil seam is flatter and wider. Omar judges this on the first print.
