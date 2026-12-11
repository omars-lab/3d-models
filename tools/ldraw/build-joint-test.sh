#!/usr/bin/env bash
# Build the brick figure's joint test: each socket the first 1.5x print found too loose, cut at
# three gaps, as small pieces to try on the parts already printed.
#
#   tools/ldraw/build-joint-test.sh 1.5
#
# Omar, 2026-12-10, after brick-figures-1: "hands are too lose, arms ars loose after snapping and
# head too loose"; he chose a test print with 3 gaps each over one guessed number. The first print
# used 0.15 mm a side at the neck and wrist and 0.2 at the shoulder (build-figure.sh).
#
#   neck      a whole head, its neck hole cut at 0.00 / 0.05 / 0.10 mm; tried on the printed torso
#   wrist     a whole right arm, its wrist hole cut at 0.00 / 0.05 / 0.10; tried on a printed hand
#   shoulder  the torso's right shoulder only (a trimmed piece, not the whole torso), its arm hole
#             cut at 0.05 / 0.10 / 0.15; tried on a printed arm. The arm's lip passed at 0.2, so
#             the shoulder keeps more room than the others.
#
# Each piece carries 1, 2 or 3 marks, and 1 mark is the tightest gap: slots low on a head's back
# or a shoulder piece's back, and holes in a thin tag on the bed under each arm,
# clear of its wrist hole (fit.py `trim`). No mark sits where the joint's hole opens.
# Writes src/BrickFigures/joint-test<k>x/<joint>-<n>.stl, each turned the way the figure's part
# prints and set on the bed. Needs what build-figure.sh needs, and its ldraw<k>x/ library parts.
set -euo pipefail

k="${1:?usage: build-joint-test.sh <k>   (times true size, e.g. 1.5)}"
root="$(cd "$(dirname "$0")/../.." && pwd)"
openscad="${OPENSCAD:-/Applications/OpenSCAD-2021.01.app/Contents/MacOS/OpenSCAD}"
blender="${BLENDER:-blender}"
src="$root/src/BrickFigures"
out="$src/joint-test${k}x"
work="$(mktemp -d)"
mkdir -p "$out"
[ -d "$src/ldraw${k}x" ] || { echo "no $src/ldraw${k}x: run tools/ldraw/build-figure.sh $k <new folder> first" >&2; exit 1; }

# log, blend, fit, scad, need, mend and studio_check, shared with build-figure.sh.
. "$root/tools/ldraw/build-lib.sh"

log build_start "k=$k work=$work"
for n in torso head arm-right arm-left hand-right; do
  scad -D 'show="posed"' -D "name=\"$n\"" -o "$work/posed-$n.stl"; need "$work/posed-$n.stl" posed; done

# A whole part (head, arm): cut, turned as it prints (BrickFigure.scad `printed`), marked, placed.
# sides: where its marks may go, never where the joint's hole opens (fit.py trim).
whole() { local joint="$1" socket="$2" gap="$3" i="$4" sides="$5"; shift 5
  local v="$work/$joint-$i"; mkdir -p "$v"; local ins=(); for p in "$@"; do ins+=("$work/posed-$p.stl"); done
  fit cut "$work/posed-$socket.stl" "$v/$socket.stl" "$gap" "${ins[@]}"; need "$v/$socket.stl" cut
  scad -D 'show="print"' -D "name=\"$socket\"" -D "fitted=\"$v/\"" -D 'head_file="head"' -o "$v/print.stl"; need "$v/print.stl" print   # the test heads carry no face
  fit trim "$v/print.stl" "$v/slotted.stl" -999 999 -999 999 -999 999 "$i" "$sides"; need "$v/slotted.stl" trim
  fit place "$v/slotted.stl" "$out/$joint-$i.stl"; need "$out/$joint-$i.stl" place
  log piece "joint=$joint gap_mm=$gap slots=$i out=$out/$joint-$i.stl"; }

i=1; for g in 0.00 0.05 0.10; do whole neck head "$g" "$i" back torso; i=$((i + 1)); done
i=1; for g in 0.00 0.05 0.10; do whole wrist arm-right "$g" "$i" tag hand-right; i=$((i + 1)); done

# The shoulder: the torso cut for both arms, then only its right shoulder kept. The torso prints
# as posed, so the box is in the posed frame. At 1.5x the right arm's cut reaches x -11.4 to -7.6,
# y -6.0 to 4.1 and z -17.2 to -1.4 (fit.py measure, cut_box, at 0.15): the box keeps all of it,
# down to z -18 (the torso's bottom is at -19.2). The first box stopped at z -12 and cut the
# socket's lower part off (review, 2026-12-10).
i=1; for g in 0.05 0.10 0.15; do
  v="$work/shoulder-$i"; mkdir -p "$v"
  fit cut "$work/posed-torso.stl" "$v/torso.stl" "$g" "$work/posed-arm-right.stl" "$work/posed-arm-left.stl"; need "$v/torso.stl" cut
  fit trim "$v/torso.stl" "$v/slotted.stl" -12 -3.5 -7 7 -18 0.5 "$i" back; need "$v/slotted.stl" trim   # the back only, as the recipe says: the arm hole opens on one side, its pin reaches near the other, and the socket touches the front
  fit place "$v/slotted.stl" "$out/shoulder-$i.stl"; need "$out/shoulder-$i.stl" place
  log piece "joint=shoulder gap_mm=$g slots=$i out=$out/shoulder-$i.stl"; i=$((i + 1))
done

# The cap as it prints next, on the same plate: no emblem, a round sticker pocket on its crown,
# upside down (Omar, 2026-12-10). Its head gap is unchanged (0.15, not reported loose), so it starts
# from the figure build's fitted cap, cut against the head (cut cap 0.15 head).
v="$work/cap"; mkdir -p "$v"
scad -D 'show="posed"' -D 'name="cap"' -o "$work/posed-cap.stl"
need "$work/posed-cap.stl" posed
fit cut "$work/posed-cap.stl" "$v/cap.stl" 0.15 "$work/posed-head.stl"; need "$v/cap.stl" cut
scad -D 'show="emblem"' -D 'name="cap"' -o "$v/patch.stl"; need "$v/patch.stl" emblem
fit carve "$v/cap.stl" "$v/patch.stl" "$v/cap-carved.stl" "$patch_depth"; need "$v/cap-carved.stl" carve
scad -D 'show="print"' -D 'name="cap"' -D "fitted=\"$v/\"" -o "$v/print.stl"; need "$v/print.stl" print
fit place "$v/print.stl" "$out/cap-patch.stl"; need "$out/cap-patch.stl" place
log piece "joint=cap out=$out/cap-patch.stl"

bad=0; for f in "$out"/*.stl; do mend "$f"; studio_check "$f" || bad=1; done
[ "$bad" = 0 ] || { log build_failed "step=studio_check msg=\"a test piece failed the Studio mesh check; see the studio_check lines\""; exit 1; }

rm -rf "$work"
log build_done "k=$k out=$out"
