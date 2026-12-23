#!/usr/bin/env bash
cd /workspace/chats/1ff437d6e7d95057e0dcae11/renders/lavalab/project
source ../env.sh
export TMPDIR=/workspace/chats/1ff437d6e7d95057e0dcae11/.tmp
N=696; CH=4
run() {
  for i in "$@"; do
    a=$((i*N/CH)); b=$(((i+1)*N/CH-1))
    f=out/lavalab6/chunks/c$i.mp4
    [ -s "$f" ] && { echo "skip $i"; continue; }
    echo "=== chunk $i frames $a-$b $(date +%T)"
    npx remotion render src/index.js lavalab6 "$f" --gl=swangle --concurrency=2 --frames=$a-$b --crf=10 --x264-preset=fast --muted --timeout=120000 > out/lavalab6/chunks/c$i.log 2>&1
    echo "chunk $i exit $? size $(stat -c%s "$f" 2>/dev/null) $(date +%T)"
  done
}
run "$@" > out/lavalab6/chunks/stream_$1.log 2>&1
