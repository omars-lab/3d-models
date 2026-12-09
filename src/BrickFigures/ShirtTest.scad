// Brick-figure shirt test (D-133): how small can a role emblem print and still read?
//
// One flat plate with the CTO emblem inlaid in a second color at 1, 2, 3 and 4 times the size it
// has on a true-size brick figure's shirt. On the figure the emblem box is 7.2 mm square (the shirt
// is about 10.6 to 15.4 mm wide and 12.8 mm tall; personalbook docs/role-icons/directions/figure/
// figure.svg, rect.shirt-emblem), so the emblem's 24-unit grid is 0.3 mm a unit at 1x and its
// 2-unit line is 0.6 mm wide. The smallest size whose lines come out clean and separate picks the
// scale of the printed figures. Flush inlay 1.2 mm deep, as the coasters (D-126).
//
// The emblem comes in as outlines from emblems/the-cto.scad (the make-stencil skill's svg_outline.py
// --stroke 2), never as an imported SVG.
//
//   part = "base"  - the plate, color 1, with the emblem pockets and the engraved size labels.
//   part = "inlay" - the emblems, color 2, sitting flush in the pockets.
//
//   openscad -D 'part="base"'  -o src/BrickFigures/shirt-test-base.stl  src/BrickFigures/ShirtTest.scad
//   openscad -D 'part="inlay"' -o src/BrickFigures/shirt-test-inlay.stl src/BrickFigures/ShirtTest.scad
//
// set = "roles" is the second shirt (Omar's pick, 2026-12-09: "More emblems on shirt"): the three
// busiest other emblems (The Maintainer, The Philosopher, The Learner, outlined the same way) at
// 2x and 3x, so the figure's size is not judged on the CTO emblem alone. Labels are the role's
// first letter and the size.
//
//   openscad -D 'set="roles"' -D 'part="base"'  -o src/BrickFigures/shirt-roles-base.stl  src/BrickFigures/ShirtTest.scad
//   openscad -D 'set="roles"' -D 'part="inlay"' -o src/BrickFigures/shirt-roles-inlay.stl src/BrickFigures/ShirtTest.scad

include <emblems/the-cto.scad>
include <emblems/the-maintainer.scad>
include <emblems/the-philosopher.scad>
include <emblems/the-learner.scad>

part = "base";        // "base" or "inlay"
set = "cto";          // "cto" or "roles"

unit_1x = 0.3;        // mm per emblem unit at true shirt size (7.2 mm box / 24 units)
// One cell per [emblem, scale]; emblem 0 is the CTO's, 1 to 3 the roles set's.
cells = set == "cto" ? [[0, 1], [0, 2], [0, 3], [0, 4]]
      : set == "roles" ? [[1, 2], [1, 3], [2, 2], [2, 3], [3, 2], [3, 3]]
      : assert(false, str("ShirtTest: set must be \"cto\" or \"roles\", got \"", set, "\""));
sizes = [for (c = cells) c[1]];
letters = ["", "M ", "P ", "L "];
plate = 2.4;          // plate thickness
inlay = 1.2;          // inlay depth, flush with the top (D-126)
border = 4;           // plate around each emblem
label_band = 7;       // strip under the emblems for the engraved size labels
label_depth = 0.6;
gap = 3;              // space between cells

function box(k) = 24 * unit_1x * k;
function cell(k) = box(k) + 2 * border;
function x_at(i) = i == 0 ? 0 : x_at(i - 1) + cell(sizes[i - 1]) + gap;
tallest = cell(sizes[len(sizes) - 1]);
width = x_at(len(sizes) - 1) + cell(sizes[len(sizes) - 1]);

module emblem(e, k) {
    scale([unit_1x * k, unit_1x * k])
        if (e == 0) polygon(points = cto_emblem_points, paths = cto_emblem_paths);
        else if (e == 1) polygon(points = maintainer_emblem_points, paths = maintainer_emblem_paths);
        else if (e == 2) polygon(points = philosopher_emblem_points, paths = philosopher_emblem_paths);
        else polygon(points = learner_emblem_points, paths = learner_emblem_paths);
}

module at(i) {
    k = sizes[i];
    translate([x_at(i) + cell(k) / 2, label_band + tallest / 2, 0]) children();
}

module emblems_2d() { for (i = [0 : len(sizes) - 1]) at(i) emblem(cells[i][0], sizes[i]); }

module base() {
    difference() {
        cube([width, label_band + tallest, plate]);
        translate([0, 0, plate - inlay]) linear_extrude(inlay + 0.01) emblems_2d();
        for (i = [0 : len(sizes) - 1])
            translate([x_at(i) + cell(sizes[i]) / 2, label_band / 2, plate - label_depth])
                linear_extrude(label_depth + 0.01)
                    text(str(letters[cells[i][0]], sizes[i], "x"), size = 3.5, halign = "center", valign = "center");
    }
}

module inlay_part() { translate([0, 0, plate - inlay]) linear_extrude(inlay) emblems_2d(); }

if (part == "base") base();
else if (part == "inlay") inlay_part();
else assert(false, str("ShirtTest: part must be \"base\" or \"inlay\", got \"", part, "\""));
