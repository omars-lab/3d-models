// Backend: the BambuStudio headless CLI (slicing).
//
// BambuStudio ships a CLI inside the .app bundle. We locate it, and expose a version/probe used by
// `setup doctor` and (phase 2) `slice`. Slicing options are filled in when the slice group lands;
// this module owns *finding and probing* the slicer so doctor can report it today.

import { existsSync } from "node:fs";
import { runWithTimeout } from "../log.js";
import { loadConfig } from "../config.js";

// Common install locations on macOS for both the stable and beta apps (they coexist).
const CANDIDATES = [
  "/Applications/BambuStudio.app/Contents/MacOS/BambuStudio",
  "/Applications/Bambu Studio.app/Contents/MacOS/BambuStudio",
  "/Applications/BambuStudio-beta.app/Contents/MacOS/BambuStudio",
];

// Each refusal already said since the config last read cleanly: a different one is said too, the
// same one only once. A clean read forgets them, so a refusal that comes back after a fix is said
// again.
const configRefusalsSaid = new Set<string>();

/** Resolve the BambuStudio binary: SLICER_PATH from config, else the first existing candidate. */
export function locateStudio(): string | null {
  // Slicing needs no printer: a config that cannot be read (a refused .env line, a key that does
  // not open it) is said on stderr, and the slicer is looked for where it is usually installed.
  // Each distinct refusal is said once per run: a command that looks for the slicer several times
  // would otherwise repeat the same one each time.
  let slicerPath: string | undefined;
  try {
    slicerPath = loadConfig().slicerPath;
    configRefusalsSaid.clear();
  } catch (e) {
    const why = (e as Error).message;
    if (!configRefusalsSaid.has(why)) {
      configRefusalsSaid.add(why);
      process.stderr.write(`ev=config_unreadable msg="${why.replace(/"/g, "'")}; looking for BambuStudio in /Applications"\n`);
    }
  }
  if (slicerPath && existsSync(slicerPath)) return slicerPath;
  return CANDIDATES.find((p) => existsSync(p)) ?? null;
}

export interface StudioProbe {
  found: boolean;
  path?: string;
  version?: string;
}

export async function probeStudio(): Promise<StudioProbe> {
  const path = locateStudio();
  if (!path) return { found: false };
  const res = await runWithTimeout(path, ["--version"], { timeoutMs: 15_000, label: "studio_version" });
  const version = (res.stdout + res.stderr).trim().split("\n")[0] || undefined;
  return { found: true, path, version };
}
