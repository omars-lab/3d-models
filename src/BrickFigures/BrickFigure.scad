// A brick figure at 4x true size, made of separate parts that fit together like a real one
// (Omar, 2026-12-09: "is the lego man composable like actual legos"; a whole figure on
// brick-figures-1 at 4x, wearing a cap, the role's emblem cut into the shirt and the hat).
//
// The parts are the LDraw library's (credit lines beside each mesh in ldraw4x/), converted with
//   node tools/ldraw/ldraw-to-stl.mjs <id> --scale 4 --keep-origin --allow-open --out <raw>
//   blender -b --factory-startup --python tools/ldraw/repair.py -- <raw> src/BrickFigures/ldraw4x/<id>.stl
// so each sits where the library puts it, and is put together here in the library's own pose:
// the placements of shortcut part 76382 (torso, arms, hands) and 3815c01 (hips, legs), the head
// and hat 24 units above the torso, the hips 32 below it.
//
//   OpenSCAD -D 'show="assembly"' -o figure.png src/BrickFigures/BrickFigure.scad

show = "assembly";

S = 1.6;   // mm per library unit at 4x (0.4 mm x 4)
dir = "ldraw4x/";

// The library's frame is y down; the meshes were turned z up by (x, y, z) -> (x, z, -y). A
// library placement (matrix M, offset t in units) becomes C M C^-1, offset C t S, here.
C = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
Ci = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
function placed(M, t) = let(R = C * M * Ci, o = C * t * S)
    [[R[0][0], R[0][1], R[0][2], o[0]], [R[1][0], R[1][1], R[1][2], o[1]], [R[2][0], R[2][1], R[2][2], o[2]], [0, 0, 0, 1]];
I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

// name, mesh, placement, color (for the picture only)
parts = [
    ["torso",      "973",   placed(I, [0, 0, 0]), "steelblue"],
    ["arm-right",  "3818",  placed([[0.985, -0.17, 0], [0.17, 0.985, 0], [0, 0, 1]], [-15.552, 9, 0]), "steelblue"],
    ["arm-left",   "3819",  placed([[0.985, 0.17, 0], [-0.17, 0.985, 0], [0, 0, 1]], [15.552, 9, 0]), "steelblue"],
    ["hand-right", "3820",  placed([[0.985, -0.12, 0.12], [0.17, 0.696, -0.696], [0, 0.707, 0.707]], [-23.69, 26.774, -9.898]), "gold"],
    ["hand-left",  "3820",  placed([[0.985, 0.12, -0.12], [-0.17, 0.696, -0.696], [0, 0.707, 0.707]], [23.69, 26.774, -9.898]), "gold"],
    ["head",       "3626c", placed(I, [0, -24, 0]), "gold"],
    ["cap",        "4485b", placed(I, [0, -24, 0]), "firebrick"],
    ["hips",       "3815b", placed(I, [0, 32, 0]), "dimgray"],
    ["leg-right",  "3816c", placed(I, [0, 44, 0]), "dimgray"],
    ["leg-left",   "3817c", placed(I, [0, 44, 0]), "dimgray"],
];

module part(p) multmatrix(p[2]) import(str(dir, p[1], ".stl"));

if (show == "assembly")
    for (p = parts) color(p[3]) part(p);
