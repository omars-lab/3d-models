---
date: 2026-11-30
produced-by: researcher A (Claude Opus subagent), one of two independent researchers on the same question; pages opened by URL with a web-fetch tool, Wikimedia Commons records read through its public API with curl, images downloaded with curl and looked at, our lines drawn over the photo with a PIL script, web search for leads
feeds:
  - docs/design/storefront/selling-rights.md
  - bikar rights/designs/gBV_JTt3Kxk.json
---

# Is the gBV pattern really on the tomb of Itimad-ud-Daula? Researcher A

What this is: the raw findings on where the gBV coaster's pattern comes from. The coaster is
redrawn from Samira Mian's video gBV_JTt3Kxk, whose description says "This pattern is from the
Itimad Ud Daula, Agra in India." The question is whether a dated photograph or survey drawing of
the tomb shows the same pattern, compared with our drawing line for line. The answer decides the
rights type in [selling-rights](../design/storefront/selling-rights.md#2-youtube-tutorials-redrawn):
2a (a historical pattern, sellable with credit, plus her permission because of her written terms)
or 2b (her own composition, needs permission on every channel). It feeds the fields "where the
pattern comes from", "historical evidence" and "how matched" in bikar's record
`bikar:rights/designs/gBV_JTt3Kxk.json`. This is not legal advice.

How to read it:

- **Fetched** means I opened the page or the image itself on 2026-11-30. For HTML pages the fetch
  tool returns a model's reading of the page, so a quote is the tool's quote. Commons records were
  read as raw JSON from the Commons API, so those quotes are exact.
- **Snippet** means I saw it only in a search engine's result summary and did not open it. A snippet
  is a lead, not evidence.
- **Looked at** means I downloaded the image and viewed it. Every comparison below rests on images I
  looked at, never on a caption alone.
- "Not found in N sources" means I looked in the N sources named and the thing was not there. It does
  not mean it does not exist.
- Dates: a photo's date is the date of that photo, not of the inlay. The tomb's dates follow
  [pattern.yaml](../design/coaster/themes/gbv/pattern.yaml)'s `contested:` block: 1622 is the year
  Itimad-ud-Daula died, not a record of building starting; Ebba Koch dates the tomb AH 1036–37
  (1626–28); David Wade's catalogue gives 1626 (AH 1036); say "the 1620s" or "finished about 1628".

Sources are numbered **F1...** (fetched) and **S1...** (snippet only).

## The short answer

**Historical family, and the rosette itself is a near match; our coaster differs in two ways.**

The central part of our drawing sits on a rosette in a 2014 photograph of a panel on the tomb's
wall (F2, F1). These parts land on the stones with only the drift that perspective explains:

- the ten-pointed central star;
- the ten darts around it;
- the ten six-sided petals;
- the ring of ten five-pointed stars.

The rosettes repeat on a rhombic grid in both pictures.

It is not a line-for-line match of the whole coaster, for two reasons:

1. **The ten-pointed outline is our cut.** The coaster is one rosette with a ten-pointed outer
   outline. On the building no rosette stands alone: its outer points run into shapes it shares with
   the next rosettes. The outline is our choice of where to cut the field, not a closed shape on the
   wall.
2. **The joins between rosettes were not matched.** The shapes between rosettes are brown speckled
   bow-ties and grey or white fillers on the wall. When I repeat our tile, I get lines lying along
   the tile edges and corners that turn rather than run straight on. I could not make the two agree,
   and could not show they differ either. They stay unchecked.

The coaster shows only one rosette, so point 2 does not touch what we sell today. It would touch a
tiled product.

**Confidence:**

- **Medium-high** that the rosette (all four parts listed above, plus the rhombic repeat) is on the
  tomb.
- **Medium** that nothing in our coaster is Samira Mian's own composition. Her description presents
  it as the tomb's pattern, and no source I searched says she changed it. But the joins and the
  outer points were not traced.
- **Low** on where on the building the panel is. F2 shows it on a wall, under an inscription band,
  beside a pierced stone screen. Neither the photo nor any text I found says which wall, or whether
  it is inside or outside.

The one source it rests on most: Royroydeb's photo "Decoration on the wall of the masoleoum of
Itmad-ud-Daulah's tomb 3.jpg" (F2). It is CC BY-SA 4.0, taken 2014 by the camera's clock and
uploaded 2014-11-13, and it is the one our lines are drawn on below.

## The side-by-side

![Left: a rosette in the 2014 photo of the tomb panel. Middle: the same crop with our gBV ring drawn over it in magenta. Right: our ring alone, placed by the same map.](media/gbv-origin-a/gbv-ring-on-tomb-photo.jpg)

Photo: Royroydeb, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0), via Wikimedia
Commons, from "Irregular patterns Itmad-ud-Daulah.jpg" (a crop of "Decoration on the wall of the
masoleoum of Itmad-ud-Daulah's tomb 3.jpg"). Cropped further, and with our lines drawn over it.
This combined picture is shared under CC BY-SA 4.0.

How it was made:

- **The lines.** They are the 80 segments of bikar's ring
  (`bikar:patterns/Constructions/gBV_JTt3Kxk.bkr`: the eight segments, their mirror images, turned
  ten times). They were rebuilt in a scratch script, and the script's segments equal the .bkr's.
- **The placement.** A flat (affine) map pins three points read off the photo: the rosette's centre,
  and the centres of its up-left and up-right neighbors. Nothing else was fitted.
- **What a flat map cannot fix.** The photo was taken at a slight angle, so the outer lines drift by
  about 10 to 20 px out of a 600 px crop.
- **What is left out.** The Wade photo and Wichmann's drawing are not in this picture. Both are
  someone else's work under no open licence.

## Element by element

"Match" means our lines lie on the stone joints. "Near match" means same shape and place, with the
drift above. "Differs" means the shapes are not the same. "Unchecked" means I could not settle it.

| Element | Our drawing | The tomb photo (F1, F2) | Call |
|---|---|---|---|
| Central star | ten points, each tip 72° (every line runs in one of five directions, 18° + 36k, so every angle is a multiple of 36°) | a white ten-pointed star; P48's text says "10-pointed star polygons with vertex angle of 72°" (F5) | near match |
| Darts around the star | ten narrow four-sided regions between the star's points | ten black or grey darts in the same places; which are black and which grey varies from rosette to rosette | near match |
| Petals | ten six-sided regions outside the darts | ten white six-sided pieces | near match |
| Ring of small stars | ten five-pointed stars, 36° tips | ten gold five-pointed stars around each rosette | near match |
| Centre | empty | a small gold flower roundel with a black dot inside the star | the photo has a filler we lack (an inlay detail, not a line of the pattern) |
| Outer ten points | a closed ten-pointed outline at radius 1.0 | the same directions run on into shapes shared with the neighboring rosettes and into brown speckled fillers; no closed outline | differs: the outline is our cut of the field |
| Repeat | rhombus with 72° and 108° corners; neighbor distances 1.453 across, 2.0 up and 1.236 on the diagonal; ratio 1.618 | rhombic; rough reading off the pin points: about 69° and a ratio of about 1.65, both bent by perspective | near match |
| Between rosettes | when our clipped tile is repeated, 19 clipped segments lie along the tile edges; every line that reaches an edge meets a line in the next tile (no open ends), but many meet at turns of about 9°, 18° or 108°, not straight on | brown speckled bow-ties and grey or white fillers | unchecked: they do not look alike, but my clipping may not be how the video means the tile to repeat |
| Colors | none (a one-color coaster) | white marble, gold, black, grey and brown stone, spread unevenly across the panel | not a line question |

What the video adds: its description says "the dotted lines of the rhombus indicate the tiles edge
and should be erased when done by hand" (F9). So the video teaches a repeating rhombic tile, the
same kind of repeat the wall shows. Its final frame (in this repo:
[video-gBV_JTt3Kxk.png](../working-model/feedback-requests/2026-09-29-open-calls-media/video-gBV_JTt3Kxk.png))
shows the rosette clipped to that rhombus. The coaster takes one whole rosette instead
([gBV-top.png](../working-model/feedback-requests/2026-09-30-top-three-renders-media/gBV-top.png)).

### Wichmann's drawing (P48) has something neither our drawing nor F2 shows

The text of Tiling Search P48 (F5) agrees with our drawing on every point it states:

- the symmetry group pmm;
- every angle a multiple of 36°;
- 72° ten-pointed stars;
- five-pointed stars with 36° tips;
- one of its tiles is a kite.

**Its drawing does not agree in every row.** Some rows show full ten-pointed stars. The rows
between show shapes that look like two half-stars joined and stretched, and places where black darts
meet around white centres.

**I did not find that in F2.** I looked at the top and bottom halves of the full panel. Every rosette
there looked complete, and only the colors were uneven.

**Three readings are possible, and none is settled:**

- P48 records an irregularity in one panel;
- P48 records a different panel (P48 is drawn from Wade's photo IND 0415, F4, not from F2);
- P48 is a drawing slip.

Looked at by eye, Wade's photo (F4) shows ten-fold rosettes on a rhombic grid ringed by gold
five-pointed stars, like F2.

## Did Samira Mian compose or simplify it?

**Not found in 4 sources:**

- the video's own description (F9);
- the front page of her site (F10);
- a web search for her name with the tomb and "tenfold";
- a web search for her site with the tomb's name.

The video description, read from the page itself (F9, published 2017-12-13), says the opposite: "This
pattern is from the Itimad Ud Daula, Agra in India." Her site lists a "Five & Tenfold Patterns"
series but does not name this tomb or say anything about changing patterns (F10; the fetch tool
returned a shortened page, so the rest of the site is unread).

**Our drawing, measured, has nothing that the panel lacks inside the rosette.** The one thing
in the coaster that is not on the wall as a closed shape is the ten-pointed outline. That is our cut,
not hers.

**The hedges:**

- Her own words are a claim, not evidence. The match above is the evidence.
- Not finding a statement is not proof she changed nothing.
- The joins between rosettes are unchecked.

## Where and when

**The tomb.**

- The tomb of Itimad-ud-Daula, Agra.
- Building dates: the 1620s, finished about 1628, per the `contested:` block cited above.
- David Wade's page gives "1626 CE / 1036 AH" (F4); that is a date for the building.
- **No source I opened dates the inlay of this panel itself.** Not found in F1–F8 and F11.
- So "on the tomb, built in the 1620s" is supported. "This panel was inlaid in 1626–28" is not.

**The photo (F2).**

- Its file record gives DateTimeOriginal 2014-10-13 22:40:57, from a Sony DSC-HX100V.
- That is the camera's clock. The light in the photo is daylight, so the clock's hour, and maybe its
  date, are wrong.
- The upload date, 2014-11-13, is firm. The photo was taken no later than that.
- Royroydeb marks it "own work".

**The crop (F1).** "Irregular patterns Itmad-ud-Daulah.jpg" was cut from F2 by a different Commons
user, Wakobear, on 2026-09-12. Its upload note reads "cropped 47% horizontally, 39% vertically, 68%
areawise, rotated -1°". So the crop is 2026; the photo is 2014.

**Where on the building.**

- F2 shows the whole panel: a rectangle of rosettes framed by floral inlay borders, below a carved
  inscription band, with a pierced stone screen window to its left.
- F3, by the same photographer, has a camera time 12 seconds earlier (22:40:45). It shows a ten-fold
  panel along its top edge, above a lower panel of a different, six-fold pattern with floral
  borders.
- That suggests the ten-fold panel sits above a lower (dado) panel. Neither photo says which wall,
  or inside or outside.
- The `contested:` block's rule stands: say "on the tomb".

## Sources

| # | What | Link | Fetched or snippet | Date | Maker | What it gave |
|---|---|---|---|---|---|---|
| F1 | "Irregular patterns Itmad-ud-Daulah.jpg", Commons file and its upload record (API) | https://commons.wikimedia.org/wiki/File:Irregular_patterns_Itmad-ud-Daulah.jpg | fetched, image looked at | crop uploaded 2026-09-12 | photo Royroydeb; crop Wakobear | the rosette our lines are drawn on; CC BY-SA 4.0 |
| F2 | "Decoration on the wall of the masoleoum of Itmad-ud-Daulah's tomb 3.jpg", full 3456×4608 image and record (API) | https://commons.wikimedia.org/wiki/File:Decoration_on_the_wall_of_the_masoleoum_of_Itmad-ud-Daulah%27s_tomb_3.jpg | fetched, image looked at (whole, top half, bottom half) | camera clock 2014-10-13; uploaded 2014-11-13 | Royroydeb, own work, CC BY-SA 4.0 | the whole panel in place on the wall; every rosette complete, colors uneven |
| F3 | "... tomb 1.jpg", 1280 px preview and record (API) | https://commons.wikimedia.org/wiki/File:Decoration_on_the_wall_of_the_masoleoum_of_Itmad-ud-Daulah%27s_tomb_1.jpg | fetched, image looked at | camera clock 2014-10-13 22:40:45 | Royroydeb, CC BY-SA 4.0 | the ten-fold panel above a six-fold lower panel |
| F4 | David Wade, Pattern in Islamic Art, IND 0415 | https://patterninislamicart.com/single-id/460 | fetched, image looked at (not kept, not committed) | building "1626 CE / 1036 AH"; photo date not given | David Wade, "© 2026 David Wade" | same family by eye; no place on the building |
| F5 | Brian Wichmann, Tiling Search P48 (HTML, PDF, GIF) | https://tilingsearch.mit.edu/HTML/data185/P48.html | fetched | page undated; cites Wichmann and Wade 2017, Fig 12.9b | Brian Wichmann | pmm; 72° ten-pointed stars; 36° five-pointed stars; a kite; all angles multiples of 36°; drawing has stretched shapes in some rows |
| F6 | Tiling Search F6 | https://tilingsearch.mit.edu/HTML/data169/F6.html | fetched | page undated | Brian Wichmann, from an M. W. Meister photo | a different ten-fold pattern from the tomb (108° stars, regular pentagons); not ours |
| F7 | Tiling Search IND0428 | https://tilingsearch.mit.edu/HTML/data189/IND0428.html | fetched | page undated | Brian Wichmann, from Wade IND 0428 | a six-fold pattern from the tomb; not ours |
| F8 | "Inlay Pattern from the Exterior of the I'timad ud-Daulah tomb in Agra.png", 1280 px preview and record (API) | https://commons.wikimedia.org/wiki/File:Inlay_Pattern_from_the_Exterior_of_the_I%27timad_ud-Daulah_tomb_in_Agra.png | fetched, image looked at | 2018-08-17 | Nina Garman, public domain | an eight-fold star pattern; not ours |
| F9 | The video's own page, description and publish date read from the page's HTML | https://www.youtube.com/watch?v=gBV_JTt3Kxk | fetched (the fetch tool got no description; curl of the page did) | published 2017-12-13 | Samira Mian | "This pattern is from the Itimad Ud Daula, Agra in India."; the rhombus is the tile's edge, to be erased |
| F10 | Samira Mian's site, front page | https://samiramian.uk | fetched (page shortened by the tool) | read 2026-11-30 | Samira Mian | a "Five & Tenfold Patterns" series; nothing on this tomb or on changing patterns |
| F11 | Commons category "Decoration of the Itmad-Ud-Daulah's Tomb", file list (API) | https://commons.wikimedia.org/wiki/Category:Decoration_of_the_Itmad-Ud-Daulah%27s_Tomb | fetched (list only; files beyond F1–F3 and F8 not opened) | read 2026-11-30 | Commons | leads: more Royroydeb photos ("tomb", "tomb 0", "4", "5"), a 1976 photo, a c. 1810 watercolor of the interior |
| S1 | Samira Mian handout, "Exploring Eightfold" | https://www.birs.ca/workshops/2021/21w2240/files/Samira_Mian.pdf | snippet | 2021 workshop | Samira Mian | not about this pattern |
| S2 | Guy J. Brown, "geometric pattern itimad ud daulah" | https://www.guyjbrown.com/posts/geometric-pattern-itimad-ud-daulah/ | snippet | not seen | Guy J. Brown | a panel built from a hexagonal tile; probably the six-fold lower panel, not ours |
| S3 | Qatar University record, "Mausoleum of Itimad-u-Dawla, 1628 AD, analysis of a wall pattern" | https://qspace.qu.edu.qa/handle/10576/36577?show=full | snippet | not seen | not seen | a lead for a measured survey; not opened |

Also read, inside our own repos: `pattern.yaml` (its sources and `contested:` block); bikar's
`gBV_JTt3Kxk.bkr` and `rights/designs/gBV_JTt3Kxk.json` on bikar's main; the storefront's
history check, coffee-house-storefront docs/research/2026-10-06-naqsh-history-consolidated.md, read
only.

**Leads for the other researcher or the checker** (not opened):

- the other Royroydeb photos in F11 ("tomb", "tomb 0", "4", "5"), which may show the wall around the
  panel and say which side it is on;
- the 1976 photo "Agra-36-Grabmal des Itimad-ud-Daula-Pietradura-Arbeit-1976-gje.jpg";
- S3, which might be a measured survey of a wall pattern.

## Proposed values for the rights record

- **where_the_pattern_comes_from:** historical.

  The rosette is the tomb of Itimad-ud-Daula's ten-fold rosette. The coaster's ten-pointed outline
  is our cut of that field, and belongs in "our changes".
- **historical_evidence:** A ten-fold rosette panel on a wall of the tomb of Itimad-ud-Daula, Agra
  (built in the 1620s, finished about 1628), photographed in 2014 by Royroydeb (Wikimedia Commons,
  "Decoration on the wall of the masoleoum of Itmad-ud-Daulah's tomb 3.jpg", CC BY-SA 4.0). It is
  also catalogued as Tiling Search P48 from David Wade's photo IND 0415.
- **how_matched:** Our ring's lines were drawn over one rosette of the 2014 photo, placed by three
  rosette centres. They fit the ten-pointed star, darts, petals and ring of ten five-pointed stars:

  - within perspective drift;
  - with the rhombic repeat agreeing;
  - with the joins between rosettes not checked.

  The picture is `docs/research/media/gbv-origin-a/gbv-ring-on-tomb-photo.jpg`.

**Confidence:**

- medium-high for "historical" on the rosette;
- medium for "nothing in the coaster is her composition";
- low on where on the building.

This would move gBV from 2d toward 2a: sellable with credit once Samira Mian's written permission is
on file. Her written terms (the record's `creators_stated_terms`) are a separate question, and this
research does not answer them.

**What would change the answer:**

- a photo of a joint between rosettes that shows lines our tile lacks or adds (a 2a-with-changes
  call, still not 2b for the coaster's single rosette);
- a statement by Samira Mian that she redrew or simplified the rosette;
- a survey drawing that disagrees with the 72° tips or the five-pointed stars.
