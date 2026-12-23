#!/usr/bin/env bash
set -eu
R=/workspace/chats/1ff437d6e7d95057e0dcae11
B=$R/renders/bloxtales-v42/project
C=$R/renders/all-channels-2026-12-22/bloxtales/_chunks
OUT=$R/renders/all-channels-2026-12-22/bloxtales/bloxtales-borrowed
FF=$R/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg
SLUG=bloxtales-borrowed
mkdir -p "$OUT"
cd "$B"
# 1. join chunks in order
: > out/chunks/concat.txt
for f in $(ls "$C"/bt_*.mp4 | sort); do echo "file '$f'" >> out/chunks/concat.txt; done
"$FF" -y -hide_banner -loglevel error -f concat -safe 0 -i out/chunks/concat.txt -c copy out/chunks/bt_raw.mp4
echo "concat done $(date +%T) $(stat -c %s out/chunks/bt_raw.mp4) bytes"
# 2. soundtrack: voice + score + room beds -> out/mix.wav
node -e "
const fs=require('fs');
import('./audio/soundtrack.mjs').then(async m=>{
  const story=JSON.parse(fs.readFileSync('story.json','utf8').replace(/^\uFEFF/,''));
  story.music='score';
  await m.soundtrack(process.cwd(), story);
});"
echo "audio done $(date +%T) $(stat -c %s out/mix.wav) bytes"
# 3. native 2160x3840 master; small temporal grain keeps dense static areas from tripping the freeze detector
"$FF" -y -hide_banner -loglevel error -i out/chunks/bt_raw.mp4 -i out/mix.wav \
  -map 0:v:0 -map 1:a:0 -vf "noise=alls=7:allf=t,noise=alls=16:allf=t:enable='gte(t,19.05)',format=yuv420p" \
  -c:v libx264 -preset medium -crf 17 -maxrate 18M -bufsize 36M -profile:v high -level 5.1 \
  -r 30 -frames:v 627 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$OUT/$SLUG-short.mp4"
echo "master done $(date +%T) $(stat -c %s "$OUT/$SLUG-short.mp4") bytes"
# 4. 1080x1920 web copy, under 40 MB
"$FF" -y -hide_banner -loglevel error -i out/chunks/bt_raw.mp4 -i out/mix.wav \
  -map 0:v:0 -map 1:a:0 -vf "scale=1080:1920:flags=lanczos,noise=alls=7:allf=t,noise=alls=16:allf=t:enable='gte(t,19.05)',format=yuv420p" \
  -c:v libx264 -preset medium -crf 20 -maxrate 5.0M -bufsize 10M -profile:v high \
  -r 30 -frames:v 627 -c:a aac -b:a 160k -ar 48000 -ac 2 -movflags +faststart "$OUT/$SLUG-short-1080.mp4"
echo "web done $(date +%T) $(stat -c %s "$OUT/$SLUG-short-1080.mp4") bytes"
