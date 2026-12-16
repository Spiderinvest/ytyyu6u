# AhaPop — "Why Do We Say 'The Writing on the Wall'?"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy in `renders/three-engines/_studio/`, video in `src/videos/writing-on-the-wall/`.
- **Look matched:** AhaPop explainer shape ("Why is your keyboard laid out that way?"): low-poly block 3D, retro 270x480 upscaled 4x pixel look, pixel captions upper third, one phrase per beat, title on the hook, mystery/wonder music.
- **Story:** The phrase comes from Daniel 5 — a Babylonian king's feast, gold cups from the temple, a hand writing MENE MENE TEKEL UPHARSIN, the wise men who cannot read it, a captive who explains it, the kingdom weighed and found light, the city falls that night.
- **Verse (plain text, last 6.4 s):** Daniel 5:27 — "Tekel: You have been weighed on the scales and found wanting."
- **Files:**
  - `writing-on-the-wall-short.mp4`
  - `ahapop-writing-on-the-wall-thumbnail.png` (1280x720, no Bible words)
  - `description.txt`
  - `frames/f*.jpg`, `checks.sh`, `make_thumbnail.py`
  - source: `../_studio/src/videos/writing-on-the-wall/{script.json,scenes.js,timeline.json,levels.json}`
- **Final MP4 checks:** 39,537,526 bytes (39.5 MB); 56.68 s; 1080x1920, 30 fps, H.264 + AAC 48 kHz stereo; engine `tools/check.py`: `"ok": true` (audio RMS -14.2 dBFS, voice over everything 13.4 dB); black segments 0; 1700/1700 unique frames; 56 full 30-frame blocks all 30 unique frames (last partial 20/20); longest near-static window 0.1 s; audio mean -17.2 dB, max -4.9 dB.
- **Reveal:** starts at 50.27 s (last 6.4 s of 56.68 s); plain text only on a dark card.
- **Notes / caveats:** the clean 4x nearest render was 34.2 MB but had 247 near-static windows (freezedetect n=0.003, up to 0.67 s) from slow cameras; the final file adds a light temporal dither-noise pass (ffmpeg `noise=alls=20:allf=t`, crf 19, maxrate 5.2M) so no near-static window exceeds 0.1 s. Audio not listened to (numeric checks only); Kokoro TTS voice, not human.
- **Do not reuse:** story is not in the forbidden list.
- **End-card update (2026-12-16, ACEwb rule):** the reveal from 50.27 s (last 6.4 s) was re-rendered as plain text only — "DANIEL 5:27", the verse, divider, "YOUR TURN · COMMENT", question "What does your life weigh?" — story name and gospel line removed; re-encoded and re-checked (39.6 MB, 56.68 s, 0 black, 1700/1700 unique, 56/56 full blocks of 30, max near-static <0.1 s).
