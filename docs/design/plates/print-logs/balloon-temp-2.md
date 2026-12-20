---
plate: balloon-temp-2
---

# balloon-temp-2 — print log

What the printer said while [balloon-temp-2](../balloon-temp-2.md) printed, one row per change, written by the monitor-print skill's `print_monitor.py`. Rows are only ever added at the end: the plates gate refuses a change to a row already on master. A `finished` row is not a print record; that is written when the pieces are judged.

| Time (UTC) | Event | Layer | Done | What the printer said |
|---|---|---|---|---|
| 2026-12-20 01:29 | sent |  |  | fed #0047bb from AMS 0 · slot 1, 10.17 g by the slice |
| 2026-12-20 01:29 | watching | 0/297 | 0% | RUNNING |
| 2026-12-20 01:44 | progress | 50/297 | 25% | 25% |
| 2026-12-20 01:57 | progress | 120/297 | 50% | 50% |
| 2026-12-20 02:10 | progress | 196/297 | 75% | 75% |
| 2026-12-20 02:24 | finished | 297/297 | 100% | FINISH |
