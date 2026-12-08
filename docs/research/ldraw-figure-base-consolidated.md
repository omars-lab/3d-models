---
date: 2026-12-07
feeds:
  - '[[brick-figure-design]]'
---

<!--
  Provenance
  Date: 2026-12-07. Author: the checker (Claude Opus 5.5), third agent in the
  "two researchers, then a checker" pattern. Read both research files in full:
  ldraw-figure-base-a.md (researcher A) and ldraw-figure-base-b.md
  (researcher B). This file is the one to act on; a and b are the record.
  Sources re-opened by the checker today:
   - CAreadme.txt, raw, with curl:
     https://library.ldraw.org/library/official/CAreadme.txt
   - Legal-information page, raw HTML with curl, then grep for the two key
     sentences: https://library.ldraw.org/documentation/licenses-and-legal/legal-information
   - Contributor Agreement, through WebFetch (a model's summary with quotes):
     https://library.ldraw.org/documentation/licenses-and-legal/ldraworg-contributor-agreement
   - Part files, raw, with curl, header lines read: 3626c, 3815, 3815b, 3816c,
     4485, 4485b, 92814, 76382, 973c01, 71015, 3878; primitives stud2, stud4,
     stud4o; 25 paths under p/48/ checked for HTTP 200 or 404.
   - three.js LDrawLoader.js and STLExporter.js source (GitHub dev branch and
     the copy installed in bikar's node_modules, three 0.185.1).
   - LDraw forum thread tid=28663 through WebFetch (summary with quotes).
   - Bambu "Fix model" on macOS: search result only.
   - This Mac, read-only: /Applications for LDView, LeoCAD, Bambu Studio,
     Studio 2.0, Blender; Spotlight for LDView's bundle id.
  One test run by the checker (nothing installed, nothing in this repo):
   a throwaway Node script in the session scratchpad that loads parts with
   three.js LDrawLoader, exports with three.js STLExporter, and counts open
   edges; plus the installed Bambu Studio's `--info` on three of its STLs.
  Tags: [fetched] = raw text read; [fetched, summary] = WebFetch summary with
  quotes; [snippet] = search result only; [measured] = run on this Mac today;
  [local] = read from a file on this Mac; [A] / [B] = rests on that
  researcher's file and was not re-checked.
-->

# LDraw as the base for printed brick-figure parts and hats (consolidated)

## 1. The answer in plain words

- **Yes, LDraw can be the base, with credit.** The parts are CC BY 4.0. An STL made from them is a derivative work, so it must carry an attribution line.
- **Every part we want exists.** Four of the old ids are obsolete. Use the current ids in §4.
- **At 1x, use LDraw meshes as they are.** The head, legs and cap come out as closed solids. The other parts, including six of the seven hats, have small seams. They need a repair step, which is not yet tested on this Mac. Hats need their socket opened up for clearance.
- **At 3x–4x, do not just swap in finer curves.** I tested A's plan. Swapping in 48-segment curves opened up the head and cap, which were closed before (0 → 256 and 0 → 384 open edges). The plain 16-segment mesh stays closed at 4x, but its flats are about 0.4 mm deep.
- **So the 3x–4x question is still open.** It is not settled for A (LDraw meshes) or for B (our own CAD). One cheap print test decides it (§8).
- **Converter: three.js LDrawLoader + STLExporter.** I ran it on this Mac today. It gave the same open-edge counts as both researchers' own scripts. It is the standard, maintained tool, so we don't keep a parser of our own.

## 2. Where A and B agree, disagree, or found something alone

| Topic | A says | B says | Verdict and evidence |
|---|---|---|---|
| Licence | CC BY 4.0, five-part credit, STL is derivative | Same | **Agree.** Confirmed [fetched, https://library.ldraw.org/library/official/CAreadme.txt]. Contributor Agreement dated 2024-06-06 releases new work under CC BY 4.0, or CC0 at the author's option [fetched, summary, https://library.ldraw.org/documentation/licenses-and-legal/ldraworg-contributor-agreement]. |
| "Not a requirement" sentence on the legal page | Not mentioned | It is about rendered images, not meshes | **B is right.** The raw page ties it to "building instructions or other rendered images" and a donation request [fetched]. |
| All-In-One-Installer licence | — | — | **Found by checker.** The legal page says of the All-In-One Installer: "You may not alter, transform, or build upon this LDraw All-In-One-Installer" (CC BY-ND 3.0 US) [fetched, https://library.ldraw.org/documentation/licenses-and-legal/legal-information]. Use `complete.zip` or single files, not that installer. |
| Obsolete ids (3815, 3816/3817, 4485, 973c01) | Obsolete, with replacements | Same | **Agree.** Re-fetched 3815, 4485, 973c01 [fetched]. |
| Studio 2.0's library is stale | Yes | Yes | **Agree** [A][B][local]. Do not convert from it. |
| Closed parts at 16 segments | Head, legs, cap closed; rest open | Same, same counts | **Agree.** Reproduced with three.js: 3626c 0, 3816c 0, 4485b 0, 3878 64, 71015 778 open edges [measured]. |
| Hat-to-head fit | Zero clearance, open the socket 0.1–0.2 mm | Zero clearance, coupon +0.10 to +0.25 mm on the diameter | **Agree once units match.** Both mean the diameter. Use B's four-step coupon (§6). |
| 3x–4x geometry | LDraw meshes with 48-segment primitives | Our own CAD, LDraw only for sizes | **Neither proven. A's route as written fails.** See §3.2. |
| Converter | Own flatten script first, three.js second | three.js first, own script only for measuring | **B.** three.js ran and matched the counts [measured]. Standard tool over our own parser. |
| Repair on this Mac | Try Bambu Studio's fix first | Bambu fix is Windows-only; no tested repair | **B.** Bambu's own wiki says Fix model is Windows-only [snippet, https://wiki.bambulab.com/en/software/bambu-studio/fix-model]. |
| Bambu's `manifold = yes` | — | Does not mean closed; check `open_edges` | **B, confirmed.** 3626c at 48 segments: `manifold = yes`, `open_edges = 256` [measured]. |
| LDView | Blocked, "macOS removed it" | Same | **Absent today** [measured: not in /Applications, Spotlight finds no bundle]. "macOS removed it" is the local doc's best guess. No log proves it [local, ldraw-cli-viewers.md §10.1]. |
| LDD-origin parts (92814, 4485b) | — | History line says "LEGO Digital Designer, Original part shape" | **Only B found it. Confirmed** in both files [fetched]. A risk to note, not a block. |
| EU shape trademark | Low risk for personal use | Same | **Agree** [A][B, fetched summary]. Not re-checked. |

## 3. The recommended route

### 3.1 Converter

- **Use three.js `LDrawLoader` + `STLExporter` in Node** (three 0.185.1 is already in bikar's `node_modules`). Run it under Node 22.
- **Three setup steps.** My run used all three. Only step 3 was a failure I actually hit; steps 1 and 2 come from reading the source and `ldraw-cli-viewers.md` §1.4.
  1. Call `loader.setConditionalLineMaterial(LDrawConditionalLineMaterial)`. The source throws without it (LDrawLoader.js, `throw new Error( 'THREE.LDrawLoader: ConditionalLineMaterial type must be specified…' )`).
  2. Call `loader.addDefaultMaterials()`.
  3. Replace `loader.partsCache.parseCache.fetchData` with a function that reads from a local copy of the library. The default loader fetches by relative URL, and in Node the load just hung. Note: `ldraw-cli-viewers.md` §10.2 patches `loader.partsCache.fetchData`. That has no effect, because the method lives on `parseCache`. It went unnoticed there because that file needed no fetches.
- **Scale and axes:** scale by 0.4 (LDU to mm) times the figure scale. Rotate −90° about X, so LDraw's −Y up becomes +Z up. No mirror. Bambu's `--info` gave the head as 10.4 × 10.4 × 11.2 mm, upright [measured].
- **Welding:** `STLExporter` writes loose triangles. The slicer welds them on load. Our own check should weld at 0.01 LDU and count open edges, and fail loudly if a part that should be closed is not.
- **Library source:** `complete.zip` or single files from `https://library.ldraw.org/library/official/`. Record the library date in the repo.

### 3.2 Curve resolution

- **The arithmetic is right in both files.** A 16-sided circle on the 4x head (r 20.8 mm) has flats 0.40 mm deep. With 48 sides it is 0.045 mm. At 1x it is 0.10 mm, which won't show.
- **The blanket swap breaks closed parts** [measured, three.js, 4x, every primitive that has a `48/` version swapped in through the fetch function]:

| Part | Open edges at 16 segments | Open edges at 48 segments |
|---|---|---|
| 3626c head | 0 | **256** (Bambu: 256, 5 pieces) |
| 3816c leg | 0 | 0 |
| 4485b cap | 0 | **384** (Bambu: 380, 6 pieces) |
| 3878 top hat | 64 | 224 |
| 71015 crown | 778 | 1,226 |

- **The likely cause: mixed resolutions.** Some primitives have no 48-segment version. Where a 16-segment piece meets a 48-segment one, the vertices don't line up. B predicted this.
  - **Curved primitives with no 48-segment version**, among those these five parts use: `t04o6250`, `t04o1765`, `t04o3333` (tori), `2-4con3`, `2-4ring8` and `2-4cyls` [fetched, HTTP 404 under https://library.ldraw.org/library/official/p/48/].
  - **The studs are fine.** `stud2`, `stud4` and `stud4o` have no 48-segment version either, but they are built from cylinders and rings that do, so they get swapped piece by piece.
  - **The head** (`s/3626cs01`, `s/3626cs02`) has no hand-drawn faces, only primitives. Its 256 open edges most likely come from the 16-segment torus `t04o6250` meeting 48-segment cylinders.
  - **The cap's** `s/4485bs01` has 86 hand-drawn triangles and quads. Their vertices are spaced for 16 segments, so any swap next to them opens seams.
  - I did not trace the open edges one by one, so the cause is an inference [measured counts, fetched files].
- **Rule for now:** convert with 16 segments at every scale. Any finer curve at 3x–4x has to come from something that keeps the mesh closed. Options: a selective swap, a smoothing remesh, or our own CAD (§8).

### 3.3 Repair

- **Head, legs, cap:** no repair needed at 16 segments.
- **Everything else** (torso, hips, arms, hand, helmet, top hat, mortarboard, chef's hat, wizard hat, crown): repair before any boolean edit, such as opening a socket. No repair has been tested on this Mac. Bambu Studio's Fix model is Windows-only [snippet]. Its slicer did slice the crown as it was [B, measured].
- **First repair to try:** a standard tool that runs on macOS. Candidates are MeshLab "close holes", Blender's 3D-Print Toolbox, or a mesh library's hole fill. None is installed. Then re-count `open_edges`. Don't trust the `manifold` flag.

### 3.4 Scale split

- **1x:** LDraw meshes, 16 segments, repaired where needed, hat sockets opened.
- **3x–4x:** undecided (§8). The default until the test: LDraw 16-segment meshes for proportions and test prints only. Joints at 4x need fits we design ourselves (0.2–0.3 mm), because scaling zero clearance still gives zero. A and B agree on this.

## 4. Part ids

"Re-fetched" means the checker downloaded `https://library.ldraw.org/library/official/parts/<id>.dat` today and read its title and licence line [fetched]. Every re-fetched file says `Licensed under CC BY 4.0`. For the other rows, the licence rests on A and B's scans of all the files each part pulls in [A][B].

| Role | Id | Title in file | Last official update | Checked |
|---|---|---|---|---|
| Head (hollow stud) | 3626c | Minifig Head with Hollow Stud | 2022-05 | re-fetched |
| Torso | 973 | Minifig Torso | 2009-01 | A + B agree |
| Torso + arms + hands (shortcut: 973, 3818, 3819, 2× 3820) | 76382 | Minifig Torso with Arms and Hands | 2026-11 | re-fetched, sub-files read |
| Hips | 3815b | Minifig Hips | 2019-01 | re-fetched |
| Right / left leg | 3816c / 3817c | Minifig Leg Right / Left | 2023-03 (3816c) | 3816c re-fetched; 3817c A + B agree |
| Right / left arm | 3818 / 3819 | Minifig Arm Right / Left | 2018-02 / 2009-03 | A + B agree |
| Hand | 3820 | Minifig Hand | 2019-01 | A + B agree |
| Cap | 4485b | Minifig Cap with Long Flat Peak | 2025-01 | re-fetched |
| Construction helmet | 3833 | Minifig Construction Helmet | 2015-01 | A + B agree |
| Top hat | 3878 | Minifig Top Hat | 2024-02 | re-fetched |
| Mortarboard | 92814 | Minifig Hat Square Academic with Tassel | 2024-10 | re-fetched |
| Chef's hat | 3898 | Minifig Cook's Hat | 2025-09 | A + B agree |
| Wizard hat | 6131 | Minifig Wizards Hat | 2015-01 | A + B agree |
| Crown | 71015 | Minifig Hat Crown | 2025-09 (winding changed to CCW) | re-fetched |

Do not use these obsolete ids. Each was re-fetched [fetched]:

- **3815:** "Obsoleted due to bad leg geometry", 2020-05-30.
- **4485:** "Obsolete due to bad geometry", 2024-09-08. It is the only re-fetched file still under CC BY 2.0 and CC BY 4.0 (A also found obsolete 3815c02 with that line).
- **973c01:** "~Moved to 76382p00".

3816 and 3817 are obsolete too [A][B].

## 5. Attribution line to use

Put one line per mesh in the README next to the meshes. Keep a copy of `CAreadme.txt` beside them. The converter should collect every `0 Author:` line in each part's file tree, because most of the shape sits in sub-files and primitives.

```
<file>: converted from LDraw part <id>.dat "<title>"
(https://library.ldraw.org/library/official/parts/<id>.dat) and the LDraw
sub-files and primitives it uses, by <every author found in the tree>.
LDraw.org Parts Library, licensed CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/), see CAreadme.txt.
Modified: converted to STL, rescaled <s>x, <repaired>, <hat socket enlarged>.
LEGO® is a trademark of the LEGO Group, which does not sponsor or endorse
this project.
```

- **Why this form:** it covers the five items CAreadme asks for: creator, work URL, licence, licence URL, and whether it was modified [fetched, CAreadme §2]. The legal page counts STL files converted from LDraw parts as derivative work that needs "proper attribution" [fetched].
- **If any file in the tree is still dual-licensed** (CC BY 2.0 and CC BY 4.0), add CC BY 2.0 and its URL. Today only obsolete files (4485, 3815c02) have that line.
- **This is B's line, plus A's "Modified" items.** Both had the same content.

## 6. Fit at 1x (clearance)

- **The model has zero clearance.** The head stud is `stud2`, with an outer radius of 6 LDU, which is 4.8 mm across. The hat socket is `stud4` or `stud4o`, with an inner radius of also 6 LDU [fetched, https://library.ldraw.org/library/official/p/stud2.dat, …/p/stud4.dat, …/p/stud4o.dat]. Both are 16-sided at the same angles.
- **Start with the cap (4485b).** It is the only hat that is already closed. The other six hats have open seams, so they wait on the repair step (§3.3) before their socket can be cut.
- **Fit coupon.** Cut a short ring from the hat's underside. Open its inner diameter by +0.10, +0.15, +0.20 and +0.25 mm. Print it in PLA and in PETG.
- **Test the coupon on a real figure's head**, since the 1x goal is hats that fit real figures. A printed 3626c head is a second check only.
- **Opening only the socket is better than scaling the whole part.** Scaling, as Orion Pobursky suggested for a Technic pin, also changes the outside [fetched, summary, https://forums.ldraw.org/printthread.php?tid=28663].
- **Wall thickness depends on the hat:**
  - Hats using `stud4` (3833, the helmet) have a 0.8 mm socket wall: r 6 to 8 LDU [fetched, stud4.dat].
  - `stud4o` has no outer wall of its own. In 3878 the next surface is a cylinder at r 9 LDU, so the wall is about 1.2 mm. That figure is my reading of the file, not a measurement.
  - Check each hat's wall in the slicer preview after opening the socket.
- **Neither researcher found a report of a printed 1x LDraw hat** on a real head. The only printed-LDraw report is a Technic connector, which came out "very tight" [fetched, summary, tid=28663].
- **The +0.10 to +0.25 mm range is an inference** from general FDM practice. A commercial blog suggests 4.90–5.00 mm holes [snippet, https://www.meshy.ai/blog/lego-compatible-3d-print-tolerances].

## 7. Open risks

1. **No repair is tested on this Mac** for the parts with open edges. The crown is the worst case: 778 open edges and 8 edges shared by more than two faces.
2. **Whether 16-segment facets show at 3x–4x is unprinted.** 0.4 mm is one nozzle width.
3. **1x hat fit is unknown** until the coupon prints.
4. **Fine details at 1x (crown points, the hand's clip) may be too thin** for a 0.4 mm nozzle. Neither researcher measured them [B].
5. **The library changes monthly.** 973c01 was moved in 2026-10, and 76382 was updated in 2026-11. Pin the library date, and re-run the licence and author scan when it changes.
6. **Trademark.** The minifigure shape is an EU 3D trademark. 92814 and 4485b came from LEGO Digital Designer shapes. This is fine for personal prints. Anything published or sold needs a proper look [A][B].
7. **The three.js setup step corrects a local doc.** `ldraw-cli-viewers.md` §10.2 patches the wrong object (§3.1). I did not edit it, because this task allowed no other file edits.

## 8. What would change the answer

**The 3x–4x decision. A cheap test settles it** (about one evening, plus a 1–2 hour print):

1. **Convert two parts at 4x with three.js at 16 segments:**
   - the head (3626c), which is closed [measured];
   - one open figure part, such as the torso (973) or the hips (3815b).
2. **Make a smoother head and count its open edges.**
   - Try a smoothing remesh in a standard mesh tool.
   - Or try a selective swap: the head is built only from primitives, so swap them all except near the torus. It won't work for parts with hand-drawn faces, such as the cap.
3. **Repair the open part with a macOS tool** (§3.3), then count its open edges again.
4. **Print at 4x on the X2D:** the 16-segment head, the smooth head if it stays closed, and the repaired open part.
5. **Read the result:**
   - **A's route wins** (LDraw meshes at 3x–4x) only if both hold: the head looks right, either as is or smoothed, and the open part repairs cleanly and prints without gaps. At 4x, small gaps become visible holes, as B warned.
   - **B's route wins** (our own CAD, using LDraw for sizes) if the facets show and no smooth version stays closed, or if the open parts can't be repaired well.
   - **A mix is possible:** LDraw meshes for the parts that pass, our own CAD for the rest.

**Other things that would change parts of this note:**

- **A macOS repair tool that closes the seams on the crown and torso.** That would move them from "repair needed" to routine.
- **A notarised LDView, or one built from source.** It would add a second converter. It would not change the choice, since three.js works.
- **A part going obsolete in a library update.** Swap the id and re-run the scan.
- **Publishing or selling anything.** That needs the trademark look first.
