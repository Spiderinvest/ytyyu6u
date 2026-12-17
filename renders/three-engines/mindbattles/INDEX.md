# Mind Battles (Ep 03) — "300 vs 135,000: They Won With Jars and Trumpets"

- **Engine:** MindBattlesTV Animation Engine (rebuilt 3D arena), project `engine/src/project.js`, overlay `engine/src/overlay.js` (saved in `source/`).
- **Look:** arena crowd, versus bar `GIDEON 300 VS 135K MIDIAN`, episode HUD `MIND BATTLES · ARENA STORY · EPISODE 03`, big colour-highlighted captions, score-only soundtrack.
- **Story (new, not used before):** 32,000 men gather, 22,000 go home scared, only 300 lap water from their hands; that night an enemy soldier tells a dream of bread and a falling tent; the 300 blow trumpets, smash jars and raise torches, and the camp turns on itself.
- **Verse (plain text, last 6.4 s):** Judges 7:22 — "When the three hundred trumpets sounded, the Lord caused the men throughout the camp to turn on each other with their swords."
- **Comment question:** "Would you have stayed with the 300?"
- **Files:** `mindbattles-ep03-short.mp4`, `mindbattles-ep03-thumbnail.png` (1280x720), `description.txt`, `checks.txt`, `source/{project.js,overlay.js}`, `work/mb3/`, `parts/` (segments `seg-00..03.mp4`, `audio.wav`).
- **Final MP4 checks:** 27,642,122 bytes (27.6 MB); 46.40 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; black segments 0; 1392/1392 unique frames (46 full blocks of 30, last partial block 12/12); audio mean -17.0 dB, max -2.7 dB.
- **Reveal:** starts at 40.0 s (last 6.4 s); plain text only on a dark starfield card (reference, verse, divider, question, "YOUR TURN · COMMENT BELOW"); no story name, no "Bible" line, no cross. No narration: score + SFX only (same as ep02).
- **Caveats:** freezedetect reports 3 brief near-static moments at 43.17–43.5 s inside the verse card (subtle star drift only); every frame still has a unique hash. Audio not listened to (numeric checks only). Segments rendered at 1080x1920 with software WebGL; concat + AAC mux only (no re-encode, no extra noise pass).
