---
date: 2026-12-19
produced-by: checker (Claude Opus 5.5 subagent), after two independent research passes on our own foil-balloon letters; re-opened the load-bearing sources raw and re-ran all three scripts; nothing printed or sliced
feeds:
  - docs/design/balloon-letters.md
---

# Foil-balloon letters: the checker's verification log (2026-12-19)

This file is the record behind [balloon-letters.md](../design/balloon-letters.md). It checks the
two research passes claim by claim:

- Researcher A: [research](balloon-letters-a.md), [design](../design/balloon-letters-a.md), `tools/balloon_profile.py`.
- Researcher B: [research](balloon-letters-b.md), [design](../design/balloon-letters-b.md), `tools/balloon_profile_fit.py`, `tools/balloon_letter_poc.py`.

## How I checked

- **Raw** means I downloaded the file with `curl` to a scratch folder and read its text myself
  (`pdftotext` for a PDF, tags stripped for HTML). No small-model summary sits between me and the
  words. Researcher B's "fetched (summary)" pages were all re-read this way where the site allowed it.
- **Re-run** means I ran the researcher's script myself on 2026-12-19 and compared its output.
- Fredoka was downloaded to the scratch folder, not to git. Its sha256 begins `2ba02e68`, which
  matches researcher B's note.
- OpenSCAD 2021.01 (the app in /Applications) exported the glyph outlines for A's tool.

## 1. Sources

| # | Claim | Who | Source, how read | What the source says | Verdict |
|---|---|---|---|---|---|
| S1 | Baran and Lehtinen: solve ∇²h = −4, h = 0 on the outline, z = √h | both | [PDF](https://www.alecjacobson.com/weblog/media/notes-on-inflating-curves-2009-baran.pdf), raw, pdftotext | "solving the Poisson equation ∇²h(x, y) = −4, subject to h(∂Ω) = 0 and setting z = √h produces very nice results ... We are curious as to why the results look good." | Confirmed. Both carry the "curious" hedge. |
| S2 | A strip of half-width w inflates to a half-depth of √2·w | both | same PDF | The text says the strip inflates to "a cylinder whose cross-section is an ellipse with major radius √2 and minor radius 1". pdftotext dropped the root sign ("major radius 2"). I confirmed √2 by derivation: on −w ≤ y ≤ w, h = 2(w² − y²), so √h peaks at √2·w. | Confirmed. |
| S3 | A distance field creases on the medial axis | both | same PDF | "Taking z to be a distance field from ∂Ω would not work because it would not be smooth at the medial axis (and at the boundary because the gradient of z would be finite)." | Confirmed. |
| S4 | Monster Mash uses the same square root of a Poisson solve | both | [PDF](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-dvoroznak-tog-mm-paper.pdf), raw, pdftotext | "we solve a Poisson equation, ∆h̃(x) = c ... Since the resulting surface h̃(x) tends to have a parabolic profile, Sýkora et al. convert it to a more pleasing semi-elliptical height field function h′ by taking the square root". | Confirmed. |
| S5 | Teddy lifts the spine by distance from the outline, then makes quarter ovals | B (A as snippet) | [PDF](https://www-ui.is.s.u-tokyo.ac.jp/~takeo/papers/siggraph99.pdf), raw | "elevate the vertices of the spine by an amount proportional to their distance from the polygon"; edges are "converted to a quarter oval". | Confirmed. Not load-bearing. |
| S6 | A round mylar balloon: τ = 2B·r, B ≈ 0.599; crimping "increases near the rim" | both | [Wikipedia](https://en.wikipedia.org/wiki/Mylar_balloon_(geometry)), raw HTML | "τ = 2 B r ... A ≈ 1.3110287771 and B ≈ 0.5990701173"; "physical crimping of the surface, which increases near the rim". The page carries a "This article has multiple issues" banner. | Confirmed, with A's flag on the banner. It is a round balloon of film; it transfers to a letter only as a hint (B's K10 note is right). |
| S7 | Fredoka is OFL 1.1, variable `wdth` 75–125, `wght` 300–700, designer Milena Brandão, Hafontia | both | [METADATA.pb](https://raw.githubusercontent.com/google/fonts/main/ofl/fredoka/METADATA.pb) and [OFL.txt](https://raw.githubusercontent.com/google/fonts/main/ofl/fredoka/OFL.txt), raw | As claimed. The copyright line is "Copyright 2016 The Fredoka Project Authors (https://github.com/hafontia/Fredoka-One)"; both docs drop the URL. | Confirmed. |
| S8 | Fredoka's OFL.txt names no Reserved Font Name | B | OFL.txt, raw | The first line has no "with Reserved Font Name" clause. The phrase appears only in the licence's own definitions. | Confirmed. A did not check this. |
| S9 | OFL FAQ 1.1: making "3D-printed/laser-cut shapes" from the outlines is welcome | both | [OFL FAQ](https://openfontlicense.org/ofl-faq/), raw HTML | "Can I use the fonts ... even to manufacture objects based on their outlines? Yes. You are very welcome to do so ... 3D-printed/laser-cut shapes, sculptures, rubber stamps, cookie cutters and lead type." | Confirmed. |
| S10 | FAQ 1.1.1: the maker stays author of the object | A | same, raw | "You remain the author and copyright holder of that newly derived graphic or object." | Confirmed. Only A quoted it. |
| S11 | FAQ 1.13: the artwork is not under the OFL | both | same, raw | "creating any kind of graphic using a font under the OFL does not make the resulting artwork subject to the OFL." | Confirmed. |
| S12 | FAQ 1.6: the aim is to stop sale of the fonts alone | both | same, raw | "Why won't the OFL let me sell the fonts alone? The intent is to keep people from making money by simply redistributing the fonts." | Confirmed. Both say, correctly, that the FAQ does not speak directly about selling a printed object. That selling is fine is an inference. |
| S13 | Bambu Studio support threshold: default 30°, measured from horizontal | both | A: this repo's [print-validation audit](print-validation-grounding-audit.md), row 2. B: PrintPal page. Re-read: BambuStudio `src/libslic3r/PrintConfig.cpp` on GitHub master, raw | `support_threshold_angle`: `set_default_value(new ConfigOptionInt(30))`; tooltip "Support will be generated for overhangs whose slope angle is below the threshold." | Default 30 confirmed. "From horizontal" is a reading of "slope angle ... below", not the tooltip's words; the audit reads it the same way. B's PrintPal page returned HTTP 404 to a raw fetch, so it should not be the citation. |
| S14 | Variable layer height (Adaptive about 0.8, Smooth radius 5) is the setting for near-flat tops | A | this repo's [smooth-curved-prints consolidated research](smooth-curved-prints-consolidated.md) | It says so for the hats' crowns, from the Bambu wiki and a forum thread. | Confirmed as a repo source. It transfers to the balloon plateau because both are a near-flat top printed in layers. |
| S15 | Our earlier coaster research already proposed `h·√(1−(1−min(d,s)/s)²)` | both | this repo's [coaster-bubble-lettering](coaster-bubble-lettering.md), option A | The formula is there as written. | Confirmed. It is the quarter ellipse, the p = 2 case of both researchers' formulas. |
| S16 | bikar's coaster kernel is a height field with no boolean union | both | bikar `docs/design/coaster-height-field.md` at origin/main, read with git | "a per-cell top surface, a vertical wall down every boundary loop"; "no boolean union (the kernel has none; the height field _is_ the union)". | Confirmed. |
| S17 | scikit-image's Lewiner marching cubes "guarantees topologically correct results" | B | not re-read | B read it as a summary. | Not relied on. I measured the meshes instead (section 3). |
| S18 | Blender cloth letters inflate unevenly; OpenSCAD `roof()` is not in 2021.01 | A, B | forum snippets; B's own test | Snippets only. | Not load-bearing: both drop these routes. Left as the researchers wrote them. |

## 2. The profile: re-runs

### 2.1 Researcher B's fit (`tools/balloon_profile_fit.py`)

Re-run output matches B's research doc line for line: square-root Poisson −3.26 mm at best,
−2.89 with a seam offset; quarter ellipse +0.46; sqrt cap +0.60; smooth cap +0.50; the shipped
smooth cap (z0 3.2, H 14.75, a 9, p 1.5) +0.25.

### 2.2 Researcher A's profile tool (`tools/balloon_profile.py`)

A's numbers reproduce only with `font="Fredoka:style=Bold"`. With plain `font="Fredoka"` the
"A" at size 80 is thinner and its centre row fails (12.36 mm against 14.0 to 15.5). With Bold:

| Glyph | Max half-width | Distance rule, all scored rows | Centre |
|---|---|---|---|
| L, size 80 | 12.25 mm | PASS | 14.36 |
| L, size 70, `offset(r=4)` | 16.25 mm | PASS | 14.75 |
| A, size 80 | 15.50 mm | PASS | 14.66 |
| Y, size 80 | 13.76 mm | PASS | 14.52 |

So A's distance-rule claims hold. Two of A's Poisson numbers do not hold as written:

- **The fitted k values.** A lists k = 0.738, 0.570, 0.635, 0.723 for L, Lo, A, Y. At the tool's
  defaults (z_edge 2.4) I get 0.789, 0.610, 0.680, 0.773. A's list comes from the earlier
  z_edge 3.2 run: (14.75 − 3.2)/(14.75 − 2.4) = 0.935, the ratio between the two lists.
- **The FAIL example.** A's design doc says the offset L under `--poisson-k 0.738` fails every
  scored row, centre 18.15. That reproduces only with `--z-edge 3.2 --reach 10`. At the tool's
  defaults only the centre fails, at 17.35 mm. It is still a FAIL, so A's point stands (a fixed
  Poisson scale overshoots on a wide stroke), but the numbers in A's doc belong to the other run.

### 2.3 The two formulas are one family

- A: `H = z_edge + (z_top − z_edge)·(1 − (1 − t)ⁿ)^(1/n)`, t = min(d/reach, 1).
- B: `Z = z0 + (H − z0)·√(1 − (1 − t)^p)`.

At n = p = 2 both are the same quarter ellipse, and both equal the earlier coaster formula (S15).
Both are vertical at the outline. They differ at the plateau join: for p = 2 the slope falls to
zero linearly and the curvature stays finite; for p = 1.5 the slope falls as √(1 − t), so the
curvature is unbounded where the shoulder meets the plateau. My numbers for dZ/dt at t = 0.98,
0.99, 0.999 (z0 3.2, H 14.75): p 1.5 gives 1.23, 0.87, 0.27; p 2 gives 0.23, 0.12, 0.01. B's
"no slope break" is true; the curvature line is not mentioned by B.

Scoring each researcher's values against both tests (formula, both stroke half-widths 14 and 23 mm):

| Values | All rows incl. d = 0 | d = 0 left out |
|---|---|---|
| A: z_edge 2.4, top 14.75, reach 12, n 2 | −0.20 (d = 0 reads 2.4, band 2.6–3.8) | +0.50 |
| B: z0 3.2, H 14.75, a 9, p 1.5 | +0.25 | +0.25 |
| Picked: z0 3.0, H 14.75, a 12, p 2 | +0.40 | +0.40 |

A grid over p = 2: reach 9 fails at every z0 from 2.8 to 3.2; reach 10 is marginal (−0.13 to
+0.09); reach 11 to 13 pass (+0.09 to +0.40).

### 2.4 On the mesh (`tools/balloon_letter_poc.py`)

B's mesher reproduces its table: A 89.2 × 86.0 × 29.5 mm, foot 76.2 × 20.8, balance margin
38.0, 486 mm² under 30°; Y foot 22.8 × 21.0, margin 11.1; P −4.8 (falls). Every band passes.

I also meshed Fredoka Bold "A" (grow 2) at A's quarter ellipse:

- z0 3.2, reach 12, p 2: every band passes, d = 0 bin reads 3.25.
- z0 2.4, reach 12, p 2: every band passes, d = 0 bin reads 2.95.

So on the mesh, the d = 0 row reads higher than z0, as A said it would. A's "d = 0 is not
scorable" is too strong: on the mesh with a ±0.25 mm bin it scores and passes. But it measures
the bin as much as the shape.

Three faults in B's mesh check, found by re-running it:

1. **The plateau row is logged, never scored.** A thin Fredoka L (`--wght 400 --grow 0`, max
   half-width 6.2 mm) passes every band and exits 0, yet no point is 10 mm or more inside, so the
   plateau reads `nan` and the letter never reaches 14 mm half-depth. A check that passes this is
   not checking the plateau.
2. **The reader is coarse at the rim.** At d = 0.5 and 1 the mesh medians read 6.25 and 7.75 mm
   on every letter and every profile I ran. The formula gives 6.51 and 7.85 (B's values) or 6.36
   and 7.70 (picked values). On the steep rim, marching-cubes vertices sit on the 0.3 mm z-grid
   planes, so the median snaps to a plane. That step is larger than B's 0.25 mm margin. A reader
   should cast rays through the STL instead of taking vertex medians.
3. **It counts edges only.** "Every edge used twice" does not catch extra shells or zero-area
   triangles. admesh on the meshes: B's A, 1 part, 0 degenerate facets; my z0 3.2/reach 12 A,
   1 part but 926 degenerate facets (admesh removed them). A's design asked for "one part" from
   `BambuStudio --info`; the Validator should ask for both.

### 2.5 The picked values on nine glyphs (z0 3.0, H 14.75, a 12, p 2, Fredoka Bold, grow 2, 0.3 mm voxel)

| Glyph | Max half-width (mm) | Size W × H × D (mm) | Foot L × D (mm) | Balance margin (mm) | Under 30° (mm²) | Plateau median |
|---|---|---|---|---|---|---|
| L | 13.70 | 67.0 × 86.0 × 29.5 | 61.8 × 21.0 | 19.7 | 0 | 14.71 |
| Y | 15.13 | 80.2 × 86.0 × 29.5 | 22.8 × 21.0 | 11.0 | 20 | 14.72 |
| A | 16.80 | 89.2 × 85.9 × 29.5 | 76.5 × 20.7 | 38.1 | 468 | 14.73 |
| R | 15.33 | 73.0 × 86.0 × 29.5 | 61.2 × 20.7 | 29.9 | 383 | 14.73 |
| N | 17.90 | 80.2 × 86.0 × 29.5 | 73.8 × 21.0 | 36.9 | 14 | 14.74 |
| F | 14.60 | 72.5 × 86.0 × 29.5 | 22.5 × 20.7 | −2.7 (falls) | 1058 | 14.72 |
| P | 15.45 | 72.1 × 86.0 × 29.5 | 23.1 × 21.0 | −4.6 (falls) | 639 | 14.73 |
| 4 | 15.06 | 68.5 × 86.0 × 29.5 | 22.5 × 21.0 | −3.8 (falls) | 562 | 14.73 |
| 7 | 15.86 | 68.1 × 86.0 × 29.5 | 24.0 × 21.0 | 3.2 | 454 | 14.73 |

Every band passed on every glyph; every mesh had zero edges used other than twice. F, P and 4
fall over, and 7 stands with 3.2 mm. That is the same four the bought set adjusts (brief). A
found F, P, 4 and 7 from a depth map; B found F, P, 7 from meshes. Both now agree on all four.

### 2.6 The A counter

Fredoka Bold "A" at 86.6 mm tall has a counter whose largest inscribed circle has a radius of
3.57 mm (my measurement from the OpenSCAD outline). So any outward grow of about 3.6 mm closes
it, which agrees with A's "r = 3 closes it at size 70" once scaled. B's grow of 2 mm leaves a
radius of about 1.6 mm. B's seam bead then reaches 0.3 + 1.2 × 1.25 = 1.8 mm out from the
outline at its crimp peaks. A z-projection of B's A mesh shows no through-hole with the bead,
and about 5 mm² without it. The raster grows each triangle by up to a cell, so the true result
is "closed or smaller than a nozzle line", not proven closed. B's doc says only that "a larger
grow" closes the counters. At B's own values it is already closed.

### 2.7 How wide the stems are

The medial axis of each grown glyph (cells deeper than 4 mm where the distance field's slope is
under 0.7; a distance field has slope 1 everywhere else), Fredoka Bold, grow 2:

| Glyph | Median ridge depth (mm) | Share under 12 mm | Least (mm) |
|---|---|---|---|
| L | 12.8 | 35% | 11.2 |
| Y | 12.5 | 1% | 11.2 |
| A | 12.6 | 22% | 10.8 |
| R | 12.7 | 0% | 11.2 |
| N | 12.8 | 0% | 12.0 |

So the stems are about 25 mm wide and their centre lines sit just past a 12 mm reach. The
"largest half-width" of 13.7 to 17.9 mm that B's tool prints is at the joins, not the stems.

### 2.8 Ray reads and slicer reads of the written STL

A one-off z-buffer reader (scratch, not in git): front-facing triangles of the STL, rasterised on
a 0.25 mm grid, binned by `d` from the grown outline, foot left out.

| Mesh | d = 0 | 0.5 | 1 | 2 | 3 | 4 | 6 | Plateau (d ≥ 10) |
|---|---|---|---|---|---|---|---|---|
| Y, picked values | 1.73 (inside half 3.79, outside half 1.28) | 6.33 | 7.66 | 9.46 | 10.76 | 11.75 | 13.17 | 14.73 (9,918 points) |
| L, weight 400, no grow | 1.67 (inside half 5.01) | 6.33 | 7.73 | 9.52 | 10.79 | 11.78 | 13.13 | none (0 points) |

The d = 0 bin fails on both: half of it lies outside the outline, on the bead. A was right that
this row reads the bin and should not be scored. The other rows sit within 0.05 mm of the
formula (6.36, 7.70, 9.50, 10.77, 11.76, 13.18).

A's tool at the picked values (`--z-edge 3.0 --reach 12 --n 2`) on the offset Bold "L": every
scored row passes (6.36 to 13.18), centre 14.75.

`BambuStudio --info` (the app's own binary) on the written STLs:

| Mesh | manifold | Non-manifold edges | Parts |
|---|---|---|---|
| B's A (B's values) | yes | 0 | 1 |
| L, picked values | yes | 0 | 1 |
| Y, picked values | no | 4 | 1 |
| Y, after an admesh pass | no | 4 | 1 |

B's own check passed the same Y ("every edge used twice"). It counts edges by vertex index. The
slicer joins vertices by position. The Y mesh holds 914 zero-area triangles; admesh drops them but
the 4 edges stay. So B's "closed by construction" holds for the index mesh, not always for the
STL a slicer reads.

## 3. Where the two passes agree, disagree, or stand alone

| Claim | A | B | Source or re-run supports |
|---|---|---|---|
| Height from distance to the outline, capped flat top | yes | yes | Both re-runs. Agree. |
| Square-root Poisson rejected: depth grows with width | yes | yes | S1, S2 and both re-runs. Agree, with B's hedge: it rests on the inference that the plateau is flat at every stroke width. A fixed-k Poisson puts the wide L at 2 × 17.35 = 34.7 mm deep, near the unexplained 35.9 mm. |
| Distance rule creases on the medial axis | yes | yes | S3. Agree. |
| Profile exponent | n = 2 (quarter ellipse) | p = 1.5 | Both pass the bands. p = 2 has finite curvature at the plateau join (section 2.3). B's own fit passes p = 2 at +0.46. Picked p = 2. |
| Edge half-depth | 2.4 | 3.2 | 2.4 sits under the band on the formula; 3.2 passes. Picked 3.0, centred. |
| Reach | 12 | 9 | At p = 2, reach 9 fails; 11 to 13 pass. Picked 12. Its cost: stems about 25 mm wide reach the plateau only in a strip about 1 mm wide (section 2.7). B's smaller reach gives a wider flat, but only with p < 2. A look call. |
| Font Fredoka, OFL, shapes welcome | yes | yes | S7 to S12. Agree. |
| No Reserved Font Name | not checked | yes | S8. B only, confirmed. |
| Support threshold 30° from horizontal | yes, repo audit | yes, PrintPal | S13. Agree. A's citation chain is the sound one. |
| Python field + scikit-image marching cubes via `uv` | yes | yes | Agree; B's tool runs in 2 to 5 s a letter. |
| Mesh is one closed part | planned | yes, by edge count | admesh: 1 part each. Bambu Studio: the Y is not manifold (section 2.8). B's check is weaker than it says. |
| Depth 29.5 against 35.9 mm | open | open | Agree. Nothing here settles it. |
| F, P tip; 7 marginal | F, P, 4 tip; 7 marginal | F, P tip; 7 stands | Re-run: F, P, 4 tip; 7 stands with 3.2 mm. A's list is the one the mesh confirms. |
| Y foot length | 18.8 mm (A's glyph, no grow) | 22.8 mm (grow 2) | Both from their own glyph and grow. Re-run at grow 2: 22.8. Both far under the bought 50 to 73 mm. |
| A counter | closes at r = 3 to 4 | closes only at "a larger grow" | Section 2.6: closed or sub-nozzle already at B's grow 2 with the bead. A is closer. |
| First plate | L, both ways | A standing, A halves, L standing | L has 0 mm² under 30°, so it cannot answer the support question. The A can. Merged in the design doc. |
| Where the code lives | `tools/`, outside bikar | prototype in Python, later bikar | Neither is a source question. Omar's call. |
