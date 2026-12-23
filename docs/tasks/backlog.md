# Backlog — lower priority and on hold

Work that no loop is running now. Each loop's own open list is in its folder here (for example
[`catalog-expansion/backlog.md`](catalog-expansion/backlog.md)). An item here says what brings
it back; a loop that takes one on moves it into its own backlog.

## On hold

**Selling rights: the GeoGebra email and the lawyer's questions.** On hold, Omar 2026-11-30:
"hold on emailing them too / add this to backlog ... we are assuming we will have legal gorunds to
defend our use case. to minitage risk i will work with a lawer, oursessions should not worry about
this". Each open legal question is an assumption in the [RAID log](../raid.md) (A2 to A9), with
risk R1 holding the fallback. Sessions don't email GeoGebra or creators, don't research rights,
and don't wait on any of it. What brings it back: Omar or his lawyer asking.

Where it stood: emailing GeoGebra at office@geogebra.org, to ask whether drawing in GeoGebra and
then selling coasters rebuilt in our own tool needs their commercial licence, is written out in
[selling rights](../design/storefront/selling-rights.md#first-actions-cheapest-first). Nothing
waits on it any more: bikar's rights record and its check, which refused gBV until GeoGebra
answered and someone signed it off, were taken out on 2026-11-30
([D-132](../working-model/decisions-log.md#d-132--legal-questions-are-assumptions-in-the-raid-log-not-holds-in-code)).
Moved from the print-infrastructure backlog's "Waiting on Omar" list on 2026-11-30.

**A spinner coaster: pause the print, drop in a bearing, resume.** On hold, Omar 2026-11-28: "i
want to hold on all spinner related peices". Nothing on it is built, printed, bought or asked
until he takes it off hold. What brings it back: Omar asking for it.

Where it stood: Omar asked for it on 2026-11-08 (relayed by the manager session): "creating a
spinner version of our coaster that we've been making in full where the print maybe stops halfway
and then we put in a spinning bearing, and then we resume the print ... design it ... and create
design.md with potentially the technique to stop the print midway and then resume it after it's
been inserted." It was run as research that decides something: two independent passes,
[A](../research/spinner-coaster-research-a.md) with its
[design draft](../design/pieces/spinner-coaster-design-a.md) (#952) and
[B](../research/spinner-coaster-research-b.md) with its
[design draft](../design/pieces/spinner-coaster-design-b.md) (#951), and a checker's
[design to act on](../design/pieces/spinner-coaster-design.md) (#957). Both passes picked a 6704
bearing (20 × 27 × 4 mm) under a single pause, and both found no source on what the X2D does
while paused. Five choices wait on the
[spinner choices page](../working-model/feedback-requests/2026-11-08-spinner-coaster-choices.md)
(#960): what spins, how thick, which bearing, how the pause gets into the file, and pause or
split halves. None was answered before the hold. After a yes, the first test piece (a small
pocket coupon with no steel in it) goes to the plates-and-feedback session. Nothing in it may
risk the printer.

## Balloon letter tool: review leftovers

Three findings from the review of the balloon letter design (#1096), accepted as leftovers on
2026-12-21. Each rides with the change that makes `tools/balloon_letter_poc.py` the one letter tool
([design section 7](../design/balloon-letters.md#7-where-the-code-lives)). None gets a pull request
of its own.

- **The plateau is logged, not scored.** `check_bands` prints the median depth more than 10 mm in from
  the outline but never fails a letter on it. On a thin letter (Fredoka L, weight 400, grow 0) no
  point is that far in, so it prints NaN and the run still passes. Done when the plateau is scored
  against its 14.0–15.5 mm band, and a letter with no point that far in is reported as "no plateau",
  not NaN. A test covers both cases.
- **The closed-mesh check misses zero-area triangles.** `check_closed` counts edges by vertex number,
  and `write_stl` keeps zero-area triangles. So Fredoka Bold Y at grow 2 passes the check while
  Bambu Studio's `--info` reports "not manifold", with 4 edges. Done when the check drops zero-area
  triangles, or runs admesh as the slicer would, and that Y fails before the fix and passes after.
- **Arc length wraps at each outline loop.** `outline_fields` returns arc length that restarts at
  each loop and runs on across loops. So the wrinkles and the seam crimp jump at each contour's
  start point. Done when each loop has its own seamless arc length and a letter with two loops
  (O or A) shows no step in a render at either start point.

## Print settings: design gaps to settle at build time

The second review of the print-settings design (#1099) found six gaps, accepted on 2026-12-21. Each
one rides with the first build step of [the design](../design/print-settings.md) that touches it.

- **A shared preset edit can unfreeze a production plate.** A suggestion accepted on one plate can
  edit a house preset. A production plate that names that preset then gets a new recipe hash and
  loses its standing approval (D-095). Step 8 guards only the production plate's own suggestions.
  Done when the design says what happens to a production plate when a preset it names changes.
- **`send:` and `blocker:` reasons have no row in the view.** A view row needs a state, ours and
  stock, and the tabs are Process, Filament, Per piece and Machine. Done when the view schema has a
  place for these reasons, or the design says they are not shown and the reasons check skips them.
- **Superseding loses the decision.** Superseding a decided suggestion overwrites `status`, so
  "accepted" or "rejected" is lost. Done when the decision is stored apart from the status.
- **The silk seed rule contradicts the print.** The rule `silk.nozzle-235` still suggests 235 °C on
  silk plates, but balloon-temp-1 and -2 settled on 230 °C. Done when the rule is dropped, demoted,
  or replaced by a rule the prints proved.
- **The sent row's iteration is stored twice and paired by order.** Adding `iteration` to the sent
  row stores it a second time, and prints are still matched to rows by order. Done when a print is
  joined to its row by a key.
- **The schema lets two kinds of stray field through.** It accepts `superseded_by` on open,
  accepted and rejected rows. It also lets a preset file carry `since_iteration` and plate-only
  addresses. Done when the schema refuses both, or the checker does.
- **A "go back to stock" suggestion cannot be written.** The schema requires `to`, so a suggestion
  to drop a line and take stock has no form (from research A's second review; the merged design
  has the same gap). Done when the schema has a way to say "remove this line", such as
  `to_stock: true` in place of `to`, with a pass and a fail example.
- **A Studio update can turn a passing plate red.** The reasons and dead-line checks compare with
  stock from the installed Studio, so an upgrade can change their result with no edit here (from
  research B; the design's `stock_moved` mark covers the view, not the gate). Done when the gate
  names the Studio version it read, and a result that changed only because stock moved is reported
  as "stock moved", not as a plate failure.

## Loop prompts: merge steps and sign-off paths

- **Three loop prompts merge with no exception for sign-off paths.** `consolidation.md`,
  `coaster-pipeline.md` and `print-infrastructure.md` in `.claude/loop-prompts/` tell a session to
  merge without waiting, and say nothing about a change that touches security or a sign-off path
  (from the third review of #1117, 2026-12-22). Done when each prompt's merge step points at the
  "Merging: bias to action" rule in CLAUDE.md, and no prompt tells a session to merge a sign-off
  path.
- **The merge rule's last clause reads narrower than meant.** "'merge such a change yourself' is
  only for one no review will look at" can be read as forbidding a self-merge after a clean
  automated review when nothing auto-merges (accepted at #1117's merge, 2026-12-22). Done when the
  clause says a low-risk change with a clean automated review and no auto-merge is merged by the
  session that opened it; ride with the next change to that CLAUDE.md bullet.
