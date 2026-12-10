"""Give a socket part room for the part that goes into it, in Blender (no window).

    blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/fit.py -- measure <socket.stl> <insert.stl> [gap_mm]
    blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/fit.py -- cut <socket.stl> <out.stl> <gap_mm> <insert.stl> [<insert.stl> ...]

Both meshes must be in the same frame: the assembled pose (BrickFigure.scad show="posed"). The
library draws every joint with no gap, and a 4x copy of no gap is still none, so parts printed as
drawn would not go together. `cut` grows each insert outward by the gap (Blender's Solidify, even
thickness, joined to the insert) and subtracts it from the socket with the exact boolean, so every
face the two parts share moves apart by the gap, whatever the joint's shape. `measure` reports the
overlap as drawn and the volume a cut would take, to see which parts meet and where.

Logs ev=measured / ev=fitted with volumes in cubic mm; ev=fit_failed and exit 1 when the socket
does not stay one closed piece.
"""

import os
import sys
import time

import bmesh
import bpy

SOLVER = os.environ.get("FIT_SOLVER", "MANIFOLD")
SLIVER_MM3 = 1.0
VOXEL_MM = 0.05
MAX_TRIS = 200_000


def log(ev, **kv):
    stamp = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    print(f"{stamp} pid={os.getpid()} ev={ev} " + " ".join(f"{k}={v}" for k, v in kv.items()), flush=True)


def load(path):
    bpy.ops.wm.stl_import(filepath=path)
    obj = bpy.context.selected_objects[0]
    obj.name = os.path.basename(path)
    return obj


def stats(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    open_edges = sum(1 for e in bm.edges if len(e.link_faces) != 2)
    seen, pieces = set(), 0
    for f in bm.faces:
        if f.index in seen:
            continue
        pieces += 1
        stack = [f]
        seen.add(f.index)
        while stack:
            for e in stack.pop().edges:
                for h in e.link_faces:
                    if h.index not in seen:
                        seen.add(h.index)
                        stack.append(h)
    vol = bm.calc_volume(signed=False)
    bm.free()
    return pieces, open_edges, vol


def apply(obj, mod):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def grown(insert, gap):
    """A copy of the insert, grown outward by gap on every face."""
    g = insert.copy()
    g.data = insert.data.copy()
    bpy.context.collection.objects.link(g)
    m = g.modifiers.new("grow", "SOLIDIFY")
    m.thickness = gap
    m.offset = 1.0  # outward, with normals out
    m.use_even_offset = True
    m.use_rim = True
    apply(g, m)
    # Solidify gives a hollow shell (the insert's surface to gap outside it), not a solid: join the
    # insert itself in, or what the insert already overlaps as drawn is left as an island.
    boolean(g, insert, "UNION")
    return g


def boolean(a, b, op):
    m = a.modifiers.new(op, "BOOLEAN")
    m.operation = op
    m.solver = SOLVER
    m.object = b
    apply(a, m)


def copy(obj):
    c = obj.copy()
    c.data = obj.data.copy()
    bpy.context.collection.objects.link(c)
    return c


def drop_slivers(obj):
    """Keep the largest piece. A cut where two flat faces met can leave slivers; a sliver is
    dropped (and logged), a real piece is not: any other piece over SLIVER_MM3 fails the fit."""
    name = obj.name
    for o in list(bpy.data.objects):
        o.select_set(o == obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.mesh.separate(type="LOOSE")
    bits = sorted(bpy.context.selected_objects, key=lambda o: stats(o)[2], reverse=True)
    for b in bits[1:]:
        v = stats(b)[2]
        log("sliver", socket=name, volume_mm3=round(v, 3))
        if v > SLIVER_MM3:
            log("fit_failed", socket=name, msg="a second real piece", volume_mm3=round(v, 2))
            sys.exit(1)
        bpy.data.objects.remove(b)
    bits[0].name = name
    return bits[0]


def slim(obj):
    """Thin a voxel-built mesh (millions of triangles, far finer than a 0.4 mm nozzle draws, and
    more than the plate builder can hold) to at most MAX_TRIS. Not with Blender's own collapse: it
    has no guard against flipping a face, and on the brick figure it folded thousands of triangles
    through each other (2026-12-09). thin.py runs MeshLab's quadric collapse with flips refused,
    and fails loud if any face still crosses another. Runs before any piece count: counting pieces
    walks every face in Python, too slow on millions. Logged; the caller re-checks it closed."""
    before = len(obj.data.polygons)
    if before <= MAX_TRIS:
        log("slimmed", part=obj.name, faces_before=before, faces_after=before)
        return obj
    import subprocess
    import tempfile
    work = tempfile.mkdtemp(prefix="slim-")
    raw, thin = os.path.join(work, "raw.stl"), os.path.join(work, "thin.stl")
    for o in list(bpy.data.objects):
        o.select_set(o == obj)
    bpy.ops.wm.stl_export(filepath=raw, export_selected_objects=True)
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "thin.py")
    log("thin_start", part=obj.name, faces=before)
    run = subprocess.run(["uv", "run", "-q", "--with", "pymeshlab", "python", script, raw, thin,
                          "--max", str(MAX_TRIS)], capture_output=True, text=True, timeout=3600)
    print(run.stdout + run.stderr, flush=True)
    if run.returncode != 0:
        log("fit_failed", part=obj.name, msg="thinning left crossing faces or failed", code=run.returncode)
        sys.exit(1)
    name = obj.name
    bpy.data.objects.remove(obj)
    obj = load(thin)
    obj.name = name
    log("slimmed", part=name, faces_before=before, faces_after=len(obj.data.polygons))
    return obj

# A mesh that is closed in Blender can read back from an STL (float32 points, no links between
# faces) with a few hairline open edges where points sat a hair apart, while rebuilding it as
# voxels turned it into millions of faces that folded when thinned
# (docs/issues/brick-figure-folded-faces.md). So a fresh cut may read back with up to HAIRLINES
# open edges before falling back. This is only the fallback's trigger, not the check that the file
# is sound: "it sliced" proved nothing (the 3x carved cap sliced, and Studio's mesh check still
# found 124 broken edges in it, 2026-12-10). The build's last step runs Studio's own mesh check
# (build-figure.sh, studio_check) on every printed part.
HAIRLINES = 400


def written_closed(obj, out, hairlines=0):
    """Write obj to out and read it back: the slicer gets the file, not the mesh in memory.
    hairlines: how many open edges the read-back may show (see HAIRLINES)."""
    for o in list(bpy.data.objects):
        o.select_set(o == obj)
    bpy.ops.wm.stl_export(filepath=out, export_selected_objects=True)
    back = load(out)
    bm = bmesh.new()
    bm.from_mesh(back.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(back.data)
    bm.free()
    pieces, open_edges, _ = stats(back)
    bpy.data.objects.remove(back)
    log("read_back", socket=obj.name, pieces=pieces, open_edges=open_edges, allowed=hairlines)
    return pieces == 1 and open_edges <= hairlines


def mode_measure(args):
    socket, insert = load(args[1]), load(args[2])
    gap = float(args[3]) if len(args) > 3 else 0.2
    a = copy(socket)
    boolean(a, insert, "INTERSECT")
    drawn = stats(a)[2]
    g = grown(insert, gap)
    b = copy(socket)
    boolean(b, g, "INTERSECT")
    log("measured", socket=socket.name, insert=insert.name, overlap_drawn_mm3=round(drawn, 2),
        cut_at_gap_mm3=round(stats(b)[2], 2), gap_mm=gap)


def mode_cut(args):
    socket, out, gap = load(args[1]), args[2], float(args[3])
    before = stats(socket)[2]
    for path in args[4:]:
        boolean(socket, grown(load(path), gap), "DIFFERENCE")
    socket = drop_slivers(socket)
    pieces, open_edges, vol = stats(socket)
    method = "boolean"
    if pieces != 1 or open_edges or not written_closed(socket, out, HAIRLINES):
        # Where flat faces met a gap apart, the boolean can leave points a hair apart that an
        # STL (no links between faces) reads back as open edges. Rebuild as a voxel solid,
        # always closed; edges round by under VOXEL_MM. Logged, never silent.
        log("fit_fallback", socket=socket.name, pieces=pieces, open_edges=open_edges, voxel_mm=VOXEL_MM)
        bpy.context.view_layer.objects.active = socket
        socket.data.remesh_voxel_size = VOXEL_MM
        bpy.ops.object.voxel_remesh()
        socket = drop_slivers(slim(socket))
        method = f"voxel-{VOXEL_MM}mm"
        pieces, open_edges, vol = stats(socket)
        if pieces != 1 or open_edges or not written_closed(socket, out):
            log("fit_failed", socket=socket.name, msg="not one closed piece even as voxels", pieces=pieces, open_edges=open_edges)
            sys.exit(1)
    log("fitted", socket=socket.name, gap_mm=gap, removed_mm3=round(before - vol, 2), method=method, out=out)


def mode_carve(args):
    # carve <part.stl> <emblem.stl> <out.stl> <depth_mm>: cut the emblem depth deep into the
    # faces that look toward -y (the figure's front). The emblem minus the part moved depth toward
    # +y is the emblem's share of a depth-deep skin on those faces (plus air in front), and is cut
    # from the part. It used to be part - ((part - moved part) & emblem): the same solid, but that
    # cutter shares the part's own outer surface, and the result, clean inside Blender, wrote an
    # STL that Studio read as 198 broken edges (1.5x cap) and 21 pieces (1.5x torso), 2026-12-10.
    part, emblem, out, depth = load(args[1]), load(args[2]), args[3], float(args[4])
    before = stats(part)[2]
    back = copy(part)
    back.location.y += depth
    bpy.context.view_layer.objects.active = back
    bpy.ops.object.transform_apply(location=True)
    boolean(emblem, back, "DIFFERENCE")
    boolean(part, emblem, "DIFFERENCE")
    part = drop_slivers(part)
    pieces, open_edges, vol = stats(part)
    method = "boolean"
    if pieces != 1 or open_edges or not written_closed(part, out, HAIRLINES):
        log("fit_fallback", socket=part.name, pieces=pieces, open_edges=open_edges, voxel_mm=VOXEL_MM)
        bpy.context.view_layer.objects.active = part
        part.data.remesh_voxel_size = VOXEL_MM
        bpy.ops.object.voxel_remesh()
        part = drop_slivers(slim(part))
        method = f"voxel-{VOXEL_MM}mm"
        pieces, open_edges, vol = stats(part)
        if pieces != 1 or open_edges or not written_closed(part, out):
            log("fit_failed", socket=part.name, msg="not one closed piece even as voxels", pieces=pieces, open_edges=open_edges)
            sys.exit(1)
    log("carved", part=part.name, depth_mm=depth, removed_mm3=round(before - vol, 2), method=method, out=out)


def mode_place(args):
    # place <in.stl> <out.stl>: set the part on z = 0, centred on x and y, as it prints, and
    # report the size and how much of it touches the bed (a part that touches at a point falls).
    part, out = load(args[1]), args[2]
    vs = [v.co.copy() for v in part.data.vertices]
    lo = [min(v[i] for v in vs) for i in range(3)]
    hi = [max(v[i] for v in vs) for i in range(3)]
    for v in part.data.vertices:
        v.co.x -= (lo[0] + hi[0]) / 2
        v.co.y -= (lo[1] + hi[1]) / 2
        v.co.z -= lo[2]
    part.data.update()
    bed = sum(f.area for f in part.data.polygons if f.normal.z < -0.999 and all(part.data.vertices[i].co.z < 0.01 for i in f.vertices))
    if not written_closed(part, out, HAIRLINES):
        log("fit_failed", socket=part.name, msg="placed file is not one closed piece")
        sys.exit(1)
    log("placed", part=part.name, size_mm="x".join(f"{hi[i] - lo[i]:.1f}" for i in range(3)), on_bed_mm2=round(bed, 1), out=out)


def mode_slim(args):
    # slim <in.stl> <out.stl>: thin an already built mesh the same way, and check it closed.
    part, out = load(args[1]), args[2]
    bm = bmesh.new()
    bm.from_mesh(part.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(part.data)
    bm.free()
    bm = bmesh.new()
    bm.from_mesh(part.data)
    before = bm.calc_volume(signed=False)
    bm.free()
    part = slim(part)
    pieces, open_edges, vol = stats(part)
    if pieces != 1 or open_edges or not written_closed(part, out):
        log("fit_failed", socket=part.name, msg="slimmed mesh is not one closed piece", pieces=pieces, open_edges=open_edges)
        sys.exit(1)
    log("slim_done", part=part.name, volume_change_mm3=round(vol - before, 2), out=out)


MODES = {"measure": mode_measure, "cut": mode_cut, "carve": mode_carve, "place": mode_place, "slim": mode_slim}


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    run = MODES.get(args[0] if args else "")
    if run is None:
        log("fit_failed", msg="mode must be one of " + ", ".join(MODES))
        sys.exit(1)
    run(args)


main()
