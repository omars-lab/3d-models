#!/usr/bin/env bash
# Build the brick figure at k times true size, from the LDraw library to print-ready parts.
#
#   tools/ldraw/build-figure.sh 3
#
# Writes src/BrickFigures/ldraw<k>x/ (each library part converted and repaired, with its credit
# line) and src/BrickFigures/figure<k>x/ (each part with its joint gaps, the carved torso and cap,
# and print/<part>.stl turned the way it prints and set on the bed). The steps, gaps and turns are
# explained in src/BrickFigures/BrickFigure.scad and figure<k>x/README.md. Blender jobs run one at a
# time: four at once ran the Mac out of memory (2026-12-09).
#
# Needs: node 22 (tools/ldraw has its own package), Blender, OpenSCAD 2021.01, admesh (brew install
# admesh), Bambu Studio (its --info mesh check).
set -euo pipefail

k="${1:?usage: build-figure.sh <k>   (times true size, e.g. 3)}"
root="$(cd "$(dirname "$0")/../.." && pwd)"
node="${NODE:-$HOME/.nvm/versions/node/v22.22.3/bin/node}"
openscad="${OPENSCAD:-/Applications/OpenSCAD-2021.01.app/Contents/MacOS/OpenSCAD}"
blender="${BLENDER:-blender}"
src="$root/src/BrickFigures"
lib="$src/ldraw${k}x"
out="$src/figure${k}x"
work="$(mktemp -d)"
mkdir -p "$lib" "$out/print"

log() { printf '%s pid=%s ev=%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$$" "$1" "${*:2}"; }
# Any *_failed line stops the build: a step that fails leaves the previous build's file in place,
# so "the file exists" proves nothing (2026-12-09: a failed rebuild still said build_done).
blend() { local o; o="$("$blender" -b --factory-startup --python "$@" 2>&1)" || true
  printf '%s\n' "$o" | grep -E 'ev=(fitted|carved|placed|slimmed|read_back|thinned|repaired|fit_failed|fit_fallback|thin_failed|repair_failed)|Error' || true
  if printf '%s\n' "$o" | grep -q -E 'ev=(fit_failed|thin_failed|repair_failed)'; then log build_failed "step=$(basename "$1") args=${*:3}"; exit 1; fi; }
fit() { blend "$root/.claude/skills/blender-mesh/scripts/fit.py" -- "$@"; }
scad() { "$openscad" -D "k=$k" "$@" "$src/BrickFigure.scad" 2>&1 | grep -E 'ERROR' || true; }
# mend (admesh) and studio_check (Studio's own mesh check), shared with build-joint-test.sh.
. "$root/tools/ldraw/mesh-checks.sh"

log build_start "k=$k work=$work"

# 1. Library parts, converted in place and repaired into one closed piece each.
for id in 3626c 973 3815b 3816c 3817c 3818 3819 3820 4485b; do
  "$node" "$root/tools/ldraw/ldraw-to-stl.mjs" "$id" --scale "$k" --keep-origin --allow-open --out "$work/raw-$id.stl" | grep -E 'ev=mesh' || true
  blend "$root/.claude/skills/blender-mesh/scripts/repair.py" -- "$work/raw-$id.stl" "$lib/$id.stl"
  [ -s "$lib/$id.stl" ] || { log build_failed "step=repair part=$id"; exit 1; }
  cp "$work/raw-$id.stl.credit.txt" "$lib/$id.stl.credit.txt"
done

# 2. Every part in the assembled pose, so sockets and inserts share one frame.
parts=(torso arm-right arm-left hand-right hand-left head cap hips leg-right leg-left)
for n in "${parts[@]}"; do scad -D 'show="posed"' -D "name=\"$n\"" -o "$work/posed-$n.stl"; done

# 3. Joint gaps: socket, gap a side (mm), inserts. Same gaps at every size: they are the
#    printer's, not the figure's.
# A socket cut twice (the torso) starts its second cut from this run's first, kept in $work: never
# from $out, which holds the previous build's file (2026-12-09: a rebuild re-cut its old output).
cut() { local s="$1" gap="$2"; shift 2; local from="$work/posed-$s.stl"; [ -f "$work/fitted-$s.stl" ] && from="$work/fitted-$s.stl"
  local ins=(); for i in "$@"; do ins+=("$work/posed-$i.stl"); done
  fit cut "$from" "$work/cut-$s.stl" "$gap" "${ins[@]}"
  [ -s "$work/cut-$s.stl" ] || { log build_failed "step=cut socket=$s"; exit 1; }
  mv "$work/cut-$s.stl" "$work/fitted-$s.stl"; cp "$work/fitted-$s.stl" "$out/$s.stl"; }
cut head 0.15 torso
cut cap 0.15 head
cut torso 0.2 arm-right arm-left
cut torso 0.1 hips
cut arm-right 0.15 hand-right
cut arm-left 0.15 hand-left
cut leg-right 0.15 hips
cut leg-left 0.15 hips
for n in hips hand-right hand-left; do cp "$work/posed-$n.stl" "$out/$n.stl"; done

# 4. The emblem, carved 1 mm into the shirt; a round sticker pocket, 0.6 mm, in the cap's crown
#    (BrickFigure.scad `patch_prism`: the cap carries no emblem since 2026-12-10).
for n in torso cap; do
  depth=1.0; [ "$n" = cap ] && depth=0.6
  scad -D 'show="emblem"' -D "name=\"$n\"" -o "$work/emblem-$n.stl"
  fit carve "$out/$n.stl" "$work/emblem-$n.stl" "$out/$n-carved.stl" "$depth"
  [ -s "$out/$n-carved.stl" ] || { log build_failed "step=carve part=$n"; exit 1; }
done

# 5. Turned the way each prints and set on the bed.
for n in "${parts[@]}"; do
  scad -D 'show="print"' -D "name=\"$n\"" -o "$work/print-$n.stl"
  fit place "$work/print-$n.stl" "$out/print/$n.stl"
  [ -s "$out/print/$n.stl" ] || { log build_failed "step=place part=$n"; exit 1; }
done

# 6. Every printed part mended by admesh, then through Studio's mesh check; any that fails stops
#    the build.
bad=0; for n in "${parts[@]}"; do mend "$out/print/$n.stl"; studio_check "$out/print/$n.stl" || bad=1; done
[ "$bad" = 0 ] || { log build_failed "step=studio_check msg=\"a printed part failed the Studio mesh check; see the studio_check lines\""; exit 1; }

rm -rf "$work"
log build_done "k=$k out=$out"
