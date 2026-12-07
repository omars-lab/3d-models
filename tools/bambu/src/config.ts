// Printer + tooling configuration resolution.
//
// Config precedence (first wins): process env  →  .mcp.json (griches "bambu" server env block)
//   →  the repo's encrypted .env  →  built-in defaults. The real .mcp.json is gitignored (carries
//   the LAN token); a committed .mcp.json.example documents the shape. We read the SAME env block
//   the MCP itself reads, so the CLI and the MCP never disagree about which printer they're talking
//   to. The .env is checked in with dotenvx-encrypted values and decrypted with the private key in
//   the gitignored .env.keys beside it: the printer config sat there while every command said "Not
//   configured", because nothing read it (2026-09-26).

import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// A CommonJS package: node's ESM loader cannot see its named exports (`bin/bambu` failed on
// `{ parse }` while vitest passed), so take the default export.
import dotenvx from "@dotenvx/dotenvx";

const parseDotenv = dotenvx.parse;

export interface PrinterConfig {
  host?: string; // PRINTER_HOST — LAN IP
  serial?: string; // BAMBU_SERIAL — from the device info screen
  token?: string; // BAMBU_TOKEN — LAN access code / token (secret; never printed in full)
  model?: string; // BAMBU_MODEL — e.g. x2d
  slicerPath?: string; // SLICER_PATH — BambuStudio.app binary
  source: "env" | ".mcp.json" | ".env" | "none";
}

const ENV_KEYS = {
  host: "PRINTER_HOST",
  serial: "BAMBU_SERIAL",
  token: "BAMBU_TOKEN",
  model: "BAMBU_MODEL",
  slicerPath: "SLICER_PATH",
} as const;

function fromEnv(): Partial<PrinterConfig> {
  const out: Partial<PrinterConfig> = {};
  for (const [field, key] of Object.entries(ENV_KEYS) as [keyof typeof ENV_KEYS, string][]) {
    const v = process.env[key];
    if (v) (out as Record<string, string>)[field] = v;
  }
  return out;
}

/** The griches server's env block inside .mcp.json, if present. Search cwd upward to the repo root. */
function fromMcpJson(startDir: string): Partial<PrinterConfig> {
  let dir = startDir;
  for (let i = 0; i < 6; i++) {
    try {
      const raw = readFileSync(join(dir, ".mcp.json"), "utf8");
      const json = JSON.parse(raw) as {
        mcpServers?: Record<string, { env?: Record<string, string> }>;
      };
      const servers = json.mcpServers ?? {};
      // Prefer a server literally named "bambu"; otherwise the first one carrying PRINTER_HOST.
      const entry =
        servers["bambu"] ??
        Object.values(servers).find((s) => s.env && ENV_KEYS.host in s.env);
      const env = entry?.env;
      if (env) {
        const out: Partial<PrinterConfig> = {};
        for (const [field, key] of Object.entries(ENV_KEYS) as [keyof typeof ENV_KEYS, string][]) {
          if (env[key]) (out as Record<string, string>)[field] = env[key]!;
        }
        return out;
      }
    } catch {
      /* no .mcp.json here — keep walking up */
    }
    const parent = join(dir, "..");
    if (parent === dir) break;
    dir = parent;
  }
  return {};
}

// dotenvx runs a `$(command)` it finds in a double-quoted or unquoted value, after decrypting it,
// in parse() as much as in `dotenvx run` (2.30.0 tested). The .env is committed and its public key
// is in it, so anyone who can push could hide a command in an `encrypted:` value. dotenvx never
// substitutes inside single quotes, so parse() only ever sees a copy in which every line has a
// known shape and every value is single-quoted (docs/issues/dotenvx-command-substitution.md).
//
// One rule for a line, mirrored in .claude/gates/check_env_encrypted.sh (the commit check) and
// held to the same cases by .claude/gates/env-line-cases.tsv, which both test suites read: a value
// is ciphertext (base64 only after `encrypted:`, which may be empty) or empty, in matching quotes
// or none, spaces allowed around `=`, and only a ` # comment` may follow.
const ASSIGN = String.raw`[ \t]*(?:export[ \t]+)?([A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*`;
const TAIL = String.raw`(?:[ \t]+#.*)?[ \t]*`;
export const CIPHER_LINE = new RegExp(String.raw`^${ASSIGN}(["']?)(encrypted:[A-Za-z0-9+/=]*|)\2${TAIL}$`);
// A public key: 02 or 03 and 64 lowercase hex, the only thing dotenvx writes there, under the one
// name dotenvx writes for this file (pubkeyName). An `encrypted:` with nothing after it is refused
// with its own message: dotenvx never writes one, and decrypting it would only blame the key.
export const PUBKEY_LINE = new RegExp(String.raw`^${ASSIGN}(["']?)(0[23][0-9a-f]{64})\2${TAIL}$`);

/** The public key's name dotenvx writes in a new `file`, as dotenvx 2.30.0 works it out
 *  (src/lib/conventions/keynames.js, environment.js, helpers/canonicalEnvFilename.js): the file name
 *  lowercased, a `.txt` after `.env…` dropped; `.env` gives DOTENV_PUBLIC_KEY; otherwise the parts
 *  after `.env.` (the first two, joined by `_`; `.env1` reads as `development1`), uppercased.
 *  Mirrored by pubkey_name in .claude/gates/check_env_encrypted.sh. */
export function pubkeyName(file: string): string {
  let name = basename(file).toLowerCase();
  if (name.startsWith(".env") && name.endsWith(".txt")) name = name.slice(0, -4);
  if (name === ".env") return "DOTENV_PUBLIC_KEY";
  const rest = name.split(".").slice(2);
  const env = rest.length === 0 ? name.replace(".env", "development") : rest.slice(0, 2).join("_");
  return `DOTENV_PUBLIC_KEY_${env.toUpperCase()}`;
}

// JavaScript, and so dotenvx, reads each of these as a line break; split on \n alone they would hide a
// second line inside the first. Refused anywhere in the file, as the commit check refuses them.
const LINE_SEPARATOR = /\r(?!\n)|[\u2028\u2029]/;

/** `src` with comments dropped and every value single-quoted. Throws, naming the line (never the
 *  value), on any line that is not `KEY=encrypted:<base64>`, an empty value or this file's public
 *  key. */
export function singleQuotedSource(src: string, file: string): string {
  const out: string[] = [];
  src.split(/\r?\n/).forEach((line, i) => {
    if (LINE_SEPARATOR.test(line)) {
      throw new Error(
        `${file} line ${i + 1} holds a bare carriage return, U+2028 or U+2029, which dotenvx reads as a line ` +
          `break. Not reading it. Fix: remove it, and look at who added line ${i + 1} ` +
          `(docs/issues/dotenvx-command-substitution.md).`,
      );
    }
    const s = line.trim();
    if (!s || s.startsWith("#")) return;
    const pub = PUBKEY_LINE.exec(s);
    if (pub && pub[1] === pubkeyName(file)) {
      out.push(`${pub[1]}='${pub[3]}'`);
      return;
    }
    const enc = pub ? null : CIPHER_LINE.exec(s);
    if (!enc || enc[1]!.startsWith("DOTENV_PUBLIC_KEY")) {
      throw new Error(
        `${file} line ${i + 1} is not KEY=encrypted:<ciphertext>, an empty value or this file's ${pubkeyName(file)} ` +
          `line, so dotenvx could run a command in it. Not reading it. Fix: re-encrypt with dotenvx set, and look at ` +
          `who added line ${i + 1} (docs/issues/dotenvx-command-substitution.md).`,
      );
    }
    if (enc[3] === "encrypted:") {
      throw new Error(
        `${file} line ${i + 1}: ${enc[1]} is \`encrypted:\` with no ciphertext after it, which dotenvx never ` +
          `writes. Fix: set it again with dotenvx set, or make it an empty value (${enc[1]}=).`,
      );
    }
    out.push(`${enc[1]}='${enc[3]}'`);
  });
  return out.join("\n") + "\n";
}

/** This repo's root: the folder holding `.git` above this file (a worktree's `.git` is a file),
 *  or, failing that, the known path three folders up from tools/bambu/src. Never the caller's cwd:
 *  bambu run from inside another repo must not read that repo's .env. */
export function bambuRepoRoot(from: string = dirname(fileURLToPath(import.meta.url))): string {
  for (let dir = from, i = 0; i < 8; i++) {
    if (existsSync(join(dir, ".git"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return join(from, "..", "..", "..");
}

let warnedNoKey = false;

/** The printer keys from `<root>/.env` (this repo's own, committed encrypted), decrypted with the
 *  `DOTENV_PRIVATE_KEY` in the `.env.keys` beside it or in the environment. With no key at all it
 *  says so on stderr and gives nothing; a key that does not open the file, or a dotenvx error, is
 *  thrown with its cause, never passed off as an empty config ("Not configured"). */
export function fromDotenv(root: string, env: NodeJS.ProcessEnv = process.env): Partial<PrinterConfig> {
  const file = join(root, ".env");
  if (!existsSync(file)) return {};
  const safe = singleQuotedSource(readFileSync(file, "utf8"), file);
  let privateKey = env.DOTENV_PRIVATE_KEY;
  const keysFile = join(root, ".env.keys");
  if (!privateKey && existsSync(keysFile)) {
    privateKey = parseDotenv(readFileSync(keysFile, "utf8"), { processEnv: {} }).DOTENV_PRIVATE_KEY;
  }
  if (!privateKey) {
    if (!warnedNoKey) {
      warnedNoKey = true;
      process.stderr.write(
        `ev=dotenv_no_key file=${file} msg="no .env.keys beside it and no DOTENV_PRIVATE_KEY, so its printer ` +
          `config is not read. Fix: lpass show --notes dotenvx/3d-models > ${keysFile}"\n`,
      );
    }
    return {};
  }
  let parsed: Record<string, string>;
  try {
    parsed = parseDotenv(safe, { processEnv: {}, privateKey });
  } catch (e) {
    throw new Error(`dotenvx could not decrypt ${file}: ${(e as Error).message}`, { cause: e });
  }
  const out: Partial<PrinterConfig> = {};
  for (const [field, key] of Object.entries(ENV_KEYS) as [keyof typeof ENV_KEYS, string][]) {
    const v = parsed[key];
    if (!v) continue;
    if (v.startsWith("encrypted:")) {
      throw new Error(
        `${key} in ${file} did not decrypt: the key in ${existsSync(keysFile) && !env.DOTENV_PRIVATE_KEY ? keysFile : "DOTENV_PRIVATE_KEY"} ` +
          `is not the one it was encrypted with. Fix: lpass show --notes dotenvx/3d-models > ${keysFile}`,
      );
    }
    if (v.includes("$(") || v.includes("`") || v.includes("\n") || v.includes("\r")) {
      throw new Error(
        `the decrypted value of ${key} in ${file} holds $(, a backtick or a line break. Refusing it: if it is not ` +
          `yours, someone planted it; find the commit that changed ${key} (docs/issues/dotenvx-command-substitution.md).`,
      );
    }
    (out as Record<string, string>)[field] = v;
  }
  return out;
}

export function loadConfig(cwd = process.cwd(), root = bambuRepoRoot()): PrinterConfig {
  const env = fromEnv();
  if (Object.keys(env).length > 0) return { ...env, source: "env" };
  const mcp = fromMcpJson(cwd);
  if (Object.keys(mcp).length > 0) return { ...mcp, source: ".mcp.json" };
  const dot = fromDotenv(root);
  if (Object.keys(dot).length > 0) return { ...dot, source: ".env" };
  return { source: "none" };
}

/** Mask a secret for display: keep the last 4 chars, star the rest. */
export function mask(secret: string | undefined): string {
  if (!secret) return "(unset)";
  if (secret.length <= 4) return "****";
  return "*".repeat(secret.length - 4) + secret.slice(-4);
}
