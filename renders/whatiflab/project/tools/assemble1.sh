#!/usr/bin/env bash
# Joins the whatif1 chunks (2160x3840 raw render) with the mixed WAV.
# Writes the 4K vertical master and the 1080x1920 web copy.
set -eu
cd "$(dirname "$0")/.."
FF="$PWD/node_modules/ffmpeg-static/ffmpeg"
mkdir -p out/whatif1 ../short01
: > out/whatif1/chunks.txt
for i in 0 1 2 3 4 5 6 7 8 9; do echo "file '$PWD/out/whatif1/chunks/c$i.mp4'" >> out/whatif1/chunks.txt; done
"$FF" -y -hide_banner -f concat -safe 0 -i out/whatif1/chunks.txt -c copy out/whatif1/raw_video.mp4
echo "concat done $(date +%T)"
# 4K vertical master (2160x3840), clean, H.264 High + AAC 192k, faststart
"$FF" -y -hide_banner -i out/whatif1/raw_video.mp4 -i public/audio/whatif1.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset medium -crf 17 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -profile:v high -level 5.1 \
  -r 30 -frames:v 1350 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
  ../short01/whatiflab-short-01-moon.mp4
echo "DONE_MASTER $(date +%T)"
# 1080x1920 web copy under 40 MB
"$FF" -y -hide_banner -i out/whatif1/raw_video.mp4 -i public/audio/whatif1.wav \
  -map 0:v:0 -map 1:a:0 \
  -vf "scale=1080:1920:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset medium -crf 21 -maxrate 4.4M -bufsize 8.8M -pix_fmt yuv420p -profile:v high \
  -r 30 -frames:v 1350 \
  -c:a aac -b:a 160k -ar 48000 -ac 2 -movflags +faststart \
  ../short01/whatiflab-short-01-moon-1080.mp4
echo "DONE_WEB $(date +%T)"
