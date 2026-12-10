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
# Studio's own mesh check (--info) on a finished part: one piece, manifold. "It sliced" is not enough:
# the 3x carved cap sliced, and Studio still counted 124 broken edges in it (2026-12-10).
studio="${STUDIO:-/Applications/BambuStudio.app/Contents/MacOS/BambuStudio}"
# Passes with one piece, no open edges and at most EDGES_SHARED edges where three or more faces meet:
# admesh (below) closes every open edge, but those shared edges are points where two surfaces of
# the part touch, and splitting them broke the torso into 7 pieces (2026-12-10). The 3x carved
# cap that looked wrong had 136; the 1.5x parts have 1 to 13 after admesh, with the volume unchanged.
EDGES_SHARED=20
studio_check() { local i p o n; i="$("$studio" --info "$1" 2>&1)" || true
  p="$(printf '%s\n' "$i" | sed -n 's/^number_of_parts = *//p')"
  o="$(printf '%s\n' "$i" | sed -n 's/^open_edges = *//p')"; n="$(printf '%s\n' "$i" | sed -n 's/^non_manifold_edges = *//p')"
  log studio_check "part=$(basename "$1") parts=${p:-?} open_edges=${o:-0} shared_edges=${n:-0} allowed_shared=$EDGES_SHARED"
  [ "$p" = 1 ] && [ "${o:-0}" = 0 ] && [ "${n:-0}" -le "$EDGES_SHARED" ]; }
# admesh, the standard STL repair tool: joins points a hair apart, closes small holes, and turns
# every face outward. Volume is logged so a mend that changes the shape shows.
admesh_bin="${ADMESH:-/opt/homebrew/bin/admesh}"
mend() { local r; [ -x "$admesh_bin" ] || { log build_failed "step=mend msg=\"admesh not found: brew install admesh\""; exit 1; }
  r="$("$admesh_bin" --exact --nearby --tolerance=0.0001 --remove-unconnected --fill-holes --normal-directions --normal-values --write-binary-stl="$1.mended" "$1" 2>&1)" || { log build_failed "step=mend part=$(basename "$1")"; exit 1; }
  mv "$1.mended" "$1"
  log mended "part=$(basename "$1") $(printf '%s\n' "$r" | grep -E 'Volume|Facets reversed|Facets added|Edges fixed' | sed -E 's/ +: +/=/g; s/  +/ /g' | tr -d ' ' | tr '\n' ' ')"; }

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

# 4. The emblem, carved 1 mm into the shirt and the cap.
for n in torso cap; do
  scad -D 'show="emblem"' -D "name=\"$n\"" -o "$work/emblem-$n.stl"
  fit carve "$out/$n.stl" "$work/emblem-$n.stl" "$out/$n-carved.stl" 1.0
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
