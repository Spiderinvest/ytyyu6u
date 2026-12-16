#!/usr/bin/env bash
# Video checks for the final Short: container info, black frames, freezes, unique frames, audio level.
set -uo pipefail
R="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$R"
FF="$R/engine-packages/ffm/node_modules/ffmpeg-static/ffmpeg"
OUT="$R/renders/mindbattles/mindbattles-ep01-short.mp4"
echo "=== container ==="
"$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true
echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
"$FF" -hide_banner -i "$OUT" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep -c "black_start" | sed 's/^/black segments: /'
echo "=== freezedetect (n=0.003 d=0.1) ==="
"$FF" -hide_banner -i "$OUT" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep "freeze_start" > "$R/renders/mindbattles/parts/freezes.txt" || true
wc -l < "$R/renders/mindbattles/parts/freezes.txt" | sed 's/^/freeze events: /'
if [ -s "$R/renders/mindbattles/parts/freezes.txt" ]; then
  echo "--- freeze events ---"; cat "$R/renders/mindbattles/parts/freezes.txt"
  echo "--- longest freeze duration ---"
  grep -o "freeze_duration: [0-9.]*" "$R/renders/mindbattles/parts/freezes.txt" | awk '{if($2>m)m=$2} END{print (m==""?0:m)}'
fi
echo "=== unique frames ==="
"$FF" -hide_banner -loglevel error -i "$OUT" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$R/renders/mindbattles/parts/frames.md5"
echo "total frames: $(wc -l < "$R/renders/mindbattles/parts/frames.md5")"
echo "unique frames: $(sort -u "$R/renders/mindbattles/parts/frames.md5" | wc -l)"
echo "--- unique frames per 30-frame scene block (min / max) ---"
awk '{b=int((NR-1)/30); h[b","$0]=1} END{for(k in h){split(k,a,","); c[a[1]]++} for(b in c){if(mn==""||c[b]<mn)mn=c[b]; if(c[b]>mx)mx=c[b]} print "blocks: "length(c)"  min: "mn"  max: "mx}' "$R/renders/mindbattles/parts/frames.md5"
echo "=== audio level ==="
"$FF" -hide_banner -i "$OUT" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true
