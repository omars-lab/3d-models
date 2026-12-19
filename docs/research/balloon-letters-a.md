---
date: 2026-12-19
produced-by: researcher A subagent (Claude Opus 5.5), one of two independent researchers on making our own foil-balloon bubble letters; web search and fetch, one numpy proof of concept, nothing printed or sliced
feeds:
  - docs/design/balloon-letters-a.md
---

# Foil-balloon bubble letters from our own code: raw findings (researcher A, 2026-12-19)

How to read these notes. Every source is tagged:

- **[fetched]**: I read the page or the PDF text (WebFetch, or `pdftotext` on the PDF WebFetch saved).
- **[snippet]**: I saw only a search-result summary. Nothing load-bearing rests on a snippet alone; each is flagged where used.
- **[repo]**: a file in this repo or in bikar, read at `origin/master` / `origin/main` on 2026-12-19.
- **[calc]**: my own run of `tools/balloon_profile.py` or my own arithmetic, shown so it can be checked.

The measured numbers of the bought "3D Printed Mom" standing letters come from the brief (the coordinator measured them). I did not open those files. Our design must not copy or trace them; these notes use them only as a target profile, the way one would use a photo of a real balloon.

---

## Q1. How do you "inflate" a 2D outline into a 3D pillow?

### Takeaway

Two rules are well grounded, and both are a height over the flat glyph:

1. **Distance rule.** Depth is a function of the distance `d` in from the outline. With a quarter-ellipse rise and a flat top, it reproduces the measured profile at every measured distance from 0.5 to 6 mm and at the plateau, on four test glyphs [calc]. Its known defect is a crease along the medial axis where a stroke is narrower than the rise distance (Baran and Lehtinen [fetched]).
2. **Square root of a Poisson solve** (Baran and Lehtinen 2009; Monster Mash 2020; Sýkora et al. 2014). It is smooth everywhere and has a vertical tangent at the outline by construction. But its peak grows with stroke width. With one fixed scale, a wider "L" overshoots the measured plateau by about 3 mm [calc]. The bought letters keep a near-constant plateau of 14 to 15.5 mm across strokes 28 to 47 mm wide (brief), so a pure Poisson rule does not match without a per-glyph or per-stroke cap.

Cloth-pressure simulation (Blender) gives wrinkles "for free" but is a physics run, not a repeatable formula, and forum posts report letters that inflate unevenly [snippet]. Stacked offsets or `minkowski` in OpenSCAD give terraces or a constant-radius round, and are slow [snippet].

### Cited findings

- **Baran and Lehtinen, "Notes on Inflating Curves" (2009)**, hosted by Alec Jacobson: <https://www.alecjacobson.com/weblog/media/notes-on-inflating-curves-2009-baran.pdf> [fetched; text read with pdftotext].
  - Problem: "Given a planar region Ω ⊂ R², specified by its boundary curve, generate a height field z(x, y) defined on Ω, such that z is zero on ∂Ω and the graph of ±z forms a 'nice' smooth surface."
  - Solution: "solving the Poisson equation ∇²h(x, y) = −4, subject to h(∂Ω) = 0 and setting z = √h produces very nice results ... and is relatively fast and easy to compute. We are curious as to why the results look good." (Note the hedge: the authors observed it, they did not prove it is "right".)
  - The square root gives a tangent plane "orthogonal to the xy plane" at the boundary, "as long as the gradient of h does not vanish on ∂Ω".
  - Special cases: a unit disk inflates to a sphere; a strip −1 ≤ y ≤ 1 inflates to a cylinder whose cross-section is an ellipse with major radius √2 and minor radius 1. So on a long straight stroke of half-width w, peak half-depth is √2·w [calc from that case, scaling by w]. The peak depends on width.
  - On distance fields: "Taking z to be a distance field from ∂Ω would not work because it would not be smooth at the medial axis (and at the boundary because the gradient of z would be finite)." This is the defect our distance rule must hide (Q1 takeaway, item 1).
  - Surface minimises ∫‖∇(x² + y² + z²)‖² dA (their derivation).
- **Monster Mash (Dvorožňák et al., ACM TOG 39(6), SIGGRAPH Asia 2020)**: <https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-dvoroznak-tog-mm-paper.pdf> [fetched; text read with pdftotext].
  - "we solve a Poisson equation, ∆h̃(x) = c, for a height field h̃(x) : Ω → R jointly over all the parts, subject to Dirichlet boundary conditions along user-drawn contours, h̃(x) = 0", where "c is a user-specified scalar corresponding to a global amount of inflation for each side".
  - "Since the resulting surface h̃(x) tends to have a parabolic profile, Sýkora et al. convert it to a more pleasing semi-elliptical height field function h′ by taking the square root of h̃". The same rule as Baran and Lehtinen.
  - Discretised with cotangent Laplace weights on a constrained Delaunay mesh of the region (their eq. 4 to 6). Front and back are two height fields joined at the contour.
  - Project page and Google blog: <https://dcgi.fel.cvut.cz/home/sykorad/monster_mash>, <https://research.google/blog/monster-mash-a-sketch-based-tool-for-casual-3d-modeling-and-animation/> [snippet]. Open-source code and an online demo exist [snippet].
- **Teddy (Igarashi et al. 1999)** inflates by the chordal axis, elevating the mesh by distance from the stroke boundary [snippet, via a search summary of a Calgary paper list]. Cited as reference [2] by Baran and Lehtinen [fetched].
- **Repoussé (Joshi and Carr 2008)**, "Automatic inflation of 2D artwork", is reference [3] in Baran and Lehtinen [fetched, citation only; paper not read].
- **Poisson height-field inflation for silhouettes**, a 2026 arXiv paper (REVIVE 3D): solves a discrete Poisson equation on a triangulated silhouette, then lifts vertices; notes it gives "convex-only geometry" [snippet]. <https://arxiv.org/pdf/2604.27504>
- **SDF inset "pillow" experiment** in the Go library model3d: rounds a 2D shape by insetting its SDF by a sphere radius; the author says results "do not look nearly as compelling" as the sphere-based version [snippet]. <https://beta.pkg.go.dev/github.com/unixpickle/model3d/examples/experiments/pillow/pillow_sdf>
- **Our own earlier research** already chose the distance rule for coaster bubble lettering: "add height `h·√(1−(1−min(d,s)/s)²)`, where `s` is a 'roundness' radius. Wide strokes get a flat-ish top with rounded shoulders; narrow strokes become a full dome." [repo] [coaster-bubble-lettering.md](coaster-bubble-lettering.md), its option A. That formula is exactly the `n = 2` case of the profile in my proof of concept below.

### Blender

- Blender Secrets, "how to make balloon objects with blender cloth pressure": pressure ramped over frames inflates the object [snippet]. <https://blendersecrets.squarespace.com/secrets/how-to-make-balloon-objects-with-blender-cloth-pressure-tutorial>
- iMeshh foil-balloon tutorial: stock cloth, gravity off, Silk preset, a low-pressure first pass, then a wrinkle pass [snippet]. <https://imeshh.com/blog/making-a-bobbing-balloon-in-blender-imeshh-tutorial>
- Blender Artists threads: letters under cloth pressure do not collide with each other [snippet] (<https://blenderartists.org/t/inflating-shapes-or-texts-with-cloth-modifier-inside-an-invisible-box/1230726>); some letters inflate and others deflate after pressure changes, no answer shown [snippet] (<https://blenderartists.org/t/text-inflating-help/1412112>).
- Superhive sells an "inflated alphabet" Blender file with a multires modifier for wrinkles [snippet]. <https://superhivemarket.com/products/inflated-alphabet>. Not usable: a bought asset, the same licence problem as the set we have.
- docs.blender.org was not fetched (the hats research reports HTTP 403 there).

### OpenSCAD

- Mailing-list threads: `offset` then extrude rounds only the outline; a stack of slices, each offset by a radius that varies with height, gives a bulged side; `minkowski` with a sphere "inflates an object like a balloon" but is slow, and high `$fn` hangs [snippet]. <https://lists.openscad.org/empathy/thread/J3RN5ZCF7XO4KYKJRSRSQYCQZY63F2B5>, <https://lists.openscad.org/empathy/thread/Q5WZGRDHGYZXJIKTWOJYZI2Q6P5XOCCS>
- [calc] The stacked-offset idea is the distance rule seen sideways: the slice at depth z is the glyph inset by d(z), the inverse of the profile. So OpenSCAD could build it exactly, but only as terraces, one `linear_extrude` per slice, with a CGAL union per slice in OpenSCAD 2021.01 (the version installed here).

---

## Q1b. The seam ridge and the wrinkles: what a real foil balloon does

- **Mylar balloon geometry** (Wikipedia, "Mylar balloon (geometry)") [fetched]: two flat circular sheets sewn at the rim inflate to a flattened sphere. With generatrix length a = A·r (A ≈ 1.3110, the first lemniscate constant) and thickness τ = 2B·r (B ≈ 0.5991), so τ/r ≈ 1.198. "Perhaps counterintuitively, the surface area of the inflated balloon is less than the surface area of the circular sheets", which it puts down to "physical crimping of the surface, which increases near the rim." The article is flagged for "multiple issues" [snippet of the flag, seen in search]. <https://en.wikipedia.org/wiki/Mylar_balloon_(geometry)>
- Paulsen (1994), "What is the shape of a mylar balloon?", American Mathematical Monthly 101(10) 953–958 [snippet; citation only, not read].
- APS March Meeting 2015 abstract (UMass Amherst): "a remarkable feature of this problem is the presence of wrinkles across the equator of the balloon" [snippet]. <https://meetings-archive.aps.org/mar/2015/j45/3>
- arXiv 2210.00099 (PNAS 120(11) 2023), "Interplay of gross and fine structures in strongly-curved sheets": the gross shape is predicted by averaging out fine features; cross-sections behave as elastic filaments pinned around the mean shape [fetched, abstract only]. A search summary also says the "kink in the apparent profile at the location of the seam ... is linked to the extra material packed near the seam" [snippet]. <https://arxiv.org/abs/2210.00099>
- uxpilot foil-balloon text generator describes letters "with a welded seam that runs round its edge" [snippet]. <https://uxpilot.ai/labs/3d-text-generator/foil-balloon>

What this gives us (hedged): a real foil letter has (a) a seam flange round the outline, (b) a crimped band near the seam where extra sheet folds up, with crimps running across the seam, and (c) wrinkles that fade toward the middle. I found no formula for wrinkle wavelength or amplitude that I could read in full. So every wrinkle number in the design is a bet.

---

## Q2. Fonts

- **Fredoka**, Google Fonts, `license: "OFL"`, designer "Milena Brandão, Hafontia", variable axes `wdth` 75 to 125 and `wght` 300 to 700 [fetched: `METADATA.pb` and `OFL.txt` from github.com/google/fonts]. <https://raw.githubusercontent.com/google/fonts/main/ofl/fredoka/METADATA.pb>. Copyright line: "Copyright 2016 The Fredoka Project Authors".
- The repo's `ofl/` folder also holds OFL.txt for Sniglet, Baloo 2, Rubik Bubbles, Nunito and Varela Round (HTTP 200 on each `OFL.txt`) [fetched: status codes only; licence text read for Fredoka and Rubik Bubbles].
- **SIL OFL FAQ** (openfontlicense.org) [fetched]:
  - 1.1: using the fonts to make objects from their outlines: "Yes. You are very welcome to do so." Examples include "3D-printed/laser-cut shapes, sculptures".
  - 1.1.1: "You remain the author and copyright holder of that newly derived graphic or object."
  - 1.1.2: credit is not required ("Font authors may appreciate being mentioned").
  - 1.13: a graphic made with an OFL font is not itself under the OFL.
  - 1.6: "The intent is to keep people from making money by simply redistributing the fonts."
  - Selling a printed object is not named in so many words in what I read. It is my inference from 1.1, 1.1.1 and 1.6 that selling an object made from the outlines is allowed. Selling rights are Omar's call with a lawyer (CLAUDE.md, RAID A2 to A9); this is an assumption, not a finding.
- **OpenSCAD 2021.01 reads the variable TTF** [calc]: `use <Fredoka.ttf>` then `text("L", size=80, font="Fredoka:style=Bold")` exported an SVG outline (1 contour for L, 2 for A). I did not confirm which weight instance it used. At 86.6 mm tall, its "L" has a maximum stroke half-width of 12.25 mm, thinner than the bought letters (14 to 23 mm). `offset(r=4)` on a 70 mm text brought the "L" to 16.25 mm. So the stroke weight needs an outward offset, or a pinned `wght` instance.
- bikar already has a bake script that takes `--axis TAG=VALUE` for variable fonts [repo] (cited in [coaster-bubble-lettering.md](coaster-bubble-lettering.md), its §2 table).

---

## Q3. Printability

- **Bambu support threshold**: BambuStudio `support_threshold_angle` default 30°, measured from horizontal [repo: [print-validation-grounding-audit.md](print-validation-grounding-audit.md), row 2, which cites `PrintConfig.cpp`]. The bought letters use 30° tree supports (brief).
- [calc] **Where a standing balloon needs support.** On a downward-facing edge (the underside of an arm, the bottom of a bowl), the surface leaves the seam horizontal and turns toward vertical as d grows. Surface angle from horizontal = atan(1/z′(d)). z′ falls below tan 60° at d ≈ 1.7 mm for both profile pairs tried. Note the axes: 1.7 mm is the *height* of the band, measured up the letter from the seam. In *depth* it is wide. With z_edge 2.4, top 14.75, reach 12 it runs out to z ≈ 8.7 mm each side, so 17.4 mm of the 29.5 mm depth is under 30°, and that includes the flat band at the outline, a ceiling 2·z_edge = 4.8 mm wide. (With z_edge 3.2, reach 10: out to 9.6 mm, 19.2 of 29.5 mm, ceiling 6.4 mm.) Plus the seam ridge. That matches the maker's need for supports.
- [calc] **The foot.** Cutting the letter flat at height c above the glyph's lowest point gives a contact patch 2·z(c) deep: with z_edge 2.4, reach 12: c = 2 → 18.5 mm, 3 → 21.1 mm, 4 → 23.2 mm (with z_edge 3.2, reach 10: 1.5 → 18.6, 2.5 → 21.7, 4 → 24.9). The measured patch is 18 to 25 mm deep, so a cut 2 to 4 mm up reproduces it.
- [calc] **Balance**, a first estimate from the depth map (not a mesh), offset glyphs, cut 3 mm up, centre of mass weighted by depth, seen from the front: offset L patch 57.0 mm long, centre of mass 18.7 mm in from the nearer end; Y patch 18.8 mm, 9.3 mm in; A patch 75.2 mm (both legs and the gap). F, P and 4 put the centre of mass outside the patch (by 2.6, 4.4 and 3.4 mm), and 7 has 3.9 mm to spare. The brief says the maker nudges exactly F, P, 4 and 7. This estimate found the same four with no hint.
- [calc] **Counters.** `offset(r=4)` on a size-70 Fredoka A closes its counter (OpenSCAD reports 1 contour); `r=2` keeps it, `r=3` closes it. The unoffset counter is about 9 mm across. R keeps its counter at `r=4`.
- [calc] **Two halves split at the seam plane.** Each half is a height field z = H(x,y) ≥ 0 standing on its flat seam face. Every surface normal of a height field points up or sideways, never down, so nothing overhangs. The seam ridge half sits on the bed.
- Split-and-glue letters and balloons exist on MakerWorld and Printables; some say "No supports required"; a CGTrader foil alphabet says it "required support" [snippet]. <https://www.cgtrader.com/3d-print-models/art/signs-logos/foil-balloon-number-and-alphabet>, <https://printables.com/model/517938-balloon-letters>
- **Domes and layer steps**: the hats work found variable layer height (Adaptive about 0.8, Smooth radius 5) is the slicer setting that matters for near-flat crowns [repo: [smooth-curved-prints-consolidated.md](smooth-curved-prints-consolidated.md)]. This transfers to the balloon's flat plateau because both are a near-horizontal top printed in layers; it does not transfer to the near-vertical seam band.
- [calc] **Volume.** Solid volume of the elliptic-profile letters at 86.6 mm tall: L 65.1 cm³, A 97.1 cm³, Y 73.9 cm³, offset L 85.2 cm³. As solid PLA (1.24 g/cm³) that is 81 to 120 g each. The bought set's 165 g for a four-letter name (about 41 g a letter, 3 walls, 8% gyroid) is far below solid, as expected for a shell with sparse infill.

---

## Q4. Fit with our stack

- **bikar has no boolean union** [repo: bikar `docs/decisions/2026-07-23-orb-kernel3d-ring-solidify-no-csg.md` at origin/main]. An implicit (SDF) build needs none: union is `min`, cut is `max`.
- **bikar's coaster kernel is a height field** [repo: bikar `docs/design/coaster-height-field.md` at origin/main]: "a per-cell top surface, a vertical wall down every boundary loop, and a per-cell flat base", watertight with no repair. A balloon half (flat back) is exactly a height field on a flat base, with a vertical wall of height z_edge at the outline. But the outline is stepped at the grid pitch, and there is no letter fill in the kernel yet (the coaster-bubble-lettering doc proposed one, not built).
- **Tools on this Mac** [calc, 2026-12-19]: numpy 2.5.5 and PIL 12.3.0 are installed; scipy, scikit-image, matplotlib, fontTools and trimesh are not. `uv` and `admesh` are installed. The repo already runs a non-installed package through `uv run --with pymeshlab` (blender-mesh's `thin.py`). Blender is at `/opt/homebrew/bin/blender`. OpenSCAD is `OpenSCAD-2021.01.app`; the shell alias `openscad` points at `/Applications/OpenSCAD.app`, which does not exist on this machine, while the Makefile finds its own path.

---

## Proof of concept: `tools/balloon_profile.py` [calc]

What it does: reads an OpenSCAD-exported glyph SVG, scales it to 86.6 mm tall, computes the exact distance to the outline on a 0.25 mm grid, and builds two half-depth maps: the distance rule (`z_edge + (z_top − z_edge)·(1 − (1 − t)ⁿ)^(1/n)`, t = min(d/reach, 1)) and the Poisson rule (`z_edge + k·√h`, ∇²h = −4, conjugate gradients in numpy). It prints the median half-depth at each measured distance. It makes no mesh.

Glyphs: Fredoka "L", "A", "Y" at size 80, and "Lo" = `offset(r=4)` of a size-70 "L".

Run 1, distance rule, `z_edge 3.2, z_top 14.75, reach 10, n 2`, Poisson scale fitted per glyph: every scored row (0.5, 1, 2, 3, 4, 6 mm and the centre) PASSES for all four glyphs, but d = 0.5, 1 and 2 only on the 0.5 mm slack (6.81 to 6.84 against 6.8; 8.23 to 8.26 against 8.1; 10.13 to 10.14 against 10.1).

Run 1b, `z_edge 2.4, reach 12` (now the tool's defaults): every scored row lands inside the measured range with no slack, on all four glyphs (for example d = 0.5: 5.93 to 5.96; d = 2: 9.23 to 9.24; centre 14.36 to 14.75). The fitted Poisson scale k was 0.738 (L), 0.570 (Lo), 0.635 (A), 0.723 (Y): it has to change by 30% between glyphs to hold the plateau.

Run 2, sweep on "L", all at z_edge 2.4 (not 3.2): reach 9 or 12 with n = 2 pass every row; n = 1.5 or 3 fail 1 to 6 rows. So the measured profile is close to a quarter ellipse, and reach is only loosely pinned (9 to 12 mm both pass).

Run 3, Poisson with one fixed k = 0.738 (fitted on L):

```
Lo: d=0.5 7.51 FAIL, 1.0 8.85 FAIL, 2.0 10.78 FAIL, 3.0 12.24 FAIL, 4.0 13.42 FAIL, 6.0 15.23 FAIL, centre 18.15 FAIL
A:  0.5 to 6.0 all PASS, centre 16.61 FAIL (want 14.0 to 15.5)
```

The d = 0 row is not scored. Both rules have a vertical tangent at the outline, so the median in a 0 to 0.125 mm bin depends on where the grid falls (3.2 for L, whose straight edges land on grid nodes; 4.5 to 5.9 elsewhere). How the brief's "0 mm" was sampled is unknown.

Crease measure (largest second difference of depth, 2 mm or more inside): distance rule 0.078 to 0.121, Poisson 0.046 to 0.061 (mm per cell²). The distance rule reads higher on every glyph. The measure also picks up the profile's own curvature near d = 2 mm, so this is a hint, not a crease measurement. I have no threshold for "visible" yet.

Two observations that point beyond the brief:

- Total depth: the distance rule with z_top 14.75 gives 29.5 mm, but the bought letters are 35.9 mm deep. The fixed-k Poisson rule puts the wide "Lo" centre at 18.15 mm half-depth (36.3 total). So the bought letters may be puffier where they are wider, which is what a real balloon does (Mylar: thickness grows with radius). Unproven: the brief gives medians, not where the 35.9 mm maximum sits.
- The bought letters' plateau is "near constant" by median; a median hides a few wide bulges.
