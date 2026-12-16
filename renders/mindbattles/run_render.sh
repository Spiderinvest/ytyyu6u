#!/usr/bin/env bash
# Renders the 58 s episode in resumable segments, then the score. Safe to re-run: finished parts are skipped.
set -u
R="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$R"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
OUT="$R/renders/mindbattles/parts"
mkdir -p "$OUT"
TOTAL=1740
SEG=348
i=0
s=0
while [ "$s" -lt "$TOTAL" ]; do
  e=$((s + SEG)); [ "$e" -gt "$TOTAL" ] && e=$TOTAL
  f="$OUT/seg-$(printf '%02d' "$i").mp4"
  if [ ! -s "$f" ]; then
    echo "[$(date +%T)] start seg $i $s-$e"
    node renders/mindbattles/render_segments.mjs "$s" "$e" "$f" || { echo "FAILED seg $i"; exit 1; }
  else
    echo "[$(date +%T)] skip seg $i (exists)"
  fi
  s=$e; i=$((i + 1))
done
if [ ! -s "$R/renders/mindbattles/parts/audio.wav" ]; then
  echo "[$(date +%T)] start audio"
  node renders/mindbattles/render_segments.mjs audio "$R/renders/mindbattles/parts/audio.wav" || { echo "FAILED audio"; exit 1; }
fi
echo "[$(date +%T)] ALL PARTS DONE"
