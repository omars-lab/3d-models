---
date: 2026-12-09
---

# brick-figures-1: supports put pieces on a second bed plate (headless)

**Status:** worked around, cause unknown. Opened 2026-12-09.

## What happened

`bambu slice coaster`'s geometry check slices a tag-stripped copy of the plate headless. It used
to pass on exit code alone and printed how many objects the first bed plate held, never comparing
that with the plate. With the brick figure added, it printed "10 object(s) loaded" for a 13-object
plate, and still passed. Studio's `result.json` showed two bed plates: the 10 figure parts on the
first, and the hat seat strip, shirt test and true-size cap on the second.

The check now fails, naming the missing objects, when the first bed plate holds fewer objects than
the plate has. It keeps Studio's `result.json` as `<plate>.verify.json` beside the plate, and
prints each bed plate's objects and estimated minutes.

## What was tried (3x figure, 13 objects)

| Supports | Brim | Other | Bed plates | Not on the first |
|---|---|---|---|---|
| per piece, tree | per piece, 5 mm | — | 2 | SHIRT |
| none | none | — | 1 | — |
| plate-wide (`supports-0.20.json`) | per piece | — | 2 | SHIRT |
| plate-wide | none | — | 2 | SHIRT |
| plate-wide | none | shirt last in the recipe (back row) | 2 | SHIRT |
| plate-wide | none | bed-edge margin of 10 mm | 2 | SHIRT |
| plate-wide | none | `--load-filaments` with two filaments | Studio crashed (exit null) | — |
| plate-wide | none | `--arrange 0` | 0 objects loaded | all |
| **bed only** (`supports-bed-only-0.20.json`) | none | — | **1** | — |

At 4x, with per-piece supports, the second bed plate held SEATS, SHIRT and CAP: two of those are
one color, so the second color is not the cause.

## What replaced it

Supports from the bed only, for the whole plate. It keeps all 13 on one bed plate headless, and it
is the better choice anyway: a support from the bed cannot start inside a joint socket and scar a
0.15 mm fit.

## Still open

Whether Bambu Studio itself (not the headless copy) keeps one bed plate, and where it puts the
supports, is checked by loading the plate in Studio. Why any other supports split the headless
slice is not known.
