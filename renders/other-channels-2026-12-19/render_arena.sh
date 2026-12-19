#!/usr/bin/env bash
# Render one arena Short (Mind Battles or Blitzstudios); no narration, score+SFX only.
# Usage: render_arena.sh <mb|bs> <slug> <outdir>
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
KIND="$1"; SLUG="$2"; OUT="$3"
MB="$R/renders/three-engines/mindbattles"
FF="$R/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
B="$R/renders/other-channels-2026-12-19"
if [ "$KIND" = "mb" ]; then ENG="$MB/engine"; RS="$MB/render_segments.mjs"; else ENG="$MB/engine_bs"; RS="$MB/render_segments_bs.mjs"; fi
cp "$OUT/source/project.js" "$ENG/src/project.js"
mkdir -p "$OUT/work"; P="$OUT/work"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"; mkdir -p "$TMPDIR"
export PUPPETEER_EXECUTABLE_PATH="$R/renders/three-engines/_studio/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell"
cd "$MB"
DUR=$(node --input-type=module -e "import {DEFAULT_PROJECT as p} from '$ENG/src/project.js'; console.log(p.duration)")
FR=$(python3 -c "print(round(float('$DUR')*30))")
echo "duration $DUR frames $FR" > "$P/render.log"
rm -f "$P"/part-*.mp4 "$P/audio.wav"
node "$RS" audio "$P/audio.wav" >> "$P/render.log" 2>&1
N=4; STEP=$(( (FR + N - 1) / N ))
i=0; a=0
while [ $a -lt $FR ]; do b=$(( a + STEP )); [ $b -gt $FR ] && b=$FR; node "$RS" $a $b "$P/part-$i.mp4" >> "$P/render.log" 2>&1; i=$((i+1)); a=$b; done
: > "$P/list.txt"; for f in "$P"/part-*.mp4; do echo "file '$f'" >> "$P/list.txt"; done
"$FF" -y -hide_banner -loglevel error -f concat -safe 0 -i "$P/list.txt" -i "$P/audio.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -t "$DUR" -movflags +faststart "$P/raw.mp4" || { echo "MUXFAIL" >> "$P/render.log"; exit 1; }
"$FF" -y -hide_banner -loglevel error -i "$P/raw.mp4" -vf "noise=alls=10:allf=t" -c:v libx264 -preset veryfast -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -r 30 -c:a copy -movflags +faststart "$OUT/$SLUG-short.mp4" || { echo "FINALFAIL" >> "$P/render.log"; exit 1; }
echo "ALLDONE" >> "$P/render.log"
