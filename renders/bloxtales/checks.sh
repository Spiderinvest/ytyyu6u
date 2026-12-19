#!/usr/bin/env bash
# Video checks for the BloxTales v4.2 Short: container info, size, black frames, freezes,
# unique frames (total + per 30-frame scene block), audio level.
set -uo pipefail
R="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$R"
FF="$R/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
[ -x "$FF" ] || FF="$R/renders/bloxtales/project/node_modules/ffmpeg-static/ffmpeg"
PARTS="$R/renders/bloxtales/checks-out"
mkdir -p "$PARTS"

for NAME in bloxtales-suitcase-short bloxtales-paycheck-short bloxtales-giant-short bloxtales-bowl-short bloxtales-crowd-short bloxtales-tree-short; do
  OUT="$R/renders/bloxtales/$NAME.mp4"
  echo "############################################################"
  echo "### $NAME.mp4"
  echo "############################################################"
  echo "=== file size ==="
  ls -l "$OUT" | awk '{printf "%.2f MB (%d bytes)\n", $5/1048576, $5}'
  echo "=== container ==="
  "$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true
  echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
  "$FF" -hide_banner -i "$OUT" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep -c "black_start" | sed 's/^/black segments: /'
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
  echo "--- unique frames per 30-frame scene block (min / max) ---"
  awk -f "$R/renders/bloxtales/blocks.awk" "$PARTS/$NAME-frames.md5"
  echo "=== audio level ==="
  "$FF" -hide_banner -i "$OUT" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true
  echo
done
