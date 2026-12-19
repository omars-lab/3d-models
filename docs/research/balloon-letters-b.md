---
date: 2026-12-19
produced-by: "researcher B (Claude subagent), one of two independent research passes"
feeds: "docs/design/balloon-letters-b.md"
---

# Foil balloon letters: raw findings, researcher B

This file holds what researcher B found on one question: how could we make our own "foil
balloon" bubble letters for 3D printing with our own code? The letter must look like an inflated
mylar balloon: puffy on both sides, a crimped seam ridge round the middle edge, and soft wrinkle
bands. It must stand on a flat foot, or lie flat. The design built on these findings is
[balloon-letters-b.md](../design/balloon-letters-b.md).

Nothing was printed. No slicer was run. The bought meshes were not opened by this pass.

## How the sources were read, and what was not searched

Each source is marked:

- **fetched (PDF text)**: I downloaded the PDF and read its full text with `pdftotext`.
- **fetched (API)**: I read the raw file through the GitHub API (`gh api`).
- **fetched (summary)**: the page was fetched, but the fetch tool hands back a summary written by a
  small model, not the page text. Quotes from these pages are the summary's quotes. They are
  likely right, but a checker should re-open the page before leaning on one.
- **snippet**: I saw only a search-result summary. The page itself was not read, or it refused
  the fetch (the HTTP code is given).

Not searched: YouTube or other videos, patents (four turned up in results and were not read),
Thingiverse and Printables model pages, and paid tools beyond their listing. So every "none of"
below is about the sources listed here, not about everything that exists (K2).

## 1. Measured target (handed over, not measured by this pass)

The coordinator measured the bought "3D Printed Mom" standing letters and gave these numbers on
2026-12-19. They are a summary of someone else's product. They are a size target, not a source of
geometry. I did not open the files.

- Size: 86.6 mm tall, 35.9 mm deep. Widths: L 73.0, R 82.6, Y 84.8, N 87.6, A 92.3 mm. Meshes
  have 250k to 600k triangles.
- Puff profile: median half-depth `z` against distance `d` in from the glyph outline, front view:

  | d (mm) | 0 | 0.5 | 1 | 2 | 3 | 4 | 6 | stroke centre |
  |---|---|---|---|---|---|---|---|---|
  | z (mm) | 2.6–3.8 | 5.4–6.8 | 6.7–8.1 | 8.4–10.1 | 9.8–11.6 | 11–12.8 | 12.6–14.2 | ~14–15.5 (plateau) |

- Strokes are about 28 to 47 mm wide (largest half-width 14 to 23 mm).
- Standing foot: a flat contact patch at z = 0, about 50 to 73 mm long and 18 to 25 mm deep. The
  maker moves the legs of F, P, 4 and 7 for balance.
- Maker's settings: standing, 0.16 mm layers, tree supports at a 30° threshold, 3 walls, 8%
  gyroid, 40 mm/s outer wall, silk PLA. About 10 h and 165 g for a 4-letter name.
- Other variants: lying flat (93 mm, face up, no supports, finer layers on the rounded tops),
  keychain (38 mm, top loop), magnets (51 mm, two 8 × 3 mm pockets, pause at 4.4 mm).

Two things in these numbers matter later:

1. **The plateau does not grow with stroke width.** Strokes from 28 to 47 mm wide all level out
   near 14 to 15.5 mm. A physical inflation (a pressure balloon, a Poisson solve) makes wide strokes
   deeper than narrow ones. So the maker's profile behaves like a capped function of `d`. This is
   my inference from medians, not something the maker states.
2. **The depth does not add up.** Twice the plateau is 28 to 31 mm, but the letters are 35.9 mm
   deep. Some 5 to 8 mm of depth is not explained by the median table. It could be a slow rise at
   the widest joins, wrinkle peaks, or the seam. Open.

## 2. Inflating a 2D outline into a pillow

### 2.1 Baran and Lehtinen, "Notes on inflating curves" (2009) — fetched (PDF text)

<https://www.alecjacobson.com/weblog/media/notes-on-inflating-curves-2009-baran.pdf>

- Method, quoted: "solving the Poisson equation ∇²h(x, y) = −4, subject to h(∂Ω) = 0 and setting
  z = √h produces very nice results". The square root makes the surface meet the outline at a
  right angle, so the two sides join with no crease.
- Two worked cases, quoted: for a unit disk "the inflated surface ± √(1 − x² − y²) is a sphere";
  for the strip −1 ≤ y ≤ 1 "the inflated surface is a cylinder whose cross-section is an ellipse
  with major radius √2 and minor radius 1". So a strip of half-width `w` puffs to a half-depth of
  `√2·w`.
- On distance fields, quoted: "Taking z to be a distance field from ∂Ω would not work because it
  would not be smooth at the medial axis". This is the crease risk of a distance-based profile.
- The authors say they are "curious as to why the results look good": the method is an observed
  good look, not a physical model.

### 2.2 Monster Mash (Dvorožňák et al., SIGGRAPH Asia 2020) — fetched (PDF text)

<https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-dvoroznak-tog-mm-paper.pdf>

- Inflation, quoted: "we solve a Poisson equation, ∆h̃(x) = c, … subject to Dirichlet boundary
  conditions along user-drawn contours". Then: "Since the resulting surface h̃(x) tends to have a
  parabolic profile, Sýkora et al. convert it to a more pleasing semi-elliptical height field
  function h′ by taking the square root". The same square-root trick as §2.1. Sýkora et al. 2014
  is cited second-hand here; I did not read it.
- The source code is open (<https://github.com/google/monster-mash>, fetched (summary)): C++ core, web UI,
  "src" under Apache 2.0, needs CMake, SDL2 and the Triangle library. The repo page does not say
  which file does the inflation.

### 2.3 Teddy (Igarashi, Matsuoka, Tanaka, SIGGRAPH 1999) — fetched (PDF text)

<https://www-ui.is.s.u-tokyo.ac.jp/~takeo/papers/siggraph99.pdf>

- Quoted: "We then elevate the vertices of the spine by an amount proportional to their distance
  from the polygon", where the spine is the chordal axis. Then "Each internal edge of each fan
  triangle … is converted to a quarter oval", and "The elevated mesh is copied to the other side
  to make the mesh closed and symmetric."
- So Teddy's height grows with stroke width, like §2.1. It also needs a triangulation and a
  chordal axis: more code than a distance field.

### 2.4 The shape of a real mylar balloon (Paulsen 1994) — fetched (summary), Wikipedia only

<https://en.wikipedia.org/wiki/Mylar_balloon_(geometry)>

- The article gives the inflated round mylar balloon's thickness as `τ = 2Br` with
  `B ≈ 0.5990701173`, so half-thickness is about 0.6 of the radius. The formula rendering on the
  page was garbled to my reader, so I do not quote the profile equation.
- Quoted: the inflated surface area is less than the two flat sheets because of "physical crimping
  of the surface, which increases near the rim". So real foil balloons crimp and wrinkle most near
  the seam. That supports putting the wrinkle bands near the edge.
- I did not read Paulsen's own paper. The search summary also named an APS abstract on wrinkles
  "across the equator of the balloon" (<https://meetings-archive.aps.org/mar/2015/j45/3>,
  snippet only).
- Transfer (K10): this is the shape of a round balloon of inextensible film. It transfers to a
  letter only as a hint (flat middle, steep rim, crimping at the rim). The letter's arms are not
  round, and the bought letters' capped plateau (§1) shows the maker did not follow a physical
  model either.

### 2.5 Blender cloth with pressure — snippets and one fetched page

- Blender Secrets write-up (fetched (summary)):
  <https://blendersecrets.squarespace.com/secrets/how-to-make-balloon-objects-with-blender-cloth-pressure-tutorial>.
  Cloth physics with a keyframed pressure, from −2 to 70 in that file. It notes the right pressure
  depends on the object. It says nothing about seams or wrinkles, and gives no Blender version.
- Forum threads (snippets only): letters in one cloth sim "don't interact with each other"
  (<https://blenderartists.org/t/inflating-shapes-or-texts-with-cloth-modifier-inside-an-invisible-box/1230726>),
  and "some text inflates and some doesn't"
  (<https://blenderartists.org/t/text-inflating-help/1412112>).
- Blender 5.3.1 is installed here (`blender --version`, 2026-12-19). I did not run a cloth sim.

### 2.6 OpenSCAD — tested here, plus snippets

- `roof()` is described on the OpenSCAD list as experimental, with `method = "voronoi"` or
  `"straight"`, and needs a nightly build with `--enable roof` (snippets only:
  <https://lists.openscad.org/empathy/thread/FJSEHTCM2VJS7LI4ZQYYEDEOCU3WZ2L6> and sibling
  threads). The manual page on 2D-to-3D extrusion does not document it (fetched (summary):
  <https://en.wikibooks.org/wiki/OpenSCAD_User_Manual/2D_to_3D_Extrusion>).
- Tested: the installed OpenSCAD is 2021.01. `roof() square(10);` rendered an empty object. So
  `roof()` is not available on this machine as installed.
- Stacked offsets (`offset(-d)` slabs) and `minkowski` with a sphere were not tried. The earlier
  coaster research measured that inset offsets of glyph shapes break
  ([coaster-bubble-lettering.md](coaster-bubble-lettering.md) §3, option C).

### 2.7 Ready-made generators and libraries

- Puffy Text Maker (Superhive): "inflates text into balloon letters with a flat back", choose a
  profile, puff height and bubble thickness (snippet only; the page returned HTTP 403):
  <https://superhivemarket.com/products/puffy-text-maker>. Host software unknown.
- Meshy 3D font generator: a browser tool with a bubble style, STL download (snippet only):
  <https://www.meshy.ai/3d-tools/3d-font-generator>.
- `sdf` by fogleman (fetched (summary)): <https://github.com/fogleman/sdf>. MIT. Python. Meshes a signed
  distance function with marching cubes; has 2D shapes, `text(...)`, `extrude`, smooth unions.
  Depends on numpy, scipy, scikit-image, meshio, Pillow.
- scikit-image `marching_cubes` (fetched (summary)):
  <https://scikit-image.org/docs/stable/api/skimage.measure.html>. Default `method='lewiner'`,
  which the page says "resolves ambiguities, and guarantees topologically correct results".
  Returns verts, faces, normals, values; takes a voxel `spacing`.

None of the sources in §2 makes a crimped seam ridge or wrinkle bands as part of the inflation.
Those are extra surface detail in every route I found.

## 3. In our own stack (read 2026-12-19)

- **bikar has no boolean union.** Its coaster kernel is a height field: per-cell top, a vertical
  wall down every boundary loop, and a flat base; "no boolean union (the kernel has none; the
  height field _is_ the union)". Read in bikar's `docs/design/coaster-height-field.md` at
  `origin/main` 01ba05c3.
- **bikar glyphs**: one baked face (Source Code Pro Bold, 37 glyphs), baked by
  `scripts/bake-glyphs.py` with fontTools; no runtime font parser
  (`packages/core/src/kernel3d/glyph-face.ts` header, same ref). The earlier coaster research
  already proposed a pillow height field over an outline font, with profile
  `h·√(1−(1−min(d,s)/s)²)` ([coaster-bubble-lettering.md](coaster-bubble-lettering.md) §3, option A).
- **Python here**: numpy and Pillow are installed; scipy, scikit-image and fontTools are not. The
  repo already runs extra packages without installing them, with `uv run --with` (the
  `blender-mesh` skill's `thin.py` uses `uv run --with pymeshlab`). I used the same route.
- **Blender** 5.3.1 headless, with the `blender-mesh` skill for repair, smooth and slim.

## 4. Fonts and licences

- **Fredoka** — fetched (API): `ofl/fredoka/OFL.txt` and `METADATA.pb` in
  <https://github.com/google/fonts/tree/main/ofl/fredoka>. "Copyright 2016 The Fredoka Project
  Authors", "licensed under the SIL Open Font License, Version 1.1". This OFL.txt names no
  Reserved Font Name (an older Font Squirrel listing, snippet only, showed "Reserved Font Name
  Fredoka" on the 2011 Fredoka One). Variable font: `wdth` 75 to 125, `wght` 300 to 700. Designer
  "Milena Brandão, Hafontia". File sha256 `2ba02e68…3fc8` (downloaded 2026-12-19 to a scratch
  folder, not to git).
- **OFL FAQ** — fetched (summary): <https://openfontlicense.org/ofl-faq/>. FAQ 1.1 lists
  "3D-printed/laser-cut shapes, sculptures, rubber stamps, cookie cutters and lead type" as
  welcome uses. FAQ 1.13: "creating any kind of graphic using a font under the OFL does not make
  the resulting artwork subject to the OFL". FAQ 1.6: you may not sell the fonts on their own. The
  FAQ does not directly speak about selling a physical object made with the font.
- Other rounded faces (Baloo 2, Nunito, Varela Round, Rubik) were not checked. Their licences are
  unverified here.

## 5. Printing

- **Bambu Studio support threshold** (snippet from the Bambu wiki, whose page returned HTTP 402;
  confirmed by a secondary page, fetched (summary),, <https://printpal.io/wiki/supports-guide>): the threshold
  is measured **from horizontal**, default 30°; a surface flatter than that gets support. PrintPal,
  quoted: "A 30° threshold measured from horizontal is the same as 60° measured from vertical." So
  the maker's "30° threshold" is most likely Bambu's default (K1: the coordinator's note does not
  say which slicer).
- **Tree supports** (PrintPal, fetched (summary)): they "touch the model only where needed, use less
  filament, and leave smaller marks"; Tree Organic is the Bambu Studio default.
- **Variable layer height** (snippet only; Bambu wiki returned HTTP 402 to this pass and to the
  earlier coaster pass): described as improving "models with spherical tops or slopes".
- **Split prints** (snippet only, general guidance, not about balloon letters): print each half
  with the cut face on the bed; add pins or dowels instead of relying on a flat glue seam
  (<https://www.digikey.com/en/maker/blogs/2024/how-to-split-and-join-large-3d-prints>,
  <https://www.sovol3d.com/blogs/news/3d-printing-large-models-in-multiple-pieces-keys-glue-and-assembly-tips>).

## 6. Experiments run by this pass (numbers, not prints)

### 6.1 Which profile formula fits the measured bands — `tools/balloon_profile_fit.py`

Each candidate was held to every band for the narrowest **and** the widest stroke at once
(half-width 14 and 23 mm). Score = the smallest margin to a band edge; negative means outside.
Output, 2026-12-19:

```
ev=fit candidate=baran_sqrt_poisson worst_margin_mm=-3.26 inside_bands=no params=[0.575]
ev=fit candidate=baran_with_seam_z0 worst_margin_mm=-2.89 inside_bands=no params=[0.550 3.800]
ev=fit candidate=quarter_ellipse worst_margin_mm=0.46 inside_bands=yes params=[3.100 15.000 13.200]
ev=fit candidate=sqrt_cap worst_margin_mm=0.60 inside_bands=yes params=[3.200 14.700 7.400]
ev=fit candidate=smooth_cap worst_margin_mm=0.50 inside_bands=yes params=[3.200 15.000 10.800 1.500]
ev=score candidate=smooth_cap_poc_start params=[3.2, 14.75, 9.0, 1.5] worst_margin_mm=0.25
ev=fit_one_width candidate=baran_with_seam_z0 half_width=14.0 worst_margin_mm=-0.00 params=[0.760 3.700]
ev=fit_one_width candidate=baran_with_seam_z0 half_width=23.0 worst_margin_mm=-1.16 params=[0.500 3.600]
```

- No single scale of the Baran square-root Poisson profile fits both stroke widths: it is 3.26 mm
  outside a band at best (2.89 mm with a seam offset). This follows from §2.1: its depth grows as
  `√2·w`. One width at a time, Poisson with a seam offset just fits the narrowest stroke (on a
  band edge) but misses the widest stroke alone by 1.16 mm.
- Condition (K1): the table is pooled medians over all strokes. That the same bands hold at every
  stroke width is my inference (§1 item 1), not a measurement. If it is wrong, Poisson is not ruled
  out by this test.
- Three capped profiles of `d` fit with about 0.5 mm to spare at their best parameters. The values
  the proof of concept ships (z0 3.2, H 14.75, a 9, p 1.5) keep 0.25 mm, closest at `d` = 1. The `sqrt_cap` has a slope break
  where it meets the plateau. The `smooth_cap`, `z0 + (H−z0)·√(1−(1−min(d/a,1))^p)`, has none.
- With the reach `a` held at 8 mm or less, the quarter ellipse (the earlier coaster formula, p = 2)
  no longer fits (−0.04 mm at a = 8); the smooth cap still does (0.50 mm at a = 8, p = 1.2).

### 6.2 A whole letter — `tools/balloon_letter_poc.py`

Signed distance to the outline on a 0.3 mm grid → smooth-cap puff (z0 3.2, H 14.75, a 9, p 1.5)
→ wrinkle ripple → crimped seam bead → flat foot cut → scikit-image marching cubes → STL.
Run with `uv run --with numpy --with scikit-image --with fonttools --with skia-pathops`.

| Letter | Outline | Size W × H × D (mm) | Open edges | Foot L × D (mm) | Balance margin (mm) | Area below 30° / 45° from horizontal, standing (mm²) |
|---|---|---|---|---|---|---|
| L | our own drawn L | 76.6 × 86.2 × 29.5 | 0 | 65.0 × 21.1 | 23.9 | 5 / 303 |
| L | Fredoka 700, grow 2 | 67.0 × 86.2 × 29.5 | 0 | 61.9 × 21.1 | 19.8 | 0 / 203 |
| Y | Fredoka 700, grow 2 | 80.2 × 86.1 × 29.5 | 0 | 22.8 × 21.0 | 11.1 | 21 / 167 |
| A | Fredoka 700, grow 2 | 89.2 × 86.0 × 29.5 | 0 | 76.2 × 20.8 (two legs) | 38.0 | 486 / 1014 |
| R | Fredoka 700, grow 2 | 73.0 × 86.2 × 29.5 | 0 | 61.3 × 20.8 | 29.9 | 397 / 950 |
| N | Fredoka 700, grow 2 | 80.2 × 86.2 × 29.5 | 0 | 73.6 × 21.1 | 36.6 | 14 / 230 |
| P | Fredoka 700, grow 2 | not logged | 0 | 22.7 × 21.1 | **−4.8 (falls)** | not logged |
| F | Fredoka 700, grow 2 | not logged | 0 | 22.4 × 20.8 | **−2.6 (falls)** | not logged |
| 7 | Fredoka 700, grow 2 | not logged | 0 | 24.1 × 20.8 | 3.4 | not logged |

- Every letter's mesh is closed (every edge used by exactly two faces), each built in 2 to 5 s.
- Every band check on every letter passed (median half-depth of front points, binned by `d`).
- P and F fail the balance check: the centre of mass hangs 4.8 and 2.6 mm past the end of the
  single stem's foot. 7 stands with 3.4 mm to spare. These are three of the four letters the
  maker moves for balance (§1).
- Fredoka's `R` is drawn as overlapping contours. The tool refused it until fontTools'
  `removeOverlaps` (which needs skia-pathops) merged them. This matches the earlier coaster
  research, which predicted bubble faces would carry overlaps (§2.3 item 4 there).
- Fredoka Bold at this height already has largest half-widths of 13.7 to 17.9 mm with a 2 mm grow;
  the bought letters reach 14 to 23 mm. Our letters come out 3 to 10 mm narrower than the bought
  ones, and 6.4 mm shallower (29.5 against 35.9 mm, see §1 item 2).
- "Balance margin" is the distance from the centre of mass to the nearer end of the foot, along
  the letter's width. It is a solid-body centroid; a print with 8% infill and 3 walls has a
  different centre of mass. Not measured on a print.
- Renders: [YARA](../design/balloon-letters-b-media/yara-poc.jpg) and
  [plain A against detailed A](../design/balloon-letters-b-media/a-plain-vs-detail.jpg).
