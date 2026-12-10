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

function fromEnv(env: NodeJS.ProcessEnv): Partial<PrinterConfig> {
  const out: Partial<PrinterConfig> = {};
  for (const [field, key] of Object.entries(ENV_KEYS) as [keyof typeof ENV_KEYS, string][]) {
    const v = env[key];
    if (v) (out as Record<string, string>)[field] = v;
  }
  return out;
}

/** The path of this repo's own `.mcp.json` (at `root`). Never one found above the caller's folder:
 *  run from inside another repo, its .mcp.json must not answer before this repo's .env does. */
export function mcpJsonPath(root: string = bambuRepoRoot()): string {
  return join(root, ".mcp.json");
}

/** Where a JSON.parse error is, as numbers only ("line 3, column 7", or "at the end"), so a
 *  message about a file that holds secrets never carries the file's text. */
export function jsonErrorWhere(e: unknown, raw: string): string {
  const msg = String((e as Error)?.message ?? "");
  const lc = /line (\d+) column (\d+)/.exec(msg);
  if (lc) return `line ${lc[1]}, column ${lc[2]}`;
  const pos = /position (\d+)/.exec(msg);
  if (pos) {
    const before = raw.slice(0, Number(pos[1])).split("\n");
    return `line ${before.length}, column ${(before.at(-1) ?? "").length + 1}`;
  }
  return /end of (JSON|data) input/i.test(msg) ? "it ends too early" : "the position was not given";
}

/** This repo's .mcp.json, parsed; undefined when there is none. A file that is there but is not
 *  JSON throws, naming the file: read as absent, the printer config would quietly come from .env. */
export function readMcpJson(root: string = bambuRepoRoot()): McpJson | undefined {
  const file = mcpJsonPath(root);
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined; // no .mcp.json in this repo
    throw new Error(`could not read ${file}: ${(e as Error).message}`, { cause: e });
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    // Only the file and where the error is, never JSON.parse's own words: they quote the text
    // around the error, and that text can be a token. No `cause` either, for the same reason.
    throw new Error(
      `${file} is not valid JSON (${jsonErrorWhere(e, raw)}). Fix: correct it, or compare it with .mcp.json.example.`,
    );
  }
  // The shape fromMcpJson walks: an object, its mcpServers an object of objects. A null or a
  // string there is named, not a TypeError from deep inside the lookup.
  const kind = (v: unknown) => (v === null ? "null" : Array.isArray(v) ? "an array" : typeof v);
  if (kind(json) !== "object") {
    throw new Error(`${file} holds ${kind(json)}, not an object. Fix: correct it, or compare it with .mcp.json.example.`);
  }
  const servers = (json as { mcpServers?: unknown }).mcpServers;
  if (servers !== undefined) {
    if (kind(servers) !== "object") {
      throw new Error(`${file}: mcpServers is ${kind(servers)}, not an object of servers. Fix: correct it, or compare it with .mcp.json.example.`);
    }
    for (const [name, s] of Object.entries(servers as Record<string, unknown>)) {
      const env = kind(s) === "object" ? (s as { env?: unknown }).env : undefined;
      if (kind(s) !== "object" || (env !== undefined && kind(env) !== "object")) {
        throw new Error(
          `${file}: the server "${name}" ${kind(s) !== "object" ? `is ${kind(s)}` : `has an env that is ${kind(env)}`}, ` +
            `not an object. Fix: correct it or delete it, comparing with .mcp.json.example.`,
        );
      }
    }
  }
  return json as McpJson;
}

type McpJson = { mcpServers?: Record<string, { env?: Record<string, string> }> };

/** The bambu server's env block in this repo's own `.mcp.json` (at `root`), if present: the server
 *  named "bambu", else the first one carrying PRINTER_HOST. */
function fromMcpJson(root: string): Partial<PrinterConfig> {
  const json = readMcpJson(root);
  if (!json) return {};
  const servers = json.mcpServers ?? {};
  // Prefer a server literally named "bambu"; otherwise the first one carrying PRINTER_HOST.
  const entry = servers["bambu"] ?? Object.values(servers).find((s) => s.env && ENV_KEYS.host in s.env);
  const name = Object.keys(servers).find((n) => servers[n] === entry);
  // Each setting bambu reads from its own entry is a string, as an environment variable is: a
  // number or a null here would reach the printer config as something that is not text. Other
  // servers' settings are theirs. Named by key, never by value.
  for (const key of Object.values(ENV_KEYS)) {
    const v: unknown = entry?.env?.[key];
    if (v === undefined || typeof v === "string") continue;
    const noun = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
    const kind = noun === "array" || noun === "object" ? `an ${noun}` : noun;
    const fix =
      v === null
        ? `give it a value in double quotes, or delete the ${key} line`
        : typeof v === "object"
          ? `replace the ${noun} with a single value in double quotes`
          : `put the value in double quotes`;
    throw new Error(`${mcpJsonPath(root)}: the server "${name}" sets ${key} to ${kind}, not a string. Fix: ${fix}.`);
  }
  const out: Partial<PrinterConfig> = {};
  for (const [field, key] of Object.entries(ENV_KEYS) as [keyof typeof ENV_KEYS, string][]) {
    if (entry?.env?.[key]) (out as Record<string, string>)[field] = entry.env[key]!;
  }
  return out;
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

/** What to do about a refused line. Never "run dotenvx on this file" straight away: dotenvx set,
 *  encrypt, get and run all re-read every value in it and run a $(command) hidden in any of them, and
 *  another encrypted line could still decrypt to one. So: delete the line by hand, check what is left
 *  with bambu's safe reader (`setup check-env`, checkEnvFile), and only then set the value again.
 *  One wording, mirrored by fix_hint in .claude/gates/check_env_encrypted.sh. */
export function fixHint(file: string, line: number): string {
  return `Fix: open ${quotePath(file)} in an editor and delete line ${line}. ` + checkThenSet(file);
}

/** `file` in single quotes, a ' inside written as '\'', so it can be pasted into a shell whatever
 *  it holds. The same as qpath in .claude/gates/check_env_encrypted.sh. */
export function quotePath(file: string): string {
  return `'${file.replace(/'/g, "'\\''")}'`;
}

/** The same, for a stray line-break character rather than a whole line. One wording, mirrored by
 *  fix_hint_char in .claude/gates/check_env_encrypted.sh. */
export function fixHintChar(file: string, line: number): string {
  return `Fix: open ${quotePath(file)} in an editor that shows invisible characters and remove the stray character from line ${line}. ` + checkThenSet(file);
}

function checkThenSet(file: string): string {
  return (
    `Then check the rest of the file with \`tools/bambu/bin/bambu setup check-env ${quotePath(file)}\`, which decrypts ` +
    `every value safely and refuses one holding $(. Only when it passes, set the value again, typed at a ` +
    `hidden prompt rather than on the command line: \`read -rs v && dotenvx set KEY "$v" -f ${quotePath(file)}; unset v\`. ` +
    `That keeps it out of your shell history; dotenvx set takes no value on stdin, so it is in dotenvx's ` +
    `arguments while it runs (docs/issues/dotenvx-command-substitution.md).`
  );
}

/** `src` with comments dropped and every value single-quoted. Throws, naming the line (never the
 *  value), on any line that is not `KEY=encrypted:<base64>`, an empty value or this file's public
 *  key. */
export function singleQuotedSource(src: string, file: string): string {
  const out: string[] = [];
  const seen = new Map<string, number>();
  // A key set twice: dotenvx keeps the last, so a second line can quietly replace a reviewed one.
  const once = (key: string, line: number) => {
    const first = seen.get(key);
    if (first !== undefined) {
      throw new Error(
        `${file} line ${line} sets ${key} again (line ${first} set it first); dotenvx would keep the later one. ` +
          `Not reading it. Look at who added line ${line}. ` + fixHint(file, line),
      );
    }
    seen.set(key, line);
  };
  src.split(/\r?\n/).forEach((line, i) => {
    if (LINE_SEPARATOR.test(line)) {
      throw new Error(
        `${file} line ${i + 1} holds a bare carriage return, U+2028 or U+2029, which dotenvx reads as a line ` +
          `break. Not reading it. Look at who added line ${i + 1}. ` + fixHintChar(file, i + 1),
      );
    }
    // Spaces and tabs only, as the commit check trims: String.trim() would also take a form feed.
    const s = line.replace(/^[ \t]+|[ \t]+$/g, "");
    if (!s || s.startsWith("#")) return;
    const pub = PUBKEY_LINE.exec(s);
    if (pub && pub[1] === pubkeyName(file)) {
      once(pub[1], i + 1);
      out.push(`${pub[1]}='${pub[3]}'`);
      return;
    }
    const enc = pub ? null : CIPHER_LINE.exec(s);
    const value = /=[ \t]*["']?(.*)$/.exec(s)?.[1] ?? "";
    if (!enc && !/^(?:export[ \t]+)?DOTENV_PUBLIC_KEY/.test(s) && value.startsWith("encrypted:")) {
      // Something after `encrypted:` that is not base64 (a planted `"encrypted:"$(…)` included),
      // with the commit check's wording: only a well-formed empty body is called empty, below.
      throw new Error(
        `${file} line ${i + 1}: the value is not plain dotenvx ciphertext: something other than base64 or a ` +
          `\` # comment\` follows \`encrypted:\`. Look at who added line ${i + 1}. ` + fixHint(file, i + 1),
      );
    }
    if (!enc || enc[1]!.startsWith("DOTENV_PUBLIC_KEY")) {
      throw new Error(
        `${file} line ${i + 1} is not KEY=encrypted:<ciphertext>, an empty value or this file's ${pubkeyName(file)} ` +
          `line, so dotenvx could run a command in it. Not reading it. Look at who added line ${i + 1}. ` +
          fixHint(file, i + 1),
      );
    }
    if (enc[3] === "encrypted:") {
      throw new Error(
        `${file} line ${i + 1}: ${enc[1]} is \`encrypted:\` with no ciphertext after it, which dotenvx never ` +
          `writes. ` + fixHint(file, i + 1),
      );
    }
    once(enc[1]!, i + 1);
    out.push(`${enc[1]}='${enc[3]}'`);
  });
  return out.join("\n") + "\n";
}

/** This repo's root: three folders up from tools/bambu/src, where this file lives. Not a walk up to
 *  the nearest `.git`, which in a copy without one would land on whatever repo holds it, and never
 *  the caller's cwd: bambu run from inside another repo must not read that repo's .env. */
export function bambuRepoRoot(from: string = dirname(fileURLToPath(import.meta.url))): string {
  const root = join(from, "..", "..", "..");
  if (!existsSync(join(root, "tools", "bambu", "src"))) {
    throw new Error(`bambu's source is not at tools/bambu/src under ${root}; it was moved. Fix: bambuRepoRoot in config.ts.`);
  }
  return root;
}

const warnedNoKey = new Set<string>();

/** The private key's name dotenvx reads for `file`: pubkeyName's, PUBLIC swapped for PRIVATE
 *  (`.env` gives DOTENV_PRIVATE_KEY, `.env.production` DOTENV_PRIVATE_KEY_PRODUCTION). */
export function privkeyName(file: string): string {
  return pubkeyName(file).replace(/^DOTENV_PUBLIC_KEY/, "DOTENV_PRIVATE_KEY");
}

/** Where to get the missing private key. Never `>` onto a .env.keys that already exists: it may
 *  hold other files' keys. */
export function noKeyHint(file: string, env: NodeJS.ProcessEnv = process.env): string {
  const keysFile = join(dirname(file), ".env.keys");
  const name = privkeyName(file);
  if (!existsSync(keysFile)) {
    return `no ${keysFile} and no ${name} in the environment. Fix: lpass show --notes dotenvx/3d-models > ${keysFile}`;
  }
  return (
    `${keysFile} has no ${name} line, and ${name} is not in the environment${env[name] === "" ? " (it is set, but empty)" : ""}. ` +
    `Fix: add the ${name}=… line from \`lpass show --notes dotenvx/3d-models\` to ${keysFile} in an editor ` +
    `(or append it with >>, never >, which would wipe the keys already there).`
  );
}

/** Every value of `file`, decrypted from its single-quoted copy (so dotenvx runs nothing), with a
 *  `$(` in any value refused: the one thing dotenvx runs (2.30.0 runs `$(…)` and leaves a backtick
 *  as it is), so a later `dotenvx set` or `run` on the file would run it. undefined when there is
 *  no private key (in `env` or the .env.keys beside the file). */
function decryptChecked(
  file: string,
  env: NodeJS.ProcessEnv,
): { parsed: Record<string, string>; keyFrom: string } | undefined {
  const safe = singleQuotedSource(readFileSync(file, "utf8"), file);
  const keysFile = join(dirname(file), ".env.keys");
  const name = privkeyName(file);
  let privateKey = env[name];
  let keyFrom = name;
  if (!privateKey && existsSync(keysFile)) {
    privateKey = parseDotenv(readFileSync(keysFile, "utf8"), { processEnv: {} })[name];
    keyFrom = keysFile;
  }
  if (!privateKey) return undefined;
  let parsed: Record<string, string>;
  try {
    parsed = parseDotenv(safe, { processEnv: {}, privateKey });
  } catch (e) {
    throw new Error(`dotenvx could not decrypt ${file}: ${(e as Error).message}`, { cause: e });
  }
  for (const [key, v] of Object.entries(parsed)) {
    if (v && v.includes("$(")) {
      throw new Error(
        `the decrypted value of ${key} in ${file} holds $(, which dotenvx would run. Refusing it: if it is not ` +
          `yours, someone planted it; find the commit that changed ${key} (docs/issues/dotenvx-command-substitution.md).`,
      );
    }
  }
  return { parsed, keyFrom };
}

/** `bambu setup check-env`: read `file` the safe way before any `dotenvx set` on it. Throws when a
 *  line has an unknown shape, when there is no private key to decrypt with, when a value does not
 *  decrypt (so it cannot be checked), or when a value holds `$(`. Returns how many values it checked. */
export function checkEnvFile(file: string, env: NodeJS.ProcessEnv = process.env): number {
  if (!existsSync(file)) throw new Error(`${file} not found`);
  const r = decryptChecked(file, env);
  if (!r) {
    throw new Error(`no private key for ${file}, so its values cannot be checked: ` + noKeyHint(file, env));
  }
  const stuck = Object.entries(r.parsed).filter(([k, v]) => !k.startsWith("DOTENV_PUBLIC_KEY") && v.startsWith("encrypted:"));
  if (stuck.length > 0) {
    throw new Error(
      `${stuck.map(([k]) => k).join(", ")} in ${file} did not decrypt with the key in ${r.keyFrom}, so ` +
        `${stuck.length === 1 ? "it" : "they"} cannot be checked. Fix: use the right key ` +
        `(lpass show --notes dotenvx/3d-models), or delete those lines by hand and set them again.`,
    );
  }
  return Object.keys(r.parsed).filter((k) => !k.startsWith("DOTENV_PUBLIC_KEY")).length;
}

/** The printer keys from `<root>/.env` (this repo's own, committed encrypted), decrypted with the
 *  `DOTENV_PRIVATE_KEY` in the `.env.keys` beside it or in the environment. With no key at all it
 *  says so on stderr and gives nothing; a key that does not open the file, or a dotenvx error, is
 *  thrown with its cause, never passed off as an empty config ("Not configured"). */
export function fromDotenv(root: string, env: NodeJS.ProcessEnv = process.env): Partial<PrinterConfig> {
  const file = join(root, ".env");
  if (!existsSync(file)) return {};
  const keysFile = join(root, ".env.keys");
  const r = decryptChecked(file, env);
  if (!r) {
    if (!warnedNoKey.has(file)) {
      warnedNoKey.add(file);
      process.stderr.write(`ev=dotenv_no_key file=${file} msg="its printer config is not read: ${noKeyHint(file, env)}"\n`);
    }
    return {};
  }
  const parsed = r.parsed;
  const out: Partial<PrinterConfig> = {};
  for (const [field, key] of Object.entries(ENV_KEYS) as [keyof typeof ENV_KEYS, string][]) {
    const v = parsed[key];
    if (!v) continue;
    // The printer's own values, as before: bambu hands them on, where a backtick or a line break
    // has no business.
    if (v.includes("`") || /[\n\r\u2028\u2029]/.test(v)) {
      throw new Error(
        `the decrypted value of ${key} in ${file} holds a backtick or a line break. Refusing it: if it is not ` +
          `yours, someone planted it; find the commit that changed ${key} (docs/issues/dotenvx-command-substitution.md).`,
      );
    }
    if (v.startsWith("encrypted:")) {
      throw new Error(
        `${key} in ${file} did not decrypt: the key in ${r.keyFrom} is not the one it was encrypted with. Fix: ` +
          `replace the ${privkeyName(file)} line in ${r.keyFrom === keysFile ? keysFile : "the environment"} with the one in ` +
          `\`lpass show --notes dotenvx/3d-models\`, in an editor (never > onto ${keysFile}, which may hold other keys).`,
      );
    }
    (out as Record<string, string>)[field] = v;
  }
  return out;
}

/** Precedence: the environment, then this repo's .mcp.json, then this repo's .env. The caller's
 *  folder plays no part. `root` and `env` are for tests. */
export function loadConfig(opts: { root?: string; env?: NodeJS.ProcessEnv } = {}): PrinterConfig {
  const procEnv = opts.env ?? process.env;
  const env = fromEnv(procEnv);
  if (Object.keys(env).length > 0) return { ...env, source: "env" };
  // Only now: the environment alone needs no repo, so a moved checkout must not stop it.
  const root = opts.root ?? bambuRepoRoot();
  const mcp = fromMcpJson(root);
  if (Object.keys(mcp).length > 0) return { ...mcp, source: ".mcp.json" };
  const dot = fromDotenv(root, procEnv);
  if (Object.keys(dot).length > 0) return { ...dot, source: ".env" };
  return { source: "none" };
}

/** Mask a secret for display: keep the last 4 chars, star the rest. */
export function mask(secret: string | undefined): string {
  if (!secret) return "(unset)";
  if (secret.length <= 4) return "****";
  return "*".repeat(secret.length - 4) + secret.slice(-4);
}
