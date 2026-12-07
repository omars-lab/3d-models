import { describe, expect, it, vi } from "vitest";

// A config that cannot be read (a .env line refused, a key that does not open it) must come out
// as a failed check or a printed note, never as a crash that hides everything else.
vi.mock("../config.js", async (orig) => ({
  ...(await orig<typeof import("../config.js")>()),
  loadConfig: () => {
    throw new Error("/repo/.env line 3 is not KEY=encrypted:<ciphertext> (test)");
  },
}));

// No real BambuStudio, ffmpeg or Bambu Connect: their probes are slow and depend on the Mac.
vi.mock("../backends/studio-cli.js", () => ({ probeStudio: async () => ({ found: false }) }));
vi.mock("../log.js", async (orig) => ({
  ...(await orig<typeof import("../log.js")>()),
  runWithTimeout: async () => ({ code: 1, stdout: "", stderr: "", timedOut: false }),
}));
vi.mock("../backends/applescript.js", () => ({ appInstalled: () => false }));

const { printDiscovered, runDoctor } = await import("./setup.js");

describe("a printer config that cannot be read", () => {
  it("is the first failed doctor check, with its cause", async () => {
    const checks = await runDoctor({ probeMcp: false });
    expect(checks[0]).toEqual({ name: "printer config read", status: "FAIL", detail: expect.stringContaining("line 3") });
    expect(checks.find((c) => c.name === "printer config")?.status).toBe("FAIL");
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
