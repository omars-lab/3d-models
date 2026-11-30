---
date: 2026-11-30
produced-by: "researcher B (Claude Opus subagent)"
feeds: "docs/design/storefront/selling-rights.md and bikar's rights/designs/gBV_JTt3Kxk.json"
---

# Where the gBV coaster pattern comes from (researcher B)

**The question.** Is the pattern in our gBV drawing really on the Tomb of Itimad-ud-Daula in
Agra? The test is a dated photo or survey drawing, compared line for line. The answer decides
the selling-rights type in [selling-rights.md](../design/storefront/selling-rights.md#2-youtube-tutorials-redrawn):

- **2a** applies if it is a historical pattern: "Sellable with credit on our store."
- **2b** applies if it is Samira Mian's own composition: "Needs permission, on every channel."

**Not settled here:** her Patreon page says her teaching materials are "for personal use only".
That is type 2d, and this research does not touch it.

**Our drawing.** gBV is the coaster redrawn from Samira Mian's video gBV_JTt3Kxk. Its parts:

- the construction in bikar, patterns/Constructions/gBV_JTt3Kxk.bkr (bikar repo, not this one);
- its face drawing, [base.svg](../design/coaster/themes/gbv/base.svg);
- the notes in [pattern.yaml](../design/coaster/themes/gbv/pattern.yaml).

Tomb dates here come only from pattern.yaml's `contested:` list: "the 1620s", "finished about
1628". This is research, not legal advice.

## Answer

**The pattern is historical, and its lines match line for line.** One coaster detail differs.
That detail comes from how we cut the coaster out, not from a different pattern.

**What matches.** Every line of the tutorial's tile, repeated the way its rhombus repeats, lies on
the tomb's pattern:

- **Against Brian Wichmann's redrawing (Tiling Search P48):** exactly, at the scale of one tile.
- **Against two photos of the tomb wall:** by eye. One is David Wade's, undated. The other is
  Royroydeb's on Wikimedia Commons, camera date 13 October 2014.

**What differs.**

- **The coaster's outer faces.** The coaster is one whole rosette, the round flower-like unit the
  pattern repeats, cut out on its own. On the wall, the next rosette to the left and right cuts
  into it. So 6 of the coaster's 41 faces are not on the wall as drawn: the two five-pointed stars
  at 3 and 9 o'clock become bowtie-shaped stones, and four outer points change. The line check
  counts the same thing as 8 of the rosette's 80 lines (segments).
- **The flowers.** The wall has an inlaid gold flower in each star's centre. We have none.
- **The panel ends.** At the top and bottom of the panel, the rosettes come in mirrored, cut pairs.
  Our repeat carries straight on instead.

**Confidence: high** that the pattern is the tomb's. Two separate photos and one scholarly
redrawing show it. **Medium-high** that the match is line for line: exact against the redrawing,
by eye against the photos.

**The source it rests on most** is the Commons photo, because it is the one with a date. It is
"Decoration on the wall of the masoleoum of Itmad-ud-Daulah's tomb" (the page's own spelling), by
Royroydeb, CC BY-SA 4.0. The date is when the photo was taken, not when the stone was laid.

### Proposed values for the rights record

| field | proposed value |
|---|---|
| `where_the_pattern_comes_from` | historical |
| `historical_evidence` | Ten-fold rosette stone inlay on the Tomb of Itimad-ud-Daula, Agra (the 1620s), shown in Royroydeb's Wikimedia Commons photo taken 13 October 2014 (CC BY-SA 4.0) and David Wade's photo IND 0415 (undated), and redrawn by Brian Wichmann as Tiling Search P48. |
| `how_matched` | Our rosette's lines, recomputed from the construction, lie on P48's lines in 72 of 80 segments and in every line of one rhombus tile placed on a complete star, and by eye they sit on the stone joints of the 2014 photo, whose middle five rows follow our repeat; the 8 segments off P48 are the coaster's outermost ones, where the wall's next rosette cuts in. |
| confidence | high on historical; medium-high on line for line (exact against P48, by eye against the photos) |

## Sources

How each source was read:

- **fetched (raw):** I downloaded the file with curl and read its text or pixels myself.
- **fetched (summarizer):** the text came back through WebFetch's summarizing model. Quotes are
  close but may be reworded.
- **snippet:** seen only in a search result. No source below is a snippet.

**1. Royroydeb, "Irregular patterns Itmad-ud-Daulah"**
<https://commons.wikimedia.org/wiki/File:Irregular_patterns_Itmad-ud-Daulah.jpg>

- **Read:** fetched (raw) through the Commons API (the metadata JSON and the full 1823 × 2831 photo).
  The file page was fetched (summarizer).
- **Dates:** "DateTimeOriginal 2014-10-13 22:40:57". That is camera metadata: the photo's date,
  not the stonework's.
- **Maker:** Royroydeb, "Own work", CC BY-SA 4.0, Sony DSC-HX100V.
- **Description:** "Decoration on the wall of the masoleoum of Itmad-ud-Daulah's tomb".
- **Origin of the file:** it is extracted from "Decoration on the wall of the masoleoum of
  Itmad-ud-Daulah's tomb 3.jpg". That parent file has the same author, the same date and the same
  licence (fetched, summarizer).

**2. David Wade, Pattern in Islamic Art, IND 0415**
<https://patterninislamicart.com/single-id/460>

- **Read:** fetched (raw): the page's HTML and its 680 × 1000 photo.
- **Dates:** the page gives "CE / AH 1626 / 1036" as the monument's date (one of the dates
  pattern.yaml lists). It gives no date for the photo.
- **Maker:** David Wade (contributor).
- **The page says:** "Tomb of Itimud ad-Daula", Mughal, "Stone Inlay & Mosaic", and it links to P48.

**3. Brian Wichmann, Tiling Search data185/P48, "Itimad-ud-Daula's Tomb"**
<https://tilingsearch.mit.edu/HTML/data185/P48.html>

- **Read:** fetched (raw): the HTML, the GIF and the PDF. I turned the PDF into SVG with
  `pdftocairo` and measured that.
- **Dates:** it cites "Website: patterninislamicart.com, UK, 2015 … (1626AD, 1035AH)". So it gives
  AH 1035 where Wade's page gives 1036. Each is only what that page prints, not a date for the tomb.
- **Maker:** Brian Wichmann.
- **The page says:** "Photo by David Wade: IND 0415". The symmetry is "*2222 (pmm)", and it
  "Contains two regular 10-pointed star polygons with vertex angle of 72°".
- It also cites "Fig 12.9b of Brian Wichmann and David Wade, Islamic Design: a Mathematical
  Approach, Springer, 2017". **Not opened.**

**4. Brian Wichmann, Tiling Search data169/F6, "Itimad-ud-Daula's Tomb"**
<https://tilingsearch.mit.edu/HTML/data169/F6.html>

- **Read:** fetched (raw).
- **Maker and source:** Wichmann, from a "Photo on the Internet by M.W.Meister".
- **Why it is not ours:** its ten-pointed stars have points of "108°" and the pattern "Contains 28
  regular pentagons". Our stars have 72° points.
- pattern.yaml cites F6 for the fold count and the caption. It is a different pattern from the
  same tomb.

**5. Other Tiling Search entries for the tomb:** BR11, IND0428, CECIL3, AJL1, AJL2, P23N2, F78.

- **Read:** fetched (summarizer).
- **Result:** judged from the summarizer's text descriptions (fold counts, star angles, captions),
  not by looking at the drawings, none reads as our pattern. A look at the drawings could change this.

**6. Samira Mian, "#13 Tenfold - Itimad Ud Daula - Mughal India - How to draw Islamic Geometry"**
<https://www.youtube.com/watch?v=gBV_JTt3Kxk>

- **Read:** the page HTML, fetched (raw). I read the description, **not the video itself**.
- **Dates:** published 2017-12-13.
- **The description says:** "This pattern is from the Itimad Ud Daula, Agra in India." and
  "PHOTO CREDIT: www.patterninislamicart.com". It also says "the dotted lines of the rhombus
  indicate the tiles edge".

**7. Samira Mian's site, home page**
<https://samiramian.uk>

- **Read:** fetched (summarizer), and the result was cut short.
- **Result:** no mention of the tomb, and no statement that any pattern was adapted or simplified.

**Not searched:**

- Archnet's photos;
- the British Library and V&A collections;
- Ebba Koch's book plates;
- the Wichmann and Wade book figure (Fig 12.9b).

A dated survey drawing, if one exists, would most likely be in one of these.

## Samira's part: did she compose or simplify it?

She names the tomb as the source and credits Wade's site for the photo. That is probably the same
photo behind P48 (IND 0415), but her description does not name the photo. Her description also says
"the dotted lines of the rhombus indicate the tiles edge", so she teaches a rhombus tile. That one
line does not show it is the same rhombus our construction uses, or that she repeats it by straight
translation. I did not watch the video, so I cannot say whether the repeat checked here is hers or
something our construction added.

Neither her video description nor her home page says she adapted or simplified the pattern. That
silence is not evidence either way. The line comparison below is what settles it.

## Method

- **Our lines.** I recomputed the rosette's 80 line segments from the bikar construction. The
  construction builds a ring of 8 segments, mirrored, and turned 10 times. It also gives the
  rhombus tile.
- **Scale.** I matched the scale to base.svg. The ring's outer tip sits at 54.37 and the central
  star's outer point at 12.84, so the star's outer radius is 0.236 of the rosette's.
- **Against P48.** I placed the lines on P48's complete ten-pointed star. A line sample counts as
  "on" a P48 line if it lies within 1% of the star's radius of one.
- **Against the photos.** The photo checks are overlays read by eye:
  - our base.svg faces drawn on a rosette in the photo;
  - the rosette centres read off both photos at full size and fitted to our repeat.
- **What was not committed.** The scripts lived in a scratch folder, and the Wade and P48 pictures
  are not committed. The one committed picture uses only the Commons photo.

**One correction made along the way.** My first pass took the wrong scale (43.99 in place of
54.37). It made our repeat look 1.24 times denser than the tomb's. With the right scale, the
lattices agree. All numbers below use the right scale.

## Element by element

Four things are compared, and they are kept apart:

- **the tile**: the tutorial's rhombus tile, repeated (the construction);
- **the coaster**: one whole, uncut rosette (base.svg);
- **P48**: Wichmann's redrawing;
- **the wall**: the two photos.

The rights question turns on the tile against the wall. Coaster-only differences are our own cut.

| # | element | ours | the tomb | verdict |
|---|---|---|---|---|
| 1 | central ten-pointed star | points of 72° (inner/outer radius 0.7265) | P48: "10-pointed star polygons with vertex angle of 72°"; both photos: the same sharp star around the flower | **match** (exact against P48, by eye on the photos) |
| 2 | ring of 10 darts next to the star (4 corners each) | yes | P48: same faces within 0.001 of the star radius; photos: the black and grey darts | **match** |
| 3 | ring of 10 petals (6 corners) | yes | P48 same; photos: the white petals | **match** |
| 4 | ring of 10 gold five-pointed stars | coaster: 10 | P48 and both photos: 8 of them; at 3 and 9 o'clock a brown speckled bowtie-shaped stone (6 corners) instead, because the next rosette sideways shares that spot | **different on the coaster only.** The repeated tile has the bowties too, since its sideways neighbour sits at the same distance (6.155 star radii) |
| 5 | 10 outer points (6 corners, the rosette's rim) | coaster: 10 | 6 the same; the 4 beside 3 and 9 o'clock are reshaped by the same neighbour (largest corner gap 0.38 star radii) | **different on the coaster only**, same cause as row 4 |
| 6 | lines of one rosette | 80 segments | 72 of 80 lie wholly on P48 lines. The 8 that don't are the 4 copies each of two segments, pointing at the sideways neighbours: one leaves P48 at 2% of its length, the other at 78% | **match** except the coaster's outermost lines (rows 4 and 5) |
| 7 | the tile, repeated | rhombus with angles of 72° and 108°; repeat steps (3.08, ±4.24) star radii; rows 8.47 apart, same-row neighbours 6.155 apart | P48's tile around a complete star: 100% of the tile's line samples on P48 lines. The sideways neighbours: 98% (the 2% miss is not explained; the tile runs past the edge of P48's 612-point-wide drawing, which may be the cause, but I did not check which samples fail). The diagonal neighbours: 81.5%, and tiles two rows away about 40–50%. Both measure disagreement **with P48**, which mirrors there (next row) | **match within one tile** against P48 |
| 8 | how the rosettes repeat on the wall | straight translation, no mirror | Both photos: a row of mirrored, cut rosette pairs; then **five single rows** following one translation; then another mirrored pair row. P48 draws only one single row between pair rows, so it is a simplified version of the panel | **match** for the panel's middle (rows 1–5, and the centres of the inner member of each pair, whose stars are cut); **different** at the panel ends, which mirror |
| 9 | flowers in the star centres | none | every star has an inlaid gold flower: round with a dot in the single rows, a free-form one in the paired rows | **the tomb has, ours lacks** (inlay inside a face; no line of the pattern changes) |
| 10 | colors and stones | ours are chosen per theme | white marble, gold-yellow, black, grey and brown speckled stones | not compared (color is not the pattern) |

**Row 8, read from the photos.** I typed in the rosette centres by eye at full size. Each row was
given one y value, so this is a rough reading, not a measurement:

- **The countable fact:** five single rows between the paired rows, in both photos.
- **Fitting our repeat's fixed shape** (only origin and size free) to the Commons centres leaves
  an average miss of 16 px and a largest miss of 43 px. That is 0.61 of a star radius, at a fitted
  star radius of 70.7 px.
- **Wade's photo:** an average miss of 6 px and a largest of 11 px, at 24.9 px per star radius.
- **Row height over column width:** 1.42 in the Commons photo and 1.31 in Wade's. Ours is 1.376,
  between the two. Neither photo was corrected for camera angle, and the Commons misses grow
  toward one corner, as perspective would make them.

**Row 6 checked again away from P48's band.** I overlaid our rosette on a rosette in the fourth
single row of the Commons photo, centred at pixel (673, 1691). P48 would draw that row's diagonal
neighbours as cut stars. The photo shows them as whole rosettes with round flowers. Our faces sit
on the stone joints there too, except the bowties at 3 and 9 o'clock (row 4).

**What the photos do not show:**

- They do not show the whole tomb.
- The two photos may be the same panel or a matching twin. I could not tell.
- As pattern.yaml says, no text places this field on the building. The Commons description says
  only "on the wall of the masoleoum". Say "on the tomb".

## The comparison picture

![Side-by-side: the 2014 tomb photo, our rosette drawn on it twice, and our repeat over the whole panel](media/gbv-origin-b/commons-side-by-side.jpg)

Photo: Royroydeb, CC BY-SA 4.0, via Wikimedia Commons
(<https://commons.wikimedia.org/wiki/File:Irregular_patterns_Itmad-ud-Daulah.jpg>). Cropped, scaled
and lines added; shared under CC BY-SA 4.0.

**Top row:** a rosette in the first single row, alone and with our coaster's 41 faces (base.svg)
drawn in magenta.

**Middle row:** the same for a rosette in the fourth single row.

**Bottom:** the whole panel, lightened. It shows:

- orange rings: the rosette centres I read from the photo;
- magenta dots and blue rhombus tiles: where our repeat puts them, fitted for origin and size only;
- at the top and bottom, the outer member of each mirrored pair, where our repeat would put a
  dot about two star radii away.

Wade's photo and P48 were compared the same way but are not reproduced here, because neither
carries an open licence. Follow the links in Sources to see them.

## What would change this

- **A dated survey drawing that shows a different arrangement here.** For example, if this panel
  is a restoration. That would move "historical" to an open question.
- **Watching the video itself.** If the video's final drawing differs from the construction file
  (say, it adds or drops lines), the comparison would need redoing against the video.
- **For the coaster's outer faces.** If we want the coaster to be the wall's rosette exactly, we
  could draw the bowties at 3 and 9 o'clock in place of the two five-pointed stars. Whether that
  matters for rights is a call for the selling-rights doc, not this research.
