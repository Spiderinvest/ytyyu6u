#!/usr/bin/env bash
# encode.sh — 4K master (H.264 + AAC) and 1080p upload copy (H.264 + AAC, under 25 MB).
# Encodes in 4 segments at shot boundaries, in parallel, so the whole film finishes on 4 cores.
#   bash encode.sh 4k     -> build/master-4k.mp4
#   bash encode.sh 1080   -> build/upload-1080.mp4
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
FF="$(cd ../../../../ && pwd)/engines/flat/node_modules/ffmpeg-static/ffmpeg"
mkdir -p build/logs
read C1 C2 C3 F < <(python3 segplan.py)
echo "segments: 0-$C1 $C1-$C2 $C2-$C3 $C3-$F"
ST=("0 $C1" "$C1 $C2" "$C2 $C3" "$C3 $F")
MODE="${1:-4k}"
if [ "$MODE" = "4k" ]; then
  VB="1150k"; PRESET="veryfast"; EXTRA="-profile:v high -level 5.1"; FRDIR="frames"
else
  VB="275k"; PRESET="slow"; EXTRA="-profile:v high -level 4.0"; FRDIR="frames1080"
fi
for i in 0 1 2 3; do
  set -- ${ST[$i]}; a=$1; b=$2; n=$((b-a))
  (
    $FF -v error -y -framerate 30 -start_number $a -i $FRDIR/f%05d.jpg -frames:v $n \
      $EXTRA -c:v libx264 -preset $PRESET -b:v $VB -threads 2 -g 60 -pix_fmt yuv420p \
      -pass 1 -passlogfile build/p_${MODE}_$i -an -f null /dev/null || echo "FAIL p1 seg $i" >> build/logs/${MODE}_fail.txt
    $FF -v error -y -framerate 30 -start_number $a -i $FRDIR/f%05d.jpg -frames:v $n \
      $EXTRA -c:v libx264 -preset $PRESET -b:v $VB -threads 2 -g 60 -pix_fmt yuv420p \
      -pass 2 -passlogfile build/p_${MODE}_$i -an build/seg_${MODE}_$i.mp4 || echo "FAIL p2 seg $i" >> build/logs/${MODE}_fail.txt
    echo "seg $i done $(date +%H:%M:%S)" >> build/logs/${MODE}_progress.txt
  ) &
done
wait
echo "all segments done $(date +%H:%M:%S)" >> build/logs/${MODE}_progress.txt
: > build/list_${MODE}.txt
for i in 0 1 2 3; do echo "file 'seg_${MODE}_$i.mp4'" >> build/list_${MODE}.txt; done
$FF -v error -y -f concat -safe 0 -i build/list_${MODE}.txt -c copy "build/${MODE}-video.mp4" || { echo "concat failed"; exit 1; }
if [ "$MODE" = "4k" ]; then
  $FF -v error -y -i build/${MODE}-video.mp4 -i voice/mix_master.m4a -map 0:v:0 -map 1:a:0 -c:v copy -c:a copy -movflags +faststart -shortest "build/master-4k.mp4" || exit 1
  echo "muxed build/master-4k.mp4 $(stat -c%s build/master-4k.mp4) bytes"
else
  $FF -v error -y -i build/${MODE}-video.mp4 -i voice/mix_master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 64k -ac 1 -ar 48000 -movflags +faststart -shortest "build/upload-1080.mp4" || exit 1
  echo "muxed build/upload-1080.mp4 $(stat -c%s build/upload-1080.mp4) bytes"
fi
