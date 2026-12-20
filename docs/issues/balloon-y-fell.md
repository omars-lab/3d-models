---
date: 2026-12-20
---

# The balloon Y fell: a small foot, no brim, and a check for it

**2026-12-20, balloon-names-1.** YARA and LANA, eight standing foil-balloon letters at 55% in silk.
The YARA Y fell over between 06:50 and 07:01 UTC, about 71% of the way up, and the printer laid the
rest of it into the air as spaghetti. The tangle pressed on the YARA A beside it. The other seven
letters finished. The X2D did not pause on its own.

## What the evidence shows

Measured on the slice (`send-plate/scripts/reach_check.py --all`), from the first layer of the G-code,
supports and brim counted:

| Piece | First layer under it | Reach past it | Result |
|---|---|---|---|
| The four As, L, R, N | 13 to 40 mm wide | 4.4 to 7.8 mm | stood |
| The Y | 13.1 x 9.8 mm (its stem) | 17.3 mm | fell |
| ball-1's ball (2026-11-09) | 44.2 x 44.2 mm (tree supports and an automatic brim) | 0 mm | stood |

- **Static tipping does not explain it.** From the mesh, all eight letters stand at a tip angle of 11.7
  to 18.4 degrees, the Y inside that range. What sets the Y apart is the arm far out over a small foot:
  a bump from the nozzle or a swaying support far out on the arm levers the stem off the bed.
- **The settings turned off the fix.** The foil-balloon preset carried `brim_type: no_brim` from the
  maker's project. The X2D's stock is `auto_brim`. Sliced again with the stock value, the slicer brims
  the Y and the L on the same plate by itself (the Y's reach drops to 12.5 mm). It gives the Y alone on
  its own plate no brim, so the stock value is not enough on its own.
- **Temperature is not the cause.** Omar saw no difference between 230 and 235 °C on the test As.
- **Stronger tree supports change nothing here.** `tree_strong` and `tree_hybrid` sliced to the same
  minutes and grams as the default; normal (grid) supports add 4 minutes and 2 g and mark the silk.

## What changed

1. **A plate check, `reach`** (`.claude/skills/send-plate/plate-checks.yaml`): every send refuses a
   piece taller than 20 mm that reaches more than 10 mm past its first layer. It caught the Y on the
   real slice and passes the other 65 sliced plates in the checkout that could be read.
2. **The foil-balloon preset drops `no_brim`**, so the X2D's stock automatic brim applies again.
3. **balloon-y-1** reprints the Y alone with a 5 mm brim (reach 12.5 mm). It went out before the check
   existed, and the check would now refuse it.

## Open

The 10 mm limit rests on one fall in eight letters. balloon-y-1's result is the next reading: if the Y
with reach 12.5 stands, the limit can rise; if it falls, a 10 mm brim (reach about 7.5) is the reprint.
