#!/bin/bash
# Build the 3 improved videos for muse-vids batch 1.
set -e
SRC=~/workspace/ytyyu6u/shorts
OUT=~/workspace/ytyyu6u/muse-vids/improved
FONT=~/workspace/ytyyu6u/engines/flat/fonts/ArchivoBlack-Regular.ttf
BED=~/workspace/blitz-studios/media-overdrive/music-bed/blitz-bed.mp3
mkdir -p "$OUT"

# --- 1. blitz-floor-50-3d: grade lift + hook text at 0s + upscale to 1080x1920 ---
ffmpeg -y -v error -i "$SRC/blitz-floor-50-3d.mp4" -vf \
"scale=1080:1920:flags=lanczos,eq=brightness=0.08:contrast=1.15:saturation=1.1,drawtext=fontfile=$FONT:text='FLOOR 50 DOES NOT EXIST.':fontsize=64:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y=430:enable='between(t,0,3)',drawtext=fontfile=$FONT:text='SO WHY AM I PRESSING IT?':fontsize=56:fontcolor=0xB8FF29:borderw=3:bordercolor=black:x=(w-text_w)/2:y=512:enable='between(t,0,3)'" \
-c:v libx264 -crf 22 -preset medium -c:a copy "$OUT/blitz-floor-50-3d-v2.mp4"
echo "1 done: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/blitz-floor-50-3d-v2.mp4")"

# --- 2. braincheck-spot-it-36: fixed opening caption + 8s answer hold ---
ffmpeg -y -v error -i "$SRC/braincheck-spot-it-36.mp4" -vf \
"drawbox=x=40:y=1540:w=1000:h=200:color=black:t=fill:enable='between(t,0,2.2)',drawtext=fontfile=$FONT:text='THIRTY SIX TRIANGLES.':fontsize=62:fontcolor=white:x=(w-text_w)/2:y=1562:enable='between(t,0,2.2)',drawtext=fontfile=$FONT:text='ONE IS UPSIDE DOWN.':fontsize=62:fontcolor=0xFFE600:x=(w-text_w)/2:y=1642:enable='between(t,0,2.2)'" \
-c:v libx264 -crf 22 -preset medium -c:a copy "$OUT/spot-it-36-fixed.mp4"
ffmpeg -y -v error -i "$OUT/spot-it-36-fixed.mp4" -i "$BED" -filter_complex \
"[0:v]tpad=stop_duration=8:stop_mode=clone,drawtext=fontfile=$FONT:text='ANSWER\: ROW 3, COLUMN 5':fontsize=56:fontcolor=black:x=(w-text_w)/2:y=1300:enable='gte(t,17.5)'[v];[0:a]apad[a0];[1:a]atrim=0:8,volume=0.25,afade=t=in:st=0:d=1,afade=t=out:st=7:d=1,adelay=17500|17500[bed];[a0][bed]amix=inputs=2:duration=first:dropout_transition=0[a]" \
-map "[v]" -map "[a]" -c:v libx264 -crf 22 -preset medium -c:a aac -t 25.5 "$OUT/braincheck-spot-it-36-v2.mp4"
rm -f "$OUT/spot-it-36-fixed.mp4"
echo "2 done: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/braincheck-spot-it-36-v2.mp4")"

# --- 3. blitzplus-x7-combo: 0.5x replay of the 11-15s throw+payoff, then concat ---
ffmpeg -y -v error -i "$SRC/blitzplus-x7-combo.mp4" -filter_complex \
"[0:v]trim=11:15,setpts=(PTS-STARTPTS)*2,format=yuv420p,fps=30,drawtext=fontfile=$FONT:text='REPLAY':fontsize=54:fontcolor=white:borderw=3:bordercolor=black:x=40:y=80[vrep];[0:a]atrim=11:15,asetpts=PTS-STARTPTS,atempo=0.5,aformat=sample_rates=48000:channel_layouts=stereo[arep]" \
-map "[vrep]" -map "[arep]" -c:v libx264 -crf 22 -preset medium -c:a aac "$OUT/x7-replay.mp4"
ffmpeg -y -v error -i "$SRC/blitzplus-x7-combo.mp4" -i "$OUT/x7-replay.mp4" -filter_complex \
"[0:v]format=yuv420p,fps=30[v0];[0:a]aformat=sample_rates=48000:channel_layouts=stereo[a0];[1:v]format=yuv420p,fps=30[v1];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" \
-map "[v]" -map "[a]" -c:v libx264 -crf 22 -preset medium -c:a aac "$OUT/blitzplus-x7-combo-v2.mp4"
rm -f "$OUT/x7-replay.mp4"
echo "3 done: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/blitzplus-x7-combo-v2.mp4")"
echo ALL DONE
