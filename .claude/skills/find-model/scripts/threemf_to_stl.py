#!/usr/bin/env python3
"""Take the mesh out of a downloaded slicer project (.3mf) as an STL, and report what it holds.

Why: a recipe's `stl:` item needs a plain mesh, and a maker's project (.3mf) carries the mesh plus
the maker's per-object settings (layer height, supports, walls) and any layer ranges by height. This writes the mesh unchanged,
placed as the maker placed it (component and build transforms applied, then moved so its lowest
point sits at z = 0 and its footprint is centred on x = y = 0), and prints its size, triangle
count, sha256 and the maker's per-object settings, so the recipe and the iCloud README row can
quote them.

It reads only the file named; it writes only the STL named. It never touches the network.

Usage:
  python3 -I threemf_to_stl.py <project.3mf> <out.stl>      # one project -> one STL
  python3 -I threemf_to_stl.py --info <project.3mf> ...     # sizes and settings only, no STL

Fails loud: a project with no mesh, a mesh it cannot read, or more than one object stops with an
error naming the file.
"""
from __future__ import annotations

import argparse
import hashlib
import re
import struct
import sys
import time
import zipfile
import xml.etree.ElementTree as ET

import numpy as np

NS = {"m": "http://schemas.microsoft.com/3dmanufacturing/core/2015/02"}
P_PATH = "{http://schemas.microsoft.com/3dmanufacturing/production/2015/06}path"


def log(ev: str, **kw: object) -> None:
    ts = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    parts = " ".join(f"{k}={v}" for k, v in kw.items())
    print(f"{ts} ev={ev} {parts}", file=sys.stderr)


def transform(attr: str | None) -> np.ndarray:
    """A 3MF transform string (12 numbers, column-major 3x4) as a 4x4 matrix."""
    m = np.eye(4)
    if not attr:
        return m
    v = [float(x) for x in attr.split()]
    if len(v) != 12:
        raise SystemExit(f"error: transform has {len(v)} numbers, want 12: {attr!r}")
    m[:3, :3] = np.array(v[:9]).reshape(3, 3).T
    m[:3, 3] = v[9:12]
    return m


def read_mesh(xml_bytes: bytes, object_id: str) -> tuple[np.ndarray, np.ndarray]:
    """Vertices and triangles of one object, read with regexes (the files run to 30 MB)."""
    text = xml_bytes.decode("utf-8")
    start = text.find(f'<object id="{object_id}"')
    if start < 0:
        raise SystemExit(f"error: object {object_id} not in the model file")
    end = text.find("</object>", start)
    body = text[start:end]
    vx = re.findall(r'<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"', body)
    tr = re.findall(r'<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"', body)
    if not vx or not tr:
        raise SystemExit(f"error: object {object_id} has no mesh ({len(vx)} vertices, {len(tr)} triangles)")
    return np.array(vx, dtype=np.float64), np.array(tr, dtype=np.int64)


def load(path: str) -> dict:
    with zipfile.ZipFile(path) as z:
        root = ET.fromstring(z.read("3D/3dmodel.model"))
        items = root.findall("m:build/m:item", NS)
        if len(items) != 1:
            raise SystemExit(f"error: {path} has {len(items)} build items; this tool takes one")
        item = items[0]
        build = transform(item.get("transform"))
        obj = root.find(f"m:resources/m:object[@id='{item.get('objectid')}']", NS)
        verts, tris, others = [], [], []
        comps = obj.findall("m:components/m:component", NS) if obj is not None else []
        if comps:
            verts, tris, others = read_parts(z, comps, build, path)
        else:
            v, t = read_mesh(z.read("3D/3dmodel.model"), item.get("objectid"))
            verts.append((np.c_[v, np.ones(len(v))] @ build.T)[:, :3])
            tris.append(t)
        settings = {}
        try:
            cfg = ET.fromstring(z.read("Metadata/model_settings.config"))
            o = cfg.find("object")
            if o is not None:
                settings = {md.get("key"): md.get("value") for md in o.findall("metadata")}
        except KeyError:
            pass
        # The maker's layer heights by height (Studio's height range modifier), which the STL loses:
        # a plate recipe carries them as the `stl:` item's `layer_ranges:` (tools/bambu/src/layer-ranges.ts).
        ranges = []
        try:
            for r in ET.fromstring(z.read("Metadata/layer_config_ranges.xml")).iter("range"):
                h = next((o.text for o in r.findall("option") if o.get("opt_key") == "layer_height"), None)
                if h is not None:
                    ranges.append((float(r.get("min_z")), float(r.get("max_z")), float(h)))
        except KeyError:
            pass
    v = np.vstack(verts)
    t = np.vstack(tris)
    lo, hi = v.min(0), v.max(0)
    shift = np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]])
    v = v - shift
    # Each left-out part's box, in the STL's own frame (centred in x and y, standing on z = 0).
    parts = [(kind, name, ov.min(0) - shift, ov.max(0) - shift) for kind, name, ov in others]
    return {"v": v, "t": t, "settings": settings, "ranges": ranges, "parts": parts}


def read_parts(z: zipfile.ZipFile, comps: list, build: np.ndarray, path: str) -> tuple[list, list, list]:
    """The object's normal parts as meshes, and its other parts (modifier, blocker) with their kind
    and name. Studio keeps a modifier box and a support blocker as parts beside the letter; they are
    not geometry to print, so only normal parts go in the STL and the others are reported."""
    subtype, part_name = part_subtypes(z)
    verts, tris, others = [], [], []
    for c in comps:
        ref = c.get(P_PATH, "/3D/3dmodel.model").lstrip("/")
        v, t = read_mesh(z.read(ref), c.get("objectid"))
        m = build @ transform(c.get("transform"))
        v = (np.c_[v, np.ones(len(v))] @ m.T)[:, :3]
        kind = subtype.get(c.get("objectid"), "normal_part")
        if kind == "negative_part":
            # A cut changes the shape, and a recipe cannot carry it: an STL without it is wrong.
            raise SystemExit(f"error: {path} cuts its mesh with a negative part "
                             f"({part_name.get(c.get('objectid'), '')!r}); this tool cannot apply it. "
                             "Export the STL from Bambu Studio, which applies the cut.")
        if kind != "normal_part":
            others.append((kind, part_name.get(c.get("objectid"), ""), v))
            continue
        tris.append(t + sum(len(x) for x in verts))
        verts.append(v)
    if not verts:
        raise SystemExit(f"error: {path} has no normal part to print")
    return verts, tris, others


def part_subtypes(z: zipfile.ZipFile) -> tuple[dict[str, str], dict[str, str]]:
    """{part id: subtype} and {part id: name} from model_settings.config; empty when it has none."""
    try:
        cfg = ET.fromstring(z.read("Metadata/model_settings.config"))
    except KeyError:
        return {}, {}
    kinds, names = {}, {}
    for part in cfg.iter("part"):
        kinds[part.get("id")] = part.get("subtype", "normal_part")
        names[part.get("id")] = next((m.get("value") for m in part.findall("metadata")
                                      if m.get("key") == "name"), "")
    return kinds, names


def write_stl(path: str, v: np.ndarray, t: np.ndarray, name: str) -> str:
    tri = v[t].astype(np.float32)
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    ln = np.linalg.norm(n, axis=1, keepdims=True)
    n = np.divide(n, ln, out=np.zeros_like(n), where=ln > 0).astype(np.float32)
    rec = np.zeros(len(t), dtype=[("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")])
    rec["n"], rec["v"] = n, tri
    header = name.encode("ascii", "replace")[:80].ljust(80, b" ")
    data = header + struct.pack("<I", len(t)) + rec.tobytes()
    with open(path, "wb") as f:
        f.write(data)
    return hashlib.sha256(data).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--info", action="store_true", help="report only, write no STL")
    ap.add_argument("files", nargs="+")
    a = ap.parse_args()
    if not a.info and len(a.files) != 2:
        raise SystemExit("error: give <project.3mf> <out.stl>, or --info <project.3mf> ...")
    srcs = a.files if a.info else a.files[:1]
    for src in srcs:
        log("read_start", file=repr(src))
        d = load(src)
        size = d["v"].max(0) - d["v"].min(0)
        s = d["settings"]
        keys = ["layer_height", "enable_support", "support_type", "support_threshold_angle",
                "wall_loops", "sparse_infill_density", "outer_wall_speed"]
        print(f"{src}\n  size_mm={size[0]:.1f}x{size[1]:.1f}x{size[2]:.1f} triangles={len(d['t'])} "
              + " ".join(f"{k}={s[k]}" for k in keys if k in s))
        if d["ranges"]:
            print("  layer_ranges: # the maker's, at full size; copy into the recipe's stl: item")
            for lo, hi, h in d["ranges"]:
                print(f"    - {{ from_mm: {lo:g}, to_mm: {hi:g}, layer_mm: {h:g} }}")
        for kind, name, plo, phi in d["parts"]:
            print(f"  left out: {kind} {name!r}, box x {plo[0]:.2f}..{phi[0]:.2f} y {plo[1]:.2f}..{phi[1]:.2f} "
                  f"z {plo[2]:.2f}..{phi[2]:.2f} mm (STL frame); a recipe carries it as a setting, not a mesh")
        if not a.info:
            sha = write_stl(a.files[1], d["v"], d["t"], s.get("name", "mesh"))
            print(f"  wrote={a.files[1]} sha256={sha}")
            log("wrote", file=repr(a.files[1]), sha256=sha)
    return 0


if __name__ == "__main__":
    sys.exit(main())
