---
name: ux-calls-on-an-options-page
description: "A look, layout or UX call is built as real options and shown on a decision page with pictures for Omar to pick, never asked as an AskUserQuestion in chat"
metadata:
  node_type: memory
  type: feedback
  originSessionId: fe5f7eab-501b-48b0-ac7f-872e4bdaa414
  modified: 2026-11-29T15:35:14.225Z
---

A call about how something looks or behaves on screen (colors, contrast, layout, how a phone
view acts) is never asked in chat. Build each option for real (behind a switch if needed),
screenshot each in the real app at 1280 and 390 px, and put them side by side on a
`docs/working-model/feedback-requests/` page with tick boxes, via the `request-feedback` skill.

**Why:** Omar, 2026-11-29, after I asked the three Studio side bar look calls (bikar #380) as
AskUserQuestion rounds: "why are we asking UX oriented quesitons here ... isntead of building
the UX options in a dedicated options page and I select?" A sentence like "warm paper" or
"4.3:1" can't show the difference; a picture does. Same rule as [[decisions-as-vault-page]] and
[[render-mockups-not-ascii]], which I already had and skipped.

**How to apply:** AskUserQuestion stays for non-visual calls (scope, hold or not, which
approach). The moment an option's difference is something you'd see, build and render it first.
