// The printer's whole profile, written into a plate file we assemble ourselves.
//
// A plate file whose project settings name no printer opens in Studio on a 200 mm stand-in bed, and
// pieces past 200 mm show "off the plate" (brick-figures-1, 2026-12-10). Three tries at adding a few
// printer keys were refused by Studio as "invalid config". What Studio itself writes is the whole
// flattened profile, every key, `"from": "project"`. So we start from a project Studio wrote
// (tools/bambu/profiles/x2d-0.4-one-filament.project_settings.json, see the README beside it) and
// widen it to the plate's filament count by the rule measured on two files Studio wrote, one and two
// filaments of the same plate (phones-02, phones-01):
//   - PER_FILAMENT keys hold one block per filament: the one-filament block repeated n times;
//   - `filament_self_index` holds the slot number, once per extruder variant of that filament;
//   - `flush_volumes_matrix` holds an n × n purge table per nozzle, 0 on the diagonal;
//   - `different_settings_to_system` and `inherits_group` hold n + 2 entries.
// Then our own per-slot color, type and id go over the top. Opening the result in Studio showed the
// X2D's bed with no printer picked by hand (docs/design/printing/plate-placement-check-design.md §8.5).

import { readFileSync } from "node:fs";
import { join } from "node:path";

export const PROJECT_TEMPLATE = join("tools", "bambu", "profiles", "x2d-0.4-one-filament.project_settings.json");

/** Purge volume (mm³) between two different filaments, when Studio has not worked one out from the
 *  colors. The highest Studio wrote on phones-01 (black to pink); safe against bleed, at some purge
 *  time. Studio's "Purging volumes" button recomputes it from the colors. */
export const DEFAULT_FLUSH_MM3 = 900;

/** Keys that hold one block per filament, measured: they doubled from phones-02 to phones-01. */
export const PER_FILAMENT = new Set(
  (
    "activate_air_filtration additional_cooling_fan_speed additional_fan_full_speed_layer chamber_temperatures circle_compensation_speed " +
    "close_additional_fan_first_x_layers close_fan_the_first_x_layers complete_print_exhaust_fan_speed cool_plate_temp " +
    "cool_plate_temp_initial_layer cooling_perimeter_transition_distance cooling_slowdown_logic counter_coef_1 counter_coef_2 " +
    "counter_coef_3 counter_limit_max counter_limit_min diameter_limit during_print_exhaust_fan_speed eng_plate_temp " +
    "eng_plate_temp_initial_layer fan_cooling_layer_time fan_max_speed fan_min_speed filament_adaptive_volumetric_speed " +
    "filament_adhesiveness_category filament_bridge_speed filament_change_length filament_colour filament_cooling_before_tower " +
    "filament_cost filament_density filament_deretraction_speed filament_dev_ams_drying_ams_limitations " +
    "filament_dev_ams_drying_heat_distortion_temperature filament_dev_ams_drying_temperature filament_dev_ams_drying_time " +
    "filament_dev_chamber_drying_bed_temperature filament_dev_chamber_drying_time filament_dev_drying_cooling_temperature " +
    "filament_dev_drying_softening_temperature filament_diameter filament_enable_overhang_speed filament_end_gcode " +
    "filament_extruder_compatibility filament_extruder_variant filament_flow_ratio filament_flush_temp filament_flush_temp_fast " +
    "filament_flush_volumetric_speed filament_ids filament_is_support filament_long_retractions_when_cut " +
    "filament_max_volumetric_speed filament_metal_stickiness filament_minimal_purge_on_wipe_tower filament_overhang_1_4_speed " +
    "filament_overhang_2_4_speed filament_overhang_3_4_speed filament_overhang_4_4_speed filament_overhang_totally_speed " +
    "filament_pre_cooling_temperature filament_pre_cooling_temperature_nc filament_preheat_temperature_delta " +
    "filament_prime_volume filament_prime_volume_nc filament_printable filament_ramming_travel_time " +
    "filament_ramming_travel_time_nc filament_ramming_volumetric_speed filament_ramming_volumetric_speed_nc " +
    "filament_retract_before_wipe filament_retract_length_nc filament_retract_restart_extra " +
    "filament_retract_when_changing_layer filament_retraction_distances_when_cut filament_retraction_length " +
    "filament_retraction_minimum_travel filament_retraction_speed filament_scarf_gap filament_scarf_height " +
    "filament_scarf_length filament_scarf_seam_type filament_settings_id filament_shrink filament_soluble " +
    "filament_start_gcode filament_tower_interface_pre_extrusion_dist filament_tower_interface_pre_extrusion_length " +
    "filament_tower_interface_print_temp filament_tower_interface_purge_volume filament_tower_ironing_area filament_type " +
    "filament_velocity_adaptation_factor filament_vendor filament_wipe filament_wipe_distance filament_z_hop " +
    "filament_z_hop_types first_x_layer_fan_speed full_fan_speed_layer hole_coef_1 hole_coef_2 hole_coef_3 " +
    "hole_limit_max hole_limit_min hot_plate_temp hot_plate_temp_initial_layer impact_strength_z long_retractions_when_ec " +
    "no_slow_down_for_cooling_on_outwalls nozzle_temperature nozzle_temperature_initial_layer nozzle_temperature_range_high " +
    "nozzle_temperature_range_low overhang_fan_speed overhang_fan_threshold override_process_overhang_speed " +
    "reduce_fan_stop_start_freq required_nozzle_HRC retraction_distances_when_ec slow_down_for_layer_cooling " +
    "slow_down_layer_time slow_down_min_speed supertack_plate_temp supertack_plate_temp_initial_layer " +
    "temperature_vitrification textured_plate_temp textured_plate_temp_initial_layer volumetric_speed_coefficients"
  ).split(/\s+/),
);

export type ProjectConfig = Record<string, unknown>;

/** Our per-slot values, which go over the widened template. */
export interface SlotValues {
  filament_colour: string[];
  filament_type: string[];
  filament_ids?: string[];
}

function list(cfg: ProjectConfig, key: string): string[] {
  const v = cfg[key];
  if (!Array.isArray(v)) throw new Error(`the project template's ${key} is not a list`);
  return v.map(String);
}

/**
 * The template, widened to `n` filaments, with our slot values on top. PURE. Throws when the template
 * is not a one-filament Studio project for a named printer, so a wrong template is never written.
 */
export function widenProjectSettings(template: ProjectConfig, slots: SlotValues): ProjectConfig {
  const n = slots.filament_colour.length;
  if (n < 1) throw new Error("a plate needs at least one filament slot");
  if (typeof template.printer_settings_id !== "string" || !template.printer_settings_id) {
    throw new Error("the project template names no printer");
  }
  if (list(template, "filament_colour").length !== 1) throw new Error("the project template must have exactly one filament");
  const out: ProjectConfig = { ...template };
  for (const key of PER_FILAMENT) {
    if (!(key in template)) throw new Error(`the project template has no ${key}; was it written by another Studio version?`);
    const block = list(template, key);
    out[key] = Array.from({ length: n }, () => block).flat();
  }
  const variants = list(template, "filament_self_index").length;
  out.filament_self_index = Array.from({ length: n }, (_, i) => Array(variants).fill(String(i + 1))).flat();
  const nozzles = list(template, "flush_volumes_matrix").length; // n = 1: one 0 per nozzle
  out.flush_volumes_matrix = Array.from({ length: nozzles }, () =>
    Array.from({ length: n * n }, (_, k) => (Math.floor(k / n) === k % n ? "0" : String(DEFAULT_FLUSH_MM3))),
  ).flat();
  out.different_settings_to_system = [list(template, "different_settings_to_system")[0] ?? "", ...Array(n + 1).fill("")];
  out.inherits_group = Array(n + 2).fill("");
  out.filament_colour = slots.filament_colour;
  out.filament_type = slots.filament_type;
  if (slots.filament_ids) out.filament_ids = slots.filament_ids;
  return out;
}

/** One preset of the recipe's profile, as `flattenPreset` resolves it: its type, its chain of names
 *  (leaf first), and the raw keys of each chain level, leaf first. */
export interface RecipePreset {
  type: string; // "machine" | "process" | "filament"
  chain: string[];
  levels: ProjectConfig[];
}

/** Keys that name or describe a preset, never a setting to copy into a project. */
const PRESET_META = new Set(["name", "inherits", "include", "from", "setting_id", "filament_id", "instantiation", "type", "description", "version", "is_custom_defined", "compatible_printers", "compatible_printers_condition", "compatible_prints", "compatible_prints_condition", "renamed_from"]);

/**
 * The project as the recipe's profile asks. PURE. The template already holds one printer, one
 * process and one filament; a recipe preset must be that one, or built on it (its chain reaches the
 * template's name), and only the keys its own levels set above the template's are laid on. Anything
 * else throws, naming what differs, so a plate never ships with a process or filament the recipe did
 * not ask for. (brick-figures-1, 2026-12-10: its process "Naqsh supports bed only" sits on the
 * template's "0.20mm Standard @BBL X2D" and turns supports on.)
 */
export function applyRecipePresets(project: ProjectConfig, presets: RecipePreset[]): ProjectConfig {
  const out: ProjectConfig = { ...project };
  const base: Record<string, string> = {
    machine: String(project.printer_settings_id ?? ""),
    process: String(project.print_settings_id ?? ""),
    filament: String((project.filament_settings_id as string[] | undefined)?.[0] ?? ""),
  };
  for (const p of presets) {
    const want = base[p.type];
    if (want === undefined) throw new Error(`a recipe preset of unknown type "${p.type}" (${p.chain[0]})`);
    const at = p.chain.indexOf(want);
    if (at < 0) {
      throw new Error(
        `the recipe's ${p.type} "${p.chain[0]}" is not built on the template's "${want}" (${PROJECT_TEMPLATE}); add a template for it`,
      );
    }
    if (at === 0) continue;
    if (p.type !== "process") {
      throw new Error(`the recipe's ${p.type} "${p.chain[0]}" changes "${want}"; only a process may be laid on the template so far`);
    }
    // Lay the levels above the template's on, root-most first, so the leaf wins.
    for (const level of p.levels.slice(0, at).reverse()) {
      for (const [k, v] of Object.entries(level)) {
        if (PRESET_META.has(k)) continue;
        if (!(k in project)) throw new Error(`the recipe's process sets "${k}", which the template does not hold`);
        out[k] = Array.isArray(project[k]) && !Array.isArray(v) ? (project[k] as unknown[]).map(() => v) : v;
      }
    }
    out.print_settings_id = p.chain[0];
  }
  return out;
}

/** Read the committed template from the repo root. */
export function loadProjectTemplate(root: string): ProjectConfig {
  const path = join(root, PROJECT_TEMPLATE);
  try {
    return JSON.parse(readFileSync(path, "utf8")) as ProjectConfig;
  } catch (err) {
    throw new Error(`cannot read the printer profile template ${PROJECT_TEMPLATE}: ${(err as Error).message}`);
  }
}
