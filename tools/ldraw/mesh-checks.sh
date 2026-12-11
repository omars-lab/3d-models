# Sourced by build-figure.sh and build-joint-test.sh: the last step every printed part goes
# through. Needs log() defined by the caller.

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
