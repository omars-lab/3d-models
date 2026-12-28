---
run: 2026-12-23-garland-sara-1
plate: "garland-sara-1 — HAPPY BIRTHDAY SARA garland, plate 1 of 2: HAPPY and SARA"
plate_3mf: "garland-sara-1.plate.3mf"
status: printed
outcome: no-reading
profile:
  machine: "Bambu Lab X2D"
  material: "PLA Silk+, pink #F7ADA6"
  spool: ~
  nozzle_mm: 0.4
  nozzle_type: "HS01 (standard flow, hardened steel)"
  nozzle_side: left
  layer_mm: 0.2
  slicer_profile: "Naqsh foil balloon flat 0.20mm @BBL X2D + Bambu PLA Silk+ @BBL X2D 0.4 nozzle"
  ambient_c: ~
  instrument: "none; looked at by hand, answered in chat"
pins:
  bikar_ref: c13c835296cf630c1c31a772eb5ffbdba78bb46a
  self_ref: ~
objects:
  - entry: "c1"
    source: "3d-models:.bambu/imports/foil-balloon-cord-h.stl"
    source_sha256: "7d88085b31e1adf636e375c2bb45a85897cc6e78d8e1f85b51f2b8b9924bc8f1"
    params: {"scale":0.8}
    count: 1
    iteration: "it-3586752ebda5"
    verdict: keep
    notes:
      - "HAPPY H at 80%, a bought foil-balloon letter (not ours)"
      - "Row 1, Omar, in his words: \"HAPPY and SARA are good\""
  - entry: "c2"
    source: "3d-models:.bambu/imports/foil-balloon-cord-a.stl"
    source_sha256: "be68fb187d087f4dff650cfc282802bdef6ff393c56b6f91aef1310274e7a031"
    params: {"scale":0.8}
    count: 1
    iteration: "it-4f4f28633036"
    verdict: keep
    notes:
      - "HAPPY A at 80%, a bought foil-balloon letter (not ours)"
      - "Row 1, Omar, in his words: \"HAPPY and SARA are good\""
  - entry: "c3"
    source: "3d-models:.bambu/imports/foil-balloon-cord-p.stl"
    source_sha256: "b85c7f7cde34e721d31283e2c1080505285ecf62983b0f443bd5d142cc0a05eb"
    params: {"scale":0.8}
    count: 2
    iteration: "it-3e666423a393"
    verdict: keep
    notes:
      - "HAPPY P at 80%, 2 alike, a bought foil-balloon letter (not ours)"
      - "Row 1, Omar, in his words: \"HAPPY and SARA are good\""
  - entry: "c4"
    source: "3d-models:.bambu/imports/foil-balloon-cord-y.stl"
    source_sha256: "be2f0535d067c39686b2e51602f97dc2ef5ceb424cbb1cefa75cf6fda32f3899"
    params: {"scale":0.8}
    count: 1
    iteration: "it-25fbe7694662"
    verdict: keep
    notes:
      - "HAPPY Y at 80%, a bought foil-balloon letter (not ours)"
      - "Row 1, Omar, in his words: \"HAPPY and SARA are good\""
  - entry: "c5"
    source: "3d-models:.bambu/imports/foil-balloon-cord-s.stl"
    source_sha256: "840bd47a3211b01752d8bf4a5523c9d1605eade4bc5509368c6b29dec1501173"
    params: {"scale":0.8}
    count: 1
    iteration: "it-892d9e9b33e6"
    verdict: keep
    notes:
      - "SARA S at 80%, a bought foil-balloon letter (not ours)"
      - "Row 1, Omar, in his words: \"HAPPY and SARA are good\""
  - entry: "c6"
    source: "3d-models:.bambu/imports/foil-balloon-cord-a.stl"
    source_sha256: "be68fb187d087f4dff650cfc282802bdef6ff393c56b6f91aef1310274e7a031"
    params: {"scale":0.8}
    count: 2
    iteration: "it-4f4f28633036"
    verdict: keep
    notes:
      - "SARA A at 80%, 2 alike, a bought foil-balloon letter (not ours)"
      - "Row 1, Omar, in his words: \"HAPPY and SARA are good\""
  - entry: "c7"
    source: "3d-models:.bambu/imports/foil-balloon-cord-r.stl"
    source_sha256: "c3099f14ad688483d1b22827347100815321752929e49c239b3f7621cab401c5"
    params: {"scale":0.8}
    count: 1
    iteration: "it-48e5119fd694"
    verdict: keep
    notes:
      - "SARA R at 80%, a bought foil-balloon letter (not ours)"
      - "Row 1, Omar, in his words: \"HAPPY and SARA are good\""
photos: []
readings: []
feedback:
  lesson: "The bought flat foil-balloon letters at 80% print clean face up with no supports in Bambu PLA Silk+ at 230 C, with the maker's own fine layers up the rounded top. 0.4 mm nozzle, 0.20 mm base layers, Textured PEI plate"
  decisions: []
  symptom: "Omar: HAPPY and SARA are good"
  cause: "The maker's layer ranges carried through compose, and each letter lies flat on its whole back"
  next: "Reuse the garland recipe and preset for other names (garland-lana-yara did)"
---

Omar answered in chat on 2026-12-27: "HAPPY and SARA are good".

The bed had 9 letters: HAPPY (H, A, two P's, Y) and SARA (S, two A's, R), each about 75 mm
tall. They are bought meshes (3D Printed Mom's Foil Balloon Letters, With Cord Hole), kept out of
git and pinned by sha256. They carry no carved ids: each letter is its own name.

| Question | Answer | In Omar's words |
|---|---|---|
| 1. Is each front smooth, and does the cord go through? | in my words | "HAPPY and SARA are good" |

His answer does not name the cord for this plate on its own, so the record makes no claim about
it. (On 2026-12-26 he said "good on cord and beads" about the garland plates, recorded on
garland-lana-yara.)

Each object's iteration id is the one the printed slice recorded (its bed map, from the Silk+
slice of 2026-12-23). The compose draft for this plate predates that slice and carries the plain
Silk ids, so they are not used.

**The print.** Sent at 16:03 UTC on 2026-12-23 in pink Silk+ (#F7ADA6) from AMS 0 slot 2, 184.15 g
by the slice. Finished at 04:07 UTC on 2026-12-24, all 368 layers, with no pause or error (the
[print log](../../design/plates/print-logs/garland-sara-1.md)). Nothing was measured with a tool,
so there are no readings and no bet moves.
