---
date: 2026-12-19
status: draft
produced-by: researcher A subagent (Claude Opus 5.5)
sources:
  - docs/research/balloon-letters-a.md
---

# Our own foil-balloon bubble letters (design, researcher A)

**Status:** a proposal. Nothing is printed, sliced or meshed yet. One proof of concept ran: `tools/balloon_profile.py` checks the puff profile on a glyph, with no mesh. A second researcher answers the same question on its own; a checker compares the two.

Raw findings, with every source and whether I read it in full: [balloon-letters-a research](../research/balloon-letters-a.md).

## 1. The answer in short

Build each letter as a **3D distance field in Python**, then turn it into a mesh with **marching cubes**. The steps:

1. OpenSCAD writes the glyph outline as an SVG, from an OFL font (Fredoka).
2. numpy computes the distance `d` from each grid point in to the outline.
3. A profile turns `d` into a half-depth `H`: a quarter-ellipse rise from the seam to a flat top. On four test glyphs, this rule lands inside the bought letters' measured range at every measured distance from 0.5 to 6 mm, and at the plateau.
4. The solid is every point with `|z| ≤ H(x, y)`. A seam ridge, crimps, wrinkles and a flat foot are added as `min` (add) and `max` (cut) on the field. This needs no boolean union, so bikar's limit does not apply.
5. Marching cubes makes the mesh. admesh and Bambu Studio's mesh check then confirm one closed solid.

How to print it is **not settled on paper**. Two ways each cost something the other does not:

- **Two halves, split at the seam.** Each half lies flat on its seam face. Nothing overhangs, so no supports, and the glue line sits in the seam ridge. But the face is then a *top* surface: the flat plateau prints as top-fill lines with layer rings round the shoulders.
- **Standing, whole**, as the bought set prints. The face is a wall, so it shows only fine layer lines. But tree supports run along every downward edge, over a large share of the depth (section 6.2).

So the first plate prints the "L" both ways, and Omar judges the pieces in the hand (section 4). One half alone is also the lie-flat product.

## 2. What we are copying, and what we are not

We copy the *look of a foil balloon*: puffy both sides, a seam ridge, soft wrinkles. We do not copy the bought "3D Printed Mom" files. Their measured numbers (brief, 2026-12-19) are used only as a target profile, the way a photo of a real balloon would be. No mesh of theirs is opened, traced, sampled or reused by our code. Our outlines come from an OFL font. The OFL FAQ says outlines may be made into "3D-printed/laser-cut shapes", and that the maker "remain[s] the author and copyright holder of that newly derived graphic or object" ([OFL FAQ 1.1, 1.1.1](https://openfontlicense.org/ofl-faq/)). That selling the printed letter is allowed is our inference from the FAQ, not a sentence in it. Selling rights are Omar's call with a lawyer (CLAUDE.md, RAID A2 to A9). We build as if the assumption holds.

## 3. How the shape is made

### 3.1 Glyph outline

OpenSCAD 2021.01, the version installed here, reads the variable Fredoka TTF with `use <Fredoka.ttf>` and exports a 2D SVG. One run made "L" with 1 contour and "A" with 2 (the outside and the counter, the hole in the middle). At 86.6 mm tall, Fredoka's "L" strokes are 24.5 mm wide (half-width 12.25 mm). The bought letters' strokes are 28 to 47 mm. So we grow the outline: `offset(r=4)` on a 70 mm "L" gave a half-width of 16.25 mm. The offset also rounds every outer corner, which a balloon has anyway. But it also shrinks every counter. At size 70, Fredoka's "A" counter is about 9 mm across. `offset(r=2)` keeps it; `offset(r=3)` and `offset(r=4)` close it (1 contour). "R" keeps its counter at `r=4`.

Starting value (section 3.2 explains why these are not yet defaults): grow the glyph outline by 4 mm with `offset(r=4)` before scaling to height. This put the test "L" inside the measured stroke range ([research, Q2](../research/balloon-letters-a.md#q2-fonts)). It is a starting point for the "L", not a rule checked over A to Z. It closes the "A" counter, and "YARA" and "LANA" both need an "A". The better route is probably a heavier weight (pin `wght` 700) with a small offset; open question 3.

### 3.2 The puff profile

For each point inside the outline, `t = min(d / reach, 1)` and

`H(d) = z_edge + (z_top − z_edge) · (1 − (1 − t)^n)^(1/n)`

With `n = 2` this is a quarter ellipse: vertical at the seam, flat from `reach` inward. It is the same formula our coaster lettering research proposed ([coaster-bubble-lettering.md](../research/coaster-bubble-lettering.md), its option A).

All four profile numbers are **starting values, not defaults**. Each was fitted to the brief's measurements of the bought letters, with no print of ours. Each becomes a calibration bet (registered in bikar's generated bet register) when the mesher lands, and a default only after a print.

| Knob | Starting value | Basis |
|---|---|---|
| `n` | 2 (a quarter ellipse) | On the "L", `n = 1.5` and `n = 3` failed 1 to 6 of the scored rows; `n = 2` failed none ([research, proof of concept](../research/balloon-letters-a.md#proof-of-concept-toolsballoon_profilepy-calc)). The shape is also the "semi-elliptical" profile of square-root Poisson inflation (Baran and Lehtinen; Monster Mash). That rule spans the whole stroke, while ours rises over `reach` only, so the citation supports the shape of the shoulder, not the numbers. |
| `reach` | 12 mm | Run at `z_edge` 2.4: both 9 and 12 mm passed every scored row. With 12 mm every row sits inside the measured range with no slack used. The first pair tried (`reach` 10, `z_edge` 3.2) passed d = 0.5, 1 and 2 mm only on the 0.5 mm slack (for example 8.23 against 6.7 to 8.1). |
| `z_top` | 14.75 mm | the middle of the measured 14 to 15.5 mm plateau |
| `z_edge` | 2.4 mm | The half-depth of the flat band at the outline. It sits under the measured 2.6 to 3.8 mm because the profile is vertical there, so any sample bin at "0 mm" reads higher than `z_edge`. How that row was sampled is not known (section 7). The least grounded value. |

These values were fitted to the same seven measured ranges that the check in section 5 uses. So passing that check shows the formula *can* match the target; it does not prove these values are the only fit.

**The rule not picked as the base.** The square root of a Poisson solve ([Baran and Lehtinen 2009](https://www.alecjacobson.com/weblog/media/notes-on-inflating-curves-2009-baran.pdf); also used by [Monster Mash](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-dvoroznak-tog-mm-paper.pdf)) is smoother, but its peak grows with stroke width. On a long straight stroke the peak is √2 times the half-width. With one fixed scale, the wider "L" failed every scored row and peaked at 18.15 mm against the measured 14 to 15.5 mm. The distance rule keeps the top flat at any width. Open question 2 keeps a capped Poisson term as a possible add-on.

**The distance rule's known defect.** A distance field has a crease along the medial axis (Baran and Lehtinen). With a flat top, the crease is hidden wherever the stroke's half-width is more than `reach`, because the profile is flat there. It shows where a stroke is narrower than about `2 × reach`: the apex of "A", the fork of "Y", the tips of "E" and "F". The proof of concept's crease measure (the largest change of slope, 2 mm or more in) was higher for the distance rule than for the Poisson one on every glyph. That measure also picks up the profile's own curvature, so it is a hint, not proof. Fix: blur `H` with a small Gaussian (numpy convolution) before meshing. The blur width is a bet, set in the first prototype by looking at the render (section 4).

### 3.3 The 3D field

The letter's frame: `x` across, `y` up the letter, `z` front to back (depth). With `s(x, y)` the signed distance to the outline (negative inside):

- Body: `F_body = max(|z| − H(x, y), s)`.
- Seam ridge: a tube along the outline in the mid-plane, `F_seam = sqrt(max(s, 0)² + z²) − r_seam`, crimped by `r_seam · (1 + c · cos(2π · u / λ_crimp))`, where `u` is the arc length to the nearest outline point.
- Wrinkles: add `a_w · exp(−d / ℓ_w) · cos(2π · u / λ_w)` to `H`, so bands run across the seam and fade inward. Real foil balloons crimp most near the rim ([Mylar balloon geometry](https://en.wikipedia.org/wiki/Mylar_balloon_(geometry))). I found no wrinkle wavelength I could read in full, so `λ_w`, `a_w` and `ℓ_w` are bets picked by eye.
- Shape: `F = min(F_body, F_seam)`, a union with no boolean.
- Standing foot: `F = max(F, (y_min + c_foot) − y)`, a flat cut `c_foot` above the glyph's lowest point.
- Halves: `F_front = max(F, −z)`, `F_back = max(F, z)`.

The arc length `u` comes free from the distance step: keep the index of the nearest segment, and look up its running length.

Starting value: `c_foot = 3 mm`. With the profile above, a cut 2 to 4 mm up gives a contact patch 18.5 to 23.2 mm deep; 3 mm gives 21.1 mm. The measured patch is 18 to 25 mm deep ([research, Q3](../research/balloon-letters-a.md#q3-printability)).

Seam, crimp and wrinkle starting values are bets, not defaults. Each would be registered as a calibration bet before it becomes one (bikar generates the bet register).

| Knob | Starting value | Why this value |
|---|---|---|
| `r_seam` | 1.5 mm | gives a ridge about 3 mm tall, near the measured 2.6 to 3.8 mm half-depth at the outline. `z_edge` leans on the same measured row, so the two are not independent. |
| crimp `c`, `λ_crimp` | 0.25, 3 mm | a visible ripple a few nozzle widths long; by eye |
| wrinkles `a_w`, `ℓ_w`, `λ_w` | 0.6 mm, 4 mm, 12 mm | under the 0.4 mm nozzle would vanish; by eye |
| blur | 0.75 mm | enough to soften a one-cell crease; by eye |

### 3.4 Mesh

Sample `F` on a 0.2 mm grid. A 100 × 90 × 40 mm box is about 45 million points; float32 is about 180 MB. Run marching cubes from scikit-image through `uv run --with scikit-image`. The repo already runs a package this way (`uv run --with pymeshlab` in the blender-mesh skill). Then run admesh and `BambuStudio --info`, as the blender-mesh skill does for every part. If the mesh is too big, thin it with the skill's `thin.py`.

If scikit-image may not be used, the fallback is surface nets in numpy: about 80 lines, no lookup tables. It is a fallback because it is our own code for a standard algorithm.

## 4. First prototype: one "L"

1. Export Fredoka "L" with `offset(r=4)`, size 70, to SVG (done once in the proof of concept).
2. Run `tools/balloon_profile.py` on it: profile check passes (done, section 5).
3. Extend the tool into a mesher: field, seam, foot, marching cubes, STL. Keep it under `tools/` until it earns a skill.
4. Make three STLs: standing whole, front half, back half.
5. Render each and look at it beside a photo of a real foil letter. Tune the blur, crimp and wrinkles by eye. Fix the bets.
6. Check with admesh and `BambuStudio --info`: one part, no open edges.
7. Slice both ways in Bambu Studio (X2D, 0.4 nozzle): the standing whole with tree supports at 30°, and the two halves with none, with variable layer height (Adaptive about 0.8, Smooth radius 5, from [the hats research](../research/smooth-curved-prints-consolidated.md)). Record time and grams. Both go on one plate, so Omar compares face finish against support scars and the glue line.
8. Put the plate on a review page (`prioritize-prints`) for Omar's approval before anything prints.

Then the names: "YARA" and "LANA" need Y, A, R, L, N. The "A" counter is the risk (section 3.1). The "Y" passes the first balance estimate (section 5).

## 5. Checks

**Validator:** `tools/balloon_profile.py <glyph.svg>` prints the median half-depth at d = 0.5, 1, 2, 3, 4 and 6 mm and at the stroke centre. Each must sit inside the measured range, with 0.5 mm of slack. The d = 0 row prints as INFO and is not scored, because the median in its bin depends on where the grid falls.

What this check can and cannot show: on the distance rule, depth *is* the formula of `d`, so the medians give the formula back. It confirms the knob values and the code; it cannot catch the rule's own faults. The real check samples the **meshed STL**, after the blur, seam and wrinkles, with the same tool reading depth from the mesh. That reader is part of the mesher work (section 4).

PASS: the offset "L" with the starting values (`reach` 12, `z_edge` 2.4). All seven scored rows sit inside the measured range: d = 0.5 reads 5.93 against 5.4 to 6.8, d = 2 reads 9.23 against 8.4 to 10.1, and the centre reads 14.75 against 14.0 to 15.5 (proof-of-concept run, 2026-12-19).

FAIL: the same offset "L" under the Poisson rule with one fixed scale (`--poisson-k 0.738`). Every scored row fails, for example the centre reads 18.15 against 14.0 to 15.5. This is the hard case: the wider stroke, where a width-blind check would have passed the narrower "L".

**Validator:** the standing STL is one closed solid whose foot matches the target. `BambuStudio --info` reports one part and no open edges. The flat patch on the bed is 18 to 25 mm deep (front to back). The centre of mass, seen from the front, lies over the patch with at least 5 mm to spare on each side.

PASS: the offset "L": patch 21.1 mm deep and 57.0 mm long, centre of mass 18.7 mm in from the nearer end. The "Y" also passes: patch 18.8 mm long, centre of mass 9.3 mm in. (A first estimate from the depth map, not yet from a mesh.)

FAIL: the offset "F": patch 21.5 mm long, centre of mass 2.6 mm *outside* it, so the letter tips forward over its arms. "P" (4.4 mm outside) and "4" (3.4 mm outside) fail too, and "7" passes the patch but has only 3.9 mm to spare. These are the letters the bought set nudges (F, P, 4 and 7, brief). The same estimate found them with no hint, which is some evidence the check measures the right thing.

## 6. Options

### 6.1 How to make the shape

| Option | What it is | Pros | Cons | Implications |
|---|---|---|---|---|
| **A. Python distance field + marching cubes (recommended)** | Section 3 | Matches the measured profile. One formula a knob. Seam, wrinkles, foot and halves are each one `min` or `max`. No boolean union. Repeatable. | New code (a few hundred lines). Needs scikit-image through `uv`, or our own surface nets. Meshes are large before thinning. | A new tool under `tools/`. It lives outside bikar, so the Lab cannot drive it, the same as OpenSCAD sources today. |
| B. bikar height-field kernel | The coaster kernel draws one half as a height field on a flat base | Watertight by construction. In the DSL. | The outline is stepped at the grid pitch. No letter fill in the kernel yet. Halves only: no standing whole, no seam ridge around the middle. | Kernel work in bikar first. Fits if letters are later wanted in the Coaster Lab. |
| C. Blender cloth pressure | Inflate a flat letter as cloth | Wrinkles come from physics. | Not repeatable. Forum posts report letters that inflate unevenly and do not collide [snippet]. Slow. Hard to hold a measured profile. | A look reference, not a production path. |
| D. OpenSCAD stacked offsets | The slice at depth z is the glyph inset by the inverse profile | All in OpenSCAD, which we already use. | Terraces unless slices are very thin. One CGAL union a slice is slow in 2021.01. No wrinkles. | Fine for a quick look, poor for the finished surface. |
| E. Two height fields on a fitted triangle mesh (Monster Mash style) | Triangulate the glyph, lift vertices by ±H | An exact outline, a light mesh. | Needs a constrained triangulation (no scipy here; Blender could give one). The seam ridge and the foot need extra mesh surgery. | More code for a lighter mesh. Worth it only if marching-cubes meshes prove too heavy. |

### 6.2 How to print it

| Option | Pros | Cons | Implications |
|---|---|---|---|
| Two halves, split at the seam | No supports. No support scars. The glue line hides in the seam ridge. One half is also the lie-flat product. | The face prints as a top surface: the flat plateau gets top-fill lines, and the shoulders get layer rings. Gluing; two parts a letter. | Needs an alignment aid (two small pins and holes in the seam face, sized with the fit-gap bet in the bet register). The join strength is untested. Variable layer height softens the rings but cannot remove the top-fill lines. |
| Standing, whole | One piece. The face is a wall, so it shows only fine layer lines. The bought set prints this way, so it is known to work. | Tree supports on every downward edge. With the starting profile, the surface is under 30° from horizontal for the first 1.7 mm up from the seam, which covers 17.4 mm of the letter's 29.5 mm depth, including a flat ceiling 4.8 mm wide at the seam itself (research, Q3). Support scars there. About 10 h for four letters at 0.16 mm (bought set). | Most support where it shows: under arms and the bottom of bowls. F, P and 4 need a wider foot or they tip (section 5). |
| Lying flat, one half | No supports, no glue, fastest. | Flat back. Does not stand. The face is a top surface, as for the halves. | The same file as one half; costs nothing extra to offer. |

**Pick by printing.** The trade is face finish against support scars and glue, which a picture will not settle (quality over efficiency, CLAUDE.md). The first plate prints the "L" both ways, at the same profile, for Omar to judge in the hand.

**Transfer note (K10).** The 30° support figure transfers because it is the same slicer default on the same printer. The profile numbers are in millimetres for a letter 86.6 mm tall. They do not transfer to the 38 mm keychain or the 51 mm magnet size as they are. Scale every length (reach, z_top, z_edge, seam, wrinkles, foot cut) by the height ratio, and then check the seam and wrinkles against the 0.4 mm nozzle: below about one nozzle width they will not print.

## 7. Open questions

1. **How was "0 mm" sampled?** The profile is vertical at the outline, so the half-depth there depends on the sampling bin. We need the bin the coordinator used before `z_edge` is more than a guess.
2. **Why are the bought letters 35.9 mm deep, when our plateau gives 29.5 mm?** Either a few wide spots bulge (the Poisson rule puts the wide "L" centre at 18.15 mm half-depth, which is 36.3 mm total), or the depth comes from the seam ridge or the wrinkles. A real balloon is puffier where it is wider. If Omar wants that look, blend in a capped Poisson term. The median profile alone cannot tell.
3. **Which Fredoka weight did OpenSCAD use, and how do we fatten the strokes without closing counters?** The variable font may give the default instance, not Bold. A 4 mm offset closes the "A" counter. Pin the weight (bikar's bake script takes `--axis wght=700`) and use a smaller offset, or offset only the outside contour. Should an "A" balloon keep its hole at all? Real foil "A" balloons are made both ways; this is a look call for Omar.
4. **Glue and alignment for the halves.** Which glue, and do pins in the seam face show through the ridge?
5. **How do F, P, 4 and 7 stand?** The first balance estimate tips F, P and 4. Options: widen the foot under the stem, lean the letter back, or add a clear stand. The mesher's centre-of-mass check confirms the numbers from a real mesh.
6. **Selling.** OFL makes the shapes ours (FAQ 1.1.1). Selling them is assumed, not confirmed; it is Omar's call with a lawyer.
