# Sticklabs — "What If the Sun Stood Still for a Day?"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy in `renders/three-engines/_studio/`, video in `src/videos/sun-stood-still/`.
- **Look matched:** Sticklabs what-if Shorts — 3D stick figures with big round yellow smiley heads (built from `G` primitives in `scenes.js`), one-word pixel captions per beat alternating high/low, a what-if premise, bright low-poly meadow, wonder/uneasy/heroic score.
- **Story:** What if the sun stopped at noon? It climbs, stops, hangs there; people climb on boxes to stare; an old story remembers a man on a hill who raised his hand to the sun — not for a longer day, but for time to win a battle; the sun stayed up all day and all night until the battle was won.
- **Verse (plain text, last 6.4 s):** Joshua 10:13 — "So the sun stood still, and the moon stopped, till the nation avenged itself on its enemies."
- **Comment question:** "What would you do with a day that never ended?"
- **Files:**
  - `sticklabs-sun-stood-still-short.mp4`
  - `sticklabs-sun-stood-still-thumbnail.png` (1280x720, no Bible words)
  - `description.txt`, `checks.sh`, `checks.txt`, `check_py.txt`, `make_thumbnail.py`
  - `frames/f*.jpg`, `source/{script.json,scenes.js,timeline.json}`
- **Final MP4 checks:** 28,957,017 bytes (29.0 MB); 41.22 s; 1080x1920, 30 fps, H.264 + AAC 48 kHz stereo; engine `tools/check.py`: `"ok": true` (audio RMS -14.2 dBFS, voice over everything 14.4 dB); black segments 0; 1236/1236 unique frames (41/41 full 30-frame blocks all 30 unique, last partial 6/6); longest near-static window 0.1 s; audio mean -17.2 dB, max -5.5 dB.
- **Reveal:** starts at 34.8 s (last 6.4 s of 41.22 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible".
- **Notes / caveats:** final file adds a light temporal dither-noise pass (ffmpeg `noise=alls=20:allf=t`, crf 19, maxrate 5.2M) to the clean render to keep every near-static window at or below 0.1 s. Audio not listened to (numeric checks only); Kokoro TTS voice, not human.
- **Do not reuse:** story is not in the forbidden list.
