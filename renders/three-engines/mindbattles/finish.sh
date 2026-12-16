#!/usr/bin/env bash
# Concatenate rendered segments and mux the score into the final Short (52 s).
set -euo pipefail
R="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$R"
FF="$R/engine-packages/ffm/node_modules/ffmpeg-static/ffmpeg"
PARTS="$R/renders/three-engines/mindbattles/parts"
OUT="$R/renders/three-engines/mindbattles/mindbattles-ep02-short.mp4"
: > "$PARTS/list.txt"
for f in "$PARTS"/seg-*.mp4; do echo "file '$f'" >> "$PARTS/list.txt"; done
"$FF" -y -hide_banner -loglevel error -f concat -safe 0 -i "$PARTS/list.txt" -i "$PARTS/audio.wav" \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -t 52 -movflags +faststart "$OUT"
echo "wrote $OUT"
ls -la "$OUT"
