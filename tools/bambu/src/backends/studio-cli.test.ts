import { describe, expect, it, vi } from "vitest";

// A config that cannot be read: every loadConfig() throws the same refusal.
vi.mock("../config.js", () => ({
  loadConfig: () => {
    throw new Error("made-up refusal of line 3");
  },
}));

import { locateStudio } from "./studio-cli.js";

describe("locateStudio", () => {
  it("says a config refusal once per run, however often it looks for the slicer", () => {
    const err = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    try {
      locateStudio();
      locateStudio();
      locateStudio();
      const said = err.mock.calls.filter((c) => String(c[0]).includes("ev=config_unreadable"));
      expect(said).toHaveLength(1);
      expect(String(said[0]?.[0])).toContain("made-up refusal of line 3");
    } finally {
      err.mockRestore();
    }
  });
});
