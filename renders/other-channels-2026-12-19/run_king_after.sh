#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11; S="$R/renders/three-engines/_studio"; B="$R/renders/other-channels-2026-12-19"
source "$R/renders/bloxtales/env.sh"; cd "$S"
while ! grep -q QUEUE_ALLDONE "$B/queue.log" 2>/dev/null; do sleep 15; done
echo "=== START king-grass(rerun) $(date -u +%H:%M:%S)" >> "$B/queue.log"
rm -rf out/king-grass
npx remotion render src/index.js king-grass out/king-grass/king-grass.mp4 --gl=swangle --concurrency=4 > render_king-grass.log 2>&1
if [ -s out/king-grass/king-grass.mp4 ]; then
  bash "$B/finalize_lowpoly.sh" king-grass "$B/historycaps/king-grass/king-grass-short.mp4" >> "$B/queue.log" 2>&1
  cp src/videos/king-grass/{script.json,scenes.js,timeline.json,levels.json} "$B/historycaps/king-grass/source/"
  echo "=== DONE king-grass(rerun) $(date -u +%H:%M:%S)" >> "$B/queue.log"
else echo "=== FAIL king-grass(rerun) $(date -u +%H:%M:%S)" >> "$B/queue.log"; fi
echo "QUEUE2_ALLDONE $(date -u +%H:%M:%S)" >> "$B/queue.log"
