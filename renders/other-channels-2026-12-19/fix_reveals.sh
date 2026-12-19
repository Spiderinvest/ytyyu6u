#!/usr/bin/env bash
# Re-render only the reveal card (last 6.4 s) of each LOW-POLY Short with the auto-fit text fix,
# then rebuild the final from the clean raw render (frames 0..R-1) + new reveal clip.
set -uo pipefail
R0=/workspace/chats/1ff437d6e7d95057e0dcae11
S="$R0/renders/three-engines/_studio"; B="$R0/renders/other-channels-2026-12-19"
FF="$R0/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
source "$R0/renders/bloxtales/env.sh"
cd "$S"
while [ ! -f "$B/kg_ready" ]; do sleep 15; done
for item in sticklabs:shadow-heal historycaps:prison-midnight sticklabs:fish-dawn were-they-wrong:two-moms historycaps:king-grass were-they-wrong:brothers-food ahapop:skin-teeth ahapop:apple-eye blitzlabs:water-wine:badge blitzlabs:last-bottle:badge; do
  IFS=: read -r ch slug extra <<< "$item"; extra="${extra:-}"
  echo "=== REVEAL START $slug $(date -u +%H:%M:%S)" >> "$B/reveal.log"
  READ=$(python3 - "$S/src/videos/$slug/timeline.json" <<'PY'
import json,sys
t=json.load(open(sys.argv[1]))
r=[s['from'] for s in t['shots'] if s['scene']=='reveal'][0]
print(r, t['frames'])
PY
)
  RF=$(echo "$READ" | cut -d' ' -f1); NF=$(echo "$READ" | cut -d' ' -f2); LAST=$((NF-1))
  rm -f "out/$slug/rev.mp4"
  npx remotion render src/index.js "$slug" "out/$slug/rev.mp4" --gl=swangle --concurrency=4 --frames="$RF-$LAST" > "render_${slug}_rev.log" 2>&1
  if [ ! -s "out/$slug/rev.mp4" ]; then echo "=== REVEAL FAIL render $slug" >> "$B/reveal.log"; continue; fi
  RNF=$("$FF" -hide_banner -i "out/$slug/rev.mp4" -map 0:v:0 -f null - 2>&1 | tr '\r' '\n' | grep -o "frame= *[0-9]*" | tail -1 | grep -o "[0-9]*")
  RAW="out/$slug/$slug.mp4"
  if [ "$RNF" != "$((NF-RF))" ]; then echo "=== REVEAL FAIL count $slug raw=$RNF want=$((NF-RF))" >> "$B/reveal.log"; continue; fi
  OUTF="$B/$ch/$slug/$slug-short.mp4"
  if [ "$extra" = "badge" ]; then
    "$FF" -y -hide_banner -loglevel error -i "$RAW" -i "out/$slug/rev.mp4" -i "$B/blitzlabs/badge.png" -filter_complex \
      "[0:v]trim=end_frame=$RF,setpts=PTS-STARTPTS,scale=1080:1920:flags=neighbor,noise=alls=14:allf=t[a];[1:v]scale=1080:1920:flags=neighbor,noise=alls=14:allf=t,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v];[2:v]scale=240:240[bd];[v][bd]overlay=836:1556" \
      -c:v libx264 -preset veryfast -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -r 30 -c:a copy -movflags +faststart "$OUTF"
  else
    "$FF" -y -hide_banner -loglevel error -i "$RAW" -i "out/$slug/rev.mp4" -filter_complex \
      "[0:v]trim=end_frame=$RF,setpts=PTS-STARTPTS,scale=1080:1920:flags=neighbor,noise=alls=14:allf=t[a];[1:v]scale=1080:1920:flags=neighbor,noise=alls=14:allf=t,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]" \
      -map "[v]" -map 0:a -c:v libx264 -preset veryfast -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -r 30 -c:a copy -movflags +faststart "$OUTF"
  fi
  [ -s "$OUTF" ] && echo "=== REVEAL DONE $slug $(date -u +%H:%M:%S)" >> "$B/reveal.log" || echo "=== REVEAL FAIL mux $slug" >> "$B/reveal.log"
done
echo "REVEALS_ALLDONE $(date -u +%H:%M:%S)" >> "$B/reveal.log"
