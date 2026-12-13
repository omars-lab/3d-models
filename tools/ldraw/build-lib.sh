# Sourced by build-figure.sh, build-joint-test.sh and build-hats.sh, so the builds run their steps
# the same way. The caller sets root, k and blender first, and src and openscad if it calls scad.

log() { printf '%s pid=%s ev=%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$$" "$1" "${*:2}"; }
# Any *_failed line stops the build: a step that fails leaves the previous build's file in place,
# so "the file exists" proves nothing (2026-12-09: a failed rebuild still said build_done).
# Blender exits 0 after a Python error in a --python script, so a traceback stops the build too.
blend() { local o rc=0; o="$("$blender" -b --factory-startup --python "$@" 2>&1)" || rc=$?
  printf '%s\n' "$o" | grep -E 'ev=(fitted|trimmed|carved|placed|displayed|plugged|void_filled|slimmed|read_back|thinned|repaired|boolean_retry|fit_failed|fit_fallback|thin_failed|repair_failed)|Error|Traceback' || true
  if [ "$rc" != 0 ] || printf '%s\n' "$o" | grep -q -E 'ev=(fit_failed|thin_failed|repair_failed)|^Traceback'; then
    log build_failed "step=$(basename "$1") exit=$rc args=${*:3}"; exit 1; fi; }
fit() { blend "$root/.claude/skills/blender-mesh/scripts/fit.py" -- "$@"; }
scad() { "$openscad" -D "k=$k" "$@" "$src/BrickFigure.scad" 2>&1 | grep -E 'ERROR' || true; }
# How deep fit.py carve cuts: the shirt emblem, and the cap's sticker pocket (BrickFigure.scad).
carve_depth=1.0
patch_depth=0.6
face_depth=0.5   # the head's eyes and smile: "slight engraving" (Omar, 2026-12-11)
# need <file> <step>: the step must have written a non-empty file (OpenSCAD's errors do not stop it).
need() { [ -s "$1" ] || { log build_failed "step=$2 missing=$1"; exit 1; }; }

# The last step every printed part goes through: mend (admesh) and studio_check (Studio's own check).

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
# Its --normal-directions pass walks the faces from one it trusts; where four faces share an edge
# (a carved letter's corner) it can start from a wrong one and turn the whole part inside out: the
# YARA torso mended to -2197 mm3 and 4 pieces in Studio's check, while unmended it was one piece
# with one shared edge (2026-12-11). A mend that comes out inside out is redone without that pass,
# and logged; the redo fails if the part is still inside out or any face is still turned in (that
# YARA torso had 4 backwards edges, so it would now stop the build), then studio_check decides.
admesh_run() { "$admesh_bin" --exact --nearby --tolerance=0.0001 --remove-unconnected --fill-holes "$@"; }
inside_out() { grep -qE 'Volume +: +-' <<<"$1"; }   # admesh's report says the volume is negative
backwards_line() { grep -E 'Backwards edges' <<<"$1" | sed -E 's/ +: +/=/; s/ +//g'; }
no_backwards_edges() { grep -qE 'Backwards edges +: +0$' <<<"$1"; }   # true when none
mend() { local r; [ -x "$admesh_bin" ] || { log build_failed "step=mend msg=\"admesh not found: brew install admesh\""; exit 1; }
  r="$(admesh_run --normal-directions --normal-values --write-binary-stl="$1.mended" "$1" 2>&1)" || { log build_failed "step=mend part=$(basename "$1")"; exit 1; }
  if inside_out "$r"; then
    log mend_inside_out "part=$(basename "$1") msg=\"redone without --normal-directions\""
    r="$(admesh_run --normal-values --write-binary-stl="$1.mended" "$1" 2>&1)" || { log build_failed "step=mend part=$(basename "$1")"; exit 1; }
    ! inside_out "$r" || { rm -f "$1.mended"; log build_failed "step=mend part=$(basename "$1") msg=\"still inside out without --normal-directions\""; exit 1; }
    # Without that pass nothing turns a single face back, so any face still turned in fails here:
    # admesh counts the edges where two neighbouring faces run opposite ways.
    no_backwards_edges "$r" || { rm -f "$1.mended"; log build_failed "step=mend part=$(basename "$1") msg=\"faces still turned in after the redo\" $(backwards_line "$r")"; exit 1; }
  fi
  mv "$1.mended" "$1"
  log mended "part=$(basename "$1") $(printf '%s\n' "$r" | grep -E 'Volume|Facets reversed|Facets added|Edges fixed' | sed -E 's/ +: +/=/g; s/  +/ /g' | tr -d ' ' | tr '\n' ' ')"; }
