#!/usr/bin/env bash
# Checks for a finished other-channels Short. Usage: check_short.sh <mp4>
R=/workspace/chats/1ff437d6e7d95057e0dcae11
FF="$R/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
O="$1"
echo "== $O"
echo "size: $(stat -c %s "$O") bytes"
"$FF" -hide_banner -i "$O" 2>&1 | grep -E "Duration|Video:|Audio:" | sed 's/^ *//'
"$FF" -hide_banner -i "$O" -vf "blackdetect=d=0.01:pix_th=0.10" -af volumedetect -f null - 2>&1 | grep -E "black_start|mean_volume|max_volume" | sed 's/.*\] //'
"$FF" -hide_banner -i "$O" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep -E "freeze_start|freeze_duration" | sed 's/.*\] //' | tr '\n' ' '; echo
"$FF" -hide_banner -loglevel error -i "$O" -an -f framemd5 - | grep -v "^#" | awk -F, '{print $6}' > /tmp/_md5.txt
N=$(wc -l < /tmp/_md5.txt); U=$(sort -u /tmp/_md5.txt | wc -l); echo "frames: $N unique: $U holds: $((N-U))"
