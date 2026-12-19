#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11; MB="$R/renders/three-engines/mindbattles"; FF="$R/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"; B="$R/renders/other-channels-2026-12-19"
OUT="$B/mindbattles/two-vs-twenty"; P="$OUT/work"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"; export PUPPETEER_EXECUTABLE_PATH="$R/renders/three-engines/_studio/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell"
cp "$OUT/source/project.js" "$MB/engine/src/project.js"
cd "$MB"
echo "=== FINISH two-vs-twenty start $(date -u +%H:%M:%S)" >> "$B/arena.log"
node render_segments.mjs 690 1035 "$P/part-2.mp4" >> "$P/render.log" 2>&1
node render_segments.mjs 1035 1380 "$P/part-3.mp4" >> "$P/render.log" 2>&1
: > "$P/list.txt"; for f in "$P"/part-*.mp4; do echo "file '$f'" >> "$P/list.txt"; done
"$FF" -y -hide_banner -loglevel error -f concat -safe 0 -i "$P/list.txt" -i "$P/audio.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -t 46.0 -movflags +faststart "$P/raw.mp4"
"$FF" -y -hide_banner -loglevel error -i "$P/raw.mp4" -vf "noise=alls=10:allf=t" -c:v libx264 -preset veryfast -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -r 30 -c:a copy -movflags +faststart "$OUT/two-vs-twenty-short.mp4"
echo "=== FINISH two-vs-twenty raw done $(date -u +%H:%M:%S)" >> "$B/arena.log"
bash "$B/fix_arena_reveal.sh" mb one-vs-thousand "$B/mindbattles/one-vs-thousand" 36.0 46.0
bash "$B/fix_arena_reveal.sh" mb two-vs-twenty "$OUT" 40.0 46.0
echo "ARENA_FIXES_DONE $(date -u +%H:%M:%S)" >> "$B/arena.log"
