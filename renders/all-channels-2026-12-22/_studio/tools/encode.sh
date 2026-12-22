#!/usr/bin/env bash
# Encode rendered PNG frames + wav into 1080x1920 web copy and 2160x3840 master.
# Usage: encode.sh <slug> <outdir>
set -euo pipefail
S="$(cd "$(dirname "$0")/.." && pwd)"
R=/workspace/chats/1ff437d6e7d95057e0dcae11
FF="$R/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg"
SLUG="$1"; OUT="$2"
FR="$S/out/$SLUG/frames/f_%05d.png"
WAV="$S/public/audio/$SLUG.wav"
mkdir -p "$OUT"
# web copy: 1080x1920, under 40 MB
"$FF" -y -hide_banner -loglevel error -framerate 30 -i "$FR" -i "$WAV" \
  -vf "noise=alls=12:allf=t,scale=1080:1920:flags=neighbor,format=yuv420p" \
  -c:v libx264 -preset medium -crf 20 -maxrate 5.0M -bufsize 10M -profile:v high \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart "$OUT/$SLUG-short-1080.mp4"
echo "web done $SLUG $(date +%T)"
# 4K vertical master: 2160x3840
"$FF" -y -hide_banner -loglevel error -framerate 30 -i "$FR" -i "$WAV" \
  -vf "noise=alls=12:allf=t,scale=2160:3840:flags=neighbor,format=yuv420p" \
  -c:v libx264 -preset veryfast -crf 20 -maxrate 14M -bufsize 28M -profile:v high \
  -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart "$OUT/$SLUG-short.mp4"
echo "master done $SLUG $(date +%T)"
