# Blitz Labs — "Can You Get a Whole Game in ONE Click?"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy `renders/three-engines/_studio/`, video in `src/videos/one-click/`.
- **Look matched:** Blitz Labs graphite lab with mint grid, flask-bolt wall sign, Bolt the lab bot, blocky game screens; the mint-and-graphite flask-bolt badge is overlaid bottom-right on every frame and on the thumbnail.
- **Story (new, not used before):** a free one-click tool called "OneClick" builds a whole playable game in five minutes; then the free plan wants credit, a bow, and the game reveals whose it really is.
- **Verse (plain text, last 6.4 s):** Matthew 4:9 — "\"All this I will give you,\" he said, \"if you bow down and worship me.\""
- **Comment question:** "What is one thing you would never trade?"
- **Files:** `blitzlabs-one-click-short.mp4`, `blitzlabs-one-click-thumbnail.png` (1280x720), `description.txt`, `checks.txt`, `source/{script.json,scenes.js,timeline.json}`, `work/` (badge.png + check files).
- **Final MP4 checks:** 29,239,603 bytes (29.2 MB); 41.69 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; engine `tools/check.py`: voice over everything 15.0 dB, audio RMS -14.2 dBFS; black segments 0; 1249/1249 unique frames (41 full blocks of 30, last partial block 19/19); freeze events 0 at `d=0.1`; audio mean -17.2 dB, max -5.5 dB.
- **Reveal:** starts at 35.29 s (last 6.4 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible" line, no cross. Corner badge is the mint flask-bolt lab logo only.
- **Caveats:** audio not listened to (numeric checks only); Kokoro TTS voice, not human. "OneClick" is a fictional stand-in tool. Final adds the dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M) and overlays the flask-bolt badge PNG on the clean Remotion render.
