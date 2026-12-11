import { describe, expect, it } from "vitest";
import { MqttBackend } from "./mqtt.js";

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
    await expect(b.requestStatus(20, 300)).rejects.toThrow(/no full report/);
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
