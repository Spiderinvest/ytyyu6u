#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
cd "$R/renders/three-engines/mindbattles"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"
export PUPPETEER_EXECUTABLE_PATH="$R/renders/three-engines/_studio/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell"
rm -f parts/seg-*.mp4
node render_segments.mjs 0 348 parts/seg-00.mp4 > mb3_render.log 2>&1
node render_segments.mjs 348 696 parts/seg-01.mp4 >> mb3_render.log 2>&1
node render_segments.mjs 696 1044 parts/seg-02.mp4 >> mb3_render.log 2>&1
node render_segments.mjs 1044 1392 parts/seg-03.mp4 >> mb3_render.log 2>&1
echo ALLDONE >> mb3_render.log
