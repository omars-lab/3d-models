---
date: 2026-12-07
feeds:
  - '[[brick-figure-design]]'
---

<!--
  Provenance
  Date: 2026-12-07
  Author: researcher B (Claude, Opus 5.5), one of two independent researchers.
          Did not read ldraw-figure-base-a* or ldraw-figure-base-consolidated*.
  Question: can the LDraw parts library be the standard base for 3D-printing
          (FDM, Bambu X2D, 0.4 mm nozzle, PLA/PETG) brick-figure parts (head,
          torso, hips, legs, arms, hands) and hats (cap, construction helmet,
          top hat, mortarboard, chef's hat, wizard hat, crown), at 1x (true
          size) and 3x-4x (our own display figure)? Personal, non-commercial.
  Method:
    - Web: WebSearch, WebFetch, plain `curl`, and `gh`. Labels:
      [fetched] = I read the raw text myself (curl of ldraw.org pages and
      part files, `gh api`, LDView Help.html).
      [fetched, summary] = WebFetch, which hands back a model's summary
      with quotes, not the raw page (the forum threads, ImportLDraw README,
      IPKat).
      [snippet] = seen only in a search result.
      [not fetched] = the page refused me.
    - This Mac, read-only: looked for LDView, LeoCAD, Studio, an LDraw folder
      and LDRAWDIR. Installed nothing.
    - One measurement: a small throwaway Python flattener (in the session
      scratchpad, not checked in) pulled 16 current parts and their
      sub-files from library.ldraw.org, flattened them to triangles,
      welded vertices, and counted open edges. Three STLs from it went
      through the installed Bambu Studio's `--info` and one through
      `--slice`. These numbers describe "LDraw source geometry through my
      flattener". They do not describe what LDView, LeoCAD or Blender
      would export.
  Local context read: ldraw-cli-viewers.md, lego-ldraw-export.md.
-->

# LDraw as the base for printed brick-figure parts and hats (researcher B)

## 0. The short answer

- **Licence: yes, with attribution.** The parts are CC BY 2.0 and/or CC BY
  4.0. An STL converted from them is a derivative work and must credit the
  part authors. Personal use is fine; even commercial use is allowed by the
  licence.
- **Ids: all the parts exist, but several old ids are now obsolete.** Use the
  current ids in §2. The copy of the library inside BrickLink Studio on this
  Mac is old and still has the obsolete ids.
- **Mesh: mixed.** After welding, the head (3626c), both legs (3816c/3817c)
  and the cap (4485b) come out fully closed. The other 12 parts have open
  edges (28 to 778). Bambu Studio still sliced the worst one (the crown).
- **Fit:** the head stud and the hat anti-stud are both drawn at 4.8 mm, with
  zero clearance. Hats need opening up and a test print.
- **1x: usable as a print base, after a fit test.** LDraw draws the nominal
  shape with no clearance, so hat-to-head fit has to be tuned by test prints.
- **3x-4x: use LDraw as a reference, not as the mesh.** Its coarse curves
  leave 0.3-0.4 mm flats on a 4x head, and the open edges matter more on a
  big part. Build the large figure in our own CAD, using LDraw for
  dimensions.

---

## 1. Licence and attribution

### 1.1 What the library is licensed under

`CAreadme.txt` [fetched, https://library.ldraw.org/library/official/CAreadme.txt]
says the library is "licensed by the Creative Commons Attribution License 2.0
(CC BY 2.0) and Creative Commons Attribution License 4.0 International (CC BY
4.0)". Each part says which, in its `0 !LICENSE` line:

| Header line | Means |
|---|---|
| `0 !LICENSE Licensed under CC BY 4.0 : see CAreadme.txt` | CC BY 4.0. Parts made or edited on or after 2023-03-05, or older parts whose authors all re-affirmed. |
| `0 !LICENSE Licensed under CC BY 2.0 and CC BY 4.0 : see CAreadme.txt` | Dual. Edits dated before 2023-03-05 are CC BY 2.0, later ones CC BY 4.0. |
| `0 !LICENSE Redistributable under CCAL version 2.0 : see CAreadme.txt` | Old wording. CAreadme says it "should be read to mean CC BY 2.0". |

All 130 files the 16 current parts pull in (the parts, their sub-files and
every primitive) carry the CC BY 4.0 line [fetched, files under
https://library.ldraw.org/library/official/]. Those 130 files have 23
different authors, the most frequent being James Jessiman (32 files, mostly
primitives), Willy Tschager (15) and Magnus Forsberg (13). The old copies
inside Studio carry the CCAL 2.0 line (§2.3).

CAreadme's rights section [fetched, same URL]: you are free "To distribute,
remix, adapt, and build upon the material in any medium or format" and "To
make commercial use", given five attribution items: name the creator, give a
URL for the work, name the licence, give a URL for the licence, and say
whether you modified it. "Items 1-4 are provided by either the file itself or
this document. Item 5 is your responsibility if you have modified the work."

### 1.2 Is a printed or converted part a derivative work?

Yes. The legal-information page [fetched,
https://library.ldraw.org/documentation/licenses-and-legal/legal-information;
`https://www.ldraw.org/legal-info` redirects there] says: "File containing
LDraw parts converted to other formats (POV, STL, OBJ, etc...) ... are
considered derivative work and would require proper attribution."

CAreadme §4 [fetched] lists what is *not* derivative: rendered 2D images, and
model files that only *reference* official parts. "Anything else should be
considered a Derivative work and an attribution would be required." An STL is
neither of the two exceptions.

**A trap in that page.** It also says crediting the library "is, however, not
by any means a requirement". That sentence is about **rendered images** for
instructions, books and posters. It does not cover converted meshes. I read
both paragraphs in full to check this.

### 1.3 The Contributor Agreement

The current agreement, dated 2024-06-06 [fetched,
https://library.ldraw.org/documentation/licenses-and-legal/ldraworg-contributor-agreement]:
the author "agrees to release the Work under the Creative Commons Attribution
License 4.0 International License ("CC BY 4.0") (or future versions at the
discretion of the LDraw.org Library Administrator) or, at the Author's option,
to the public domain via ... CC0". The superseded legacy agreement (v4.2,
2004) used CC BY 2.0 and says "No change to the license will be made without
the author's permission". It also says "The acceptable method of including
attribution information in the Work will be provided by LDraw.org", which
points back to CAreadme's five items.

### 1.4 The LEGO trademark is a separate matter

- LDraw's pages carry "LEGO® is a registered trademark of the LEGO Group,
  which does not sponsor, endorse, or authorize this site" [fetched, legal
  page]. The CC licence covers the LDraw authors' copyright in the geometry
  files. It grants nothing from LEGO.
- The **shape of the minifigure itself** is a registered EU 3D trade mark. The
  EU General Court upheld it against Best-Lock on 16 June 2015 (T-395/14,
  T-396/14), registered "in respect of, inter alia, games and playthings", and
  found "no technical result is connected to or entailed by the shape"
  [fetched, summary, https://ipkitten.blogspot.com/2015/06/lego-3d-manikin-mark-valid-says-general.html].
  I did not check whether a later appeal changed this [snippet: search result
  said Best-Lock announced an appeal].
- Two parts we want say in their own history that the shape came from LEGO's
  own software: `92814.dat` (mortarboard) and `4485b.dat` (cap) both carry
  `0 !HISTORY 2013-08-14 {LEGO Digital Designer} Original part shape`
  [fetched, the part files]. LDraw still licenses them CC BY 4.0. Whether LEGO
  has any claim on that geometry is an open question. I state it as a risk,
  not a legal finding.
- For a personal, non-commercial print, I found nothing that forbids it. This
  is not legal advice. If anything is ever sold or published as "LEGO", both
  the trade mark and the LDD-origin parts need a proper look.

### 1.5 Attribution line to use

One converted mesh is made of many LDraw files: 6 to 36 each in my run
(§3.3). Most of the shape sits in sub-files and primitives, each with its own
`0 Author:` line. So the credit has to name every author in the file tree, not
only the top part's author. The converter should collect them as it walks the
tree. Line per mesh:

```
<file>: converted from LDraw part <id>.dat "<title>"
(https://library.ldraw.org/library/official/parts/<id>.dat) and the LDraw
sub-files and primitives it uses, by <all authors found in the tree>.
LDraw.org Parts Library, licensed CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/), see CAreadme.txt.
Modified: flattened to one mesh, welded, scaled <s>x, <any fit changes>.
LEGO® is a trademark of the LEGO Group, which does not sponsor or endorse
this project.
```

If any file in the tree says CC BY 2.0 or the old CCAL line, add CC BY 2.0
and its URL. Keep a copy of `CAreadme.txt` next to the meshes. Use the file
URL above, not `library.ldraw.org/parts/<n>`: that path takes a database
number (3626c is `/parts/6512`), not a part id [snippet, search results].

---

## 2. Part numbers

### 2.1 Asked-for ids against the current library

Checked by downloading each file from
`https://library.ldraw.org/library/official/parts/<id>.dat` on 2026-12-07
[fetched]. "Obsolete" means the file still exists but its title starts with
`~` and its history says why.

| Wanted | Id asked about | Status of that id | Use instead | Current title | Author |
|---|---|---|---|---|---|
| Head | 3626 / 3626a / 3626b / 3626c | 3626 → "Moved to 3626b" (Studio copy). Live: 3626a "Minifig Head with Solid Stud", 3626b "Minifig Head with Blocked Hollow Stud", 3626c "Minifig Head with Hollow Stud"; all three current | **3626c** (the common hollow-stud head) | Minifig Head with Hollow Stud | J.C. Tchang |
| Torso | 973 | current | **973** | Minifig Torso | Steve Bliss |
| Torso + arms + hands | 973c01 | "~Moved to 76382p00" (2026-10) | **76382** (plain) or 76382p00 (yellow hands) | Minifig Torso with Arms and Hands | Magnus Forsberg |
| Hips | 3815 | obsolete, "Obsoleted due to bad leg geometry" (2020-05-30) | **3815b** | Minifig Hips | Nils Schmidt |
| Right leg | 3816 | obsolete; 3816b also obsolete | **3816c** | Minifig Leg Right | Max Martin Richter |
| Left leg | 3817 | obsolete; 3817b also obsolete | **3817c** | Minifig Leg Left | Max Martin Richter |
| Right arm | 3818 | current | **3818** | Minifig Arm Right | Chris Dee |
| Left arm | 3819 | current | **3819** | Minifig Arm Left | Chris Dee |
| Hand | 3820 | current | **3820** | Minifig Hand | Orion Pobursky |
| Cap | 4485 | obsolete, "Obsolete due to bad geometry" (2024-09-08) | **4485b** | Minifig Cap with Long Flat Peak | Chris Böhnke |
| Construction helmet | 3833 | current | **3833** | Minifig Construction Helmet | Chris Dee |
| Top hat | 3878 | current | **3878** | Minifig Top Hat | Chris Dee |
| Mortarboard | (unknown) | — | **92814** | Minifig Hat Square Academic with Tassel | Gerald Lasser |
| Chef's hat | 3898 | current | **3898** | Minifig Cook's Hat | Lee Gaiteri |
| Wizard hat | 6131 | current | **6131** | Minifig Wizards Hat | Chris Dee |
| Crown | 71015 | current | **71015** | Minifig Hat Crown | Paul Easter |

Notes:
- 3815c01 ("Hips and Legs") is obsolete too and still points at 3815/3816/3817
  [fetched]. I did not find a current hips-and-legs composite; assemble
  3815b + 3816c + 3817c.
- The mortarboard id 92814 was first found in an LDraw forum thread [snippet,
  https://forums.ldraw.org/printthread.php?tid=24469] and then confirmed by
  downloading the file [fetched].
- Per-file URLs under `/library/official/parts/` and `/library/official/p/`
  work today with plain `curl`. Python's `urllib` with its default user agent
  got refused; sending a curl-style user agent worked. (lego-ldraw-export.md §0
  recorded 404s for `library.ldraw.org/official/parts/...`, without the
  `/library/` segment. The path with `/library/` is the one that works.)
- The Author column is the top file's author only. The full author list per
  mesh is longer (§1.5).

### 2.2 Sizes as drawn (bounding box, my flattener, 1 LDU = 0.4 mm)

| Part | Box in LDU | In mm |
|---|---|---|
| 3626c head | 26.0 × 28.0 × 26.0 | 10.4 × 11.2 × 10.4 |
| 4485b cap | 30.4 × 20.8 × 45.2 | 12.2 × 8.3 × 18.1 |
| 3833 helmet | 34.0 × 17.0 × 39.0 | 13.6 × 6.8 × 15.6 |
| 3878 top hat | 40.0 × 21.0 × 40.0 | 16.0 × 8.4 × 16.0 |
| 92814 mortarboard | 49.5 × 19.4 × 53.4 | 19.8 × 7.8 × 21.4 |
| 3898 chef's hat | 36.0 × 24.8 × 36.0 | 14.4 × 9.9 × 14.4 |
| 6131 wizard hat | 54.0 × 38.9 × 65.5 | 21.6 × 15.6 × 26.2 |
| 71015 crown | 41.5 × 41.0 × 39.6 | 16.6 × 16.4 × 15.8 |

Bambu Studio's `--info` gave the head as 10.4 × 10.4 × 11.2 mm, matching.

### 2.3 What is on this Mac

Read-only checks, 2026-12-07:

| Looked for | Found |
|---|---|
| `/Applications/LDView.app` | **Absent.** ldraw-cli-viewers.md §10.1 records that macOS removed it after install on 2026-08-03 (ad-hoc signed, not notarised). |
| `~/ldraw`, `~/LDraw`, `/usr/local/share/ldraw`, `LDRAWDIR` | None. `LDRAWDIR` is unset. |
| `/Applications/LeoCAD.app` | **Present**, with its own `Contents/Resources/library.bin` (136 MB, dated 2025-09-01). Not opened. |
| `/Applications/Studio 2.0` (BrickLink Studio 2.26.8_1) | **Present**, with a plain LDraw folder at `/Applications/Studio 2.0/ldraw` (12,136 files in `parts/`). |
| `/Applications/BambuStudio.app` | Present; used for `--info` and `--slice` below. |
| Blender, trimesh, manifold3d | Not installed. |

**Studio's LDraw copy is stale.** Its `3815.dat`, `3816.dat`, `4485.dat` are
the pre-obsolete versions. A direct `ls` finds `3815b.dat` but no `92814`,
`76382`, `3816c`, `3817c` or `4485b`. Its headers still say CCAL 2.0 (e.g.
`4485.dat`: `UPDATE 2014-01`). Do not use it as the base. Pull from library.ldraw.org (the `complete.zip`, or
single files) instead.

---

## 3. Mesh quality for printing

### 3.1 What the experts on the LDraw forum say

- Orion Pobursky (LDraw admin), 2025-02-07: "meshes from LDraw export aren't
  necessarily closed and may have internal surfaces." "Most slicers will try
  to fix this but you may have to play with the settings." [fetched, summary,
  https://forums.ldraw.org/printthread.php?tid=28663]
- Jose Alfonso, 2025-02-08: "the DAT file is not always a closed volume so the
  same will happen with the STL exported from LDView." [fetched, summary, same
  thread]
- In that thread, people exported with **LDView** to STL and printed a Technic
  connector (4450). Advice: set quality high and use millimetres. The printed
  part had "Strong clutch power", and axles were "hard to remove". [fetched,
  summary]
- LDView's STL export "doesn't have an options. The STL file that it creates
  is monochrome. This option is mainly intended to allow parts to be exported
  for editing in 3rd-party 3D modeling software such as Blender." [fetched,
  LDView Help.html, https://raw.githubusercontent.com/tcobbs/ldview/master/Help.html].
  Command line: `-ExportFile=out.stl` [fetched, same]. LDView only writes ASCII
  STL (Travis Cobbs, 2017) [fetched, summary, https://forums.ldraw.org/printthread.php?tid=21978].
- LDView's Help also documents "Primitive substitution (Default: On)", which
  swaps in "its own optimized version of many of the primitives" with "smooth
  shaded primitives" [fetched, Help.html]. So a converter, not the part file,
  can decide how finely curves come out. That is what the forum's "set
  quality high" advice refers to.

### 3.2 Why LDraw parts are not closed solids by design

These are general facts about the format, seen in the part files I pulled:
- A part is mostly built from **primitives** (cylinders, discs, rings, cones,
  tori) placed by type-1 lines. Each primitive is an open surface patch. They
  close up only where their edges happen to meet exactly.
- Curves use 16 segments by default; a `48\` folder holds finer versions. Where
  a 16-segment edge meets a 48-segment edge, or where a long edge meets several
  short ones, the vertices do not line up (a "T-junction"), which leaves a
  crack even after welding.
- Winding needs care. The current copies of all 16 parts say
  `BFC CERTIFY CCW`, but many flip sub-files with `BFC INVERTNEXT` (3878 six
  times, 71015 seven, 3898 four, 3833 two) and some use mirrored matrices
  [fetched, the current part files]. The older copies in Studio still mix in
  `CERTIFY CW` (3815, 4485, 3898, 71015). A converter that ignores BFC gets
  inside-out patches.

### 3.3 Measured: 16 current parts through my flattener

Method: download the part and every sub-file it uses; apply each type-1
transform; follow BFC (CW/CCW, INVERTNEXT, mirrored matrices); split quads;
skip line types 2 and 5; weld vertices that agree to 0.01 LDU (0.004 mm);
count edges. "Open" is an edge used by one face. "Over 2" is an edge used by
more than two faces. "Edge-on-edge" is an open edge whose midpoint lies on
another edge, i.e. a likely T-junction.

| Part | Faces | Open edges | of which edge-on-edge | Over 2 | Closed? |
|---|---|---|---|---|---|
| 3626c head | 544 | **0** | 0 | 0 | **yes** |
| 3816c right leg | 386 | **0** | 0 | 0 | **yes** |
| 3817c left leg | 386 | **0** | 0 | 0 | **yes** |
| 4485b cap | 570 | **0** | 0 | 0 | **yes** |
| 6131 wizard hat | 594 | 74 | 66 | 0 | no (only 10 open at a 0.1 LDU weld) |
| 3818 right arm | 478 | 28 | 11 | 0 | no |
| 3819 left arm | 478 | 28 | 11 | 0 | no |
| 3820 hand | 274 | 32 | 14 | 0 | no |
| 3815b hips | 330 | 60 | 2 | 0 | no |
| 3878 top hat | 576 | 64 | 16 | 0 | no |
| 3898 chef's hat | 1084 | 64 | 0 | 0 | no |
| 92814 mortarboard | 889 | 75 | 8 | 0 | no |
| 973 torso | 320 | 92 | 60 | 0 | no |
| 3833 helmet | 514 | 204 | 124 | 0 | no |
| 76382 torso+arms+hands | 1824 | 220 | 122 | 2 | no (separate parts touching) |
| 71015 crown | 2474 | 778 | 192 | 8 | no |

Checks that the instrument is sound:
- In every part, **every edge shared by two faces was wound in opposite
  directions**, which is what a consistent surface looks like. So my BFC
  handling holds; the open edges are not a winding bug.
- Every signed volume came out positive (faces point outward).

What this does not show: why each open edge is open. Some are T-junctions
(the edge-on-edge column). The rest are real gaps or small vertex mismatches;
I did not trace them one by one.

### 3.4 Measured: what Bambu Studio makes of it

The installed Bambu Studio, `--info` on three STLs from my flattener:

| STL | `manifold` | `non_manifold_edges` | `open_edges` | `number_of_parts` | Volume |
|---|---|---|---|---|---|
| 3626c head | yes | (none listed) | (none listed) | 1 | 564 mm³ |
| 3833 helmet | yes | (none listed) | 128 | 4 | 285 mm³ |
| 71015 crown | **no** | 4 | 706 | 17 | 1055 mm³ |

How to read this. Bambu's open-edge counts (128, 706) equal my counts at the
looser 0.1 LDU weld (§3.3), so its loader welds at roughly that tolerance.
Its `manifold` flag follows `non_manifold_edges` (edges with more than two
faces), not open edges: the helmet has 128 open edges and still says
`manifold = yes`. So **`manifold = yes` in Bambu does not mean closed**. Check
`open_edges` instead.

Then `--slice 0` on the crown, with Bambu's default printer settings (not the
X2D profile): it **sliced**, giving 82 layers at 0.2 mm and an estimated
9 min 37 s. So even the worst part in the set reaches G-code. I did not look
at the layer preview, so thin gaps or missing walls are not ruled out.

### 3.5 Tools that convert LDraw to a printable mesh

| Tool | Route | State on this Mac | Evidence |
|---|---|---|---|
| three.js `LDrawLoader` (+ three's `STLExporter`) | Node script; maintained, MIT | **Proven here** for loading (ldraw-cli-viewers.md §8, §10). Loading library parts and the STL export step have not been run. | local docs |
| LeoCAD | exports OBJ/3DS/DAE (ldraw-cli-viewers.md §3) | Installed, **to try** | local doc only |
| LDView | `-ExportFile=x.stl`, ASCII, monochrome, no options | **Blocked**: removed by macOS after install | [fetched] Help.html; local ldraw-cli-viewers.md §10.1 |
| Own small flattener (as in §3.3) | Python, no deps | Ran here today on 16 parts. A measuring tool, not a maintained converter | this file |
| BrickLink Studio | export formats not checked (the local doc lists only its import formats) | Installed, not tried, library stale | none |
| Blender ImportLDraw (TobyLobster) | GPLv2+; smoothing, bevels, optional logos, "gaps" between bricks | Blender not installed | [fetched, summary, https://github.com/TobyLobster/ImportLDraw]; no word on watertight output |
| `ldr2stl.py` (2009) | Python script | not tried | [snippet, https://diyhpl.us/cgit/skdb/plain/import_tools/ldr2stl.py] |
| ldraw-to-scad | LDraw → OpenSCAD | not tried | [snippet, https://github.com/orionrobots/ldraw-to-scad] |

I found no tool named `ldraw2stl` or `LDraw2STL` [snippet, search came back
empty].

### 3.6 Repair step

- **Bambu Studio's "Fix model" is Windows-only** (it calls Microsoft's Netfabb
  service) [snippet, https://wiki.bambulab.com/en/software/bambu-studio/fix-model
  returned 402 to my fetch; the search summary and forum posts at
  https://forum.bambulab.com/t/fix-model-feature-for-mac/26984 say the same].
  On this Mac it will not repair.
- Usual repair tools named in guides: Blender's 3D-Print Toolbox, Meshmixer,
  MeshLab [snippet, general repair guides in the search results]. None is
  installed.
- **A working repair for the open parts on this Mac is not established.**
  Boolean-union libraries (manifold3d and similar) generally need closed
  solids as input, so they will not fix open patches by themselves; I did not
  test this. Candidates to try, none tested: (a) split long edges at the
  T-junction vertices, then re-weld (fixes the edge-on-edge share of §3.3);
  (b) fill small holes with a mesh library's hole-filler; (c) voxel-remesh
  (closes everything but softens edges, which matters at 1x); (d) a Windows
  machine's Bambu "Fix model".
- For parts already closed (head, legs, cap) no repair is needed.
- Always check `open_edges` after any step, not Bambu's `manifold` flag (§3.4).

---

## 4. Fit at 1:1 on FDM

- **LDraw is nominal, with no play.** Chris Böhnke on the LDraw forum: LEGO's
  pin hole is about 4.9 mm while LDraw draws 4.8 mm, so it fits tighter, and
  "brick play is not modeled" [fetched, summary, tid=28663].
- **Measured in the files: hat and head are drawn with zero clearance.** The
  head's top stud is `stud2.dat` (hollow stud) with outer radius 6 LDU, i.e.
  4.8 mm diameter. The hats' anti-stud is `stud4.dat` (3833) or `stud4o.dat`
  (92814, 3878), whose inner radius is also 6 LDU (4.8 mm) [fetched, part
  files in my cache]. Both are 16-sided at the same angles, so the flats
  coincide too. Printed as drawn, a hat will be tight or will not go on.
- **How hats meet heads in LDraw.** Gerald Lasser (2024-02-08), fixing hat
  17348: "The piece may not intersect with the head when worn normally"; the
  head "is basically a cylinder with a radius of 13 LDU" (5.2 mm); the source
  anti-stud was "roughly 4,5 LDU deep and the rim ... roughly 3 LDU", so he
  rebuilt it from `stud4o`, `4-4ring8` and `4-4cylo` primitives [fetched,
  summary, https://forums.ldraw.org/printthread.php?tid=28033]. 92814 uses
  exactly `stud4o.dat` and `4-4cylo.dat` for its inside [fetched, part file].
- **Only real printed-LDraw report found:** the Technic connector in tid=28663,
  printed from an LDView STL. Fit was "very tight"; Orion suggested "playing
  with the scaling to dial in the clutch power" [fetched, summary]. That is a
  pin, not a hat.
- **No report of a printed 1x LDraw minifig hat** turned up in three targeted
  searches. Reports I did see were for 10:1 "megafigure" hats, made from
  scratch, not LDraw: a PLA 10:1 cap "fits snug" at 0.2 mm layers [snippet,
  https://www.printables.com/model/635312]; a MakerWorld 10:1 cap whose
  designer expects PETG to hold tighter than PLA over time [snippet,
  https://makerworld.com/models/137464]. Printables and MakerWorld both
  refused my fetches (403).
- Generic FDM numbers from a commercial blog (stud OD 4.75-4.85 mm,
  anti-stud ID 4.90-5.00 mm) [snippet, https://www.meshy.ai/blog/lego-compatible-3d-print-tolerances]
  are a starting point only; the site sells its own product.

**So, for 1x:** print a small fit coupon first. Take the hat's inner
anti-stud from LDraw (4.8 mm inner diameter), then open it up by +0.10,
+0.15, +0.20 and +0.25 mm **on the diameter** (0.05 to 0.125 mm per side),
and print against a printed 3626c head, in both PLA and PETG. Pick the one
that holds without cracking. The commercial blog's 4.90-5.00 mm sits inside
that range. A whole-part scale change (as Orion suggests) also changes the
outside, so opening only the inner wall is cleaner. Whether the thinnest
details (crown points, the hand's clip) print cleanly with a 0.4 mm nozzle at
1x is untested; I did not measure their wall thickness.

---

## 5. If LDraw is a poor base: alternatives

- **No open, licensed parametric minifigure CAD turned up.** GitHub search for
  "minifigure", "minifig openscad" and "minifig cadquery OR build123d"
  [fetched, `gh search repos`, 2026-12-07] found rigging add-ons (EpicFigRig,
  GPL-3.0), scanners and trackers, but no figure geometry generator.
- `cfinke/LEGO.scad` (MIT) is a **brick** generator. Its README mentions
  minifigures only as a baseplate option [fetched, via `gh api`].
- The open-licence 10:1 "Brick Megafigure" on Printables
  (https://www.printables.com/model/411733) looks like the main community
  large figure, but the page returned 403, so I do not know its licence or how
  it was made [not fetched].
- **The realistic alternative is our own CAD**, with LDraw as the dimension
  reference: head radius 13 LDU, head height 28 LDU, stud and anti-stud from
  the `stud4o`/`4-4cylo` primitives, limb sizes from §2.2. Drawn from scratch,
  our geometry is not a derivative of any LDraw file. It is still a minifigure
  shape, so §1.4's trade-mark note still applies.

---

## 6. Scale: 1x versus 3x-4x

Flat-facet error on a round part = r × (1 − cos(π/n)), for n segments.
Arithmetic, not measured:

| Head radius | 16 segments (LDraw default) | 48 segments (`48\` hi-res) |
|---|---|---|
| 5.2 mm (1x) | 0.10 mm | 0.011 mm |
| 15.6 mm (3x) | 0.30 mm | 0.033 mm |
| 20.8 mm (4x) | 0.40 mm | 0.045 mm |

At 1x, 0.10 mm is under one layer and will not show. At 3x-4x, 0.3-0.4 mm
flats are about one layer at 0.2-0.4 mm layer heights and will show as facets
on the head and hats. Across all 16 parts, only ten `48\` hi-res primitive
files were pulled; most curves use 16 segments. A converter can swap in finer
primitives at load time without editing the parts (LDView's "primitive
substitution" does this, §3.1). The cost is more places where fine and coarse
edges meet, so more open edges to repair.

Other 3x-4x points:
- Open edges that a slicer can paper over at 1x become visible holes or
  missing walls on a 4x part.
- A 4x part has large flat areas that LDraw draws as single faces with no
  wall thickness; the slicer will fill them, but for a display figure we want
  control over walls, infill and the joints.
- Joints (hip pins, arm sockets, hand clips) at 4x need their own clearances
  (designed fit), not a scaled LDraw fit.

---

## 7. Recommendation

**Use LDraw as the base at 1x. Do not use it as the mesh at 3x-4x.**

1. **Base:** at 1x, yes, from the current library
   (`https://library.ldraw.org/library/official/`), not from Studio's stale
   copy. Ids as in §2.1: 3626c, 973 (or 76382), 3815b, 3816c, 3817c, 3818,
   3819, 3820, 4485b, 3833, 3878, 92814, 3898, 6131, 71015. At 3x-4x, model
   the figure in our own CAD and use LDraw only for dimensions.
2. **Conversion route, standard tools first:** three.js `LDrawLoader` +
   `STLExporter` in Node (maintained, MIT, already run in this project for
   loading). Try LeoCAD's OBJ export (installed) as a second route. Keep the
   §3.3 flattener as the measuring tool that counts open edges, not as the
   converter. Whatever converts must follow BFC (INVERTNEXT, mirrored
   matrices), weld at about 0.01 LDU, use 1 LDU = 0.4 mm, and map axes
   without a mirror: (x, y, z) → (x, z, −y). LDView is out: macOS removed it
   from this Mac.
3. **Repair step:** after welding, count open edges. If zero (head, legs,
   cap), send as is. For the rest, no tested repair exists on this Mac yet;
   try the candidates in §3.6 and re-count. Bambu's own "Fix model" does not
   work on macOS. Bambu does slice the open parts, so a 1x test print can go
   ahead before repair is solved, with a look at the layer preview.
4. **Fit:** print an anti-stud fit coupon against a printed head. LDraw draws
   both at 4.8 mm, so open the anti-stud by +0.10 to +0.25 mm on the
   diameter. PLA and PETG.
5. **Attribution line:** §1.5, one line per mesh, naming every author in the
   part's file tree (the converter collects them), the
   `/library/official/parts/<id>.dat` URL, CC BY 4.0 (add 2.0 if any file
   says so), "Modified: flattened, welded, scaled", and the LEGO trade-mark
   notice. Keep `CAreadme.txt` next to the meshes.

**Open risks**

- Most parts have open edges after welding (§3.3), cause not traced edge by
  edge. Slicing worked for the crown; print quality from open meshes is
  unchecked.
- No real report of a printed 1x LDraw minifig hat was found; fit is unknown
  until our own coupon prints.
- Fine details at 1x (crown points, hand clip) may be below what a 0.4 mm
  nozzle can print cleanly. Not tested.
- The minifigure shape is an EU-registered 3D trade mark. Fine for personal
  use as far as I found; a problem if anything is sold or branded.
- 92814 and 4485b say their shape came from LEGO Digital Designer. LDraw
  licenses them CC BY 4.0 anyway; whether LEGO has a claim is open.
- No repair for the open parts is tested on this Mac (§3.6).
- three.js and LeoCAD exports were not run on library parts; they may give
  cleaner or worse meshes than my flattener.
- Pages I could not open (Printables, MakerWorld, the Bambu wiki) are marked
  [snippet] or [not fetched] above. Forum threads were read through a
  summarising fetch, not raw.
