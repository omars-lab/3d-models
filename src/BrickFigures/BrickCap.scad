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
    }
}

// A cut through the socket's axis, for checking that only the socket's wall was moved.
if (section) intersection() { cap(); translate(axis) rotate([tilt, 0, 0]) translate([-20, 0, -20]) cube([40, 40, 40]); }
else cap();
