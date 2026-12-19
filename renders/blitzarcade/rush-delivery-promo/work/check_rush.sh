#!/usr/bin/env bash
# Checks for the Rush Delivery promo Short: container, size, black frames, freezes, unique frames, audio level.
set -uo pipefail
R="$(cd "$(dirname "$0")/../../../.." && pwd)"
D="$R/renders/blitzarcade/rush-delivery-promo"
FF="$R/showcase/3d/node_modules/ffmpeg-static/ffmpeg"
OUT="$D/rush-delivery-promo-short.mp4"
P="$D/work/checks-out"; mkdir -p "$P"
echo "=== file size ==="; ls -l "$OUT" | awk '{printf "%.2f MB (%d bytes)\n", $5/1048576, $5}'
echo "=== ffprobe ==="
"$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true
echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
"$FF" -hide_banner -i "$OUT" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep -c "black_start" | sed 's/^/black segments: /'
echo "=== freezedetect (n=0.003 d=0.1) ==="
"$FF" -hide_banner -i "$OUT" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep "freeze_start" > "$P/freezes.txt" || true
wc -l < "$P/freezes.txt" | sed 's/^/freeze events: /'
if [ -s "$P/freezes.txt" ]; then echo "--- freeze events ---"; cat "$P/freezes.txt"; echo "--- longest freeze duration ---"; grep -o "freeze_duration: [0-9.]*" "$P/freezes.txt" | awk '{if($2>m)m=$2} END{print (m==""?0:m)}'; fi
echo "=== unique frames ==="
"$FF" -hide_banner -loglevel error -i "$OUT" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$P/frames.md5"
echo "total frames: $(wc -l < "$P/frames.md5")"
echo "unique frames: $(sort -u "$P/frames.md5" | wc -l)"
echo "--- unique frames per 30-frame block (min / max) ---"
awk -f "$R/renders/blitzarcade/blocks.awk" "$P/frames.md5"
echo "=== audio level ==="
"$FF" -hide_banner -i "$OUT" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true
"$FF" -hide_banner -i "$OUT" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -4 || true
echo "=== repeated 30-frame block signature check ==="
"$FF" -hide_banner -loglevel error -i "$OUT" -an -vf "scale=32:18,format=gray" -f rawvideo - | python3 -c "
import sys, hashlib
d=sys.stdin.buffer.read(); n=32*18
blocks=[hashlib.md5(d[i:i+n*30]).hexdigest() for i in range(0,len(d)-n*30+1,n*30)]
print('blocks:',len(blocks),'unique block signatures:',len(set(blocks)))
"
