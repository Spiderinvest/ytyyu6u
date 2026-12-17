# Blitzstudios — "Can You Survive the Furnace? You Can't." (Furnace EP 04)

- **Engine:** MindBattlesTV Animation Engine (rebuilt 3D arena), Blitzstudios build `engine_bs/src/project.js` + `engine_bs/src/overlay.js` (saved in `source/`).
- **Look:** BLITZSTUDIOS arena HUD (`FURNACE · EPISODE 04`), versus bar `YOU 3 VS 7X FURNACE`, arena crowd, fire FX in the furnace beats, big colour-highlighted captions, score-only soundtrack.
- **Story (new, not used before):** the king builds a golden statue and orders everyone to bow; three men refuse, are thrown into a furnace heated seven times hotter, and the king sees four men walking in the fire unharmed.
- **Verse (plain text, last 6.4 s):** Daniel 3:25 — "He said, \"Look! I see four men walking around in the fire, unbound and unharmed, and the fourth looks like a son of the gods.\""
- **Comment question:** "Would you bow or walk into the fire?"
- **Files:** `blitzstudios-furnace-short.mp4`, `blitzstudios-furnace-thumbnail.png` (1280x720), `description.txt`, `checks.txt`, `source/{project.js,overlay.js}`, `work/bs4/` (segment list + render log); segments `mindbattles/parts/bs4-00..03.mp4` + `bs_audio.wav`.
- **Final MP4 checks:** 29,045,870 bytes (29.0 MB); 48.20 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; black segments 0; 1446/1446 unique frames (48 full blocks of 30, last partial block 6/6); freeze events 0 at `d=0.1`; audio mean -16.7 dB, max -2.7 dB.
- **Reveal:** starts at 41.8 s (last 6.4 s); plain text only on a dark starfield card (reference, verse, divider, question, "YOUR TURN · COMMENT BELOW"); no story name, no "Bible" line, no cross. No narration: score + SFX only (same as EP 03).
- **Caveats:** audio not listened to (numeric checks only). Segments rendered at 1080x1920 with software WebGL; concat + AAC mux only (no re-encode, no extra noise pass).
