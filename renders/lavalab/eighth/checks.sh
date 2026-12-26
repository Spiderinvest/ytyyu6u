#!/usr/bin/env bash
# Checks for Lava Lab Short 8 (Fire Extinguisher vs Lava): size, container, black frames, freezes, unique frames per 30-frame block, audio.
set -uo pipefail
R="$(cd "$(dirname "$0")/../../.." && pwd)"
FF="$R/renders/bloxtales/project10/node_modules/ffmpeg-static/ffmpeg"; [ -x "$FF" ] || FF="$R/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg"; [ -x "$FF" ] || FF="$R/renders/lavalab/project/node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg"
PARTS="$R/renders/lavalab/checks-out"; mkdir -p "$PARTS"
for PAIR in "lava-lab-short-08-4k:$R/renders/lavalab/eighth/lava-lab-short-08-4k.mp4" "lava-lab-short-08:$R/renders/lavalab/eighth/lava-lab-short-08.mp4"; do
  NAME="${PAIR%%:*}"; OUT="${PAIR#*:}"
  echo "##### $NAME #####"
  echo "=== file size ==="
  ls -l "$OUT" | awk '{printf "%.2f MB (%d bytes)\n", $5/1048576, $5}'
  echo "=== container ==="
  "$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true
  echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
  "$FF" -hide_banner -i "$OUT" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep "black_start" > "$PARTS/$NAME-blacks.txt" || true
  wc -l < "$PARTS/$NAME-blacks.txt" | sed 's/^/black segments: /'
  cat "$PARTS/$NAME-blacks.txt"
  echo "=== freezedetect (n=0.003 d=0.1) ==="
  "$FF" -hide_banner -i "$OUT" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep "freeze_start" > "$PARTS/$NAME-freezes.txt" || true
  wc -l < "$PARTS/$NAME-freezes.txt" | sed 's/^/freeze events: /'
  if [ -s "$PARTS/$NAME-freezes.txt" ]; then
    echo "--- freeze events ---"; cat "$PARTS/$NAME-freezes.txt"
    echo "--- longest freeze duration ---"
    grep -o "freeze_duration: [0-9.]*" "$PARTS/$NAME-freezes.txt" | awk '{if($2>m)m=$2} END{print (m==""?0:m)}'
  fi
  echo "=== unique frames ==="
  "$FF" -hide_banner -loglevel error -i "$OUT" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$PARTS/$NAME-frames.md5"
  echo "total frames: $(wc -l < "$PARTS/$NAME-frames.md5")"
  echo "unique frames: $(sort -u "$PARTS/$NAME-frames.md5" | wc -l)"
  echo "--- unique frames per 30-frame block ---"
  awk -f "$R/renders/lavalab/blocks.awk" "$PARTS/$NAME-frames.md5"
  echo "=== audio level ==="
  "$FF" -hide_banner -i "$OUT" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true
  echo "=== loudness (ebur128) ==="
  "$FF" -hide_banner -nostats -i "$OUT" -vn -filter_complex ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|LRA:|Peak:" || true
done
