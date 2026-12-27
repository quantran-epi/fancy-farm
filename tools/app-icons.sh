#!/bin/bash
set -eu
# Export the existing red-roof cottage (tile 12) as launcher icons.
cd "$(dirname "$0")/.."
for size in 180 192 512; do
  convert -size 512x512 gradient:'#91e6ff-#faffd8' \
    -fill '#97d352' -draw 'ellipse 256,513 460,206 0,360' \
    -fill '#5da94f' -draw 'ellipse 115,545 525,169 0,360' \
    \( dist/icons.webp -crop 192x192+0+576 +repage -resize 363x363 \) \
    -gravity center -geometry +0+2 -composite -alpha off -resize "${size}x${size}" \
    -strip -define png:exclude-chunks=date,time "PNG24:dist/app-$size.png"
done
