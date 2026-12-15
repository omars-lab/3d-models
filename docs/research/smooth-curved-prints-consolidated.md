---
date: 2026-12-15
feeds:
  - '[[brick-figure-design]]'
---

<!--
  Provenance: consolidated by a checker agent from smooth-curved-prints-research-a.md and
  smooth-curved-prints-research-b.md (two independent researchers), 2026-12-15. Asked by Omar:
  "did we do /deep-research on rounding techniques, especially on bambu machines".
-->

# Round the mesh first, then thin the crown

The hats look faceted because the mesh is faceted. No slicer setting changes that. At 2x to 3x scale, each of the 16 flat faces per turn sits about 0.3 to 0.45 mm off the true curve. That is about one nozzle width. Each edge between faces also bends by 22.5°. Bambu Studio keeps the path to within 0.012 mm of the mesh, so it prints every one of those flats faithfully. The fix is therefore in the mesh. Round it until each face sits about 0.02 mm or less off the curve, with about 5° or less between faces. The tested Catmull-Clark subdivision with creased edges already does this for the cap, top hat and bowler. Three subdivision levels give the equivalent of 128 faces per turn. Once the mesh is round, one slicer setting does most of the work: variable layer height, with Adaptive and then Smooth, so the near-flat crown gets thin layers. The X2D's 0.12 mm High Quality profile is a good base. It already slows the outer wall and already turns on "Smoothing wall speed along Z". Three common tips are myths for this problem. Arc fitting is one; the X2D turns it off anyway. Ironing is another, because it only works on flat tops. Raising "Resolution" is the third, because it distorts layers. The hard hat, chef's hat and cowboy hat are still open. For those, smoothing the voxel-repaired mesh is the wrong road, and Taubin smoothing will not save it. Smooth the mesh before the voxel repair instead, or rebuild a light cage and subdivide it.

## A 16-sided dome misses the curve by one nozzle width

Two numbers decide whether a facet shows. The first is the **chord error**: how far a flat face sits from the true curve. The second is the **bend angle**: how sharply the surface turns at each edge between two faces. On glossy black, that bend shows up as a line where the shading changes. The table below is my own arithmetic, the same formula both researchers used. For a regular n-sided polygon of radius r, the chord error is r·(1 − cos(π/n)) and the bend is 360°/n.

| Faces per turn | Bend at each edge | Chord error, r = 15 mm | Chord error, r = 23 mm | Where it comes from |
|---|---|---|---|---|
| 16 | 22.5° | 0.29 mm | 0.44 mm | current LDraw dome |
| 48 | 7.5° | 0.03 mm | 0.05 mm | LDraw 48-sided primitives |
| 64 | 5.6° | 0.02 mm | 0.03 mm | subdivision level 2 |
| 128 | 2.8° | 0.005 mm | 0.007 mm | subdivision level 3 (what `fit.py smooth` does) |

The usual guidance for STL export is a chord height of **"1/20th of the 3D printing layer thickness"** with a 15° angular tolerance. It says plainly that "exporting in a smaller tolerance will not have any effect in the quality of your print" ([Hubs](https://www.hubs.com/knowledge-base/3d-printing-stl-files-step-step-guide/)). For 0.12 to 0.2 mm layers, that means 0.006 to 0.01 mm. Bambu's own base profile simplifies paths to **0.012 mm** (`"resolution": "0.012"` in [fdm_process_common.json](https://github.com/bambulab/BambuStudio/blob/master/resources/profiles/BBL/process/fdm_process_common.json)). So two rules point to the same place. A chord error of about 0.01 to 0.02 mm is enough, and a finer mesh buys nothing. On the Bambu forum the advice agrees: "what you see is what you will get", and the fix is in the source file ([Bambu forum](https://forum.bambulab.com/t/smoothing-out-model-in-slicer/27755)).

No source measures where facets stop being visible on a real print. Neither researcher found a controlled test that prints the same dome at 16, 32, 64 and 128 faces. The thresholds above come from tolerances, not photos. The 5° bend target is a judgment call. It rests on the fact that dark, shiny surfaces show steps in shading more than steps in depth. Level 3 subdivision lands far below both limits, so this uncertainty does not change the plan for the three hats already smoothed. It only matters if someone wants a lighter mesh.

The on-screen test explains why the 48-sided primitive swap did not fix the domes. The domes of the cap, hard hat, chef's hat and bowler, and the cowboy hat's crown, are drawn face by face inside each part file. No primitive swap reaches them. Only the top hat, built from ready-made cylinders and rings, got smoother. The swap also opened seams where 48-sided and 16-sided pieces meet (`docs/issues/hats-faceting.md`, brick-figures worktree). So the table's 48-face row is real but out of reach for the domes. Subdivision is the route that touches them.

## Subdivide the cage; don't smooth the voxels

The standard way to round a low-poly shape and keep its sharp edges is **Catmull-Clark subdivision with creased edges**. Catmull-Clark subdivision splits every face into smaller faces and moves the points toward a smooth surface. A crease tells it to keep a chosen edge sharp. Both researchers name this method. The on-screen test confirms it. With edges above 35° creased and three levels applied, the cap, top hat and bowler came out round, and the brims stayed crisp. Volume dropped by 3.0%, 2.5% and 4.3%. That shrinkage is expected: Catmull-Clark pulls the surface inside the corners of the original cage. Researcher A suggests scaling up by about 1% if the outline must match LDraw exactly. No source backs that figure, so treat it as a judgment call to check on screen.

The voxel remesh failed for a reason that settles the one real disagreement between the researchers. A **voxel remesh** rebuilds the surface from a fine 3D grid. It copies the 16 flats into a dense mesh, so each flat is now made of thousands of small triangles. Each flat is still about 5 mm across at 2.5x. Smoothing filters remove bumps the size of the gap between points first. Removing a 5 mm flat takes so many passes that the brims melt too. The recorded test used a **volume-keeping** Laplacian smooth, and "the facets stayed. The smooth only softened their edges" (`docs/issues/hats-faceting.md`). So shrinkage was not the problem. That matters because **Taubin smoothing** is a Laplacian smooth with an extra inflating step on every pass, and its whole advantage is that it does not shrink the mesh. Its standard defaults are λ = 0.5 and μ = −0.53, which MeshLab uses "as they appear to be the least distorting" ([Rvcg vcgSmooth](https://search.r-project.org/CRAN/refmans/Rvcg/html/vcgSmooth.html)). Taubin fixes shrinkage, not 5 mm flats. It is not the fix for the three voxel-repaired hats.

For the hard hat, chef's hat and cowboy hat, the better routes are these, in order:

1. **Mend the converted mesh before any voxel step, then subdivide.** The converter leaves holes and seams. Merging close points, filling holes and fixing normals often makes the low-poly cage closed enough to subdivide. The issue file already names this ("mend the converted mesh by exact union first").
2. **Decimate the voxel mesh back to a light cage, then subdivide.** Decimation cuts the dense mesh down to a few thousand faces. "Planar" decimation merges flat areas and keeps sharp turns. Then crease and subdivide as for the other three. Neither researcher found a print workflow that does exactly this, so it rests on general modelling practice.
3. **Rebuild any part that is a simple turned shape from its profile.** Spin the outline at 96 to 128 steps, for example with OpenSCAD `rotate_extrude`. OpenSCAD's default `$fa = 12` gives only 30 segments per circle. The manual suggests a higher value for the final render and warns against going above 128 ([OpenSCAD manual](https://en.wikibooks.org/wiki/OpenSCAD_User_Manual/Other_Language_Features)). This fits only parts that are fully round. The hard hat and chef's hat may not be.

Smoothing a dense mesh stays a last resort. If it is used, mask the brim edges and measure the volume and outline afterwards.

## Thin layers on the crown are the one slicer lever that matters

The slicer cannot remove facets. It can remove the **stair steps** on the near-flat crown. Bambu's wiki names this problem directly. With uniform layers, "models with a spherical top or slope" show a "ladder feeling". It also says "the larger the slope, the smoother the surface… If the top of the model has a small slope it may not be as smooth as the middle." **Variable layer height** lowers the layer height only where the slope needs it. "Smooth" applies a Gaussian filter, a smoothing window whose width is the radius, and can be clicked several times. "Keep min" protects the thinnest layers ([Bambu wiki: adaptive layer height](https://wiki.bambulab.com/en/software/bambu-studio/adaptive-layer-height)). A June 2026 forum thread on a rough dome top was solved this way. Posters suggest an Adaptive slider of about 0.75 to 0.85 and a Smooth radius of 5, then checking that the crown reaches about 0.08 mm ([Bambu forum: dome print](https://forum.bambulab.com/t/dome-print-260624/255677)).

The X2D's own profiles set the floor. The X2D 0.4 nozzle machine profile inherits `min_layer_height: 0.08` and `max_layer_height: 0.28` from [fdm_bbl_3dp_002_common.json](https://github.com/bambulab/BambuStudio/blob/master/resources/profiles/BBL/machine/fdm_bbl_3dp_002_common.json). The wiki calls 0.08 to 0.28 mm "a height range of our laboratory test" and says "you had better not modify it". Researcher B suggests lowering the minimum to 0.04 to 0.06 mm. That rests on one forum user who edits the extruder settings and reports it helps silk. It goes against Bambu's own advice. Keep 0.08 mm unless a later test shows a real gain.

The X2D profile chain also settles three settings the researchers could not confirm:

| Setting | X2D 0.4 value, and where it comes from | What it means for the hats |
|---|---|---|
| Smoothing wall speed along Z | **On** (`z_direction_outwall_speed_continuous: 1` in [fdm_process_dual_common.json](https://github.com/bambulab/BambuStudio/blob/master/resources/profiles/BBL/process/fdm_process_dual_common.json), which the X2D process profiles inherit) | Already on. Nothing to change. |
| Arc fitting | **Off** (`enable_arc_fitting: 0` in the base file; no X2D file overrides it) | Already off. |
| Outer wall speed and acceleration | **60 mm/s, 2000 mm/s²** in [0.12mm High Quality @BBL X2D](https://github.com/bambulab/BambuStudio/blob/master/resources/profiles/BBL/process/0.12mm%20High%20Quality%20%40BBL%20X2D.json); **200 mm/s, 5000 mm/s²** in the default [0.20mm Standard @BBL X2D](https://github.com/bambulab/BambuStudio/blob/master/resources/profiles/BBL/process/0.20mm%20Standard%20%40BBL%20X2D.json) | Start from 0.12 mm High Quality. It is slower and gentler on the outer wall. |

"Smoothing wall speed along Z" is worth understanding even though it is on. It smooths speed changes between outer-wall layers. Bambu recommends it for "figurines, display pieces" and for "models with a small top cross-section and a larger bottom cross-section", where the top slows down for cooling. It also helps glossy filament, which is "highly sensitive to speed variations". But the same page warns that on **small models** "the visual difference is barely noticeable to the naked eye" ([Bambu wiki: quality advanced settings](https://wiki.bambulab.com/en/software/bambu-studio/parameter/quality-advance-settings)). At 30 to 46 mm, the hats sit near that line. So the setting is cheap to leave on, but it will not carry the result.

One more top setting needs a look in the slice preview. "Only one wall on top surfaces" is on by default. Its **Top area threshold** stops thin top bands, "such as the top of a sphere", from being treated as top surfaces. Bambu says adjusting it "will provide smoother transition on the surface when printing certain models with curved or sloping surfaces", and its example shows an increased threshold (same wiki page). The right value for a dome is not documented. Compare a few values in the preview and look for fewer patchy top-surface islands on the crown. Seam placement matters on any round part. Round objects "will not be able to hide the seams", so put the seam at the back or paint it there ([Bambu wiki: seam](https://wiki.bambulab.com/en/software/bambu-studio/Seam)). The base profile has scarf seams off (`seam_slope_type: none`).

## Arc fitting, ironing and a coarser resolution do nothing for facets

**Arc fitting** replaces many short straight moves with arc commands. Its tolerance equals the resolution setting, 0.012 mm. A 16-sided dome misses the curve by about 30 times that, so the fitter cannot turn the flats into arcs. Bambu's wiki warns that forcing arcs onto a low-accuracy model with a larger resolution gives "significant misalignments between layers, or even cause the model to be completely distorted" ([Bambu wiki: arc move](https://wiki.bambulab.com/en/software/bambu-studio/acr-move)). OrcaSlicer's wiki says arc fitting "is not a feature to improve print quality" ([OrcaSlicer wiki: precision](https://orcaslicer.com/wiki/print_settings/quality/quality_settings_precision.html)). On the X2D the question is closed anyway. The Bambu Studio 2.5.3 release note, the X2D launch release, says that after syncing with a printer that supports curve planning enhancement, "Bambu Studio will automatically disable arc fitting" ([BambuStudio v2.5.3 release](https://github.com/bambulab/BambuStudio/releases/tag/v02.05.03.62)). **Curve planning** is the printer firmware's own way of handling curved paths. Users report it is slower than arc fitting: 5 h against 4 h on one part, and about 3 extra hours of gyroid infill on another ([Bambu forum: curve planning turns off arc fitting](https://forum.bambulab.com/t/curve-planning-silently-turns-off-arc-fitting-in-bambu-studio/253630); [Bambu forum: X2D curve planning slower](https://forum.bambulab.com/t/x2d-curve-planning-much-slower-compared-to-arc-fitting/252200)). The one quality report found "exactly ZERO difference", but that came from H2D and H2C printers, not an X2D. Leave the default.

**Ironing** runs a hot nozzle over the top surface to flatten it. Bambu says it "is only effective when the top surface is flat. On the curved top surface, ironing will not be able to smooth out the lines between layers" ([Bambu wiki: ironing](https://wiki.bambulab.com/en/software/bambu-studio/parameter/ironing)). A dome crown is the case it does not cover.

**Raising Resolution** to round off a low-poly mesh softens sharp features, such as the brims, and does not fix large polygons ([Bambu forum](https://forum.bambulab.com/t/smoothing-out-model-in-slicer/27755)). At large values it distorts layers, as quoted above. **Fuzzy skin** hides facets by roughening the whole wall. It adds random jitter "to produce a deliberately rough, matte appearance" ([OrcaSlicer wiki: fuzzy skin](https://www.orcaslicer.com/wiki/print_settings/others/others_settings_fuzzy_skin)). That trades one flaw for a different look, so it is not "smooth".

On filament, the only primary source is Bambu's line that glossy, silk and translucent filaments are "highly sensitive to speed variations". Several vendor blogs say matte PLA hides layer lines better than glossy. They are commercial and were seen only as search snippets. Matte black is a reasonable default for display hats, but no test of matte against glossy black on facets was found.

## How the two researchers compare

Both researchers worked from the same brief, without seeing each other's notes. As the checker, I re-opened the sources behind the load-bearing claims. WebFetch returned **HTTP 402** for wiki.bambulab.com. This was a server response, not a permission refusal. I then fetched four wiki pages (adaptive layer height, ironing, quality advanced settings, arc move) with plain `curl`, which returned 200, as Researcher A had done. I read the BambuStudio profile files and the 2.5.3 release note through the GitHub CLI. I re-fetched the Hubs guide, the Rvcg page and both curve-planning forum threads with WebFetch. I did not try docs.blender.org, which both researchers report as HTTP 403.

| Claim | A | B | Verdict from the source |
|---|---|---|---|
| 16-gon error is 0.29 to 0.44 mm with a 22.5° bend | Yes | Yes | Agree. Own arithmetic; correct. |
| Target chord error | about 0.01 to 0.02 mm, bend ≤ 5° | about 0.02 to 0.05 mm, bend ≤ 5 to 8° | Close. Hubs' 1/20-of-a-layer rule (re-fetched) and the 0.012 mm profile value both favour A's tighter number. Level 3 subdivision meets either. |
| Resolution default 0.012 mm | Yes, from profile code | Yes, from forum | Agree. Confirmed in `fdm_process_common.json`. |
| Variable layer height with Smooth is the main slicer lever | Yes | Yes | Agree. Bambu wiki re-fetched and confirms. |
| Lower the minimum layer height to 0.04 to 0.06 mm | Mentions it as one user's practice | Recommends it | **Disagree.** The X2D floor is 0.08 mm, and the wiki says not to change it. A's caution fits the source. |
| "Smoothing wall speed along Z" is on for the X2D | Guessed, not confirmed | Not covered | **A only.** Now confirmed: the X2D process profiles inherit `fdm_process_dual_common`, which sets it to 1. |
| Arc fitting does not fix facets; the X2D disables it for curve planning | Yes | Yes | Agree. Release note and forum thread confirmed. A's release note source was a snippet; the GitHub release text now confirms it. |
| Curve planning showed no visible quality change | "One user" | "Nobody measured" | Agree in substance. The "zero difference" report was on H2D and H2C, not X2D. |
| Ironing does not work on curved tops | Yes | Yes | Agree. Bambu wiki re-fetched and confirms. |
| Top area threshold: raise it for curved tops | Says raise | Says check it | Partly confirmed. The wiki says "adjusting", and its example shows an increased threshold. No value is given for domes. |
| Taubin smoothing fixes the voxel hats | No: it fixes shrinkage, not 5 to 8 mm flats | Yes: shrinkage "defeated" the Laplacian attempt | **Disagree. A is right.** The recorded test used a volume-keeping Laplacian smooth, and the facets stayed. Taubin's defaults are confirmed (Rvcg, re-fetched). The claim that it does not shrink the mesh rests on snippets (MathWorks, CMU). |
| Rebuild the domes with 48-sided primitives | Not as the main route | First option for the voxel hats | **B's option fails here.** The issue file shows the domes are drawn face by face, so no primitive swap reaches them. |
| Subdivision level | 2 to 3 | 2 | The tested tool uses **3** (`fit.py smooth`). |
| Arc fitting made large cylinders ripple on an X1C | Not covered | Yes (fetched forum thread) | **B only.** One thread, 80 mm parts, other printer. Minor here. |
| X2D profile defaults (min layer 0.08 mm, wall speeds) | Flagged as a gap | Flagged as a gap | Both left it open. Now read from the profile files (see the table above). |
| What other makers do at 2 to 4x (0.08 to 0.12 mm layers, matte, primer) | Not covered | Yes | **B only, all snippets.** No source was specific to scaled LDraw hats. Left out of the recommendations. |

Claims that rest on search snippets alone, and are flagged as such here: the matte against glossy filament comparison (vendor blogs); Taubin's "no shrinkage" property and the CMU defaults; the Blender manual's crease behaviour (both saw only snippets, but the on-screen test confirms it in practice); the claim that an older OrcaSlicer page said arc fitting improves curves; and B's section on other makers' practice.

## Conclusion

The real fault was never in the slicer. A 16-sided dome is wrong by a full nozzle width, and the slicer is built to be faithful to 0.012 mm. So the work splits cleanly. The mesh step removes the facets, and the slicer step removes the stair steps on the crown. The X2D's profiles already handle most of what a tuning guide would suggest: arc fitting is off, Z speed smoothing is on, and the 0.12 mm High Quality preset slows the outer wall. That leaves variable layer height as the one deliberate slicer change. The open question has moved from "which settings?" to "how do the three remaining hats reach subdivision?" Smoothing after the voxel repair is a dead end. Taubin smoothing would repeat the failed test with a different filter.

Next steps, ranked. These are on screen and in the slice preview only. Printing stays on hold until the owner lifts it.

1. **Mend the hard hat, chef's hat and cowboy hat before the voxel step.** Merge close points, fill holes and close seams by exact union. Then run `fit.py smooth` and compare before and after renders. This decides whether all six hats can share one route.
2. **If mending fails, decimate the voxel mesh to a few thousand faces, crease it and subdivide.** Check the volume change against the 2.5 to 4.3% seen on the other three, and check that the brims stay crisp.
3. **Slice the smoothed cap, top hat and bowler in Bambu Studio** on the X2D 0.4 profile "0.12mm High Quality". Apply variable layer height with Adaptive at about 0.8, then Smooth at radius 5. Confirm in the Layer Height preview that the crown reaches 0.08 mm and has no sudden jumps.
4. **In the same preview, compare two or three Top area threshold values.** Pick the one with the fewest patchy top-surface islands on the crown. Set the seam to Back or paint it there.
5. **Wire `fit.py smooth` into `build-hats.sh` behind a switch that is off.** It is ready for the next hats plate without changing the files plate hats-1 printed.
6. **Measure the subdivision volume loss against the LDraw outline.** Decide whether a scale-up of about 1% is needed, before any print.
