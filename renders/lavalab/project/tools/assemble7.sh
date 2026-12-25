#!/usr/bin/env bash
# Joins the lavalab7butter chunks (2160x3840 raw, 4K) and encodes:
#  - a 2160x3840 4K master
#  - a 1080x1920 upload copy under 25 MB
set -eu
cd "$(dirname "$0")/.."
FF="$PWD/node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg"
mkdir -p out/lavalab7butter ../seventh
: > out/lavalab7butter/chunks.txt
for i in 0 1 2 3 4 5 6 7; do echo "file '$PWD/out/lavalab7butter/chunks/c$i.mp4'" >> out/lavalab7butter/chunks.txt; done
"$FF" -y -hide_banner -f concat -safe 0 -i out/lavalab7butter/chunks.txt -c copy out/lavalab7butter/raw_video.mp4
echo "concat done $(date +%T)"
# 4K vertical master
"$FF" -y -hide_banner -i out/lavalab7butter/raw_video.mp4 -i public/audio/lavalab7butter.wav \
  -c:v libx264 -preset medium -crf 18 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -profile:v high \
  -r 30 -frames:v 1680 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  ../seventh/lava-lab-short-07-4k.mp4
echo "4K done $(date +%T) size $(stat -c%s ../seventh/lava-lab-short-07-4k.mp4)"
# 1080x1920 upload copy, under 25 MB
"$FF" -y -hide_banner -i out/lavalab7butter/raw_video.mp4 -i public/audio/lavalab7butter.wav \
  -vf "scale=1080:1920:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset medium -crf 21 -maxrate 3.2M -bufsize 6.4M -pix_fmt yuv420p -profile:v high \
  -r 30 -frames:v 1680 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  ../seventh/lava-lab-short-07.mp4
echo "DONE_ENCODE $(date +%T) size $(stat -c%s ../seventh/lava-lab-short-07.mp4)"
