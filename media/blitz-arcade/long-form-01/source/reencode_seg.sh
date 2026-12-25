#!/usr/bin/env bash
# reencode_seg.sh MODE SEG — re-encode ONE segment (after a still in it changed), then re-concat and re-mux.
#   bash reencode_seg.sh 4k 3      (or 1080 3)
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
FF="$(cd ../../../../ && pwd)/engines/flat/node_modules/ffmpeg-static/ffmpeg"
MODE="${1:-4k}"; SEG="${2:-3}"
read C1 C2 C3 F < <(python3 segplan.py)
ST=("0 $C1" "$C1 $C2" "$C2 $C3" "$C3 $F")
set -- ${ST[$SEG]}; a=$1; b=$2; n=$((b-a))
if [ "$MODE" = "4k" ]; then
  VB="1150k"; PRESET="veryfast"; EXTRA="-profile:v high -level 5.1"; FRDIR="frames"
else
  VB="275k"; PRESET="slow"; EXTRA="-profile:v high -level 4.0"; FRDIR="frames1080"
fi
echo "re-encode $MODE seg $SEG frames $a-$b"
$FF -v error -y -framerate 30 -start_number $a -i $FRDIR/f%05d.jpg -frames:v $n $EXTRA \
  -c:v libx264 -preset $PRESET -b:v $VB -threads 4 -g 60 -pix_fmt yuv420p -pass 1 -passlogfile build/p_${MODE}_$SEG -an -f null /dev/null || exit 1
$FF -v error -y -framerate 30 -start_number $a -i $FRDIR/f%05d.jpg -frames:v $n $EXTRA \
  -c:v libx264 -preset $PRESET -b:v $VB -threads 4 -g 60 -pix_fmt yuv420p -pass 2 -passlogfile build/p_${MODE}_$SEG -an build/seg_${MODE}_$SEG.mp4 || exit 1
$FF -v error -y -f concat -safe 0 -i build/list_${MODE}.txt -c copy build/${MODE}-video.mp4 || exit 1
if [ "$MODE" = "4k" ]; then
  $FF -v error -y -i build/${MODE}-video.mp4 -i voice/mix_master.m4a -map 0:v:0 -map 1:a:0 -c:v copy -c:a copy -movflags +faststart -shortest build/master-4k.mp4 || exit 1
  echo "muxed build/master-4k.mp4 $(stat -c%s build/master-4k.mp4) bytes"
else
  $FF -v error -y -i build/${MODE}-video.mp4 -i voice/mix_master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 64k -ac 1 -ar 48000 -movflags +faststart -shortest build/upload-1080.mp4 || exit 1
  echo "muxed build/upload-1080.mp4 $(stat -c%s build/upload-1080.mp4) bytes"
fi
