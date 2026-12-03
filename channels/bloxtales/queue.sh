#!/usr/bin/env bash
# channels/bloxtales/queue.sh <episode folder> [more folders...]
# Turns a written episode into a video: voice -> plan -> render -> copy the mp4 into the episode folder.
# The engine holds its own lock, so this queues rather than running two renders at once.
#   QUEUE_RES=720        resolution (480 is faster, 720 is the channel look)
#   QUEUE_SKIP_VOICE=1   keep the existing voice takes (when only the pictures changed)
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
ENGINE="$REPO/roblox-shorts"
LOG="$HERE/queue.log"
RES="${QUEUE_RES:-720}"

if [ "$#" -lt 1 ]; then
  echo "usage: queue.sh <episode folder> [more...]"
  exit 2
fi

if [ ! -d "$ENGINE" ]; then
  echo "queue: no engine at $ENGINE"
  exit 1
fi

stamp() {
  date -u +%Y-%m-%dT%H:%M:%SZ
}

# The engine keeps a lock in ~/.faceless-kit while it renders. Nothing here may touch story.json until it is gone,
# so a queued episode waits its turn instead of overwriting the plan the running render is reading.
lock_free() {
  local lock="$HOME/.faceless-kit/render.lock" pid
  [ -f "$lock" ] || return 0
  pid="$(sed -n 's/.*"pid":\([0-9]*\).*/\1/p' "$lock" | head -1)"
  [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null && return 1
  return 0
}

say() {
  echo "[$(stamp)] $*" | tee -a "$LOG"
}

for ep_arg in "$@"; do
  ep="$(cd "$ep_arg" && pwd)"

  if [ ! -f "$ep/story.json" ]; then
    say "SKIP $(basename "$ep"): no story.json"
    continue
  fi

  name="$(basename "$ep")"
  waited=0
  while ! lock_free; do
    if [ "$waited" = 0 ]; then say "WAIT $name: a render is running, this one queues behind it"; waited=1; fi
    sleep 20
  done
  if [ "$waited" = 1 ]; then say "GO $name: the engine is free"; fi
  say "START $name"
  mkdir -p "$ep/out"
  cp "$ep/story.json" "$ENGINE/story.json"

  cd "$ENGINE"

  if [ "${QUEUE_SKIP_VOICE:-0}" != "1" ]; then
    say "voice $name"
    node voice.mjs make --provider free --speed 1.6 >>"$LOG" 2>&1 || { say "voice $name: the free voice dropped, trying once more"; sleep 15; node voice.mjs make --provider free --speed 1.6 >>"$LOG" 2>&1; }
  fi

  say "plan $name"
  node plan-scene.mjs story --force >>"$LOG" 2>&1

  say "render $name at ${RES}p"
  # shellcheck disable=SC1091
  source "$REPO/env.sh"
  node render.mjs video --res "$RES" >>"$LOG" 2>&1

  cp "$ENGINE/story.json" "$ep/story.json"
  cp "$ENGINE/out/video.mp4" "$ep/out/video.mp4"
  say "DONE $name -> $ep/out/video.mp4 ($(du -h "$ep/out/video.mp4" | cut -f 1))"

  cd "$REPO"
done

say "queue finished"
