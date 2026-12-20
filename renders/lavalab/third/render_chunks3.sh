#!/usr/bin/env bash
# Renders lavalab3 in crash-safe chunks (210 frames each) and concatenates the video stream.
set -u
cd "$(dirname "$0")/.."
source ../env.sh
export TMPDIR="$PWD/../../../.tmp"
mkdir -p out/lavalab3/chunks
for i in 0 1 2 3 4 5 6 7; do
  a=$((i*210)); b=$((a+209))
  f=out/lavalab3/chunks/c$i.mp4
  if [ -s "$f" ]; then echo "skip $f"; continue; fi
  echo "=== chunk $i frames $a-$b $(date +%T)"
  npx remotion render src/index.js lavalab3 "$f" --gl=swangle --concurrency=4 --frames=$a-$b --crf=10 --x264-preset=fast --muted > out/lavalab3/chunks/c$i.log 2>&1
  echo "chunk $i exit $? size $(stat -c%s "$f" 2>/dev/null) $(date +%T)"
done
echo "=== all chunks done $(date +%T)"
