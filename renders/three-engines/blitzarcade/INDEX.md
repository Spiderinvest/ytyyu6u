# Blitz Arcade — "I Saved 100 Loads of Scrap. I Never Got to Spend It." (SCRAP KING)

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy `renders/three-engines/_studio/`, video in `src/videos/never-spent/`.
- **Look matched:** Blitz Arcade arcade room with SCRAP KING cabinet; SCRAP KING / ARCADE VAULT ad footer on the end card (adds no other end-card text).
- **Story (new, not used before):** a scrapyard tycoon grinds 100 loads of scrap, hoards every coin for a "later" that never comes; the vault stays locked when the game ends.
- **Verse (plain text, last 6.4 s):** Luke 12:20 — "\"You fool! This very night your life will be demanded from you. Then who will get what you have prepared for yourself?\""
- **Comment question:** "What are you saving for a \"later\" you might never get?"
- **Files:** `blitzarcade-never-spent-short.mp4`, `blitzarcade-never-spent-thumbnail.png` (1280x720), `description.txt`, `checks.txt`, `source/{script.json,scenes.js,timeline.json}`, `work/`.
- **Final MP4 checks:** 31,397,371 bytes (31.4 MB); 44.74 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; engine `tools/check.py`: voice over everything 14.8 dB, audio RMS -14.2 dBFS; black segments 0; 1342/1342 unique frames (44 full blocks of 30, last partial block 22/22); freeze events 0 at `d=0.1`; audio mean -17.2 dB, max -5.5 dB.
- **Reveal:** starts at 38.34 s (last 6.4 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT", SCRAP KING ad footer); no story name, no "Bible" line, no cross.
- **Caveats:** audio not listened to (numeric checks only); Kokoro TTS voice, not human. Final adds the dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M). Scrap King: https://arcade-vault-rzi4mf.freebuff.site/
