---
run: 2026-12-24-garland-lana-yara
plate: "garland-lana-yara — LANA and YARA as a foil-balloon garland, one plate"
plate_3mf: "garland-lana-yara.plate.3mf"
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
  instrument: "none; strung and looked at by hand, answered in chat"
pins:
  bikar_ref: c13c835296cf630c1c31a772eb5ffbdba78bb46a
  self_ref: ~
objects:
  - entry: "c1"
    source: "3d-models:.bambu/imports/foil-balloon-cord-l.stl"
    source_sha256: "3470fa42f16dec290495ff43fd0a4c2a6f9f1e285039e4c11c64ae52d4fd88bd"
    params: {"scale":0.8}
    count: 1
    iteration: "it-99ef0383e318"
    verdict: keep
    notes:
      - "LANA L at 80%, a bought foil-balloon letter (not ours), its first print"
      - "Row 1, Omar: All good (\"L and N are good, prints are good\"; then \"good on cord and beads\")"
  - entry: "c2"
    source: "3d-models:.bambu/imports/foil-balloon-cord-a.stl"
    source_sha256: "be68fb187d087f4dff650cfc282802bdef6ff393c56b6f91aef1310274e7a031"
    params: {"scale":0.8}
    count: 4
    iteration: "it-99ef0383e318"
    verdict: keep
    notes:
      - "The four A's at 80%, two in each name"
      - "Row 1, Omar: All good"
  - entry: "c3"
    source: "3d-models:.bambu/imports/foil-balloon-cord-n.stl"
    source_sha256: "b97d234ec22877fad49e9338a767003bce36d5da5c9afe68081e94f8539ce911"
    params: {"scale":0.8}
    count: 1
    iteration: "it-99ef0383e318"
    verdict: keep
    notes:
      - "LANA N at 80%, its first print"
      - "Row 1, Omar: All good (\"L and N are good\")"
  - entry: "c4"
    source: "3d-models:.bambu/imports/foil-balloon-cord-y.stl"
    source_sha256: "be2f0535d067c39686b2e51602f97dc2ef5ceb424cbb1cefa75cf6fda32f3899"
    params: {"scale":0.8}
    count: 1
    iteration: "it-99ef0383e318"
    verdict: keep
    notes:
      - "YARA Y at 80%"
      - "Row 1, Omar: All good"
  - entry: "c5"
    source: "3d-models:.bambu/imports/foil-balloon-cord-r.stl"
    source_sha256: "c3099f14ad688483d1b22827347100815321752929e49c239b3f7621cab401c5"
    params: {"scale":0.8}
    count: 1
    iteration: "it-99ef0383e318"
    verdict: keep
    notes:
      - "YARA R at 80%"
      - "Row 1, Omar: All good"
  - entry: "c6"
    source: "3d-models:.bambu/imports/foil-balloon-spacer-bead.stl"
    source_sha256: "5a39739324449da5b003ce1057bc39d86ee2629cb8ab043914f663c6fde94262"
    params: {"scale":0.8}
    count: 10
    iteration: "it-99ef0383e318"
    verdict: keep
    notes:
      - "Spacer beads at 80%, 10 alike"
      - "Row 1, Omar: All good (\"good on cord and beads\")"
photos: []
readings: []
feedback:
  lesson: "The bought flat foil-balloon letters at 80% (about 75 mm tall) print clean face up with no supports in Bambu PLA Silk+ at 230 C, with the maker's own fine layers up the rounded top, and a cord threads through their 4 mm tunnels and the spacer beads. Held for L and N on their first print too. 0.4 mm nozzle, 0.20 mm base layers, Textured PEI plate"
  decisions: []
  symptom: "Omar: L and N are good, prints are good; good on cord and beads"
  cause: "The maker's layer ranges carried through compose (0.16, 0.12, 0.08 mm up the dome), and each letter lies flat on its whole back"
  next: "Reuse the garland recipe and preset for any name: take the letters out of the maker's project, keep her layer ranges, 80%"
---

Omar took the plate off and answered its one question in chat on 2026-12-26: first "L and N are
good, prints are good", then, asked about the cord, "good on cord and beads".

The bed had 18 pieces: L, four A's, N, Y and R, each about 75 mm tall, and 10 spacer beads. They
are bought meshes (3D Printed Mom's Foil Balloon Letters, With Cord Hole), kept out of git and
pinned by sha256. They carry no carved ids: each letter is its own name and the beads are alike.

| Question | Answer | In Omar's words |
|---|---|---|
| 1. Is each front smooth, and does the cord go through? | All good | "L and N are good, prints are good"; "good on cord and beads" |

L and N had never printed before this plate. Omar was told that before he said yes, and both
came out good.

**The print.** Sent at 18:31 UTC on 2026-12-24 in pink Silk+ (#F7ADA6) from AMS 0 slot 2, 172.4 g
by the slice. Finished at 05:55 UTC on 2026-12-25, all 365 layers, with no pause or error (the
[print log](../../design/plates/print-logs/garland-lana-yara.md)). Nothing was measured with a
tool, so there are no readings and no bet moves.
