#!/usr/bin/env bash
# Rebuild an arena Short with a freshly rendered reveal segment (auto-wrapped gospel lines).
# Usage: fix_arena_reveal.sh <mb|bs> <slug> <outdir> <revealStartSec> <totalSec>
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11; MB="$R/renders/three-engines/mindbattles"; FF="$R/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
KIND="$1"; SLUG="$2"; OUT="$3"; RSECS="$4"; TOT="$5"
if [ "$KIND" = "mb" ]; then ENG="$MB/engine"; RS="$MB/render_segments.mjs"; else ENG="$MB/engine_bs"; RS="$MB/render_segments_bs.mjs"; fi
cp "$OUT/source/project.js" "$ENG/src/project.js"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"; export PUPPETEER_EXECUTABLE_PATH="$R/renders/three-engines/_studio/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell"
cd "$MB"
RF=$(python3 -c "print(round(float('$RSECS')*30))"); FR=$(python3 -c "print(round(float('$TOT')*30))")
rm -f "$OUT/work/rev.mp4"
node "$RS" "$RF" "$FR" "$OUT/work/rev.mp4" > "$OUT/work/rev.log" 2>&1
[ -s "$OUT/work/rev.mp4" ] || { echo "REVFAIL $SLUG" >> "$OUT/work/rev.log"; exit 1; }
"$FF" -y -hide_banner -loglevel error -i "$OUT/work/raw.mp4" -i "$OUT/work/rev.mp4" -i "$OUT/work/audio.wav" -filter_complex \
 "[0:v]trim=end_frame=$RF,setpts=PTS-STARTPTS,noise=alls=10:allf=t[a];[1:v]noise=alls=10:allf=t,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]" \
 -map "[v]" -map 2:a -c:v libx264 -preset veryfast -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -r 30 -c:a aac -b:a 192k -ar 48000 -ac 2 -t "$TOT" -movflags +faststart "$OUT/$SLUG-short.mp4"
echo "FIXED $SLUG $(date -u +%H:%M:%S)" >> "$OUT/work/rev.log"
