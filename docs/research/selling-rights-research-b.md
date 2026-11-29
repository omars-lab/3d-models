---
date: 2026-11-29
produced-by: "researcher B (Claude Opus subagent)"
feeds: "docs/design/storefront/selling-rights-b.md"
---

# Selling rights for pattern coasters: raw findings (researcher B)

These are the raw notes behind [the design doc](../design/storefront/selling-rights-b.md). The
question: a small US business sells 3D-printed (FDM, PLA) drink coasters with Islamic geometric
patterns through its own Shopify store. It may add Etsy later and may ship abroad. For each
design, does it have the right to sell, and what should it record to show that? The quotes are
copied as found. The notes under each one say what it supports. The analysis is in the design
doc, not here.

This is research, not legal advice.

## How the sources were read, and what was not searched

Each source is marked one of three ways:

- **fetched (raw)**: I read the page or PDF text myself (curl plus `pdftotext`, or the page's
  text in a real browser), and the quote is copied from that text.
- **fetched (summarizer)**: the page was fetched, but the text came back through WebFetch's
  summarizing model, which quotes in fragments and may reword. Treat these quotes as close but
  not certain; re-open the URL before relying on exact wording.
- **snippet**: seen only as a search-result summary. The page itself was not opened. A claim
  that rests on a snippet is flagged in the design doc, not trusted.

One snippet was wrong. A search summary said the D.C. Circuit in *Sturdza v. UAE* "affirmed"
that the two designs were not substantially similar. The fetched opinion
[reverses](#f7-sturdza-v-united-arab-emirates-281-f3d-1287-dc-cir-2002) that ruling. This is why
the fetched-or-snippet mark matters.

Pages that refused automated reading: Justia, OpenJurist and CourtListener (403, so the opinions
were read on law.resource.org instead); Etsy (403 to curl, read in a browser); Thingiverse terms
(stuck on a Cloudflare check); the MakerWorld license page (not found by search; the membership
agreement was read instead); the Shopify help page (renders by script, so it came through the
summarizer).

**Not searched, or searched without a usable result** (so the design doc makes no claim about
these beyond what is written here):

- The text of Thingiverse's Terms of Use, MakerWorld's Standard Digital File License page, and
  Printables' license help page. All three were tried two or three times. Only snippets came back.
- UK and EU originality tests (the "author's own intellectual creation" line of cases) and how a
  UK or EU court would treat a redrawn traditional pattern. Nothing fetched.
- The French and EU texts. The CPI article and the Community Design Regulation were seen as
  snippets only.
- UK CDPA s.51 (design documents) and the UK unregistered design right. Not searched.
- A design-patent search for coaster or pattern patents, and a trademark search on any name
  used. Neither was run.
- Broug's book itself (its copyright page and any permissions note). Not opened.
- The policies of Eman Zainab and Mohamad Aljanabi on commercial use. Not searched. For Eric
  Broug and Samira Mian, one search each, with snippets only.
- Other Islamic geometric sellers' credit practice. Not surveyed beyond the snippets below.
- Any Copyright Office decision on a tutorial-derived work. None of the searches here found one.
- Newer editions of the Compendium. The chapters read are the Third Edition, dated 01/28/2021 in
  the PDF footer. A later revision may have changed wording.

## Source table

| id | source | kind | read as |
|---|---|---|---|
| F1 | 17 U.S.C. §102 | statute | fetched (raw) |
| F2 | 17 U.S.C. §101 definitions | statute | fetched (summarizer) |
| F3 | 17 U.S.C. §103 | statute | fetched (raw) |
| F4 | Compendium (Third) ch. 900, visual art | agency manual | fetched (raw) |
| F5 | Compendium (Third) ch. 300, copyrightable authorship | agency manual | fetched (raw) |
| F6 | *Star Athletica v. Varsity Brands* (2017) | case, US Supreme Court | fetched (raw) |
| F7 | *Sturdza v. UAE* (D.C. Cir. 2002) | case | fetched (raw) |
| F8 | *Tufenkian v. Einstein Moomjy* (2d Cir. 2003) | case | fetched (raw) |
| F9 | *Baker v. Selden* (1879) | case, US Supreme Court | fetched (raw) |
| F10 | *Bikram's Yoga College v. Evolation Yoga* (9th Cir. 2015) | case | fetched (raw) |
| F11 | *Feist v. Rural Telephone* (1991) | case, US Supreme Court | fetched (raw) |
| F12 | Copyright Office Review Board, Commvault hexagon graphic (2017) | agency decision | fetched (raw) |
| F13 | YouTube Terms of Service (effective Dec 15, 2023) | contract | fetched (raw) |
| F14 | GeoGebra License page | contract | fetched (raw) |
| F15 | GeoGebra Terms of Service and House Rules | contract | fetched (summarizer) |
| F16 | Creative Commons BY-NC 4.0 legal code | licence | fetched (raw) |
| F17 | Etsy Intellectual Property Policy | platform policy | fetched (raw, browser) |
| F18 | Etsy Creativity Standards | platform policy | fetched (raw, browser) |
| F19 | Shopify help: copyright notices | platform policy | fetched (summarizer) |
| F20 | Shopify help: legal removals and intellectual property | platform policy | fetched (summarizer) |
| F21 | UK CDPA 1988 s.77 and s.78 | statute | fetched (raw) |
| F22 | UK CDPA 1988 s.80 | statute | fetched (raw) |
| F23 | 17 U.S.C. §106A (VARA) | statute | fetched (summarizer) |
| F24 | 35 U.S.C. §171 (design patents) | statute | fetched (summarizer) |
| F25 | 15 U.S.C. §1125(a) (Lanham Act §43(a)) | statute | fetched (summarizer) |
| F26 | MakerWorld Membership Program Agreement | platform contract | fetched (raw, browser), partial |
| F27 | Creative Commons BY 4.0 legal code | licence | fetched (raw) |
| S1 | News coverage of Etsy's June 2025 handmade change for 3D prints | press | snippet |
| S2 | Review Board refusal, Dunhill "Engine Turn" pattern | agency decision | snippet |
| S3 | Review Board refusal, Hästens check fabric pattern | agency decision | snippet |
| S4 | *Hamil America v. GFI* (2d Cir. 1999), fabric pattern | case | snippet |
| S5 | MakerWorld Standard Digital File License, as described by forums and model pages | platform licence | snippet |
| S6 | Printables license tiers (Prusa blog, store launch; creator pages) | platform licence | snippet |
| S7 | Thingiverse terms as described by Finnegan (2016) | platform terms | snippet |
| S8 | Eric Broug profile, The National | press | snippet |
| S9 | Samira Mian's Patreon statement on commercial use | creator policy | snippet |
| S10 | French CPI art. L121-1 (moral right) | statute | snippet |
| S11 | EU Community Design Regulation 6/2002 art. 11 | statute | snippet |

Totals: 27 fetched (F1 to F27) and 11 snippet-only (S1 to S11). Of the 27 fetched, 20 were read
raw (as text, or in a browser) and 7 only through a summarizer (F2, F15, F19, F20, F23, F24,
F25). F26 was read only in part.

## US copyright: statute

### F1. 17 U.S.C. §102(b)

- URL: https://www.law.cornell.edu/uscode/text/17/102
- Read as: fetched (raw)
- Quote: "In no case does copyright protection for an original work of authorship extend to any
  idea, procedure, process, system, method of operation, concept, principle, or discovery,
  regardless of the form in which it is described, explained, illustrated, or embodied in such
  work."
- Supports: a construction method (the compass-and-straightedge steps) is not protected, however
  it is shown, including in a video.

### F2. 17 U.S.C. §101 definitions

- URL: https://www.law.cornell.edu/uscode/text/17/101
- Read as: fetched (summarizer). The fragments may be shortened.
- Quotes:
  - Derivative work: "A "derivative work" is a work based upon one or more preexisting works";
    it includes "editorial revisions, annotations, elaborations, or other modifications" which,
    as a whole, represent an original work of authorship.
  - Compilation: "formed by the collection and assembling of preexisting materials..."
  - Pictorial, graphic and sculptural works, for a useful article's design: only to the extent
    its features "can be identified separately from, and are capable of existing independently
    of, the utilitarian aspects of the article."
  - Useful article: "an article having an intrinsic utilitarian function that is not merely to
    portray the appearance of the article or to convey information."
  - Work of visual art: a painting, drawing, print or sculpture "existing in a single copy, in a
    limited edition of 200 copies or fewer"; it excludes "(A)(i) any poster, map, globe, chart,
    technical drawing, diagram, model, applied art".
- Supports: a coaster is a useful article. Our work is a derivative only if it is "based upon" a
  preexisting work in which copyright subsists. Mass-made coasters are applied art, so VARA's
  attribution right (F23) does not reach them.

### F3. 17 U.S.C. §103

- URL: https://www.law.cornell.edu/uscode/text/17/103
- Read as: fetched (raw)
- Quotes:
  - 103(a): "protection for a work employing preexisting material in which copyright subsists
    does not extend to any part of the work in which such material has been used unlawfully."
  - 103(b): "The copyright in a compilation or derivative work extends only to the material
    contributed by the author of such work, as distinguished from the preexisting material
    employed in the work, and does not imply any exclusive right in the preexisting material."
- Supports: our own copyright, if any, covers only what we add. Anyone else's copyright in a
  redrawn historical pattern covers only what they added, not the historical pattern.

## US copyright: Copyright Office practice

### F4. Compendium of U.S. Copyright Office Practices (Third Edition), chapter 900

- URL: https://www.copyright.gov/comp3/chap900/ch900-visual-art.pdf (footer date 01/28/2021)
- Read as: fetched (raw, pdftotext)
- Quotes:
  - 906.1: "The Copyright Act does not protect common geometric shapes, either in two-
    dimensional or three-dimensional form. There are numerous common geometric shapes,
    including, without limitation, straight or curved lines, circles, ovals, spheres, triangles,
    cones, squares, cubes, rectangles, diamonds, trapezoids, parallelograms, pentagons, hexagons,
    heptagons, octagons, and decagons." And: "Generally, the U.S. Copyright Office will not
    register a work that merely consists of common geometric shapes unless the author's use of
    those shapes results in a work that, as a whole, is sufficiently creative."
  - 906.1 example, refused: "a picture with a purple background and evenly spaced white circles
    ... simple geometric symbols are not eligible for copyright protection, and the combination
    of the purple rectangle and the standard symmetrical arrangement of the white circles does
    not contain a sufficient amount of creative expression to warrant registration."
  - 906.1 example, registered: a wrapping paper design "will register this claim because it
    combines multiple types of geometric shapes in a variety of sizes and colors, culminating in
    a creative design that goes beyond the mere display of a few geometric shapes in a
    preordained or obvious arrangement."
  - 906.2: "Familiar symbols and designs are not protected by the Copyright Act. 37 C.F.R. §
    202.1(a). Likewise, the copyright law does not protect mere variations on a familiar symbol
    or design ... A work that includes familiar symbols or designs may be registered if ... the
    author used these elements in a creative manner." (The ellipses are mine; the full text is
    in the PDF.)
  - 906.3: "Merely adding or changing one or relatively few colors in a work, or combining
    expected or familiar pairs or sets of colors is not copyrightable ... the U.S. Copyright
    Office will not register a visual art work if the author merely added relatively few colors
    to a preexisting design or simply created multiple colorized versions of the same basic
    design." Its "Baby Boy Fabric" example is refused as a background color change.
  - 907.1: a derivative work may be registered if the author "contributed a sufficient amount of
    new authorship ... The new material must be original and copyrightable in itself." Not
    registrable: "Photocopies and digital scans of works. Mere reproductions of preexisting
    works."
  - 908 (jewelry): "a work containing multiple elements may be uncopyrightable if the elements
    are repeated in a standard geometric arrangement or a commonplace design."
  - 909.3(A): a slavish copy of a public-domain work is not registrable (citing *Bridgeman*).
  - 924.1: useful articles include "Tableware, glassware, and bowls," "Furniture, carpets," and
    "Textile fabrics."
  - 924.3(B): examples that pass the independent-existence test include "An etching on a tray."
    and "An artistic pattern printed on drapery."
  - 924.3(D): "Surface ornamentation usually retains its decorative features, regardless of the
    material or object to which it is applied. It may be eligible for copyright protection, even
    if it covers the entire surface of a useful article."
  - 924.3(E): the overall form or shape of a useful article is not protected.
- Supports: plain geometric shapes and standard symmetric repeats are not protected; a creative
  overall arrangement can be. Recoloring and resizing add no copyright of their own. A pattern on
  a coaster's face is surface ornament, so it can carry copyright; the coaster shape cannot.
- Transfer note: this is the Office's registration practice, not a court ruling. Courts give it
  weight but are not bound by it.

### F5. Compendium (Third Edition), chapter 300

- URL: https://www.copyright.gov/comp3/chap300/ch300-copyrightable-authorship.pdf (01/28/2021)
- Read as: fetched (raw, pdftotext)
- Quotes:
  - 311.2: "the key inquiry is whether there is sufficient nontrivial expressive variation in the
    derivative work to make it distinguishable from the [preexisting] work in some meaningful
    way." (quoting *Schrock*). "Miniscule variations do not satisfy this requirement, such as
    merely changing the size of the preexisting work. Merely recasting a work from one medium to
    another alone does not support a claim in derivative authorship. See L. Batlin & Son, 536
    F.2d at 491. "Nor can the requirement of originality be satisfied simply by the
    demonstration of 'physical skill' or 'special training.'""
  - 313.3(A), things not protected, include "Ideas, procedures, processes, or methods for doing,
    making, or building things", "Mathematical principles, formulas, algorithms", and "An
    extrapolation or application of an idea or system that always produces substantially the same
    result." Also: copyright owners cannot stop others "from implementing the procedures,
    processes, systems, or methods of operation described in such works."
  - 313.3(B), merger: where "there may be only one way or only a limited number of ways to
    express a particular idea", and protecting the expression "would effectively accord
    protection to the idea", registration may be refused (citing *Satava*, the glass jellyfish).
  - 313.4(I), scènes à faire: copyright "does not protect stock characters, settings, or events
    that are common to a particular subject matter or medium."
  - 313.4(J), familiar symbols, include "Common patterns, such as standard chevron, polka dot,
    checkerboard, or houndstooth designs.", "Familiar religious symbols such as crosses, stars,
    crescents, and the like.", and "Common architecture moldings". It closes: "While familiar
    symbols and designs cannot be registered by themselves, a work of authorship that
    incorporates one or more of these elements into a larger design may be registered if the work
    as a whole contains a sufficient amount of creative expression."
  - 313.6(D): works that are not copyrightable are in the public domain. A derivative work that
    contains public-domain material may be registered if the new work has enough original
    authorship.
- Supports: turning a flat pattern into a 3D-printed relief ("one medium to another") and scaling
  it add nothing protectable. Following a method is free. A standard repeat is like chevron or
  checkerboard, but a larger original design built from such parts can be protected.
- Gap: "a method that always produces substantially the same result" fits a construction that
  fixes every line. Whether a given tutorial's steps leave the result fully fixed, or leave room
  for choices, is a per-design fact the sources do not settle.

### F12. Review Board, Commvault hexagon graphic (Dec 12, 2017)

- URL: https://www.copyright.gov/rulings-filings/review-board/docs/commvault-hexagon-graphic-artwork.pdf
- Read as: fetched (raw)
- Quotes:
  - "A mere simplistic arrangement of non-protectable elements does not demonstrate the level of
    creativity necessary to warrant protection."
  - Quoting *Satava*: "a combination of unprotectable elements is eligible for copyright
    protection only if those elements are numerous enough and their selection and arrangement
    original enough that their combination constitutes an original work of authorship."
  - Quoting *Atari v. Oman*: "[S]imple shapes, when selected or combined in a distinctive manner
    indicating some ingenuity, have been accorded copyright protection."
  - It cites *Homer Laughlin China v. Oman* (1991), which upheld the refusal of a chinaware
    pattern made of simple geometric variations.
  - The Board "affirms the refusal."
- Supports: the threshold is low but real. A plain hexagon arrangement fails it; a distinctive
  combination can pass.

### S2, S3. Two more Review Board refusals (snippet only)

- S2: the Dunhill "Engine Turn" pattern (a repeating guilloché-like line pattern), refused;
  seen via a thefashionlaw.com snippet.
- S3: a Hästens check fabric pattern, refused; seen as a snippet.
- Supports, weakly: repeating geometric patterns are often refused. Neither letter was opened.

## US copyright: cases

### F6. *Star Athletica, L.L.C. v. Varsity Brands, Inc.*, 580 U.S. 405 (2017)

- URL: https://www.supremecourt.gov/opinions/16pdf/15-866_0971.pdf
- Read as: fetched (raw, slip opinion)
- Quotes:
  - Holding: "a feature incorporated into the design of a useful article is eligible for
    copyright protection only if the feature (1) can be perceived as a two- or three-dimensional
    work of art separate from the useful article and (2) would qualify as a protectable
    pictorial, graphic, or sculptural work—either on its own or fixed in some other tangible
    medium of expression—if it were imagined separately from the useful article into which it is
    incorporated."
  - "two-dimensional applied art correlates to the contours of the article on which it is
    applied." The Court's example is a design "etched or painted on the surface of a guitar".
  - Footnote 1: "We do not today hold that the surface decorations are copyrightable. We express
    no opinion on whether these works are sufficiently original."
  - "respondents have no right to prohibit any person from manufacturing a cheerleading uniform
    of identical shape, cut, and dimensions ... They may prohibit only the reproduction of the
    surface designs in any tangible medium of expression—a uniform or otherwise."
- Supports: a pattern on a coaster's face passes separability. Whether it is protected then turns
  on originality, which the Court left open. The coaster's round or square shape is free.

### F7. *Sturdza v. United Arab Emirates*, 281 F.3d 1287 (D.C. Cir. 2002)

- URL: https://law.resource.org/pub/us/case/reporter/F3/281/281.F3d.1287.00-7279.html
- Read as: fetched (raw)
- Facts: an architect's design for the UAE embassy in Washington, against another architect's
  design for the same building.
- Quotes:
  - "We also agree that "Islamic" patterns are not protectible, though we would characterize them
    as scènes à faire dictated by the UAE's desire that the building "express[] the richness and
    variety of traditional Arab motifs." Particular shapes such as diamonds or circles that
    comprise a given pattern, however, do constitute ideas."
  - "According to the district court, Sturdza's expression of these elements, but not her use of
    them, is protectible. We agree."
  - The court found the designs "sufficiently similar with respect to both individual elements
    and overall look and feel for a reasonable jury to conclude that the two are substantially
    similar." Disposition: "The grant of summary judgment for Demetriou and the UAE on Sturdza's
    copyright claim is reversed."
  - A concurrence refers to "the unprotectible commonplaces of Islamic architecture."
- Supports: using Islamic patterns as such is free, but one designer's particular expression and
  combination of them can be infringed.
- Transfer note: this is architecture, in one circuit, and the "scènes à faire" label is tied to
  the client's brief for a traditional look. It transfers to coasters only as far as a coaster
  sold as "Islamic geometric" carries the same expectation of traditional motifs. That is
  plausible, not established.

### F8. *Tufenkian Import/Export Ventures v. Einstein Moomjy*, 338 F.3d 127 (2d Cir. 2003)

- URL: https://law.resource.org/pub/us/case/reporter/F3/338/338.F3d.127.02-7623.html
- Read as: fetched (raw)
- Facts: a rug designer combined "the 'primary border' and the 'half field' of two unrelated
  public domain carpets," taken from a book of old carpets.
- Quotes:
  - "all creative works draw on the common wellspring that is the public domain. In this pool are
    not only elemental "raw materials," like colors, letters, descriptive facts, and the catalogue
    of standard geometric forms, but also earlier works of art that ... are no longer copyright
    protected."
  - "copying is not unlawful if what was copied from the allegedly infringed work was not
    protected, for example, if the copied material had itself been taken from the public domain."
  - "mere simplification of an ornate public domain carpet into a mass market knock-off may not
    be protectible."
  - "This non-mechanical adaptation of individually unprotectible elements from the public domain
    is precisely the type of "original selection" ... protectible"; the protection is "thin." It
    cites *Folio Impressions*: a fabric copyright "did not encompass a background pattern copied
    without modification from a public domain textile."
  - Disposition: "VACATE the judgment of the district court and REMAND."
  - Footnote: "the copyright on a work whose design reflects the artist's original advance in
    technique does not extend to the technical development itself."
- Supports: a modern designer's selection and arrangement of public-domain parts can be
  protected, thinly. Copying the public-domain parts is free; copying the designer's particular
  selection closely is not. A new technique is not protected by the copyright on the work.

### F9. *Baker v. Selden*, 101 U.S. 99 (1879)

- URL: https://www.law.cornell.edu/supremecourt/text/101/99
- Read as: fetched (raw)
- Quotes:
  - "The description of the art in a book ... lays no foundation for an exclusive claim to the art
    itself."
  - "The use of the art is a totally different thing from a publication of the book explaining
    it."
  - "where the art it teaches cannot be used without employing the methods and diagrams used to
    illustrate the book, or such as are similar to them, such methods and diagrams are to be
    considered as necessary incidents to the art, and given therewith to the public; not given
    for the purpose of publication in other works explanatory of the art, but for the purpose of
    practical application."
  - "Of course, these observations are not intended to apply to ornamental designs, or pictorial
    illustrations addressed to the taste. Of these it may be said, that their form is their
    essence."
- Supports: learning a method from a book or video and using it is free. But the Court set apart
  ornamental designs: there, the design is the thing protected, not a mere incident of a method.
  So a tutorial that teaches how to draw the teacher's own new ornamental design does not give
  that design away.

### F10. *Bikram's Yoga College of India v. Evolation Yoga*, 803 F.3d 1032 (9th Cir. 2015)

- URL: https://cdn.ca9.uscourts.gov/datastore/opinions/2015/10/08/13-55763.pdf
- Read as: fetched (raw)
- Quote: "beauty is not a basis for copyright protection ... the beauty of the process does not
  permit one who describes it to gain, through copyright, the monopolistic power to exclude all
  others from practicing it. This is true even where, as here, the process was conceived with at
  least some aesthetic considerations in mind ... the Sequence remains unprotectible as a process
  the design of which primarily reflects function, not expression."
- Supports: a sequence of steps is a process, not protected even if beautiful.
- Transfer note: the yoga sequence's purpose was functional (health). A pattern's result is
  ornamental. So this transfers to the construction steps, not to the finished pattern.

### F11. *Feist Publications v. Rural Telephone Service*, 499 U.S. 340 (1991)

- URL: https://www.law.cornell.edu/supremecourt/text/499/340
- Read as: fetched (raw)
- Quote: "Original ... means only that the work was independently created by the author (as
  opposed to copied from other works), and that it possesses at least some minimal degree of
  creativity ... Originality does not signify novelty; a work may be original even though it
  closely resembles other works so long as the similarity is fortuitous, not the result of
  copying." Selection and arrangement can be original; protection for them is thin.
- Supports: if we and a creator both draw the same historical pattern from the same old source,
  neither copies the other. The similarity comes from the shared source.

### S4. *Hamil America v. GFI*, 193 F.3d 92 (2d Cir. 1999) (snippet only)

- Seen as a snippet: a floral fabric pattern was held infringed. Supports, weakly: surface
  patterns on goods are routinely protected and enforced. Not opened.

## Contracts and licences

### F13. YouTube Terms of Service (effective December 15, 2023)

- URL: https://www.youtube.com/static?template=terms
- Read as: fetched (raw)
- Quotes:
  - "You may view or listen to Content for your personal, non-commercial use."
  - "You are not allowed to: access, reproduce, download, distribute, transmit, broadcast,
    display, sell, license, alter, modify or otherwise use any part of the Service or any Content
    except: (a) as expressly authorized by the Service; or (b) with prior written permission from
    YouTube".
  - "use the Service to view or listen to Content other than for personal, non-commercial use
    (for example, you may not publicly screen videos or stream music from the Service)".
  - "You retain ownership rights in your Content."
  - License to other users: "... only as enabled by a feature of the Service (such as video
    playback or embeds). For clarity, this license does not grant any rights or permissions for a
    user to make use of your Content independent of the Service."
- Supports: YouTube gives viewers no licence to use a creator's video outside YouTube. The terms
  speak of using "Content" (the video), not of using what the video teaches. But the viewing
  clause says viewing is for "personal, non-commercial use", and a business watching a tutorial
  to make a product to sell may fall outside that. The example given (public screening) is about
  showing the video, so the clause may be aimed elsewhere. This is unsettled. It is a contract
  point between the viewer and YouTube, separate from the creator's copyright.

### F14. GeoGebra License

- URL: https://www.geogebra.org/license
- Read as: fetched (raw)
- Quotes:
  - "You are free to copy, distribute and transmit GeoGebra for non-commercial purposes."
  - "Any use of GeoGebra for a commercial purpose is subject to and requires a special license.
    If you intend to use GeoGebra for a commercial purpose, please contact office@geogebra.org to
    arrange a License and Collaboration Agreement with us."
  - "Whether a particular use of the GeoGebra Materials is "non-commercial" depends on the use,
    not the user."
  - "We anticipate that commercial use will primarily involve publishers, online schools, online
    universities, and non-profit organizations who wish to use GeoGebra to support activities
    that are intended to secure a commercial advantage or the generation of revenue or monetary
    compensation. Examples of commercial use might include: use of GeoGebra (or any related
    materials or resources) to generate or develop educational materials or resources which will
    be sold in exchange for a fee ..."
  - The materials, graphics and resources ("the Materials") are licensed "provided that you only
    do so for non-commercial purposes (without charging a fee to any third party) and provided
    that you attribute the Materials to us".
  - "If you are not sure whether your use is commercial or not, please just get in touch with us
    at office@geogebra.org."
- Supports: two things. First, using GeoGebra's own software to design products we sell is, on a
  plain reading, a use "intended to secure ... the generation of revenue", and the licence says
  that needs a special licence. The listed examples are about educational materials, so the
  page does not name our case, but the test it states ("depends on the use") seems to reach it.
  This affects every design we redraw in GeoGebra, not only uploaded files. Second, the GeoGebra
  "Materials" are licensed for non-commercial use only.

### F15. GeoGebra Terms of Service (last updated November 27, 2025) and House Rules

- URL: https://www.geogebra.org/tos
- Read as: fetched (summarizer)
- Quotes:
  - Clause 2: "The materials on our Websites, such as documents, files, text and graphics
    ("Website Content")", owned by "GeoGebra GmbH or associated third parties."
  - Clause 3: Website Content is offered "under the terms of the Creative Commons
    Attribution-Non-Commercial-ShareAlike license (version 4.0 or later)"; attribution must name
    GeoGebra® and link; "You must not use any part of the Website Content for any commercial
    purpose without obtaining a License to do so from us."
  - Clause 9: by uploading, "you grant us the right and license to use, copy, distribute and
    disclose it"; uploads are "non-confidential and non-proprietary". No licence from the
    uploader to other users is stated.
  - House Rules (February 7, 2024): no use "for any commercial or business purpose without our
    prior written consent". They mention "User-Content Pages" without defining user content.
- Supports: a file another user uploaded is plausibly "Website Content" ("files ... owned by
  ... associated third parties"), so using that file commercially is barred without a licence.
  Whether it covers user uploads is not stated outright. Re-deriving a construction from scratch
  without the file is a different act; the terms do not speak to it.

### F16. Creative Commons Attribution-NonCommercial 4.0, legal code

- URL: https://creativecommons.org/licenses/by-nc/4.0/legalcode.en
- Read as: fetched (raw)
- Quotes:
  - "NonCommercial means not primarily intended for or directed towards commercial advantage or
    monetary compensation."
  - 2(a)(1): the licence grants rights to reproduce and share, and to produce and share Adapted
    Material, "for NonCommercial purposes only."
  - 2(a)(2): "where Exceptions and Limitations apply to Your use, this Public License does not
    apply".
  - Section 3: attribution must keep the creator's identification, the copyright notice, a notice
    referring to the licence, and a link, and must indicate any modifications.
- Supports: selling prints of a CC BY-NC model, or of a remix of it, is outside the licence. The
  licence also does not reach material that is not protected in the first place (2(a)(2) and the
  general rule that a licence covers only rights the licensor has).

### F27. Creative Commons Attribution 4.0, legal code

- URL: https://creativecommons.org/licenses/by/4.0/legalcode.en
- Read as: fetched (raw)
- Quotes:
  - 2(a)(1): "the Licensor hereby grants You a worldwide, royalty-free, non-sublicensable,
    non-exclusive, irrevocable license to exercise the Licensed Rights in the Licensed Material
    to: reproduce and Share the Licensed Material, in whole or in part; and produce, reproduce,
    and Share Adapted Material." Unlike F16, the grant has no "NonCommercial" limit.
  - 3(a)(1): "If You Share the Licensed Material (including in modified form), You must: retain
    ... identification of the creator(s) ... a copyright notice; a notice that refers to" the
    licence, and so on (the same attribution terms as F16).
- Supports: prints of a CC BY model, or of a remix, may be sold, with the credit section 3 asks
  for. CC BY-SA was not fetched; it adds a share-alike term for adapted files.

### F26. MakerWorld Membership Program Agreement

- URL: https://makerworld.com/en/creator-membership-agreement
- Read as: fetched (raw, browser); only the sections below were read.
- Quotes:
  - 2.4: "Standard Digital File License means the Standard Digital File License as described on
    the MakerWorld license page."
  - Creators of exclusive models "may modify the Standard Digital File License to permit certain
    uses of Program Models by Subscribers during the term of any Subscription ... provided that
    Creators may not authorize Subscribers to sub-license, sell, rent, host, transfer, or
    distribute on or through any third party platform or service".
  - 6.2.1: the creator warrants they have "all necessary rights, title, and interest" in the
    model.
- Supports: commercial rights on MakerWorld come through a creator's membership tier, for its
  term. The license page itself was not read.

### S5. MakerWorld Standard Digital File License (snippet only)

- Seen via forum threads (forum.bambulab.com), a MakerWorld community post and model pages.
- Snippet content: the default licence on many files is personal use; model pages say selling
  "the digital or 3D printed versions" is barred; a paid Commercial License Membership allows
  selling physical prints of covered models while the membership lasts. A community post says
  sharing an STL so someone else can sell is not allowed at any tier.
- Supports, weakly: selling prints of a MakerWorld file needs that file's commercial terms.

### S6. Printables licence tiers (snippet only)

- Seen via the Prusa blog's 2019 store-launch post and creator pages on printables.com.
- Snippet content: paid store models carry "Standard Digital File" (personal use of the model
  and its prints), "Commercial use", or "Commercial use, no derivatives". Free models carry
  Creative Commons or other licences the uploader chooses. Some creators sell commercial rights
  through club tiers.
- Supports, weakly: the right to sell prints depends on each file's licence.

### S7. Thingiverse terms (snippet only)

- Seen via a 2016 Finnegan analysis and press coverage of the 2016 eBay dispute.
- Snippet content: uploaders keep ownership, grant Thingiverse a licence, and choose a licence
  for other users (often a Creative Commons one). Enforcing that licence is the uploader's job.
- Supports, weakly and dated: the right to sell prints depends on the licence the uploader chose.

## Platforms

### F17. Etsy Intellectual Property Policy (last updated October 29, 2026)

- URL: https://www.etsy.com/legal/ip
- Read as: fetched (raw, browser)
- Quotes:
  - "Sellers are responsible for ensuring they have all necessary rights to their content and
    that they are not infringing or violating any third party's intellectual property rights".
  - "Etsy will remove material cited for alleged intellectual property infringement when provided
    with a report that complies with our policies."
  - "Etsy accepts counter notices for US-based copyright infringement reports only" ... content
    may be replaced "10 business days after the counter notice is processed, unless the copyright
    owner files an action ... or a qualifying action with the Copyright Claims Board (CCB)."
  - "Etsy terminates selling privileges of members who are subject to repeat or multiple
    notices".
  - "Etsy can't ... make legal determinations".
- Supports: on Etsy a report usually takes a listing down first; a counter notice exists for US
  copyright reports only; repeat reports end a shop.

### F18. Etsy Creativity Standards (last updated June 10, 2025)

- URL: https://www.etsy.com/legal/creativity
- Read as: fetched (raw, browser)
- Quotes:
  - "Items produced using computerized tools: Physical items that a seller produced in their
    personal shop or home, using computerized tools such as a laser printer, 3D printer, CNC or
    Cricut machine. These items must be produced based on a seller's original design".
  - Qualifying example: "Bust made by a seller using automated tools (3D printer)".
  - Not qualifying: "An item assembled by a seller per the manufacturer's instructions" and "A
    commercially available base item with only superficial alteration".
- Supports: on Etsy, a 3D print must come from the seller's own design. A print of someone
  else's STL does not qualify even with a commercial licence. How Etsy reads "original design"
  for a redrawn traditional pattern is not stated.

### S1. Etsy's June 2025 change, press coverage (snippet only)

- Seen via snippets from Tom's Hardware, 3dprint.com, TCT Magazine, Creative Bloq, Value Added
  Resource and All3DP.
- Snippet content: sellers who print commercially licensed files bought from others may no longer
  qualify; one article says "the policy is not clear".
- Supports, weakly: the same reading as F18.

### F19. Shopify help: reporting copyright infringement or responding to a copyright notice

- URL: https://help.shopify.com/en/manual/compliance/intellectual-property/copyright-policy
- Read as: fetched (summarizer); the page renders by script, so curl got no text.
- Quotes:
  - "Shopify complies with the Digital Millennium Copyright Act (DMCA)".
  - Shopify "will generally remove the reported content from its platform" when it reasonably
    believes a notice is complete and valid, and "will inform the affected merchant via their
    Shopify admin."
  - After a valid counter notice, "a merchant will generally be allowed to repost the content in
    10 to 14 business days."
  - "Shopify has a policy of terminating stores for repeat infringement in appropriate
    circumstances." All shops run by the same repeat infringer can be terminated.
- Supports: Shopify works like Etsy: take down first, counter notice, repeat-infringer
  termination.

### F20. Shopify help: legal removals and intellectual property

- URL: https://help.shopify.com/en/manual/your-account/copyright-and-trademark
- Read as: fetched (summarizer)
- Quotes: posting infringing content "violates Shopify's Acceptable Use Policy and the content can
  be removed at Shopify's discretion"; "the submission of false or bad faith notices of claimed IP
  infringement is punishable by law".
- Supports: removal is at Shopify's discretion. The Acceptable Use Policy page
  (https://www.shopify.com/legal/aup) was fetched too, but its text carried no IP clause beyond a
  mention of disputes "from regulators and third-party IP rights holders" (summarizer).

## Attribution, moral rights and outside the US

### F23. 17 U.S.C. §106A (VARA)

- URL: https://www.law.cornell.edu/uscode/text/17/106A
- Read as: fetched (summarizer)
- Quote: the rights belong to "the author of a work of visual art", who has the right "to claim
  authorship of that work" and "to prevent the use of his or her name as the author of any work
  of visual art which he or she did not create".
- Supports: with F2's definition (applied art and runs over 200 are excluded), US law gives no
  general right to be credited on mass-made goods. Credit in the US is a matter of licence terms,
  good practice and trademark law, not a copyright duty.

### F21. UK Copyright, Designs and Patents Act 1988, s.77 and s.78

- URL: https://www.legislation.gov.uk/ukpga/1988/48/part/I/chapter/IV/crossheading/right-to-be-identified-as-author-or-director
- Read as: fetched (raw)
- Quotes:
  - s.77(1): "The author of a copyright literary, dramatic, musical or artistic work ... has the
    right to be identified as the author or director of the work in the circumstances mentioned
    in this section; but the right is not infringed unless it has been asserted in accordance
    with section 78."
  - s.77(4): "The author of an artistic work has the right to be identified whenever— (a) the work
    is published commercially or exhibited in public, or a visual image of it is communicated to
    the public; ..."
  - s.78(1): no infringement "unless the right has been asserted in accordance with the following
    provisions so as to bind him in relation to that act."
- Supports: in the UK, the author of a protected artistic work can require credit when it is
  published commercially, but only if they have asserted the right. It attaches only where the
  work is under copyright.

### F22. UK CDPA 1988, s.80

- URL: https://www.legislation.gov.uk/ukpga/1988/48/section/80
- Read as: fetched (raw)
- Quote: "(b) the treatment of a work is derogatory if it amounts to distortion or mutilation of
  the work or is otherwise prejudicial to the honour or reputation of the author".
- Supports: in the UK, changing a protected artistic work (re-cropping, splitting, recoloring) in
  a way that harms the author's reputation can be a separate wrong. It needs a protected work.

### S10. French Intellectual Property Code art. L121-1 (snippet only)

- Seen via secondary legal sites; one Légifrance hit was a 2006 version.
- Snippet content: the author has a right to respect for their name, authorship and work; the
  right is perpetual, inalienable and imprescriptible.
- Supports, weakly: in France credit cannot be waived the way it can in a US contract.

### S11. EU Community Design Regulation 6/2002, art. 11 (snippet only)

- Seen via legislation.gov.uk and EUR-Lex result summaries.
- Snippet content: an unregistered Community design is protected "for a period of three years as
  from the date on which the design was first made available to the public within the
  Community"; it is infringed only by copying.
- Supports, weakly: in the EU, a new pattern shown publicly in the last three years can carry a
  short design right as well as copyright.

## Trademark and design patent

### F24. 35 U.S.C. §171

- URL: https://www.law.cornell.edu/uscode/text/35/171
- Read as: fetched (summarizer)
- Quote: "Whoever invents any new, original and ornamental design for an article of manufacture
  may obtain a patent therefor".
- Supports: a design patent can cover a surface ornament on an article. Unlike copyright, it is
  infringed without copying. No search for coaster or pattern design patents was run.

### F25. 15 U.S.C. §1125(a)(1)(A)

- URL: https://www.law.cornell.edu/uscode/text/15/1125
- Read as: fetched (summarizer)
- Quote: use that "is likely to cause confusion, or to cause mistake, or to deceive as to the
  affiliation, connection, or association of such person with another person, or as to the
  origin, sponsorship, or approval of his or her goods".
- Supports: a credit line that names a creator in a way that suggests they approve or sponsor the
  product can be a false-endorsement problem. "Pattern after a construction taught by X" is
  safer than "an X design".

## Creators' stated positions

### S8. Eric Broug (snippet only)

- Seen via a profile in The National (thenationalnews.com).
- Snippet quote: "I would be delighted if people would be able to use my books to make a greater
  variety of geometrical patterns."
- Supports, weakly: goodwill, not a licence. His studio (Broug Ateliers) sells bespoke designs
  commercially. No terms for commercial use of what his books or videos teach were found.

### S9. Samira Mian (snippet only)

- Seen via a snippet of her Patreon page.
- Snippet quote: her materials "must not be used, copied, or distributed for any paid workshops,
  classes, or commercial purposes without my prior written permission."
- Supports, weakly: at least one creator in our list states a no-commercial-use term for her
  materials. Whether it reaches a finished object drawn from what she teaches is not stated.
  Whether it binds someone who watches her free YouTube videos (not her Patreon) is a separate
  question.
