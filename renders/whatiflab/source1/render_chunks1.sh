#!/usr/bin/env bash
# Renders whatif1 in crash-safe chunks (135 frames each = 4.5 s) and keeps each chunk for the final join.
set -u
cd "$(dirname "$0")/.."
source ../env.sh
export TMPDIR="$PWD/../../../.tmp"
mkdir -p out/whatif1/chunks
for i in 0 1 2 3 4 5 6 7 8 9; do
  a=$((i*135)); b=$((a+134))
  f=out/whatif1/chunks/c$i.mp4
  if [ -s "$f" ]; then echo "skip $f"; continue; fi
  echo "=== chunk $i frames $a-$b $(date +%T)"
  npx remotion render src/index.js whatif1 "$f" --gl=swangle --concurrency=4 --frames=$a-$b --crf=10 --x264-preset=fast --muted > out/whatif1/chunks/c$i.log 2>&1
  echo "chunk $i exit $? size $(stat -c%s "$f" 2>/dev/null) $(date +%T)"
done
echo "=== all chunks done $(date +%T)"
