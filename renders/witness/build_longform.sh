#!/bin/bash
set -e
FF=/workspace/chats/1ff437d6e7d95057e0dcae11/engine-packages/ffm/node_modules/ffmpeg-static/ffmpeg
ROOT=/workspace/chats/1ff437d6e7d95057e0dcae11
RAW="$ROOT/renders/witness/vacancy-raw2.webm"
REVEAL="$ROOT/renders/witness/longform-reveal.png"
BED="$ROOT/renders/brainrot-town/blitzstudios.mp4"
OUT="$ROOT/renders/witness/blitzstudios-i-survived-12-guests-at-the-vacancy.mp4"
D=778.25
START=$(python3 -c "print(round($D - 8.0, 3))")
"$FF" -hide_banner -y \
  -ss 0.15 -i "$RAW" \
  -loop 1 -framerate 30 -i "$REVEAL" \
  -stream_loop -1 -i "$BED" \
  -filter_complex "[0:v]scale=1920:1080:flags=lanczos,fps=30,setsar=1,format=yuv420p[v0];[1:v]format=rgba[rv];[v0][rv]overlay=0:0:enable='gte(t,$START)'[v1];[v1]eq=eval=frame:brightness='0.04*sin(n*0.9)'[v];[2:a]atrim=0:$D,asetpts=PTS-STARTPTS,volume=0.85[a]" \
  -map "[v]" -map "[a]" -t "$D" -r 30 \
  -c:v libx264 -preset superfast -crf 23 -pix_fmt yuv420p \
  -c:a aac -b:a 160k -ar 48000 \
  -movflags +faststart "$OUT" > "$ROOT/renders/witness/build_longform.log" 2>&1
echo "DONE $OUT" >> "$ROOT/renders/witness/build_longform.log"
