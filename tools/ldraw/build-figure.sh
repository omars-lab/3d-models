#!/usr/bin/env bash
# Build the brick figure at k times true size, from the LDraw library to print-ready parts.
#
#   tools/ldraw/build-figure.sh <k> <folder> [shirt ...]
#   tools/ldraw/build-figure.sh 1.5 figure1.5x-3 emblem LANA YARA
#
# Writes src/BrickFigures/ldraw<k>x/ (each library part converted and repaired, with its credit
# line; parts already there are kept) and src/BrickFigures/<folder>/ (each part with its joint
# gaps, the cap, a face on the head, one carved torso per shirt, and print/<part>.stl turned the
# way it prints and set on the bed; each shirt's torso is print/torso-<shirt>.stl). A shirt is
# "emblem" (the CTO emblem) or a word carved in its place (BrickFigure.scad `shirt`); with none
# given, "emblem". <folder> is never one a printed plate pins (figure1.5x, figure3x, and
# figure1.5x-2 since brick-figures-4 was sent on 2026-12-11): those keep the files that plate
# printed. A new figure gets a new folder, and its plate's recipe pins that folder's sha256s.
# The steps, gaps and turns are explained in src/BrickFigures/BrickFigure.scad. Blender jobs run
# one at a time: four at once ran the Mac out of memory (2026-12-09).
#
# Needs: node 22 (tools/ldraw has its own package), Blender, OpenSCAD 2021.01, admesh (brew install
# admesh), Bambu Studio (its --info mesh check).
set -euo pipefail

usage="usage: build-figure.sh <k> <folder> [shirt ...]   (e.g. 1.5 figure1.5x-3 emblem LANA YARA)"
k="${1:?$usage}"
folder="${2:?$usage}"; folder="${folder%/}"; folder="${folder#./}"
shift 2
shirts=("$@"); [ "${#shirts[@]}" -gt 0 ] || shirts=(emblem); for s in "${shirts[@]}"; do case "$s" in ''|*[\"\\/]*) echo "shirt \"$s\": empty, or has a quote, backslash or slash" >&2; exit 1;; esac; done
# A word longer than 6 letters is set so small its strokes drop under one nozzle pass
# (BrickFigure.scad shirt_letters_max).
for s in "${shirts[@]}"; do [ "$s" = emblem ] || [ "${#s}" -le 6 ] || { echo "shirt \"$s\": at most 6 letters, or its strokes come out thinner than the nozzle" >&2; exit 1; }; done
# Two shirts differing only in case would write one file on the Mac's case-insensitive disk.
dup="$(printf '%s\n' "${shirts[@]}" | tr '[:upper:]' '[:lower:]' | sort | uniq -d | tr '\n' ' ')"
[ -z "$dup" ] || { echo "shirts given twice: ${dup}(case does not count: torso-<shirt>.stl would be written twice)" >&2; exit 1; }
# Compared in lower case: the Mac's disk takes Figure1.5x for figure1.5x.
folder_lc="$(printf '%s' "$folder" | tr '[:upper:]' '[:lower:]')"
case "$folder" in ''|.|..|*/*) echo "$folder: a folder name under src/BrickFigures, not a path" >&2; exit 1;; esac
case "$folder_lc" in figure1.5x|figure1.5x-2|figure3x) echo "$folder is pinned by a plate's recipe; pick a new folder" >&2; exit 1;; ldraw*|joint-test*) echo "$folder is the library's or the joint test's folder; pick a new folder" >&2; exit 1;; esac
root="$(cd "$(dirname "$0")/../.." && pwd)"
node="${NODE:-$HOME/.nvm/versions/node/v22.22.3/bin/node}"
openscad="${OPENSCAD:-/Applications/OpenSCAD-2021.01.app/Contents/MacOS/OpenSCAD}"
blender="${BLENDER:-blender}"
src="$root/src/BrickFigures"
lib="$src/ldraw${k}x"
out="$src/$folder"
work="$(mktemp -d)"
mkdir -p "$lib" "$out/print"

# log, blend, fit, scad, need, mend and studio_check, shared with build-joint-test.sh.
. "$root/tools/ldraw/build-lib.sh"

log build_start "k=$k out=$out shirts=${shirts[*]} work=$work"

# 1. Library parts, converted in place and repaired into one closed piece each. A part already in
#    ldraw<k>x/ is kept: it is checked in, and the joint test was cut from it.
for id in 3626c 973 3815b 3816c 3817c 3818 3819 3820 4485b; do
  [ -s "$lib/$id.stl" ] && [ -s "$lib/$id.stl.credit.txt" ] && { log library_kept "part=$id"; continue; }
  "$node" "$root/tools/ldraw/ldraw-to-stl.mjs" "$id" --scale "$k" --keep-origin --allow-open --out "$work/raw-$id.stl" | grep -E 'ev=mesh' || true
  blend "$root/.claude/skills/blender-mesh/scripts/repair.py" -- "$work/raw-$id.stl" "$work/repaired-$id.stl"
  need "$work/repaired-$id.stl" repair
  cp "$work/raw-$id.stl.credit.txt" "$lib/$id.stl.credit.txt"; mv "$work/repaired-$id.stl" "$lib/$id.stl"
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
# The neck, shoulders and wrists printed loose at 0.15 / 0.2 / 0.15 on brick-figures-1 (Omar,
# 2026-12-10: "hands are too lose, arms ars loose after snapping and head too loose"). Until the
# joint test (brick-figures-3) picks, each takes the middle of the three gaps that test tries
# (Omar, 2026-12-11, asking for three whole figures before it printed).
cut head 0.05 torso
cut cap 0.15 head
cut torso 0.10 arm-right arm-left
cut torso 0.1 hips
cut arm-right 0.05 hand-right
cut arm-left 0.05 hand-left
cut leg-right 0.15 hips
cut leg-left 0.15 hips
for n in hips hand-right hand-left; do cp "$work/posed-$n.stl" "$out/$n.stl"; done

# 4. A round sticker pocket, 0.6 mm, in the cap's crown (BrickFigure.scad `patch_prism`: the cap
#    carries no emblem since 2026-12-10), and each shirt carved 1 mm into its own torso.
scad -D 'show="emblem"' -D 'name="cap"' -o "$work/emblem-cap.stl"; need "$work/emblem-cap.stl" emblem
fit carve "$out/cap.stl" "$work/emblem-cap.stl" "$out/cap-carved.stl" "$patch_depth"; need "$out/cap-carved.stl" carve
# A face on the head, face_depth (0.5 mm) deep: two eyes and a smile (BrickFigure.scad `face_prism`).
scad -D 'show="emblem"' -D 'name="head"' -o "$work/emblem-head.stl"; need "$work/emblem-head.stl" emblem
fit carve "$out/head.stl" "$work/emblem-head.stl" "$out/head-carved.stl" "$face_depth"; need "$out/head-carved.stl" carve
for s in "${shirts[@]}"; do
  scad -D 'show="emblem"' -D 'name="torso"' -D "shirt=\"$s\"" -o "$work/emblem-torso-$s.stl"; need "$work/emblem-torso-$s.stl" emblem
  fit carve "$out/torso.stl" "$work/emblem-torso-$s.stl" "$out/torso-$s-carved.stl" "$carve_depth"; need "$out/torso-$s-carved.stl" carve
done

# 5. Turned the way each prints and set on the bed; each shirt's torso is read through
#    BrickFigure.scad `torso_carved`.
placed=()
print_part() { local n="$1" file="$2"; shift 2
  scad -D 'show="print"' -D "name=\"$n\"" -D "fitted=\"$out/\"" "$@" -o "$work/print-$file.stl"; need "$work/print-$file.stl" print
  fit place "$work/print-$file.stl" "$out/print/$file.stl"; need "$out/print/$file.stl" place; placed+=("$out/print/$file.stl"); }
for n in "${parts[@]}"; do [ "$n" = torso ] || print_part "$n" "$n"; done
for s in "${shirts[@]}"; do print_part torso "torso-$s" -D "torso_carved=\"torso-$s-carved\""; done

# 6. Every part this run placed mended by admesh, then through Studio's mesh check; any that fails
#    stops the build. Only this run's: a file an earlier build left in print/ is not re-mended.
bad=0; for f in "${placed[@]}"; do mend "$f"; studio_check "$f" || bad=1; done
[ "$bad" = 0 ] || { log build_failed "step=studio_check msg=\"a printed part failed the Studio mesh check; see the studio_check lines\""; exit 1; }

rm -rf "$work"
log build_done "k=$k out=$out"
