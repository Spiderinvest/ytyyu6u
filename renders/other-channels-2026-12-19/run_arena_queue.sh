#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11; B="$R/renders/other-channels-2026-12-19"
# wait for low-poly queue
while ! grep -q APPLE_ALLDONE "$B/reveal.log" 2>/dev/null; do sleep 15; done
for item in bs:lion-pit:blitzstudios/lion-pit bs:walk-water:blitzstudios/walk-water mb:one-vs-thousand:mindbattles/one-vs-thousand mb:two-vs-twenty:mindbattles/two-vs-twenty; do
  kind="${item%%:*}"; rest="${item#*:}"; slug="${rest%%:*}"; dir="${rest#*:}"
  echo "=== ARENA START $slug $(date -u +%H:%M:%S)" >> "$B/arena.log"
  bash "$B/render_arena.sh" "$kind" "$slug" "$B/$dir"
  echo "=== ARENA END $slug $(date -u +%H:%M:%S)" >> "$B/arena.log"
done
echo "ARENA_ALLDONE $(date -u +%H:%M:%S)" >> "$B/arena.log"
