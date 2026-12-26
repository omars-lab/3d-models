# Done — the print line

Newest first: date, what shipped, PR. Backlog: [`backlog.md`](backlog.md).

- 2026-12-26 — The send's reach check runs under any Python 3, Pillow or not. It needed only `plate_objects`, which lived in `tools/print_review.py` beside a top-level Pillow import, so under Homebrew's Python 3.14 it stopped at the import and the send refused a good plate (garland-lana-yara, 2026-12-24). The geometry helpers moved to `tools/plate_mesh.py` (standard library only); print_review imports them back, and the reach check's self-test fails if Pillow is ever loaded again (this PR)
- 2026-12-26 — Two fixes from the garland prints. A print watched from start to finish now counts toward the sliced-to-real minutes ratio even when its first `watching` row still shows the last print's layer: once a watch has begun, a `printing` row at layer 0 and 0% starts the run (`watchedRuns` in `tools/bambu/src/timed-prints.ts`; garland-sara-2's first row said 368/368). And the draft record `print send --record` writes now names the tray the print feeds from, not the first loaded tray (garland-lana-yara's draft named slot 0's PLA Basic for a Silk+ print from slot 2). Tests for both (this PR)
- 2026-11-30 — Legal holds taken out of code and recorded as assumptions instead: bikar's selling-rights record and its check are removed (bikar, "Take out the selling-rights check"), the open legal questions are assumptions A3 to A9 in the [RAID log](../../raid.md) with risk R1 holding the fallback, and gBV's record is kept as text in [selling rights](../../design/storefront/selling-rights.md#gbvs-record-as-it-stood) ([D-132](../../working-model/decisions-log.md#d-132--legal-questions-are-assumptions-in-the-raid-log-not-holds-in-code))
- 2026-11-30 — The rights check now says so when it passes over a set-aside term: a `note:` line under the verdict, pass or refuse, names whose stated terms were set aside, by whom and when, so an override is never silent. gBV's printout shows Samira Mian's terms set aside by Omar on 2026-11-30 (bikar #395)
- 2026-11-30 — gBV traced to the tomb of Itimad-ud-Daula, Agra (1620s): two research passes and a checker found our lines on Wichmann's drawing P48 in 72 of 80 segments, and on Royroydeb's 2014 photo of the wall by eye ([research](../../research/gbv-origin-consolidated.md)). Omar picked "Historical, sellable now" (D-131): the record is 2a, historical, Shopify "sellable with credit", Etsy "held", and Samira Mian's terms stay on it, set aside by his call through a new `set_aside` field the check reads. The check now refuses gBV on Shopify only for the undecided GeoGebra hold and the missing sign-off. The pattern file cites the full 2014 photo and drops Tiling Search F6, a different pattern (the record and check change: bikar #395)
- 2026-11-30 — A selling-rights record for each design, in bikar's new `rights/` folder, with `bikar rights check <design> --channel <channel>`, which refuses a listing under any of the nine rules in [selling rights](../../design/storefront/selling-rights.md#the-rights-record). One record covers a design's coaster, loose pieces and cup band, keyed by its construction id. The GeoGebra hold is one setting, left at "undecided" until Omar picks, and undecided refuses like a hold. gBV's first record holds only what is on file, so it is refused on Shopify by five rules: no verdict, no origin, Samira Mian's "personal use only" terms with no permission, no answer from GeoGebra, not signed off (bikar #394)
- 2026-11-29 — What we may sell, source type by source type: two research passes on their own and a checker's merged answer, [selling rights](../../design/storefront/selling-rights.md), with the rights record's fields, the nine refusal rules, and the two emails and one call gBV waits on (3d-models #1058, #1059, #1060)
- 2026-11-16 — The public gallery's Lab pages are up to date: deployed to gh-pages as 49cec511 from master acd89659, with the Lab built from bikar main 0b909a16, so visitors now get the side bar with its light and dark switch (bikar #375, #379, #380, #381) instead of the old top bar. Before the deploy, the Orb, Coaster, Prints, Design and Breakdown pages were looked at in a browser at 1280 and 390 px: no console errors, and no link to a page that runs only on Omar's Mac
- 2026-11-09 — The hub's judging page shows the plate named in its address right away, instead of a blank page until the slower list of waiting plates comes back; switching plates quickly by the address now always ends on the last one picked. Checked in a browser at 1280 and 390 px, and on the comments link Omar had found empty (3d-model-hub #34)
- 2026-11-09 — The hub's judging page lists the plates waiting on Omar under "Pending feedback" and the judged ones under "Completed", with a bar above each question to ask for a reprint (3d-model-hub #33)
- 2026-11-09 — Plate pages take a note on the whole plate and a reprint request, and the hub's judging page has a box for each; an answers send now waits out slow commit hooks instead of failing (3d-models #981, 3d-model-hub #32)
- 2026-11-07 — The judging page reads a question with no Do / Look for split, and a `;` inside brackets no longer splits a question's pieces line; found on the dragon egg (3d-models #922, #923, 3d-model-hub #30)
- 2026-11-09 — Approving or sending a plate rewrites the print evidence log on its own, so those commits no longer stop at the hook until someone refreshes the log by hand (3d-models #991)
- 2026-11-05 — Filament grams per piece and per after-print question, read from each slice's G-code: `print_review.py grams`, a `grams` field per piece in `bed.json`, and a `grams` figure per question in `after_print.py questions`. Checked on star-3, star-1 and split-10 (3d-models #883)
- 2026-11-04 — The hub's plates page fits a phone: below 600 px each plate shows as a small card with its stage, grade, prints, last print and open questions as label and value, so nothing sits off-screen behind a sideways scroll. Checked in a browser at 390 px on the plates and judging pages, and at 1200 px where the table is as before (3d-model-hub #22)
- 2026-11-03 — The piece colors design's §8 now shows what Omar decided on 2026-10-08 as calls 16 to 19 of the 2026-10-06 open-calls page: one plate per color, a color per group now and per piece later, the color always named at the send (D-110), and the Lab reads the loaded trays from the hub, read-only, with no paste or drop of a tray list (D-111). Two went against the recommended pick. The matching helper in the Lab reads the hub's tray route and marks its baked snapshot "loaded, not checked" until that route runs (bikar #369) (3d-models #872)
- 2026-11-03 — The orders design's §10 now shows what Omar decided on 2026-10-05 and 2026-10-08: the five calls are ticked and link to their decisions (the pages live in the hub, D-112; cost plus a markup with a market band and a tagged below-cost price, D-113; no order files here, D-101; simulated buyers, D-104). The log had them since 2026-10-08; the design did not (3d-models #872)
- 2026-11-03 — Orders phase 4 (the hub's Orders tab and the Lab's "Add to order" button) handed to the storefront repo, where every store-facing item is built; its open list has it under "Later" (coffee-house-storefront #464). The end-of-work hook now picks only from the backlogs a session owns and points store items at that file (3d-models #863)
- 2026-10-29 — The hub's plates page has a "Waiting on you" box: unanswered after-print questions, comments asking Omar, plates waiting for a yes, and pages behind their print log. A judging card opens from anywhere on it (3d-model-hub #21)
- 2026-10-29 — The judge-page skill opens the hub at the questions Omar still owes, with comments on, in one command (3d-models #829)
- 2026-10-28 — The plate hub: a plates list, and a plate page whose bed pieces can be clicked and commented on one at a time; the bed drawing shows the brim, supports, raft and skirt the slicer lays down; a piece panel says what sets a piece apart from the other versions of its kind (3d-model-hub #16, #17, #18, #19, #20)
- 2026-10-24 — The send refuses a plate until the past-mistakes checks pass, and a check that orders add up (3d-models #778, #780)
- 2026-10-22 — Judging prints on the hub: the judge-page skill, answers saved the moment they are given and watched for, and review-print reading those answers back (3d-models #742, #744, #745)
- 2026-10-22 — The storefront theme line (3d-models #741)
- 2026-10-16 — The print watch picks itself back up after the printer drops off the network, and says on the plate's page when it lost the printer and when it found it again (3d-models #737, #738)
- 2026-10-14 — bedface-5 built, approved, sent in green and watched to the finish: twelve 50 mm pieces of the gBV coaster try the fill pushed 55%, 75% and 100% into the wall, and 55% and 75% with 10% more first-layer plastic, beside two stock pieces; a misquote fixed and a "which bottom would you sell" row added. Judging the pieces waits on Omar (3d-models #727, #728, #733, #734, #735)
- 2026-10-14 — The teach-simulator skill: one profile per printer setup, fitted from judged prints, with a glacier-plate profile; held out a plate at a time it called 4 of 13 right, so it is not trusted yet (3d-models #732)
- 2026-10-14 — Two skills, simulate-first-layer (the bottom face as the slicer plans it) and iterate-first-layer (rounds of ideas against the bottom slits); bedface-5's planned-slit table recounted with the fixed drawing (3d-models #731)
- 2026-10-14 — The fill-angle sweep: the straps' fill run five ways, and no angle beats stock in the slicer's plan (3d-models #730)
- 2026-10-14 — The no-slits design: why the bottom slits keep coming back, and a program of plates aimed at none (3d-models #729)
- 2026-10-13 — A decision page, with pictures, on what to print next for the bottom slits; Omar picked option 1, which became bedface-5 (3d-models #724, #725, #726)
- 2026-10-13 — Research on what else to try for the bottom slits: two passes on their own and a checker's merged plan (3d-models #721, #722, #723)
- 2026-10-13 — bedface-4 built, approved, sent in green, watched and judged: the fill pushed 55% into the wall left fewer slits than 30% with no ridge, 10% more first-layer plastic helped a little, and every piece still slit (3d-models #716, #717, #718, #719, #720)
- 2026-10-12 — A print question is tried on a piece of the coaster, not a whole coaster: the rule is in the print skills, and the piece is a 50 mm square cut from the real coaster by bikar's `window` (3d-models #711, #716)
- 2026-10-12 — The holes a carved bottom id left in the coaster's bed face are closed (bikar #339), and compose checks every piece's mesh before it slices (3d-models #715)
- 2026-10-12 — Research on the thin slits in the first layer (temperature, flow, speed): two passes and a merged plan (3d-models #712, #713, #714)
- 2026-10-12 — `print_review compare` cuts the same spot from each experiment's picture and lays them side by side (3d-models #710)
- 2026-10-12 — bedface-3, bedface-2's two coasters again on the gold plate (D-117): built, approved, sent in pink, watched and judged. Fewer slits, but the gold plate is out (3d-models #705, #706, #707, #708, #709)
- 2026-10-12 — bedface-2, stock beside rings on the glacier plate: built, approved, sent in pink, watched, printed a second time with its own timelapse, and judged. The rings move the slits, they do not close them (3d-models #693, #695, #696, #697, #698, #699, #700, #701, #702)
- 2026-10-11 — `print_review paths` draws a sliced layer and counts its slits (3d-models #684)
- 2026-10-10 — A watcher agent follows a running print in the background and looks at the chamber pictures, and a small timelapse goes on the plate's page; `--leave-out` keeps a picture with a person in it off the page (3d-models #679, #681)
- 2026-10-11 — bedface-1 printed, watched and judged: the house bed-face preset's coaster came out no cleaner than stock in the hand (dashes and triangles where the rings meet), though the slicer's plan had its bare share falling from 1.10% to 0.26%; the kites lost their dent but came out too tight. The preset does not roll out, and every plate stays on stock ([the issue](../../issues/bed-face-preset-failed-in-print.md); 3d-models #689, #690, #691)
- 2026-10-10 — Why the coaster's bed face has slits, and a fix to try: the bed-face slicing design, with before/after first layers drawn from the G-code for five pieces, and a simulator over every X2D nozzle and three piece sizes (3d-models #685, #686)
- 2026-10-09 — Every print record names the nozzle that printed it, and every fit lesson the nozzle it was measured with (3d-models #665)
- 2026-10-08 — Pricing: two market-price research passes and a checker's consolidation (3d-models #630, #631, #634); the order-driven Lab design's §9.7 cites it and adds a make-and-sell-X-a-month what-if and six price breaks (3d-models #636); both are built in `tools/bambu`'s `price.ts` and its order price command (D-113, 3d-models #639)
- 2026-10-08 — `plate_approve --color`: a yes names the color it covers, and the send refuses a different one (3d-models #638)
- 2026-10-08 — A one-color plate's color is named at the send, never in its recipe (call 18, 3d-models #633)
- 2026-10-07 — `bambu options show` reads the printer's print options, and `bambu options set` switches foreign-object, plate-type, plate-alignment or displacement detection, asking first and reading the switch back (3d-models #608); the two plate switches follow the bed verdict (D-108, 3d-models #609)
- 2026-10-06 — Saved coasters. Coaster Lab keeps the coaster on screen under a name, in this browser: Open brings it back exactly as its link or draft would, Delete takes two clicks, Export writes them all to `coaster-saves.json` and Import reads one back, refusing a bad save with its reason. A save holds what a share link holds (the coaster, its knobs, and its whole script once it is no longer its preset), never the print target. A saved design an order can point at is still the storefront's config record, not built ([infill-color-ux-design §3](../../design/coaster/infill-color-ux-design.md#3-the-screen); bikar #312)
- 2026-10-06 — One piece at a time. Coaster Lab's Piece colors screen has a "Color one piece" switch: a click takes that one piece out of its group, with its own color and a "Back to <group>" button. `plates by-color` prints a taken-out piece on its color's plate, with one fewer in its ring; on gBV with one kite in blue, that is nine red kites and one blue kite beside the blue stars. The test found that two colors sharing one hex had folded into one piece, and that is fixed in the engine. Built under my pick for piece-color call 2, which is still Omar's (piece colors phase 5, [infill-color-ux-design §7](../../design/coaster/infill-color-ux-design.md#7-the-build-in-order-of-value-for-the-work); bikar #311, 3d-models #579)

- 2026-10-05 — Coaster Lab's Piece colors screen got its helpers. A row whose color no loaded tray holds says "Not on a tray: load before the send. It still exports." A loose coaster shows a cost estimate for the three ways to print it (one plate per color, the whole set once per color, one plate with swaps): plates, swaps, minutes, grams and what is left over, every number "about", the way that keeps one color per plate bright. The numbers are scaled from real slices (0.884 g per cm³; minutes fitted over the 18 D-106 theme plates) and land within 5% of the iznik theme's slices; they hold for the X2D, PLA Basic and 0.20 mm layers. "Match the loaded trays" waits on call 4 (piece colors phase 4, [infill-color-ux-design §7](../../design/coaster/infill-color-ux-design.md#7-the-build-in-order-of-value-for-the-work); bikar #310)
- 2026-10-05 — Coaster Lab's Piece colors screen: a color per group row, the themes and a gradient helper, the contrast hints, a flat colored preview of a loose coaster, and a share link that carries the colors and no printer detail (piece colors phase 3, [infill-color-ux-design §7](../../design/coaster/infill-color-ux-design.md#7-the-build-in-order-of-value-for-the-work); bikar #304)
- 2026-10-05 — Orders phase 3, pricing, as D-104 reshaped it. `bambu order price <plan.json>` gives what the order costs to make, its break-even and a cost-plus price, the cost each at 1, 5, 10 and 100 coasters, the strategy scenarios, the market band, and with `--sweep` the margin at each price tried; every amount stays empty while a setting it needs is. The simulate-buyers skill shows six made-up buyers the theme's picture at a ladder of prices: each says buy, maybe, walk or too cheap, with the thought behind it, checked to keep one window per buyer (the first sweep is gBV in Ice to navy, 54 thoughts). Its price page charts cost by order size, margin, who would buy and where buy share times margin is highest, with real offers drawn on top from a gitignored sales file once there are any. Labeled simulated, not customer research; the settings and offers checked in are made-up examples. Call 2 (the pricing method) is still Omar's ([order-driven-lab-design §9.7](../../design/coaster/order-driven-lab-design.md); 3d-models #570, #572)
- 2026-10-05 — Orders phase 2, the shelf. `bambu shelf show` lists each spool's grams left, each color's on hand, held by open orders and available, and the buy list in whole spools with the palette's store note. A print comes off a spool through a `sent` row in the plate's print log, which `bambu print send` now writes itself: each tray it fed, the tray's own color and the slice's grams, or no row at all when one tray cannot be named. A failed print keeps its order's hold for the reprint. Tray names are the CLI's (`AMS 0 · slot 3`) everywhere. Fixtures 4, 5 and 7 run their shelf checks, each with a wrong shelf that must be refused (orders phase 2, [order-driven-lab-design §9.2](../../design/coaster/order-driven-lab-design.md); 3d-models #567, #568)
- 2026-10-05 — `prices.py refresh` (color-themes skill) reads every filament line's page on Bambu's US store, from the product data the page carries: the price of a refill, a spool and the 10-roll floor, and each color's code and stock. It prints them with what changed since the last read, and flags store codes the color catalog lacks; `--write` rewrites `prices.yaml`. 20 lines are priced now, up from 6 (the old six kept their prices), and 189 colors with their stock; the 10-roll floor is placed on refills or spools by the MSRP the page shows beside it. The stores are a table, kept open to other brands (D-105). Omar: "can we have a cli to fetch latest price - do we have a catalog of all the bambu filaments, colors, price, etc and a cli to referesh it" (3d-models #566)
- 2026-10-05 — `bambu plates by-color --costs [--slice]` shows three ways to print a colored coaster side by side (one plate per color, the whole set once per color, one plate with color swaps): each plate's slice picture, its time, watched time, grams and filament cost, then each way's sends, time and cost per coaster and what it leaves over, in `costs.json` and a `costs.html` page. Minutes and grams come from each plate's slice, read as `bambu validate sliced` reads them; only the swaps are estimated (1.6 minutes and 0.07 g each, from phones-01). Dollars come from the new `docs/design/coaster/themes/catalog/prices.yaml`. For gBV in black, pink and green: 97.5 minutes and $0.43 one plate per color, 260 minutes and $1.32 the whole set three times, about 157 minutes and $0.49 one swapping plate (piece colors phase 2, [infill-color-ux-design §6](../../design/coaster/infill-color-ux-design.md#6-what-a-color-choice-costs); 3d-models #565)
- 2026-10-05 — `bambu order plan <order.yaml>` turns an order into one plate recipe per color, slices each (`--slice`), and gives each plate's beds, sliced minutes corrected by timed prints, and grams, plus the order's total; it checks its own plan and never sends. `bambu plates by-color <pieces.bkr>` is the one recipe writer it uses (piece colors phase 1). The slice now writes its own grams from the filament's density. `make validate-orders` runs the unit tests and five fixture orders against frozen real slices, each with a wrong plan that must be refused for the reason it names (orders phases 0 and 1, [order-driven-lab-design](../../design/coaster/order-driven-lab-design.md); 3d-models #561)
- 2026-10-05 — Checked on Bambu's US store: Silk Gold (13401) is not sold there, and Gilded Rose is, listed under Silk Multi-Color (3d-models #548)

- 2026-10-04 — phones-02 graded production, after the rubric change that makes production one kept run as laid out, with no bed-fill bar (D-098; 3d-models #533)
- 2026-10-04 — `bambu print send --color` picks the plate's one filament color at the send, once Omar dropped multi-color plates (3d-models #530)
- 2026-10-04 — A plate recipe names its filament color, and can take a local `stl:` item (3d-models #518, #519)
- 2026-10-04 — Closed "confirm `md5` and `bed_type` against a Studio send" without the Studio send: `bed_type` was settled on 2026-10-03 (the slice's own plate type), and four `bambu print send`s (sheets-04b, sheets-04c, phones-01, phones-02) printed to the end with `md5: ""`. Reading Studio's request off the printer was never needed ([first-party-dispatch](../../issues/first-party-dispatch.md); 3d-models #536)
- 2026-10-04 — MQTT and FTPS check the printer's certificate too, against the same pin the camera uses: ports 8883 and 990 present the same certificate as 322 (plus its intermediate). Before, both skipped the check while carrying the access code. The pin command is now `bambu setup printer-pin` (`camera-pin` still works) and fetches from 8883; without a pin, status, storage and send refuse and `setup doctor` shows `✗`. Tests run the pinned options through `mqtt` and `basic-ftp` and refuse a same-serial impostor; `status show`, `storage list` and `status camera` connected to the X2D with the pin ([camera-tls-pin](../../issues/camera-tls-pin.md); 3d-models #535)

- 2026-10-03 — The print log moved to its own append-only file per plate, rule P10 (3d-models #513)
- 2026-10-03 — Watching a print: the print monitor (3d-models #502), then the monitor-print skill, which writes the state onto the plate's page, checks for a stall, takes a chamber picture every 10 minutes and makes a timelapse GIF at the end (3d-models #512)
- 2026-10-03 — `bambu print send` refuses a slice older than its recipe (3d-models #509), and checks the bed and the nozzle before it sends (3d-models #508)
- 2026-10-03 — The slice is made for the plate type on the bed and the send carries that plate type (3d-models #506); the send's start fields match Studio's (3d-models #507)
- 2026-10-03 — Storage commands for the printer's card, and a card check before a send (3d-models #497)
- 2026-10-03 — A recipe change is a numbered iteration and resets the plate's yes (D-097; 3d-models #494)
- 2026-10-03 — Approvals are rows in a table on the plate's page, not frontmatter (D-096; 3d-models #492)
- 2026-10-03 — Plate pages moved to `docs/design/plates/` (3d-models #491, bikar #301)
- 2026-10-03 — `print_review.py side` draws a side cut through a plate, first on sheets-04b (3d-models #490)
- 2026-10-02 — `bambu status camera` works: one 1080p frame off the printer's own camera stream, over a connection that accepts only this printer's certificate, saved once with `bambu setup camera-pin` ([camera-tls-pin](../../issues/camera-tls-pin.md)). `bambu print send` saves a bed photo under `.bambu/bed/` before it asks to send, and on `--dry-run`; the sheets-04b dry run showed the plate empty (3d-models #485)
- 2026-09-30 — The 3d-model-hub page shows the plate queue, ranked by the plates gate's new `--rank --json` (the same ranking that writes `docs/design/plates/README.md`): each plate's question, approval, time, grams, beds, return per hour, what it unblocks, and its pictures, then the held, sent and printed plates. It is read-only; the send waits (below in the backlog) (3d-models #459, 3d-model-hub #9)
- 2026-09-30 — A plate that spills onto a second bed is caught: `bambu slice compose` refuses it, naming each item past the allowed beds, unless the recipe sets `beds: <n>`; `bambu validate sliced` reads every bed (minis-05 now reports 12 objects, not 11), prints the bed count and fails past `--beds` (3d-models #457)
- 2026-09-30 — The print review: a page per plate in `docs/design/plates/` saying what it is and why to print it, with pictures, Omar's approval, a dated timeline and how many times it printed; a queue in `docs/design/plates/README.md` computed from the pages by `plates_gate.py --write` (rules P1–P7, hook 39, `make validate-prints`); the prioritize-prints skill that ranks plates by return and says why; and a Bases view on the vault home page ([print-review-design.md](../../design/printing/print-review-design.md); 3d-models #450). Nothing is marked approved. Its first run found the second-bed spill, which #457 above now catches
- 2026-09-27 — Enter a piece's verdict on the 3d-model-hub page: keep/adjust/drop plus a note; the hub runs `bambu print verdict` in its own writable 3d-models worktree and opens one PR per run, adding later verdicts to it (3d-model-hub #8). Its first live run is Omar's first real verdict
- 2026-09-27 — `bambu print verdict <run> <entry> <keep|adjust|drop>` sets one printed piece's verdict in its record and adds notes under it, editing only those lines and refusing an unknown piece, a verdict the prints gate would reject, or a note with a line break (3d-models #355)
- 2026-09-27 — Multi-color printing design: two independent researchers and a checker, consolidated into the one doc to act on (3d-models #352)
- 2026-09-27 — The 3d-model-hub page: a server with one seam to the `bambu` CLI and a test that no secret leaks, a page with the printer panel and the print register, running in the background on the tailnet and reading its own 3d-models worktree kept at origin/master, plus two install-script fixes (3d-model-hub #2–#7)
- 2026-09-26 — The minis-01 run is finished: filament-sync matched the plate's one filament
  (green PLA #00AE42) to AMS slot 3, an exact color match, so the plate is ready to send. The
  "Not configured" it first stopped at was wrong: the printer config was in the repo's encrypted
  .env all along, and nothing read it. bambu now falls back to that .env, decrypted with the key
  in .env.keys, after the environment and .mcp.json (3d-models #343)
- 2026-09-26 — `slice coaster` writes a color plate picture too (`<plate>.preview.png`): bikar's
  drawing of each distinct coaster, side by side, in the slot colors the slot map reports. It
  names any region a drawing does not paint in its slot color. It shows the coasters, not the
  bed layout (3d-models #342)
- 2026-09-26 — A second run, on scratch plates that mix what minis-01 doesn't: 40, 60 and 80 mm
  pieces on one compose plate came out clean. The color path (`slice coaster`, a border
  coaster) wrote its 3MF into the repo root; it now writes to build/plates like compose, and its
  "open in the GUI" hint gives the full path (3d-models #341)
- 2026-09-26 — `slice plate` and `slice compose` write the plate picture next to the 3MF
  (`<plate>.preview.png`) and print its path, so the plate can be looked at before sending
  without unzipping it; the deploy strips it with the rest of the slicer output. A draft record
  now names the command that made it (3d-models #340)
- 2026-09-26 — Every `bambu` command refuses a word it does not take. `validate plate` used to
  ignore a plate file and pass the machine-card table, "all 23 rungs match". Found by the
  first minis-01 run (3d-models #339)
- 2026-09-26 — `slice compose` warns when the bikar HEAD is not on `origin/main`, and the prints
  gate refuses a record whose bikar pin is not on main (R16). minis-03's draft had pinned a
  branch commit a squash merge replaced (3d-models #338)

## From the session task board, before the split

Finished work up to 2026-09-25 was kept on one list, `docs/tasks/done.md`, as ten snapshots
of the session task board; its sections were moved here by loop on 2026-09-25 (the file is in
git history). Numbers are the board's task ids, and **the board was renumbered more than
once**, so an id means something only under its snapshot: Snapshot 1's #14 and Snapshot 2's
#14 are different tasks. Each snapshot's own note below says which sequence it uses. Newest
first.

**▸ Snapshot 10 — 2026-09-25 (plates, color regions, the construction migrations,
the consolidation).** **A fresh id sequence, not a continuation of Snapshot 9.** The
live board was rebuilt from the continuation plan's later phases, so this snapshot's
`#1` is the plate composer and its `#37` is the B′ coords producer, not Snapshot 9's
color-regions id. Where a title below cites a second number (e.g. "#37 part 2",
"#17 — youtube verdict scripts"), that inner number is the *old* board's id the task
was carried over from. Decisions D-072…D-080 are in the [decisions log](../../working-model/decisions-log.md).
Still open on the board at this prune: `#4` (P4.3 print record for minis-01, waits on
a physical print), `#6` (P5.2 standard-size plate, after the CAL-CST-* bets are
measured), `#7` (P5.3 frame block, only if a public GeoGebra fixture needs it), `#9`
(push bikar CI secrets, owner-gated) and `#10` (session-reflect skill, after Omar
reviews the 3d-models #218 design).

### Plates and the bambu CLI (P4.x)
- #1 — P4.1 `bambu slice compose`, the plate composer with a shared `it-<sha12>` helper — design D-072 (3d-models #264, 83703d4); implementation (3d-models #265, bd83fe6)
- #3 — P4.2 minis-01, the first coaster compose plate (3d-models #280, c450fd4)
- #11 — bambu CLI help gate: a generated flag reference held in sync by hook 45 (3d-models #273, fc8ecd8)
- #19 — `bambu ams` read verb + filament-sync: reconcile a plate's logical AMS slots to the live trays by color (3d-models #285, 7c022fa)

### Coaster color regions → per-body export → AMS filament map (old #37)
- #2 — the umbrella: a coaster's color regions become separate bodies that land on separate AMS slots, plus a Coaster Lab knob — design D-073 (3d-models #264, 83703d4); closed by #12–#18 below
- #12 — part 2: `color <region> <PaletteName>` grammar + evaluator (bikar #213, a325d73)
- #13 — §6 research: the headless BambuStudio 3MF → AMS filament-assignment contract (3d-models #267, 871762a)
- #14 — part 3: `--format parts` region body split, pinch detection and `--pinch` strategies, D-074 (bikar #214, 726d567); the `.parts.json` sidecar (bikar #215, 1649389)
- #15 — part 4: palette name → AMS logical slot map for coaster plates, D-075 (3d-models #271, 58612a3)
- #16 — part 5: Coaster Lab per-region color knob + full per-region 3D tint (bikar #216, 6746237); D-076 recorded (3d-models #272, 1a79fef)
- #17 — K7 reconcile of the design doc's §4 error phases against bikar's parse-time checks (3d-models #267, 871762a)
- #18 — part 4b-ii: multi-part coaster → AMS 3MF assembler + the headless-crash pivot (3d-models #274, d96ea8c); `slice coaster` verb end to end, bikar `--format parts` → `--load-filaments` (3d-models #275, ce86591)

**▸ Snapshot 8 — 2026-09-17 (first-party dispatch + the dogfooding gates).** A
**continuation of Snapshot 7's board, not a renumber** — `#50`–`#57` sit on the same
fresh sequence Snapshot 7 opened (`#8` = X2D bring-up), so Snapshot 8's `#50` is the
first-party dispatch port, not Snapshot 1's Lego M7 anchor solver or Snapshot 2's
woven re-cut `#50`. These closed the transport gap and the pre-dispatch honesty gates
that stood between the sliced Plate 1 and a send. Still open on the board at this
prune: **`#9`** — dogfood guide-print to a physical Plate 1 print, now blocked only by
`#9b` (the warnings sidecar, owned by the concurrent slice-preflight session) and the
owner-gated physical send; its dispatch dependency (`#50`) is delivered and proven by
`--dry-run`. `#9a` (the checked-in ground-truth diff surface) shipped with the
guide-print pre-send-gate work in this same prune.

### First-party dispatch + the pre-dispatch gates
- #50 — port `bambu print send` to first-party dispatch: FTPS :990 implicit-TLS upload + MQTT `print.project_file`, retiring the uninstallable griches MCP from the dispatch path; 18 builder unit tests, `--dry-run` review surface, pivot doc first-party-dispatch.md, the three X2D-UNCONFIRMED CAL fields (bed_type/ams_mapping/md5) exposed as flags (3d-models #243)
- #51 — `bambu slice open <plate.3mf>`: a first-class read-only verb that opens a sliced plate in Bambu Studio for visual approval and dispatches nothing, replacing the raw `open -a` (3d-models, guide-print step 2)
- #52 — the pre-dispatch warnings gate: capture Studio's own slicing warnings, classify against expected-by-design, and fail-closed on an unexpected one (or a missing `<plate>.warnings.json` sidecar) so `print send` never dispatches what Studio would warn about
- #53 — reason the X2D dual-nozzle filament-grouping mode in print-model + `bambu slice --filament-map-mode` — a no-op on a single-material plate (Studio's Filament-Saving default is already correct), a real choice only on a multi-filament plate
- #54 — fold the dogfooding findings into guide-print: warnings triage, grouping mode, open-in-Studio, the GUI one-click alternative
- #55 — slice at `--debug 2` so Studio's slicing warnings surface headlessly into the sidecar the gate reads
- #56 — correct the sub-floor-rung assumption: only `MC2Wall04` (0.4 mm) floats by design; the 0.6 / 0.8 / 1.0 mm rungs slice clean and must not expect the warning (measured 2026-09-17)
- #57 — guard against re-slicing an already-sliced `.3mf` (its embedded custom presets aren't in the bundle, so a re-slice silently loses them)
- #9a — the checked-in ground-truth diff surface: the exact Plate-1 `project_file` payload to diff against a BambuStudio GUI capture, appended to first-party-dispatch.md; the guide-print step-4 pre-send gate + the "are we ready to print?" checklist shipped alongside

**▸ Snapshot 7 — 2026-09-17 (the first-print campaign — bambu CLI, the print-model
skill, and X2D bring-up prep).** The live board was renumbered again after Snapshot
6, so these ids are a **fresh sequence**: Snapshot 7's `#8` is the X2D live-hardware
bring-up, not Snapshot 6's naqsh construction statements or Snapshot 4/5's ledger
block. The board is the plan "First-print campaign — turning the X2D into settled
calibration data" (session plan binary-tickling-kay; decisions D-053/D-054 in the
[decisions log](../../working-model/decisions-log.md), D-055 amending D-054). The A-numbers
(`A1…A11`) are the plan's own Phase-A ids. Still open on the board at this prune:
**`#9`** — slice a real plate + the first owner-gated dispatch, which stays
CAL-bet-gated and owner-physical (filament is loaded; the remaining steps are Omar's
caliper/instruments, the Plate 1 slice-to-`.3mf`, and `bambu print send --record`).
The Phase-A slice profile + MC-4 pre-flight (A4/A5, tasks `#21`/`#22`) landed via PR
#185; their whole-card slice + auto_brim finding landed separately in #210.

### Bring-up + the bambu CLI foundation
- #8 — X2D live-hardware bring-up (LAN + Developer Mode + transport proof). The touchscreen toggle is owner-physical; transport was proven read-only end-to-end by the first-party MQTT backend (`status show` → live temps/state off the device), memory bambu-x2d-bringup
- #10 — merge the bambu phases 1–3 PR: the `setup-bambu-x2d` skill + `tools/bambu` CLI (3d-models #177)
- #11 — merge the blog PR documenting the printer bring-up (omars-lab.github.io #225)
- #12 — refresh the use-case map's stale as_of base + repair 18 drifted bikar anchors (3d-models #178)
- #13 — encrypt the blog `.env` with dotenvx + a commit-time secret hook (blog repo)
- #14 — `bambu setup discover`: passive, print-safe LAN printer discovery, zero-touch (3d-models #179)
- #15 — carry the dotenvx v1→v2 fixes back to bikar (bikar)
- #16 — a stale `build/orb-breakdown` dist tripped the 38-timelapse gate (74 findings); rebuilt so the gate reads current
- #17 — pin/migrate dotenvx v1→v2 in bikar + the blog env-sync (an unpinned `npx` was resolving 2.28) (bikar, blog)
- #26 — `A9`: `bambu print list` — enumerate print history from the records (3d-models #181)
- #27 — the day-to-day bambu-CLI usage skill, the front door over the verbs (3d-models #181)
- #30 — first-party MQTT `status` backend that retires the spawned MCP for reads (D-055, amends D-054) (3d-models #188)

### The print-model skill (the sage-operator driver)
- #31 — scaffold the print-model skill dir + SKILL.md front door (3d-models #193)
- #32 — filament discovery: the `bambu filament` verb reads AMS trays + external spool, read-only (3d-models #192)
- #33 — best-orientation reasoning for a piece (3d-models #196)
- #34 — settings reasoning: infill / supports / brim / raft (3d-models #197)
- #35 — the AskUserQuestion filament-selection step (3d-models #195)
- #36 — the per-print plan artifact + slice/preview + the owner-gate handoff (3d-models #199)
- #37 — print-issue feedback + the recovery loop (3d-models #200)
- #42 — plate arrangement: pack repeated pieces on a grid, rotate-to-fit (3d-models #203)
- #43 — nozzle-diameter recommendation (0.2 / 0.4 / 0.6 / 0.8) (3d-models #204)
- #44 — the proactive-advisory sweep: fill unused bed, scale-up, catch footguns (3d-models #205)
- #45 — the best-practices reference, grounded in full + our real examples (3d-models #208)
- #46 — the self-healing loop: physical-iteration findings graduate into best-practices examples (3d-models #209)
- #49 — the task-tracked lifecycle + the questions-intro + the sage input-critique principle (3d-models #220)

### Print metadata + the prints gate
- #38 — the print-metadata schema: lifecycle status, feedback, sheet↔print + repeated-element mapping (rules R6–R9) (3d-models #198)
- #39 — the freshness rules R10–R14: a record's status must match its evidence (3d-models #201)
- #40 — the print-history query: what we printed AND how — `print list --how` + filters (3d-models #202)

### Design docs
- #41 — `docs/design/printing/print-model-design.md`: lifecycle, mermaid diagrams, decisions + the run-time rubric (3d-models #191)
- #47 — the plate-builder frontend-experience design doc (the served operator front end; now the seed of the private 3d-model-hub repo, Option D)
- #48 — reconcile the print-metadata design with Omar's PMR answers + the estimation-slice primitive (3d-models #217)

**▸ Snapshot 5 — 2026-09-10 (the D-052 base-face-honesty cascade + contract-mirror
gate prune).** A **continuation of Snapshot 4's board, not a renumber** — the four
tasks Snapshot 4 listed as still-open all closed here (`#8` cross-repo ledger block,
`#49` the T9 outline↔solid gate, and the two bench/bet-gated Prints entries `#67` and
`#71`), and the D-052 cascade added `#81`–`#85` on the same sequence. So Snapshot 4's
and Snapshot 5's shared ids (`#8`, `#49`, `#67`, `#71`) are the *same* tasks, closed
here. Still open on the board at this prune: **`#81`** — make the orb breakdown pages
teach flat→sphere construction, the full plan beyond the T9 gate (spec: the plan
sunny-booping-crescent; new-session brief: breakdown-pages-kickoff; both shipped and were
retired 2026-11-11, in git history at 266f32ce).

### Prints tab (S-series, bench/bet-gated, closed at the bench)
- #67 — Prints tab S2: print Plate 1 and fill the first run record at the bench
- #71 — Prints tab S4: add gate rule R3 (two-way propagation) after the first bet flips (was blocked by #67)

**▸ Snapshot 4 — 2026-09-02 (the prints / wrap-morph / innerHTML prune).** Same
calendar day as Snapshot 3 but a **later, separate prune of a board that was
renumbered again** after it — so the ids below are yet another **fresh
sequence**: Snapshot 4's `#4` is the M4c lattice-walk fourth orb, not Snapshot
2's OrbViewer task or Snapshot 3's `#67`; Snapshot 4's `#72`/`#73` are the mesh-
gate widening and the d3 Phase-2 status overlay, not Snapshot 3's housekeeping
PR / rosette-N plan under the same numbers. Read every id under this date. These
are the completed entries of the board that carried the Prints tab (S-series),
the flat→sphere wrap morph and round-pattern breakdowns, the studio status page
and d3 Phase 2, and the master-commit and innerHTML-taint gates. Still open on
the board at this prune: `#8` (make the cross-repo ledger check block + add
3d-models to the loop); `#49` (T9 — tie the drawn outline to the manifest's
solid, owned by another concurrent session); bench-gated `#67` (Prints S2 —
print Plate 1 and fill the first run record at the bench); and bet-gated `#71`
(Prints S4 — add gate rule R3, two-way propagation, after the first bet flips,
blocked by `#67`).

### Prints tab (S-series)
- #66 — Prints tab S3: ship prints_gate.py with R1/R2/R4 + hook 39-prints
- #68 — Prints tab S5: delete the empty Iteration log from every catalog entry
- #69 — Prints tab S6: build the rendered docs/prints.md tab
- #70 — Prints tab S7: vendor the prints.html lab page (audience: gallery visitors)

**▸ Snapshot 2 — 2026-08-30 (the renumbered board).** Fresh id namespace — see the
namespace warning in the header. Still open on the live board at this prune:
user-decision tasks #4 / #9 / #36; printer-independent tasks #8 / #10 / #26 / #49;
and prints-tab rungs #66–#71 — of which only #67 (print Plate 1 at the bench) and
#71 (R3, waits on the first settled bet) truly need a printer, the rest being
buildable now.

### Decision handbacks + prints tab S1 (S2)
- #61 — Hand back #4 (M4c orb) as a visual decision artifact
- #62 — Hand back #36 (as_of pin under squash merges) as a visual decision artifact
- #63 — Hand back #9 (this repo's D-log joins the decision hub) as a visual decision artifact
- #64 — Prints tab: record the 4 resolved decisions + preserve the design in-repo
- #65 — Prints tab S1: write the run-record format + one filled Plate-1 example
