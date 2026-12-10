# Printer profiles written by Bambu Studio

Generated files: copied from plate files that Bambu Studio itself wrote. Never edit them by hand.

| File | What it is | Used by |
|---|---|---|
| `x2d-0.4-one-filament.project_settings.json` | the whole project settings of a one-filament X2D 0.4 nozzle plate (Studio 02.08.02.61, `0.20mm Standard @BBL X2D`, PLA Basic, Textured PEI) | `slice coaster` writes it into every plate it assembles, widened to the plate's filament count (`tools/bambu/src/project-settings.ts`) |
| `x2d-0.4-two-filament.studio-written.json` | the same plate with two filaments, as Studio wrote it | the test that the widening rule gives what Studio writes (`project-settings.test.ts`) |

Why: a plate file that names no printer opens in Studio on a 200 mm stand-in bed
(docs/design/printing/plate-placement-check-design.md).

To refresh after a Studio upgrade: build any one-filament plate with `bambu slice compose`, then
copy its `Metadata/project_settings.config` over the one-filament file, and a two-filament plate's
over the other (`unzip -p <plate.3mf> Metadata/project_settings.config > <file>`). Run the tests: a key
Studio renamed fails them by name.
