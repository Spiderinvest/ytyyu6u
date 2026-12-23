#!/usr/bin/env bash
set -eu
W=/workspace/chats/1ff437d6e7d95057e0dcae11/renders/whatiflab/project
OUT=/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/what-if-lab/whatiflab-tunnel
FF=$W/node_modules/ffmpeg-static/ffmpeg
: > $W/out/whatif2/chunks.txt
for i in 0 1 2 3 4 5 6 7; do echo "file '$W/out/whatif2/chunks/c$i.mp4'" >> $W/out/whatif2/chunks.txt; done
"$FF" -y -hide_banner -loglevel error -f concat -safe 0 -i $W/out/whatif2/chunks.txt -c copy $W/out/whatif2/raw_video.mp4
echo "concat done $(date +%T)"
# native 2160x3840 master (frames rendered at 2160x3840, no scaling)
"$FF" -y -hide_banner -loglevel error -i $W/out/whatif2/raw_video.mp4 -i $W/public/audio/whatif2.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset medium -crf 17 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -profile:v high -level 5.1 \
  -r 30 -frames:v 1134 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart $OUT/whatiflab-tunnel-short.mp4
echo "master done $(date +%T)"
# 1080x1920 web copy, under 40 MB
"$FF" -y -hide_banner -loglevel error -i $W/out/whatif2/raw_video.mp4 -i $W/public/audio/whatif2.wav \
  -map 0:v:0 -map 1:a:0 \
  -vf "scale=1080:1920:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset medium -crf 21 -maxrate 4.4M -bufsize 8.8M -pix_fmt yuv420p -profile:v high \
  -r 30 -frames:v 1134 -c:a aac -b:a 160k -ar 48000 -ac 2 -movflags +faststart $OUT/whatiflab-tunnel-short-1080.mp4
echo "web done $(date +%T)"
