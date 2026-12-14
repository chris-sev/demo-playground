#!/usr/bin/env bash
# Pack the original 1200x920 Roadshow renders for reversible playback.
# Pass the opening frame directory and the directory containing the four isolated layers.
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
# One empty case above three 12-frame inserts. Match the order and crop origins in motion.tsx.
rows=()
for item in demos playbooks people; do
  case "$item" in
    demos)     origin=+460+60 ;;
    playbooks) origin=+156+32 ;;
    people)    origin=+660+100 ;;
  esac
  for first in 45 51; do
    frames=()
    for ((n=first; n<first+6; n++)); do frames+=("$2/$item/$n.png"); done
    rows+=('(' "${frames[@]}" -crop "400x450$origin" +repage +append ')')
  done
done
magick "$2/case/45.png" "${rows[@]}" -background none -gravity west -append \
  -quality 87 "$out/case-inserts.webp"
