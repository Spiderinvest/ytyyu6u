# Mind Battles — "1 vs 185,000: He Went to Sleep and Won" (Episode 02)

- **Engine:** MindBattlesTV Animation Engine, rebuilt real-3D version (`engines/mindbattles/MindBattlesTV_Animation_Engine/`), episode project in `mindbattles/engine/`.
- **Look matched:** 3D arena with crowd, versus HUD at top (1 vs 185K), one big broadcast caption per beat, beat counter, progress bar, dark reveal card with story name, verse, plain gospel line and comment question.
- **Story:** Hezekiah and the Assyrian army (2 Kings 19:35). 185,000 soldiers, letter spread before God, one angel, the city saved while it slept.
- **Verse (plain text, last 6.0 s):** 2 Kings 19:35 — "That night the angel of the Lord went out and put to death a hundred and eighty-five thousand in the Assyrian camp."
- **Files:**
  - `mindbattles-ep02-short.mp4`
  - `mindbattles-ep02-thumbnail.png` (1280x720, no Bible words)
  - `description.txt`
  - `frames/f*.jpg`, `engine/` (edited `src/project.js`, `src/overlay.js`, `src/arena.js`), `render_segments.mjs`, `run_render.sh`, `finish.sh`, `checks.sh`, `make_thumbnail.py`
- **Final MP4 checks:** 31,049,394 bytes (31.0 MB); 52.00 s; 1080x1920, 30 fps, H.264 + AAC 48 kHz stereo; black segments 0; near-static events: 1, duration 0.1 s (at 49.3 s inside the reveal card); 1560/1560 unique frames; 52/52 three-second blocks all 30 unique frames; audio mean -15.6 dB, max -3.0 dB.
- **Reveal:** starts at 46.0 s (last 6.0 s of 52.0 s); verse wrapped as plain text.
- **Notes / caveats:** audio not listened to (numeric checks only); score is generated in code (no narration voice, same as ep01); crowd mesh shows 450 instanced figures while HUD text states 185,000.
- **Do not reuse:** new story; does not reuse Elijah / Mount Carmel.
- **End-card update (2026-12-16, ACEwb rule):** the reveal from 46.0 s (last 6.0 s) was re-rendered as plain text only — "2 KINGS 19:35", the verse, divider, "YOUR TURN · COMMENT BELOW", question "Who fought that battle?" — episode chip, story name and gospel line removed; re-encoded and re-checked (31.0 MB, 52.00 s, 0 black, 1560/1560 unique, 52/52 blocks of 30, max near-static <0.1 s).
