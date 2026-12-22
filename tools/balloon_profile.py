#!/usr/bin/env python3
"""Balloon-letter puff profile: proof of concept (researcher A, 2026-12-19).

What it does: reads one glyph outline (an SVG that OpenSCAD's text() exported),
scales it to a target height, and builds two candidate half-depth maps over it:

  sdf     half-depth = a function of the distance in from the outline (a pillow
          profile with a flat top), the approach docs/design/balloon-letters-a.md
          recommends;
  poisson half-depth = k * sqrt(h), where h solves the Poisson equation
          lap(h) = -4 with h = 0 on the outline (Baran and Lehtinen 2009, the
          inflation Monster Mash also uses), plus the same seam offset.

For each it prints the median half-depth at the distances where the bought
standing letters were measured, beside the measured ranges, and a PASS/FAIL per
distance. It writes no mesh: it checks the shape of the puff, nothing else.

Why: to see which inflation rule reproduces the measured "steep edge, flat
middle" profile before we build a mesher. numpy only (no scipy), PIL optional
for a picture.

Run:
  OpenSCAD -o L.svg L.scad          # L.scad: use <Fredoka.ttf> text("L", size=80, font="Fredoka");
  python3 tools/balloon_profile.py L.svg --height 86.6 [--png out.png]
"""
import argparse
import re
import sys

import numpy as np

# Measured median half-depth (mm) vs distance in from the outline (mm), the bought
# standing letters, front view: (distance, low, high). From the brief, 2026-12-19.
MEASURED = [(0.0, 2.6, 3.8), (0.5, 5.4, 6.8), (1.0, 6.7, 8.1), (2.0, 8.4, 10.1),
            (3.0, 9.8, 11.6), (4.0, 11.0, 12.8), (6.0, 12.6, 14.2)]
PLATEAU = (14.0, 15.5)  # far from the outline, toward the stroke centre
TOL = 0.5  # mm of slack outside each measured range before a FAIL


def log(ev, **kv):
    print("ev=%s %s" % (ev, " ".join("%s=%s" % (k, v) for k, v in kv.items())), flush=True)


def read_svg_contours(path):
    """OpenSCAD writes each contour as 'M x,y L x,y ... Z' inside one path d."""
    text = open(path).read()
    d = " ".join(re.findall(r'd="([^"]+)"', text, flags=re.S))
    contours = []
    for chunk in re.split(r"M", d)[1:]:
        pts = re.findall(r"(-?[\d.eE+-]+),(-?[\d.eE+-]+)", chunk)
        if len(pts) >= 3:
            contours.append(np.array([[float(x), -float(y)] for x, y in pts]))
    if not contours:
        log("svg_failed", path=path, msg='"no contours found"')
        sys.exit(1)
    return contours


def grid_for(contours, height, step):
    allp = np.vstack(contours)
    lo, hi = allp.min(0), allp.max(0)
    s = height / (hi[1] - lo[1])
    contours = [(c - lo) * s for c in contours]
    w, h = (hi - lo) * s
    pad = 2.0
    xs = np.arange(-pad, w + pad, step)
    ys = np.arange(-pad, h + pad, step)
    X, Y = np.meshgrid(xs, ys)
    return contours, X, Y, (w, h)


def inside_and_distance(contours, X, Y):
    """Even-odd inside test and exact unsigned distance to the outline segments."""
    P = np.stack([X.ravel(), Y.ravel()], 1)
    inside = np.zeros(len(P), bool)
    dist = np.full(len(P), np.inf)
    for c in contours:
        a, b = c, np.roll(c, -1, 0)
        for i0 in range(0, len(a), 64):  # chunk the segments to bound memory
            A, B = a[i0:i0 + 64], b[i0:i0 + 64]
            px, py = P[:, :1], P[:, 1:]
            ax, ay, bx, by = A[:, 0], A[:, 1], B[:, 0], B[:, 1]
            cond = (ay > py) != (by > py)
            xint = ax + (py - ay) * (bx - ax) / np.where(by - ay == 0, 1e-12, by - ay)
            inside ^= (np.sum(cond & (px < xint), 1) % 2).astype(bool)
            ex, ey = bx - ax, by - ay
            t = np.clip(((px - ax) * ex + (py - ay) * ey) / np.maximum(ex * ex + ey * ey, 1e-12), 0, 1)
            dd = np.hypot(px - (ax + t * ex), py - (ay + t * ey)).min(1)
            dist = np.minimum(dist, dd)
    return inside.reshape(X.shape), dist.reshape(X.shape)


def sdf_profile(d, z_edge, z_top, reach, n):
    """Superellipse rise from z_edge at the outline to a flat z_top at `reach` mm in."""
    t = np.clip(d / reach, 0, 1)
    return z_edge + (z_top - z_edge) * (1 - (1 - t) ** n) ** (1 / n)


def poisson_h(inside, step, iters=4000):
    """Solve lap(h) = -4, h = 0 outside, by conjugate gradients on the 5-point stencil."""
    def A(u):
        u = u * inside
        lap = (np.roll(u, 1, 0) + np.roll(u, -1, 0) + np.roll(u, 1, 1) + np.roll(u, -1, 1) - 4 * u)
        return -(lap / step ** 2) * inside
    b = 4.0 * inside
    x = np.zeros_like(b)
    r = b - A(x)
    p = r.copy()
    rs = (r * r).sum()
    for _ in range(iters):
        Ap = A(p)
        alpha = rs / (p * Ap).sum()
        x += alpha * p
        r -= alpha * Ap
        rn = (r * r).sum()
        if np.sqrt(rn) < 1e-6 * np.sqrt((b * b).sum()):
            break
        p = r + (rn / rs) * p
        rs = rn
    return np.maximum(x, 0)


def report(name, z, d, inside):
    fails = 0
    rows = []
    for dm, lo, hi in MEASURED:
        sel = inside & (np.abs(d - dm) <= 0.125)
        med = float(np.median(z[sel])) if sel.any() else float("nan")
        ok = lo - TOL <= med <= hi + TOL
        if dm == 0.0:  # vertical tangent at the outline: this row depends on the bin, not the rule
            rows.append("d=0.0 med=%.2f want=%.1f..%.1f INFO (not scored)" % (med, lo, hi))
            continue
        fails += not ok
        rows.append("d=%.1f med=%.2f want=%.1f..%.1f %s" % (dm, med, lo, hi, "PASS" if ok else "FAIL"))
    far = inside & (d >= 0.6 * d[inside].max())
    med = float(np.median(z[far]))
    ok = PLATEAU[0] - TOL <= med <= PLATEAU[1] + TOL
    fails += not ok
    rows.append("centre med=%.2f want=%.1f..%.1f %s" % (med, PLATEAU[0], PLATEAU[1], "PASS" if ok else "FAIL"))
    # Crease check: a ridge line where the surface slope jumps (the medial-axis
    # crease Baran and Lehtinen name for distance-based inflation). Second
    # difference of depth across one cell, inside cells at least 2 mm from the edge.
    gy, gx = np.gradient(z)
    jump = np.hypot(*np.gradient(gx)) + np.hypot(*np.gradient(gy))
    core = inside & (d >= 2.0)
    rows.append("max slope jump (2 mm+ in) = %.3f mm/cell^2" % float(jump[core].max()))
    for r in rows:
        print("  %s: %s" % (name, r))
    log("profile_checked", rule=name, fails=fails)
    return fails


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("svg")
    ap.add_argument("--height", type=float, default=86.6)
    ap.add_argument("--step", type=float, default=0.25)
    ap.add_argument("--z-edge", type=float, default=2.4)
    ap.add_argument("--z-top", type=float, default=14.75)
    ap.add_argument("--reach", type=float, default=12.0)
    ap.add_argument("--n", type=float, default=2.0)
    ap.add_argument("--poisson-k", type=float, help="fixed scale for sqrt(h); default fits the plateau per glyph")
    ap.add_argument("--png")
    a = ap.parse_args()
    contours, X, Y, (w, h) = grid_for(read_svg_contours(a.svg), a.height, a.step)
    log("glyph_read", contours=len(contours), width_mm="%.1f" % w, height_mm="%.1f" % h)
    inside, d = inside_and_distance(contours, X, Y)
    log("distance_done", max_half_width_mm="%.2f" % d[inside].max(), cells=int(inside.sum()))
    z_sdf = np.where(inside, sdf_profile(d, a.z_edge, a.z_top, a.reach, a.n), 0)
    hp = poisson_h(inside, a.step)
    root = np.sqrt(hp)
    far = inside & (d >= 0.6 * d[inside].max())
    k = a.poisson_k or (a.z_top - a.z_edge) / np.median(root[far])
    log("poisson_scale", k="%.3f" % k, fitted=int(not a.poisson_k))
    z_poi = np.where(inside, a.z_edge + k * root, 0)
    f1 = report("sdf", z_sdf, d, inside)
    f2 = report("poisson", z_poi, d, inside)
    if a.png:
        from PIL import Image
        img = (np.clip(z_sdf / a.z_top, 0, 1) * 255).astype(np.uint8)[::-1]
        Image.fromarray(img).save(a.png)
        log("png_written", path=a.png)
    log("done", sdf_fails=f1, poisson_fails=f2)


if __name__ == "__main__":
    main()
