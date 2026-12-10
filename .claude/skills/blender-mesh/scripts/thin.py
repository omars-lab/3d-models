"""Thin a dense mesh (a voxel rebuild, millions of triangles) to at most --max triangles without
folding it, and count faces that cross each other.

Blender's own collapse (Decimate COLLAPSE) has no guard against a collapse that flips a face, and
on the brick figure it left thousands of triangles folded through each other: closed and
consistently wound, so the closed-solid check passed, but Studio drew spikes and could not slice
it cleanly (2026-12-09). MeshLab's quadric edge collapse can refuse any collapse that flips a face
(preservenormal) or changes the surface's topology (preservetopology), which is the standard fix.

    uv run --with pymeshlab python .claude/skills/blender-mesh/scripts/thin.py in.stl out.stl [--max 200000]
    uv run --with pymeshlab python .claude/skills/blender-mesh/scripts/thin.py --check part.stl [part.stl ...]

Logs ev=thinned / ev=crossing per file. The crossing count is a report, not a gate: MeshLab's
self-intersection test flags tens of thousands of faces on a clean voxel mesh, so it cannot pass
or fail a part on its own (docs/issues/brick-figure-folded-faces.md). Judge a part by Blender's
count and by how Studio shows it.
"""
import os
import sys
import time

import pymeshlab


def log(ev, **kv):
    t = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    print(f"{t} pid={os.getpid()} ev={ev} " + " ".join(f"{k}={v}" for k, v in kv.items()), flush=True)


def crossing(ms):
    """Faces that cross another face (not counting neighbours that share a point)."""
    ms.compute_selection_by_self_intersections_per_face()
    return ms.current_mesh().selected_face_number()


def thin(src, out, most):
    ms = pymeshlab.MeshSet()
    ms.load_new_mesh(src)
    ms.meshing_merge_close_vertices(threshold=pymeshlab.PureValue(1e-5))
    before = ms.current_mesh().face_number()
    if before > most:
        ms.meshing_decimation_quadric_edge_collapse(
            targetfacenum=most, preservenormal=True, preservetopology=True,
            preserveboundary=True, optimalplacement=True, planarquadric=True, qualitythr=0.3)
    after = ms.current_mesh().face_number()
    bad = crossing(ms)
    ms.save_current_mesh(out, binary=True)
    log("thinned", part=os.path.basename(src), faces_before=before, faces_after=after, crossing=bad, out=out)


def check(paths):
    worst = 0
    for p in paths:
        ms = pymeshlab.MeshSet()
        ms.load_new_mesh(p)
        ms.meshing_merge_close_vertices(threshold=pymeshlab.PureValue(1e-5))
        bad = crossing(ms)
        worst = max(worst, bad)
        log("crossing", part=os.path.basename(p), faces=ms.current_mesh().face_number(), crossing=bad)
    log("crossing_done", files=len(paths), most=worst)


def main(argv):
    if argv and argv[0] == "--check":
        check(argv[1:])
    most = 200_000
    if "--max" in argv:
        i = argv.index("--max")
        most = int(argv[i + 1])
        argv = argv[:i] + argv[i + 2:]
    if len(argv) != 2:
        print(__doc__)
        sys.exit(2)
    thin(argv[0], argv[1], most)


if __name__ == "__main__":
    main(sys.argv[1:])
