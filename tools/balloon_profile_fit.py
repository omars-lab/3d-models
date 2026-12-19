#!/usr/bin/env python3
"""Fit candidate "puff" profiles to the measured foil-balloon letter profile.

What it does: the bought standing balloon letters were measured as a median
half-depth z at each distance d in from the glyph outline (front view). This
script asks which profile formula z(d) can stay inside those measured bands,
for both the narrowest and the widest stroke at once (half-width 14 and 23 mm).
It prints one ev= line per candidate with its best parameters and how far it
leaves the bands. It reads no mesh and writes no file.

Why: docs/design/balloon-letters-b.md picks the profile from this test.
Run:  python3 tools/balloon_profile_fit.py
Needs: numpy only.
"""
from __future__ import annotations

import itertools
import sys

import numpy as np

# Measured bands (median half-depth, mm) handed over 2026-12-19; see
# docs/research/balloon-letters-b.md "Measured target". Plateau 14-15.5 mm.
D = np.array([0.0, 0.5, 1.0, 2.0, 3.0, 4.0, 6.0])
LO = np.array([2.6, 5.4, 6.7, 8.4, 9.8, 11.0, 12.6])
HI = np.array([3.8, 6.8, 8.1, 10.1, 11.6, 12.8, 14.2])
PLATEAU = (14.0, 15.5)
HALF_WIDTHS = (14.0, 23.0)  # narrowest and widest measured stroke half-width


def margin(z: np.ndarray, lo: np.ndarray, hi: np.ndarray) -> float:
    """Smallest distance (mm) from any sample to the nearer edge of its band.

    Positive: every sample is inside its band by at least this much.
    Negative: some sample is outside its band by this much.
    """
    return float(np.min(np.minimum(z - lo, hi - z)))


def score(profile, params) -> float:
    """Worst margin over BOTH half-widths at once, the centre plateau included.

    An aggregate cannot vouch for every stroke, so the narrowest and the widest
    stroke are each held to every band; the score is the worse of the two.
    """
    worst = float("inf")
    for w in HALF_WIDTHS:
        z = profile(np.minimum(D, w), w, *params)
        zc = profile(np.array([w]), w, *params)
        worst = min(worst, margin(z, LO, HI),
                    margin(zc, np.array([PLATEAU[0]]), np.array([PLATEAU[1]])))
    return worst


def baran(d, w, k):
    # Baran-Lehtinen sqrt-Poisson on a strip of half-width w: z = k*sqrt(2(2wd - d^2)).
    return k * np.sqrt(np.maximum(2 * (2 * w * d - d * d), 0))


def baran_z0(d, w, k, z0):
    # Same, but starting from a seam-band half-height z0 at the outline.
    return np.sqrt(z0 * z0 + (k * k) * 2 * np.maximum(2 * w * d - d * d, 0))


def sqrt_cap(d, w, z0, h, a):
    u = np.minimum(d / a, 1.0)
    return z0 + (h - z0) * np.sqrt(u)


def smooth_cap(d, w, z0, h, a, p):
    # sqrt(1-(1-u)^p): starts like sqrt(p*u), reaches the plateau with zero slope.
    u = np.minimum(d / a, 1.0)
    return z0 + (h - z0) * np.sqrt(1 - (1 - u) ** p)


def quarter_ellipse(d, w, z0, h, a):
    # The pillow profile proposed in docs/research/coaster-bubble-lettering.md (p = 2).
    return smooth_cap(d, w, z0, h, a, 2.0)


CANDIDATES = {
    "baran_sqrt_poisson": (baran, [np.linspace(0.3, 1.2, 181)]),
    "baran_with_seam_z0": (baran_z0, [np.linspace(0.3, 1.2, 91), np.linspace(2.6, 3.8, 13)]),
    "quarter_ellipse": (quarter_ellipse, [np.linspace(2.6, 3.8, 13), np.linspace(14, 15.5, 16),
                                          np.linspace(2, 14, 61)]),
    "sqrt_cap": (sqrt_cap, [np.linspace(2.6, 3.8, 13), np.linspace(14, 15.5, 16),
                            np.linspace(2, 14, 61)]),
    "smooth_cap": (smooth_cap, [np.linspace(2.6, 3.8, 7), np.linspace(14, 15.5, 7),
                                np.linspace(4, 14, 51), np.linspace(1.5, 6, 19)]),
}


# The start values tools/balloon_letter_poc.py ships (z0, H, a, p).
POC_START = (3.2, 14.75, 9.0, 1.5)


def best_fit(fn, grids):
    best = (float("-inf"), None)
    for params in itertools.product(*grids):
        s = score(fn, params)
        if s > best[0]:
            best = (s, params)
    return best


def main() -> int:
    global HALF_WIDTHS
    for name, (fn, grids) in CANDIDATES.items():
        s, params = best_fit(fn, grids)
        shown = " ".join(f"{v:.3f}" for v in params)
        curve = fn(D, HALF_WIDTHS[0], *params)
        print(f"ev=fit candidate={name} worst_margin_mm={s:.2f} "
              f"inside_bands={'yes' if s >= 0 else 'no'} params=[{shown}] "
              f"z_at_d(w=14)=[{' '.join(f'{v:.1f}' for v in curve)}]")
    # The values the proof of concept ships, scored the same way.
    print(f"ev=score candidate=smooth_cap_poc_start params={list(POC_START)} "
          f"worst_margin_mm={score(smooth_cap, POC_START):.2f}")
    # Poisson with a seam offset, one stroke width at a time: does any single width fit?
    both = HALF_WIDTHS
    for w in both:
        HALF_WIDTHS = (w,)
        s, params = best_fit(*CANDIDATES["baran_with_seam_z0"])
        print(f"ev=fit_one_width candidate=baran_with_seam_z0 half_width={w} "
              f"worst_margin_mm={s:.2f} params=[{' '.join(f'{v:.3f}' for v in params)}]")
    HALF_WIDTHS = both
    return 0


if __name__ == "__main__":
    sys.exit(main())
