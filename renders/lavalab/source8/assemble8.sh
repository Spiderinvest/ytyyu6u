#!/usr/bin/env bash
# Joins the lavalab8ext chunks (2160x3840 raw, 4K) and encodes:
#  - a 2160x3840 4K master
#  - a 1080x1920 upload copy under 25 MB
set -eu
cd "$(dirname "$0")/.."
FF="$PWD/node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg"
mkdir -p out/lavalab8ext ../eighth
: > out/lavalab8ext/chunks.txt
for i in 0 1 2 3 4 5 6 7; do echo "file '$PWD/out/lavalab8ext/chunks/c$i.mp4'" >> out/lavalab8ext/chunks.txt; done
"$FF" -y -hide_banner -f concat -safe 0 -i out/lavalab8ext/chunks.txt -c copy out/lavalab8ext/raw_video.mp4
echo "concat done $(date +%T)"
# 4K vertical master
"$FF" -y -hide_banner -i out/lavalab8ext/raw_video.mp4 -i public/audio/lavalab8ext.wav \
  -c:v libx264 -preset medium -crf 18 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -profile:v high \
  -r 30 -frames:v 1680 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  ../eighth/lava-lab-short-08-4k.mp4
echo "4K done $(date +%T) size $(stat -c%s ../eighth/lava-lab-short-08-4k.mp4)"
# 1080x1920 upload copy, under 25 MB
"$FF" -y -hide_banner -i out/lavalab8ext/raw_video.mp4 -i public/audio/lavalab8ext.wav \
  -vf "scale=1080:1920:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset medium -crf 21 -maxrate 3.2M -bufsize 6.4M -pix_fmt yuv420p -profile:v high \
  -r 30 -frames:v 1680 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  ../eighth/lava-lab-short-08.mp4
echo "DONE_ENCODE $(date +%T) size $(stat -c%s ../eighth/lava-lab-short-08.mp4)"
