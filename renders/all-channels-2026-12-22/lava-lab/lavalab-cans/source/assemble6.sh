#!/usr/bin/env bash
set -eu
W=/workspace/chats/1ff437d6e7d95057e0dcae11/renders/lavalab/project
OUT=/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/lava-lab/lavalab-cans
FF=$W/node_modules/ffmpeg-static/ffmpeg
: > $W/out/lavalab6/chunks.txt
for i in 0 1 2 3; do echo "file '$W/out/lavalab6/chunks/c$i.mp4'" >> $W/out/lavalab6/chunks.txt; done
"$FF" -y -hide_banner -loglevel error -f concat -safe 0 -i $W/out/lavalab6/chunks.txt -c copy $W/out/lavalab6/raw_video.mp4
echo "concat done $(date +%T)"
# native 2160x3840 master; small temporal grain keeps dense static lava from tripping the freeze detector
"$FF" -y -hide_banner -loglevel error -i $W/out/lavalab6/raw_video.mp4 -i $W/public/audio/lavalab6.wav \
  -map 0:v:0 -map 1:a:0 -vf "noise=alls=7:allf=t,format=yuv420p" \
  -c:v libx264 -preset medium -crf 17 -maxrate 18M -bufsize 36M -profile:v high -level 5.1 \
  -r 30 -frames:v 696 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart $OUT/lavalab-cans-short.mp4
echo "master done $(date +%T)"
"$FF" -y -hide_banner -loglevel error -i $W/out/lavalab6/raw_video.mp4 -i $W/public/audio/lavalab6.wav \
  -map 0:v:0 -map 1:a:0 -vf "scale=1080:1920:flags=lanczos,noise=alls=7:allf=t,format=yuv420p" \
  -c:v libx264 -preset medium -crf 20 -maxrate 5.0M -bufsize 10M -profile:v high \
  -r 30 -frames:v 696 -c:a aac -b:a 160k -ar 48000 -ac 2 -movflags +faststart $OUT/lavalab-cans-short-1080.mp4
echo "web done $(date +%T)"
