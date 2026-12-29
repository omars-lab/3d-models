#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "pillow>=11.3"]
# ///
"""Draw a model as a slow turntable: a looping picture plus a still.

The portfolio's 3D Model Gallery card shows one of these, so a visitor sees the model is a real
3D object, not a flat icon. Any STL from build/stls/ works:

    tools/turntable.py render build/stls/StarOrb.stl --out build/turntable/star-orb
    tools/turntable.py selftest

`render` writes <out>.webp (the loop), <out>-still.webp (the first frame, for people who turn off
motion) and, with --avif, <out>.avif. docs/guides/turntable.md explains the options. The picture is drawn here, with no 3D library: each frame sorts the triangles back to
front and paints them with flat light, at three times the size, then shrinks, so edges are smooth.
The background is transparent, so the picture sits on any card.

Logs ev= lines with UTC time to stderr.
"""
from __future__ import annotations

import argparse
import math
import os
import struct
import sys
import tempfile
import time
from pathlib import Path

import numpy as np
from PIL import Image, features, ImageDraw

SUPER = 3  # draw at 3x, then shrink


def log(ev: str, **kv) -> None:
    t = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    print(f"{t} pid={os.getpid()} ev={ev} " + " ".join(f"{k}={v}" for k, v in kv.items()), file=sys.stderr)


def load_stl(path: Path) -> np.ndarray:
    """The triangles as an (n, 3, 3) array. Reads binary and ASCII STL."""
    data = path.read_bytes()
    if len(data) >= 84:
        n = struct.unpack_from("<I", data, 80)[0]
        # some exporters add bytes at the end; ASCII text read as a count is far too big to fit
        if n and 84 + 50 * n <= len(data):
            rec = np.frombuffer(data, dtype=np.dtype([("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")]),
                                count=n, offset=84)
            return rec["v"].astype(np.float64)
    text = data.decode("ascii", errors="replace")  # the model's name can hold any character
    verts = [list(map(float, line.split()[1:4])) for line in text.splitlines() if line.strip().startswith("vertex")]
    if not verts or len(verts) % 3:
        raise SystemExit(f"{path}: not an STL this tool can read (no whole triangles found)")
    return np.array(verts, dtype=np.float64).reshape(-1, 3, 3)


def hex_rgb(s: str) -> np.ndarray:
    s = s.lstrip("#")
    if len(s) != 6:
        raise SystemExit(f"--color wants six hex digits like c9a227, got {s!r}")
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float64)


def frame(tris: np.ndarray, angle: float, tilt: float, size: int, color: np.ndarray) -> Image.Image:
    """One view: the model turned by `angle` about its upright axis, tipped toward the viewer by `tilt`."""
    ca, sa, ct, st = math.cos(angle), math.sin(angle), math.cos(tilt), math.sin(tilt)
    spin = np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]])
    tip = np.array([[1, 0, 0], [0, ct, -st], [0, st, ct]])
    p = tris @ (tip @ spin).T  # x right, y up, z toward the viewer
    S = size * SUPER
    pts = np.empty(p.shape[:2] + (2,))
    pts[..., 0] = (p[..., 0] * 0.46 + 0.5) * S
    pts[..., 1] = (0.5 - p[..., 1] * 0.46) * S
    nrm = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
    light = np.array([-0.45, 0.6, 0.66])
    light /= np.linalg.norm(light)
    lam = np.abs(nrm @ light)  # walls seen through the openings get light too
    rim = 1.0 - np.abs(nrm[:, 2])  # edges turned away from the viewer read a little darker
    zc = p[..., 2].mean(axis=1)  # -1 (far) .. 1 (near) after normalise
    depth = 0.55 + 0.45 * (zc + 1) / 2  # the far side darker, so the near lattice reads first
    shade = np.clip((0.38 + 0.62 * lam - 0.12 * rim) * depth, 0, 1)
    order = np.argsort(zc)  # far to near
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    fills = np.clip(color * shade[order, None], 0, 255).astype(int).tolist()
    for xy, rgb in zip(pts[order].reshape(-1, 6).tolist(), fills):
        c = (*rgb, 255)
        d.polygon(xy, fill=c, outline=c)
    return img.resize((size, size), Image.LANCZOS)


def normalise(tris: np.ndarray, up: str, sym: int = 1) -> np.ndarray:
    """Centre the model, put its `up` axis upright, and scale it to fit a unit circle as it turns."""
    axes = {"z": [0, 2, 1], "y": [0, 1, 2], "x": [1, 0, 2]}
    t = tris[..., axes[up]]
    if up != "y":
        t = t * [1, 1, -1]  # swapping two axes mirrors the model; flipping the depth undoes that
    lo, hi = t.reshape(-1, 3).min(0), t.reshape(-1, 3).max(0)
    mid = (lo + hi) / 2
    if sym > 1:
        # The spin must be about the model's own symmetry axis or the loop jumps, and the middle of the
        # box is off that axis when sym is odd (a triangle). The surface's centroid is always on it.
        area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1)
        mid[[0, 2]] = np.average(t.mean(axis=1), axis=0, weights=area)[[0, 2]]
    t = t - mid
    reach = np.sqrt((t.reshape(-1, 3) ** 2).sum(1)).max()
    return t / reach


def render(stl: Path, out: Path, *, frames: int, size: int, seconds: float, tilt_deg: float, color: str,
           up: str, quality: int, sym: int = 1, avif_quality: int | None = None,
           webp_every: int = 1) -> tuple[Path, Path]:
    """`sym` is how many times the model looks the same in one turn (2 for a half-turn match). The
    loop then covers 1/sym of a turn, so it needs 1/sym of the frames for the same smooth spin."""
    # check the options before drawing: the frames are the slow part
    rgb = hex_rgb(color)
    if sym < 1:
        raise SystemExit(f"--symmetry must be 1 or more, got {sym}")
    if webp_every < 1 or frames % webp_every:
        raise SystemExit(f"--webp-every must divide --frames ({frames}) evenly, got {webp_every}")
    if avif_quality is not None and not features.check("avif"):
        raise SystemExit("this Pillow cannot write AVIF: Pillow 11.3 or later from PyPI has it built in")
    tris = normalise(load_stl(stl), up, sym)
    log("turntable_start", stl=stl.name, triangles=len(tris), frames=frames, size=size, symmetry=sym)
    imgs = [frame(tris, 2 * math.pi * k / (frames * sym), math.radians(tilt_deg), size, rgb) for k in range(frames)]
    out.parent.mkdir(parents=True, exist_ok=True)
    loop = out.with_name(out.name + ".webp")  # not with_suffix: it would cut "orb-1.5" to "orb-1"
    still = out.with_name(out.name + "-still.webp")
    ms = int(round(seconds * 1000 / frames))
    web = imgs[::webp_every]
    web[0].save(loop, save_all=True, append_images=web[1:], duration=ms * webp_every, loop=0, quality=quality, method=6)
    imgs[0].save(still, quality=quality, method=6)
    avif_kb = None
    if avif_quality is not None:
        avif = out.with_name(out.name + ".avif")
        # speed 6 of 0 (slowest, smallest) to 10: the same size within a few percent, far quicker
        imgs[0].save(avif, save_all=True, append_images=imgs[1:], duration=ms, loop=0, quality=avif_quality, speed=6)
        avif_kb = avif.stat().st_size // 1024
    log("turntable_done", loop=loop, loop_kb=loop.stat().st_size // 1024, still_kb=still.stat().st_size // 1024,
        avif_kb=avif_kb, frame_ms=ms, webp_frame_ms=ms * webp_every)
    return loop, still


def reads_as(path: Path, tris: np.ndarray) -> bool:
    """For the selftest: does the file load as these triangles?"""
    try:
        got = load_stl(path)
    except (ValueError, SystemExit):  # a UnicodeDecodeError is a ValueError
        return False
    return got.shape == tris.shape and np.allclose(got, tris)


def selftest() -> int:
    """A cube, written as binary and as ASCII STL, drawn as a 12-frame loop."""
    v = np.array([[x, y, z] for x in (0, 1) for y in (0, 1) for z in (0, 1)], dtype=np.float64)
    faces = [(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1),
             (2, 3, 7), (2, 7, 6), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3)]
    tris = v[np.array(faces)]
    fails = 0
    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        b = td / "cube.stl"
        with b.open("wb") as f:
            f.write(b"\0" * 80 + struct.pack("<I", len(tris)))
            for t in tris:
                f.write(struct.pack("<3f", 0, 0, 0) + t.astype("<f4").tobytes() + b"\0\0")
        a = td / "cube-ascii.stl"
        a.write_text("solid c\n" + "".join(
            "facet normal 0 0 0\nouter loop\n" + "".join(f"vertex {x} {y} {z}\n" for x, y, z in t) + "endloop\nendfacet\n"
            for t in tris) + "endsolid c\n")
        checks = []
        checks.append(("binary STL reads 12 triangles", len(load_stl(b)) == 12))
        checks.append(("ASCII STL reads the same triangles", np.allclose(load_stl(a), load_stl(b))))
        odd = td / "odd.stl"
        odd.write_bytes(b.read_bytes() + b"\xff\xff")
        checks.append(("bytes after the last triangle are ignored", reads_as(odd, tris)))
        odd.write_bytes(a.read_bytes().replace(b"solid c", b"solid caf\xc3\xa9"))
        checks.append(("an accent in an ASCII STL's name is fine", reads_as(odd, tris)))
        ring = np.array([[math.cos(2 * math.pi * k / 3), math.sin(2 * math.pi * k / 3)] for k in range(3)])
        prism = normalise(np.array([np.column_stack([ring, [z] * 3]) for z in (0, 1)]), "z", sym=3)
        checks.append(("--symmetry 3 turns a 3-sided model about its own axis",
                       np.ptp(np.hypot(prism[..., 0], prism[..., 2])) < 1e-9))
        n = normalise(load_stl(b), "z")
        checks.append(("model is centred and fits the unit circle",
                       abs(n.reshape(-1, 3).mean(0)).max() < 1e-9 and abs(np.sqrt((n.reshape(-1, 3) ** 2).sum(1)).max() - 1) < 1e-9))
        corner = np.array([[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, 0]] * 3], dtype=np.float64)
        for up in "xyz":
            c = normalise(corner, up)
            checks.append((f"--up {up} does not mirror the model", np.linalg.det(c[0] - c[1, 0]) > 0))
        opts = dict(frames=12, size=64, seconds=1.2, tilt_deg=20, color="c9a227", up="z", quality=80)
        loop, still = render(b, td / "cube", **opts)
        render(b, td / "cube-1.5", **opts, avif_quality=40, webp_every=3)
        named = all((td / f"cube-1.5{end}").is_file() for end in (".avif", ".webp", "-still.webp"))
        checks.append(("a dot in --out is kept in all three names", named))
        checks.append(("AVIF has every frame, the WebP fallback every 3rd",
                       named and getattr(Image.open(td / "cube-1.5.avif"), "n_frames", 1) == 12
                       and getattr(Image.open(td / "cube-1.5.webp"), "n_frames", 1) == 4))
        im = Image.open(loop)
        checks.append(("loop has 12 frames", getattr(im, "n_frames", 1) == 12))
        checks.append(("loop repeats forever", im.info.get("loop") == 0))
        first = np.array(Image.open(still).convert("RGBA"))
        checks.append(("still has a drawn model on a clear background",
                       first[..., 3].max() == 255 and first[0, 0, 3] == 0))
        im.seek(3)
        checks.append(("the model turns between frames", not np.array_equal(np.array(im.convert("RGBA")), first)))
        try:
            hex_rgb("zz")
            checks.append(("a bad color is refused", False))
        except SystemExit:
            checks.append(("a bad color is refused", True))
    for name, ok in checks:
        print(f"{'ok  ' if ok else 'FAIL'} {name}")
        fails += not ok
    print(f"{len(checks) - fails}/{len(checks)} passed")
    return 1 if fails else 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("render", help="draw an STL as a turntable loop and a still")
    r.add_argument("stl", type=Path)
    r.add_argument("--out", type=Path, required=True, help="output path without extension")
    r.add_argument("--frames", type=int, default=48)
    r.add_argument("--size", type=int, default=240, help="picture width and height in pixels")
    r.add_argument("--seconds", type=float, default=8.0, help="one loop of the picture")
    r.add_argument("--tilt", type=float, default=22.0, help="degrees the model leans toward the viewer")
    r.add_argument("--color", default="c9a227", help="model color, six hex digits")
    r.add_argument("--up", default="z", choices=("x", "y", "z"), help="the model's upright axis in the STL")
    r.add_argument("--quality", type=int, default=82)
    r.add_argument("--symmetry", type=int, default=1,
                   help="times the model looks the same in one turn; the loop covers 1/N of a turn "
                        "(check with: make the frame at 360/N degrees and compare it with the first)")
    r.add_argument("--avif", type=int, default=None, metavar="QUALITY",
                   help="also write <out>.avif from every frame at this quality (the portfolio uses 32)")
    r.add_argument("--webp-every", type=int, default=1,
                   help="keep every Nth frame in the WebP fallback (it must divide --frames)")
    sub.add_parser("selftest", help="check the reader and the renderer on a made-up cube")
    a = ap.parse_args()
    if a.cmd == "selftest":
        return selftest()
    if not a.stl.is_file():
        raise SystemExit(f"{a.stl}: no such file (STLs are built into build/stls/ by make orbs and friends)")
    render(a.stl, a.out, frames=a.frames, size=a.size, seconds=a.seconds, tilt_deg=a.tilt, color=a.color, up=a.up,
           quality=a.quality, sym=a.symmetry, avif_quality=a.avif, webp_every=a.webp_every)
    return 0


if __name__ == "__main__":
    sys.exit(main())
