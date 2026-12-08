---
status: draft
decisions:
  - D-133
---

# Brick figures and their hats — each of Omar's roles as a printed toy figure

**Premise.** Print each of the roles Omar plays (the CTO, the Learner, the Treasurer, about 88 in
all) as a small toy brick figure[^figure] with the role's emblem[^emblem] on its shirt, give each
role its own hat that prints on its own, and stand the figures in a printed trophy case[^case]
that matches the one on his roles page.

## The problem

Omar keeps his roles as folders of notes in his personalbook repo. On 2026-12-07 a page there
started showing them as a trophy case: one brick figure per role, emblem on the shirt, a hat on
the head ([the page, d-trophy-case.html](https://github.com/omars-lab/hats/blob/trophy-case/docs/role-icons/hat-shelf/design/d-trophy-case.html),
[its pull request](https://github.com/omars-lab/hats/pull/7)). He asked for the same thing on his shelf,
printed: "see how we can incorporate into the lego hub / 3d-print hub ... to actually print these
hats ... and lego men". Then two follow-ups: can the hats print **separate** from the figure
pieces, and is there a **standard** model of the figures to build on?

Nothing in this repo makes figures. Lego Lab[^lab] makes bricks and lists "minifig-scale
anything" and color as non-goals ([lego-lab-design.md](lego-lab-design.md) §1). Its clutch test
pieces are still unprinted, so no printed part here has yet been fitted to a real brick part.

## Why it matters, and why now

The roles page already draws the figures and hats from shared files, so the shapes and emblems
exist today. Printing them is the step from a picture of the roles to objects on a shelf. Done
without a plan, it goes wrong in three predictable ways: an emblem printed too small turns into a
blob, a hat printed for a real figure falls off or splits, and models copied from download sites
carry licences nobody checked. Each has a cheap answer, set out below.

## The idea

Three pieces, each built on something that already exists:

1. **The figure** starts from the LDraw parts library[^ldraw], the community's exact model of
   every brick part, free to use with credit, rather than from our own measurements. We change
   only three things: the size, the emblem inlaid in the shirt in a second color, and the hat
   seat fitted to our printer.
2. **The hats** are their own small prints. The same hat file serves two figures: at true size it
   goes on a real, bought figure; scaled up it goes on our own larger figure. Hats print first,
   because they are small and quick.
3. **The case** copies the real display cases the page copied: stepped ledges, a black four-stud
   stand[^stand] per figure, a name plate.

Two numbers are unknown, and a test print settles each before anything else is printed:

- **How big the figure must be** for the emblem to read. On a true-size figure the emblem's lines
  are 0.6 mm wide, about one pass of the 0.4 mm nozzle. The **shirt test** prints the same emblem
  at 1, 2, 3 and 4 times that size; the smallest that comes out clean sets the scale. The guess
  going in is 3 to 4 times (a figure 12 to 16 cm tall).
- **What hole grips a real head.** The **hat seat test** prints seven holes from 4.80 to 5.10 mm
  across, pressed onto a real figure's head stud.

A worked example: the CTO. The page draws a figure with a green shirt (the Business area) and the
CTO's emblem, a chip with an arrow, in cream on the chest. If the shirt test picks 3 times, the
printed CTO is about 12 cm tall, its emblem 21.6 mm across with lines 1.8 mm wide, and its cap
prints apart from it, sized to its 30 mm head.

## Context and interactions

```mermaid
flowchart LR
  omar(["Omar"]) -->|"picks a hat per role, says yes to each print"| feature["brick figures and hats"]
  page["roles page (personalbook)"] -->|"emblem files, hat drawings, figure drawing"| feature
  ldraw["LDraw parts library"] -->|"exact part shapes, with credit"| feature
  feature -->|"plate recipes and meshes"| slicer["slicing tool"]
  slicer -->|"sliced plate"| printer["printer"]
  printer -->|"hats, figures, case"| shelf(["Omar's shelf"])
```

**In the diagram:** the roles page[^page]; emblem[^emblem]; LDraw parts library[^ldraw]; slicing tool[^slicer].

## Use cases

```mermaid
flowchart LR
  o(["Omar"]) --> u1["put a printed hat on a real figure (new)"]
  o --> u2["stand a printed figure of a role on the shelf (new)"]
  o --> u3["see which roles are printed, from the roles page (new)"]
  s(["a session"]) --> u4["add a role's figure when its emblem exists (new)"]
  s --> u5["run the shirt and hat seat tests (new)"]
```

- **Put a printed hat on a real figure:** the hat is sized by the hat seat test.
- **Stand a printed figure on the shelf:** the figure at the scale the shirt test picks.
- **See which roles are printed:** an entry where the pages live by then (bikar's Studio, D-130).
- **Add a role's figure:** a role gets a figure once the roles page has its emblem (12 of 88 do).
- **Run the two tests:** [brick-figures-1](../plates/brick-figures-1.md).

## The user-facing surface

- **Now:** the plate page [brick-figures-1](../plates/brick-figures-1.md) (the hat seat strip,
  and the shirt test on one two-color bed, sliced with `slice coaster`), judged like any plate.
- **Later:** a "Brick figures" entry in bikar's Studio (D-130) listing each role's figure, hat
  and print status, linked from the trophy case page in personalbook.
- No change to Lego Lab's page.

## The pieces and where they live

```mermaid
flowchart TB
  subgraph pb["personalbook (roles page)"]
    fig["figure drawing: directions/figure/figure.svg"]
    hats["brick hats: directions/hats/brick-*.svg"]
    emb["emblems: directions/polar/*.svg"]
  end
  subgraph tdm["3d-models (this repo)"]
    tool["svg_outline.py --stroke (make-stencil skill)"]
    src["src/BrickFigures/*.scad"]
    plates["docs/design/plates/brick-figures-*"]
  end
  subgraph ext["outside"]
    ld["LDraw parts library"]
  end
  emb -->|"emblem lines"| tool -->|"emblem outlines"| src
  hats -->|"hat shapes"| src
  ld -->|"part meshes"| src
  src -->|"STL + sha256"| plates
```

Drawn at package level: the touched pieces are files and folders, not types, so a class diagram
would have nothing to show.

| Piece | Where | Status | Why it is touched |
|---|---|---|---|
| `svg_outline.py --stroke` | `.claude/skills/make-stencil/scripts/` | changed | Emblems are lines, not filled shapes; the tool kept only one filled outline |
| `emblems/<role>.scad` | `src/BrickFigures/` | new | Each emblem as solid outlines, generated, never imported as SVG |
| `ShirtTest.scad`, `HatSeatTest.scad` | `src/BrickFigures/` | new | The two tests that pick the scale and the hat seat |
| `brick-figures-1` | `docs/design/plates/` | new | The plate that prints the tests |
| figure, hats, emblems | personalbook `docs/role-icons/directions/` | reused | One source for the page and the prints |

## How it works

### The shirt test

The figure drawing on the roles page is in millimetres of a true-size figure. Its emblem box is
7.2 mm square, so the emblem's 24-unit grid is 0.3 mm a unit and its 2-unit line 0.6 mm wide.
`svg_outline.py --stroke 2` thickens each line into a solid shape with round ends;
`ShirtTest.scad` sets it into a plate at 1 to 4 times, as a flush inlay 1.2 mm deep, the depth
the coasters use (D-126). It comes out as two meshes, the plate and the inlay, already in place. A plate recipe names them
as one `parts:` item, each part with its color, and `bambu slice coaster` assembles them as one
object, so the inlay stays in its pockets. Every figure's torso with its emblem will go the same
way.

**Validator:** the shirt test picks a scale when one size prints with every line of the emblem
separate and unbroken, and the next size down does not.
PASS: at 3x the chip's pins and the arrow are separate lines; at 2x two pins have merged → the
figures print at 3x.
FAIL: every size, 4x included, shows merged or missing lines → the emblem is too fine for this
nozzle at any figure size we would print; thicken the emblem's lines for print (a `--stroke`
wider than 2) and test again, rather than printing larger.

### The hat seat test

Seven crowns, 9.4 mm across, with blind holes 2.2 mm deep from 4.80 to 5.10 mm across. The head
stud is about 4.9 mm across and 1.8 mm tall (one hobbyist's calliper measurements,
[Flickr](https://www.flickr.com/photos/61628236@N05/8354305365)); no source gives the hole inside
a hat, so it is measured, not assumed.

**Validator:** a hole size is the seat when the crown goes onto a real head without splitting
and lifts the figure upside down.
PASS: 4.95 goes on and lifts; 4.90 will not go on → the seat is 4.95.
FAIL: none goes on, or none lifts → print the next strip up (5.10 to 5.40) or down (4.60 to 4.90).

### The parts-library base

Settled by two independent researchers and a checker who re-ran the conversion:
[ldraw-figure-base-consolidated.md](../../research/ldraw-figure-base-consolidated.md) (the two
passes are [a](../../research/ldraw-figure-base-a.md) and [b](../../research/ldraw-figure-base-b.md)).

- **Converter:** three.js's LDraw loader and STL exporter, run in Node (three.js is already in
  bikar). LDView is not on this Mac, and LeoCAD cannot write STL. The parts come from the live
  library (`complete.zip` or single files), not the out-of-date copy inside BrickLink Studio, and
  not the All-In-One Installer, whose licence forbids changes.
- **Current part ids:** head 3626c, torso 973 (or 76382 with arms and hands), hips 3815b, legs
  3816c and 3817c, arms 3818 and 3819, hand 3820; hats 4485b (cap), 3833 (construction helmet),
  3878 (top hat), 92814 (mortarboard), 3898 (chef's hat), 6131 (wizard hat), 71015 (crown).
- **Which parts are ready:** converted with the library's ordinary 16-segment curves, the head,
  the legs and the cap come out as closed solids. The rest, six of the seven hats included, have
  seams (the crown is worst, 778 open edges) and need a repair step that runs on a Mac; none is
  tested yet. Bambu Studio's own repair is Windows-only, and its "manifold" flag does not mean
  closed, so the check counts open edges.
- **Finer curves break closed parts.** Swapping in the library's 48-segment curves opened the head
  and cap at 4x (0 to 256 and 0 to 384 open edges), because some curved pieces have no 48-segment
  version. So every part is converted at 16 segments.
- **1x is settled; 3x to 4x is not.** At 1x the library meshes are used as they are (repaired
  where needed, hat sockets opened). At 4x the 16-segment head has flats about 0.4 mm deep. A cheap
  test decides between library meshes and our own CAD at that size: print a 4x head (plain, and
  smoothed if a smoothed one stays closed) and one repaired open part, such as the torso. Joints at
  4x need fits we design (0.2 to 0.3 mm), since scaling a zero gap still gives zero.
- **Hat clearance:** the library draws the hat's socket at the stud's own 4.8 mm, with no gap.
  The hat seat test above brackets the opening both researchers predict (0.10 to 0.25 mm on the
  diameter).

### Naming and credit

The figure shape and the LEGO name are trademarks of the LEGO Group, and in the EU the figure
shape is a registered trademark. So these are "brick figures", with no LEGO name or logo on them
or on their pages, and they are not sold. Parts built from the LDraw library carry its credit
line in the model's notes: every author in the part's file tree (collected by the converter as it
reads the files), the part's library URL, "CC BY 4.0", the licence URL, and "Modified: converted,
welded, scaled". Two of the hats (92814, 4485b) record that their shape came from LEGO's own
design software; a risk to note, not a block. This is RAID A10, worked as an assumption (D-132).

## Alternatives and the decision

| Option | Pros | Cons | Implications |
|---|---|---|---|
| Inside Lego Lab | One place for everything brick | Its non-goals and its bikar-only path would have to change | Would pull figures into a parked product |
| **A product of its own, beside Lego Lab (picked)** | Reuses its fit work and test plates; changes none of its rules | One more product to keep | Its tests share Lego Lab's waiting clutch plate |
| Shapes from our own measurements | No licence questions | Slow, and every curve is a guess | Each part redrawn by hand |
| Shapes from model sites | Fast | Licences unchecked; some forbid sharing | Files kept out of git; nothing to build on |
| **Shapes from the LDraw library (picked, to be proven)** | Exact, complete, free with credit | Meshes may need repair | One credit line per model |
| Hats printed with the head | One print per figure | A hat cannot go on a real figure | Rules out the quickest first print |
| **Hats printed on their own (picked)** | One hat file serves real and printed figures | One more plate per batch | Hats can print before figures |

The decision is D-133.

## Glossary

[^figure]: **Brick figure.** A small toy person made of separate parts (head, torso, arms, hands, hips, legs) that click onto building bricks. A true-size one is about 4 cm tall.
[^emblem]: **Emblem.** The small line drawing that stands for one role on the roles page, drawn on a 24-unit grid with 2-unit lines.
[^case]: **Trophy case.** A glass-fronted display case with ledges, one figure on a stand per spot, a name plate under each.
[^lab]: **Lego Lab.** This repo's product for printing building bricks that fit real ones ([lego-lab-design.md](lego-lab-design.md)).
[^ldraw]: **LDraw parts library.** A free, community-made library that models every brick part exactly, used by most brick-building software. Shared under Creative Commons with credit.
[^stand]: **Four-stud stand.** The small black base, three by four studs, that a collectible figure stands on.
[^page]: **The roles page.** The trophy case page in Omar's personalbook repo, [d-trophy-case.html](https://github.com/omars-lab/hats/blob/trophy-case/docs/role-icons/hat-shelf/design/d-trophy-case.html).
[^slicer]: **Slicing tool.** This repo's `bambu` command, which turns a plate recipe into a file the printer runs.

## Appendix

- Figure measurements used (mm, true size): head 10.2 wide, 8.5 tall plus a 1.8 mm stud 4.9
  across; torso 10.6 wide at the top, 15.4 at the bottom, 12.8 tall; hips 2.2; legs 14.9. One
  hobbyist's calliper measurements ([Flickr](https://www.flickr.com/photos/61628236@N05/8354305365)),
  consistent with Brick Architect's 40 mm figure ([brickarchitect.com/scale](https://brickarchitect.com/scale/)).
- The page's figure drawing uses the same numbers:
  personalbook's [figure.svg](https://github.com/omars-lab/hats/blob/trophy-case/docs/role-icons/directions/figure/figure.svg).
- Brick hats share one seat on the head, `data-seat="12 17 12"` on a 24-unit grid; see personalbook's
  [hats README](https://github.com/omars-lab/hats/blob/trophy-case/docs/role-icons/directions/hats/README.md), "Brick versions".
- Rebuild the test meshes:
  `openscad -D 'part="base"' -o src/BrickFigures/shirt-test-base.stl src/BrickFigures/ShirtTest.scad`,
  the same with `part="inlay"`, and `openscad -o src/BrickFigures/hat-seat-test.stl src/BrickFigures/HatSeatTest.scad`.
