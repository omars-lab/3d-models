---
date: 2026-12-07
feeds:
  - '[[brick-figure-design]]'
author: researcher A
---

<!--
  Provenance
  Date: 2026-12-07. Author: researcher A (Claude Opus 5.5), one of two
  independent researchers; this file was written without reading the other
  researcher's file or any consolidated file.
  Question: can the LDraw parts library be the standard base for FDM-printing
  (Bambu X2D, 0.4 mm nozzle, PLA/PETG) brick-figure parts (head, torso, hips,
  legs, arms, hands) and hats (cap, construction helmet, top hat, mortarboard,
  chef's hat, wizard hat, crown), at 1x (true size, hats fit a real figure) and
  at 3x-4x (our own display figure)? Personal, non-commercial project.
  Method:
   - Web: WebFetch and WebSearch; per-file part downloads with curl from
     https://library.ldraw.org/library/official/ (these URLs work as of today;
     earlier notes in this repo said they 404'd).
   - Local, read-only: looked for LDView, LeoCAD, an LDraw library; read
     ldraw-cli-viewers.md and lego-ldraw-export.md.
   - Measured: a one-off Python script in the session scratchpad (not in this
     repo) that flattens a part file and all its subfiles to triangles, welds
     vertices, and counts open edges, non-manifold edges, shells and signed
     volume. I also fed three resulting STLs to OpenSCAD 2021.01's CGAL union,
     which refuses any mesh that is not closed.
   - Nothing was installed. Nothing was committed.
  Tags on claims:
   [fetched]  I opened the page or file and read it.
   [snippet]  I saw only a search-result summary, not the page.
   [measured] I ran it on this Mac today (own script or local tool).
   [local]    read from a file on this Mac.
-->

# LDraw as the base for printed brick-figure parts and hats

## 1. The short answer

**Yes, use LDraw as the geometry base. But treat it as a starting mesh, not a print-ready file.**

- The licence allows it. Credit the authors, name CC BY 4.0, link it, and say we changed it.
- Every part we need exists in the official library. Four of the ids in the brief are now marked obsolete, and there is a current replacement for each (§3).
- Only some parts come out closed. The head, both legs and the cap are closed solids once vertices are merged. The torso, hips, arms, hands and the other hats have open seams. They need a repair step before slicing, and before any boolean edit (§4).
- LDraw models the parts with **zero clearance**. The hat socket is exactly the size of the head stud. A 1x hat will need its socket opened up by about 0.1–0.2 mm (§5).
- At 3x–4x, the 16-sided curves show as flat facets up to about 0.4 mm deep. Use the 48-sided primitives, or smooth the mesh (§4.4).

## 2. Licence

### 2.1 What the library is licensed under

- Every part file carries a `0 !LICENSE` line. There are three forms [fetched, raw CAreadme.txt, https://library.ldraw.org/library/official/CAreadme.txt]:
  - `Licensed under CC BY 4.0`: parts submitted or edited on or after 2023-03-05, or older parts where every author agreed to the new terms.
  - `Licensed under CC BY 2.0 and CC BY 4.0`: older parts where only some authors agreed. Changes before 2023-03-05 are CC BY 2.0; changes after are CC BY 4.0.
  - `Redistributable under CCAL version 2.0`: the old form. The readme says it is out of use and *"should be read to mean CC BY 2.0."*
- The readme says you are free *"to distribute, remix, adapt, and build upon the material in any medium or format"*, and to make commercial use, given five things [fetched, same file]:
  1. Name the creator.
  2. Give a URL for the work.
  3. Name the licence.
  4. Give a URL for the licence.
  5. Note whether the work has been modified.
- The current Contributor Agreement (dated 2024-06-06) has authors release their work under CC BY 4.0, or CC0 if they choose [fetched, https://library.ldraw.org/documentation/licenses-and-legal/ldraworg-contributor-agreement].
- **Every file our figure parts pull in is CC BY 4.0** [measured]. I downloaded the current versions of the 17 parts in §3, plus all their subparts and primitives: 162 files in all. Of those, 160 say CC BY 4.0. The other 2 are the obsolete `4485.dat` and `3815c02.dat`, which we will not use; they say CC BY 2.0 and CC BY 4.0. So the attribution only needs to name CC BY 4.0. This needs re-checking whenever a part is added.

### 2.2 Is a printed part or an STL a "derivative work"?

- The readme's enforcement section lists what LDraw.org does **not** count as derivative: rendered 2D images, model files that only *reference* official parts, and alternative libraries LDraw.org does not own. Then: *"If some or more of the parts in the library are converted from the LDraw Parts Library then they must be considered a Derivative Work."* Anything else *"should be considered a Derivative work and an attribution would be required."* [fetched, CAreadme.txt §4]
- The legal-information page says the same thing in other words: files with converted parts *"are considered derivative work and would require proper attribution."* [fetched, https://library.ldraw.org/documentation/licenses-and-legal/legal-information; www.ldraw.org/legal-info redirects there]
- **So:** a repo holding STL/3MF meshes converted from LDraw is a derivative work and must carry attribution. A printed object made from that mesh is the same work in physical form. CC BY asks for attribution "in any medium", so put the credit on the model page or README that travels with it. A sticker on the print is not needed.

### 2.3 The LEGO trademark is a separate question from the geometry licence

- LDraw.org's own pages say: *"LEGO® is a registered trademark of the LEGO Group, which does not sponsor, endorse, or authorize this site."* [fetched, legal-information page and Contributor Agreement page]
- The CC BY licence covers the LDraw authors' copyright in the files. It grants nothing about the LEGO Group's rights.
- In the EU, the minifigure shape itself is a registered 3D trademark. The General Court upheld it on 2015-06-16 (Cases T-395/14 and T-396/14, Best-Lock v OHIM), and upheld its validity again in 2023 [snippet, https://ipkitten.blogspot.com/2015/06/lego-3d-manikin-mark-valid-says-general.html, https://ipkitten.blogspot.com/2023/12/general-court-maintains-validity-of.html].
- For a personal, non-commercial print this is low risk. It starts to matter if we publish the meshes, sell prints, or use the word LEGO in a product name. Do not call the parts "LEGO". Say "brick-figure" or "compatible with".

## 3. Part numbers — checked against the live official library

Each id below was downloaded today from `https://library.ldraw.org/library/official/parts/<id>.dat` and its title and licence line read [measured, curl, HTTP 200 for each].

**Read this first: four ids in the brief are now obsolete.** For each one, use the current replacement.

| Brief's id | What the file says now | Use instead |
|---|---|---|
| 3815 hips | `~Minifig Hips (Obsolete)`, history: *"Obsoleted due to bad leg geometry"* (2020) | **3815b** Minifig Hips |
| 3816 / 3817 legs | `~Minifig Leg Right/Left (Obsolete)`, same reason; 3816b/3817b are obsolete too | **3816c / 3817c** Minifig Leg Right / Left |
| 4485 cap | `~Minifig Cap with Long Flat Peak (Obsolete)`, *"Obsolete due to bad geometry"* (2024) | **4485b** Minifig Cap with Long Flat Peak |
| 973c01 torso composite | `~Moved to 76382p00` (shortcut, 2026-10) | **76382** Minifig Torso with Arms and Hands (shortcut: 973 + 3818 + 3819 + 2× 3820); 76382p00 is the version with yellow hands |

The full list, all `Licensed under CC BY 4.0`:

| Role | LDraw id | Title in file | Last official update |
|---|---|---|---|
| Head (hollow stud, current) | 3626c | Minifig Head with Hollow Stud | 2022-05 |
| Head (blocked hollow stud) | 3626b | Minifig Head with Blocked Hollow Stud | 2022-05 |
| Head (solid stud, old) | 3626a | Minifig Head with Solid Stud | 2010-01 |
| Head (vented stud, newer) | 28621 | Minifig Head with Vented Stud | — |
| Torso | 973 | Minifig Torso | 2009-01 |
| Torso + arms + hands | 76382 | Minifig Torso with Arms and Hands | 2026-11 |
| Hips | 3815b | Minifig Hips | 2019-01 |
| Legs | 3816c / 3817c | Minifig Leg Right / Left | — |
| Arms | 3818 / 3819 | Minifig Arm Right / Left | 2018-02 / 2009-03 |
| Hand | 3820 | Minifig Hand | 2019-01 |
| Cap | 4485b | Minifig Cap with Long Flat Peak | — |
| Construction helmet | 3833 | Minifig Construction Helmet | 2015-01 |
| Top hat | 3878 | Minifig Top Hat | 2024-02 |
| Mortarboard | 92814 | Minifig Hat Square Academic with Tassel | 2024-10 |
| Chef's hat | 3898 | Minifig Cook's Hat | 2025-09 |
| Wizard hat | 6131 | Minifig Wizards Hat | 2015-01 |
| Crown | 71015 | Minifig Hat Crown | 2025-09 |

Notes:

- The mortarboard is LEGO element 92814. Brick Owl lists it as "Graduation Mortarboard with Tassel" [snippet, https://www.brickowl.com/catalog/lego-graduation-mortarboard-with-tassel-92814]. LDraw calls it "Square Academic", which is why a text search for "mortarboard" finds nothing. That search was run both on the web and on this Mac.
- The tracker's search page (`library.ldraw.org/parts/list?s=…`) ignored the query when fetched by a script. It returned the same first 25 parts every time. So it is **not** evidence for any id. The direct file downloads are.
- **The library on this Mac is stale.** BrickLink Studio 2.0 bundles one at `/Applications/Studio 2.0/ldraw/` (12,136 part files) [local]. Its 3815, 3816, 3817 and 4485 are the obsolete versions. It has no 92814, 3816c, 3817c or 76382. Its headers still carry the old CCAL 2.0 line. **Do not convert from Studio's copy.** Download the official library (`complete.zip`) or single files from library.ldraw.org.

## 4. Mesh quality for printing

### 4.1 What I measured

I flattened each part, with all its subparts and primitives, to one triangle mesh in LDraw units (1 LDU = 0.4 mm) [measured, own script, official files downloaded today]. Then I merged vertices within a tolerance and counted:

- **open edges**: edges used by only one triangle (a hole or crack);
- **non-manifold edges**: edges used by more than two triangles;
- **signed volume**: positive means the faces point outward.

Every part is BFC-certified CCW. Every signed volume came out positive, so the faces point the right way. There were no degenerate triangles and no uncertified faces.

The merge tolerance matters. At 0.001 LDU, the head shows 64 open edges. At 0.01 LDU it shows none. So some "holes" are really just rounding where two primitives meet. The table uses 0.01 LDU (0.004 mm), which is well below anything a printer can resolve.

| Part | Triangles | Open edges @0.01 LDU | Non-manifold edges | Separate shells | Closed? |
|---|---|---|---|---|---|
| 3626c head | 544 | 0 | 0 | 1 | **yes** |
| 3816c / 3817c leg | 386 | 0 | 0 | 1 | **yes** |
| 4485b cap | 570 | 0 | 0 | 1 | **yes** |
| 973 torso | 320 | 92 | 0 | 2 | no |
| 3815b hips | 330 | 60 | 0 | 5 | no |
| 3818 arm | 478 | 28 | 0 | 2 | no |
| 3820 hand | 274 | 32 | 0 | 1 | no |
| 3833 construction helmet | 514 | 204 | 0 | 2 | no |
| 3878 top hat | 576 | 64 | 0 | 2 | no |
| 92814 mortarboard | 889 | 75 | 0 | 3 | no |
| 3898 chef's hat | 1,084 | 64 | 0 | 3 | no |
| 6131 wizard hat | 594 | 74 | 0 | 1 | no |
| 71015 crown | 2,474 | 778 | **8** | 12 | no — the worst |

What the open edges are:

- They form loops. Most are rings of 16 edges, where two curved primitives meet. Examples: the top hat's inner cylinder against its brim ring, and the wizard hat's two r=13 LDU rings at the same height.
- Some are a pair of near-identical circles: r=9 and r=8.8 LDU at the top-hat crown. That leaves a thin ring-shaped gap between them.
- A few are small flat patches that sit in place but are not joined to their neighbours. The torso's side panels are an example.
- **I did not find a large missing face on any part.** The gaps are seams and slivers. That is the kind of damage automatic repair is built to close. Summed loop areas would overstate it, so I do not quote them.

OpenSCAD's CGAL union, used as an independent check [measured, OpenSCAD 2021.01 on this Mac]:

- Accepted the leg (3816c).
- Accepted the head (3626c) merged at 0.01 LDU, scaled ×4, with *"Simple: yes"*.
- Rejected the same head merged at 0.001 LDU, and rejected the top hat (3878), both with *"ERROR: The given mesh is not closed!"*

So a repair step is needed before **any** boolean edit, such as opening the hat socket or hollowing a 4x part. It is also needed for a clean slice.

### 4.2 What others report

- **Orion Pobursky** has printed several parts from LDView's export. He is an LDraw library admin and the author of the shortcut files above. He mentions *"non-closed meshes and internal surfaces"*, says *"Fit is going to be very tight"*, and suggests adjusting scale to tune clutch. Jose Alfonso, in the same thread: *"the DAT file is not always a closed volume."* Another member found the result *"rather good. Strong clutch power."* [fetched, forums.ldraw.org "3D print LEGO element", 2025, https://forums.ldraw.org/post-56489.html]
- **Philippe Hurbain**, a long-time LDraw parts author: *"LDraw models are meant for display usages, not manufacturing ones."* The original poster in that thread found every pin hole printed too small [fetched, https://forums.ldraw.org/printthread.php?tid=23235, 2019].
- **Travis Cobbs**, LDView's author: *"you're going to have flat surfaces around round portions no matter what program you use."* He suggests turning LDView's Curve Quality to maximum [fetched, https://forums.ldraw.org/post-55673.html, 2024].
- The LDraw wiki's export-cleaning page lists hidden internal geometry, coincident surfaces and parts without BFC certification as known export problems. It suggests MeshLab for removing internal faces [fetched, https://wiki.ldraw.org/wiki/Cleaning_LDraw_Files_for_Export; last edited 2016].
- A Reddit guide to LDView STL settings (quality high, units mm) is linked from that forum thread [snippet; reddit.com could not be fetched].

### 4.3 Conversion tools — what can actually run on this Mac

| Tool | STL out? | Status on this Mac | Evidence |
|---|---|---|---|
| **LDView 4.7** | Yes: `-ExportFile=out.stl`, ASCII STL only; set units to mm | **Blocked.** It was installed on 2026-08-03. macOS removed the ad-hoc-signed, un-notarised app before it ran. Not present now. | [local] ldraw-cli-viewers.md §10.1; `/Applications/LDView.app` absent today [measured] |
| **LeoCAD 25.09** | No STL. It exports OBJ, 3DS and DAE. | Installed. x86_64 under Rosetta. Runs headless from the shell. | [local] ldraw-cli-viewers.md §3, §12.1; `file` reports x86_64 [measured] |
| **three.js LDrawLoader + STLExporter** | Yes, via three's own exporter | The loader already runs in bikar's `node_modules` (three 0.185.1). | [local] ldraw-cli-viewers.md §8, §10. The STL-export step itself is untested. |
| **Blender + ImportLDraw** (TobyLobster) | Yes, via Blender's STL export | Blender is not installed | [fetched, README: GPLv2+, Blender 4.0–5.1, has "Rounded edges" and "Gaps" options, nothing on merging or watertight meshes] |
| **BrickLink Studio 2.0** | Not checked | Installed, but its library is stale (§3) | [local] |
| **Own flattener** (the script used for §4.1) | Yes | Ran today; 15 parts → STL | [measured] |

No tool in this list promises a closed mesh. They all export the faces LDraw has, so the repair step is the same whichever one is used.

### 4.4 Curve resolution, and why it matters at 3x–4x

- Most of these parts use the standard 16-segment primitives. The crown (71015) and some others already call `48\` high-resolution ones [measured, part source].
- A 16-sided circle sits inside the true circle. The largest gap, at the middle of each flat side, is r × (1 − cos 11.25°) ≈ 1.9 % of the radius.
  - Head body, r = 13 LDU = 5.2 mm: 0.10 mm at 1x, **0.40 mm at 4x**. That is one nozzle width, so the facets will show.
  - The same curve with 48 segments: 0.045 mm at 4x.
  - Head stud, r = 6 LDU = 2.4 mm: 0.05 mm at 1x, 0.18 mm at 4x.
- So at 1x, 16 segments is fine; the printer cannot resolve the difference. At 3x–4x, convert with 48-segment primitives (LDView's Curve Quality; most importers have a high-res option), or smooth or remesh the result.

## 5. Fit at 1:1

- **No clearance in the model.** The head's stud is `stud2.dat`, with outer radius 6 LDU (4.8 mm), inner radius 4 LDU (3.2 mm) and height 4 LDU (1.6 mm). The hats grip it with `stud4`, `stud4o` or `stud4a`, the tube primitive, whose inner radius is also 6 LDU [measured, primitive source]. Both are 16-sided with matching vertices. So the model is a line-on-line fit with **zero clearance**.
- Printed holes come out undersized on FDM. A common rule is to print studs at 4.75–4.85 mm and the matching holes at 4.90–5.00 mm [snippet, https://www.meshy.ai/blog/lego-compatible-3d-print-tolerances].
- Chris Böhnke notes that LDraw's 12 LDU pin hole is 4.8 mm against LEGO's stated 4.9 mm, and that LDraw leaves out the ~0.1 mm play real bricks have [fetched, forum thread above].
- **I found no report of anyone printing an LDraw hat at 1:1 and fitting it to a real minifig head.** That gap is real. The closest report is a MakerWorld large-hat model whose author says to print the pins "a few percent smaller" if they don't fit, and to prefer PETG for lasting grip [snippet, https://makerworld.com/models/137464].
- Wall thickness at 1x: the hat socket wall (stud4) is 2 LDU = 0.8 mm, and so is the head stud's wall. Each is two 0.4 mm lines, which is printable but has no margin. Opening the socket by 0.15 mm leaves about 0.65 mm, close to the single-line limit. Hats with a thin rim, like the top hat and the crown, need checking in the slicer preview.
- **Suggested starting point** (my inference, not a source): open the hat socket to 4.95–5.0 mm, then print a fit test. That is a short ring cut from the hat's underside, plus a bare head stud. Try three socket sizes in 0.05 mm steps, in PLA and in PETG.
- At 3x–4x the figure is our own, not a real minifig. So fit is between our own printed parts, and the normal FDM clearance of 0.2–0.3 mm applies. Scaling LDraw's zero clearance ×4 still gives zero, so add clearance on purpose.

## 6. Alternatives if LDraw is a poor base

- **I found no open, parametric minifigure model** with a clear licence, in OpenSCAD, CadQuery or build123d [measured: GitHub search via `gh` for "minifigure openscad", "minifig 3d print parametric" and OpenSCAD-language "minifig", which found nothing relevant; web searches likewise].
- What does exist is brick libraries, not figures: andrewgho/lego (BSD-3) and cfinke/LEGO.scad [snippet]. They do not help with figure shapes.
- Printables and Cults3D have "modular classic minifigure" models [snippet, https://all3dp.com/2/3d-print-lego-fantastic-parts-minifigs/]. Each has its own licence, often non-commercial, and none was checked here.
- CadQuery and build123d are Apache-2.0 [snippet]. So a figure we model ourselves would be ours to license. That is the fallback if LDraw's meshes prove too hard to repair, but it means drawing every part from scratch.
- **Conclusion:** LDraw is the only open, attributed, complete source of these shapes. The alternative is to model them ourselves.

## 7. Recommendation

**Base:** use the official LDraw library (not Studio's copy) as the geometry source for every figure part and hat, at both 1x and 3x–4x. Use the current ids from §3: 3626c, 973 or 76382, 3815b, 3816c/3817c, 3818/3819, 3820, 4485b, 3833, 3878, 92814, 3898, 6131, 71015.

**Conversion route:**

1. Download the official `complete.zip` from library.ldraw.org. That gives one consistent library version, recorded in the repo.
2. Flatten each part to STL in a script we own. Merge vertices at 0.01 LDU. Turn LDU into mm (× 0.4). Turn LDraw's −Y up into +Z up with a rotation that has determinant +1. Use the `48\` primitives for 3x–4x output.
   - Why a script: LDView, the standard tool, is blocked on this Mac. LeoCAD cannot write STL. A script is repeatable, runs from `make`, and can log the open-edge count for each part.
   - three.js LDrawLoader + STLExporter, already in bikar, is the second choice. It is the standard library route, if we would rather not keep a parser.
3. Log, for each part: triangles, open edges, non-manifold edges, shells. Fail loudly if a part that should be closed (head, legs, cap) is not.

**Repair step:**

- For the parts with seams (torso, hips, arms, hands, all hats except the cap), run an automatic repair before any boolean edit. Then confirm the open-edge count is 0.
- Standard tools for this, none installed here: PrusaSlicer/Bambu Studio "fix model", MeshLab "close holes", or Blender's 3D-Print Toolbox. A three.js forum report says PrusaSlicer's auto-fix cleared thousands of non-manifold edges [snippet, https://discourse.threejs.org/t/problems-with-stl-export-when-using-threecsg/51964].
- The crown (71015) is the worst case: 778 open edges, 8 non-manifold edges, 12 shells. Plan for hand repair or a remesh, such as a voxel remesh at 4x.
- Bambu Studio is installed, but I did not run its repair today. It is the first thing to test.

**Attribution line** (for the README next to the meshes, and any model page):

> Figure and hat geometry derived from the LDraw.org Parts Library (https://library.ldraw.org), parts 3626c, 973, 3815b, 3816c, 3817c, 3818, 3819, 3820, 4485b, 3833, 3878, 92814, 3898, 6131, 71015 and the subparts and primitives they use. Authors are named in each part's `0 Author:` line, among them James Jessiman, Willy Tschager, Magnus Forsberg, Paul Easter, Steve Bliss, Philippe Hurbain and others. Licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Modified: converted to STL, vertices merged, meshes repaired, rescaled, and hat sockets enlarged. LEGO® is a trademark of the LEGO Group, which does not sponsor or endorse this project.

Generate the full author list from the `0 Author:` lines of every file that goes into a mesh, so it stays correct as parts change. Today's set has 28 distinct `0 Author:` lines [measured]. That count includes the few obsolete files I also downloaded, so the set actually used is slightly smaller.

**Open risks:**

1. **No first-hand 1:1 hat-fit evidence.** The socket opening of 0.1–0.2 mm is an inference from general FDM practice. A fit-test print settles it.
2. **Repair has not been run.** I measured the seams but did not close them. Whether Bambu Studio's auto-fix closes all of them, especially on the crown, is untested.
3. **The 0.8 mm walls** on the stud and socket at 1x become thinner once the socket is enlarged. Check them in the slicer.
4. **The library changes monthly.** Ids get obsoleted, as 3815, 3816, 3817, 4485 and 973c01 were. Pin the library version (the `complete.zip` date) in the repo, and re-run the licence and author scan when it changes.
5. **Trademark.** Fine for personal prints. Publishing meshes, or anything sold, needs a separate look at the EU minifigure shape mark (§2.3).
6. **My script is not LDView.** The closed/open results come from my own flattener with 16-segment primitives and no curve-quality swap. Another converter may weld differently, but it cannot add faces LDraw does not have.
