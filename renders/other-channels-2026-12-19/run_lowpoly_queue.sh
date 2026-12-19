#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
S="$R/renders/three-engines/_studio"; B="$R/renders/other-channels-2026-12-19"
source "$R/renders/bloxtales/env.sh"
cd "$S"
for item in historycaps:king-grass were-they-wrong:brothers-food ahapop:skin-teeth ahapop:apple-eye blitzlabs:water-wine:badge blitzlabs:last-bottle:badge; do
  IFS=: read -r ch slug extra <<< "$item"; extra="${extra:-}"
  echo "=== START $slug $(date -u +%H:%M:%S)" >> "$B/queue.log"
  rm -rf "out/$slug"
  npx remotion render src/index.js "$slug" "out/$slug/$slug.mp4" --gl=swangle --concurrency=4 > "render_$slug.log" 2>&1
  if [ ! -s "out/$slug/$slug.mp4" ]; then echo "=== FAIL render $slug $(date -u +%H:%M:%S)" >> "$B/queue.log"; continue; fi
  bash "$B/finalize_lowpoly.sh" "$slug" "$B/$ch/$slug/$slug-short.mp4" $extra >> "$B/queue.log" 2>&1
  cp "src/videos/$slug/script.json" "src/videos/$slug/scenes.js" "src/videos/$slug/timeline.json" "src/videos/$slug/levels.json" "$B/$ch/$slug/source/" 2>/dev/null
  echo "=== DONE $slug $(date -u +%H:%M:%S)" >> "$B/queue.log"
done
echo "QUEUE_ALLDONE $(date -u +%H:%M:%S)" >> "$B/queue.log"
