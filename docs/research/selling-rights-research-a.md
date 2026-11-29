---
date: 2026-11-29
produced-by: researcher A (Claude Opus subagent), one of two independent researchers on the same question; pages opened by URL with a web-fetch tool, by curl for PDFs and pages the fetch tool could not read, and web search for leads
feeds:
  - docs/design/storefront/selling-rights-a.md
---

# Can we sell it? Raw findings on rights to sell coaster designs, researcher A

What this is: the raw findings behind the design note on selling rights
([selling-rights-a](../design/storefront/selling-rights-a.md)). The question is whether a small US
business selling FDM/PLA 3D-printed Islamic geometric coasters, on its own Shopify store and maybe
later on Etsy and abroad, has the right to sell each design, and what it should record to show it.
This is not legal advice. Nothing here was checked by a lawyer.

How to read it:

- **Fetched** means I opened the page on 2026-11-29 (or, for a PDF, downloaded it and read the
  text out of it with pdftotext) and the quote is from that page. For HTML pages, the fetch tool
  returns a model's reading of the page, so a "quote" is the tool's quote of the page. I asked for
  the load-bearing ones verbatim. A checker should re-open them.
- **Fetched (secondary)** means I fetched a page, but the page is someone else's copy or report of
  the primary text (a forum post that reproduces a licence, a news article that quotes a policy).
  The primary page itself refused me.
- **Snippet** means I saw the words only in a search engine's result summary and did not open the
  page. A snippet is a lead, not evidence; every snippet below is marked and none should be
  trusted without opening the page.
- **Fragments stay fragments.** For several pages the fetch tool capped each quote at about 125
  characters and handed back pieces. Where a quote below is a piece, it is shown as a piece, with
  "..." where the tool cut it. Pieces are not stitched together.
- PDF quotes (F6 and F7, the Copyright Office Compendium; F12, the Star Athletica opinion) were
  each checked by a script against the extracted PDF text after the draft was written. All
  matched. Two failed the script only because the PDF breaks "two-dimensional" across a line, and
  those two were checked by eye. Quotes from web pages (all other F entries) were not re-checked
  this way; they are as the fetch tool returned them.
- "Not found in N pages" means I looked on the N pages named and the thing was not there. It does
  not mean it does not exist.

Sources are numbered **F1...** (fetched) and **S1...** (snippet only). The count is at the end.

---

## 1. US copyright statute

### F1. 17 U.S.C. §102 (subject matter), Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/17/102
- Status: fetched
- §102(b), verbatim: "In no case does copyright protection for an original work of authorship
  extend to any idea, procedure, process, system, method of operation, concept, principle, or
  discovery, regardless of the form in which it is described, explained, illustrated, or embodied
  in such work."
- Supports: a construction method (how to draw a pattern with compass and straightedge) is a
  "procedure, process, system" or "method" and is not protected, however a video or book shows it.

### F2. 17 U.S.C. §101 (definitions), Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/17/101
- Status: fetched (two reads: the first 100,000 characters each time; the definitions quoted are
  in that range)
- Derivative work: "a work based upon one or more preexisting works... or any other form in which
  a work may be recast, transformed, or adapted..."
- Pictorial, graphic and sculptural works, useful-article sentence: the design of a useful article
  is a PGS work "only if, and only to the extent that, such design incorporates pictorial, graphic,
  or sculptural features that can be identified separately from, and are capable of existing
  independently of, the utilitarian aspects of the article."
- Useful article: "an article having an intrinsic utilitarian function that is not merely to
  portray the appearance of the article or to convey information."
- Work of visual art (the only works with the US moral rights of §106A), exclusion clause, as
  fragments: "(A)(i) any poster, map, globe, chart, technical drawing, diagram, model, applied
  art, motion picture or other audiovisual work," ... "(ii) any merchandising item or advertising,
  promotional, descriptive, covering, or packaging material or container;"
- Supports: a coaster is very likely a useful article (my reading: it protects a table surface;
  the statute does not name coasters). The US right "to claim authorship" belongs only to "the
  author of a work of visual art" (§106A, F40), and this definition leaves out applied art and
  merchandise. So, in my reading, the US copyright statute gives no general legal right to be
  credited for a coaster pattern. Other US laws (contract terms, a licence's attribution clause)
  can still require credit.

### F3. 17 U.S.C. §103, Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/17/103
- Status: fetched
- §103(b): "The copyright in a compilation or derivative work extends only to the material
  contributed by the author of such work..."
- §103(a): protection for a work using preexisting copyrighted material "does not extend to any
  part of the work in which such material has been used unlawfully."
- Supports: our variations of a public-domain pattern own at most what we added. If a design
  unlawfully uses someone's protected material, we get no copyright in that part.

### F4. 17 U.S.C. §512 (DMCA notice and takedown), Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/17/512
- Status: fetched (tool returned fragments)
- §512(c)(3)(A): a notice must be in writing to the service's designated agent and include, in
  summary: (i) "A physical or electronic signature of a person authorized to act on behalf of the
  owner..."; (ii) "Identification of the copyrighted work claimed to have been infringed..."; (iii)
  "Identification of the material that is claimed to be infringing..."; (iv) contact information;
  (v) a good-faith statement; (vi) a statement that "the information in the notification is
  accurate, and under penalty of perjury..."
- §512(g)(2)(B)-(C), fragments: the provider "informs that person that it will replace the
  removed material or cease disabling access to it in 10 business days" and "replaces the removed
  material and ceases disabling access to it not less than 10, nor more than 14, business days"
  ... "unless its designated agent first receives notice from the person who submitted the
  notification" that they have sued.
- §512(f), fragment: "Any person who knowingly materially misrepresents under this section..."
  is liable for the damages, costs and attorneys' fees that follow.
- Supports: how a copyright takedown and counter-notice work on a US platform, and that a
  counter-notice needs grounds we can show (our rights record is that evidence).

### F5. 17 U.S.C. §1202 (copyright management information), Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/17/1202
- Status: fetched (fragments)
- §1202(b)(1): no one may "intentionally remove or alter any copyright management information,"
  (the rest of the sentence was not returned).
- §1202(c)(2): CMI includes "The name of, and other identifying information about, the author of
  a work." §1202(c)(6): "Terms and conditions for use of the work."
- Supports: if we ever copy a third party's file or image (a model-site STL, a GeoGebra file),
  stripping its author name or licence terms is its own legal risk. It does not apply when we copy
  nothing of theirs. I did not fetch the knowledge requirement in full, so how it applies is a
  question for a lawyer.

## 2. US Copyright Office practice (Compendium, Third Edition)

These are the Office's rules for registering a work. They are not court rulings on infringement.
Courts often cite them, but a court can differ. **They transfer to "can someone stop us selling
this" only to the extent that what the Office will not register is also what a court will not
protect.** The Compendium says it describes registration practice; I did not find it claiming to
bind courts.

### F6. Compendium III, Chapter 900 (Visual Art Works), copyright.gov

- URL: https://www.copyright.gov/comp3/chap900/ch900-visual-art.pdf (page footer dated
  01/28/2021)
- Status: fetched (PDF downloaded, text extracted, quotes re-checked against the text)
- §906.1, Common Geometric Shapes: "The Copyright Act does not protect common geometric shapes,
  either in two-dimensional or three-dimensional form. There are numerous common geometric shapes,
  including, without limitation, straight or curved lines, circles, ovals, spheres, triangles,
  cones, squares, cubes, rectangles, diamonds, trapezoids, parallelograms, pentagons, hexagons,
  heptagons, octagons, and decagons."
- §906.1: "Generally, the U.S. Copyright Office will not register a work that merely consists of
  common geometric shapes unless the author's use of those shapes results in a work that, as a
  whole, is sufficiently creative."
- §906.1 example refused: a purple background with evenly spaced white circles, because "the
  combination of the purple rectangle and the standard symmetrical arrangement of the white
  circles does not contain a sufficient amount of creative expression to warrant registration."
- §906.1 example registered: a wrapping paper of "circles, triangles, and stars arranged in an
  unusual pattern with each element portrayed in a different color", registered because it
  "combines multiple types of geometric shapes in a variety of sizes and colors, culminating in a
  creative design that goes beyond the mere display of a few geometric shapes in a preordained or
  obvious arrangement."
- §906.2, Familiar Symbols and Designs: "Familiar symbols and designs are not protected by the
  Copyright Act." (citing 37 C.F.R. §202.1(a)).
- §906.3: "Mere coloration or mere variations in coloring alone are not eligible for copyright
  protection"; not registrable where an author "added relatively few colors to a preexisting design
  or simply created multiple colorized versions of the same basic design".
- §907: an applicant "does not have to disclaim uncopyrightable elements, such as letters of the
  alphabet or geometric shapes."
- Jewelry section: designs "may be uncopyrightable if the elements are repeated in a standard
  geometric arrangement or a commonplace design"; the list of unprotectable elements includes
  "Common or symmetrical arrangements."
- §909.3(A): a slavish copy of a public-domain work is not registrable (citing Bridgeman Art
  Library v. Corel).
- §924.3(A): examples of features that can be identified separately include "A painting on a
  dinner plate." and "An artistic pattern woven into a rug."
- §924.3(D), Separable Features May Cover the Entire Surface of a Useful Article: "Surface
  ornamentation usually retains its decorative features, regardless of the material or object to
  which it is applied. It may be eligible for copyright protection, even if it covers the entire
  surface of a useful article."
- §924.3(F): the overall shape of a useful article is not protectable.
- §924.4: a separable feature still has to be original under Feist.
- Supports: (a) a pattern made of stars, polygons and a regular grid is not automatically
  protected, but a "sufficiently creative" arrangement can be; the line between "standard
  symmetrical" and "unusual" is a judgment, not a rule. (b) Recoloring a design adds no
  protectable authorship. (c) A pattern on a coaster can be protected like a painting on a plate,
  if it is original.
- Hedge to keep: §906.1 says "Generally", and the examples are examples. None of them is an
  Islamic geometric pattern; whether a given historical star pattern is "standard symmetrical" or
  "unusual" in the Office's sense is not answered here.

### F7. Compendium III, Chapter 300 (Copyrightable Authorship), copyright.gov

- URL: https://www.copyright.gov/comp3/chap300/ch300-copyrightable-authorship.pdf (01/28/2021)
- Status: fetched (PDF by curl, text extracted, quotes re-checked)
- §311.1: "merely incorporating a word, letter, number, or common geometric shape from one or more
  preexisting works does not constitute derivative authorship. Instead, the author of the
  derivative work must recast, transform, or adapt some of the copyrightable portions of a
  preexisting work."
- §311.2: independent creation means "the work must not consist of actual copying." (quoting
  L. Batlin & Son). "Miniscule variations do not satisfy this requirement, such as merely changing
  the size of the preexisting work. Merely recasting a work from one medium to another alone does
  not support a claim in derivative authorship." "Nor can the requirement of originality be
  satisfied simply by the demonstration of 'physical skill' or 'special training.'"
- §311.2: "the key inquiry is whether there is sufficient nontrivial expressive variation in the
  derivative work to make it distinguishable from the [preexisting] work in some meaningful way."
  (quoting Schrock v. Learning Curve).
- §313.3(A), examples that cannot be registered include "Ideas, procedures, processes, or methods
  for doing, making, or building things." and "Mathematical principles, formulas, algorithms, or
  equations."
- §313.3(A): "copyright owners do not have the right to prevent others from using the ideas,
  concepts, principles, or discoveries or from implementing the procedures, processes, systems, or
  methods of operation described in such works."
- §313.3(B), Merger of Idea and Expression: "In some cases, there may be only one way or only a
  limited number of ways to express a particular idea, procedure, process, system, method of
  operation, concept, principle, or discovery. If the U.S. Copyright Office determines that
  extending copyright protection to the author's expression would effectively accord protection
  to the idea... itself, the registration specialist may communicate with the applicant or may
  refuse to register the claim." It cites Satava v. Lowry (a jellyfish sculpture) as "standard
  expressions that naturally follow from the idea".
- §313.4(I), Scènes à Faire: "The copyright law does not protect stock characters, settings, or
  events that are common to a particular subject matter or medium because they are commonplace
  and lack originality." And: "While scènes à faire cannot be registered by themselves, a work of
  authorship that contains standard expressions ... may be registered provided that the work as a
  whole contains a sufficient amount of original expression."
- §313.4(J): familiar symbols and designs are not registrable, and nor is "a simple combination of
  a few familiar symbols or designs with minor linear or spatial variations". The example list
  includes a star.
- §313.6(B): unlawful use of preexisting material (ties to §103(a)).
- Supports: (a) following a tutorial's method is not copying protectable authorship; (b) resizing,
  recoloring or moving a design from paper to plastic adds nothing we own; (c) the skill it takes
  to construct a pattern is not originality; (d) merger and scènes à faire are named doctrines,
  here from the Office's own text. **The merger and scènes à faire examples are from literature,
  software and sculpture; their transfer to geometric patterns is my inference, and none of the
  sources I read applies them to a geometric pattern.**

## 3. US cases

### F8. Feist Publications v. Rural Telephone, 499 U.S. 340 (1991), Cornell LII

- URL: https://www.law.cornell.edu/supremecourt/text/499/340
- Status: fetched
- "Original, as the term is used in copyright, means only that the work was independently created
  by the author (as opposed to copied from other works), and that it possesses at least some
  minimal degree of creativity."
- "Originality does not signify novelty; a work may be original even though it closely resembles
  other works so long as the similarity is fortuitous, not the result of copying." (the two poets
  example).
- Infringement needs "(1) ownership of a valid copyright, and (2) copying of constituent elements
  of the work that are original."
- Supports: infringement needs copying of the *original* parts. Copying unprotected parts (facts,
  methods, public-domain elements) is not infringement.

### F9. Baker v. Selden, 101 U.S. 99 (1879), Cornell LII

- URL: https://www.law.cornell.edu/supremecourt/text/101/99
- Status: fetched
- A book on an art "lays no foundation for an exclusive claim to the art itself".
- "any person may practise and use the art itself which he has described and illustrated therein"
- A book on mathematics "cannot give to the author an exclusive right to the methods of operation
  which he propounds".
- A book on perspective "gives no exclusive right to the modes of drawing described".
- "The object of the one is explanation; the object of the other is use."
- Supports: a book or video that teaches how to draw a pattern does not stop a reader using what
  it teaches. Hedge: Baker is about the method; it does not say the *illustrations* themselves may
  be copied.

### F10. Bikram's Yoga College v. Evolation Yoga, 803 F.3d 1032 (9th Cir. 2015), FindLaw

- URL: https://caselaw.findlaw.com/us-9th-circuit/1714982.html
- Status: fetched
- "The Sequence falls squarely within Section 102(b)'s exclusions"
- "beauty is not a basis for copyright protection"
- "the possibility of attaining a particular end through multiple different methods does not
  render the uncopyrightable a proper subject of copyright."
- Supports: a sequence of steps (here yoga poses) is a system or process even when it is chosen
  among many and is beautiful. My inference: a construction sequence in a tutorial is the same
  kind of thing. This is a 9th Circuit ruling; it binds courts in that circuit only.

### F11. Tufenkian Import/Export Ventures v. Einstein Moomjy, 338 F.3d 127 (2d Cir. 2003)

- URL: https://law.resource.org/pub/us/case/reporter/F3/338/338.F3d.127.02-7623.html (justia,
  courtlistener and openjurist refused me; a partial vlex excerpt agreed with the passages below)
- Status: fetched
- Facts: Tufenkian's "Heriz" rug design was adapted from public-domain carpets (shown in the
  Battilossi and Blau books). He "selectively eliminated numerous design motifs, creating a more
  open, less busy aesthetic."
- "This non-mechanical adaptation of individually unprotectible elements from the public domain is
  precisely the type of 'original selection' ..." that copyright protects. The design "was
  relatively simple and supports only a thin copyright".
- "copying is not unlawful if what was copied from the allegedly infringed work was not protected"
- "all creative works draw on the common wellspring that is the public domain"
- Quoting Feist: a later author "remains free to use [the public domain elements] to aid in
  preparing a competing work, so long as the competing work does not feature the same selection
  and arrangement."
- Disposition: "We therefore VACATE the judgment of the district court and REMAND"; on remand, if
  the defense fails, the court "should enter judgment for the plaintiff and proceed to determine
  the appropriate remedies". My reading of the opinion (not the court's words): the court found
  the defendant's rug close enough to Tufenkian's selection to infringe, so the plaintiff wins
  unless the defendant's separate fraud defence succeeds on remand. I did not look up what
  happened on remand.
- Supports: (a) a modern designer's selection from a traditional pattern (what they kept, dropped,
  rearranged) can be protected, thinly; (b) going back to the public-domain source and making our
  own selection is lawful; copying the modern designer's particular selection is the risk. This is
  the case closest to "a modern arrangement of a traditional pattern" in any source I read.
- K10 note: rugs are textiles with woven ornament, which fits the Compendium's "artistic pattern
  woven into a rug" example. A coaster pattern is ornament on a useful article too; the transfer
  holds as far as our pattern is ornament and not dictated by the coaster's function.

### F12. Star Athletica v. Varsity Brands, 580 U.S. ___ (2017), supremecourt.gov

- URL: https://www.supremecourt.gov/opinions/16pdf/15-866_0971.pdf
- Status: fetched (PDF text extracted, quotes re-checked)
- Test: a feature of a useful article is eligible if it "(1) can be perceived as a two- or
  three-dimensional work of art separate from the useful article and (2) would qualify as a
  protectable pictorial, graphic, or sculptural work either on its own or in some other medium if
  imagined separately from the useful article." (This is the wording at the end of the opinion;
  its opening says "either on its own or fixed in some other tangible medium of expression".)
- From the syllabus (the summary printed before the opinion, which is not part of it): "Just as
  two-dimensional fine art correlates to the shape of the canvas on which it is painted,
  two-dimensional applied art correlates to the contours of the article on which it is applied."
  The opinion itself says "fine art corresponds to the shape of the canvas".
- "respondents have no right to prohibit any person from manufacturing a cheerleading uniform of
  identical shape, cut, and dimensions to the ones on which the decorations in this case appear.
  They may prohibit only the reproduction of the surface designs in any tangible medium of
  expression—a uniform or otherwise."
- Footnote: "We express no opinion on whether these works are sufficiently original" (the designs
  were stripes, chevrons and color blocks).
- Supports: (a) a protected 2D pattern stays protected when it is put on a coaster, so copying a
  protected pattern onto a coaster is a reproduction "in any tangible medium"; (b) the coaster's
  round or square shape is free to all; (c) separability does not make a pattern original. K10
  note: Star Athletica concerned surface decoration on fabric. Our coasters' patterns are often
  the cut-through structure of the piece (the frame and loose pieces *are* the pattern). That the
  test treats such a structural pattern like surface art is my inference; I found no case on
  pierced or inlaid patterns.

### S1. Bikram follow-on (2026 9th Cir. memorandum) and commentary

- URL seen: cdn.ca9.uscourts.gov (case 24-6936); commentary from fkks.com and mondaq.com
- Status: snippet only
- Snippet says the Ninth Circuit applied Bikram to exercise routines in 2026. Not opened; not
  relied on.

## 4. YouTube

### F13. YouTube Terms of Service

- URL: https://www.youtube.com/static?template=terms (page says "Effective as of December 15,
  2023")
- Status: fetched
- Permissions and restrictions: you may not "access, reproduce, download, distribute, transmit,
  broadcast, display, sell, license, alter, modify or otherwise use any part of the Service or any
  Content except: (a) as expressly authorized by the Service..."
- Content is defined to include "videos, audio..., graphics, photos, text..."
- The licence each uploader grants other users is "a worldwide, non-exclusive, royalty-free
  license to access your Content through the Service, and to use that Content... only as enabled
  by a feature of the Service".
- Not found on that page: any term about ideas, techniques or knowledge learned from watching.
- Supports: the ToS restricts what we do with the *video* (copying, downloading, altering). We keep
  no frames. Redrawing a construction after watching is not one of the listed acts on the video
  itself, as I read it. Whether "otherwise use" could be read to reach what was learned is a
  question for a lawyer; I found no source saying it does.

### F14. Samira Mian, Patreon page

- URL: https://www.patreon.com/c/samiramian
- Status: fetched (fragments)
- "All teaching materials and resources provided by me are for personal use only."
- "They must not be used, copied, or distributed for any paid workshops, classes, or commercial
  purposes" ... "without my prior written permission."
- Supports: one of the four creators we learn from has said, in writing, that her teaching
  materials are not for commercial purposes without written permission. Unsettled: whether
  "teaching materials and resources" means her free YouTube videos too, or only what patrons get;
  whether it binds a viewer who never joined her Patreon; and whether using a pattern learned (as
  opposed to copying the materials) is a "use" of them. The statement at least tells us what she
  wants.

### F15. Samira Mian, home page

- URL: https://www.samiramian.uk/
- Status: fetched
- No copyright, permissions or terms statement in the page text returned (the tool said the text
  was truncated). Links include Commissions, Contact, About, Merchandise, Books, Equipment,
  Tutorial Packs; none is labelled terms, licence or FAQ. She sells tutorial packs ("just $5
  each") and has had "one of my designs on a Tote Bag".
- Supports: she sells her own designs on merchandise, so a coaster of one of her own designs
  competes with something she does. Earlier repo notes (candidate screens of 2026-09-27) also
  found no licence statement on her /youtube and /fivefold pages.

### F16. Eric Broug, home page

- URL: https://broug.com/ (the fetch tool got HTTP 425; I downloaded the HTML with curl and
  searched it)
- Status: fetched
- The HTML has a footer copyright block, but the search for "permission", "licence/license",
  "commercial" and "rights reserved" in its text found no rights or permission statement (only CSS
  class names). Pages linked: about, books, events, projects.
- Not found in 1 page: any statement on whether students may sell work made from his books or
  courses.

### S2. Eric Broug, rights statements from search

- Status: snippet only
- A search summary said broug.com shows "All Rights Reserved" and that Thames & Hudson publishes
  *Islamic Geometric Patterns* (revised edition 2019, ISBN 9780500294680). A copy of his 2013 book
  *Islamic Geometric Design* on a document-sharing site (not opened, likely unauthorised) carries
  the usual "No part of this publication may be reproduced..." notice. Not relied on.

### Not researched

- Eman Zainab and Mohamad Aljanabi: I did not look for their terms. Their channels' standard
  YouTube licence (presumed in the brief) is the only fact here.

## 5. GeoGebra

### F17. GeoGebra Terms of Service and House Rules

- URL: https://www.geogebra.org/tos (Website Terms "Last updated: November 27, 2025"; House Rules
  "Last updated: February 7, 2024")
- Status: fetched
- Clause 2: "The materials on our Websites, such as documents, files, text and graphics ("Website
  Content")... all intellectual property rights in the Website Content are the property of
  GeoGebra GmbH or a third party associated with us."
- Clause 3: "We grant you permission to use the Website Content under the terms of the Creative
  Commons Attribution-Non-Commercial-ShareAlike license (version 4.0 or later)..."; "You must not
  use any part of the Website Content for any commercial purpose without obtaining a License to do
  so from us."
- Clause 3: "Use of existing "authored" materials published on our website are similarly subject
  to attribution, to include the name of the author(s) and link..."; "For example, "Created with
  GeoGebra®, by [name of author of material]"."
- Clause 9: uploads are "non-confidential and non-proprietary"; "by uploading the content you
  grant us the right and license to use, copy, distribute and disclose it."
- House Rules 1.1: "You agree not to use our Websites: for any commercial or business purpose
  without our prior written consent."
- Supports: (a) user-uploaded "authored" materials are named in the same clause as the CC BY-NC-SA
  grant, and "a third party associated with us" can own Website Content. My reading is that user
  uploads fall under the NC terms, but the text does not say so in one sentence. (b) Using the
  website itself "for any commercial or business purpose" needs consent.

### F18. GeoGebra Licence page

- URL: https://www.geogebra.org/license ("last updated in November 2025")
- Status: fetched
- "Any use of GeoGebra for a commercial purpose is subject to and requires a special license."
- "Whether a particular use of the GeoGebra Materials is "non-commercial" depends on the use, not
  the user."
- "you are free to use, copy, distribute, modify and transmit the Materials provided that you only
  do so for non-commercial purposes."
- The examples of commercial use given are about education (educational materials sold,
  non-academic ebooks, paid training).
- Not found on that page: anything about the output of the software (drawings, coordinates) or
  physical products.
- Supports: using GeoGebra (the apps, not just the uploads) to help design a product we sell may be
  "a commercial purpose" that "requires a special license". The page does not say this about
  designing physical goods either way.

### F19. GeoGebra legal repository on GitHub

- URL: https://github.com/geogebra/legal (and the raw geogebra_license.md in it)
- Status: fetched
- Commercial licence terms, clause 7.2: "Materials generated using GeoGebra are a derived product
  of the GeoGebra software."
- Supports: GeoGebra treats what users make with the software as derived from it. This is in the
  terms for commercial licensees; how it applies to a non-licensee's construction redrawn into a
  different tool is not stated.

### S3. GeoGebra Non-Commercial Licence Agreement mirrors

- URL seen: scancode-licensedb (geogebra-ncla-2022)
- Status: snippet only. Not relied on.

### F20. A GeoGebra user upload: "Broug "Fivefold Pattern 1" Construction"

- URL: https://www.geogebra.org/m/cjAFU4ck
- Status: fetched
- Author shown: Stewart C. Russell. The only notice shown is "© 2026 GeoGebra®"; no CC badge or
  author licence on the page. It cites Broug's *Islamic Geometric Design* (Thames & Hudson, 2013),
  a different book from the 2008 *Islamic Geometric Patterns*.
- Supports: user uploads carry no licence of their own on the page, so the site terms (F17) are
  the only licence. And a "Broug" construction may be from either of two Broug books, so the
  record must name which.

### F21. Creative Commons BY-NC 4.0 legal code

- URL: https://creativecommons.org/licenses/by-nc/4.0/legalcode.en
- Status: fetched
- "NonCommercial means not primarily intended for or directed towards commercial advantage or
  monetary compensation."
- Licence grant: "reproduce and Share the Licensed Material, in whole or in part, for
  NonCommercial purposes only".
- Section 2(a)(2): "where Exceptions and Limitations apply to Your use, this Public License does
  not apply".
- Section 8(a): the licence does not "reduce, limit, restrict, or impose conditions on any use of
  the Licensed Material that could lawfully be made without permission under this Public License."
- Supports: selling coasters is commercial under NC. But NC only bites on what copyright
  protects; unprotected parts can be used anyway. (The GeoGebra terms name BY-NC-SA; the NC and
  Section 8 wording is the same family; I fetched BY-NC, not BY-NC-SA.)

### F22. Creative Commons FAQ

- URL: https://creativecommons.org/faq/
- Status: fetched
- "CC licenses are operative only when applied to material in which a copyright exists"
- "CC licenses do not contractually impose restrictions on uses of a work where there is no
  underlying copyright"
- "If someone else wants to use your work commercially and you have applied an NC license... they
  must first get your permission."
- "You may offer the licensed material under other licenses in addition to the CC license"
- Supports: (a) an NC licence on a construction file does not stop us drawing the public-domain
  pattern it shows, from another source; (b) a creator can give us commercial permission on top of
  NC, so asking is a real route.

## 6. 3D model sites

### F23. Printables Terms of Service (Prusa)

- URL: https://www.prusa3d.com/page/terms-of-service-of-printablescom_231249/ ("valid and effective
  from October 15, 2026")
- Status: fetched
- Clause 2.3: the uploader offers models "under the licence selected by the User... including...
  Creative Commons licences... Standard Digital File License and Commercial Use licences".
- "The Operator does not grant any licence to the Users for the Printing Documents."
- Clause 2.6: users must use models "in accordance with the applicable" licence.
- Supports: on Printables, the right to sell prints comes only from the licence the uploader chose.

### S4. Printables' own Standard Digital File License wording

- Status: snippet only (a forum snippet said Printables' wording differs from MakerWorld's). I did
  not find or open Printables' SDFL text.

### F24. MakerWorld Standard Digital File License, as reproduced on the Bambu Lab forum

- URL: https://forum.bambulab.com/t/understanding-makerworlds-standard-digital-file-license/257609
- Status: fetched (secondary: a user's post quoting the licence; makerworld.com refused me with
  HTTP 403; no staff reply in the thread)
- "You shall not share, sub-license, sell, rent, host, transfer, or distribute in any way the
  digital or 3D printed versions of this object, nor any other derivative work of this object in
  its digital or physical format..."
- "The objects may not be used without permission in any way whatsoever in which you charge money,
  or collect fees."
- Supports: a model under MakerWorld's standard licence may not be sold as a print, or as a
  derivative.

### S5. MakerWorld commercial licence (creator membership)

- URL seen: https://makerworld.com/en/creator-membership-agreement (HTTP 403 when fetched)
- Status: snippet only
- Snippet: a commercial licence "allows, depending on the selected license tier, the sale of
  physically printed products" and "never allows the sale... of digital files"; "MakerWorld does
  not grant any license... licenses come from the creator."

### S6. Thingiverse licences and the 2016 eBay case

- URLs seen: thingiverse.com/legal (HTTP 403), 3dprintingindustry.com, all3dp.com,
  michaelweinberg.org
- Status: snippet only
- Snippets: the uploader picks a licence and NC licences bar sales; in 2016 an eBay seller listed
  prints of more than 2,000 Thingiverse models and the listings came down after complaints.

## 7. Outside the US

### F25. UK Copyright, Designs and Patents Act 1988, s.77 (right to be identified)

- URL: https://www.legislation.gov.uk/ukpga/1988/48/section/77
- Status: fetched
- s.77(1): the right "is not infringed unless it has been asserted in accordance with section 78."
- s.77(4): the author of an artistic work has the right to be identified "whenever— the work is
  published commercially or exhibited in public..."
- Supports: in the UK, an author's right to credit applies to their artistic work when it is
  published commercially, but only once they have asserted it.

### F26. CDPA 1988, s.78 (assertion)

- URL: https://www.legislation.gov.uk/ukpga/1988/48/section/78
- Status: fetched
- s.78(1): a person does not infringe the identification right "unless the right has been asserted
  in accordance with the following provisions."

### F27. CDPA 1988, s.51 (design documents)

- URL: https://www.legislation.gov.uk/ukpga/1988/48/section/51
- Status: fetched
- It says making an article to a design is not an infringement of copyright in a design document,
  but in it "design" excludes surface decoration, and the section does not apply to a design for
  an artistic work.
- Supports: this UK defence is unlikely to help with a decorative coaster pattern. My reading;
  check with a UK lawyer.

### F28. EU Directive 2019/790 (DSM Directive), Article 14

- URL: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0790
- Status: fetched (read from offset 100000)
- Art. 14: "Member States shall provide that, when the term of protection of a work of visual art
  has expired, any material resulting from an act of reproduction of that work is not subject to
  copyright or related rights, unless the material resulting from that act of reproduction is
  original in the sense that it is the author's own intellectual creation."
- Supports: in the EU, a faithful reproduction (a photo, scan or plain redraw) of a public-domain
  pattern does not get a fresh copyright. A modern author's own creative arrangement still can.

### F29. Cofemel v. G-Star Raw, CJEU C-683/17 (2019)

- URL: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62017CJ0683
- Status: fetched
- ¶30: "it is both necessary and sufficient that the subject matter reflects the personality of its
  author, as an expression of his free and creative choices".
- ¶31: "when the realisation of a subject matter has been dictated by technical considerations,
  rules or other constraints, which have left no room for creative freedom", it is not original.
- Ruling: designs cannot be protected as works just because they have an aesthetic effect;
  originality is the test.
- Supports: in the EU, applied art (like a coaster pattern) is a work if it is the author's own
  intellectual creation; there is no US-style separability step. K10 note: whether a geometric
  construction "dictated by rules" (the geometry) leaves "no room for creative freedom" is exactly
  the open question for a traditional pattern; the case does not decide it.

### S7. Cofemel commentary

- Status: snippet only (CMS, Taylor Wessing). Not relied on.

### F30. French Intellectual Property Code, Article L121-1

- URL: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006278891
- Status: fetched
- "L'auteur jouit du droit au respect de son nom, de sa qualité et de son oeuvre." ... "Il est
  perpétuel, inaliénable et imprescriptible."
- Supports: in France the author's right to be named is perpetual and cannot be waived. It attaches
  to an author's *work*; a historical anonymous pattern has no named author to claim it, and a
  method is not a work. K10 note: I found no source applying this to a pattern taught in a video.

### Not researched

- The Berne Convention's Article 6bis, and moral rights in other countries we might ship to.
- EU and UK registered and unregistered design rights (a separate right from copyright that can
  protect a product's appearance). This is a real gap for selling into the EU and UK.

## 8. Platforms where we sell

### F31. Shopify Acceptable Use Policy

- URL: https://www.shopify.com/legal/aup (no date shown)
- Status: fetched
- Shopify gets disputes "including from regulators and third-party IP rights holders" and will
  "give you notice and tools to self-manage your risks and disputes when appropriate."

### F32. Shopify DMCA page

- URL: https://www.shopify.com/legal/dmca
- Status: fetched; it is only a link to a form. No process text.

### F33. Shopify Help Center, "Legal removals and intellectual property"

- URL: https://help.shopify.com/en/manual/compliance/intellectual-property (no date)
- Status: fetched
- Content posted in violation of others' legal rights "can be removed at Shopify's discretion."
- False or bad-faith notices are "punishable by law", and those harmed, including Shopify, "may
  sue for damages and attorneys' fees."
- Not found in 1 page: Shopify's counter-notice steps or repeat-infringer rule (they are on linked
  pages I did not open).

### F34. Etsy Help, "What to Do if You Receive a Notice of Intellectual Property Infringement"

- URL: https://help.etsy.com/hc/articles/360034079714
- Status: fetched
- A report "requires us to remove or disable content from Etsy shops"; the seller gets an email
  with the reporter's contact details.
- "Etsy does not make decisions about which listings infringe with intellectual property."
- Etsy "encourage[s] you to directly contact the party that provided the report" and suggests you
  "consider speaking to an attorney."
- "Do not create additional listings for this content unless the issue is resolved with the other
  party."
- "Repeat reports of infringement may result in the loss of account privileges."
- Supports: on Etsy, a listing comes down on a report without Etsy judging it, and repeat reports
  can end the shop. A design that draws even one report is a cost.

### S8. Etsy Intellectual Property Policy (etsy.com/legal/ip)

- URL seen: https://www.etsy.com/legal/ip/ (HTTP 403 when fetched)
- Status: snippet only
- Snippets: Etsy accepts DMCA counter notices "for US-based copyright infringement reports only";
  "Counter notices can be filed against reports of copyright infringement only" (not trademark or
  patent); Etsy "terminates selling privileges of members who are subject to repeat or multiple
  notices of intellectual property infringement in appropriate circumstances". Two law-firm
  pages (harperjames.co.uk, recordinglaw.com) report a ten-day window after a counter notice.

### F35. Value Added Resource, on Etsy's June 2025 Creativity Standards change

- URL: https://www.valueaddedresource.net/etsy-creativity-standards-update-june-2025/ (published
  June 13, 2025, updated June 19, 2025)
- Status: fetched (secondary: a news site quoting Etsy's policy; etsy.com/legal/creativity refused
  me with HTTP 403)
- Old wording quoted: "These items may be produced based on a seller's original design, or using a
  templated design or pattern,"
- New wording quoted, effective June 10, 2025: "These items must be produced based on a seller's
  original design"
- The article says this applies to the "Made by" category for items made with computerised tools
  (3D printers among them), and that templates made by others are no longer allowed.
- Supports: on Etsy, a 3D-printed item must be from the seller's own original design. Unsettled:
  what "original design" means for a faithful redraw of a historical pattern, or for a pattern
  learned from a tutorial. Etsy's own page was not read.

### S9. Etsy Creativity Standards, other reports

- URLs seen: tomshardware.com, creativebloq.com, tctmagazine.com
- Status: snippet only
- Snippets: 3D-printed items "must now be made from the sellers' own design"; one says this holds
  even when the seller bought a commercial licence, while noting "the wording is not crystal
  clear".

## 9. Public-domain sources

### F36. Internet Archive search API, Bourgoin

- URL: https://archive.org/advancedsearch.php?q=bourgoin+art+arabe (fields identifier, title,
  licenseurl, date; JSON)
- Status: fetched (by curl)
- Two items, both dated 1879: identifier LesElementsDeLArtArabeBourgoin, title "Les Éléments de
  l'Art Arabe — Jules Bourgoin", licenseurl "http://creativecommons.org/publicdomain/mark/1.0/";
  and identifier gri_33125012261786, title "Les éléments de l'art arabe : le trait des entrelacs",
  with no licenseurl field.
- Supports: the item carries the Public Domain Mark. **The mark is the uploader's label, not a
  legal ruling.** The underlying fact is the date: published in 1879; a search summary (below)
  gives Bourgoin's death as 1908. The Copyright Office says "all works published in the United
  States before January 1, 1931, are in the public domain" (F41). Bourgoin was published in Paris,
  not the US, so that sentence does not cover it directly. The same circular says certain foreign
  works were "restored as of January 1, 1996", and "the duration of the restored term is based on
  the term of protection the work would have had without the informality". It gives the longest
  term for older works as "95 years". My reading: even a restored term for a book published in
  1879 would have ended by 1974, so Bourgoin is out of copyright in the US too. A lawyer should
  confirm this before we rely on the same reasoning for a foreign book published after about
  1930.

### S10. Bourgoin catalogue entries

- URLs seen: si.edu (siris_sil_858063), openlibrary.org (OL130439W), artvee.com
- Status: snippet only
- Snippets: Paris, Firmin-Didot, 1879; artvee lists the plates as public domain and gives the
  author's death as 1908.

### F37. Ohio State University Libraries, Copyright Corner, on patterns

- URL: https://library.osu.edu/site/copyright/?p=446 (July 14, 2014)
- Status: fetched
- "In the United States, patterns are generally not eligible for copyright protection." Also: "a
  user of a pattern may be able to use whatever she makes from that pattern for any purpose,
  including selling the items." The page adds that licence terms in a pattern's disclaimer may
  still restrict this, and that no relevant case law settles the question.
- Supports: a university library's reading for craft patterns (sewing, knitting). K10: this is
  about functional sewing and craft patterns, not drawn geometric art; it transfers to a
  construction tutorial only as the "method" part, not to the drawn pattern. Kept as context, not
  load-bearing.

## 10. Trademark and design patent

### F38. 35 U.S.C. §171 (design patents), Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/35/171
- Status: fetched (fragments)
- "Whoever invents any new, original and ornamental design for an article of manufacture may
  obtain a patent therefor," ... "subject to the conditions and requirements of this title."

### F39. 35 U.S.C. §102 (novelty), Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/35/102
- Status: fetched (fragment)
- §102(a)(1): no patent if "the claimed invention was patented, described in a printed
  publication, or in public use, on sale" before the filing date (the rest was not returned).
- Supports: a design patent needs a *new* design. Patterns published centuries ago (or in a 2008
  book) are prior art against anyone's design patent on them. A design patent could still cover a
  new modern arrangement on a coaster or tile. I did not search the USPTO's patent records for
  coaster or tile design patents; that search was not done.

### S11. USPTO on ornamental refusals (TMEP 1202.03)

- URLs seen: uspto.gov "Ornamental refusal and how to overcome this refusal", USPTO
  failure-to-function slides; mondaq, gerbenlaw, altlegal commentary
- Status: snippet only (the TMEP page I fetched was the Foreword, not §1202.03)
- Snippets: the USPTO refuses a mark used "merely as an ornamental or decorative feature on the
  goods and not as a trademark to indicate the source"; its example is "A floral pattern on
  tableware or silverware".
- Supports, as a lead only: a decorative pattern on a coaster is unlikely to be someone's
  registered trademark. The real trademark risk is names (a product title or tag that uses a brand
  or a protected name), which I did not research.

### Not researched

- A trademark search on any product or pattern names we plan to use.
- Copyright Office Review Board decisions on geometric or tile designs (I found none to fetch in
  the time; the Compendium examples stand in for them).
- How other sellers of Islamic-pattern goods word credit and permission. I found none to quote.

## 11. Added after a review of the draft

A review of the first draft found two claims that rested on my memory, not a fetched page. These
two pages were fetched to ground them.

### F40. 17 U.S.C. §106A (rights of attribution and integrity), Cornell LII

- URL: https://www.law.cornell.edu/uscode/text/17/106A
- Status: fetched
- §106A(a): "Subject to section 107 and independent of the exclusive rights provided in section
  106, the author of a work of visual art—"; (a)(1)(A) gives that author the right "to claim
  authorship of that work".
- Supports: the US credit right belongs only to the author of "a work of visual art". Read with
  F2's definition, which excludes "applied art" and "any merchandising item", it does not reach a
  coaster pattern (my reading).

### F41. Copyright Office Circular 15A, Duration of Copyright

- URL: https://www.copyright.gov/circs/circ15a.pdf (footer: "REVIEWED: 08/2011 REVISED: 04/2026")
- Status: fetched (PDF downloaded, text extracted)
- A work created on or after January 1, 1978 gets "a term lasting for the author's life plus an
  additional 70 years."
- "Applying these standards, all works published in the United States before January 1, 1931,
  are in the public domain."
- Foreign works: "certain foreign works whose U.S. copyright protection had been lost because of
  noncompliance with formalities of U.S. law, were restored as of January 1, 1996", and "the
  duration of the restored term is based on the term of protection the work would have had".
- Supports: (a) Broug's 2008 book is protected for his life plus 70 years, if he is its sole
  author and it is not a work made for hire (I did not check either); (b) the old-books reasoning
  in F36.

---

## What was searched (for "none of the N sources" claims)

- Pages fetched and read: 41 (F1 to F41). Two of them are secondary copies of the rule they
  report (F24, a forum copy of MakerWorld's licence; F35, a news site's copy of Etsy's rule).
  F16 (Broug's home page) is counted for what it does not say: it has no permissions statement.
- Pages seen only as search snippets: 11 (S1 to S11).
- Pages opened that gave nothing worth recording, not counted above: archive.org's Bourgoin
  details page (HTTP 404; the search API, F36, was used instead); findlaw's Second Circuit copy of
  Tufenkian and a second law.resource.org copy (both HTTP 404); casemine's Tufenkian commentary
  (paraphrase only, no quotes); vlex's Tufenkian excerpt (partial; it agreed with F11, as noted
  there); help.printables.com (the address did not resolve); Shopify's help index at
  help.shopify.com/en/manual/intellectual-property (an index page; F33 is the real page); the
  Art of Islamic Pattern FAQ page (only its title came back); the TMEP (only the Foreword came
  back, see S11).
- Pages that refused the fetch tool and were reached another way or not at all: justia.com,
  openjurist.org, courtlistener.com (Tufenkian: reached via law.resource.org); makerworld.com
  (forum copy instead); thingiverse.com/legal, etsy.com/legal/ip, etsy.com/legal/creativity
  (snippets or a news copy instead); bailii.org; web.archive.org (the tool cannot fetch it);
  broug.com (HTTP 425; curl instead).
- Earlier repo notes read for context, not counted as sources: the candidate screens of
  2026-09-27 (their licence position section) and the storefront design doc's GeoGebra and Broug
  lines.

When the design note says "none of the sources searched here", it means these 52 (41 fetched and 11 snippets).
