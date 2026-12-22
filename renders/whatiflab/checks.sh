#!/usr/bin/env bash
# Checks for What If Lab Short 01 (Moon 10 km above Earth): size, container, frame count,
# resolution, black frames, freezes, unique frames per 30-frame block, audio levels.
set -uo pipefail
R="$(cd "$(dirname "$0")/../.." && pwd)"
FF="$R/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg"; [ -x "$FF" ] || FF="$R/renders/lavalab/project/node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg"
W="$R/renders/whatiflab"
OUT="$W/short01/checks.txt"
PARTS="$W/checks-out"; mkdir -p "$PARTS"
: > "$OUT"
say() { echo "$@" | tee -a "$OUT"; }

check_file() {
  local NAME="$1" FILE="$2" WANT_W="$3" WANT_H="$4" WANT_FRAMES="$5"
  say "##### $NAME #####"
  say "file: $FILE"
  say "=== file size ==="
  ls -l "$FILE" | awk '{printf "%.2f MB (%d bytes)\n", $5/1048576, $5}' | tee -a "$OUT"
  say "=== container ==="
  "$FF" -hide_banner -i "$FILE" 2>&1 | grep -E "Duration|Stream" | tee -a "$OUT"
  say "=== resolution + frame count check ==="
  local WH FPS DUR
  WH="$("$FF" -hide_banner -i "$FILE" 2>&1 | grep -oE '[0-9]{3,4}x[0-9]{3,4}' | head -1)"
  FPS="$("$FF" -hide_banner -i "$FILE" 2>&1 | grep -oE '[0-9]+(\.[0-9]+)? fps' | head -1)"
  DUR="$("$FF" -hide_banner -i "$FILE" 2>&1 | grep -oE 'Duration: [0-9:.]+' | head -1)"
  if [ "$WH" = "${WANT_W}x${WANT_H}" ]; then say "resolution: $WH  PASS (wanted ${WANT_W}x${WANT_H})"; else say "resolution: $WH  FAIL (wanted ${WANT_W}x${WANT_H})"; fi
  say "fps: $FPS   $DUR"
  local MD5="$PARTS/$NAME-frames.md5"
  "$FF" -hide_banner -loglevel error -i "$FILE" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$MD5"
  local TOTAL UNIQ
  TOTAL="$(wc -l < "$MD5")"; UNIQ="$(sort -u "$MD5" | wc -l)"
  if [ "$TOTAL" = "$WANT_FRAMES" ]; then say "frame count: $TOTAL  PASS (wanted $WANT_FRAMES)"; else say "frame count: $TOTAL  FAIL (wanted $WANT_FRAMES)"; fi
  if [ "$UNIQ" = "$TOTAL" ]; then say "unique frames: $UNIQ of $TOTAL  PASS"; else say "unique frames: $UNIQ of $TOTAL  FAIL ($((TOTAL-UNIQ)) repeats)"; fi
  say "=== unique frames per 30-frame block ==="
  awk -f "$W/blocks.awk" "$MD5" | tee -a "$OUT"
  say "=== blackdetect (d=0.01 pix_th=0.10) ==="
  "$FF" -hide_banner -i "$FILE" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep "black_start" > "$PARTS/$NAME-blacks.txt" || true
  say "black segments: $(wc -l < "$PARTS/$NAME-blacks.txt")"
  say "=== freezedetect (n=0.003 d=0.1) ==="
  "$FF" -hide_banner -i "$FILE" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep "freeze_start" > "$PARTS/$NAME-freezes.txt" || true
  say "freeze events: $(wc -l < "$PARTS/$NAME-freezes.txt")"
  say "=== audio level ==="
  "$FF" -hide_banner -i "$FILE" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" | tee -a "$OUT" || true
  say "=== loudness (ebur128) ==="
  "$FF" -hide_banner -nostats -i "$FILE" -vn -filter_complex ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|LRA:|Peak:" | tee -a "$OUT" || true
  say ""
}

check_file "short-01-master-4k" "$W/short01/whatiflab-short-01-moon.mp4" 2160 3840 1350
check_file "short-01-web-1080" "$W/short01/whatiflab-short-01-moon-1080.mp4" 1080 1920 1350
WEB_MB=$(ls -l "$W/short01/whatiflab-short-01-moon-1080.mp4" | awk '{printf "%.2f", $5/1048576}')
say "=== web copy size limit (under 40 MB) ==="
if awk -v s="$WEB_MB" 'BEGIN{exit !(s < 40)}'; then say "web copy: ${WEB_MB} MB  PASS (under 40 MB)"; else say "web copy: ${WEB_MB} MB  FAIL (over 40 MB)"; fi
