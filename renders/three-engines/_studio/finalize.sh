#!/usr/bin/env bash
# Final encode for a LOW-POLY Short: clean Remotion render -> dithered final (optional badge overlay).
# Usage: finalize.sh <slug> <out.mp4> [badge.png]
set -euo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
FF="$R/showcase/3d/node_modules/ffmpeg-static/ffmpeg"
S="$(cd "$(dirname "$0")" && pwd)"
SLUG="$1"; OUT="$2"; BADGE="${3:-}"
RAW="$S/out/$SLUG/$SLUG.mp4"
ENC=(-c:v libx264 -preset medium -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -c:a copy -movflags +faststart)
if [ -n "$BADGE" ]; then
  "$FF" -y -hide_banner -loglevel error -i "$RAW" -loop 1 -framerate 30 -i "$BADGE" \
    -filter_complex "[0:v][1:v]overlay=884:1600:format=auto,noise=alls=20:allf=t[v]" \
    -map "[v]" -map 0:a -shortest "${ENC[@]}" "$OUT"
else
  "$FF" -y -hide_banner -loglevel error -i "$RAW" -vf "noise=alls=20:allf=t" \
    -map 0:v:0 -map 0:a:0 "${ENC[@]}" "$OUT"
fi
echo "wrote $OUT"
