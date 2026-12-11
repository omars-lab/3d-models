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
# or a shoulder piece's back (else a tag), and holes in a thin tag on the bed under each arm,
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
[ -d "$src/ldraw${k}x" ] || { echo "no $src/ldraw${k}x: run tools/ldraw/build-figure.sh $k first" >&2; exit 1; }

log() { printf '%s pid=%s ev=%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$$" "$1" "${*:2}"; }
blend() { local o; o="$("$blender" -b --factory-startup --python "$@" 2>&1)" || true
  printf '%s\n' "$o" | grep -E 'ev=(fitted|trimmed|placed|carved|boolean_retry|fit_failed|fit_fallback)|Error' || true
  if printf '%s\n' "$o" | grep -q -E 'ev=fit_failed'; then log build_failed "step=$(basename "$1") args=${*:3}"; exit 1; fi; }
fit() { blend "$root/.claude/skills/blender-mesh/scripts/fit.py" -- "$@"; }
scad() { "$openscad" -D "k=$k" "$@" "$src/BrickFigure.scad" 2>&1 | grep -E 'ERROR' || true; }
. "$root/tools/ldraw/mesh-checks.sh"

log build_start "k=$k work=$work"
for n in torso head arm-right arm-left hand-right; do scad -D 'show="posed"' -D "name=\"$n\"" -o "$work/posed-$n.stl"; done

# A whole part (head, arm): cut, turned as it prints (BrickFigure.scad `printed`), marked, placed.
# sides: where its marks may go, never where the joint's hole opens (fit.py trim).
whole() { local joint="$1" socket="$2" gap="$3" i="$4" sides="$5"; shift 5
  local v="$work/$joint-$i"; mkdir -p "$v"; local ins=(); for p in "$@"; do ins+=("$work/posed-$p.stl"); done
  fit cut "$work/posed-$socket.stl" "$v/$socket.stl" "$gap" "${ins[@]}"
  scad -D 'show="print"' -D "name=\"$socket\"" -D "fitted=\"$v/\"" -o "$v/print.stl"
  fit trim "$v/print.stl" "$v/slotted.stl" -999 999 -999 999 -999 999 "$i" "$sides"
  fit place "$v/slotted.stl" "$out/$joint-$i.stl"
  log piece "joint=$joint gap_mm=$gap slots=$i out=$out/$joint-$i.stl"; }

i=1; for g in 0.00 0.05 0.10; do whole neck head "$g" "$i" back torso; i=$((i + 1)); done
i=1; for g in 0.00 0.05 0.10; do whole wrist arm-right "$g" "$i" tag hand-right; i=$((i + 1)); done

# The shoulder: the torso cut for both arms, then only its right shoulder kept. The torso prints
# as posed, so the box is in the posed frame: the arm's pin sits inside x -11.4 to -4.8 and
# z -16.6 to -1.6 there.
i=1; for g in 0.05 0.10 0.15; do
  v="$work/shoulder-$i"; mkdir -p "$v"
  fit cut "$work/posed-torso.stl" "$v/torso.stl" "$g" "$work/posed-arm-right.stl" "$work/posed-arm-left.stl"
  fit trim "$v/torso.stl" "$v/slotted.stl" -12 -3.5 -7 7 -12 0.5 "$i" back,front   # not the sides: the arm hole opens on one, and its pin reaches near the other
  fit place "$v/slotted.stl" "$out/shoulder-$i.stl"
  log piece "joint=shoulder gap_mm=$g slots=$i out=$out/shoulder-$i.stl"; i=$((i + 1))
done

# The cap as it prints next, on the same plate: no emblem, a round sticker pocket on its crown,
# upside down (Omar, 2026-12-10). Its head gap is unchanged (0.15, not reported loose), so it starts
# from the figure build's fitted cap, cut against the head (cut cap 0.15 head).
v="$work/cap"; mkdir -p "$v"
scad -D 'show="posed"' -D 'name="cap"' -o "$work/posed-cap.stl"
fit cut "$work/posed-cap.stl" "$v/cap.stl" 0.15 "$work/posed-head.stl"
scad -D 'show="emblem"' -D 'name="cap"' -o "$v/patch.stl"
fit carve "$v/cap.stl" "$v/patch.stl" "$v/cap-carved.stl" 0.6
scad -D 'show="print"' -D 'name="cap"' -D "fitted=\"$v/\"" -o "$v/print.stl"
fit place "$v/print.stl" "$out/cap-patch.stl"
log piece "joint=cap out=$out/cap-patch.stl"

bad=0; for f in "$out"/*.stl; do mend "$f"; studio_check "$f" || bad=1; done
[ "$bad" = 0 ] || { log build_failed "step=studio_check msg=\"a test piece failed the Studio mesh check; see the studio_check lines\""; exit 1; }

rm -rf "$work"
log build_done "k=$k out=$out"
