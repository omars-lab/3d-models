#!/usr/bin/env python3
"""A sliced 3MF's build items as bed-placed triangles, with the standard library only.

Moved out of print_review.py (2026-12-26) so a check that needs only the geometry runs under any
Python 3. print_review.py imports Pillow at its top, so the send's reach check, which imported
plate_objects from it, stopped at the import under a Python with no Pillow and refused a good
plate (garland-lana-yara, 2026-12-24). print_review.py imports these back, so its callers are
unchanged.
"""
import re

NUM = r"(-?[0-9.]+(?:[eE][-+]?[0-9]+)?)"


def transform(text, with_z=False):
    """A 3MF transform (12 numbers, row-vector form) as a function of (x, y) -> (x, y), or of
    (x, y, z) -> (x, y, z) with_z."""
    m = [float(v) for v in text.split()] if text else [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
    if with_z:
        return lambda x, y, z: (x * m[0] + y * m[3] + z * m[6] + m[9], x * m[1] + y * m[4] + z * m[7] + m[10],
                                x * m[2] + y * m[5] + z * m[8] + m[11])
    return lambda x, y: (x * m[0] + y * m[3] + m[9], x * m[1] + y * m[4] + m[10])


def plate_objects(zf, with_z=False):
    """[(object id, [triangle as three (x, y) bed points])] for every build item of a 3MF; the
    points are (x, y, z) with_z."""
    model = zf.read("3D/3dmodel.model").decode()
    comps = {}
    for oid, body in re.findall(r'<object id="([^"]+)"[^>]*>(.*?)</object>', model, re.S):
        # Each attribute is read on its own: an optional transform group after a lazy match
        # never captures, which once dropped a component's offset (ball-1's plain slice).
        comps[oid] = [(re.search(r'path="([^"]+)"', c).group(1), re.search(r'objectid="([^"]+)"', c).group(1),
                       (re.search(r'transform="([^"]*)"', c) or [None, ""])[1])
                      for c in re.findall(r"<component\b[^>]*/>", body)]
    meshes = {}

    def mesh(path, oid):
        if (path, oid) not in meshes:
            text = zf.read(path.lstrip("/")).decode()
            body = re.search(rf'<object id="{oid}"[^>]*>(.*?)</object>', text, re.S).group(1)
            vs = [tuple(map(float, v)) for v in re.findall(rf'<vertex x="{NUM}" y="{NUM}" z="{NUM}"', body)]
            ts = [(int(a), int(b), int(c)) for a, b, c in re.findall(r'<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"', body)]
            meshes[(path, oid)] = (vs, ts)
        return meshes[(path, oid)]

    # A support blocker or modifier is a part of the object that does not print (Studio marks its
    # subtype in model_settings.config). Drawn, a keychain's loop blocker showed as a solid ball
    # (keychains-lana-yara, 2026-12-22), so only the parts that print are drawn.
    try:
        cfg = zf.read("Metadata/model_settings.config").decode()
    except KeyError:
        cfg = ""
    unprinted = {pid for pid, kind in re.findall(r'<part id="([^"]+)" subtype="([^"]+)"', cfg)
                 if kind != "normal_part"}
    build = re.search(r"<build\b.*?</build>", model, re.S).group(0)
    out = []
    for tag in re.findall(r"<item\b[^>]*>", build):
        oid = re.search(r'objectid="([^"]+)"', tag).group(1)
        place = transform((re.search(r'transform="([^"]*)"', tag) or [None, ""])[1], True)
        tris = []
        for path, sub, t in comps.get(oid, []):
            if sub in unprinted:
                continue
            local = transform(t, True)
            vs, ts = mesh(path, sub)
            pts = [place(*local(*v)) if with_z else place(*local(*v))[:2] for v in vs]
            tris += [(pts[a], pts[b], pts[c]) for a, b, c in ts]
        out.append((oid, tris))
    return out
