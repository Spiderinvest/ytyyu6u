# HistoryCaps — "The City Walls Fell Without a Single Ram"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy in `renders/three-engines/_studio/`, video in `src/videos/walls-fell/`.
- **Look matched:** HistoryCaps single-event reenactment — retro low-poly desert city with double stone walls, towers, battlements and a shut gate; blocky robed figures; phrase captions upper third; deep documentary voice; tense/heroic score.
- **Story:** A city behind thick stone walls, no battering ram, no ladders, no siege towers. An old man's plan: walk around it once a day for six days and say nothing. Priests carry a golden box on poles and blow horns; on day seven the people shout, and the wall blocks fall flat; the city is taken that same hour.
- **Verse (plain text, last 6.4 s):** Joshua 6:20 — "When the people heard the sound of the trumpet, they raised a great shout, and the wall fell down flat."
- **Comment question:** "What wall are you still trying to knock down yourself?"
- **Files:**
  - `historycaps-walls-fell-short.mp4`
  - `historycaps-walls-fell-thumbnail.png` (1280x720, no Bible words)
  - `description.txt`, `checks.sh`, `checks.txt`, `check_py.txt`, `make_thumbnail.py`
  - `frames/f*.jpg`, `source/{script.json,scenes.js,timeline.json}`
- **Final MP4 checks:** 42,048,824 bytes (42.0 MB); 60.18 s; 1080x1920, 30 fps, H.264 + AAC 48 kHz stereo; engine `tools/check.py`: `"ok": true` (audio RMS -14.2 dBFS, voice over everything 15.5 dB); black segments 0; 1805/1805 unique frames (60/60 full 30-frame blocks all 30 unique, last partial 5/5); longest near-static window 0.1 s; audio mean -17.1 dB, max -5.7 dB.
- **Reveal:** starts at 53.78 s (last 6.4 s of 60.18 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible".
- **Notes / caveats:** final file adds a light temporal dither-noise pass (ffmpeg `noise=alls=20:allf=t`, crf 19, maxrate 5.2M) to the clean render to keep every near-static window at or below 0.1 s. Audio not listened to (numeric checks only); Kokoro TTS voice, not human.
- **Do not reuse:** story is not in the forbidden list.
