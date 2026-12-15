---
date: 2026-12-15
produced-by: researcher B subagent (Claude Opus 5.5), one of two independent researchers on smooth curved hat prints; web search and fetch, no repo edits, nothing printed or sliced
feeds:
  - '[[smooth-curved-prints-consolidated]]'
---

# Smooth curved prints on Bambu: rounding the mesh, then slicer and printer settings (researcher B)

Scope: LDraw minifigure hats scaled 2-3x (about 30-46 mm wide), domes at 16 flat faces per turn, printed upright and solid in black PLA on a Bambu Lab X2D (0.4 mm nozzle), sliced in Bambu Studio. Date of research: 2026-12-15.

Fetch status. Every source below is marked **[fetched]** (I read the page) or **[snippet]** (I only saw a search-result summary). Pages on wiki.bambulab.com returned HTTP 402 to the fetch tool, and docs.blender.org returned HTTP 403. So every Bambu-wiki claim below rests on a snippet. Each one is flagged where it carries weight. The pivot claims are backed by a fetched forum thread or the OrcaSlicer wiki where possible. A curl retry of the Bambu wiki was refused by the session's permission check, and I did not try other ways round it.

---

## Q1. At what facet size do flat faces stop being visible on an FDM print at 0.4 mm nozzle and 0.12-0.2 mm layers?

### Takeaway
No source gives a measured visibility threshold. Geometry and the STL-export guidance agree on the answer, though. On the current hats, each flat face sits about 0.3-0.45 mm off the true curve (one nozzle width), with a 22.5° fold between faces. That is far above anything the printer smooths out. At 48 or more segments per turn, or a chord deviation of about 0.01-0.05 mm, the mesh error drops well below one layer height (0.12-0.2 mm) and the 0.4 mm line width. From that point the printer, not the mesh, sets how smooth the surface is.

### Cited Findings
- Hubs recommends an STL chord height (the most a flat face may sit off the true surface) of "1/20th of the 3D printing layer thickness", never below 0.001 mm, with a 15° angular tolerance. Its rule of thumb is "0.001 mm chord height and 15° angular tolerance". It says too coarse an export leaves "visible triangles on its surface when it is printed", and that past some point finer export adds nothing because "most common 3D printers are not able to reproduce such a high level of detail". It gives **no** measured threshold. — [Hubs STL guide](https://hubs.com/knowledge-base/3d-printing-stl-files-step-step-guide) **[fetched]**
- Markforged says the most common STL problem is files "too coarse", with large facets clearly visible on low-resolution files. — [Markforged blog](https://markforged.com/resources/blog/how-to-create-high-quality-stl-files-for-3d-prints) **[snippet]**
- CAD STL exporters control facet size with two parameters, chord height (deviation) and angle. — [Hubs](https://hubs.com/knowledge-base/3d-printing-stl-files-step-step-guide) **[fetched]**
- The slicer passes facets through as they are. Bambu Studio's Precision > Resolution default is **0.012 mm** (one X1C user raised it from 0.012 to 0.02 and 0.03). The default is so fine that the slicer keeps every facet of the STL. — [Bambu forum, round objects, May 2024](https://forum.bambulab.com/t/continued-problem-with-quality-on-round-objects/8714/17) **[fetched]**. A MakerWorld post cites "0.12 mm", which is probably a typo. — [MakerWorld post](https://makerworld.com/en/community/post/402953) **[snippet]**
- Forum consensus: "what you see is what you will get". A low-poly STL prints low-poly, and the fix is in the source file. — [Bambu forum "Smoothing out model in slicer"](https://forum.bambulab.com/t/smoothing-out-model-in-slicer/27755) **[fetched]**
- A counter-observation: a user on an X2D-era firmware said a torus cutout that looked low-poly in the slicer printed smooth. This is one anecdote with no comparison print. — [Bambu forum, X2D curve planning, 2026-05-14](https://forum.bambulab.com/t/x2d-curve-planning-much-slower-compared-to-arc-fitting/252200) **[fetched]**

### Inferences
- **The geometry, worked out by me and not taken from a source.** For an n-sided polygon of radius r, each flat face sits up to s = r·(1 − cos(π/n)) off the circle. Each face is 2r·sin(π/n) long, and the fold between faces is 360°/n.
  - n = 16 (current three.js export): s ≈ 0.0192·r. For dome radii of 15-23 mm, the deviation is **0.29-0.44 mm**, the faces are **5.9-9.0 mm long**, and each fold is **22.5°**. The error is about one line width (0.4 mm) and 2-3 layer heights, so it prints as clear flats. This matches "faceted, blocky".
  - n = 48 (LDraw 48-sided primitives): s ≈ 0.00214·r → **0.03-0.05 mm**, with 7.5° folds. That is below a quarter of a 0.12 mm layer, so it should mostly vanish under the layer lines.
  - n = 96 or more, or subdivision level 2 or more on the 16-gon: s ≲ 0.012 mm, which matches Bambu Studio's default resolution. Going finer than this buys nothing, because the slicer simplifies to about 0.012 mm anyway.
- A working target is a chord deviation of **≤ 0.02-0.05 mm** and a fold of **≤ about 5-8°** between faces. The Hubs figure of 1/20 of a layer (0.006-0.01 mm) is a conservative upper bound for "never visible". Above about 0.1 mm (most of a layer), flats will show.
- On a dome, the fold angle may matter more than the deviation. Glossy black PLA reflects light sharply, so a 22.5° fold reads as a crisp highlight line even where the deviation is small (see Q2, filament).
- The 16-per-turn faceting runs along the *vertical* direction of the dome as well as around it. Layer lines blur facets on side walls, but they cannot hide the steps between dome rings, which show up as uneven layer widths on the top.

### Gaps
- I found no controlled test (for example a print of 8, 16, 32, 64 and 128-segment cylinders photographed side by side) that names a visibility threshold for a 0.4 mm nozzle. The numbers above are worked out, not measured. A Printables "Fusion 360 export settings surface quality test" model exists, but I did not open it: [Printables 357096](https://www.printables.com/model/357096-fusion-360-export-settings-surface-quality-test) **[snippet: title only]**.

---

## Q2. Which Bambu Studio settings matter most for a smooth dome top (where layer stepping is worst), and which are myths?

### Takeaway
The settings that matter most for a dome top are **variable (adaptive) layer height with Smooth**, plus lowering the minimum layer height. After those come the outer-wall and top-surface settings: one wall on top surfaces, a concentric top pattern, and even line speeds. Arc fitting and raising "Resolution" are myths for this problem. Arc fitting only compresses the G-code, and raising Resolution blurs sharp edges and can distort layers. Ironing does not work on a curved top. Matte filament hides layer lines better than glossy or silk. Fuzzy skin hides facets only by texturing the whole wall.

### Cited Findings

**Variable / adaptive layer height (the main lever for a dome top)**
- The Bambu wiki says variable layer height targets the stair-stepping that uniform layers leave on sloped and domed surfaces. "Smooth" blends the changes between layers, and the "radius" is the width of the Gaussian filter (a smoothing window). — [Bambu wiki, adaptive layer height](https://wiki.bambulab.com/en/software/bambu-studio/adaptive-layer-height) **[snippet only, HTTP 402 on fetch]**
- A dome-top case (H2-series forum, Bambu Studio 2.7.1.57, June 2026). The owner's rough dome top "was solved by engaging … adaptive layer [height]", but no values were posted. Other advice in the thread: a quality/speed slider around 0.75-0.85 with Smooth Radius 5 (Ulade); the slider fully to quality and the radius fully right (mltriebe); a lower *minimum* layer height in the printer's extruder settings, tested down to 0.03 mm and usually 0.04 mm (EnoTheThracian, "will significantly improve Silk appearance at the cost of print time"); manual editing by clicking the layer-height gutter; even line speeds; a concentric pattern; checking "Only one wall on top surface" and its threshold. — [Bambu forum "Dome print 260624"](https://forum.bambulab.com/t/dome-print-260624/255677) **[fetched]**
- Prusa's explanation of the same algorithm (Bambu Studio and Orca come from PrusaSlicer): the Quality/Speed slider changes "the ratio of small and tall layers"; "a bigger radius will smooth the curve more", and Smooth can be pressed again and again; "Keep min" stops smoothing from raising the thinnest layers. — [Prusa KB, variable layer height](https://help.prusa3d.com/article/variable-layer-height-function_1750) **[fetched]**
- One forum user said the Bambu wiki is weak on the radius setting and pointed to the Prusa KB instead. — [Bambu forum](https://forum.bambulab.com/t/adaptive-layer-high-explanation/10083) **[snippet]**

**Arc fitting (G2/G3) and curve planning: a myth for this problem**
- OrcaSlicer wiki: arc fitting swaps short G1 moves for G2/G3 arcs, mainly to shrink the G-code; "it is not a feature to improve print quality." It cannot run together with extrusion rate smoothing. Options: Disabled / Enabled / Sparse infill only. — [OrcaSlicer wiki, precision](https://www.orcaslicer.com/wiki/print_settings/quality/quality_settings_precision) **[fetched]**. An older copy of the same page reportedly said it *can* improve quality on curves, so the two versions conflict. — **[snippet, via search summary]**
- Bambu wiki: the arc-fitting tolerance equals the Resolution setting. Fitting fails on low-accuracy meshes or a small Resolution. Raising Resolution to force arcs on low-accuracy models can cause "significant misalignments between layers, or even cause the model to be completely distorted". Recommended: import STEP and keep the default resolution. — [Bambu wiki, arc move](https://wiki.bambulab.com/en/software/bambu-studio/acr-move) **[snippet only, HTTP 402]**
- **X2D-specific (2026):** in May 2026, Bambu Studio and the X2D firmware switched to "curve planning" by default, and the slicer disables arc fitting when curve planning is detected. Users report much slower prints, mostly in gyroid infill (+3 h on one job). A poster says "Arc fitting is just done for gcode compression, and is effectively lossy." Nobody in the thread measured a quality difference. The same change appeared on an H2C beta firmware (2026-05-28), and there was no wiki page for it at the time. — [Bambu forum, X2D curve planning vs arc fitting](https://forum.bambulab.com/t/x2d-curve-planning-much-slower-compared-to-arc-fitting/252200) **[fetched]**; see also [Curve Planning silently turns off Arc Fitting](https://forum.bambulab.com/t/curve-planning-silently-turns-off-arc-fitting-in-bambu-studio/253630) **[snippet]**, [Arc fitting on H2S on or off](https://forum.bambulab.com/t/arc-fitting-on-h2s-on-or-off-studio-warns-to-disable-but-its-on-by-default/252893) **[snippet]**, and the Bambu wiki page "advanced path generation engine" for H2 ([link](https://wiki.bambulab.com/en/h2/software/bambu-suite/manual/advanced-path-generation-engine)) **[title only, not read]**.
- Arc fitting made things *worse* on large cylinders: on X1C printers, 80 mm cylinders from STEP showed wall ripples and the printer stuttered on circular moves. Turning arc fitting off cut the ripples a lot. Raising resolution (0.012 → 0.03) did not help. Scarf seam made no difference. — [Bambu forum, round objects, 2024-05-16](https://forum.bambulab.com/t/continued-problem-with-quality-on-round-objects/8714/17) **[fetched]**

**Raising Resolution to "round off" a low-poly mesh: a partial myth**
- One user (2023) suggested raising the resolution "until you get a clean smooth surface in sliced preview", and noted it won't help with very large polygons. Another warned it "will soften sharp features". The thread agreed the real fix is a better source mesh. — [Bambu forum "Smoothing out model in slicer"](https://forum.bambulab.com/t/smoothing-out-model-in-slicer/27755) **[fetched]**

**Ironing: does not work on domes**
- Bambu wiki: ironing only works when the top surface is flat. On a curved top it "will not be able to smooth out the lines between layers". — [Bambu wiki, ironing](https://wiki.bambulab.com/en/software/bambu-studio/parameter/ironing) **[snippet only]**
- On slanted parts, Bambu Studio may treat every layer as a top surface and iron each one. — [Bambu forum](https://forum.bambulab.com/t/how-to-make-multiple-top-surfaces-smooth/28843) **[snippet]**

**Seam, scarf seam, wall order**
- Scarf seams have been in Bambu Studio since 1.9, and smart seam selection decides when to apply them. Wall order options are outer/inner, inner/outer and inner/outer/inner. Inner/outer is the default and better for overhangs. Outer-first can make seams more obvious. — [Bambu wiki, Seam](https://wiki.bambulab.com/en/software/bambu-studio/Seam) **[snippet only]**
- Bambu Studio exposes fewer scarf options than OrcaSlicer (forum, February 2026). — [Bambu forum](https://forum.bambulab.com/t/limited-settings-for-scarf-seam-in-bambu-studio-cpmpared-to-orca-slicer/233445) **[snippet]**. In Orca, conditional scarf keeps a normal seam at corners sharper than 155° by default. — [OrcaSlicer wiki, seam](https://www.orcaslicer.com/wiki/print%5Fsettings/quality/quality_settings_seam.html) **[snippet]**
- Precise wall (Orca): with inner/outer order, it sets the overlap between the outer wall and the next wall to zero, so the outer wall is not pushed outward, for better dimensional accuracy and layer consistency. — [OrcaSlicer wiki, precision](https://www.orcaslicer.com/wiki/print_settings/quality/quality_settings_precision) **[fetched]**

**Top-surface settings**
- A MakerWorld guide prefers a narrower top-surface line width. It also lists top-surface speed, flow and pattern as settings to tune. — [MakerWorld 2083080](https://makerworld.com/models/2083080) **[snippet]**
- More top layers are needed at fine layer heights to avoid pillowing. — [all3dp miniatures guide](https://all3dp.com/2/3d-printed-miniatures-tips-tricks/) **[snippet]**

**Fuzzy skin: hides facets by texturing everything**
- Fuzzy skin "randomly perturbs the wall path to produce a deliberately rough, matte appearance". Its modes are Contour / Hole / Painted only / All walls, and it is off by default. Keep the thickness at or below the outer-wall line width. It "increases print time and affects dimensional accuracy". The page says nothing about top surfaces, and it is applied to walls. — [OrcaSlicer wiki, fuzzy skin](https://www.orcaslicer.com/wiki/print_settings/others/others_settings_fuzzy_skin) **[fetched]**

**Filament: black, matte, glossy**
- Retailer and vendor blogs agree that matte PLA hides layer lines, because mineral fillers scatter light. Glossy PLA shows lines on curves, and silk usually makes them more visible (one Snapmaker article claims the opposite). Matte does not remove lines under low raking light. Matte black reads like satin paint. Lighter colours hide line shadows better. — [Siddament](https://siddament.com.au/blogs/filament-guide-au/matte-vs-silk-pla), [Zbotic](https://zbotic.in/silk-pla-vs-matte-pla-filament-which-finish-looks-better/), [Snapmaker](https://www.snapmaker.com/blog/pla-matte-vs-basic/), [Evetech](https://evezone.evetech.co.za/deep-dives/best-matte-pla-for-hiding-layer-lines-on-display-models) — all **[snippet]**, and all vendor sources with commercial bias.
- The dome thread notes that silk filament is prone to an uneven finish. — [Bambu forum dome print](https://forum.bambulab.com/t/dome-print-260624/255677) **[fetched]**

**X2D hardware**
- X2D: two 0.4 mm hardened nozzles. The main nozzle is direct drive, up to 1000 mm/s and 20,000 mm/s². The second nozzle is Bowden-fed at about 200 mm/s. An optional Vision Encoder is sold for 50 µm motion accuracy. — [Bambu blog launch post](https://blog.bambulab.com/xcellence-made-simple-bambu-lab-presents-the-x2d/), [Tom's Hardware review](https://www.tomshardware.com/3d-printing/bambu-lab-x2d-review), [printer-hub review](https://printer-hub.ru/en/posts/bambu-lab-x2d-review) — all **[snippet]**.

### Inferences
- **Order of impact for these hats:** (1) fix the mesh (Q3); nothing in the slicer turns 0.4 mm flats back into a curve. (2) Turn on variable layer height with Adaptive and Smooth, and lower the minimum layer height to about 0.04-0.06 mm, so the near-flat top of each dome gets thin layers. (3) Print outer walls slowly and evenly. Use one wall on top surfaces with a concentric top pattern, so the top does not show a crosshatch. (4) Prefer matte black over glossy black.
- **Myths and low value here:** arc fitting / G2-G3 (compression only; on the X2D it is replaced by curve planning anyway); raising Resolution (blurs brims and can misalign layers); ironing (curved tops); scarf seam (only affects where the seam sits, not facets); fuzzy skin (hides facets by roughening the surface, which is against a "smooth" goal and does not reach top surfaces).
- On why arc fitting can't help: with a tolerance of 0.012 mm, a 16-gon whose faces sit 0.3-0.45 mm off the circle will not be fitted to an arc. To make the fit pass, the tolerance would have to be raised about 30 times, and the wiki warns that this distorts layers.
- Precise Z height, elephant-foot compensation and hole compensation do not affect facets.

### Gaps
- The Bambu wiki pages (arc move, adaptive layer height, ironing, seam, quality advanced settings) could not be fetched (HTTP 402). Their claims rest on snippets. The fetched OrcaSlicer wiki and forum threads back the same points.
- I found no documentation of what X2D "curve planning" does to surface quality, and no test of outer-wall speed or acceleration on curved walls of small parts on Bambu printers.
- No controlled test of matte vs glossy *black* PLA on facet visibility was found. The filament claims rest on vendor-blog snippets.
- I did not check whether the minimum layer height setting is in the printer profile (Extruder > Min layer height) under the same name in the current Bambu Studio (2.7.x). The forum calls it "Extruder device settings".

---

## Q3. What is the standard way modellers smooth a low-poly mesh for printing while keeping sharp edges?

### Takeaway
The standard method is Catmull-Clark subdivision (Blender's Subdivision Surface modifier) with **edge creases** or supporting edge loops on the edges that must stay sharp. This is the method already shown to work on the cap, top hat and bowler. Plain Laplacian smoothing shrinks the shape. **Taubin (λ/μ) smoothing** is the standard non-shrinking choice for dense or voxel meshes. Best of all, though, is to rebuild the mesh from the true geometry at a higher segment count, either with LDraw 48-sided primitives or with parametric $fn-style resolution.

### Cited Findings
- Taubin smoothing takes a positive λ step, then a negative μ step, each iteration, which cancels the shrinkage of Laplacian smoothing. λ > 0, μ < 0, |μ| > λ. Typical defaults are λ = 0.330, μ = −0.331, 50 iterations (CMU SmoothMesh). The Rvcg R package (built on VCGlib, MeshLab's library) uses λ = 0.5, μ = −0.53, and says it fixes the Taubin parameters to MeshLab's defaults "because they appear least distorting". Setting μ = 0 gives plain Laplacian smoothing. — [CMU SmoothMesh](https://www.cs.cmu.edu/~vmr/software/meshtoolbox/executables/SmoothMesh.html), [Rvcg vcgSmooth](https://search.r-project.org/CRAN/refmans/Rvcg/html/vcgSmooth.html), [OpenFOAM lambda-mu smooth](https://doc.openfoam.com/2606/tools/pre-processing/surface/surfaceLambdaMuSmooth), [Cignoni smoothing slides (VCG/MeshLab author)](https://vcg.isti.cnr.it/~cignoni/GMP2324/PDF/GP2324_14_Smoothing.pdf) — all **[snippet]**.
- Forum advice for faceted prints is to fix the source. Raise the polygon or subdivision level in the original CAD tool, or export STEP so the slicer gets true curves. "You can't go back to parametric from an STL." A 2025 user found that saving as STEP "cured the problem". — [Bambu forum](https://forum.bambulab.com/t/smoothing-out-model-in-slicer/27755) **[fetched]**
- The Bambu wiki recommends importing STEP and keeping the default resolution, so more detail survives and more arcs get fitted. — [Bambu wiki arc move](https://wiki.bambulab.com/en/software/bambu-studio/acr-move) **[snippet only]**
- Note the trade-off: STEP import on X1C gave ripples on large cylinders, while STL was clean but faceted. — [Bambu forum, round objects](https://forum.bambulab.com/t/continued-problem-with-quality-on-round-objects/8714/17) **[fetched]**

### Inferences
- **For the three hats subdivision already handles (cap, top hat, bowler):** keep Catmull-Clark at level 2 with edges above 35° creased. A 16-gon at level 2 gives about 64 segments per turn, putting the error at about 0.02-0.03 mm, which is below what the printer can show (Q1). The roughly 3% volume loss is the known shrink of an approximating subdivision scheme. Creases (crease weight 1.0) stop it at the brim. That is the standard practice; no extra tooling is needed.
- **For the three hats that need voxel repair first (too dense to subdivide):** options in standard order:
  1. **Fix the source, not the voxel result.** Rebuild the LDraw parts with higher-resolution primitives (the 48-sided `48\` primitives) before conversion, or raise the curve segments in the three.js loader. Then repair only the non-manifold seams with a light tool (Blender 3D-Print Toolbox "Make Manifold", or merge-by-distance), not a full voxel remesh.
  2. **Voxel remesh, then quad remesh or decimate, then subdivide.** Bring the dense voxel mesh down to a few thousand faces with a remesher that follows curvature (Blender QuadriFlow, Instant Meshes, or Blender Decimate on "Planar" with an angle limit, which keeps creases and merges flat areas). Then crease the brim and subdivide as for the other three.
  3. **Taubin smoothing in place** (MeshLab "Taubin Smooth", λ 0.5, μ −0.53, 10-50 steps) instead of Laplacian. It removes high-frequency stair steps without the shrinkage that defeated the earlier Laplacian attempt. Sharp edges must be masked or selection-limited, or they will round too.
- The earlier finding that "voxel remesh + Laplacian did not remove facets" fits the theory. A voxel remesh fine enough to keep 0.3 mm flats keeps them as low-frequency shape, and Laplacian smoothing strong enough to remove them shrinks everything. Taubin or subdivision of a decimated cage is the standard fix.
- OpenSCAD equivalents, if any hat is rebuilt parametrically: `$fn` sets a fixed segment count. `$fa` (minimum angle) and `$fs` (minimum segment length) set an adaptive one. From Q1, a target of `$fa ≈ 3-5`, `$fs ≈ 0.2-0.4` stays under 0.05 mm deviation at hat radii. This is my reasoning only; see Gaps.

### Gaps
- The Blender manual (Subdivision Surface: creases, "Use Limit Surface", "Keep Corners") returned HTTP 403, so the crease and shrinkage behaviour above comes from general knowledge and the owner's own test, not a fetched page.
- MeshLab's own filter docs were not fetched. Its Taubin defaults are inferred from Rvcg's statement (snippet).
- No source was found or fetched for Instant Meshes, QuadriFlow, Blender Decimate "Planar", or OpenSCAD `$fn/$fa/$fs` defaults (the OpenSCAD docs give `$fa = 12`, `$fs = 2` as defaults from memory; this is not verified here). These are named as standard tools but not cited.

---

## Q4. What do makers of printed minifigure-style or toy figures at 2-4x scale do to get a clean finish?

### Takeaway
Makers rely on fine layers (0.08-0.12 mm on a 0.4 mm nozzle), orientation that keeps the most visible curve off the near-horizontal stair-step zone, matte filament, and sometimes a coat of filler or primer. A brick-style minifigure listing on MakerWorld uses 0.12 mm layers at 0.4 mm. Resin is the usual answer when FDM is not smooth enough. I found no source on scaling LDraw meshes specifically.

### Cited Findings
- Miniature guides recommend 0.08-0.12 mm layers for minis. Forum users report 0.08-0.16 mm on a 0.4 mm nozzle, and some go to 0.05 mm. A 0.2 mm nozzle is an option for finer detail. More top layers are needed at fine layers. — [all3dp miniatures guide](https://all3dp.com/2/3d-printed-miniatures-tips-tricks/), [3dprinterly](https://3dprinterly.com/how-to-3d-print-miniatures-on-an-fdm-3d-printer-9-steps/) — **[snippet]**
- A brick-style minifigure model on MakerWorld recommends 0.12 mm layers, a 0.4 mm nozzle, 10-20% infill, and supports only where needed. — [MakerWorld 2540192 "Classic brick style minifigure"](https://makerworld.com/de/models/2540192-classic-brick-style-minifigure) **[snippet]**
- Orientation changes which surfaces show layer lines. Tilting a figure is common. — [all3dp](https://all3dp.com/2/3d-printed-miniatures-tips-tricks/) **[snippet]**
- Post-processing: liquid coatings (for example a filler or resin coat) fill layer lines and leave a hard, smooth surface. — [Hackaday visual finishing guide](https://hackaday.com/2017/11/15/visual-3d-print-finishing-guide) **[snippet]**
- Resin gives better detail and smoothness than FDM for figures. — [3dsourced FDM miniatures guide](https://www.3dsourced.com/guides/fdm-3d-printing-miniatures-guide/) **[snippet]**

### Inferences
- For 30-46 mm hats, upright printing puts the dome crown in the worst stair-step zone (near-horizontal). Variable layer height (Q2) is the slicer fix. Tilting is the orientation fix, but it trades a smooth crown for support marks and a seam line on the brim, so upright plus VLH is probably the better default for display hats.
- The likely finished recipe for a display hat is: mesh rounded to ≤ 0.05 mm deviation, 0.12 mm base layer with VLH down to about 0.06 mm at the crown, matte black PLA, and slow outer walls. An optional matte clear or primer coat goes further.

### Gaps
- I found no write-up specific to printing *scaled LDraw* hats or minifig accessories at 2-4x on Bambu printers. The minifigure-specific evidence is one MakerWorld listing seen as a snippet.
- No Reddit r/BambuLab or YouTube test summaries were fetched (I stopped at the tool-call budget). A claim about community test results would need that follow-up.
