#!/usr/bin/env bash
# Pack the original 1200x920 Roadshow renders for reversible playback.
# Pass the opening frame directory, then the parent of the three lift-* directories.
set -euo pipefail
out="$(dirname "$0")/../public/roadshow"
pack() {
  local name=$1 columns=$2 size=$3
  shift 3
  local rows=()
  while (( $# )); do
    rows+=('(' "${@:1:columns}" -crop 880x840+150+40 +repage -resize "$size" +append ')')
    shift "$columns"
  done
  magick "${rows[@]}" -background none -append -quality 85 "$out/$name.webp"
}
# Skip the long still holds at either end. The static posters cover both endpoints.
frames=("$1"/{12,15,17,19,21,22,23,24,25,26,27,28,29,30,32,35}.png)
pack case-motion 4 704x672 "${frames[@]}"
pack case-motion-small 4 440x420 "${frames[@]}"
lifts=()
for item in playbooks demos people; do
  lifts+=("$2/lift-$item"/{48,49,50,51,52,54}.png)
done
pack case-lifts 3 704x672 "${lifts[@]}"
