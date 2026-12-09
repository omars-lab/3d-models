import { describe, expect, it, vi } from "vitest";

// A config that cannot be read: loadConfig() throws refusal.msg (or reads cleanly when it is "").
const refusal = vi.hoisted(() => ({ msg: "made-up refusal of line 3" }));
vi.mock("../config.js", () => ({
  loadConfig: () => {
    if (refusal.msg === "") return { slicerPath: undefined };
    throw new Error(refusal.msg);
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

  it("says a refusal again when it comes back after the config read cleanly", () => {
    const err = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    try {
      refusal.msg = "made-up refusal of line 9";
      locateStudio();
      refusal.msg = "";
      locateStudio();
      refusal.msg = "made-up refusal of line 9";
      locateStudio();
      const said = err.mock.calls.filter((c) => String(c[0]).includes("line 9"));
      expect(said).toHaveLength(2);
    } finally {
      refusal.msg = "made-up refusal of line 3";
      err.mockRestore();
    }
  });

  it("says a different refusal too, each once", () => {
    const err = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    try {
      refusal.msg = "made-up refusal of line 7";
      locateStudio();
      locateStudio();
      const said = err.mock.calls.filter((c) => String(c[0]).includes("ev=config_unreadable"));
      expect(said).toHaveLength(1);
      expect(String(said[0]?.[0])).toContain("line 7");
    } finally {
      refusal.msg = "made-up refusal of line 3";
      err.mockRestore();
    }
  });
});
