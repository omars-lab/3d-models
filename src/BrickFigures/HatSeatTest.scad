// Brick-figure hat seat test (D-133): what hole does a printed hat need to grip a real figure's head?
//
// A strip of seven short hat crowns, each with a blind hole for the head's stud, from 4.80 to
// 5.10 mm across in 0.05 steps. The stud on a real figure's head is about 4.9 mm across and 1.8 mm
// tall (one hobbyist's calliper measurements; Flickr "Dimensions for Minifigure",
// https://www.flickr.com/photos/61628236@N05/8354305365). Press each crown onto a real head and note
// which holes go on, which hold the head upside down, and which split. The winner is the seat for
// hats printed to fit bought figures; our own larger figure gets its hats sized to its own head.
//
// Printed hole side up, so each hole is a clean round wall rather than a bridged ceiling. Hats are
// their own prints, separate from any figure part (D-133).
//
//   openscad -o src/BrickFigures/hat-seat-test.stl src/BrickFigures/HatSeatTest.scad

holes = [4.80, 4.85, 4.90, 4.95, 5.00, 5.05, 5.10];
labels = ["4.80", "4.85", "4.90", "4.95", "5.00", "5.05", "5.10"]; // str() would print 4.8 and 5
assert(len(labels) == len(holes), "HatSeatTest: one label per hole");
depth = 2.2;          // a little deeper than the 1.8 mm stud, so the crown seats on the head's top
crown_d = 9.4;        // about as wide as a hat's crown on a 10.2 mm head
crown_h = 4;
pitch = 13;           // centre to centre
tab = 1.2;            // the strip joining the crowns, carrying the labels
tab_depth = 11;       // how far the tab reaches below the crowns for the labels
label_depth = 0.6;

width = pitch * (len(holes) - 1) + crown_d + 4;

difference() {
    union() {
        for (i = [0 : len(holes) - 1])
            translate([2 + crown_d / 2 + i * pitch, tab_depth + crown_d / 2, 0]) cylinder(d = crown_d, h = crown_h, $fn = 96);
        cube([width, tab_depth + crown_d / 2, tab]);
    }
    for (i = [0 : len(holes) - 1]) {
        translate([2 + crown_d / 2 + i * pitch, tab_depth + crown_d / 2, crown_h - depth])
            cylinder(d = holes[i], h = depth + 0.01, $fn = 96);
        translate([2 + crown_d / 2 + i * pitch, tab_depth / 2, tab - label_depth])
            linear_extrude(label_depth + 0.01)
                text(labels[i], size = 2.4, halign = "center", valign = "center");
    }
}
