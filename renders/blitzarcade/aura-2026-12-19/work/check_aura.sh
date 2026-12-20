#!/usr/bin/env bash
# Checks for the aura Shorts: probe, size, black/freeze detect, unique frames, loudness.
A="$(cd "$(dirname "$0")/.." && pwd)"
R="$(cd "$A/../../.." && pwd)"
FF="$R/showcase/3d/node_modules/ffmpeg-static/ffmpeg"
for k in rush-s01 wrong-dimension-s02 the-vacancy-s03 last-customer-s04 customer-chaos-s05 scrap-king-s06; do
  f="$A/$k-short.mp4"
  echo "=== $k"
  "$FF" -hide_banner -i "$f" 2>&1 | grep -E "Duration|Stream #0" | sed 's/^ *//'
  echo "main bytes: $(stat -c%s "$f")  upload bytes: $(stat -c%s "$A/$k-upload.mp4")"
  "$FF" -hide_banner -i "$A/$k-upload.mp4" 2>&1 | grep -E "Duration|Stream #0" | sed 's/^ *//'
  "$FF" -hide_banner -nostats -i "$f" -an -vf "blackdetect=d=0.1:pix_th=0.08,freezedetect=n=0.003:d=0.1" -f null - 2>/tmp/aura_det.txt
  bl=$(grep -c black_start /tmp/aura_det.txt); fz=$(grep -c freeze_start /tmp/aura_det.txt)
  fzt=$(grep freeze_duration /tmp/aura_det.txt | sed 's/.*freeze_duration: //' | tr '\n' ' ')
  uniq=$("$FF" -hide_banner -loglevel error -i "$f" -map 0:v:0 -f framemd5 - 2>/dev/null | grep -vc '^#')
  dups=$("$FF" -hide_banner -loglevel error -i "$f" -map 0:v:0 -f framemd5 - 2>/dev/null | grep -v '^#' | awk -F, '{print $NF}' | sort | uniq -d | wc -l)
  loud=$("$FF" -hide_banner -nostats -i "$f" -filter_complex ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|LRA:|Peak:" | tr -s ' ' | tr '\n' ';')
  echo "black=$bl freeze=$fz freeze_durs=[$fzt] frames=$uniq dup_hashes=$dups"
  echo "audio: $loud"
done
