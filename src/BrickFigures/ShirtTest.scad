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

include <emblems/the-cto.scad>

part = "base";        // "base" or "inlay"

unit_1x = 0.3;        // mm per emblem unit at true shirt size (7.2 mm box / 24 units)
sizes = [1, 2, 3, 4]; // the scales tried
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

module emblem(k) {
    scale([unit_1x * k, unit_1x * k]) polygon(points = cto_emblem_points, paths = cto_emblem_paths);
}

module at(i) {
    k = sizes[i];
    translate([x_at(i) + cell(k) / 2, label_band + tallest / 2, 0]) children();
}

module emblems_2d() { for (i = [0 : len(sizes) - 1]) at(i) emblem(sizes[i]); }

module base() {
    difference() {
        cube([width, label_band + tallest, plate]);
        translate([0, 0, plate - inlay]) linear_extrude(inlay + 0.01) emblems_2d();
        for (i = [0 : len(sizes) - 1])
            translate([x_at(i) + cell(sizes[i]) / 2, label_band / 2, plate - label_depth])
                linear_extrude(label_depth + 0.01)
                    text(str(sizes[i], "x"), size = 3.5, halign = "center", valign = "center");
    }
}

module inlay_part() { translate([0, 0, plate - inlay]) linear_extrude(inlay) emblems_2d(); }

if (part == "base") base();
else if (part == "inlay") inlay_part();
else assert(false, str("ShirtTest: part must be \"base\" or \"inlay\", got \"", part, "\""));
