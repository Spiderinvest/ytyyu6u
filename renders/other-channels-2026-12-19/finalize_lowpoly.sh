#!/usr/bin/env bash
# Final encode for a LOW-POLY other-channels Short: 540x960 clean render -> 1080x1920 dithered final.
# Usage: finalize_lowpoly.sh <slug> <out.mp4> [badge]
set -euo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
FF="$R/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
S="$R/renders/three-engines/_studio"
SLUG="$1"; OUT="$2"; BADGE="${3:-}"
RAW="$S/out/$SLUG/$SLUG.mp4"
if [ "$BADGE" = "badge" ]; then
  "$FF" -y -hide_banner -loglevel error -i "$RAW" -i "$R/renders/other-channels-2026-12-19/blitzlabs/badge.png" \
    -filter_complex "[0:v]scale=1080:1920:flags=neighbor,noise=alls=14:allf=t[v];[1:v]scale=240:240[b];[v][b]overlay=836:1556" \
    -c:v libx264 -preset veryfast -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -r 30 \
    -c:a copy -movflags +faststart "$OUT"
else
  "$FF" -y -hide_banner -loglevel error -i "$RAW" \
    -vf "scale=1080:1920:flags=neighbor,noise=alls=14:allf=t" \
    -c:v libx264 -preset veryfast -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -r 30 \
    -c:a copy -movflags +faststart "$OUT"
fi
echo "wrote $OUT"
