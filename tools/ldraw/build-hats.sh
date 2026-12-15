#!/usr/bin/env bash
# Build the display hats: LDraw figure hats at 2x to 3x, solid, with a flat base and a round
# sticker pocket on the crown, for a shelf rather than a head.
#
#   tools/ldraw/build-hats.sh            # every hat in the table below
#   tools/ldraw/build-hats.sh cap-2.5x   # only the named ones
#
# Omar, 2026-12-13, after brick-figures-4: "refocus our efforts on making hats ... iterate on just
# the hats, make them bigger, etc, make different versions of them", and, asked what the bigger
# hats sit on, "Display only, no head". So nothing here fits a head: the head's room and the
# stud's socket are filled, which removes the support that filled the socket on brick-figures-1.
#
# Writes src/BrickFigures/hats/<name>.stl, each with <name>.stl.credit.txt beside it (the LDraw
# library's CC BY licence asks for the credit wherever the part goes). Each hat:
#   1. converted from the library at k times true size, in the library's own pose (ldraw-to-stl.mjs
#      --keep-origin: the socket's axis on z, the head's top at z = 0);
#   2. repaired into one closed piece (blender-mesh repair.py), and thinned if the repair fell back
#      to voxels (fit.py slim);
#   3. made a display piece (fit.py display): everything under the hat within the head's radius
#      filled, turned to rest flat (the lay-flat tilt), the base cut flat one layer up, and a
#      sticker pocket 0.4 mm deep cut straight down into the top of the crown;
#   4. mended (admesh) and through Studio's own mesh check, as every brick-figure part is.
# The ev=displayed line says each hat's size, how much rests on the bed and the pocket's size.
#
# SMOOTH=1 adds step 1b: fit.py smooth ... open rounds the 16-sided domes before the repair
# (docs/issues/hats-faceting.md, docs/research/smooth-curved-prints-consolidated.md). Off by
# default: the files in src/BrickFigures/hats are the ones plate hats-1 printed. With SMOOTH=1 the
# hats go to src/BrickFigures/hats-smooth instead, unless HATS_OUT names another folder.
#
# Needs: node 22 (tools/ldraw has its own package), Blender, admesh, Bambu Studio (--info).
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
node="${NODE:-$HOME/.nvm/versions/node/v22.22.3/bin/node}"
blender="${BLENDER:-blender}"
smooth="${SMOOTH:-0}"
# Hats SMOOTH=1 still leaves faceted, each with its reason (2026-12-15):
# - cowboy-2.5x: once smoothed, the 0.1 mm voxel repair pinches its thin brim (396 edges shared by
#   more than two faces), and fit.py slim refuses it. Backlog: Next hats plate.
# - chef-2.5x: smoothed, it reaches Studio's mesh check with 21 edges shared by three or more faces,
#   one over the 20 allowed (the sticker pocket cut across the softened pleats leaves them).
no_smooth=" cowboy-2.5x chef-2.5x "
smoothed_note=""; [ "$smooth" = 1 ] && smoothed_note=" Facets rounded by subdivision."
case "$smooth" in 0) default_out=hats ;; 1) default_out=hats-smooth ;; *) echo "SMOOTH must be 0 or 1" >&2; exit 2 ;; esac
out="${HATS_OUT:-$root/src/BrickFigures/$default_out}"
work="$(mktemp -d)"
mkdir -p "$out"
k=1   # build-lib.sh's scad() reads k; this build does not use OpenSCAD
. "$root/tools/ldraw/build-lib.sh"

# name          LDraw part  k    tilt  sticker (mm)  which role-icon hats it stands for
# The sticker is a round size sold by the inch; the pocket is 0.8 mm wider (fit.py STICKERS_MM).
# "auto" picks the largest that sits on the crown without filling more than a crease.
HATS=(
  "cap-2x        4485b       2    auto  9.5"    # baseball cap, badge cap, toy cap, snapback, trucker
  "cap-2.5x      4485b       2.5  auto  12.7"
  "cap-3x        4485b       3    auto  auto"
  "top-hat-2.5x  3878        2.5  auto  auto"   # top hat
  "hard-hat-2.5x 3833        2.5  auto  auto"   # hard hat
  "chef-2.5x     3898        2.5  auto  12.7"   # chef's hat
  "bowler-2.5x   95674       2.5  auto  auto"   # bowler
  "cowboy-2.5x   3629        2.5  auto  12.7"   # cowboy hat
)
# The fill reaches 5.5 library mm from the socket's axis at true size: the head is 5.2 (its
# 10.4 mm band, BrickCap.scad), and the band's wall about 0.75, so the fill runs 0.3 into the wall.
fill_r() { awk -v k="$1" 'BEGIN { printf "%.3f", 5.5 * k }'; }

want=("$@")
log build_start "out=$out work=$work only=${want[*]:-all}"
# Every name asked for must be in the table: a typo among good names would otherwise drop that hat
# and still end in build_done.
names=" ${HATS[*]%% *} "
for w in ${want[@]+"${want[@]}"}; do
  case "$names" in *" $w "*) ;; *) log build_failed "msg=\"no hat in the table is named $w\""; exit 1 ;; esac
done
built=()
for row in "${HATS[@]}"; do
  read -r name part k tilt sticker <<<"$row"
  if [ "${#want[@]}" -gt 0 ]; then case " ${want[*]} " in *" $name "*) ;; *) continue ;; esac; fi
  "$node" "$root/tools/ldraw/ldraw-to-stl.mjs" "$part" --scale "$k" --keep-origin --allow-open --out "$work/$name.stl" | grep -E 'ev=mesh' || true
  need "$work/$name.stl" convert
  if [ "$smooth" = 1 ] && [[ "$no_smooth" == *" $name "* ]]; then
    log smooth_skipped "hat=$name msg=\"left faceted; see no_smooth\""
  elif [ "$smooth" = 1 ]; then
    fit smooth "$work/$name.stl" "$work/smooth-$name.stl" 35 3 open; need "$work/smooth-$name.stl" smooth
    mv "$work/smooth-$name.stl" "$work/$name.stl"
  fi
  blend "$root/.claude/skills/blender-mesh/scripts/repair.py" -- "$work/$name.stl" "$work/repaired-$name.stl"
  need "$work/repaired-$name.stl" repair
  fit slim "$work/repaired-$name.stl" "$work/slim-$name.stl"; need "$work/slim-$name.stl" slim
  fit display "$work/slim-$name.stl" "$out/$name.stl" "$(fill_r "$k")" "$tilt" "$sticker"; need "$out/$name.stl" display
  # The converter's credit line, renamed for the file it now goes with, saying what was changed.
  note="$smoothed_note"; [[ "$no_smooth" == *" $name "* ]] && note=""
  sed -e "1s|^[^:]*:|$name.stl:|" \
      -e "s|^Modified: .*|Modified: converted to STL, rescaled ${k}x, made solid with a flat base for display (no head fits it), and a round sticker pocket cut into the crown.${note}|" \
      "$work/$name.stl.credit.txt" > "$out/$name.stl.credit.txt"
  built+=("$out/$name.stl")
done

bad=0; for f in "${built[@]}"; do mend "$f"; studio_check "$f" || bad=1; done
[ "$bad" = 0 ] || { log build_failed "step=studio_check msg=\"a hat failed the Studio mesh check; see the studio_check lines\""; exit 1; }

rm -rf "$work"
log build_done "out=$out hats=${#built[@]}"
