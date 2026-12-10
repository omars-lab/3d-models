"""Repair a part converted by ldraw-to-stl.mjs into one closed solid, in Blender (no window).

    blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/repair.py -- <in.stl> <out.stl>

The library builds a part from smaller pieces that overlap, and leaves out faces nobody sees once
parts are joined (where a leg covers the hips, inside a hand's clip). So a converted torso is two
solids that cut through each other, with holes. Blender is the repair tool picked for this
(docs/research/ldraw-figure-base-consolidated.md section 3.3 asked for a standard tool; Omar chose
it on 2026-12-09 as the most capable): merge points that coincide, fill each hole, then join the
overlapping pieces with Blender's exact boolean (a union of the mesh with itself). If that still
leaves an open edge or a second piece, the part is rebuilt as a voxel solid at 0.1 mm, which is
always closed but rounds edges a little; that is logged, so it is never silent.

Ends with ev=repaired (pieces, open_edges, method, volume) or ev=repair_failed and exit 1.
"""

import sys
import time
import os

import bmesh
import bpy

VOXEL_MM = 0.1


def log(ev, **kv):
    stamp = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    print(f"{stamp} pid={os.getpid()} ev={ev} " + " ".join(f"{k}={v}" for k, v in kv.items()), flush=True)


def stats(obj):
    """Pieces (face islands), edges not shared by exactly two faces, and volume in cubic mm."""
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
            g = stack.pop()
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen:
                        seen.add(h.index)
                        stack.append(h)
    volume = bm.calc_volume(signed=False)
    bm.free()
    return pieces, open_edges, volume


def main():
    src, dst = sys.argv[sys.argv.index("--") + 1:][:2]
    name = os.path.basename(src)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.stl_import(filepath=src)
    obj = bpy.context.selected_objects[0]
    bpy.context.view_layer.objects.active = obj
    log("loaded", part=name, pieces_open_volume=",".join(str(round(x, 1)) for x in stats(obj)))

    # 1. Merge coincident points, fill every hole, turn all faces outward.
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.holes_fill(bm, edges=bm.edges, sides=0)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()

    # 2. Join the overlapping pieces: an exact boolean union of the mesh with itself.
    empty = bpy.data.objects.new("empty", bpy.data.meshes.new("empty"))
    bpy.context.collection.objects.link(empty)
    mod = obj.modifiers.new("selfunion", "BOOLEAN")
    mod.operation = "UNION"
    mod.solver = "EXACT"
    mod.use_self = True
    mod.object = empty
    bpy.ops.object.modifier_apply(modifier=mod.name)
    method = "exact-union"
    pieces, open_edges, volume = stats(obj)

    # 3. Fallback: a voxel solid, always closed. Logged, never silent.
    if pieces != 1 or open_edges:
        log("repair_fallback", part=name, pieces=pieces, open_edges=open_edges, voxel_mm=VOXEL_MM)
        obj.data.remesh_voxel_size = VOXEL_MM
        bpy.ops.object.voxel_remesh()
        method = f"voxel-{VOXEL_MM}mm"
        pieces, open_edges, volume = stats(obj)

    if pieces != 1 or open_edges:
        log("repair_failed", part=name, pieces=pieces, open_edges=open_edges)
        sys.exit(1)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.wm.stl_export(filepath=dst, export_selected_objects=True, ascii_format=False)
    log("repaired", part=name, pieces=pieces, open_edges=open_edges, method=method, volume_mm3=round(volume, 1), out=dst)


main()
