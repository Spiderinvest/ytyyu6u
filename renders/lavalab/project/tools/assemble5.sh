#!/usr/bin/env bash
# Joins the lavalab5 chunks (2160x3840 raw, 4K) and encodes the clean 1080x1920 master with the mixed WAV.
set -eu
cd "$(dirname "$0")/.."
FF="$PWD/node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg"
mkdir -p out/lavalab5
: > out/lavalab5/chunks.txt
for i in 0 1 2 3 4 5 6 7; do echo "file '$PWD/out/lavalab5/chunks/c$i.mp4'" >> out/lavalab5/chunks.txt; done
"$FF" -y -hide_banner -f concat -safe 0 -i out/lavalab5/chunks.txt -c copy out/lavalab5/raw_video.mp4
echo "concat done $(date +%T)"
"$FF" -y -hide_banner -i out/lavalab5/raw_video.mp4 -i public/audio/lavalab5.wav \
  -vf "scale=1080:1920:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset medium -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high \
  -r 30 -frames:v 1680 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  ../fifth/lava-lab-short-05.mp4
echo "DONE_ENCODE $(date +%T)"
