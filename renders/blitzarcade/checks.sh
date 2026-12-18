#!/usr/bin/env bash
# Video checks for the Blitz Arcade ad Shorts: container info, size, black frames, freezes,
# unique frames (total + per 30-frame scene block), audio level.
set -uo pipefail
R="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$R"
FF="$R/showcase/3d/node_modules/ffmpeg-static/ffmpeg"
PARTS="$R/renders/blitzarcade/checks-out"
mkdir -p "$PARTS"

for NAME in scrap-king-ad-short the-vacancy-ad-short wrong-dimension-ad-short the-last-customer-ad-short clock-never-moves-ad-short broke-my-brain-ad-short guest-shouldnt-admit-ad-short 5-second-inspection-ad-short one-store-six-nights-ad-short blitz-studios-story-trailer-ad-short fired-on-first-night-ad-short dont-trust-the-mirror-ad-short the-door-is-right-there-ad-short your-job-is-to-judge-people-ad-short the-floor-is-the-ceiling-ad-short the-worst-motel-ever-ad-short stop-thinking-normally-ad-short would-you-survive-this-shift-ad-short i-let-the-wrong-person-in-ad-short the-motel-has-rules-ad-short the-vacancy-cinematic-trailer-ad-short i-found-a-secret-path-ad-short can-you-solve-it-before-me-ad-short this-puzzle-has-no-logic-ad-short the-satisfying-solution-ad-short reality-is-a-suggestion-ad-short wrong-dimension-trailer-ad-short i-should-have-gone-home-ad-short every-customer-is-different-ad-short this-game-made-me-feel-something-ad-short the-stranger-outside-ad-short three-endings-one-store-ad-short the-most-unusual-night-shift-ad-short dont-ignore-this-customer-ad-short three-games-three-experiences-ad-short made-by-a-small-studio-ad-short; do
  OUT="$R/renders/blitzarcade/$NAME.mp4"
  echo "############################################################"
  echo "### $NAME.mp4"
  echo "############################################################"
  echo "=== file size ==="
  ls -l "$OUT" | awk '{printf "%.2f MB (%d bytes)\n", $5/1048576, $5}'
  echo "=== container ==="
  "$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true
  echo "=== blackdetect (d=0.01 pix_th=0.10) ==="
  "$FF" -hide_banner -i "$OUT" -vf "blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep -c "black_start" | sed 's/^/black segments: /'
  echo "=== freezedetect (n=0.003 d=0.1) ==="
  "$FF" -hide_banner -i "$OUT" -vf "freezedetect=n=0.003:d=0.1" -an -f null - 2>&1 | grep "freeze_start" > "$PARTS/$NAME-freezes.txt" || true
  wc -l < "$PARTS/$NAME-freezes.txt" | sed 's/^/freeze events: /'
  if [ -s "$PARTS/$NAME-freezes.txt" ]; then
    echo "--- freeze events ---"; cat "$PARTS/$NAME-freezes.txt"
    echo "--- longest freeze duration ---"
    grep -o "freeze_duration: [0-9.]*" "$PARTS/$NAME-freezes.txt" | awk '{if($2>m)m=$2} END{print (m==""?0:m)}'
  fi
  echo "=== unique frames ==="
  "$FF" -hide_banner -loglevel error -i "$OUT" -an -f framemd5 - | grep -v '^#' | awk -F', ' '{print $6}' > "$PARTS/$NAME-frames.md5"
  echo "total frames: $(wc -l < "$PARTS/$NAME-frames.md5")"
  echo "unique frames: $(sort -u "$PARTS/$NAME-frames.md5" | wc -l)"
  echo "--- unique frames per 30-frame scene block (min / max) ---"
  awk -f "$R/renders/blitzarcade/blocks.awk" "$PARTS/$NAME-frames.md5"
  echo "=== audio level ==="
  "$FF" -hide_banner -i "$OUT" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true
  echo
done
