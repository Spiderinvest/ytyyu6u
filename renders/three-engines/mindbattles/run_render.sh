#!/usr/bin/env bash
# Renders Mind Battles Episode 02 (52 s) in resumable segments, then the score.
set -u
R="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$R"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"
OUT="$R/renders/three-engines/mindbattles/parts"
mkdir -p "$OUT"
TOTAL=1560
SEG=312
i=0
s=0
while [ "$s" -lt "$TOTAL" ]; do
  e=$((s + SEG)); [ "$e" -gt "$TOTAL" ] && e=$TOTAL
  f="$OUT/seg-$(printf '%02d' "$i").mp4"
  if [ ! -s "$f" ]; then
    echo "[$(date +%T)] start seg $i $s-$e"
    node renders/three-engines/mindbattles/render_segments.mjs "$s" "$e" "$f" || { echo "FAILED seg $i"; exit 1; }
  else
    echo "[$(date +%T)] skip seg $i (exists)"
  fi
  s=$e; i=$((i + 1))
done
if [ ! -s "$OUT/audio.wav" ]; then
  echo "[$(date +%T)] start audio"
  node renders/three-engines/mindbattles/render_segments.mjs audio "$OUT/audio.wav" || { echo "FAILED audio"; exit 1; }
fi
echo "[$(date +%T)] ALL PARTS DONE"
