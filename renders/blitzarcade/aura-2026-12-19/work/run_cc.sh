#!/usr/bin/env bash
W="$(cd "$(dirname "$0")" && pwd)"
R="$(cd "$W/../../../.." && pwd)"
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
export TMPDIR="$R/.tmp"
export PUPPETEER_EXECUTABLE_PATH="$R/renders/three-engines/_studio/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell"
node "$W/cc_capture.mjs" "$R/renders/blitzarcade/aura-2026-12-19/capture/cc" 930 > "$W/cap_cc.log" 2>&1
echo done > "$W/cc.done"
