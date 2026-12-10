// `bambu setup` — get the machine wired to Claude Code and prove it before any print.
//   discover: passively find printers broadcasting on the LAN (zero-touch, print-safe)
//   doctor  : preflight every dependency and connection, name what's missing
//   mcp     : write/verify the .mcp.json griches entry
//   studio  : detect installed Bambu Studio (stable/beta) and guide install
//
// doctor is the read-only heart of Phase 1: it runs with no printer and reports honestly.
// discover is a step earlier: it needs no config at all — it just listens for the
// printer's own SSDP broadcast, so it can hand `doctor`/`mcp` the host and serial.

import { Command } from "commander";
import { connect as netConnect } from "node:net";
import { existsSync } from "node:fs";
import { bambuRepoRoot, checkEnvFile, loadConfig, mask, mcpJsonPath, readMcpJson, type PrinterConfig } from "../config.js";
import { join, resolve } from "node:path";
import { probeStudio } from "../backends/studio-cli.js";
import { appInstalled } from "../backends/applescript.js";
import { McpBackend } from "../backends/mcp.js";
import { pinPath, savePin } from "../backends/tls-pin.js";
import { discoverPrinters, isCloudBound, DISCOVERY_PORT, type DiscoveredPrinter } from "../backends/discover.js";
import { runWithTimeout } from "../log.js";

type Status = "PASS" | "WARN" | "FAIL";
interface Check {
  name: string;
  status: Status;
  detail: string;
}

const MQTT_TLS_PORT = 8883;

/** TCP-connect to host:port within a timeout — proof the printer is on the LAN and listening. */
function probeTcp(host: string, port: number, timeoutMs = 4000): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = netConnect({ host, port });
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
  });
}

async function hasFfmpeg(): Promise<boolean> {
  const res = await runWithTimeout("ffmpeg", ["-version"], { timeoutMs: 5000, label: "ffmpeg_probe" });
  return res.code === 0;
}

/** The .mcp.json check, on the same file loadConfig reads (this repo's own, never one above the
 *  caller's folder). A file that is there but is not JSON fails, naming it. */
function mcpJsonCheck(root?: string): Check {
  const name = ".mcp.json";
  let json;
  try {
    json = readMcpJson(root);
  } catch (e) {
    return { name, status: "FAIL", detail: (e as Error).message };
  }
  const path = mcpJsonPath(root);
  if (json?.mcpServers && Object.keys(json.mcpServers).length > 0) return { name, status: "PASS", detail: path };
  return {
    name,
    status: "WARN",
    detail: json ? `${path} wires no MCP server — run \`bambu setup mcp\`` : `no ${path} — run \`bambu setup mcp\` or copy .mcp.json.example`,
  };
}

/** loadConfig for a command that needs the config: a refusal (a .env line, a key that does not open
 *  it, a malformed .mcp.json) is printed as one line, with no stack trace, and the command exits 1. */
function loadConfigOrReport(): PrinterConfig | undefined {
  try {
    return loadConfig();
  } catch (e) {
    console.error(`could not read the printer config: ${(e as Error).message}`);
    process.exitCode = 1;
    return undefined;
  }
}

/** `bambu setup check-env [file]`: the read-first step before any `dotenvx set` on a .env.
 *  `root` is for tests: the repo whose .env is read when no file is named. */
export function runCheckEnv(file: string | undefined, root?: string): number {
  // The repo root is looked up only when no file is named, and its failure (bambu's source moved)
  // is said as one line and exit 1, never a stack trace: a named file needs no root.
  let target: string;
  try {
    target = resolve(file ?? join(root ?? bambuRepoRoot(), ".env"));
  } catch (e) {
    console.error(`could not find this repo's .env: ${(e as Error).message} Or name the file: bambu setup check-env <file>.`);
    return 1;
  }
  // A file the user named must be there: a typo is not a pass. The one exception is this repo's
  // own .env named by path (the setup skill runs `check-env .env` from the repo root): missing,
  // that is a new machine, given the reason below. Any other path, a .env in a mistyped folder
  // included, is "not found", so dotenvx set is never pointed at a stray .env.
  let repoEnv: string | undefined;
  try {
    repoEnv = resolve(join(root ?? bambuRepoRoot(), ".env"));
  } catch {
    repoEnv = undefined;   // no repo root found: no named path is this repo's .env
  }
  if (file !== undefined && !existsSync(target) && target !== repoEnv) {
    console.error(`${target}: not found. Fix: check the path; with no path, check-env reads this repo's .env.`);
    return 1;
  }
  // No .env here yet: nothing was checked, so this is not a pass (a script running check-env
  // before `dotenvx set` must not read a check that never ran as OK). The reason says what to do.
  if (!existsSync(target)) {
    console.error(`${target}: no .env here yet, so nothing was checked. On a new machine the first \`dotenvx set\` creates it; otherwise name the file: bambu setup check-env <file>.`);
    return 1;
  }
  try {
    const n = checkEnvFile(target);
    console.log(`${target}: ${n} value(s) decrypted safely; none holds $(. Safe to run dotenvx set on it.`);
    return 0;
  } catch (e) {
    console.error(`${target}: ${(e as Error).message}`);
    return 1;
  }
}

/** Every preflight check. `root` is for tests: the repo whose .mcp.json is checked (default:
 *  bambu's own). */
export async function runDoctor(opts: { probeMcp?: boolean; root?: string }): Promise<Check[]> {
  const checks: Check[] = [];
  // A config that cannot be read (a .env line refused, a key that does not open it) is the first
  // failed check, with its cause, not a crash that hides every other check.
  let cfg: PrinterConfig = { source: "none" };
  let cfgError: string | undefined;
  try {
    cfg = loadConfig();
  } catch (e) {
    cfgError = (e as Error).message;
  }
  if (cfgError) checks.push({ name: "printer config read", status: "FAIL", detail: cfgError });

  // 1. Config. When it could not be read, its values are not judged: "missing host" would send
  // the reader to fix values that may be fine, behind the refusal above.
  const missing = (["host", "serial", "token"] as const).filter((k) => !cfg[k]);
  if (cfgError) {
    const skipped = "skipped: the printer config could not be read (the failed check above says why)";
    checks.push({ name: "printer config", status: "WARN", detail: skipped });
    checks.push({ name: "model", status: "WARN", detail: skipped });
  } else checks.push({
    name: "printer config",
    status: missing.length === 0 ? "PASS" : "FAIL",
    detail:
      missing.length === 0
        ? `source=${cfg.source} host=${cfg.host} serial=${cfg.serial} token=${mask(cfg.token)} model=${cfg.model ?? "(unset)"}`
        : `missing ${missing.join(", ")} — set env, .mcp.json (see .mcp.json.example), or the repo .env with its .env.keys`,
  });

  // 2. Model = x2d
  if (!cfgError) checks.push({
    name: "model",
    status: cfg.model ? (cfg.model.toLowerCase() === "x2d" ? "PASS" : "WARN") : "WARN",
    detail: cfg.model
      ? cfg.model.toLowerCase() === "x2d"
        ? "x2d"
        : `set to '${cfg.model}', expected 'x2d' — verify the MCP recognizes this model`
      : "BAMBU_MODEL unset — set to x2d",
  });

  // 3. .mcp.json wiring
  checks.push(mcpJsonCheck(opts.root));

  // 4. Bambu Studio (slicing)
  const studio = await probeStudio();
  checks.push({
    name: "Bambu Studio",
    status: studio.found ? "PASS" : "WARN",
    detail: studio.found
      ? `${studio.path}${studio.version ? ` (${studio.version})` : ""}`
      : "not found — install stable, fall back to 2.8.x beta if X2D profiles missing",
  });

  // 5. ffmpeg (camera snapshots)
  const ff = await hasFfmpeg();
  checks.push({
    name: "ffmpeg",
    status: ff ? "PASS" : "WARN",
    detail: ff ? "present" : "absent — needed only for `bambu status camera` snapshots",
  });

  // 5b. The printer's pinned certificate (`bambu setup printer-pin`): every connection needs it
  if (cfg.serial) {
    const pinned = existsSync(pinPath(cfg.serial));
    checks.push({
      name: "printer pin",
      status: pinned ? "PASS" : "FAIL",
      detail: pinned ? pinPath(cfg.serial) : "absent — run `bambu setup printer-pin` once; status, storage, send and the camera all need it",
    });
  }

  // 6. Bambu Connect (GUI fallback)
  const bc = appInstalled("Bambu Connect.app") || appInstalled("BambuConnect.app");
  checks.push({
    name: "Bambu Connect",
    status: bc ? "PASS" : "WARN",
    detail: bc ? "installed" : "absent — optional GUI/AppleScript fallback path",
  });

  // 7. LAN reachability (MQTT TLS port) — only if we have a host
  if (cfg.host) {
    const reachable = await probeTcp(cfg.host, MQTT_TLS_PORT);
    checks.push({
      name: `LAN reach ${cfg.host}:${MQTT_TLS_PORT}`,
      status: reachable ? "PASS" : "FAIL",
      detail: reachable
        ? "MQTT TLS port open — LAN Mode + Developer Mode look enabled"
        : "no connection — check the printer is on, on the LAN, and Developer Mode is ON",
    });
  }

  // 8. MCP handshake (optional; needs config + network)
  if (opts.probeMcp) {
    const mcp = new McpBackend(cfg);
    if (!mcp.configured()) {
      checks.push({ name: "MCP handshake", status: "WARN", detail: "skipped — config incomplete" });
    } else {
      try {
        await mcp.connect();
        const tools = await mcp.listTools();
        checks.push({
          name: "MCP handshake",
          status: tools.length > 0 ? "PASS" : "WARN",
          detail: `griches server up, ${tools.length} tools`,
        });
        await mcp.close();
      } catch (err) {
        checks.push({
          name: "MCP handshake",
          status: "FAIL",
          detail: `could not reach griches MCP: ${(err as Error).message}`,
        });
      }
    }
  }

  return checks;
}

function printChecks(checks: Check[]): number {
  const icon: Record<Status, string> = { PASS: "✓", WARN: "!", FAIL: "✗" };
  const width = Math.max(...checks.map((c) => c.name.length));
  for (const c of checks) {
    console.log(`  ${icon[c.status]} ${c.name.padEnd(width)}  ${c.detail}`);
  }
  const fails = checks.filter((c) => c.status === "FAIL").length;
  const warns = checks.filter((c) => c.status === "WARN").length;
  console.log("");
  console.log(`  ${fails === 0 ? "ready" : "not ready"}: ${fails} fail, ${warns} warn, ${checks.length} checks`);
  return fails;
}

/** Render discovered printers as a block per device; cross-reference against configured host. */
export function printDiscovered(printers: DiscoveredPrinter[], timeoutMs: number): number {
  if (printers.length === 0) {
    console.log(`  no printers heard in ${Math.round(timeoutMs / 1000)}s.`);
    console.log("  A Bambu printer broadcasts every ~30s, so try a longer --timeout, and check");
    console.log("  this machine is on the same LAN/subnet as the printer (not a guest VLAN).");
    return 1;
  }
  let cfg: PrinterConfig = { source: "none" };
  try {
    cfg = loadConfig();
  } catch (e) {
    console.log(`  could not read the printer config, so nothing below is matched against it: ${(e as Error).message}`);
  }
  for (const p of printers) {
    const label = p.name ? `${p.name} ` : "";
    console.log(`  ${label}${p.model ? `[${p.model}] ` : ""}${p.ip}`);
    console.log(`      serial    ${p.serial}`);
    if (p.firmware) console.log(`      firmware  ${p.firmware}`);
    if (p.iface) console.log(`      iface     ${p.iface}`);
    if (p.connectMode) {
      const cloud = isCloudBound(p);
      console.log(
        `      connect   ${p.connectMode}` +
          (cloud
            ? "  ← still CLOUD-bound: enable LAN Mode + Developer Mode on the touchscreen"
            : "  ← LAN-reachable: Developer Mode looks on"),
      );
    }
    if (cfg.host) {
      console.log(
        p.ip === cfg.host
          ? `      config    matches configured PRINTER_HOST`
          : `      config    NOTE configured PRINTER_HOST=${cfg.host} differs from ${p.ip}`,
      );
    } else {
      console.log(`      config    no PRINTER_HOST set — use ${p.ip} in .mcp.json (see \`bambu setup mcp\`)`);
    }
    console.log("");
  }
  const cloudBound = printers.filter(isCloudBound).length;
  console.log(
    `  ${printers.length} printer(s) found` +
      (cloudBound > 0
        ? `; ${cloudBound} still cloud-bound — griches MCP needs LAN Mode + Developer Mode ON first.`
        : "."),
  );
  return 0;
}

export function registerSetup(program: Command): void {
  const setup = program.command("setup").description("wire the X2D to Claude Code and preflight it");

  setup
    .command("discover")
    .description("passively find Bambu printers broadcasting on the LAN (zero-touch; safe during a print)")
    .option("--timeout <ms>", "how long to listen for a broadcast", (v) => parseInt(v, 10), 8000)
    .option("--port <port>", "UDP port the printer broadcasts to", (v) => parseInt(v, 10), DISCOVERY_PORT)
    .action(async (opts: { timeout: number; port: number }) => {
      console.log(`bambu setup discover — listening ${Math.round(opts.timeout / 1000)}s on UDP ${opts.port} (receive-only)\n`);
      const printers = await discoverPrinters({ timeoutMs: opts.timeout, port: opts.port });
      const rc = printDiscovered(printers, opts.timeout);
      process.exitCode = rc;
    });

  setup
    .command("doctor")
    .description("preflight every dependency and connection; names what's missing")
    .option("--probe-mcp", "also attempt a live griches MCP handshake (needs config + network)", false)
    .action(async (opts: { probeMcp: boolean }) => {
      console.log("bambu setup doctor\n");
      const checks = await runDoctor({ probeMcp: opts.probeMcp });
      const fails = printChecks(checks);
      process.exitCode = fails === 0 ? 0 : 1;
    });

  setup
    .command("mcp")
    .description("show the .mcp.json griches entry to add (real file is gitignored — carries the token)")
    .action(() => {
      const cfg = loadConfigOrReport();
      if (!cfg) return;
      const example = {
        mcpServers: {
          bambu: {
            command: "npx",
            args: ["-y", "@griches/bambu-mcp"],
            env: {
              PRINTER_HOST: cfg.host ?? "192.168.1.100",
              BAMBU_SERIAL: cfg.serial ?? "01P00A000000000",
              BAMBU_TOKEN: cfg.token ? mask(cfg.token) : "<lan-access-code>",
              BAMBU_MODEL: cfg.model ?? "x2d",
            },
          },
        },
      };
      console.log("Add this to .mcp.json at the repo root (keep the real file gitignored):\n");
      console.log(JSON.stringify(example, null, 2));
    });

  // The printer's certificate comes from a Bambu device CA no file ships, so it is pinned instead:
  // saved once here, then required on every MQTT, FTPS and camera connection (backends/tls-pin.ts).
  // Sends no secret. `camera-pin` was its name while only the camera checked it.
  setup
    .command("printer-pin")
    .alias("camera-pin")
    .description("save this printer's certificate as its pin (once; again after a reset)")
    .action(async () => {
      const cfg = loadConfigOrReport();
      if (!cfg) return;
      if (!cfg.host || !cfg.serial) {
        console.error("Not configured: need PRINTER_HOST and BAMBU_SERIAL. Run `bambu setup doctor`.");
        process.exitCode = 1;
        return;
      }
      try {
        const p = await savePin(cfg.host, cfg.serial);
        console.log(`pinned ${cfg.serial}'s certificate → ${p.path}`);
        console.log(`  issuer:      ${p.issuer}`);
        console.log(`  valid until: ${p.validTo}`);
        console.log(`  sha256:      ${p.fingerprint}`);
      } catch (err) {
        console.error(`printer-pin failed: ${(err as Error).message}`);
        process.exitCode = 1;
      }
    });

  setup
    .command("check-env [file]")
    .description("read a .env the safe way (refuses a value that decrypts to $(); run it before any dotenvx set")
    .action((file: string | undefined) => {
      process.exitCode = runCheckEnv(file);
    });

  setup
    .command("studio")
    .description("detect installed Bambu Studio (stable/beta) and where to get it")
    .action(async () => {
      const studio = await probeStudio();
      if (studio.found) {
        console.log(`Bambu Studio: ${studio.path}${studio.version ? ` (${studio.version})` : ""}`);
      } else {
        console.log("Bambu Studio not found.");
        console.log("  Stable:  https://bambulab.com/en/download/studio");
        console.log("  If the X2D or dual-nozzle profiles are missing, install the 2.8.x beta alongside.");
      }
    });
}
