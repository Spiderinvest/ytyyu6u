#!/usr/bin/env bash
# Checks a finished Short folder (master + 1080 web copy). Writes checks.txt and checks/ logs.
# Usage: do_checks.sh <outdir> <slug>
set -uo pipefail
R=/workspace/chats/1ff437d6e7d95057e0dcae11
FF="$R/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg"
OUT="$1"; SLUG="$2"
CK="$OUT/checks"; mkdir -p "$CK"
REPORT="$OUT/checks.txt"; : > "$REPORT"
one() {
  local label="$1" file="$2" want="$3"
  {
    echo "##### $label #####"
    echo "file: $file"
    echo "=== file size ==="
    echo "$(stat -c '%s' "$file") bytes ($(awk -v b=$(stat -c '%s' "$file") 'BEGIN{printf "%.2f", b/1048576}') MB)"
    echo "=== container ==="
    "$FF" -hide_banner -i "$file" 2>&1 | grep -E "Duration|Stream" | sed 's/^ *//'
    echo "=== resolution + frame count check ==="
    local LINE W H
    LINE=$("$FF" -hide_banner -i "$file" 2>&1 | grep -E "Video:" | head -1)
    W=$(echo "$LINE" | grep -oE '[0-9]{3,4}x[0-9]{3,4}' | head -1 | cut -dx -f1)
    H=$(echo "$LINE" | grep -oE '[0-9]{3,4}x[0-9]{3,4}' | head -1 | cut -dx -f2)
    if [ "${W}x${H}" = "$want" ]; then echo "resolution: ${W}x${H}  PASS (wanted $want)"; else echo "resolution: ${W}x${H}  FAIL (wanted $want)"; fi
    echo "DUR: $("$FF" -hide_banner -i "$file" 2>&1 | grep -oE 'Duration: [0-9:.]+' | head -1)"
    echo "=== unique frames ==="
    "$FF" -hide_banner -loglevel error -i "$file" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$CK/$label-frames.md5"
    local N U
    N=$(wc -l < "$CK/$label-frames.md5"); U=$(sort -u "$CK/$label-frames.md5" | wc -l)
    echo "frames: $N"
    if [ "$N" = "$U" ]; then echo "unique frames: $U of $N  PASS"; else echo "unique frames: $U of $N  FAIL ($((N-U)) repeats)"; fi
    echo "=== unique frames per 30-frame block ==="
    local FULL=$((N/30)) PART=$((N%30))
    echo "full 30-frame blocks: $FULL  partial last block: $PART"
    if [ "$PART" -gt 0 ]; then awk -v n="$N" 'NR>n-n%30 {print $0}' "$CK/$label-frames.md5" | sort -u | wc -l | sed 's/^/partial unique: /'; fi
    head -n $((FULL*30)) "$CK/$label-frames.md5" | awk '{b=int((NR-1)/30); h[b","$0]=1} END{for(k in h){split(k,a,","); c[a[1]]++} for(b in c){if(mn==""||c[b]<mn)mn=c[b]; if(c[b]>mx)mx=c[b]} print "full blocks unique min/max: "mn" / "mx"}'
    echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
    "$FF" -hide_banner -i "$file" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep "black_start" > "$CK/$label-blacks.txt" || true
    echo "black segments: $(wc -l < "$CK/$label-blacks.txt")"
    echo "=== freezedetect (n=0.003 d=0.1) ==="
    "$FF" -hide_banner -i "$file" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep "freeze_start" > "$CK/$label-freezes.txt" || true
    echo "freeze events: $(wc -l < "$CK/$label-freezes.txt")"
    if [ -s "$CK/$label-freezes.txt" ]; then sed 's/.*lavfi.freezedetect.//' "$CK/$label-freezes.txt"; fi
    echo "=== audio level ==="
    "$FF" -hide_banner -i "$file" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" | sed 's/.*\] //'
    echo "=== loudness (ebur128) ==="
    "$FF" -hide_banner -i "$file" -vn -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "^\s+I:|LRA:|Peak:" | sed 's/^ *//'
    echo
  } >> "$REPORT"
}
one "short-master-4k" "$OUT/$SLUG-short.mp4" "2160x3840"
one "short-web-1080" "$OUT/$SLUG-short-1080.mp4" "1080x1920"
{
  echo "=== web copy size limit (under 40 MB) ==="
  WS=$(stat -c '%s' "$OUT/$SLUG-short-1080.mp4")
  awk -v b="$WS" 'BEGIN{printf "web copy: %.2f MB  %s (under 40 MB)\n", b/1048576, (b<41943040?"PASS":"FAIL")}'
} >> "$REPORT"
cat "$REPORT" | grep -E "resolution:|unique frames:|full 30-frame|black segments|freeze events|web copy:|mean_volume|max_volume|bytes \("
