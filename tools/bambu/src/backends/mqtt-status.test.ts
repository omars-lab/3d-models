import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isFullReport, MqttBackend } from "./mqtt.js";

// requestStatus asks for a full report (pushall) and must return one. Returning after a fixed wait
// gave back only the printer's small updates when the full report was slow: no state, no job name,
// and the print monitor read that as the printer moving on (brick-figures-4, 2026-12-11).

const CONFIG = { host: "printer.test", serial: "SERIAL", token: "token" };

/** A backend whose "client" answers each publish with the given reports, after the given delays. */
function backend(replies: Array<{ afterMs: number; report: Record<string, unknown> }>): MqttBackend {
  const b = new MqttBackend(CONFIG as never);
  const client = {
    publish(_topic: string, _msg: string, cb: (err?: Error) => void) {
      cb();
      for (const r of replies) setTimeout(() => b.onReport({ print: r.report }), r.afterMs);
    },
  };
  (b as unknown as { client: unknown }).client = client;
  return b;
}

describe("requestStatus", () => {
  it("waits past the settle for the full report when only small updates came first", async () => {
    const b = backend([
      { afterMs: 5, report: { nozzle_temper: 220 } },
      { afterMs: 80, report: { gcode_state: "RUNNING", subtask_name: "plate.plate", layer_num: 7 } },
    ]);
    const s = await b.requestStatus(20, 2000);
    expect(s.gcode_state).toBe("RUNNING");
    expect(s.subtask_name).toBe("plate.plate");
    expect(s.nozzle_temper).toBe(220);
  });

  it("fails loudly when no full report comes, rather than return a partial status", async () => {
    const b = backend([{ afterMs: 5, report: { nozzle_temper: 220 } }]);
    await expect(b.requestStatus(20, 300)).rejects.toThrow(/no full report.*only small updates came/);
  });

  it("says nothing came at all when the printer sent nothing, not that small updates came", async () => {
    const b = backend([]);
    await expect(b.requestStatus(20, 300)).rejects.toThrow(/no full report.*nothing came at all/);
  });

  it("fails at once when the connection closes mid-wait, rather than at the timeout", async () => {
    const b = backend([]);
    setTimeout(() => {
      ((b as unknown as { client: { connected?: boolean } }).client).connected = false;
    }, 30);
    const started = Date.now();
    await expect(b.requestStatus(20, 5000)).rejects.toThrow(/connection to the printer closed/);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it("fails at once when the connection closed before the ask, rather than hang at the publish", async () => {
    const b = backend([]);
    ((b as unknown as { client: { connected?: boolean } }).client).connected = false;
    await expect(b.requestStatus(20, 5000)).rejects.toThrow(/connection to the printer closed/);
  });

  it("does not take a small state-change push (a state, no job name) for the full report", async () => {
    const b = backend([
      { afterMs: 5, report: { gcode_state: "PAUSE" } },
      { afterMs: 80, report: { gcode_state: "PAUSE", subtask_name: "plate.plate", layer_num: 7 } },
    ]);
    const started = Date.now();
    const s = await b.requestStatus(20, 2000);
    expect(Date.now() - started).toBeGreaterThanOrEqual(70);
    expect(s.subtask_name).toBe("plate.plate");
  });

  it("counts a real X2D full report as full: its fields carry both markers", () => {
    const keys = JSON.parse(readFileSync(new URL("./fixtures-x2d-full-report-keys.json", import.meta.url), "utf8")) as string[];
    expect(keys.length).toBe(99);
    const report = Object.fromEntries(keys.map((k) => [k, k === "subtask_name" ? "" : 0]));
    expect(isFullReport(report)).toBe(true);
    expect(isFullReport({ gcode_state: "PAUSE" })).toBe(false);
  });

  it("counts the X2D's full report after a print as full too: the same fields, job name kept", () => {
    const keys = JSON.parse(readFileSync(new URL("./fixtures-x2d-finish-report-keys.json", import.meta.url), "utf8")) as string[];
    expect(keys).toContain("subtask_name");
    expect(isFullReport(Object.fromEntries(keys.map((k) => [k, 0])))).toBe(true);
  });

  it("lays a small update over the last full report: only the fields it carries change", () => {
    const b = new MqttBackend(CONFIG as never);
    b.onReport({ print: { gcode_state: "RUNNING", subtask_name: "plate.plate", layer_num: 7, mc_percent: 12 } });
    b.onReport({ print: { mc_percent: 13 } });
    expect(b.getCachedStatus()).toMatchObject({
      gcode_state: "RUNNING",
      subtask_name: "plate.plate",
      layer_num: 7,
      mc_percent: 13,
    });
  });
});
