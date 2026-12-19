#!/usr/bin/env bash
# Final encode for a BloxTales Short from its engine render (project dir + out/video.mp4 + out/mix.wav).
# usage: finish_short.sh <project-dir> <output-name> <card-start-sec> <total-sec> <draft|full>
set -euo pipefail
B="$(cd "$(dirname "$0")" && pwd)"
PROJ="$B/$1"; NAME="$2"; CARD="$3"; TOTAL="$4"; MODE="$5"
FF="$B/project2/node_modules/ffmpeg-static/ffmpeg"
IN="$PROJ/out/video.mp4"; AUD="$PROJ/out/mix.wav"; OUT="$B/$NAME.mp4"
FADE=$(python3 -c "print(round($TOTAL-2.4,2))")
VF="scale=1080:1920:flags=lanczos"
if [ "$MODE" = "draft" ]; then
  VF="minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,$VF"
fi
VF="$VF,eq=brightness='if(gte(t,$CARD),0.05+0.045*(4*abs(mod(t*1.4,1)-0.5)-1),0)':eval=frame,noise=alls=10:allf=t"
"$FF" -hide_banner -loglevel error -y -i "$IN" -i "$AUD" \
  -vf "$VF" -c:v libx264 -preset veryfast -crf 24 -maxrate 2200k -bufsize 4400k -pix_fmt yuv420p -profile:v high -r 30 \
  -af "aresample=48000,afade=t=out:st=$FADE:d=2.4" -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart "$OUT"
echo "DONE $OUT"
ls -l "$OUT" | awk '{printf "%.2f MB (%d bytes)\n", $5/1048576, $5}'
