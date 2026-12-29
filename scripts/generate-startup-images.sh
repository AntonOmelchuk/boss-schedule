#!/usr/bin/env bash
# Regenerate native iOS startup PNGs from the existing alliance logo.
# Requires ImageMagick; the generated files are checked in, so builds need no ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/.."
out=public/startup
mkdir -p "$out"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# Build a circular logo with the same 144 CSS-pixel diameter as the HTML splash.
for ratio in 2 3; do
  size=$((144 * ratio))
  half=$((size / 2))
  convert src/assets/ally-logo.webp -resize "${size}x${size}^" -gravity center -extent "${size}x${size}" \
    \( -size "${size}x${size}" xc:black -fill white -draw "circle $half,$half $half,1" \) \
    -alpha off -compose CopyOpacity -composite "$tmp/logo-$ratio.png"
done
# CSS width, height, DPR; use portrait and landscape image dimensions.
while read -r width height ratio; do
  w=$((width * ratio))
  h=$((height * ratio))
  for orientation in portrait landscape; do
    dimensions="${w}x${h}"
    if [[ "$orientation" == landscape ]]; then dimensions="${h}x${w}"; fi
    convert -size "$dimensions" xc:black "$tmp/logo-$ratio.png" -gravity center -compose Over -composite \
      -strip -depth 8 +dither -colors 128 -define png:compression-level=9 "PNG8:$out/${dimensions}.png"
  done
done <<'DEVICES'
375 667 2
414 736 3
375 812 3
390 844 3
393 852 3
402 874 3
414 896 2
414 896 3
428 926 3
430 932 3
440 956 3
768 1024 2
810 1080 2
820 1180 2
834 1194 2
834 1210 2
1024 1366 2
1032 1376 2
DEVICES
