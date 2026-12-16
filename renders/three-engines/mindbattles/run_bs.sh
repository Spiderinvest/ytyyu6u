#!/usr/bin/env bash
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
cd "$R/renders/three-engines/mindbattles"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"
rm -f parts/bs-*.mp4
node render_segments.mjs 0 312 parts/bs-00.mp4 > bs_render.log 2>&1
node render_segments.mjs 312 624 parts/bs-01.mp4 >> bs_render.log 2>&1
node render_segments.mjs 624 936 parts/bs-02.mp4 >> bs_render.log 2>&1
node render_segments.mjs 936 1248 parts/bs-03.mp4 >> bs_render.log 2>&1
node render_segments.mjs 1248 1584 parts/bs-04.mp4 >> bs_render.log 2>&1
echo DONE >> bs_render.log
