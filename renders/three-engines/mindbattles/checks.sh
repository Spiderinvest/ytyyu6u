#!/usr/bin/env bash
# Checks for the final Short: container info, black frames, freezes, unique frames, audio level.
set -uo pipefail
R="$(cd "$(dirname "$0")/../../.." && pwd)"
FF="$R/engine-packages/ffm/node_modules/ffmpeg-static/ffmpeg"
OUT="$R/renders/three-engines/mindbattles/mindbattles-ep02-short.mp4"
W="$R/renders/three-engines/mindbattles/work"; mkdir -p "$W"
echo "=== container ==="
"$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true
echo "=== size ==="; stat -c '%s bytes' "$OUT"
echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
"$FF" -hide_banner -i "$OUT" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep -c "black_start" | sed 's/^/black segments: /'
echo "=== freezedetect (n=0.003 d=0.1) ==="
"$FF" -hide_banner -i "$OUT" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep "freeze_start" > "$W/freezes.txt" || true
wc -l < "$W/freezes.txt" | sed 's/^/freeze events: /'
if [ -s "$W/freezes.txt" ]; then grep -o "freeze_duration: [0-9.]*" "$W/freezes.txt" | awk '{if($2>m)m=$2} END{print "longest freeze: " (m==""?0:m)}'; fi
echo "=== unique frames ==="
"$FF" -hide_banner -loglevel error -i "$OUT" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$W/frames.md5"
echo "total frames: $(wc -l < "$W/frames.md5")"
echo "unique frames: $(sort -u "$W/frames.md5" | wc -l)"
echo "--- unique frames per 30-frame block (min / max) ---"
awk '{b=int((NR-1)/30); h[b","$0]=1} END{for(k in h){split(k,a,","); c[a[1]]++} for(b in c){if(mn==""||c[b]<mn)mn=c[b]; if(c[b]>mx)mx=c[b]} print "blocks: "length(c)"  min: "mn"  max: "mx}' "$W/frames.md5"
echo "=== audio level ==="
"$FF" -hide_banner -i "$OUT" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true
