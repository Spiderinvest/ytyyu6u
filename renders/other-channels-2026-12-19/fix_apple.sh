#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11; S="$R/renders/three-engines/_studio"; B="$R/renders/other-channels-2026-12-19"
FF="$R/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
source "$R/renders/bloxtales/env.sh"; cd "$S"
while ! grep -q REVEALS_ALLDONE "$B/reveal.log" 2>/dev/null; do sleep 15; done
echo "=== APPLE START $(date -u +%H:%M:%S)" >> "$B/reveal.log"
rm -rf out/apple-eye
npx remotion render src/index.js apple-eye out/apple-eye/apple-eye.mp4 --gl=swangle --concurrency=4 > render_apple-eye_final.log 2>&1
if [ -s out/apple-eye/apple-eye.mp4 ]; then
  bash "$B/finalize_lowpoly.sh" apple-eye "$B/ahapop/apple-eye/apple-eye-short.mp4" >> "$B/reveal.log" 2>&1
  cp src/videos/apple-eye/{script.json,scenes.js,timeline.json,levels.json} "$B/ahapop/apple-eye/source/"
  echo "=== APPLE DONE $(date -u +%H:%M:%S)" >> "$B/reveal.log"
else echo "=== APPLE FAIL $(date -u +%H:%M:%S)" >> "$B/reveal.log"; fi
echo "APPLE_ALLDONE $(date -u +%H:%M:%S)" >> "$B/reveal.log"
