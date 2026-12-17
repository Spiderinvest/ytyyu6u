# HistoryCaps — "The Sea Opened a Dry Road at Midnight"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy `renders/three-engines/_studio/`, video in `src/videos/sea-road/`.
- **Story (new, not used before):** a crowd trapped between chariots and the sea at night; a wind blows all night and the water splits into two walls, leaving a dry road across.
- **Verse (plain text, last 6.4 s):** Exodus 14:21 — "Then Moses stretched out his hand over the sea, and all that night the Lord drove the sea back with a strong east wind and turned it into dry land."
- **Comment question:** "What would it take for you to step into the water?"
- **Files:** `historycaps-sea-road-short.mp4`, `historycaps-sea-road-thumbnail.png` (1280x720), `description.txt`, `checks.txt`, `check_py.txt`, `source/{script.json,scenes.js,timeline.json}`, `work/`.
- **Final MP4 checks:** 38,071,252 bytes (38.1 MB); 54.64 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; engine `tools/check.py`: voice over everything 14.7 dB, audio RMS -14.2 dBFS; black segments 0; 1639/1639 unique frames (54 full blocks of 30, last partial block 19/19); freeze events 0 at `d=0.1`; audio mean -17.2 dB, max -5.8 dB.
- **Reveal:** starts at 48.24 s (last 6.4 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible" line, no cross.
- **Caveats:** audio not listened to (numeric checks only); Kokoro TTS voice, not human. Final adds the dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M).
