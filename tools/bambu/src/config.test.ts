import { afterEach, describe, expect, it, vi } from "vitest";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import dotenvx from "@dotenvx/dotenvx";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bambuRepoRoot, checkEnvFile, fixHint, fixHintChar, fromDotenv, loadConfig, privkeyName, pubkeyName, singleQuotedSource } from "./config.js";
import { execFileSync } from "node:child_process";

// Every temp folder a test makes, removed after each test.
const made: string[] = [];
function tempDir(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  made.push(d);
  return d;
}
afterEach(() => {
  for (const d of made.splice(0)) rmSync(d, { recursive: true, force: true });
});

// The printer config sat encrypted in the repo .env while every printer command said "Not
// configured", because bambu read only the environment and .mcp.json (2026-09-26).
async function encryptedRepo(): Promise<string> {
  const dir = tempDir("bambu-config-test-");
  const opts = { path: join(dir, ".env"), envKeysFile: join(dir, ".env.keys"), noNative: true, noArmor: true, no1Password: true, noBitwarden: true };
  await dotenvx.set("PRINTER_HOST", "10.0.0.9", opts);
  await dotenvx.set("BAMBU_SERIAL", "SERIAL123", opts);
  await dotenvx.set("BAMBU_TOKEN", "tok-5678", opts);
  return dir;
}

describe("fromDotenv", () => {
  it("decrypts the printer keys with the .env.keys beside the .env", async () => {
    const dir = await encryptedRepo();
    expect(readFileSync(join(dir, ".env"), "utf8")).toContain("encrypted:");
    expect(fromDotenv(dir, {})).toEqual({ host: "10.0.0.9", serial: "SERIAL123", token: "tok-5678" });
  });

  it("finds this repo's root three folders up from its own file, whether or not .git is there", () => {
    const here = fileURLToPath(new URL(".", import.meta.url));
    expect(bambuRepoRoot()).toBe(join(here, "..", "..", ".."));
    // A copy without .git (a git archive, a CI cache) gets the same answer, never an ancestor's repo.
    const bare = tempDir("bambu-no-git-");
    const src = join(bare, "tools", "bambu", "src");
    mkdirSync(src, { recursive: true });
    expect(bambuRepoRoot(src)).toBe(join(src, "..", "..", ".."));
    // Moved out of tools/bambu/src: refused, not guessed.
    expect(() => bambuRepoRoot(tempDir("bambu-moved-"))).toThrow(/was moved/);
  });

  // The default root, run for real: a copy of config.ts placed in a made-up repo, so its own
  // location decides the root, with made-up keys only. The caller sits inside another repo whose
  // .mcp.json and .env would both answer if bambu looked at the caller's folder.
  it("by default reads its own repo's .env, before another repo's .mcp.json or .env", async () => {
    const fake = await encryptedRepo(); // the made-up repo: .env and .env.keys at its root
    const fakeSrc = join(fake, "tools", "bambu", "src");
    mkdirSync(fakeSrc, { recursive: true });
    copyFileSync(fileURLToPath(new URL("./config.ts", import.meta.url)), join(fakeSrc, "config.ts"));
    symlinkSync(fileURLToPath(new URL("../node_modules", import.meta.url)), join(fake, "tools", "bambu", "node_modules"));
    const other = tempDir("bambu-other-repo-");
    writeFileSync(join(other, ".env"), 'PRINTER_HOST="$(touch pwned)"\n');
    writeFileSync(join(other, ".mcp.json"), JSON.stringify({ mcpServers: { bambu: { env: { PRINTER_HOST: "10.6.6.6" } } } }));
    mkdirSync(join(other, "sub"));
    const copy = (await import(pathToFileURL(join(fakeSrc, "config.ts")).href)) as typeof import("./config.js");
    const before = process.cwd();
    process.chdir(join(other, "sub"));
    try {
      // A clean environment: an exported printer key would answer before any file is read.
      expect(copy.loadConfig({ env: {} })).toEqual({ host: "10.0.0.9", serial: "SERIAL123", token: "tok-5678", source: ".env" });
    } finally {
      process.chdir(before);
    }
    expect(existsSync(join(other, "sub", "pwned"))).toBe(false);
  });

  it("with no key at all, says so once on stderr and reads nothing", async () => {
    const dir = await encryptedRepo();
    rmSync(join(dir, ".env.keys"));
    const err = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    try {
      expect(fromDotenv(dir, {})).toEqual({});
      expect(fromDotenv(dir, {})).toEqual({});
      const lines = err.mock.calls.map((c) => String(c[0])).filter((l) => l.includes("ev=dotenv_no_key"));
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain(join(dir, ".env"));
    } finally {
      err.mockRestore();
    }
  });

  it("throws, naming the key, when the key does not open the file", async () => {
    const dir = await encryptedRepo();
    const other = await encryptedRepo();
    renameSync(join(other, ".env.keys"), join(dir, ".env.keys"));
    expect(() => fromDotenv(dir, {})).toThrow(/did not decrypt|could not decrypt/);
  });

  // docs/issues/dotenvx-command-substitution.md: dotenvx's parse() runs a $(command) in a
  // double-quoted value after decrypting it, and anyone who can push can encrypt one with the
  // public key in the committed .env.
  async function plant(dir: string, key: string, value: string): Promise<void> {
    renameSync(join(dir, ".env.keys"), join(dir, "keys.held")); // the planter has only the public key
    await dotenvx.set(key, value, {
      path: join(dir, ".env"), envKeysFile: join(dir, "no-keys", ".env.keys"),
      noNative: true, noArmor: true, no1Password: true, noBitwarden: true,
    });
    renameSync(join(dir, "keys.held"), join(dir, ".env.keys"));
  }

  it("never runs a $(command) hidden in an encrypted value", async () => {
    const dir = await encryptedRepo();
    const marker = join(dir, "pwned");
    await plant(dir, "BAMBU_TOKEN", `x$(touch ${marker})`);
    expect(readFileSync(join(dir, ".env"), "utf8")).toMatch(/^BAMBU_TOKEN="encrypted:/m);
    expect(() => fromDotenv(dir, {})).toThrow(/BAMBU_TOKEN/);
    expect(existsSync(marker)).toBe(false);
  });

  it("refuses a line of any other shape, by line number", async () => {
    const dir = await encryptedRepo();
    const marker = join(dir, "pwned");
    appendFileSync(join(dir, ".env"), `DOTENV_PUBLIC_KEY_X="$(touch ${marker})"\n`);
    expect(() => fromDotenv(dir, {})).toThrow(/line \d+ is not/);
    expect(existsSync(marker)).toBe(false);
  });

  it("refuses a $( in any key, the one thing dotenvx runs, and leaves other keys' backticks and line breaks alone", async () => {
    const dir = await encryptedRepo();
    await plant(dir, "OTHER_SETTING", "x$(echo hi)");
    expect(() => fromDotenv(dir, {})).toThrow(/OTHER_SETTING .*holds \$\(/);
    const ok = await encryptedRepo();
    await plant(ok, "PEM_BLOCK", "-----BEGIN-----\nabc\n-----END-----");
    await plant(ok, "SHELL_NOTE", "run `make`");
    expect(fromDotenv(ok, {}).host).toBeDefined();
  });

  it("refuses a backtick in the printer's own values", async () => {
    const dir = await encryptedRepo();
    await plant(dir, "BAMBU_TOKEN", "tok`x`");
    expect(() => fromDotenv(dir, {})).toThrow(/BAMBU_TOKEN .*backtick/);
  });

  it("refuses a non-string setting in bambu's .mcp.json entry, with advice for its kind, never the value", () => {
    const cases: [unknown, RegExp][] = [
      [12345, /sets PRINTER_HOST to number, not a string\. Fix: put the value in double quotes/],
      [null, /sets PRINTER_HOST to null, not a string\. Fix: give it a value in double quotes, or delete the PRINTER_HOST line/],
      [["a", "b"], /sets PRINTER_HOST to an array, not a string\. Fix: replace the array with a single value/],
      [{ a: 1 }, /sets PRINTER_HOST to an object, not a string\. Fix: replace the object with a single value/],
    ];
    for (const [v, want] of cases) {
      const root = tempDir("bambu-mcpjson-");
      try {
        writeFileSync(join(root, ".mcp.json"), JSON.stringify({ mcpServers: { bambu: { env: { PRINTER_HOST: v } } } }));
        expect(() => loadConfig({ root, env: {} })).toThrow(want);
        expect(() => loadConfig({ root, env: {} })).not.toThrow(/12345/);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    }
  });

  it("leaves another server's settings alone, whatever their kind", () => {
    const root = tempDir("bambu-mcpjson-");
    try {
      writeFileSync(
        join(root, ".mcp.json"),
        JSON.stringify({ mcpServers: { bambu: { env: { PRINTER_HOST: "10.0.0.5" } }, other: { env: { PORT: 8080, FLAGS: ["x"] } } } }),
      );
      expect(() => loadConfig({ root, env: {} })).not.toThrow(/not a string/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("words a stray line-break character as the commit check does, BLOCK and hint", () => {
    // The whole message, not only the hint: the reader says "Not reading it." where the commit
    // check refuses a commit, and the rest must be the same words.
    const gate = fileURLToPath(new URL("../../../.claude/gates/check_env_encrypted.sh", import.meta.url));
    const root = tempDir("bambu-stray-");
    try {
      const file = join(root, ".env");
      writeFileSync(file, "A=\nB=x\u2028y\n");
      let gateOut = "";
      try {
        execFileSync("sh", [gate, "--file", file], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      } catch (e) {
        gateOut = String((e as { stderr?: string }).stderr ?? "");
      }
      const block = gateOut.split("\n").find((l) => l.includes("BLOCK")) ?? "";
      const gateText = block.replace(/^ *BLOCK [^ ]+ — /, "");
      let readerText = "";
      try {
        loadConfig({ root, env: {} });
      } catch (e) {
        readerText = String((e as Error).message).replace(`${file} line 2 `, "").replace("Not reading it. ", "");
      }
      expect(gateText).not.toBe("");
      expect(readerText).toBe(gateText);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("words each fix hint as the commit check does (fix_hint, fix_hint_char)", () => {
    const gate = fileURLToPath(new URL("../../../.claude/gates/check_env_encrypted.sh", import.meta.url));
    // Only the hint functions and qpath, defined from the gate's own text: the gate itself is not
    // run. The path is a real temp folder whose name needs quoting (a space and a quote), so both
    // must quote it, and the same way.
    const dir = tempDir("bambu hint's ");
    try {
      const file = join(dir, ".env.x");
      const script = `eval "$(sed -n '/^qpath()/,/^}/p;/^fix_hint()/,/^}/p;/^fix_hint_char()/,/^}/p;/^check_then_set()/,/^}/p' "$1")"; ` +
        `mode=--file; fix_hint "$2" "$3"; fix_hint_char "$2" "$3"`;
      for (const sh of ["sh", "dash"]) {
        let out: string[];
        try {
          out = execFileSync(sh, ["-c", script, sh, gate, file, "7"], { encoding: "utf8" }).split("\n");
        } catch (e) {
          if (sh === "dash" && (e as NodeJS.ErrnoException).code === "ENOENT") continue;   // no dash here
          throw e;
        }
        expect(out[0]).toBe(fixHint(file, 7));
        expect(out[1]).toBe(fixHintChar(file, 7));
        expect(out[0]).toContain(`open '${dir.replace(/'/g, "'\\''")}/.env.x' in an editor`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("names where a malformed .mcp.json breaks, never the text around it (it may be a token)", () => {
    const root = tempDir("bambu-mcpjson-");
    const token = "made-up-token-7f3a";
    try {
      for (const body of [`{"env": {"BAMBU_TOKEN": "${token}" "x": 1}}`, `{"env": {"BAMBU_TOKEN": ${token}}}`, `{"t": "${token}"`]) {
        writeFileSync(join(root, ".mcp.json"), body);
        let msg = "";
        try {
          loadConfig({ root, env: {} });
        } catch (e) {
          msg = String((e as Error).message) + String((e as Error).cause ?? "") + String((e as Error).stack);
        }
        expect(msg).toMatch(/is not valid JSON \((line \d+, column \d+|it ends too early|the position was not given)\)/);
        expect(msg).not.toContain(token);
        expect(msg).not.toContain("made-up");
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("names a malformed .mcp.json instead of a bare SyntaxError", () => {
    const root = tempDir("bambu-mcpjson-");
    try {
      writeFileSync(join(root, ".mcp.json"), "{ not json");
      expect(() => loadConfig({ root, env: {} })).toThrow(new RegExp(`${join(root, ".mcp.json")} is not valid JSON`));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("refuses a decrypted value holding a line break", async () => {
    const dir = await encryptedRepo();
    await plant(dir, "BAMBU_TOKEN", "tok\nPRINTER_HOST=evil");
    expect(() => fromDotenv(dir, {})).toThrow(/line break/);
  });

  it("refuses a bare carriage return, U+2028 or U+2029 anywhere in the file", () => {
    for (const sep of ["\r", "\u2028", "\u2029"]) {
      expect(() => singleQuotedSource(`A="encrypted:QUJD"${sep}B=$(touch pwned)\n`, ".env")).toThrow(/line 1 holds/);
    }
    expect(() => singleQuotedSource('A="encrypted:QUJD"\r\nB=\r\n', ".env")).not.toThrow();
    expect(() => singleQuotedSource('A="encrypted:QUJD"\rB=\n', ".env")).toThrow(/remove the stray character from line 1\. Then check the rest of the file with `tools\/bambu\/bin\/bambu setup check-env/);
  });

  it("checkEnvFile: reads every value safely, and refuses a $(, a missing key and a value it cannot open", async () => {
    const dir = await encryptedRepo();
    expect(checkEnvFile(join(dir, ".env"), {})).toBe(3);
    const marker = join(dir, "pwned");
    await plant(dir, "OTHER_SETTING", `x$(touch ${marker})`);
    expect(() => checkEnvFile(join(dir, ".env"), {})).toThrow(/OTHER_SETTING .*holds \$\(/);
    expect(existsSync(marker)).toBe(false);

    const nokey = await encryptedRepo();
    rmSync(join(nokey, ".env.keys"));
    expect(() => checkEnvFile(join(nokey, ".env"), {})).toThrow(/no private key .*cannot be checked/);

    // A value sealed to someone else's key, under this file's public key line: it cannot be opened,
    // so it cannot be checked.
    const mine = await encryptedRepo();
    const theirs = await encryptedRepo();
    const line = readFileSync(join(theirs, ".env"), "utf8").split("\n").find((l) => l.startsWith("BAMBU_TOKEN="))!;
    appendFileSync(join(mine, ".env"), line.replace("BAMBU_TOKEN=", "FOREIGN=") + "\n");
    expect(() => checkEnvFile(join(mine, ".env"), {})).toThrow(/FOREIGN|could not decrypt/);
  });

  it("loadConfig answers from the environment before looking for the repo", async () => {
    const moved = tempDir("bambu-moved-config-");
    copyFileSync(fileURLToPath(new URL("./config.ts", import.meta.url)), join(moved, "config.ts"));
    symlinkSync(fileURLToPath(new URL("../node_modules", import.meta.url)), join(moved, "node_modules"));
    const copy = (await import(pathToFileURL(join(moved, "config.ts")).href)) as typeof import("./config.js");
    expect(() => copy.loadConfig({ env: {} })).toThrow(/was moved/);
    expect(copy.loadConfig({ env: { PRINTER_HOST: "10.0.0.7" } })).toEqual({ host: "10.0.0.7", source: "env" });
  });

  it("refuses a key set twice, naming both lines, as the commit check does", () => {
    expect(() => singleQuotedSource('A="encrypted:QUJD"\nB=\nA="encrypted:RUZH"\n', ".env")).toThrow(/line 3 sets A again \(line 1 set it first\)/);
    const k = "02" + "ab".repeat(32);
    expect(() => singleQuotedSource(`DOTENV_PUBLIC_KEY="${k}"\nDOTENV_PUBLIC_KEY="${k}"\n`, ".env")).toThrow(/sets DOTENV_PUBLIC_KEY again/);
  });

  it("names a null or non-object server entry in .mcp.json instead of crashing", () => {
    for (const [body, want] of [
      ['{"mcpServers": {"bambu": null}}', /the server "bambu" is null, not an object/],
      ['{"mcpServers": {"other": "x"}}', /the server "other" is string, not an object/],
      ['{"mcpServers": {"bambu": {"env": null}}}', /the server "bambu" has an env that is null/],
      ['{"mcpServers": null}', /mcpServers is null/],
      ["null", /holds null, not an object/],
    ] as [string, RegExp][]) {
      const root = tempDir("bambu-mcp-null-");
      writeFileSync(join(root, ".mcp.json"), body);
      expect(() => loadConfig({ root, env: {} })).toThrow(want);
    }
  });

  it("refuses an empty encrypted: body by name, not as a key problem", () => {
    expect(() => singleQuotedSource('BAMBU_TOKEN="encrypted:"\n', ".env")).toThrow(/BAMBU_TOKEN is `encrypted:` with no ciphertext/);
  });

  it("calls a value planted after encrypted:\" not plain ciphertext, as the commit check does, never empty", () => {
    const read = () => singleQuotedSource('BAMBU_TOKEN="encrypted:"$(touch pwned)\n', ".env");
    expect(read).toThrow(/not plain dotenvx ciphertext/);
    expect(read).not.toThrow(/with no ciphertext/);
  });

  it("reads .env.production with DOTENV_PRIVATE_KEY_PRODUCTION, from .env.keys or the environment", async () => {
    const dir = tempDir("bambu-production-");
    const file = join(dir, ".env.production");
    const opts = { path: file, envKeysFile: join(dir, ".env.keys"), noNative: true, noArmor: true, no1Password: true, noBitwarden: true };
    await dotenvx.set("BAMBU_TOKEN", "tok-prod", opts);
    expect(privkeyName(file)).toBe("DOTENV_PRIVATE_KEY_PRODUCTION");
    expect(readFileSync(join(dir, ".env.keys"), "utf8")).toMatch(/^DOTENV_PRIVATE_KEY_PRODUCTION=/m);
    expect(checkEnvFile(file, {})).toBe(1);
    const key = dotenvx.parse(readFileSync(join(dir, ".env.keys"), "utf8"), { processEnv: {} }).DOTENV_PRIVATE_KEY_PRODUCTION!;
    rmSync(join(dir, ".env.keys"));
    expect(checkEnvFile(file, { DOTENV_PRIVATE_KEY_PRODUCTION: key })).toBe(1);
    // The .env's own name is not the one: dotenvx would not use it for this file either.
    expect(() => checkEnvFile(file, { DOTENV_PRIVATE_KEY: key })).toThrow(/no private key/);
  });

  it("tells no .env.keys apart from a .env.keys without this file's key, and never says > onto one that exists", async () => {
    const dir = await encryptedRepo();
    const keys = join(dir, ".env.keys");
    rmSync(keys);
    let msg = "";
    try { checkEnvFile(join(dir, ".env"), {}); } catch (e) { msg = (e as Error).message; }
    expect(msg).toContain(`no ${keys} and no DOTENV_PRIVATE_KEY in the environment`);
    expect(msg).toContain(`lpass show --notes dotenvx/3d-models > ${keys}`);

    writeFileSync(keys, "DOTENV_PRIVATE_KEY_STAGING=made-up\n");
    msg = "";
    try { checkEnvFile(join(dir, ".env"), {}); } catch (e) { msg = (e as Error).message; }
    expect(msg).toContain(`${keys} has no DOTENV_PRIVATE_KEY line`);
    expect(msg).toContain(">>");
    expect(msg).not.toContain(`> ${keys}`);

    // A key that does not open the file: replace the line, never > onto the file.
    const other = await encryptedRepo();
    const mine = await encryptedRepo();
    copyFileSync(join(other, ".env.keys"), join(mine, ".env.keys"));
    msg = "";
    try { fromDotenv(mine, {}); } catch (e) { msg = (e as Error).message; }
    expect(msg).toMatch(/[A-Z_]+ in .* did not decrypt.*replace the DOTENV_PRIVATE_KEY line/);
    expect(msg).not.toContain(`> ${join(mine, ".env.keys")}`);
  });

  it("names the public key the way dotenvx 2.30.0 does", () => {
    const cases: [string, string][] = [
      [".env", "DOTENV_PUBLIC_KEY"],
      ["/a/b/.env", "DOTENV_PUBLIC_KEY"],
      [".env.production", "DOTENV_PUBLIC_KEY_PRODUCTION"],
      [".env.Production", "DOTENV_PUBLIC_KEY_PRODUCTION"],
      [".env.ci.local", "DOTENV_PUBLIC_KEY_CI_LOCAL"],
      [".env.a.b.c", "DOTENV_PUBLIC_KEY_A_B"],
      [".env1", "DOTENV_PUBLIC_KEY_DEVELOPMENT1"],
      [".env.txt", "DOTENV_PUBLIC_KEY"],
      [".env.staging.txt", "DOTENV_PUBLIC_KEY_STAGING"],
    ];
    for (const [file, name] of cases) expect([file, pubkeyName(file)]).toEqual([file, name]);
  });

  it("reads a whitespace-only line and an indented comment as the commit check does, and refuses a form feed", () => {
    expect(() => singleQuotedSource('A="encrypted:QUJD"\r\n\r\n   \n\t# a note\r\nB=', ".env")).not.toThrow();
    expect(() => singleQuotedSource('A="encrypted:QUJD"\r', ".env")).toThrow(/holds a bare carriage return/);
    expect(() => singleQuotedSource('A="encrypted:QUJD"\f# x\n', ".env")).toThrow(/not plain dotenvx ciphertext/);
  });

  it("never tells the user to run dotenvx on the file it refused", () => {
    for (const src of ['A="$(touch pwned)"\n', 'A="encrypted:"\n']) {
      let msg = "";
      try {
        singleQuotedSource(src, ".env");
      } catch (e) {
        msg = (e as Error).message;
      }
      // Delete the line, read the rest through the safe reader, and only then dotenvx set: another
      // encrypted line could still decrypt to $(, and dotenvx set would run it.
      expect(msg).toMatch(/open '\.env' in an editor and delete line 1\. Then check the rest of the file with `tools\/bambu\/bin\/bambu setup check-env '\.env'`/);
      expect(msg.indexOf("setup check-env")).toBeLessThan(msg.indexOf("dotenvx set"));
      expect(msg).toMatch(/Only when it passes, set the value again/);
      expect(msg).not.toMatch(/re-encrypt with dotenvx|dotenvx (run|get|encrypt)|doctor/);
      // The new value is typed at a hidden prompt, never on the command line (shell history).
      expect(msg).toContain('read -rs v && dotenvx set KEY "$v" -f \'.env\'; unset v');
      expect(msg).not.toMatch(/dotenvx set KEY <value>/);
    }
  });

  it("keeps dotenvx's own -fk note on the public-key line", () => {
    const k = "02" + "ab".repeat(32);
    expect(singleQuotedSource(`DOTENV_PUBLIC_KEY="${k}" # -fk ../.env.keys\nA="encrypted:QUJD"\n`, ".env")).toBe(
      `DOTENV_PUBLIC_KEY='${k}'\nA='encrypted:QUJD'\n`,
    );
  });

  // The cases the commit check (.claude/gates/check_env_encrypted.sh --self-test) also runs, so
  // the two readers cannot drift apart.
  const cases = readFileSync(fileURLToPath(new URL("../../../.claude/gates/env-line-cases.tsv", import.meta.url)), "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => l.split("\t") as [string, "accept" | "reject", string]);
  it("reads the shared line cases", () => expect(cases.length).toBeGreaterThan(20));
  for (const [name, verdict, line] of cases) {
    it(`shared case: ${verdict} ${name} ${line}`, () => {
      const read = () => singleQuotedSource(line + "\n", join("/repo", name));
      if (verdict === "accept") expect(read).not.toThrow();
      else expect(read).toThrow(/is not KEY=encrypted|with no ciphertext|not plain dotenvx ciphertext|holds a bare carriage/);
    });
  }
});
