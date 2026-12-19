#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11; B="$R/renders/other-channels-2026-12-19"
while ! grep -q ARENA_ALLDONE "$B/arena.log" 2>/dev/null; do sleep 10; done
bash "$B/fix_arena_reveal.sh" mb one-vs-thousand "$B/mindbattles/one-vs-thousand" 36.0 46.0
bash "$B/fix_arena_reveal.sh" mb two-vs-twenty "$B/mindbattles/two-vs-twenty" 40.0 46.0
echo "ARENA_FIXES_DONE $(date -u +%H:%M:%S)" >> "$B/arena.log"
