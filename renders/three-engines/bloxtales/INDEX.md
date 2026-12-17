# BloxTales — "I Was Too Proud to Wash in the River and Almost Died (Roblox Story)"

- **Engine:** roblox-shorts v4.2 Blitz mascot (project in `bloxtales/project/`, source copy in `bloxtales/source/`).
- **Look matched:** Roblox-story title shape, first-person kid narrator, one-word captions with yellow key words, wide/medium/face shots, comic speech bubbles, plain reveal card at the end.
- **Story (new, not used before):** a proud commander with a skin disease is told to wash in a muddy river seven times; he storms off, his servant stops him, and on the seventh wash his skin is new.
- **Verse (plain text, last ~5.8 s):** 2 Kings 5:14 — "So he went down and dipped himself in the Jordan seven times, as the man of God had told him, and his flesh was restored and became clean like that of a young boy."
- **Comment question:** "What is God asking you to do that feels too small?"
- **Files:** `bloxtales-naaman-v42-short.mp4`, `bloxtales-naaman-v42-thumbnail.png` (1280x720, no Bible words), `description.txt`, `checks.txt`, `source/{story.json,scenes/story.js,custom/{reveal-card.js,title-card.js},timing.json}`, `work/` (checks, render log), `project/` (working project).
- **Final MP4 checks:** 25,693,413 bytes (25.7 MB); 37.40 s; 1080x1920, 30 fps, H.264 High + AAC LC 44.1 kHz stereo; 1119/1119 unique frames (37 full blocks of 30, last partial block 9/9); freeze events 0 at `d=0.1`; audio mean -17.7 dB, max -1.3 dB; blackdetect: 1 event, 0.033 s (single fade-in frame at 32.57 s where the verse card fades in from dark).
- **Reveal:** starts at 31.56 s (last 5.84 s); plain text only on a dark card — "2 KINGS 5:14", verse, divider, "YOUR TURN", question; no story name, no "Bible" line, no cross. The v4.2 caption layer still shows the spoken words above the card (plain words, e.g. "OLD", "YOURS", "FEELS").
- **Caveats:** audio not listened to (numeric checks only); free TTS voice (en-US-AnaNeural). In the first second the title card and the first word caption ("ROTTING") overlap slightly at the top. v4.2 Blitz mascot is config/concept only (no rigged mesh), same as the axe Short. Final adds a light dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M).
