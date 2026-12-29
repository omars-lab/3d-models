#!/usr/bin/env python3
"""Proof of concept: one standing foil-balloon letter "L" from our own outline and formula.

What it does:
  1. Draws an "L" outline of our own (a rounded polygon, no font, no bought mesh).
  2. Works out, for every point of a 2D grid, its distance d in from the outline
     and the arc length s of the nearest outline point.
  3. Builds a 3D field: the puff surface |z| = Z(d) (the "smooth cap" profile that
     tools/balloon_profile_fit.py fits to the measured bands), soft wrinkle bands
     along the outline, a crimped seam bead round the middle, and a flat foot cut.
  4. Turns the field into a closed mesh with marching cubes (scikit-image) and
     writes a binary STL.
  5. Checks the mesh: closed (every edge used twice), size, foot patch, the
     measured puff bands, and the area that faces down too steeply to print
     standing without support.
Every step logs one ev= line. It fails loud (exit 1) when a check fails.

Why: docs/design/balloon-letters-b.md, "First prototype". Nothing is printed.
Run:  uv run --with numpy --with scikit-image python tools/balloon_letter_poc.py OUT.stl
      (our own drawn L), or a font glyph:
      uv run --with numpy --with scikit-image --with fonttools --with skia-pathops \
          python tools/balloon_letter_poc.py OUT.stl --font Fredoka.ttf --glyph A --grow 2
Options: --voxel 0.3  --no-seam  --no-wrinkles  --flat (lying flat: no foot cut)
         --counter open|sealed (the hole in A or R: keep it at the font's size with no bead, or
         fill it with a dip each side; the default grows it shut, as before)
         --half front|back (one half split at the seam, seam face down, with --pins holes)
         --carve 'LT1/S' (an id cut into the bed face: the foot, or a half's seam face)
Defaults are the picked profile (z0 3.0, H 14.75, reach 12, p 2; D-136). `make balloon-own-1`
builds the first test plate's four pieces.
The font is not in git: fetch an OFL font into a scratch folder and pass its path.
"""
from __future__ import annotations

import argparse
import sys
import time

import numpy as np

T0 = time.time()


def log(ev: str, **kv) -> None:
    parts = " ".join(f"{k}={v}" for k, v in kv.items())
    print(f"t={time.time() - T0:6.2f}s ev={ev} {parts}", flush=True)


# --- the outline: our own L, as a polygon with rounded corners ----------------

L_CORNERS = [  # (x, y) mm, counter-clockwise, and the fillet radius at each corner
    ((0.0, 0.0), 14.0),
    ((73.0, 0.0), 14.0),
    ((73.0, 34.0), 14.0),
    ((36.0, 34.0), 6.0),   # the inside (concave) corner
    ((36.0, 86.6), 14.0),
    ((0.0, 86.6), 14.0),
]


def rounded_polygon(corners, step_mm: float = 0.25) -> np.ndarray:
    """Replace each corner by a circular arc of its radius; return the closed point loop."""
    pts = [np.array(p) for p, _ in corners]
    out = []
    n = len(pts)
    for i in range(n):
        p, r = pts[i], corners[i][1]
        a, b = pts[i - 1], pts[(i + 1) % n]
        u = (a - p) / np.linalg.norm(a - p)
        v = (b - p) / np.linalg.norm(b - p)
        half = np.arccos(np.clip(u @ v, -1, 1)) / 2
        t = r / np.tan(half)
        bis = (u + v) / np.linalg.norm(u + v)
        c = p + bis * r / np.sin(half)
        p1, p2 = p + u * t, p + v * t
        a1 = np.arctan2(*(p1 - c)[::-1])
        a2 = np.arctan2(*(p2 - c)[::-1])
        # walk the short way round from p1 to p2
        da = (a2 - a1 + np.pi) % (2 * np.pi) - np.pi
        k = max(2, int(abs(da) * r / step_mm))
        for s in np.linspace(0, 1, k):
            ang = a1 + da * s
            out.append(c + r * np.array([np.cos(ang), np.sin(ang)]))
    return np.array(out)


def _flatten_pen(glyphset, step: float):
    """A fontTools pen that flattens curves into closed point loops (font units)."""
    from fontTools.pens.basePen import BasePen

    def bezier(pts, n):
        # de Casteljau on a short list of control points, n steps, start point left out
        out = []
        for t in np.linspace(0, 1, n + 1)[1:]:
            q = [np.array(p, float) for p in pts]
            while len(q) > 1:
                q = [(1 - t) * q[k] + t * q[k + 1] for k in range(len(q) - 1)]
            out.append(tuple(q[0]))
        return out

    class Flatten(BasePen):
        def __init__(self):
            super().__init__(glyphset)
            self.loops, self.cur = [], []

        def _moveTo(self, p):
            self.cur = [p]

        def _lineTo(self, p):
            self.cur.append(p)

        def _curve(self, *ctrl):
            p0 = self.cur[-1]
            n = max(4, int(np.linalg.norm(np.array(ctrl[-1]) - np.array(p0)) / step))
            self.cur.extend(bezier((p0,) + ctrl, n))

        _qCurveToOne = _curve
        _curveToOne = _curve

        def _closePath(self):
            lp = np.array(self.cur, float)
            # drop zero-length segments (repeated points, a closing point equal to the first)
            lp = lp[np.linalg.norm(lp - np.roll(lp, 1, axis=0), axis=1) > 1e-9]
            if len(lp) > 2:
                self.loops.append(lp)
            self.cur = []

        _endPath = _closePath

    return Flatten()


def _font_instance(font_path: str, wght: float):
    """The font at one weight, overlaps removed."""
    from fontTools.ttLib import TTFont
    from fontTools.ttLib.removeOverlaps import removeOverlaps

    font = TTFont(font_path)
    if "fvar" in font:
        from fontTools.varLib.instancer import instantiateVariableFont
        # Pin only the axes this font has: the instancer refuses a tag that is not in fvar.
        axes = {ax.axisTag for ax in font["fvar"].axes}
        pins = {tag: val for tag, val in (("wght", wght), ("wdth", 100)) if tag in axes}
        font = instantiateVariableFont(font, pins)
    # Variable fonts often draw a letter as overlapping pieces (Fredoka's R does);
    # merge them into clean outlines first (fontTools' own tool, needs skia-pathops).
    removeOverlaps(font)
    return font


def _char_loops(font, char: str, step: float):
    """One character's closed point loops and its advance width, font units."""
    gs = font.getGlyphSet()
    name = font.getBestCmap()[ord(char)]
    pen = _flatten_pen(gs, step)
    gs[name].draw(pen)
    return pen.loops, gs[name].width


def glyph_loops(font_path: str, char: str, wght: float, step: float):
    """Flatten one glyph of a (variable) TrueType font into closed point loops, font units."""
    return _char_loops(_font_instance(font_path, wght), char, step)[0]


def text_loops(font_path: str, text: str, wght: float, cap_mm: float):
    """A carved id as closed loops in mm, centred on (0, 0): lines split at '/', each centred,
    capitals cap_mm tall. Returns the loops and the block's (width, height) in mm."""
    font = _font_instance(font_path, wght)
    cap = getattr(font["OS/2"], "sCapHeight", 0) or 0.7 * font["head"].unitsPerEm
    k = cap_mm / cap
    lines = text.split("/")
    pitch = 1.45 * cap_mm  # line to line, mm
    out = []
    for i, line in enumerate(lines):
        x, row = 0.0, []
        for ch in line:
            loops, adv = _char_loops(font, ch, cap / 40)
            row += [lp + [x, 0.0] for lp in loops]
            x += adv
        y = ((len(lines) - 1) / 2 - i) * pitch - cap_mm / 2
        out += [(lp - [x / 2, 0.0]) * k + [0.0, y] for lp in row]
    allp = np.concatenate(out)
    size = allp.max(0) - allp.min(0)
    return [lp - (allp.max(0) + allp.min(0)) / 2 for lp in out], size


def outline_fields(loops, pts: np.ndarray, chunk: int = 20000):
    """Signed distance (positive inside) and nearest-point arc length for each point.

    `loops` is one closed point loop or a list of them (outer rings and counters);
    inside is decided by winding number. Distance is to every segment, so
    overlapping contours would put a false edge inside the ink: main() refuses them.
    """
    if isinstance(loops, np.ndarray):
        loops = [loops]
    a = np.concatenate(loops)
    b = np.concatenate([np.roll(lp, -1, axis=0) for lp in loops])
    ab = b - a
    seg_len = np.linalg.norm(ab, axis=1)
    cum = np.concatenate([[0.0], np.cumsum(seg_len)[:-1]])
    dist = np.empty(len(pts))
    arc = np.empty(len(pts))
    inside = np.zeros(len(pts), bool)
    for i in range(0, len(pts), chunk):
        p = pts[i:i + chunk, None, :]
        ap = p - a[None]
        t = np.clip((ap * ab[None]).sum(-1) / (seg_len ** 2)[None], 0, 1)
        q = a[None] + t[..., None] * ab[None]
        d2 = ((p - q) ** 2).sum(-1)
        j = d2.argmin(1)
        rows = np.arange(len(j))
        dist[i:i + chunk] = np.sqrt(d2[rows, j])
        arc[i:i + chunk] = cum[j] + t[rows, j] * seg_len[j]
        # winding number: signed crossings of a ray to +x (nonzero = inside)
        y = p[..., 1]
        x = p[..., 0]
        up = (a[None, :, 1] <= y) & (b[None, :, 1] > y)
        down = (a[None, :, 1] > y) & (b[None, :, 1] <= y)
        with np.errstate(divide="ignore", invalid="ignore"):
            xi = a[None, :, 0] + (y - a[None, :, 1]) * ab[None, :, 0] / ab[None, :, 1]
        right = x < xi
        inside[i:i + chunk] = ((up & right).sum(1) - (down & right).sum(1)) != 0
    return np.where(inside, dist, -dist), arc


# --- the profile and the surface details ---------------------------------------

def puff(d: np.ndarray, z0: float, h: float, a: float, p: float) -> np.ndarray:
    """Smooth-cap profile: z0 at the outline, h on the plateau, reached at d = a."""
    u = np.clip(d / a, 0, 1)
    return z0 + (h - z0) * np.sqrt(1 - (1 - u) ** p)


def parse_args():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--voxel", type=float, default=0.3)
    ap.add_argument("--font", help="a TrueType font file; without it, our own drawn L")
    ap.add_argument("--glyph", default="A")
    ap.add_argument("--wght", type=float, default=700)
    ap.add_argument("--height", type=float, default=86.6, help="outline height after growing, mm")
    ap.add_argument("--grow", type=float, default=0.0, help="grow the glyph outline outward, mm")
    # The picked profile (D-136): z0 3.0, H 14.75, reach 12, p 2.
    ap.add_argument("--z0", type=float, default=3.0)
    ap.add_argument("--h", type=float, default=14.75)
    ap.add_argument("--a", type=float, default=12.0)
    ap.add_argument("--p", type=float, default=2.0)
    ap.add_argument("--foot-depth", type=float, default=20.0,
                    help="wanted front-to-back depth of the flat foot, mm")
    ap.add_argument("--flat", action="store_true", help="lying flat: no foot cut")
    ap.add_argument("--no-seam", action="store_true")
    ap.add_argument("--no-wrinkles", action="store_true")
    ap.add_argument("--counter", choices=("grow", "open", "sealed"), default="grow",
                    help="the hole in A, R and the like: grow (the grow shrinks it, as before), "
                         "open (only the outer contour grows, no bead in the hole), or sealed "
                         "(filled, with a dimple each side)")
    ap.add_argument("--dimple-floor", type=float, default=2.0,
                    help="sealed counter: the dimple's floor sits at the profile's height this "
                         "many mm in from an edge")
    ap.add_argument("--half", choices=("front", "back"),
                    help="one half, split at the seam, written seam face down (the foot stays)")
    ap.add_argument("--pins", type=int, default=2,
                    help="halves: pin holes in the seam face, placed where the letter is deepest")
    ap.add_argument("--pin-hole", type=float, default=2.2,
                    help="pin hole diameter, mm (a 1.75 mm filament pin with room for glue)")
    ap.add_argument("--pin-depth", type=float, default=5.0, help="pin hole depth into each half, mm")
    ap.add_argument("--carve", help="an id cut into the bed face (the foot, or a half's seam face), "
                                    "its lines split at '/', e.g. 'LT1/S'")
    ap.add_argument("--carve-height", type=float, default=4.0, help="carved id letter height, mm")
    ap.add_argument("--carve-depth", type=float, default=0.6, help="carved id depth, mm")
    return ap.parse_args()


def load_outline(args):
    """The outline loops in mm, or None after logging why not."""
    if not args.font:
        args.grow = 0.0
        return [rounded_polygon(L_CORNERS)]
    raw = glyph_loops(args.font, args.glyph, args.wght, 4.0)
    allp = np.concatenate(raw)
    scale = (args.height - 2 * args.grow) / (allp[:, 1].max() - allp[:, 1].min())
    loops = [(lp - allp.min(0)) * scale + args.grow for lp in raw]
    # Overlap check: a loop must lie wholly inside or wholly outside each other loop.
    for i, lp in enumerate(loops):
        others = [o for j, o in enumerate(loops) if j != i]
        if not others:
            continue
        inside = outline_fields(others, lp)[0] > 0.05
        if inside.any() and not inside.all():
            log("poc_failed", reason="overlapping_contours", glyph=args.glyph,
                fix="remove overlaps in the font first (fontTools removeOverlaps)")
            return None
    if args.counter != "grow":
        # Ink inside a counter (the C in a copyright sign): open would cut it away with the
        # hole, and sealed would sink it into the dimple.
        outers, counters = split_counters(loops)
        if counters and any(outline_fields(counters, lp[:1])[0][0] > 0 for lp in outers):
            log("poc_failed", reason="ink_inside_counter", glyph=args.glyph,
                fix="use --counter grow for this glyph")
            return None
    log("glyph", font=args.font.split("/")[-1], char=args.glyph, wght=args.wght,
        loops=len(loops), scale_mm_per_unit=f"{scale:.4f}", grow_mm=args.grow)
    return loops


def split_counters(loops):
    """The outer loops and the counters (a loop that starts inside another loop)."""
    outers, counters = [], []
    for i, lp in enumerate(loops):
        others = [o for j, o in enumerate(loops) if j != i]
        inside = bool(others) and outline_fields(others, lp[:1])[0][0] > 0
        (counters if inside else outers).append(lp)
    return outers, counters


def letter_distances(args, loops, pts):
    """For each point: the distance in from the letter's edge as --counter draws it, the
    distance the seam bead follows, the sealed dimple's distance (None if no dimple), and
    the arc length of the nearest outline point.
    The mesh and the band check both read this, so they agree on where the edge is."""
    sd, arc = outline_fields(loops, pts)
    outers, counters = split_counters(loops)
    if not counters or args.counter == "grow":
        sd = sd + args.grow  # growing the outline by g adds g to the signed distance
        return sd, sd, None, arc  # the bead follows every edge
    # Distance from the outer contour alone, grown: the counters are not in it.
    sd_o = outline_fields(outers, pts)[0] + args.grow
    # Distance out of the counters, not grown: positive in the ink, negative in a hole.
    sd_c = -outline_fields(counters, pts)[0]
    # No bead round the hole in either mode, so the bead follows sd_o.
    if args.counter == "open":
        return np.minimum(sd_o, sd_c), sd_o, None, arc  # the hole keeps the font's own size
    return sd_o, sd_o, np.maximum(sd_c, 0) + args.dimple_floor, arc  # the hole is filled


def build_field(args, loops):
    """The 3D field (negative inside), its grid, and the foot cut height (None if flat)."""
    loop = np.concatenate(loops)
    grow, vx, pad = args.grow, args.voxel, 4.0
    xs = np.arange(loop[:, 0].min() - grow - pad, loop[:, 0].max() + grow + pad, vx)
    ys = np.arange(loop[:, 1].min() - grow - pad, loop[:, 1].max() + grow + pad, vx)
    zs = np.arange(-(args.h + 3.0), args.h + 3.0 + vx, vx)
    gx, gy = np.meshgrid(xs, ys, indexing="ij")
    grid = np.stack([gx.ravel(), gy.ravel()], 1)
    sd, sd_bead, dimple, arc = (None if f is None else f.reshape(gx.shape)
                                for f in letter_distances(args, loops, grid))
    if args.counter != "grow":
        log("counter", mode=args.counter, counters=len(split_counters(loops)[1]),
            dimple_floor_mm=args.dimple_floor if dimple is not None else "-")
    log("distance_field", nx=len(xs), ny=len(ys), nz=len(zs), max_inside_mm=f"{sd.max():.2f}")

    z_top = puff(np.maximum(sd, 0), args.z0, args.h, args.a, args.p)
    if dimple is not None:
        # Sealed: the face dips where the hole was, as far as the profile does that far from an edge.
        z_top = np.minimum(z_top, puff(dimple, args.z0, args.h, args.a, args.p))
    # Wrinkle bands: a soft ripple along the outline, strongest a few mm in, gone on the plateau.
    # Taste knobs, not measured: 8 mm wavelength, 0.5 mm amplitude, centred 3 mm in.
    if not args.no_wrinkles:
        band = np.exp(-((sd - 3.0) / 2.0) ** 2) * (sd > 0)
        z_top = z_top + 0.5 * np.sin(2 * np.pi * arc / 8.0) * band
        log("wrinkles", wavelength_mm=8.0, amplitude_mm=0.5, centre_in_mm=3.0)

    # Body: max(-sd, |z| - Z) gives the puff faces plus a straight seam band of half-height z0.
    F = np.maximum(-sd[:, :, None], np.abs(zs)[None, None, :] - z_top[:, :, None])
    # Seam bead: a round ridge along the outline at z = 0, crimped along its length.
    # Taste knobs, not measured: radius 1.2 mm, centre 0.3 mm outside, 3 mm pitch, +-25%.
    if not args.no_seam:
        r = 1.2 * (1 + 0.25 * np.sin(2 * np.pi * arc / 3.0))
        bead = np.sqrt((sd_bead[:, :, None] + 0.3) ** 2 + zs[None, None, :] ** 2) - r[:, :, None]
        F = np.minimum(F, bead)
        log("seam", radius_mm=1.2, offset_out_mm=0.3, crimp_pitch_mm=3.0)

    cut_y = None
    if not args.flat:
        # Foot: cut flat where the body is foot_depth deep. Solve Z(c) = foot_depth/2 for c.
        dd = np.linspace(0, args.a, 2001)
        c = float(dd[np.argmin(np.abs(puff(dd, args.z0, args.h, args.a, args.p) - args.foot_depth / 2))])
        cut_y = loop[:, 1].min() - grow + c
        F = np.maximum(F, (cut_y - gy)[:, :, None])
        log("foot_cut", cut_in_mm=f"{c:.2f}", cut_y=f"{cut_y:.2f}")
    if args.half:
        sgn = 1.0 if args.half == "front" else -1.0
        F = np.maximum(F, -sgn * zs[None, None, :])  # keep one side of the seam plane z = 0
        log("half", side=args.half)
        F = cut_half_marks(args, F, sd, xs, ys, zs, cut_y, sgn)
    elif args.carve:
        F = cut_foot_id(args, F, xs, ys, zs, cut_y)
    return F, (xs[0], ys[0], zs[0]), cut_y


def _id_sd(args, u: np.ndarray, v: np.ndarray):
    """The carved id's signed distance (positive in the letters) on a face grid, where u is the
    reader's right and v the reader's up, in mm from the id's centre. Also the id's loops."""
    loops, size = text_loops(args.font, args.carve, args.wght, args.carve_height)
    pts = np.stack([u.ravel(), v.ravel()], 1)
    sd = np.full(len(pts), -1e3)
    near = (np.abs(pts[:, 0]) < size[0] / 2 + 1) & (np.abs(pts[:, 1]) < size[1] / 2 + 1)
    sd[near] = outline_fields(loops, pts[near])[0]
    return sd.reshape(u.shape), loops, size


def _fits(room: np.ndarray, coords, loops, centre, margin: float) -> float:
    """The least room (mm, from a distance map over `coords`) under any point of the id's
    outline placed at `centre`; the id fits when it is at least `margin`."""
    a, b = coords
    pts = np.concatenate(loops) + np.asarray(centre)
    ia = np.clip(np.searchsorted(a, pts[:, 0]), 0, len(a) - 1)
    ib = np.clip(np.searchsorted(b, pts[:, 1]), 0, len(b) - 1)
    return float(room[ia, ib].min())


def cut_foot_id(args, F, xs, ys, zs, cut_y):
    """Cut the id into the foot, the face the standing letter prints on. Seen from below, the
    reader's right is +x and up is +z, so the id reads the right way round on the bed face."""
    from scipy.ndimage import distance_transform_edt

    iy = int(np.searchsorted(ys, cut_y + args.voxel))
    solid = F[:, iy, :] < 0  # the foot's footprint, in (x, z)
    room = distance_transform_edt(solid) * args.voxel
    i, k = np.unravel_index(int(room.argmax()), room.shape)
    centre = (xs[i], zs[k])
    gu, gv = np.meshgrid(xs - centre[0], zs - centre[1], indexing="ij")
    sd_t, loops, size = _id_sd(args, gu, gv)
    least = _fits(room, (xs, zs), loops, centre, 1.0)
    log("carve", face="foot", text=args.carve, size_mm=f"{size[0]:.1f}x{size[1]:.1f}",
        centre=f"{centre[0]:.1f},{centre[1]:.1f}", least_room_mm=f"{least:.2f}")
    if least < 1.0:
        raise SystemExit(f"ev=poc_failed reason=id_does_not_fit face=foot least_room_mm={least:.2f} "
                         "fix=a smaller --carve-height, or a shorter id form (D-114)")
    # The pocket: the id's letters, from below the foot up to carve_depth into it.
    lo, hi = cut_y - 1.0, cut_y + args.carve_depth
    slab = np.abs(ys - (lo + hi) / 2) - (hi - lo) / 2
    pocket = np.maximum(-sd_t[:, None, :], slab[None, :, None])
    return np.maximum(F, -pocket)


ID_KEEP_MM = 11.0  # the pins stay this far from the id's centre on a half's seam face


def cut_half_marks(args, F, sd, xs, ys, zs, cut_y, sgn):
    """On a half's seam face: the id where the letter is widest, then pin holes where it is
    deepest, clear of the id and of each other. Seen from the seam face (outside the half), the
    reader's up is +y and right is -x on the front half, +x on the back half."""
    from scipy.ndimage import distance_transform_edt

    room = np.where(sd > 0, sd, 0.0)  # mm in from the letter's edge, on the seam plane
    if cut_y is not None:
        room = np.where(ys[None, :] > cut_y + 2.0, room, 0.0)
    gx, gy = np.meshgrid(xs, ys, indexing="ij")
    # The id's place depends on the letter alone, and the pins keep clear of a fixed circle round
    # it whether or not this half carries an id, so both halves of a letter get the same pins.
    i, j = np.unravel_index(int(room.argmax()), room.shape)
    centre = (xs[i], ys[j])
    taken = np.hypot(gx - centre[0], gy - centre[1]) < ID_KEEP_MM
    if args.carve:
        right = -sgn
        sd_t, loops, size = _id_sd(args, right * (gx - centre[0]), gy - centre[1])
        if np.hypot(*size) / 2 + 2.0 > ID_KEEP_MM:
            raise SystemExit(f"ev=poc_failed reason=id_too_big_for_its_place size_mm={size[0]:.1f}x{size[1]:.1f} "
                             f"keep_mm={ID_KEEP_MM} fix=a smaller --carve-height or a shorter id")
        rm = distance_transform_edt(room > 0) * args.voxel
        least = _fits(rm, (xs, ys), [lp * [right, 1.0] for lp in loops], centre, 1.0)
        log("carve", face="seam", text=args.carve, size_mm=f"{size[0]:.1f}x{size[1]:.1f}",
            centre=f"{centre[0]:.1f},{centre[1]:.1f}", least_room_mm=f"{least:.2f}")
        if least < 1.0:
            raise SystemExit(f"ev=poc_failed reason=id_does_not_fit face=seam least_room_mm={least:.2f} "
                             "fix=a smaller --carve-height")
        lo, hi = -1.0, args.carve_depth  # measured into the half from the seam plane
        slab = np.abs(sgn * zs - (lo + hi) / 2) - (hi - lo) / 2
        F = np.maximum(F, -np.maximum(-sd_t[:, :, None], slab[None, None, :]))
    r = args.pin_hole / 2
    holes = []
    for _ in range(args.pins):
        free = room.copy()
        free[taken] = 0
        for hx, hy in holes:
            free[np.hypot(gx - hx, gy - hy) < 25.0] = 0  # pins this far apart, or the halves can turn
        i, j = np.unravel_index(int(free.argmax()), free.shape)
        if free[i, j] < r + 3.0:
            raise SystemExit(f"ev=poc_failed reason=no_room_for_pin pins_placed={len(holes)} "
                             "fix=fewer --pins or a smaller --pin-hole")
        deep = float(np.abs(zs[F[i, j] < 0]).max())  # this half's thickness here, mm
        if args.pin_depth > deep - 1.0:
            raise SystemExit(f"ev=poc_failed reason=pin_hole_too_deep half_depth_mm={deep:.1f} "
                             f"pin_depth_mm={args.pin_depth:g} fix=a smaller --pin-depth, or fewer --pins")
        holes.append((xs[i], ys[j]))
    for hx, hy in holes:
        lo, hi = -1.0, args.pin_depth
        slab = np.abs(sgn * zs - (lo + hi) / 2) - (hi - lo) / 2
        ring = np.hypot(gx - hx, gy - hy) - r
        F = np.maximum(F, -np.maximum(ring[:, :, None], slab[None, None, :]))
    log("pins", holes=";".join(f"{hx:.1f},{hy:.1f}" for hx, hy in holes),
        diameter_mm=args.pin_hole, depth_mm=args.pin_depth)
    return F


# The surface is taken a hair inside zero: the field is built from max() of planes and distances,
# so it is exactly 0 at many grid points (the foot cut, the seam plane), and marching cubes there
# makes zero-length edges and triangles that the slicer reads as open (design section 5).
LEVEL = -1e-3


def mesh_field(F, origin, vx, marching_cubes):
    verts, faces, _, _ = marching_cubes(F.astype(np.float32), level=LEVEL, spacing=(vx, vx, vx))
    verts += np.array(origin)
    # Make the faces wind outward: the enclosed volume must come out positive.
    tv = verts[faces]
    vol = float(np.einsum("ij,ij->i", tv[:, 0], np.cross(tv[:, 1], tv[:, 2])).sum() / 6)
    if vol < 0:
        faces = faces[:, ::-1].copy()
        vol = -vol
    log("mesh", verts=len(verts), faces=len(faces), volume_cm3=f"{vol / 1000:.1f}")
    size = verts.max(0) - verts.min(0)
    log("size_mm", width=f"{size[0]:.1f}", height=f"{size[1]:.1f}", depth=f"{size[2]:.1f}")
    return verts, faces


def weld(verts, faces):
    """Join vertices that share a position and drop the triangles that collapse, as the slicer
    reads the file: it joins by position, so a mesh closed only by index can read as open there
    (the design's section 5: the Y read manifold = no with 4 open edges)."""
    key = np.round(verts / 1e-5).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    inv = inv.ravel()
    f = inv[faces]
    keep = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])
    v = verts[first]
    tri = v[f[keep]]
    area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) / 2
    log("weld", joined=len(verts) - len(v), collapsed=int((~keep).sum()),
        zero_area_left=int((area < 1e-10).sum()))
    return v, f[keep]


def check_closed(faces) -> bool:
    """Every undirected edge must be used by exactly two faces."""
    e = np.sort(np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]), axis=1)
    _, counts = np.unique(e, axis=0, return_counts=True)
    open_edges = int((counts != 2).sum())
    log("closed_check", edges=len(counts), not_two=open_edges)
    return open_edges == 0


def check_foot(verts, faces, cut_y, vx) -> bool:
    """Foot patch size, and the solid centre of mass over the foot across the width."""
    on = np.abs(verts[:, 1] - cut_y) < vx * 0.51
    fx, fz = verts[on, 0], verts[on, 2]
    log("foot_patch", length_mm=f"{fx.max() - fx.min():.1f}", depth_mm=f"{fz.max() - fz.min():.1f}")
    tv = verts[faces]
    c6 = np.einsum("ij,ij->i", tv[:, 0], np.cross(tv[:, 1], tv[:, 2]))
    com = (c6[:, None] * tv.sum(1)).sum(0) / (4 * c6.sum())
    over = bool(fx.min() <= com[0] <= fx.max())
    # positive: distance in to the nearer foot end; negative: how far outside it hangs
    margin_x = min(com[0] - fx.min(), fx.max() - com[0])
    log("balance", com_x=f"{com[0]:.1f}", foot_x=f"{fx.min():.1f}..{fx.max():.1f}",
        over_foot="yes" if over else "no", margin_mm=f"{margin_x:.1f}")
    return over


BANDS = [(0.0, 2.6, 3.8), (0.5, 5.4, 6.8), (1.0, 6.7, 8.1), (2.0, 8.4, 10.1),
         (3.0, 9.8, 11.6), (4.0, 11.0, 12.8), (6.0, 12.6, 14.2)]


def check_bands(verts, args, loops, cut_y) -> bool:
    """Median half-depth of front points binned by distance in from the outline,
    the way the bought set was measured. Every bin must sit in its band."""
    front = verts[verts[:, 2] > 0.5]
    vsd, _, dimple, _ = letter_distances(args, loops, front[:, :2])
    if dimple is not None:
        vsd = np.minimum(vsd, dimple)  # the face takes the lower of the two profiles
    keep = front[:, 1] > (cut_y + 1.0 if cut_y is not None else -np.inf)  # leave the foot out
    ok = True
    for d0, lo, hi in BANDS:
        sel = (np.abs(vsd - d0) < 0.25) & keep
        med = float(np.median(front[sel, 2])) if sel.any() else float("nan")
        inside = lo <= med <= hi
        ok &= inside
        log("band", d_mm=d0, median_half_depth=f"{med:.2f}", band=f"{lo}-{hi}",
            verdict="PASS" if inside else "FAIL")
    log("plateau", median_half_depth=f"{np.median(front[vsd > 10, 2]):.2f}", band="14.0-15.5")
    return ok


def report_overhang(verts, faces, cut_y, vx):
    """Standing (+y up): area of down-facing faces flatter than the given angle from
    horizontal (Bambu Studio's support threshold reading, see the design doc)."""
    tri = verts[faces]
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    area = np.linalg.norm(n, axis=1) / 2
    ny = n[:, 1] / np.maximum(np.linalg.norm(n, axis=1), 1e-12)
    floor = cut_y + vx if cut_y is not None else -np.inf
    not_foot = tri[:, :, 1].min(1) > floor
    for thr in (30, 45):
        # a face within thr of horizontal, facing down, has its normal within thr of straight down
        steep = (ny < -np.cos(np.radians(thr))) & not_foot
        log("overhang_standing", below_deg_from_horizontal=thr,
            area_mm2=f"{area[steep].sum():.0f}", of_total_mm2=f"{area.sum():.0f}")


def print_pose(args, verts, faces):
    """Turn the letter the way it prints, z up: standing on its foot, or a half on its seam face.
    Both turns are rotations, so a carved id still reads the right way round."""
    x, y, z = verts.T
    if args.half == "back":
        verts = np.stack([-x, y, -z], 1)  # half a turn about y: the seam face goes down
    elif not args.half and not args.flat:
        verts = np.stack([x, -z, y], 1)  # a quarter turn about x: the letter's height becomes z
    log("pose", way=args.half and f"{args.half}_half_seam_down" or ("flat" if args.flat else "standing"))
    return verts, faces


def write_stl(path, verts, faces):
    tri = verts[faces]
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    rec = np.zeros(len(faces), dtype=[("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")])
    rec["n"] = n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    rec["v"] = tri
    with open(path, "wb") as fh:
        fh.write(b"balloon_letter_poc".ljust(80, b" "))
        fh.write(np.uint32(len(faces)).tobytes())
        fh.write(rec.tobytes())
    log("wrote", path=path, faces=len(faces))


def main() -> int:
    args = parse_args()
    try:
        from skimage.measure import marching_cubes
    except ImportError:
        log("poc_failed", reason="no_scikit_image",
            fix="run under: uv run --with numpy --with scikit-image python ...")
        return 1
    loops = load_outline(args)
    if loops is None:
        return 1
    log("outline", loops=len(loops), points=sum(len(lp) for lp in loops))
    # The foot solve only finds a cut where the profile reaches foot_depth / 2, so
    # a depth outside 2*z0..2*h would be clamped to an end without a word.
    if not args.flat and not args.z0 <= args.foot_depth / 2 <= args.h:
        log("poc_failed", reason="foot_depth_out_of_range", foot_depth_mm=args.foot_depth,
            fix=f"pick a depth from {2 * args.z0:g} to {2 * args.h:g} mm (2*z0 to 2*h)")
        return 1
    if (args.half or args.carve) and not args.font:
        log("poc_failed", reason="needs_font", fix="--half and --carve need --font")
        return 1
    if args.carve and args.flat and not args.half:
        log("poc_failed", reason="no_bed_face_to_carve",
            fix="--carve cuts the foot or a seam face: drop --flat, or add --half front|back")
        return 1
    log("profile", z0=args.z0, h=args.h, reach=args.a, p=args.p, grow=args.grow, counter=args.counter)
    F, origin, cut_y = build_field(args, loops)
    verts, faces = mesh_field(F, origin, args.voxel, marching_cubes)
    verts, faces = weld(verts, faces)
    ok = check_closed(faces)
    if cut_y is not None and not args.half:
        ok &= check_foot(verts, faces, cut_y, args.voxel)
    mirror = np.array([1.0, 1.0, -1.0 if args.half == "back" else 1.0])
    ok &= check_bands(verts * mirror, args, loops, cut_y)
    if not args.half:
        report_overhang(verts, faces, cut_y, args.voxel)
    write_stl(args.out, *print_pose(args, verts, faces))
    if not ok:
        log("poc_failed", reason="a check above failed")
        return 1
    log("poc_done")
    return 0


if __name__ == "__main__":
    sys.exit(main())
