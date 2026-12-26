#!/usr/bin/env python3
"""reach_check.py: a tall piece that reaches far past what holds it to the bed tips over.

balloon-names-1 (2026-12-20): the standing foil-balloon Y fell over about 71% of the way up and
printed the rest of itself into the air. On the first layer it touched the bed with its stem alone,
13.1 x 9.8 mm, and its arms reach 17.3 mm past that. The seven letters that finished reach 7.8 mm
at most past their first layer. ball-1 (2026-11-09, "Ball good.") stands on a 7 mm
foot too, but its first layer, with tree supports and the slicer's automatic brim, is 44 x 44 mm.

So the foot is read from the sliced G-code, not the mesh: everything the first layer lays down for
the piece (its walls, support bases, brim). The reach is the most the piece, seen from above, sticks
out past that foot on any side. A piece taller than --min-height whose reach is over --max-reach
fails.

The limit is 13 mm. balloon-y-1 (2026-12-20, the Y alone with a 5 mm brim, reach 12.5) stood to the
top, and the Y with no brim fell at 17.3. That is two readings on one letter: the check catches the
case we saw, and it is not a proof that a piece under the limit stands.

    python3 .claude/skills/send-plate/scripts/reach_check.py <plate.3mf> [--max-reach 13] [--min-height 20] [--all]
    python3 .claude/skills/send-plate/scripts/reach_check.py --self-test

Exit 0: every piece passes. Exit 1: a piece fails, one line each with what to do. Exit 2: the
plate could not be read.
"""
import argparse
import math
import re
import sys
import zipfile
from pathlib import Path

ROOT = next(p for p in Path(__file__).resolve().parents if (p / "tools" / "plate_mesh.py").exists())
sys.path.insert(0, str(ROOT / "tools"))
# plate_mesh, not print_review: print_review imports Pillow at its top, and this check needs only the
# geometry, so it must run under a Python with no Pillow (garland-lana-yara's send, 2026-12-24).
from plate_mesh import plate_objects  # noqa: E402

MOVE = re.compile(r"^G[0123]\b")


def hull(points):
    """The convex hull of (x, y) points, counter-clockwise (Andrew's monotone chain)."""
    pts = sorted(set(points))
    if len(pts) < 3:
        return pts

    def cross(o, p, q):
        return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
    lower, upper = [], []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def outside(ring, p):
    """How far p lies outside the counter-clockwise convex ring (0 when inside)."""
    worst = 0.0
    for i, a in enumerate(ring):
        b = ring[(i + 1) % len(ring)]
        ex, ey = b[0] - a[0], b[1] - a[1]
        length = math.hypot(ex, ey) or 1.0
        worst = max(worst, (ey * (p[0] - a[0]) - ex * (p[1] - a[1])) / length)
    return worst


def first_layer_feet(gcode):
    """[[(x, y)]] the extruding points of each piece label on the first layer (one list when the
    plate has no labels): walls, support and brim alike."""
    i = gcode.index("; Z_HEIGHT:")
    j = gcode.find("; Z_HEIGHT:", i + 1)
    labelled = "; start printing object" in gcode
    obj = None if labelled else "only"
    x = y = None
    pts = {}
    for line in gcode[i:j if j > 0 else None].splitlines():
        m = re.match(r"; start printing object, unique label id: (\d+)", line)
        if m:
            obj = m.group(1)
            continue
        if line.startswith("; stop printing object"):
            obj = None
            continue
        if not MOVE.match(line):
            continue
        mx = re.search(r"X(-?[\d.]+)", line)
        my = re.search(r"Y(-?[\d.]+)", line)
        x = float(mx.group(1)) if mx else x
        y = float(my.group(1)) if my else y
        if obj and x is not None and y is not None and re.search(r" E[\d.]+", line):
            pts.setdefault(obj, []).append((x, y))
    return list(pts.values())


def measure(zf):
    """[(object id, (height, foot width x, foot width y, reach))] for every piece on the plate.
    The reach is the farthest any point of the piece, seen from above, lies outside the convex
    outline of its first layer, so it does not depend on how the piece is turned."""
    names = [n for n in zf.namelist() if re.fullmatch(r"Metadata/plate_\d+\.gcode", n)]
    if not names:
        raise ValueError("the plate holds no sliced G-code; slice it again")
    feet = [hull(f) for f in first_layer_feet(zf.read(names[0]).decode())]
    out = []
    for oid, tris in plate_objects(zf, with_z=True):
        if not tris:
            continue
        zs = [p[2] for t in tris for p in t]
        top = {(round(p[0], 1), round(p[1], 1)) for t in tris for p in t}
        ring = hull(top)
        box = (min(p[0] for p in ring), max(p[0] for p in ring), min(p[1] for p in ring), max(p[1] for p in ring))
        # The piece's foot is every first-layer outline whose centre sits inside the piece's top view.
        mine = [f for f in feet if f and outside(ring, (sum(p[0] for p in f) / len(f), sum(p[1] for p in f) / len(f))) == 0]
        if not mine:
            raise ValueError(f"object {oid}: no first-layer extrusion found under it")
        foot = hull([p for f in mine for p in f])
        reach = max(outside(foot, p) for p in ring)
        fx = [p[0] for p in foot]
        fy = [p[1] for p in foot]
        out.append((oid, (max(zs) - min(zs), max(fx) - min(fx), max(fy) - min(fy), reach)))
    return out


def check(pieces, max_reach, min_height):
    """[(object id, line)] for every piece that fails."""
    bad = []
    for oid, (height, wx, wy, reach) in pieces:
        if height > min_height and reach > max_reach:
            bad.append((oid, f"object {oid}: {height:.1f} mm tall, foot {wx:.1f} x {wy:.1f} mm, reaches "
                             f"{reach:.1f} mm past it on the first layer (supports and brim counted) — over {max_reach:g} mm. "
                             f"Widen the brim by at least {reach - max_reach:.0f} mm, or lay the piece down"))
    return bad


def self_test():
    stood = [("A", (47.6, 39.5, 19.5, 5.7)), ("L", (47.6, 26.8, 12.5, 7.8)), ("ball", (39.3, 44.2, 44.2, 0.0))]
    fell = [("Y", (47.6, 13.1, 9.8, 17.3))]
    braced = [("Y, 5 mm brim (balloon-y-1, stood)", (47.6, 20.1, 20.1, 12.5))]
    flat = [("coaster", (4.0, 90.0, 90.0, 0.0)), ("tall-flat-overhang", (15.0, 10.0, 10.0, 30.0))]
    assert check(stood, 13, 20) == [], "PASS case: the letters that stood must pass"
    assert [o for o, _ in check(fell, 13, 20)] == ["Y"], "FAIL case: the Y that fell must fail"
    assert check(braced, 13, 20) == [], "the Y with the 5 mm brim that stood must pass"
    assert check(flat, 13, 20) == [], "pieces under the height limit are not checked"
    real = ROOT / "build" / "plates" / "balloon-names-1.plate.3mf"
    if real.exists():  # the plate the rule came from, when this checkout has its slice
        bad = [o for o, _ in check(measure(zipfile.ZipFile(real)), 13, 20)]
        assert len(bad) == 1, f"balloon-names-1: expected only the Y to fail, got {bad}"
    # The send runs this check with whatever python3 is first on PATH, which may have no Pillow
    # (garland-lana-yara, 2026-12-24). Nothing it imports may load PIL.
    assert "PIL" not in sys.modules, "the reach check loaded Pillow; it must run under a Python without it"
    print("reach_check self-test: ok (stood pass, fell fails, a wide brim cures it, short pieces skipped, no Pillow)")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("plate", nargs="?")
    ap.add_argument("--max-reach", type=float, default=13.0)
    ap.add_argument("--min-height", type=float, default=20.0)
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--all", action="store_true", help="print every piece, not only failures")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.plate:
        ap.error("give a sliced plate (.3mf)")
    try:
        pieces = measure(zipfile.ZipFile(a.plate))
    except Exception as e:  # noqa: BLE001 — any unreadable plate is exit 2, named
        print(f"reach_check: could not read {a.plate}: {e}", file=sys.stderr)
        sys.exit(2)
    if a.all:
        for oid, (h, wx, wy, r) in pieces:
            print(f"object {oid}: height {h:.1f}, first-layer foot {wx:.1f} x {wy:.1f}, reach {r:.1f}")
    bad = check(pieces, a.max_reach, a.min_height)
    for _, line in bad:
        print(line)
    if bad:
        sys.exit(1)
    print(f"reach: {len(pieces)} piece(s), none taller than {a.min_height:g} mm reaches more than {a.max_reach:g} mm past its first layer")


if __name__ == "__main__":
    main()
