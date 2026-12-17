#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
cd "$R/renders/three-engines/mindbattles"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"
export PUPPETEER_EXECUTABLE_PATH="$R/renders/three-engines/_studio/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell"
rm -f parts/bs4-*.mp4
node render_segments_bs.mjs 0 362 parts/bs4-00.mp4 > bs4_render.log 2>&1
node render_segments_bs.mjs 362 724 parts/bs4-01.mp4 >> bs4_render.log 2>&1
node render_segments_bs.mjs 724 1086 parts/bs4-02.mp4 >> bs4_render.log 2>&1
node render_segments_bs.mjs 1086 1446 parts/bs4-03.mp4 >> bs4_render.log 2>&1
echo ALLDONE >> bs4_render.log
