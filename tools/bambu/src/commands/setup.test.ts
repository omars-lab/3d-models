import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// A config that cannot be read (a .env line refused, a key that does not open it) must come out
// as a failed check or a printed note, never as a crash that hides everything else.
// rootMoved: bambuRepoRoot throws, as it does when bambu's source has been moved.
const rootMoved = vi.hoisted(() => ({ on: false }));
vi.mock("../config.js", async (orig) => {
  const real = await orig<typeof import("../config.js")>();
  return {
  ...real,
  bambuRepoRoot: (...a: Parameters<typeof real.bambuRepoRoot>) => {
    if (rootMoved.on) throw new Error("bambu's source was moved (test).");
    return real.bambuRepoRoot(...a);
  },
  loadConfig: () => {
    throw new Error("/repo/.env line 3 is not KEY=encrypted:<ciphertext> (test)");
  },
  };
});

// No real BambuStudio, ffmpeg or Bambu Connect: their probes are slow and depend on the Mac.
vi.mock("../backends/studio-cli.js", () => ({ probeStudio: async () => ({ found: false }) }));
vi.mock("../log.js", async (orig) => ({
  ...(await orig<typeof import("../log.js")>()),
  runWithTimeout: async () => ({ code: 1, stdout: "", stderr: "", timedOut: false }),
}));
vi.mock("../backends/applescript.js", () => ({ appInstalled: () => false }));

const { printDiscovered, runCheckEnv, runDoctor } = await import("./setup.js");

describe("a printer config that cannot be read", () => {
  it("is the first failed doctor check, with its cause", async () => {
    const checks = await runDoctor({ probeMcp: false });
    expect(checks[0]).toEqual({ name: "printer config read", status: "FAIL", detail: expect.stringContaining("line 3") });
    // Its values are not judged behind the refusal: skipped, saying so, not "missing host".
    for (const name of ["printer config", "model"]) {
      expect(checks.find((c) => c.name === name)).toEqual({ name, status: "WARN", detail: expect.stringMatching(/^skipped: the printer config could not be read/) });
    }
  });

  it("is printed by discover, which still lists the printers it heard", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      expect(() => printDiscovered([{ ip: "10.0.0.9", serial: "S1" } as never], 1000)).not.toThrow();
      const out = log.mock.calls.map((c) => String(c[0])).join("\n");
      expect(out).toContain("could not read the printer config");
      expect(out).toContain("10.0.0.9");
    } finally {
      log.mockRestore();
    }
  });
});

describe("the doctor's .mcp.json check", () => {
  const roots: string[] = [];
  const root = (mcpJson?: string) => {
    const r = mkdtempSync(join(tmpdir(), "bambu-doctor-"));
    roots.push(r);
    if (mcpJson !== undefined) writeFileSync(join(r, ".mcp.json"), mcpJson);
    return r;
  };
  afterEach(() => {
    for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
  });
  const mcpCheck = async (r: string) => (await runDoctor({ probeMcp: false, root: r })).find((c) => c.name === ".mcp.json");

  it("fails on a malformed file, naming it", async () => {
    const r = root("{ not json");
    expect(await mcpCheck(r)).toEqual({ name: ".mcp.json", status: "FAIL", detail: expect.stringContaining(`${join(r, ".mcp.json")} is not valid JSON`) });
  });

  it("reads the file loadConfig reads, not one in the caller's folder", async () => {
    const r = root(); // no .mcp.json in bambu's repo
    const caller = root(JSON.stringify({ mcpServers: { bambu: { env: {} } } }));
    const cwd = process.cwd();
    process.chdir(caller);
    try {
      expect((await mcpCheck(r))?.status).toBe("WARN");
    } finally {
      process.chdir(cwd);
    }
    expect((await mcpCheck(caller))?.status).toBe("PASS");
  });
});

describe("setup mcp and setup printer-pin with a config that cannot be read", () => {
  for (const verb of ["mcp", "printer-pin"]) {
    it(`${verb} reports the refusal in one line and exits 1, with no stack trace`, async () => {
      const { Command } = await import("commander");
      const { registerSetup } = await import("./setup.js");
      const program = new Command().exitOverride();
      registerSetup(program);
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      const before = process.exitCode;
      try {
        await expect(program.parseAsync(["node", "bambu", "setup", verb])).resolves.toBeDefined();
        const out = err.mock.calls.map((c) => String(c[0])).join("\n");
        expect(out).toBe("could not read the printer config: /repo/.env line 3 is not KEY=encrypted:<ciphertext> (test)");
        expect(process.exitCode).toBe(1);
      } finally {
        err.mockRestore();
        process.exitCode = before;
      }
    });
  }
});

describe("setup check-env", () => {
  it("fails loud on a file the user named that is not there", () => {
    const dir = mkdtempSync(join(tmpdir(), "bambu-check-env-"));
    try {
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        expect(runCheckEnv(join(dir, "typo.env"))).toBe(1);
        expect(String(err.mock.calls[0]?.[0])).toMatch(/typo\.env: not found/);
      } finally {
        err.mockRestore();
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reads a named file without looking up the repo root, and says a failed lookup in one line", () => {
    const dir = mkdtempSync(join(tmpdir(), "bambu-check-env-"));
    rootMoved.on = true;
    try {
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        // A named file is judged on its own: "not found", never the root lookup's failure.
        expect(runCheckEnv(join(dir, "typo.env"))).toBe(1);
        expect(String(err.mock.calls[0]?.[0])).toMatch(/typo\.env: not found/);
        expect(runCheckEnv(undefined)).toBe(1);
        expect(String(err.mock.calls[1]?.[0])).toMatch(/could not find this repo's \.env: bambu's source was moved/);
      } finally {
        err.mockRestore();
      }
    } finally {
      rootMoved.on = false;
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("on a named .env that is not there yet, gives the same reason as with no file named", () => {
    const dir = mkdtempSync(join(tmpdir(), "bambu-check-env-"));
    try {
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        // The setup skill runs `bambu setup check-env .env`, naming the file: on a new machine
        // the repo's own .env is not there yet, which is not a typo.
        expect(runCheckEnv(join(dir, ".env"), dir)).toBe(1);
        expect(String(err.mock.calls[0]?.[0])).toMatch(/no \.env here yet, so nothing was checked/);
        expect(String(err.mock.calls[0]?.[0])).not.toMatch(/check the path/);
        err.mockClear();
        // A typo in the name is still "not found".
        expect(runCheckEnv(join(dir, ".evn"), dir)).toBe(1);
        expect(String(err.mock.calls[0]?.[0])).toMatch(/not found\. Fix: check the path/);
        err.mockClear();
        // So is a .env in any folder but the repo's: a typo in the folder, which exists or not,
        // must not read as a new machine (dotenvx set would then make a stray .env there).
        mkdirSync(join(dir, "other"));
        for (const wrong of [join(dir, "nosuch", ".env"), join(dir, "other", ".env")]) {
          expect(runCheckEnv(wrong, dir)).toBe(1);
          expect(String(err.mock.calls[0]?.[0])).toMatch(/not found\. Fix: check the path/);
          err.mockClear();
        }
      } finally {
        err.mockRestore();
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("fails with no file named and no .env, saying why: nothing was checked", () => {
    const dir = mkdtempSync(join(tmpdir(), "bambu-check-env-"));
    try {
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      const out = vi.spyOn(console, "log").mockImplementation(() => {});
      try {
        expect(runCheckEnv(undefined, dir)).toBe(1);
        expect(String(err.mock.calls[0]?.[0])).toMatch(/no \.env here yet, so nothing was checked/);
        expect(out).not.toHaveBeenCalled();
      } finally {
        err.mockRestore();
        out.mockRestore();
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("refuses a file with a line of an unknown shape, naming it, and exits 1", () => {
    const dir = mkdtempSync(join(tmpdir(), "bambu-check-env-"));
    try {
      writeFileSync(join(dir, ".env"), 'A="$(touch pwned)"\n');
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        expect(runCheckEnv(join(dir, ".env"))).toBe(1);
        expect(String(err.mock.calls[0]?.[0])).toMatch(/line 1 is not KEY=encrypted/);
      } finally {
        err.mockRestore();
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
