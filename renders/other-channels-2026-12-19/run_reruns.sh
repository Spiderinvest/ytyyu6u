#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11; S="$R/renders/three-engines/_studio"; B="$R/renders/other-channels-2026-12-19"
source "$R/renders/bloxtales/env.sh"; cd "$S"
while ! grep -q QUEUE_ALLDONE "$B/queue.log" 2>/dev/null; do sleep 15; done
while ! grep -q "ENCODED" /dev/null 2>/dev/null; do break; done
for item in were-they-wrong:brothers-food ahapop:skin-teeth ahapop:apple-eye historycaps:king-grass; do
  IFS=: read -r ch slug <<< "$item"
  echo "=== START $slug(rerun) $(date -u +%H:%M:%S)" >> "$B/queue.log"
  rm -rf "out/$slug"
  npx remotion render src/index.js "$slug" "out/$slug/$slug.mp4" --gl=swangle --concurrency=4 > "render_$slug.log" 2>&1
  if [ -s "out/$slug/$slug.mp4" ]; then
    bash "$B/finalize_lowpoly.sh" "$slug" "$B/$ch/$slug/$slug-short.mp4" >> "$B/queue.log" 2>&1
    cp "src/videos/$slug/script.json" "src/videos/$slug/scenes.js" "src/videos/$slug/timeline.json" "src/videos/$slug/levels.json" "$B/$ch/$slug/source/"
    echo "=== DONE $slug(rerun) $(date -u +%H:%M:%S)" >> "$B/queue.log"
  else echo "=== FAIL $slug(rerun) $(date -u +%H:%M:%S)" >> "$B/queue.log"; fi
done
echo "QUEUE2_ALLDONE $(date -u +%H:%M:%S)" >> "$B/queue.log"
