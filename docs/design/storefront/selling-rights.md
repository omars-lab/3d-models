---
status: draft
date: 2026-11-29
produced-by: "checker (Claude Opus subagent), consolidating two independent research passes (A and B) and re-opening their sources"
feeds: "call 9 of the storefront design (which designs may be sold) and D-102"
---

# Can we sell this coaster? Selling rights by source, checked

**Status:** draft, 2026-11-29. This is the consolidated doc to act on. It merges two independent
research passes ([A](selling-rights-a.md), [B](selling-rights-b.md)), and a third agent re-opened
the sources behind every claim the verdicts rest on (see [Verification](#verification)). A lawyer
has not read any of it.

**Since 2026-11-30 nothing here holds a listing.** Omar: "code wise ... having legal holds is a smell
... i want to remove all such logic and instead, add the proper assumptions to our raid log"
([D-132](../../working-model/decisions-log.md#d-132--legal-questions-are-assumptions-in-the-raid-log-not-holds-in-code)).
bikar's rights record and its check were taken out, and each open legal question below is now an
assumption in the [RAID log](../../raid.md) (A2 to A9), which we proceed on. Omar works them with a
lawyer, and risk R1 there says what happens if one fails. This doc stays as the research behind
those assumptions and the lawyer's reading list. Where it says "held", "hold" or "the check", read
it as the research's recommendation at the time, not a rule anything enforces.

## The premise and the question

We are a small US business. We sell 3D-printed drink coasters (FDM, in PLA) with Islamic geometric
patterns through our own Shopify store. Etsy may come later (D-102 says "Etsy later"), and we may
ship to the UK and the EU.

Every design starts from something we learned from, of one of six kinds:

1. **A historical pattern or a public-domain book**, such as a Mughal monument or Jules
   Bourgoin's *Les éléments de l'art arabe* (1879).
2. **A YouTube tutorial.** We watch it, redraw the construction step by step in GeoGebra, then
   rebuild it in our own pattern language. No frames of the video are kept.
3. **A construction from Eric Broug's 2008 book**, which is under copyright.
4. **A GeoGebra file another user uploaded.**
5. **A third-party STL or 3MF file** from a model site.
6. **Our own variations**: frames, sizes, colors, splits into pieces, color themes.

The question, for each kind: may we sell coasters made from it, what must we write down to show
that, and is our coaster a "derivative work" of what we learned from?

This is research, not legal advice.

## The short answer

**Is our work a derivation?** Only of what we actually copy that someone owns. US law calls a
work a "derivative work" when it recasts or adapts someone else's protected expression (17 U.S.C.
§101). Learning a method is not that: copyright never covers "any idea, procedure, process,
system, method of operation" (§102(b)), and the Copyright Office says that "merely incorporating
a word, letter, number, or common geometric shape from one or more preexisting works does not
constitute derivative authorship" (Compendium §311.1). So:

- **When we take only the method and a pattern that is centuries old,** our coaster is not a
  derivative of the tutorial or the book we learned it from. It is a copy of a public-domain
  pattern, which anyone may make and sell.
- **When we take a teacher's or author's own composition** (their own arrangement, or their own
  choice of what to keep and leave out of an old design), our coaster probably *is* a derivative
  of their work, and we need their permission. That protection is "thin" (Tufenkian, 2d Cir.
  2003): it covers their particular choices, not the pattern family.
- **When we use someone's file** (a GeoGebra upload, an STL), what we may do is set by that file's
  licence, whatever the law says about the pattern underneath.
- **Our own changes** (size, colors, splitting into pieces, a frame) almost never give us a
  copyright of our own and never clean up a source we had no right to use (Compendium §311.2,
  §906.3). A design takes the verdict of what it was built from.

So the deciding fact for most designs is one question: **where does the pattern itself come from?**
If we can show it on a dated old monument or in an old book, it is sellable on our store, with a
credit line as good practice. If it is the creator's own, or we cannot yet tell, it waits. Two
questions cut across every design and are not settled: whether drawing in GeoGebra counts as
commercial use of GeoGebra, and whether Etsy counts a faithful redraw of a historical pattern as
"a seller's original design". Both researchers agree on all of this; where they differ is listed
under [Where A and B disagreed](#where-a-and-b-disagreed).

**How sure:** high on the US law of methods and public-domain patterns (statute, Supreme Court,
Copyright Office, all re-read). Medium on where a teacher's own composition starts, which is a
matter of degree that no source draws for geometric patterns. Low on GeoGebra, on Etsy, and
abroad.

## By source type

Each section gives the verdict, the conditions, how sure, what would change it, and whether the
two passes agreed. Sources are named by pass: "A-F17" is researcher A's source F17 and "B-F14" is
researcher B's source F14. They are numbered separately, so A-F15 and B-F15 are different pages.

### 1. Historical patterns and public-domain books

**Verdict:** sellable on our store. Credit the source as good practice; no law found requires it
in the US.

**Conditions:**
- The record names the old source: the building and city, or the book, plate and page, and its
  date. Bourgoin's 1879 book is on the Internet Archive under the Public Domain Mark (A-F36,
  re-checked), and US works published before 1931 are in the public domain (A-F41, re-checked).
- We drew it ourselves from the old source, or from a modern drawing we checked against the old
  source. A faithful copy of a public-domain work gets no new copyright: the Copyright Office
  refuses a photograph that is "merely a 'slavish copy'" of a public-domain painting, and refuses
  "merely recasting a work from one medium to another" (Compendium §909.3(A), §311.2). This
  transfers to a hand redraw because the rule in both places is the same: a copy that adds no
  creative choice gains no copyright, so no one who redrew the plate before us owns it either.
- If we worked from a *modern* redraw (a book, a website), our drawing must match the old source,
  not the modern author's own choices. Tufenkian found that a designer who "selectively eliminated
  numerous design motifs" from two public-domain carpets owned a thin copyright in that selection
  (A-F11, B-F8, re-checked). Copying the modern selection needs permission.

**How sure:** high in the US for a pattern traced to a dated source. Medium when it came through a
modern redraw.

**What would change it:** finding that the "historical" pattern is really a modern author's
composition, or a lawyer reading Baker v. Selden's carve-out (below, under type 2) as reaching
the old pattern itself. On Etsy, see [the Etsy question](#etsy-and-a-faithful-historical-redraw) (assumption A7).

**A and B:** agree on the verdict and the confidence. A alone fetched the Bourgoin record and
the 1931 rule. Both cite Compendium §313.4(J), but B alone quoted its list, which names "standard chevron" and
"Familiar religious symbols such as crosses, stars, crescents" among things no one can register,
with the closing line that a larger design using them "may be registered if the work as a whole
contains a sufficient amount of creative expression" (Compendium §313.4(J), B-F5, re-checked).

### 2. YouTube tutorials, redrawn

This type splits four ways on where the pattern comes from.

**2a. The tutorial teaches a pattern we traced to a historical source.** Sellable with credit on
our store.
- The method is free. Baker v. Selden (1879): "The description of the art in a book, though
  entitled to the benefit of copyright, lays no foundation for an exclusive claim to the art
  itself." Bikram (9th Cir. 2015): "beauty is not a basis for copyright protection", and the
  sequence "falls squarely within Section 102(b)'s exclusions" (both re-checked).
- The Copyright Office lists "An extrapolation or application of an idea or system that always
  produces substantially the same result" among things it cannot register (Compendium §313.3(A),
  A-F7, B-F5, re-checked). Following a compass-and-ruler construction to its fixed result fits that.
- **Flagged, one pass only (B-F9, re-checked):** Baker itself says "these observations are not
  intended to apply to ornamental designs, or pictorial illustrations addressed to the taste. Of
  these it may be said, that their form is their essence." So the method rule protects us in
  *learning* the construction, but it does not make the drawn pattern free. The pattern is free
  only because it is old. That is why the historical source is required, not optional.
- **Flagged, one pass only (B-F13, re-checked):** YouTube's terms (December 15, 2023) say "You
  may view or listen to Content for your personal, non-commercial use", and forbid using the
  Service "to view or listen to Content other than for personal, non-commercial use". This is a
  contract term, not copyright. Whether watching a video to learn a method, then selling objects
  made with that method, is "other than personal, non-commercial" viewing is not settled by any
  source either pass found. It is the reason this row is medium, not high.
- **Credit wording:** say what we learned and from whom, never that the creator made or endorses
  the product: "Construction learned from [creator]'s tutorial; pattern from [historical source]."
  B adds (flagged, one pass, B-F25) that wording implying endorsement could raise a false
  endorsement claim under the Lanham Act §43(a).

**2b. The tutorial teaches the creator's own composition.** Needs permission, on every channel.
The Copyright Office refuses "common geometric shapes" but registers a pattern in an "unusual
pattern" rather than a "preordained or obvious arrangement" (Compendium §906.1, re-checked), and
the Review Board refused one simple arrangement because "A mere simplistic arrangement of
non-protectable elements" is not enough (Commvault, 2017, B-F12, re-checked). So a teacher's own
arrangement can be protected, thinly. Medium confidence: where "own arrangement" starts for an
Islamic pattern is a matter of degree.

**2c. We have not yet found where the pattern comes from.** Hold: not listed anywhere until the
origin is found. Without the origin we cannot tell 2a from 2b. (Only B named this case.)

**2d. The creator has written that their materials are for personal use only.** Ask first.
Samira Mian's Patreon page says: "All teaching materials and resources provided by me are for
personal use only." and that they "must not be used, copied, or distributed for any paid
workshops, classes, or commercial purposes" "without my prior written permission." (A-F14,
re-checked.) Whether that statement, on her Patreon page, binds someone who watched a free
YouTube video is not settled; it may, or it may reach only her paid materials. Low confidence on
the law, high confidence that asking settles it. She also sells tutorial packs and merchandise on
her own site (A-F15), so selling may matter to her. (A fetched this page; B saw it only as a
search snippet, B-S9.) **This was the gBV coaster's case**, since gBV is redrawn from her video
gBV_JTt3Kxk. On 2026-11-30 gBV was traced to the tomb of Itimad-ud-Daula and Omar set her terms
aside ([D-131](../../working-model/decisions-log.md#d-131--gbv-is-historical-and-may-be-listed-with-credit-to-the-tomb-without-waiting-for-the-video-maker)), so gBV is now 2a. Her statement stays on its record.

**What would change type 2:** a court or a lawyer reading YouTube's viewing clause as reaching
what we make after watching; a creator's written permission (moves 2b and 2d to sellable with
credit); finding the historical source (moves 2c to 2a).

**A and B:** agree on 2a and 2b. A rated 2a medium-high and did not report YouTube's viewing
clause (A wrote "Not found on that page: any term about ideas, techniques or knowledge learned
from watching", while hedging that "otherwise use" might be read to reach it); B rated it medium
because of the clause.
The checker re-read the clause and sides with B's rating. 2c is only B's; 2d is only A's.

### 3. Constructions from Broug's 2008 book

**Verdict:** the same split as type 2, on where the pattern comes from.
- **Historical, confirmed in an old source by us:** sellable with credit ("Construction learned
  from Eric Broug's *Islamic Geometric Patterns*"). Never copy the book's drawings, photographs
  or text; draw from the construction and check against the old source.
- **His own design, or not found anywhere older:** needs permission.

The book is under copyright (A-S2, snippet only: "All Rights Reserved"; neither pass held the book
itself). No permissions statement was found on his site (A-F16). B saw a quote of Broug welcoming
use of his work (B-S8, snippet only, flagged) that is not a licence and does not change the
verdict.

**How sure:** medium. **What would change it:** written permission from Broug; a lawyer finding
that following his numbered steps copies his drawings' expression.

**A and B:** agree.

### 4. GeoGebra files other users uploaded

**4a. The file itself, or a design taken from it.** Do not sell without permission from its
author, and GeoGebra's commercial licence if they say one is needed.
- GeoGebra's Website Terms (last updated November 27, 2025) grant "Website Content" under Creative
  Commons Attribution-NonCommercial-ShareAlike 4.0, say "You must not use any part of the Website
  Content for any commercial purpose without obtaining a License to do so from us", and treat
  "authored" materials the same way (clause 3; A-F17, B-F15, re-checked). The NonCommercial
  licence defines NonCommercial as "not primarily intended for or directed towards commercial
  advantage or monetary compensation" (A-F21, B-F16, re-checked).
- **Re-check found more than either pass:** the terms define Website Content as "The materials on
  our Websites, such as documents, files, text and graphics" (clause 2) and do not name user
  uploads; uploads are handled in clause 9, which gives GeoGebra a licence but says nothing about
  what other users may do. The House Rules (February 7, 2024) clause 6 says the user-content pages
  are "provided for your private and non-commercial use". That points the same way, and it is the
  checker's reading alone, so it is flagged. Both passes said uploads are covered by implication,
  not in so many words, and that still holds.
- The upload A checked, cjAFU4ck by Stewart C. Russell, shows only "© 2026 GeoGebra®" and cites
  "Eric Broug's 'Islamic Geometric Design' p.204-205" (A-F20, re-checked). So that one also
  carries type 3's question.

**4b. The same pattern, re-derived by us from a historical source, without the file.** As type 1
or 2a. The file's licence covers the file, not the old pattern, and CC licences do not reach what
copyright does not protect (A-F21 §8(a), A-F22).

**How sure:** medium-high that 4a may not be sold; medium on 4b. **What would change it:** the
upload's author granting a licence, or GeoGebra saying uploads are not Website Content.

**A and B:** agree.

### 5. Third-party STL and 3MF files

**5a. Licensed for commercial use (CC BY, CC0, a paid commercial tier).** Sellable with credit on
our store, exactly as the licence says. CC BY 4.0 lets us "reproduce and Share the Licensed
Material" and requires "identification of the creator(s)" (B-F27, re-checked by the checker from
the legal code). On Etsy: do not sell, since the file is not our design (below).

**5b. Non-commercial or personal-use licences (CC BY-NC, MakerWorld's Standard Digital File
License, most default site terms).** Do not sell without the creator's written permission.
MakerWorld's standard licence, in the copy posted on Bambu's forum, says "You shall not share,
sub-license, sell, rent, host, transfer, or distribute" printed versions (A-F24, re-checked;
still a forum copy, not MakerWorld's own page). Printables' terms say the site itself grants no
licence for the files, so each file's own licence decides (A-F23; the checker could not re-open
it, see the appendix).

**How sure:** high for 5b and for CC BY on our store; medium for CC BY-SA and paid tiers, which
neither pass read in full. **What would change it:** the file's licence text as saved on the day
we took it.

**A and B:** agree. A rated 5a medium-high, B high for CC BY; the checker's re-read of the CC BY
legal code supports high for CC BY.

### 6. Our own variations

**6. Changes to a design we got from elsewhere** (size, colors, frame, split, theme): the design
keeps the verdict of its source. "Mere coloration or mere variations in coloring alone" cannot be
registered, nor a designer who "simply created multiple colorized versions of the same basic
design" (Compendium §906.3), and "Merely recasting a work from one medium to another alone does
not support a claim" (§311.2; all re-checked). Our changes neither help nor hurt. High.

**6'. Our own original composition** (a new arrangement, not a copy of one): sellable, and we may
own a thin copyright in it (Feist: "Originality does not signify novelty", re-checked). Medium-
high. (Only B made this a separate row; A treats every design as built on a source.)

### Selling abroad

**Verdict:** unsettled. Most of what we found points to "credit the author and do not distort the
work" as the practice that keeps us safe, but no pass read a foreign originality test against a
geometric pattern.
- UK: the right to be named as author "is not infringed unless it has been asserted" (CDPA s.77),
  and a separate right objects to "derogatory treatment", meaning "distortion or mutilation" of
  the work (s.80; both re-checked).
- France: the author's right to respect for "son nom, de sa qualité et de son oeuvre" (name,
  standing and work) is "perpétuel, inaliénable et imprescriptible", that is, it never expires
  and cannot be sold (CPI L121-1, re-checked). Even a long-dead author's heirs can in principle
  invoke it.
- US: the matching right (VARA, §106A) covers only "works of visual art", which exclude "applied
  art", so there is no US right to be credited on a coaster (A-F40, B-F23, re-checked).
- EU design right and the EU originality test (Cofemel) were found by one pass each and not
  re-read; see the appendix.

**How sure:** low. **What would change it:** a UK or EU lawyer's read. Until then the record keeps
a separate UK-EU verdict, and the store does not ship a design to the UK or EU unless that verdict
is sellable.

**A and B:** B made this a row; A gathered more of the sources (A-F25 to A-F30). Neither settled it.

## The verdict table

This is the research's reading, as checked on 2026-11-29. "Held" meant "not listed there until
the named question is answered"; since D-132 each such question is an assumption in the
[RAID log](../../raid.md) we proceed on, so read "held" as "rests on that assumption". The Etsy
column was held for types 1 to 4 because of [the Etsy question](#etsy-and-a-faithful-historical-redraw)
(now A7); Etsy is not open yet (D-102). Where the Etsy column says "needs permission" or
"ask first", a permission is needed *and* the Etsy question still applies: permission from a
teacher does not make the design "a seller's original design". Every row drawn in GeoGebra also
rests on [the GeoGebra question](#geogebra) (now A3).

| Source type | Our Shopify store | Etsy | How sure | A and B agree? | Sources |
|---|---|---|---|---|---|
| 1. Historical pattern, traced to a dated old source | sellable (credit as good practice) | held | high (US) | agree | A-F1, A-F6, A-F36, A-F41; B-F1, B-F4, B-F5 |
| 1. Historical pattern, taken from a modern redraw | sellable with credit if it matches the old source; needs permission if it copies the modern selection | held | medium | agree | A-F11; B-F8 |
| 2a. Tutorial of a pattern we traced to a historical source | sellable with credit | held | medium | agree on verdict; A said medium-high, B medium (checker: medium) | A-F9, A-F10, A-F13; B-F5, B-F9, B-F10, B-F13 |
| 2b. Tutorial of the creator's own composition | needs permission | needs permission | medium | agree | A-F6, A-F11; B-F8, B-F12 |
| 2c. Tutorial, origin of the pattern not yet found | held until the origin is found | held | not rated | only B | B-F8, B-F9 |
| 2d. Tutorial whose creator wrote "personal use only" (gBV's case) | ask first | ask first | low (law), high (asking settles it) | only A fetched it; B snippet | A-F14, A-F15; B-S9 |
| 3. Broug's book, pattern confirmed historical by us | sellable with credit; never copy his drawings or text | held | medium | agree | A-F9, A-F11, A-S2; B-F3, B-F8, B-F9 |
| 3. Broug's book, his own design or not found older | needs permission | needs permission | medium | agree | A-F3, A-F11; B-F3, B-F8 |
| 4a. GeoGebra upload, the file or a design taken from it | do not sell without the author's permission | do not sell | medium-high | agree | A-F17, A-F20, A-F21; B-F14, B-F15, B-F16 |
| 4b. Same pattern re-derived by us from an old source, no file | as type 1 or 2a | held | medium | agree | A-F21, A-F22; B-F1, B-F15 |
| 5a. STL/3MF licensed for commercial use (CC BY, CC0, paid tier) | sellable with credit, as the licence says | do not sell | high for CC BY; medium for others | agree | A-F23, A-S5; B-F27, B-S5, B-S6 |
| 5b. STL/3MF non-commercial or personal use | do not sell without written permission | do not sell | high | agree | A-F21, A-F24, A-S6; B-F16, B-F26 |
| 6. Our changes to a design (size, color, frame, split, theme) | the base design's verdict | the base design's verdict | high | agree | A-F3, A-F6, A-F7; B-F3, B-F4, B-F5 |
| 6'. Our own original composition | sellable | sellable | medium-high | only B | B-F4, B-F8, B-F11 |
| Any type, shipped to the UK or EU | held (separate UK-EU verdict) | held | low | B as a row; A more sources | A-F25 to A-F30; B-F21, B-F22, B-S10, B-S11 |
| Any design drawn in GeoGebra | unsettled; we proceed on assumption A3 (D-132) | held | low | agree it is unsettled; disagree on holding now | A-F18, A-F19; B-F14 |

## The rights record

**Not built any more.** bikar kept one record per design and a check that refused a listing from
2026-11-30 (bikar #394, #395) until D-132 took both out the same day. The table below is kept as
the list of facts worth having on file for a design, the kind of thing a lawyer or a takedown
notice would ask for. Nothing reads it and nothing refuses on it. gBV's record as it stood is kept
[below](#gbvs-record-as-it-stood).

These fields merge both passes' lists; each line says why it is there.

| Field | What it holds | Why |
|---|---|---|
| design id | the design's id in our catalog | ties the record to one design |
| source type | 1, 2a, 2b, 2c, 2d, 3, 4a, 4b, 5a, 5b, 6, 6' (as in the table) | picks which rules below apply |
| sources | one entry per thing we learned from: kind, title, creator, link, the date we used it | so a takedown can be answered with what we used and when |
| what we took | method only, pattern, or file | the law treats these three differently ([short answer](#the-short-answer)) |
| where the pattern comes from | historical, creator's own, our own, or unknown | the deciding fact for types 1 to 4 |
| historical evidence | the old source: building and city, or book, plate and page, and its date; a link or citation anyone can check (a museum record, the archive.org scan) | "historical" is a claim, and this is what proves it |
| how matched | one or two lines on how we checked our drawing against the old source, with a side-by-side picture | shows we matched the old pattern, not a modern author's choices |
| creator's stated terms | any written statement by the tutorial maker, author or uploader on commercial use, with link, date and a saved copy; and, if a person ruled that it does not hold this design back, who set it aside, when and why | type 2d, and so a later change of terms cannot be argued backwards; the statement stays as found when it is set aside |
| licence as found | for files: the licence text as found, its link, the date, and a saved copy (PDF or picture) | licences change; the copy shows what applied on the day |
| drawing tool | GeoGebra, our pattern language, other; and GeoGebra's answer or licence, if any | [the GeoGebra question](#geogebra) |
| permission | who gave it, when, its scope (which design, channels, countries, products, how long), the credit asked for, and the saved reply | needed whenever a verdict says "needs permission" or "ask first" |
| our changes | what we changed or composed | type 6 and 6'; shows what is ours |
| verdict per channel | Shopify, Etsy, UK-EU: sellable, sellable with credit, needs permission, ask first, held, do not sell | the check reads this |
| reasoning | two or three sentences naming the sources | so the next person can see why |
| credit line | the exact words shown to buyers and where; or "none needed" and why | the credit is part of the verdict when it says "with credit" |
| evidence links | our own drawing files, step screenshots that show we redrew rather than copied, the evidence and licence copies, the permission email | the record's claims each point at proof |
| name checked | the product name, and that a trademark search found no clash | neither pass searched trademarks; this keeps it a step, not a hope |
| cleared by, cleared on | who signed off and the date | D-102: a person clears each design |
| re-check by | a date, or a trigger (a new channel, a new country, a licence change) | verdicts age |

### What the check refused, before it was removed

Kept as a record of what was built and taken out (D-132); none of it runs. The check ran when a
design was to be listed, and refused a listing on a channel when any of these held:

1. The design has no record.
2. That channel's verdict is anything other than "sellable" or "sellable with credit".
3. Where the pattern comes from is "unknown", or "creator's own" with no permission entry.
4. Where the pattern comes from is "historical" and the historical evidence or how-matched line
   is empty. This is keyed on the pattern's origin, not the source type, so a type 6 variation of
   a historical design is held to it too.
5. The type is 2d, or a creator's stated terms limit commercial use and no one has set them aside,
   and there is no permission entry. Setting a statement aside never lifts type 2d by itself.
6. The type is 4a or 5 and the licence text or its saved copy is missing.
7. The verdict is "sellable with credit" and the credit line is empty.
8. The drawing tool is GeoGebra and there is neither GeoGebra's answer nor a licence on file
   (the recommended rule, then called hold 1).
9. Cleared by or cleared on was empty, or the re-check date had passed.

Rule 6's advice still stands as plain sense rather than a rule: a file whose licence says
non-commercial (type 5b) is not something we sell.

### gBV's record as it stood

gBV is the ten-fold rosette from the tomb of Itimad-ud-Daula, our first product (D-102). Its
record in bikar held these facts when the record was removed (bikar #395, the last version). They
are kept here so nothing is lost; the full record can be read back from bikar's history at commit
f44a88a5, file rights/designs/gBV_JTt3Kxk.json.

- **Type and verdicts:** 2a (a tutorial of a pattern we traced to a historical source); what we
  took, the pattern; origin, historical. Shopify, "sellable with credit"; Etsy, "held" (now
  assumption A7); UK and EU, not set, since the verdict table has no UK and EU column (now A8).
- **The source we learned from:** Samira Mian's video "#13 Tenfold - Itimad Ud Daula - Mughal
  India - How to draw Islamic Geometry", <https://www.youtube.com/watch?v=gBV_JTt3Kxk>, used
  2026-09-28.
- **The historical evidence:** a ten-fold rosette panel in inlaid stone on the tomb of
  Itimad-ud-Daula in Agra; where on the building is not settled. The tomb was built in the 1620s
  and finished about 1628; no source dates the inlay itself. Three sources:
  [Royroydeb's photo](https://commons.wikimedia.org/wiki/File:Decoration_on_the_wall_of_the_masoleoum_of_Itmad-ud-Daulah%27s_tomb_3.jpg)
  on Wikimedia Commons (CC BY-SA 4.0); [David Wade's photo IND 0415](https://patterninislamicart.com/single-id/460),
  undated; and Brian Wichmann's drawing [Tiling Search P48](https://tilingsearch.mit.edu/HTML/data185/P48.html),
  made from Wade's photo. Details in the [origin research](../../research/gbv-origin-consolidated.md).
- **How matched:** our rosette's lines, recomputed from the construction, lie on P48 to within 1%
  of the central star's radius in 72 of 80 segments, and every line of the rhombus tile the video
  teaches lies on it. That is a match to Wichmann's reading of the wall. Against the wall itself,
  our lines drawn on Royroydeb's photo sit on the stone joints by eye only, with no correction for
  camera angle ([the picture](../../research/media/gbv-origin-b/commons-side-by-side.jpg)). The
  8 segments off P48 are our own: 6 of the coaster's 41 faces, where the two side stars are drawn
  whole and four outer points beside them are reshaped.
- **The creator's stated terms:** Samira Mian, on her
  [Patreon page](https://www.patreon.com/c/samiramian), found 2026-11-29: "All teaching materials
  and resources provided by me are for personal use only. They must not be used, copied, or
  distributed for any paid workshops, classes, or commercial purposes ... without my prior written
  permission." Read from fragments of the page; no saved copy. Not settled: whether it takes in her
  free YouTube videos, whether it binds a viewer who never joined her Patreon, and whether drawing
  a pattern we learned counts as using the materials. Set aside by Omar on 2026-11-30
  ([D-131](../../working-model/decisions-log.md#d-131--gbv-is-historical-and-may-be-listed-with-credit-to-the-tomb-without-waiting-for-the-video-maker)),
  in the record's words: "If she objects, the listing is pulled." The question behind it is
  assumption A5.
- **Credit line,** shown on the product page: "After a ten-fold rosette inlaid in stone on the tomb
  of Itimad-ud-Daula, Agra (1620s)." Whether it implies endorsement is assumption A6.
- **Drawing tool:** GeoGebra, then rebuilt in naqsh, our pattern language; no answer or licence
  from GeoGebra. The GeoGebra commands are youtube's reconstructions/gBV_JTt3Kxk/construction.ggb-commands,
  sha256 5c082fc6e6e95b821f894ec99daf6035008bb710e48b9e267d335152d6eb6c68; the naqsh file is
  bikar's patterns/Constructions/gBV_JTt3Kxk.bkr. Whether GeoGebra needs a licence is assumption A3.
- **Our changes:** redrawn step by step from the video as GeoGebra commands, then imported into
  naqsh; made into a flat minimal coaster, its loose pieces and a cup band. In the drawing: the two
  small stars at 3 and 9 o'clock drawn whole (the wall has half-stars joined into a bow-tie), the
  four outer points beside them reshaped, the single rosette cut out along its outline, the inlaid
  flowers left out, and colors chosen per theme.
- **Not filled:** licence (none, it is not a file), permission, a trademark check on the name
  (now A9), a side-by-side picture field, and a re-check date. Its two re-check triggers were
  "Samira Mian objects: pull the listing" and "GeoGebra's written answer is on file".
- **Sign-off:** none was given before the record was removed; since D-132 none is needed to list.

## The two questions that were holds

The research recommended two holds. Both are now assumptions we proceed on (D-132): GeoGebra is
A3 and Etsy is A7 in the [RAID log](../../raid.md). The facts behind each stay here for the lawyer.
Emailing GeoGebra is on hold with the rest of the legal work, in the
[lower-priority backlog](../../tasks/backlog.md#on-hold).

### GeoGebra

GeoGebra's licence page says "Any use of GeoGebra for a commercial purpose is subject to and
requires a special license", and its examples are about publishers, paid courses and "educational
materials or resources which will be sold" (A-F18, B-F14, re-checked). Its commercial licence terms
on GitHub add "Materials generated using GeoGebra are a derived product of the GeoGebra software"
(clause 7.2, A-F19, re-checked; this binds licensees, and how far it reaches an ordinary user is A's
reading alone, flagged). We draw in GeoGebra and then rebuild in our own pattern language. Whether
that is "use of GeoGebra for a commercial purpose" no source settles. GeoGebra's own page says to
ask them at office@geogebra.org (B-F14).

The research weighed holding GeoGebra-drawn designs until GeoGebra answered (A's rule) against
recording the tool and selling meanwhile (B's rule). D-132 settled it the second way, without the
check: we proceed on assumption A3, and if GeoGebra or a lawyer says a licence is needed, we buy
one or redraw in another tool (R1's fallback).

### Etsy and a faithful historical redraw

Etsy's Creativity Standards (last updated June 10, 2025) say items made with "computerized tools
such as a laser printer, 3D printer" "must be produced based on a seller's original design"
(B-F18, re-checked in a browser). The page does not define "original design" and says nothing about
public-domain patterns. A faithful redraw of a 400-year-old pattern may or may not be "our design".

The research recommended keeping types 1 to 4 off Etsy until Etsy support answered. Under D-132
this is assumption A7 instead: we proceed as if Etsy accepts a faithful redraw. It costs nothing
today, since Etsy is not open (D-102: Etsy later).

## First actions, cheapest first

1. **On hold since 2026-11-30** (Omar, with a lawyer; the question is assumption A3, see
   [GeoGebra](#geogebra)). **Email GeoGebra** at office@geogebra.org (Omar, minutes): "We draw constructions in GeoGebra,
   then rebuild them in our own software and sell physical coasters made from our rebuild. No
   GeoGebra file, picture or output is in the product. Is this commercial use that needs a
   licence?" Since D-132 it blocks nothing: the answer either confirms A3 or starts R1's fallback.
2. **Ask Samira Mian** for written permission (Omar, minutes): which design (the ten-fold rosette
   from video gBV_JTt3Kxk), selling 3D-printed coasters, our own store and later Etsy, US and
   abroad, for how long, and the credit she would like. **No longer blocks gBV** since
   [D-131](../../working-model/decisions-log.md#d-131--gbv-is-historical-and-may-be-listed-with-credit-to-the-tomb-without-waiting-for-the-video-maker): Omar set her terms aside, and her objecting would pull the listing. If she
   declines, what happens to gBV is Omar's call. One option is to drop it. The other is to redraw
   it from the historical source alone, as type 4b allows for a file. Whether her written terms
   still reach a pattern we learned from her video is the open legal question (lawyer item 4).
3. **Done 2026-11-30 ([D-131](../../working-model/decisions-log.md#d-131--gbv-is-historical-and-may-be-listed-with-credit-to-the-tomb-without-waiting-for-the-video-maker)).** gBV was traced to the
   tomb ([research](../../research/gbv-origin-consolidated.md)) and recorded as 2a, historical,
   with the video maker's terms set aside by Omar's call. Shopify is "sellable with credit",
   Etsy "held". Since D-132 nothing else waits: no GeoGebra hold and no sign-off. The action as
   first written: **Trace gBV to a historical source** (a session can do it; Omar confirms). The storefront doc
   says the video teaches "the Itimad-ud-Daula tomb's ten-fold rosette" (in Agra). That is the
   video's claim, not yet a match, and the tomb's date should come from the same source as the
   match. A quick search found leads, not a match: a photo
   caption of a panel with ten-point stars at the tomb (Wikipedia, "Tomb of I'timād-ud-Daulah"),
   and the MIT tiling database's entries for the tomb (tilingsearch.mit.edu). Match a dated
   photograph or survey drawing to our drawing, side by side, and record it. **Unblocks** gBV's
   "where the pattern comes from" field (2d becomes 2a plus permission, or 2b).
4. **Built 2026-11-30 (bikar #394, #395) and removed the same day by D-132.** The action as first
   written was to build the record and the check in bikar, since D-102 asked for a record before
   any listing. D-132 replaced the check with assumptions in the RAID log.
5. **Consider a cleaner first product.** The candidate screen credits jlTmt_279M4 to Bourgoin's
   plate 170 ([licence position](../../research/candidate-screen-2026-09-27.md#licence-position)),
   a public-domain book on the Internet Archive. If it is redrawn from the plate and not drawn in
   GeoGebra, it could clear every rule above without waiting on anyone. This is a suggestion, not a
   decision; the first product is gBV per D-102.

## What a lawyer should look at

D-102 already names "legal advice that a record per design is not enough" as a reason to reverse
it, so a lawyer's read is the planned way to test this doc. In the order that would change the
most:

1. **GeoGebra.** Is drawing in GeoGebra then rebuilding in our own tool "commercial use", and does
   clause 7.2's "derived product" reach a non-licensee? Tests assumption A3 and every GeoGebra-drawn row.
   (A put this first, B second.)
2. **Where a teacher's own composition starts.** When is a tutorial or book pattern the creator's
   own selection (Tufenkian's thin copyright) rather than the historical pattern? Changes 2a/2b and
   the two type 3 rows. (B put this first.)
3. **YouTube's viewing clause.** Does "personal, non-commercial use" reach selling things made with
   a method learned from a video? Changes 2a's confidence. (Only B raised it.)
4. **A creator's written terms off YouTube** (Samira Mian's Patreon statement): do they bind a
   viewer of her free videos? Changes 2d. (Only A fetched it.)
5. **Baker's ornamental-designs carve-out**: does it reach a centuries-old pattern we redrew, or
   only a modern author's drawing? Would change type 1 if read broadly. (Only B found the passage.)
6. **Credit wording**: whether "learned from" wording could imply endorsement (Lanham Act §43(a)).
   Changes every credit line. (Only B.)
7. **UK and EU**: the originality test, moral rights (France's never expire), and EU design right.
   Changes the abroad row.
8. **Trademarks and design patents** on product names and the coaster shape. Neither pass searched
   any register. Changes the "name checked" step.

## Where A and B disagreed

| Point | A | B | What the source shows |
|---|---|---|---|
| Should the check hold GeoGebra-drawn designs now? | yes, refuse without a licence until settled | only once the question is decided | no source settles the question either way; the checker recommended A's rule on cost. D-132 went with neither: no check, assumption A3 |
| 2a confidence | medium-high; did not report YouTube's viewing clause | medium, because of it | the clause is there, word for word (re-checked); B's rating |
| "2c" | creator said no commercial use | origin unknown | both cases are real; kept as 2c (unknown) and 2d (creator's terms) |
| 5a confidence for CC BY | medium-high | high | the CC BY legal code allows sharing and requires credit (re-checked); B's rating |
| Lawyer list order | GeoGebra first | tutorial compositions first | a matter of judgment; merged above with GeoGebra first because it touches every GeoGebra-drawn design |

**Not disagreements, but worth knowing:**

- **One pass found more.** On Baker v. Selden, A said the method is free and "it does not say the
  illustrations themselves may be copied". B found the passage that carves out ornamental designs
  (re-checked). A's hedge holds; B simply went further. On the Compendium's surface-pattern
  examples, A quoted §924.3(A) and B quoted §924.3(B), and both labels are right. B's separate
  type 6' row (our own composition) is a case A did not split out, kept and flagged as one pass.
- **A re-check that differed from a researcher's note.** A wrote that "correlates to the
  contours" is from the syllabus and that the opinion says "corresponds to the shape of the
  canvas". The opinion has both phrases, so B's quote of the opinion was right and A's note was
  incomplete.
- **A re-check that found less.** B quoted GeoGebra's licence page as saying, in effect, "If you
  are not sure whether your use is commercial, get in touch". That line did not come back when the
  checker re-read the page through a summarizing fetch. It is not contradicted, only unconfirmed.
- **Shopify's counter-notice timing and repeat-infringer rule** are B's alone. A's page did not
  have them ("Not found in 1 page").

## Verification

Every load-bearing claim, re-opened by the checker on 2026-11-29. "Re-read word for word" means
the checker downloaded the page or PDF and searched its text. "Re-read via a summary" means the
page came through a fetch tool that summarizes and shortens quotes, so the wording is close but
not guaranteed. A claim from a source only one pass found is confirmed as text only; how it applies
to us is still that one pass's reading and stays flagged.

| Claim | Source | Re-check | A/B |
|---|---|---|---|
| Copyright never covers a method (§102(b)) | A-F1, B-F1 | re-read word for word, confirmed | both |
| Definitions of "derivative work", "useful article" (§101) | A-F2, B-F2 | re-read word for word, confirmed | both |
| "Merely incorporating ... common geometric shape ... does not constitute derivative authorship" (Compendium §311.1) | A-F7 | re-read word for word, confirmed | A only |
| Minuscule variations and change of medium add no copyright (§311.2) | A-F7, B-F5 | re-read word for word, confirmed | both |
| "Extrapolation or application of an idea or system that always produces substantially the same result" (§313.3(A)) | A-F7, B-F5 | re-read word for word, confirmed | both (A cites it in its table, B quotes it) |
| A new work's copyright covers only what it adds (§103(b)) | A-F3, B-F3 | not re-opened by the checker; both passes quote the same section | both |
| Only a limited number of ways to express an idea: no registration (§313.3(B)) | A-F7, B-F5 | re-read word for word, confirmed | both |
| "simple combination of a few familiar symbols or designs with minor linear or spatial variations"; chevron, stars, crescents; "larger design may be registered" (§313.4(J)) | A-F7, B-F5 | re-read word for word, confirmed; A quoted the opening, B the list and closing line | both |
| Common geometric shapes; "unusual pattern" vs "preordained or obvious arrangement" (§906.1) | A-F6, B-F4 | re-read word for word, confirmed | both |
| Coloring alone adds no copyright (§906.3) | A-F6, B-F4 | re-read word for word, confirmed | both |
| "slavish copy" of a public-domain work refused (§909.3(A)) | A-F6, B-F4 | re-read word for word, confirmed; it is about photographs and scans (see type 1 for why it transfers) | both |
| Jewelry "standard geometric arrangement" (§908) | A-F6, B-F4 | re-read word for word, confirmed | both |
| Surface patterns on useful articles: examples "A painting on a dinner plate." and "An etching on a tray." | A-F6 (§924.3(A)), B-F4 (§924.3(B)) | re-read word for word; both right, the examples sit in those two subsections | both |
| Surface decoration may cover a whole article (§924.3(D)); overall shape not protected (§924.3(F)) | A-F6, B-F4 | re-read word for word, confirmed | both |
| Star Athletica: surface art separable; "correlates to the contours"; no ruling on originality (footnote 1) | A-F12, B-F6 | re-read word for word; the phrase is in the opinion and the syllabus (differs from A's note) | both |
| Feist: "Originality does not signify novelty ... fortuitous" | A-F8, B-F11 | re-read word for word, confirmed | both |
| Baker: "lays no foundation for an exclusive claim to the art itself" | A-F9, B-F9 | re-read word for word, confirmed | both |
| Baker: "not intended to apply to ornamental designs ... their form is their essence" | B-F9 | re-read word for word, confirmed; application flagged | B only |
| Bikram: "beauty is not a basis for copyright protection"; "falls squarely within Section 102(b)" | A-F10, B-F10 | re-read word for word, confirmed | both |
| Tufenkian: "selectively eliminated numerous design motifs"; "thin copyright"; "mere simplification ... may not be protectible"; vacated and remanded | A-F11, B-F8 | re-read word for word, confirmed | both |
| Sturdza: "Islamic" patterns are stock elements dictated by the brief and not protectible, but "expression of these elements, but not her use of them, is protectible"; judgment reversed | B-F7 | re-read word for word, confirmed (and a search snippet saying "affirmed" was wrong, as B noted); application flagged | B only |
| Commvault: "A mere simplistic arrangement of non-protectable elements" refused | B-F12 | re-read word for word, confirmed | B only |
| US works published before 1931 are public domain (Circular 15A, revised 04/2026) | A-F41 | re-read word for word, confirmed; A's reading that Bourgoin's restored term has ended is A's alone | A only |
| Bourgoin 1879 on the Internet Archive under the Public Domain Mark | A-F36 | re-queried the archive's search, confirmed | A only |
| YouTube: "personal, non-commercial use" viewing clause, terms of December 15, 2023 | B-F13 (A-F13 did not report it) | re-read via a summary, confirmed | B only |
| GeoGebra commercial use "requires a special license"; contact office@geogebra.org | A-F18, B-F14 | re-read via a summary, confirmed. B's line "If you are not sure whether your use is commercial ... get in touch" did not come back in the summary; not contradicted | both |
| GeoGebra Website Content under CC BY-NC-SA 4.0, no commercial use without a licence (clause 3) | A-F17, B-F15 | re-read via a summary, confirmed | both |
| Website Content defined without naming uploads (clause 2); House Rules clause 6 "private and non-commercial use" on user-content pages | checker | re-read via a summary; new, flagged | neither |
| GeoGebra GitHub clause 7.2 "derived product", in the commercial licence terms | A-F19 | re-read via a summary, confirmed; application flagged | A only |
| cjAFU4ck: author Stewart C. Russell, "© 2026 GeoGebra®", cites Broug pp. 204-205 | A-F20 | re-read via a summary, confirmed | A only |
| Samira Mian: "for personal use only" ... "without my prior written permission" | A-F14 (B-S9 snippet) | re-read via a summary, confirmed | A fetched; B snippet |
| Samira Mian sells tutorial packs and merchandise on her own site | A-F15 | not re-opened; A only | A only |
| No permissions statement on Broug's own site | A-F16 | not re-opened; "not found in 1 page" is A's, not a search of everything Broug has written | A only |
| CC licences do not reach what copyright does not protect; licensors may sell commercial permissions | A-F22 | re-read word for word, confirmed | A only |
| CC NonCommercial definition; §8(a) no restriction where no licence is needed | A-F21, B-F16 | re-read word for word, confirmed | both |
| CC BY 4.0: may share, must identify the creator | B-F27 | re-read word for word, confirmed | B only |
| MakerWorld standard licence forbids selling prints | A-F24 (B-F26 partial) | re-read via a summary of the forum copy, confirmed; still a user's copy, not MakerWorld's page | both, secondary |
| Printables grants no licence of its own for files | A-F23 | could not re-fetch: the page returned 403, then a bot check in a browser | A only |
| Etsy: computerized-tool items "must be produced based on a seller's original design", June 10, 2025 | B-F18 (A-F35 secondary) | re-read word for word in a browser, confirmed; the page does not define "original design" | both |
| Etsy IP policy, October 29, 2026: counter notices "for US-based copyright infringement reports only", restore after 10 business days | B-F17 (A-S8 snippet) | re-read word for word in a browser, confirmed | B fetched; A snippet |
| Shopify may remove content that breaks others' rights | A-F33, B-F20 | not re-opened (A-F33's page); consistent with B-F19 below | both |
| Shopify repost "in 10 to 14 business days" after a counter-notice; repeat infringers' stores terminated | B-F19 | re-read via a summary, confirmed. A did not find these: "Not found in 1 page: Shopify's counter-notice steps or repeat-infringer rule" | B only |
| US takedown law: a counter-notice restores material in 10 to 14 business days unless the owner sues (§512(g)) | A-F4 | not re-opened; matches the Shopify and Etsy pages above; one pass only, not carried into a verdict | A only |
| Removing an author's name or licence terms from a copied file is its own risk (§1202) | A-F5 | not re-opened; one pass only. Reason the record keeps the licence copy and credit line for types 4 and 5 | A only |
| VARA (§106A) excludes applied art | A-F40, B-F23 | re-read word for word, confirmed | both |
| UK s.77 right must be asserted; s.80 derogatory treatment | A-F25, A-F26, B-F21, B-F22 | re-read via a summary, confirmed | both |
| France L121-1 moral right is perpetual | A-F30 (B-S10 snippet) | re-read via a summary, confirmed | A fetched; B snippet |
| EU DSM Directive Art. 14 (reproductions of public-domain art) | A-F28 | could not re-fetch: the page came back empty | A only |
| Cofemel (EU originality); CDPA s.51 (UK design documents); EU design right term | A-F29, A-F27, B-S11 | not re-opened by the checker; secondary to every US verdict | one pass each |
| Lanham Act §43(a) false endorsement | B-F25 | not re-opened by the checker; flagged | B only |
| Design patents (35 U.S.C. §171) | A-F38, B-F24 | not re-opened by the checker; no verdict rests on it | both |
| Broug's book "All Rights Reserved"; Broug welcoming use | A-S2, B-S8 | snippets only, not re-opened; flagged | one pass each |
| Model-site licence summaries (Thingiverse, Printables tiers, MakerWorld's commercial tier) | A-S4, A-S5, A-S6, B-S5, B-S6, B-S7 | snippets only, not re-opened; flagged | both, snippets |
| Shopify's acceptable use page and DMCA form page; Etsy's help page on receiving a notice | A-F31, A-F32, A-F34 | not re-opened; background on how takedowns reach us, no verdict rests on them | A only |
| Etsy's June 2025 change, as press and other reports described it | A-F35, A-S9, B-S1 | not re-opened; superseded by the Etsy page itself (B-F18, re-read above) | both, secondary |
| Craft patterns "generally not eligible for copyright" (a university library page) | A-F37 | not re-opened; A kept it as context only, since sewing patterns are not drawn art | A only |
| Old patterns are prior art against a design patent (35 U.S.C. §102) | A-F39 | not re-opened; A only | A only |
| More Review Board refusals; Hamil (a fabric-pattern case) | B-S2, B-S3, B-S4 | snippets only, not re-opened; flagged | B only |
| Cofemel commentary; Bourgoin catalogue entries; USPTO on ornamental refusals | A-S7, A-S10, A-S11 | snippets only, not re-opened; flagged | A only |

## What neither pass searched

Named so no one reads this doc as covering them:

- Broug's 2008 book itself (its copyright page and any permissions note).
- The terms of the other tutorial makers in our candidate list (Eman Zainab, Aljanabi, Sarvdalir).
- The text of Thingiverse's terms; MakerWorld's own licence page (only a forum copy was read).
- Any trademark or design-patent register.
- Court cases on geometric patterns beyond the ones listed above, and Copyright Office Review
  Board decisions other than Commvault.
- How other sellers of Islamic geometric products credit their sources.
- UK and EU originality applied to a geometric pattern; UK unregistered design right.
- Whether YouTube has ever enforced its viewing clause against someone selling what they learned.

## Inputs

- Researcher A: [raw findings](../../research/selling-rights-research-a.md) and
  [design doc](selling-rights-a.md).
- Researcher B: [raw findings](../../research/selling-rights-research-b.md) and
  [design doc](selling-rights-b.md).
- Where this question was raised: [call 9 of the storefront design](shopify-storefront-design.md#call-9-which-designs-may-be-sold)
  and [D-102](../../working-model/decisions-log.md#d-102--the-stores-first-setup-basic-plan-priced-by-finish-set-and-colors-etsy-later).
