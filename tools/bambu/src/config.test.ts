import { afterEach, describe, expect, it, vi } from "vitest";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import dotenvx from "@dotenvx/dotenvx";
import { fileURLToPath } from "node:url";
import { bambuRepoRoot, fromDotenv, loadConfig, pubkeyName, singleQuotedSource } from "./config.js";

// The printer config sat encrypted in the repo .env while every printer command said "Not
// configured", because bambu read only the environment and .mcp.json (2026-09-26).
async function encryptedRepo(): Promise<string> {
  const dir = mkdtempSync(join(tmpdir(), "bambu-config-test-"));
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

  afterEach(() => vi.unstubAllEnvs());

  it("finds this repo's root from its own file by default, and the known path without a .git", () => {
    const here = fileURLToPath(new URL(".", import.meta.url));
    // The default: three folders up from tools/bambu/src, where .git is.
    expect(bambuRepoRoot()).toBe(join(here, "..", "..", ".."));
    expect(existsSync(join(bambuRepoRoot(), ".git"))).toBe(true);
    // No .git above: the known path, three folders up from where it started.
    const bare = mkdtempSync(join(tmpdir(), "bambu-no-git-"));
    const src = join(bare, "tools", "bambu", "src");
    mkdirSync(src, { recursive: true });
    expect(bambuRepoRoot(src)).toBe(join(src, "..", "..", ".."));
  });

  it("reads this repo's own .env, never one above the caller's cwd", async () => {
    // A clean environment: an exported printer key would answer before any .env is read.
    for (const k of ["PRINTER_HOST", "BAMBU_SERIAL", "BAMBU_TOKEN", "BAMBU_MODEL", "SLICER_PATH", "DOTENV_PRIVATE_KEY"]) {
      vi.stubEnv(k, "");
    }
    // Another repo's .env, with a line our reader refuses, must not reach loadConfig.
    const other = mkdtempSync(join(tmpdir(), "bambu-other-repo-"));
    writeFileSync(join(other, ".env"), 'PRINTER_HOST="$(touch pwned)"\n');
    mkdirSync(join(other, "sub"));
    const ownRoot = mkdtempSync(join(tmpdir(), "bambu-own-root-"));
    expect(() => loadConfig(join(other, "sub"), ownRoot)).not.toThrow();
    expect(loadConfig(join(other, "sub"), ownRoot)).toEqual({ source: "none" });
  });

  it("with no key at all, says so on stderr and reads nothing", async () => {
    const dir = await encryptedRepo();
    rmSync(join(dir, ".env.keys"));
    expect(fromDotenv(dir, {})).toEqual({});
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
  });

  it("refuses an empty encrypted: body by name, not as a key problem", () => {
    expect(() => singleQuotedSource('BAMBU_TOKEN="encrypted:"\n', ".env")).toThrow(/BAMBU_TOKEN is `encrypted:` with no ciphertext/);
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
      else expect(read).toThrow(/is not KEY=encrypted|with no ciphertext|holds a bare carriage/);
    });
  }
});
