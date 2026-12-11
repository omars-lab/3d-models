// A brick figure at k times true size (3x on brick-figures-1), made of separate parts that fit together like a real one
// (Omar, 2026-12-09: "is the lego man composable like actual legos"; a whole figure on
// brick-figures-1, wearing a cap, the role's emblem cut into the shirt and the hat; first built at
// 4x, then 3x on his "make smaller, one plate" when 4x came to 18 hours of printing).
//
// The whole figure is built by tools/ldraw/build-figure.sh <k> <folder> [shirt ...]; the steps below are what it runs.
//
// The parts are the LDraw library's (credit lines beside each mesh in ldraw<k>x/), converted with
//   node tools/ldraw/ldraw-to-stl.mjs <id> --scale <k> --keep-origin --allow-open --out <raw>
//   blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/repair.py -- <raw> src/BrickFigures/ldraw<k>x/<id>.stl
// so each sits where the library puts it, and is put together here in the library's own pose:
// the placements of shortcut part 76382 (torso, arms, hands) and 3815c01 (hips, legs), the head
// and hat 24 units above the torso, the hips 32 below it.
//
//   OpenSCAD -D 'show="assembly"' -o figure.png src/BrickFigures/BrickFigure.scad

show = "assembly";

k = 1.5;          // times true size
S = 0.4 * k;    // mm per library unit
dir = str("ldraw", k, "x/");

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

// One part where it sits in the assembly, for fitting: -D 'show="posed"' -D 'name="torso"'
name = "torso";
if (show == "posed")
    for (p = parts) if (p[0] == name) part(p);

// ── The emblem, carved into the shirt and the cap ───────────────────────────────────────────────
// Omar, 2026-12-09: "a version of the icon where its carved into hat and shirt". Cut into the
// fitted parts (figure<k>x/, joint gaps already in), straight in from the front (-y, where the cap's
// peak points), carve_depth deep measured along y, so the cut keeps its depth on the cap's
// curved crown: the part minus itself moved back carve_depth is a skin on the front faces, and the
// emblem's share of that skin is what is removed.
include <emblems/the-cto.scad>

carve_depth = 1.0;
// name: emblem mm per emblem unit, centre (x, z) in mm, how far forward (-y, mm) the cut reaches,
// and where it starts (y, mm). It must start in front of every inner face that looks forward: the
// carve skins every face that looks toward -y inside the prism, so a prism starting at y = +5 also
// cut the emblem into the inside of the torso's back wall and the cap's inner wall by the stud
// (2026-12-10: the cap's 7 mm pocket took 48 mm3, twice its own volume). The torso's starts just
// behind its skin (the shirt front is at y = -10 units, the skin carve_depth behind it): started
// at the torso's middle, the 1.75x emblem (x -8.7 to 8.7 mm at 1.5x) also passed through the
// shoulder sockets' region (x -11.4 to -7.6: fit.py measure). On a torso cut at 0.2 it took
// 117 mm3 either way (2026-12-10), so no socket wall was cut, but the start now sits in front of
// them. fit.py carve fails when a cut takes more than the emblem's outline times the depth.
// Sizes and places are given at 4x and scale with k. The torso's emblem was k times the true-size
// shirt box (0.3 mm a unit, ShirtTest.scad); on the first 1.5x print it read too small, and Omar
// asked for "atleast .1.75x bigger" (2026-12-10), so it is 1.75 times that, about 17 mm across at
// 1.5x, centred on the shirt front (the torso runs 0 to -32 units).
emblem_grow = 1.75;
emblem_z = -16 * S;
carve = [
    ["torso", 1.2 * k / 4 * emblem_grow, [0, emblem_z], 95, carve_depth + 0.05 - 10 * S],
];
// The cap carries no emblem: its 0.6 mm lines came out wrong, and Omar wants "an emblem / circle
// patch placehodler where we cna put a sticker of an icon" (2026-12-10). A round pocket on the
// crown's front, patch_depth deep along y so its floor follows the crown; the cut runs from
// y = -16 (at 4x), inside the crown's front wall, to y = -30, just past the crown's front, so it
// neither reaches the inner walls nor nicks the peak.
patch_d = 7.0 * k / 1.5;    // mm across: 7 mm at 1.5x, for a 6 to 7 mm round sticker
// Its depth (0.6 mm) and the emblem's (1.0) are fit.py carve's argument: patch_depth and
// carve_depth in tools/ldraw/build-lib.sh, read by both builds. carve_depth here only places the
// torso prism's start, and must match.
module patch_prism()
    translate([0, 0, 43 * k / 4]) rotate([90, 0, 0]) translate([0, 0, 16 * k / 4])
        linear_extrude(14 * k / 4) circle(d = patch_d, $fn = 64);
fitted = str("figure", k, "x/");

// The shirt's front: "emblem" (the CTO emblem) or a word carved in its place, such as a name
// (Omar, 2026-12-11: "one with LANA and another with YARA and thrid with the bigger icon").
//   OpenSCAD -D 'show="emblem"' -D 'name="torso"' -D 'shirt="LANA"' -o prism.stl ...
// A word is bold capitals about 3.6 mm tall at 1.5x (size 5), 4 letters about 15 mm across, so its
// strokes are about 0.7 mm. It sits lower than the emblem, its middle at -21 units, where the
// shirt front is wide enough: at the emblem's height and 17 mm across, the first and last letters
// ran off the front onto the sloped sides (render, 2026-12-11).
// A longer word is set smaller so it stays about 15 mm across: bold capitals here run about 0.7
// of the size each, plus the 5% spacing (a 6-letter word like MARIAM would be 22 mm at size 5 and
// run onto the sloped sides). Shorter words keep size 5. At most shirt_letters_max (6) letters: a
// stroke is about 0.14 of the size, so 6 letters (size 3.4) keeps strokes about 0.48 mm, over one
// nozzle pass, and 11 letters would be 0.26 mm and not print (review, 2026-12-11).
// build-figure.sh refuses a longer word before it gets here.
shirt = "emblem";
shirt_letters_max = 6;
assert(shirt == "emblem" || len(shirt) <= shirt_letters_max, str("shirt \"", shirt, "\": at most ", shirt_letters_max, " letters"));
shirt_text_size = min(5, 15 / (0.7 * 1.05 * max(1, len(shirt)))) * k / 1.5;
shirt_text_z = -21 * S;
module shirt_shape(unit)
    if (shirt == "emblem") scale([unit, unit]) polygon(points = cto_emblem_points, paths = cto_emblem_paths);
    else translate([0, shirt_text_z - emblem_z])
        text(shirt, size = shirt_text_size, spacing = 1.05, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");

module emblem_prism(unit, at, reach, from)
    translate([at[0], 0, at[1]]) rotate([90, 0, 0]) translate([0, 0, -from])   // y from `from` out to -reach
        linear_extrude(reach + from) shirt_shape(unit);

// The emblem's shape for one part; .claude/skills/blender-mesh/scripts/fit.py `carve` does the cut (OpenSCAD's own boolean
// fails on these meshes):
//   OpenSCAD -D 'show="emblem"' -D 'name="torso"' -o prism.stl src/BrickFigures/BrickFigure.scad
//   blender -b --factory-startup --python .claude/skills/blender-mesh/scripts/fit.py -- carve figure<k>x/torso.stl prism.stl out.stl 1.0
// A face on the head: two eyes and a smile, a slight engraving, face_depth (0.5 mm) in
// tools/ldraw/build-lib.sh (Omar, 2026-12-11: "also on the faces, can we add an ecnraving for eyes
// and smile ? slight engraving"). Sizes at 1.5x, scaled with k: eyes 1.4 mm across, 4.8 mm apart;
// the smile an arc 0.8 mm wide (two nozzle passes), 5.9 mm across (the 3.2 mm ring cut 1.2 mm
// below its centre: 2 * sqrt(3.2^2 - 1.2^2)). The head's round front is at
// y = -13 units with its top at 0 (library frame, before the head is placed 24 units up); the
// face's middle sits 11 units down. The prism starts at y = -10.8 units, behind the carve's skin
// (the front plus 0.5 mm) and in front of the head's hollow, so it cuts only the front.
face_z = (24 - 11) * S;      // the face's middle, in the posed frame
module face_shape()
    let(m = k / 1.5) {
        for (x = [-2.4, 2.4]) translate([x * m, 1.0 * m]) circle(d = 1.4 * m, $fn = 24);
        translate([0, 0.2 * m]) intersection() {
            difference() { circle(r = 3.2 * m, $fn = 64); circle(r = 2.4 * m, $fn = 64); }
            translate([-4 * m, -4 * m]) square([8 * m, 2.8 * m]);   // the bottom of the ring only
        }
    }
module face_prism()
    translate([0, 0, face_z]) rotate([90, 0, 0]) translate([0, 0, 10.8 * S])
        linear_extrude(8 * S) face_shape();

module emblem_for(n)
    if (n == "cap") patch_prism();
    else if (n == "head") face_prism();
    else let(c = [for (e = carve) if (e[0] == n) e][0]) emblem_prism(c[1], c[2], c[3], c[4]);
if (show == "emblem") emblem_for(name);

// ── Print orientation ───────────────────────────────────────────────────────────────────────────
// Each printed part, taken out of the assembled pose (back to its own frame) and turned the way it
// prints. Chosen so every pin's layers run along it (a pin printed lying down shears at a layer):
// torso, head, hips and legs stand as assembled (neck post and hip pins upright, the carved
// emblem on an upright face, no support on it); each arm stands on its outer side with the
// shoulder pin up; each hand with its wrist pin up; the cap upside down, crown on the bed and its
// head hole open to the top. It first printed tilted onto its peak like the true-size cap
// (BrickCap.scad), and the support that filled its head hole was very hard to take off; Omar
// chose upside down (2026-12-10), knowing it needs about three times the support, all outside.
// fit.py `place` then sets each on z = 0.
//   OpenSCAD -D 'show="print"' -D 'name="arm-right"' -o out.stl src/BrickFigures/BrickFigure.scad
// -D 'fitted="<dir>/"' reads the fitted parts from another folder (the joint test's variants), and
// -D 'torso_carved="torso-LANA-carved"' one shirt's carved torso in it (build-figure.sh), and
// -D 'head_file="head"' a head with no face (the joint test's heads, build-joint-test.sh).
torso_carved = "torso-carved";
head_file = "head-carved";
// name, file in figure<k>x/, turn applied after the pose is undone
printed = [
    ["torso",      torso_carved,   [0, 0, 0]],
    ["head",       head_file,      [0, 0, 0]],
    ["cap",        "cap-carved",   [180, 0, 0]],
    ["hips",       "hips",         [0, 0, 0]],
    ["leg-right",  "leg-right",    [0, 0, 0]],
    ["leg-left",   "leg-left",     [0, 0, 0]],
    ["arm-right",  "arm-right",    [0, -90, 0]],   // shoulder pin points +x, toward the torso
    ["arm-left",   "arm-left",     [0, 90, 0]],    // shoulder pin points -x
    ["hand-right", "hand-right",   [-90, 0, 0]],   // wrist pin points -y in the hand's own frame
    ["hand-left",  "hand-left",    [-90, 0, 0]],
];

// Undo a placement: rotation transposed (the library's are rotations to three places), offset back.
function unplaced(P) = let(R = [[P[0][0], P[1][0], P[2][0]], [P[0][1], P[1][1], P[2][1]], [P[0][2], P[1][2], P[2][2]]],
    o = -(R * [P[0][3], P[1][3], P[2][3]]))
    [[R[0][0], R[0][1], R[0][2], o[0]], [R[1][0], R[1][1], R[1][2], o[1]], [R[2][0], R[2][1], R[2][2], o[2]], [0, 0, 0, 1]];

if (show == "print") {
    pr = [for (q = printed) if (q[0] == name) q][0];
    p = [for (q = parts) if (q[0] == name) q][0];
    rotate(pr[2]) multmatrix(unplaced(p[2])) import(str(fitted, pr[1], ".stl"));
}
