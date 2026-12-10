import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { repoRoot } from "./paths.js";
import { DEFAULT_FLUSH_MM3, loadProjectTemplate, widenProjectSettings, type ProjectConfig } from "./project-settings.js";

const root = repoRoot() ?? process.cwd();
const template = loadProjectTemplate(root);
const studioTwo = JSON.parse(readFileSync(join(root, "tools/bambu/profiles/x2d-0.4-two-filament.studio-written.json"), "utf8")) as ProjectConfig;

describe("widenProjectSettings", () => {
  // The purge table Studio works out from the two colors; the prime tower's spot it picks per layout.
  it("gives what Studio wrote for two filaments, except the color-made purge table and the tower's spot", () => {
    const ours = widenProjectSettings(template, {
      filament_colour: studioTwo.filament_colour as string[],
      filament_type: studioTwo.filament_type as string[],
    });
    const differ = Object.keys({ ...ours, ...studioTwo }).filter((k) => JSON.stringify(ours[k]) !== JSON.stringify(studioTwo[k]));
    expect(differ.sort()).toEqual(["flush_volumes_matrix", "wipe_tower_x", "wipe_tower_y"]);
  });

  it("names the printer, so Studio opens the plate on the X2D's bed", () => {
    const ours = widenProjectSettings(template, { filament_colour: ["#FFFFFF"], filament_type: ["PLA"] });
    expect(ours.printer_settings_id).toBe("Bambu Lab X2D 0.4 nozzle");
    expect(ours.from).toBe("project");
  });

  it("widens to four slots: one block per filament, a 4 × 4 purge table per nozzle", () => {
    const ours = widenProjectSettings(template, { filament_colour: ["#1", "#2", "#3", "#4"], filament_type: ["PLA", "PLA", "PLA", "PLA"] });
    expect(ours.filament_settings_id).toHaveLength(4);
    expect((ours.nozzle_temperature as string[]).length).toBe(4 * (template.nozzle_temperature as string[]).length);
    expect(ours.flush_volumes_matrix).toHaveLength(2 * 16);
    expect((ours.flush_volumes_matrix as string[]).slice(0, 4)).toEqual(["0", String(DEFAULT_FLUSH_MM3), String(DEFAULT_FLUSH_MM3), String(DEFAULT_FLUSH_MM3)]);
    expect(ours.inherits_group).toHaveLength(6);
  });

  it("refuses a template that is not a one-filament project for a named printer", () => {
    expect(() => widenProjectSettings({ ...template, printer_settings_id: "" }, { filament_colour: ["#1"], filament_type: ["PLA"] })).toThrow(/names no printer/);
    expect(() => widenProjectSettings(studioTwo, { filament_colour: ["#1"], filament_type: ["PLA"] })).toThrow(/exactly one filament/);
  });
});
