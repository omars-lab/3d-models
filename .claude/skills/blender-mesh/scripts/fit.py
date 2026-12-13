"""Give a socket part room for the part that goes into it, in Blender (no window).

    blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/fit.py -- measure <socket.stl> <insert.stl> [gap_mm]
    blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/fit.py -- cut <socket.stl> <out.stl> <gap_mm> <insert.stl> [<insert.stl> ...]
    (also carve, place, slim, trim and lead-in: see each mode_ function, and the skill's SKILL.md table)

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
SLOT_MIN_MM3 = 0.4  # trim: a marking slot that takes less is too shallow to see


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
    # Not checked by volume: Solidify's shell already measures as the solid it bounds, so a union
    # that works leaves the volume unchanged (tried 2026-12-10: neck at 0.05 failed the check).
    # The cut that uses it is checked instead (mode_cut).
    boolean(g, insert, "UNION")
    return g


def boolean(a, b, op, solver=None):
    m = a.modifiers.new(op, "BOOLEAN")
    m.operation = op
    m.solver = solver or SOLVER
    m.object = b
    apply(a, m)


def boolean_checked(a, b, op, done):
    """boolean, then done(a) must hold; if not, undo and try the exact solver once, then fail
    loud. The Manifold solver hands back its input unchanged when it cannot work on a mesh,
    with no error: a joint test's shoulder piece came back as the whole torso (2026-12-10)."""
    keep = copy(a)
    boolean(a, b, op)
    if done(a):
        bpy.data.objects.remove(keep)
        return a
    log("boolean_retry", part=a.name, op=op, msg="no change with " + SOLVER + ", trying EXACT")
    name = a.name
    bpy.data.objects.remove(a)
    keep.name = name
    boolean(keep, b, op, "EXACT")
    if not done(keep):
        log("fit_failed", socket=name, msg=op + " did nothing with either solver")
        sys.exit(1)
    return keep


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
    written_closed.open_edges = open_edges   # the file's own count, for a caller that reports it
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
        cut_at_gap_mm3=round(stats(b)[2], 2), gap_mm=gap, cut_box=box_of(b))


def box_of(obj):
    """x, y and z ranges in mm, as text: where a cut reaches (to place a crop box, say)."""
    vs = [v.co for v in obj.data.vertices]
    if not vs:
        return "none"
    return ",".join(f"{min(v[i] for v in vs):.2f}..{max(v[i] for v in vs):.2f}" for i in range(3))


def mode_cut(args):
    socket, out, gap = load(args[1]), args[2], float(args[3])
    before = stats(socket)[2]
    for path in args[4:]:
        v = stats(socket)[2]   # every insert given must take something: Manifold's no-op would not
        socket = boolean_checked(socket, grown(load(path), gap), "DIFFERENCE", lambda o, v=v: stats(o)[2] < v - 0.01)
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
    # The most a carve can take: the emblem's outline (a prism along y: its volume over its
    # length) times the depth. More means the prism also skinned faces inside the part (a socket's
    # wall, the back wall's inside): the pocket took 48 mm3 against its 23 (2026-12-10).
    ys = [v.co.y for v in emblem.data.vertices]
    most = stats(emblem)[2] / (max(ys) - min(ys)) * depth * 1.1
    back = copy(part)
    back.location.y += depth
    bpy.context.view_layer.objects.active = back
    bpy.ops.object.transform_apply(location=True)
    boolean(emblem, back, "DIFFERENCE")
    boolean(part, emblem, "DIFFERENCE")
    part = drop_slivers(part)
    pieces, open_edges, vol = stats(part)
    # Checked on the boolean's own result, before anything is written and before a voxel rebuild,
    # whose own drift would count as carved.
    removed = before - vol
    if removed > most or removed < 0.1:
        log("fit_failed", socket=part.name, msg="carve took more than the emblem's outline times its depth (inner faces "
            "inside the prism: start it in front of them), or nothing", removed_mm3=round(removed, 2), most_mm3=round(most, 2))
        sys.exit(1)
    method = "boolean"
    if pieces != 1 or open_edges or not written_closed(part, out, HAIRLINES):
        log("fit_fallback", socket=part.name, pieces=pieces, open_edges=open_edges, voxel_mm=VOXEL_MM)
        bpy.context.view_layer.objects.active = part
        part.data.remesh_voxel_size = VOXEL_MM
        bpy.ops.object.voxel_remesh()
        part = drop_slivers(slim(part))
        method = f"voxel-{VOXEL_MM}mm"
        pieces, open_edges, _ = stats(part)
        if pieces != 1 or open_edges or not written_closed(part, out):
            log("fit_failed", socket=part.name, msg="not one closed piece even as voxels", pieces=pieces, open_edges=open_edges)
            sys.exit(1)
    log("carved", part=part.name, depth_mm=depth, removed_mm3=round(removed, 2), most_mm3=round(most, 2), method=method, out=out)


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


def cube(scale, location):
    bpy.ops.mesh.primitive_cube_add()
    c = bpy.context.active_object
    c.scale, c.location = scale, location
    bpy.ops.object.transform_apply(location=True, scale=True)
    return c


def crop_to_box(part, b):
    """Keep what lies in the box b = [xmin, xmax, ymin, ymax, zmin, zmax]."""
    box = cube(((b[1] - b[0]) / 2, (b[3] - b[2]) / 2, (b[5] - b[4]) / 2),
               ((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2))

    def inside(o):
        pts = [v.co for v in o.data.vertices]
        return bool(pts) and all(b[2 * i] - 0.01 <= min(p[i] for p in pts) and max(p[i] for p in pts) <= b[2 * i + 1] + 0.01
                                 for i in range(3))
    part = boolean_checked(part, box, "INTERSECT", inside)
    bpy.data.objects.remove(box)
    return part


# Where trim tries slots, in order: axis, which way, name. The back (+y) first, then the front and
# the two sides (an arm lying on its side has no back there), then the top, 1 mm down.
SLOT_SIDES = ((1, 1, "back"), (1, -1, "front"), (0, 1, "right"), (0, -1, "left"), (2, 1, "top"))


def slotted_on(part, vs, band, lo, notches, axis, sign):
    """A copy of part with notches slots on one side, or None if any slot misses (takes under
    SLOT_MIN_MM3): then the pieces could not be told apart. Slots are 0.8 mm wide, 1 mm in,
    2.5 mm tall (top: 1 mm down), 1.5 mm apart."""
    pool = vs if axis == 2 else band
    edge = max(sign * v[axis] for v in pool) * sign
    near = [v for v in pool if abs(v[axis] - edge) < 1.0]
    other = 0 if axis == 2 else 1 - axis
    mid = (min(v[other] for v in near) + max(v[other] for v in near)) / 2
    trial = copy(part)
    for i in range(notches):
        sc, loc = [0.4, 0.4, 1.25], [0.0, 0.0, lo[2] + 2.75]
        if axis == 2:
            sc, loc = [0.4, 0.4, 1.0], [0.0, (min(v[1] for v in near) + max(v[1] for v in near)) / 2, 0.0]
        sc[axis], loc[axis] = 1.0, edge
        loc[other] = mid + (i - (notches - 1) / 2) * 1.5
        n = cube(sc, loc)
        v0 = stats(trial)[2]
        boolean(trial, n, "DIFFERENCE")
        bpy.data.objects.remove(n)
        if v0 - stats(trial)[2] < SLOT_MIN_MM3:
            bpy.data.objects.remove(trial)
            return None
    return trial


def tagged(part, vs, lo, hi, notches):
    """No side has room (a small curved arm): a 1 mm tag on the bed under the part's lowest point,
    with notches holes through it, read from below; it also gives a part that touches the bed at a
    point something to stand on. The tag runs 8 mm out toward the side the part reaches less far,
    and the holes sit at its outer end; it fails if the part above fills them."""
    foot = [v for v in vs if v[2] < lo[2] + 0.6]
    cx = sum(v[0] for v in foot) / len(foot)
    cy = sum(v[1] for v in foot) / len(foot)
    out_y = 1.0 if hi[1] - cy < cy - lo[1] else -1.0
    tag = cube(((1.5 * notches + 2.0) / 2, 4.0, 0.5), (cx, cy + out_y * 4.0, lo[2] + 0.5))
    v0 = stats(part)[2]
    grew = lambda o: stats(o)[2] - v0 > 0.5   # noqa: E731  (Manifold's silent no-op leaves it unchanged)
    # The part with a solid tag, to check the holes against: the part above can cover them.
    solid = boolean_checked(copy(part), tag, "UNION", grew)
    full = stats(solid)[2]
    bpy.data.objects.remove(solid)
    for i in range(notches):
        h = cube((0.4, 0.4, 1.0), (cx + (i - (notches - 1) / 2) * 1.5, cy + out_y * 6.5, lo[2] + 0.5))
        boolean(tag, h, "DIFFERENCE")
        bpy.data.objects.remove(h)
    part = boolean_checked(part, tag, "UNION", grew)
    bpy.data.objects.remove(tag)
    holes = full - stats(part)[2]   # each hole takes 0.8 x 0.8 x 1 mm from the tag when nothing fills it
    if holes < 0.9 * notches * 0.64:
        log("fit_failed", socket=part.name, msg="the part covers the tag's holes, so the mark cannot be read",
            holes_mm3=round(holes, 2), want_mm3=round(notches * 0.64, 2))
        sys.exit(1)
    return part


def marked(part, notches, sides):
    """Mark part with notches slots, on the first side that takes them all, else a tag. Slots sit
    1.5 to 4 mm above the bed, so they do not take from what stands on it (a head stands on a thin
    ring), at the outer edge of that band, not of the whole part: a head is round, and its widest
    point is far above."""
    vs = [v.co.copy() for v in part.data.vertices]
    lo = [min(v[i] for v in vs) for i in range(3)]
    hi = [max(v[i] for v in vs) for i in range(3)]
    band = [v for v in vs if lo[2] + 1.5 < v[2] < lo[2] + 4.0] or vs
    for axis, sign, name in SLOT_SIDES:
        if name not in sides:
            continue
        trial = slotted_on(part, vs, band, lo, notches, axis, sign)
        if trial is not None:
            bpy.data.objects.remove(part)
            return trial, name
    if "tag" not in sides:   # the recipe says where the marks are; a tag it does not name misleads
        log("fit_failed", socket=part.name, msg="no allowed side took the slots, and tag is not allowed", sides=",".join(sides))
        sys.exit(1)
    return tagged(part, vs, lo, hi, notches), "tag"


def mode_trim(args):
    # trim <in.stl> <out.stl> <xmin> <xmax> <ymin> <ymax> <zmin> <zmax> <notches> [sides]: keep only what
    # lies in the box (a test piece cut from a large part, so a fit test does not print the whole
    # part), then mark it with <notches> small slots (or holes in a tag), so test pieces that look
    # alike can be told apart once off the bed (joint test, 2026-12-10). Give the part's own frame
    # as it prints: z = its bottom on the bed. A box of +-999 keeps the whole part.
    part, out = load(args[1]), args[2]
    b = [float(a) for a in args[3:9]]
    notches = int(args[9])
    # sides: where marks may go, comma-separated (back,front,right,left,top,tag), tried in that
    # order; a slot must not land on the joint under test (an arm's wrist hole opens on its side).
    # It fails when none of them takes the marks.
    sides = args[10].split(",") if len(args) > 10 else [s[2] for s in SLOT_SIDES] + ["tag"]
    unknown = set(sides) - {s[2] for s in SLOT_SIDES} - {"tag"}
    if unknown:
        log("fit_failed", msg="unknown side for marks: " + ",".join(sorted(unknown)) + " (back,front,right,left,top,tag)")
        sys.exit(1)
    if any(abs(x) < 999 for x in b):
        part = crop_to_box(part, b)
    part = drop_slivers(part)
    before = stats(part)[2]
    side = None
    if notches:
        part, side = marked(part, notches, sides)
    pieces, open_edges, vol = stats(part)
    # Hairline open edges where a tag meets a curved part are let through, so the file is not
    # finished: whoever calls trim must mend it (admesh) and run Studio's mesh check, as
    # tools/ldraw/build-lib.sh's mend and studio_check do. The log line says when it is needed.
    if pieces != 1 or open_edges > HAIRLINES or not written_closed(part, out, HAIRLINES):
        log("fit_failed", socket=part.name, msg="trimmed piece is not one closed piece", pieces=pieces, open_edges=open_edges)
        sys.exit(1)
    filed = written_closed.open_edges   # the float32 file can show more than the mesh in memory
    log("trimmed", part=part.name, notches=notches, side=side, notch_mm3=round(before - vol, 2),
        open_edges=filed, needs_mend=int(filed > 0), out=out)


def hole_mouths(obj, radius):
    """[(x, y, z of the mouth)] of every round hole of this radius that opens upward. A hole's
    wall faces point at its axis, so each wall face's centre moved `radius` along its normal lands
    on the axis; faces of one hole land together. A pin's wall points away from its axis and lands
    scattered, so pins are not found. Needs 24 or more wall faces on one axis (bikar draws 48)."""
    axes = []   # [(x, y, [faces])]: a face joins the first axis within 0.05 mm of where it lands
    for f in obj.data.polygons:
        if abs(f.normal.z) > 0.01:
            continue
        c = f.center + f.normal * radius
        for ax in axes:
            if abs(ax[0] - c.x) < 0.05 and abs(ax[1] - c.y) < 0.05:
                ax[2].append(f)
                break
        else:
            axes.append((c.x, c.y, [f]))
    mouths = []
    for _, _, faces in axes:
        if len(faces) < 24:
            continue
        xs = [f.center.x + f.normal.x * radius for f in faces]
        ys = [f.center.y + f.normal.y * radius for f in faces]
        top = max(obj.data.vertices[i].co.z for f in faces for i in f.vertices)
        mouths.append((sum(xs) / len(xs), sum(ys) / len(ys), top))
    return mouths


def mode_lead_in(args):
    # lead-in <in.stl> <out.stl> <hole_diameter_mm> <run_mm>: a 45-degree countersink, run_mm
    # deep, at the mouth of every round hole of that diameter that opens upward (a pin's socket on
    # a cut face). The cone starts inside the hole and ends above the face, so it never shares the
    # part's own surface (see the rule in SKILL.md). Keeps the piece count (a plate object may hold
    # two halves) and fails when no hole is found or the file does not read back closed.
    part, out, dia, run = load(args[1]), args[2], float(args[3]), float(args[4])
    bm = bmesh.new()
    bm.from_mesh(part.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(part.data)
    bm.free()
    pieces0, open0, before = stats(part)
    r = dia / 2
    mouths = hole_mouths(part, r)
    log("holes_found", part=part.name, holes=len(mouths), hole_mm=dia, pieces=pieces0, open_edges=open0,
        at=";".join(f"{x:.2f},{y:.2f},{z:.2f}" for x, y, z in mouths))
    if not mouths:
        log("fit_failed", part=part.name, msg="no upward hole of that diameter: check the diameter (pin plus gap)")
        sys.exit(1)
    below, above = 0.1, 0.2   # how far the cone reaches past the hole wall and past the face
    cones = []
    for x, y, top in mouths:
        z0, z1 = top - run - below, top + above
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r - below, radius2=r + run + above,
                                        depth=z1 - z0, location=(x, y, (z0 + z1) / 2))
        cones.append(bpy.context.active_object)
    for o in list(bpy.data.objects):
        o.select_set(o in cones)
    bpy.context.view_layer.objects.active = cones[0]
    if len(cones) > 1:
        bpy.ops.object.join()
    cutter = bpy.context.active_object
    part = boolean_checked(part, cutter, "DIFFERENCE", lambda o: stats(o)[2] < before - 0.001)
    pieces, open_edges, vol = stats(part)
    if pieces != pieces0 or open_edges or not written_closed_pieces(part, out, pieces0):
        log("fit_failed", part=part.name, msg="lead-in changed the piece count or left open edges",
            pieces=pieces, open_edges=open_edges)
        sys.exit(1)
    log("led_in", part=part.name, holes=len(mouths), run_mm=run, removed_mm3=round(before - vol, 3),
        volume_mm3=round(vol, 1), out=out)


def written_closed_pieces(obj, out, pieces):
    """written_closed for a file that holds `pieces` separate solids (a plate object's two halves)."""
    for o in list(bpy.data.objects):
        o.select_set(o == obj)
    bpy.ops.wm.stl_export(filepath=out, export_selected_objects=True)
    back = load(out)
    bm = bmesh.new()
    bm.from_mesh(back.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(back.data)
    bm.free()
    got, open_edges, _ = stats(back)
    bpy.data.objects.remove(back)
    log("read_back", socket=obj.name, pieces=got, open_edges=open_edges, expected_pieces=pieces)
    return got == pieces and open_edges == 0


MODES = {"measure": mode_measure, "cut": mode_cut, "carve": mode_carve, "place": mode_place, "slim": mode_slim,
         "trim": mode_trim, "lead-in": mode_lead_in}


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    run = MODES.get(args[0] if args else "")
    if run is None:
        log("fit_failed", msg="mode must be one of " + ", ".join(MODES))
        sys.exit(1)
    run(args)


main()
