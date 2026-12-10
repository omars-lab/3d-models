// A true-size brick-figure cap that grips a real figure's head (D-133), for brick-figures-1.
//
// The shape is the LDraw library's cap, part 4485b "Minifig Cap with Long Flat Peak", converted with
// tools/ldraw/ldraw-to-stl.mjs to ldraw/4485b.stl (credit line in ldraw/4485b.stl.credit.txt). The
// library draws the socket for the head's stud at the stud's own 4.8 mm, with no gap
// (docs/research/ldraw-figure-base-consolidated.md §6). This opens only the socket, to `seat`; the
// outside is untouched. 4.95 mm is the hole the hat seat strip on the same plate is expected to
// pick; if the strip picks another, change `seat` and rebuild.
//
//   OpenSCAD -o src/BrickFigures/brick-cap.stl src/BrickFigures/BrickCap.scad
//   OpenSCAD -D seat=4.90 -o src/BrickFigures/brick-cap-4.90.stl src/BrickFigures/BrickCap.scad
//   OpenSCAD -D seat=5.00 -o src/BrickFigures/brick-cap-5.00.stl src/BrickFigures/BrickCap.scad
//
// Omar also picked caps at 4.90 and 5.00 mm (2026-12-09: "2 more caps"), so the one the strip picks
// already exists. They look alike, so `marks=true` presses 1, 2 or 3 dots (4.90, 4.95, 5.00) into
// the underside of the peak. Off by default: on the plate, Studio's headless slice reported empty
// layers in the crown of a dotted cap that sliced clean alone, cause not found
// (docs/issues/brick-figures-1-second-bed-plate.md, "The extras").
//   OpenSCAD -D section=true -o /tmp/cap-section.png src/BrickFigures/BrickCap.scad   (a cut through the socket)

seat = 4.95;
// Converted with --lay-flat, so the rim and peak rest on the bed (upright, the cap would touch the
// bed at one point with its peak in the air). The socket's axis turns with it.
//   node tools/ldraw/ldraw-to-stl.mjs 4485b --lay-flat --out src/BrickFigures/ldraw/4485b.stl
// From that run's log: ev=origin (where the socket's axis meets the head's top) and ev=lay_flat.
axis = [0, 2.442, 2.495];
tilt = 9.80;
socket_depth = 2.4;       // the library's socket: 6 LDraw units up from the head's top
// The band below the head's top is left as the library draws it: its inside is the head's own
// 10.4 mm (measured, a slice 1 mm below the head's top) and its wall only about 0.75 mm, so there
// is no room to open it. The socket is what grips.
crown_r = 6.0;            // the crown's outside at the head's top is about 5.94 mm from the axis
section = false;
marks = false;
dots = marks ? round((seat - 4.85) / 0.05) : 0;   // 4.90 -> 1, 4.95 -> 2, 5.00 -> 3
dot_d = 1.0;
dot_depth = 0.6;          // the cap is 3.1 mm thick there
dot_y = 6;                // on the peak's bed face (y 3.9 to 8.9, x within ±4.3 at y 6), in a row from x = -3, off the
                          // centre line: a dot at x = 0 left Studio slicing empty layers in the crown

// In the socket's frame: z = 0 is the head's top, +z up into the cap.
module socket_frame() { translate(axis) rotate([tilt, 0, 0]) children(); }

module cap() {
    difference() {
        union() {
            import("ldraw/4485b.stl");
            // The library's socket is a tube hanging from the cap's ceiling, with an empty ring
            // round it down to the head's top. Laid flat, the tube's lower end would print over
            // air. Nothing on a real head rises above its top but the stud, so fill the whole
            // crown above that level, out to its outer wall (filling less leaves sealed pockets).
            // The hull of the crown alone (the dome is convex, so its hull is the crown filled),
            // not of the whole cap, whose hull would bridge out over the peak.
            hull() intersection() {
                import("ldraw/4485b.stl");
                socket_frame() cylinder(r = crown_r, h = 10, $fn = 96);
            }
        }
        socket_frame() translate([0, 0, -0.01]) cylinder(d = seat, h = socket_depth + 0.01, $fn = 96);
        if (dots > 0) for (i = [0 : dots - 1])
            translate([-3 + i * 2 * dot_d, dot_y, -0.01]) cylinder(d = dot_d, h = dot_depth + 0.01, $fn = 24);
    }
}

// A cut through the socket's axis, for checking that only the socket's wall was moved.
if (section) intersection() { cap(); translate(axis) rotate([tilt, 0, 0]) translate([-20, 0, -20]) cube([40, 40, 40]); }
else cap();
