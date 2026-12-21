#!/usr/bin/env bash
# Video checks for BloxTales Short 10 "The Officer": container info, size, black frames, freezes,
# unique frames (total + per 30-frame scene block), audio level.
set -uo pipefail
B="$(cd "$(dirname "$0")/.." && pwd)"
FF="$B/project10/node_modules/ffmpeg-static/ffmpeg"
OUT="$B/tenth/bloxtales-officer-short.mp4"
PARTS="$B/tenth/checks-out"
mkdir -p "$PARTS"
NAME="bloxtales-officer-short"
echo "### $OUT"
echo "=== file size ==="
ls -l "$OUT" | awk '{printf "%.2f MB (%d bytes)\n", $5/1048576, $5}'
echo "=== container ==="
"$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true
echo "=== upload-4k.mp4 size ==="
if [ -f "$B/tenth/upload-4k.mp4" ]; then
  ls -l "$B/tenth/upload-4k.mp4" | awk '{printf "%.2f MB (%d bytes = %.1f MiB)\\n", $5/1048576, $5, $5/1048576}'
  "$FF" -hide_banner -i "$B/tenth/upload-4k.mp4" 2>&1 | grep -E "Duration|Stream" || true
fi
echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
"$FF" -hide_banner -i "$OUT" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep "black_start" | tee "$PARTS/$NAME-blacks.txt"
echo "black segments: $(wc -l < "$PARTS/$NAME-blacks.txt")"
echo "=== freezedetect (n=0.003 d=0.1) ==="
"$FF" -hide_banner -nostats -i "$OUT" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep -o "freeze_start: [0-9.]*\|freeze_end: [0-9.]*\|freeze_duration: [0-9.]*" > "$PARTS/$NAME-freezes.txt" || true
wc -l < "$PARTS/$NAME-freezes.txt" | sed 's/^/freeze lines: /'
if [ -s "$PARTS/$NAME-freezes.txt" ]; then
  echo "--- freeze events ---"; tr '\n' ' ' < "$PARTS/$NAME-freezes.txt" | sed 's/freeze_start:/\nfreeze_start:/g' | grep "freeze_start"
  echo "--- longest freeze duration ---"
  grep -o "freeze_duration: [0-9.]*" "$PARTS/$NAME-freezes.txt" | awk '{if($2>m)m=$2} END{print (m==""?0:m)}'
fi
echo "=== unique frames ==="
"$FF" -hide_banner -loglevel error -i "$OUT" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$PARTS/$NAME-frames.md5"
echo "total frames: $(wc -l < "$PARTS/$NAME-frames.md5")"
echo "unique frames: $(sort -u "$PARTS/$NAME-frames.md5" | wc -l)"
echo "--- unique frames per 30-frame scene block ---"
awk -f "$B/blocks.awk" "$PARTS/$NAME-frames.md5"
echo "=== audio level ==="
"$FF" -hide_banner -i "$OUT" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true
