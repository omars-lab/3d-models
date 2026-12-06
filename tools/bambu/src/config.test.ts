import { describe, expect, it } from "vitest";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import dotenvx from "@dotenvx/dotenvx";
import { fromDotenv, singleQuotedSource } from "./config.js";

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

  it("finds the .env from a subdirectory, as bambu runs from tools/bambu", async () => {
    const dir = await encryptedRepo();
    const sub = join(dir, "tools", "bambu");
    mkdirSync(sub, { recursive: true });
    expect(fromDotenv(sub, {}).host).toBe("10.0.0.9");
  });

  it("leaves a key out rather than pass on a value it could not decrypt", async () => {
    const dir = await encryptedRepo();
    rmSync(join(dir, ".env.keys"));
    expect(fromDotenv(dir, {})).toEqual({});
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

  it("keeps dotenvx's own -fk note on the public-key line", () => {
    expect(singleQuotedSource('DOTENV_PUBLIC_KEY="0a1b" # -fk ../.env.keys\nA="encrypted:QUJD"\n', ".env")).toBe(
      "DOTENV_PUBLIC_KEY='0a1b'\nA='encrypted:QUJD'\n",
    );
  });
});
