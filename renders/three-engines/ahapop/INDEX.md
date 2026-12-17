# AhaPop — "Why Do We Say 'A Wolf in Sheep's Clothing'?"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy `renders/three-engines/_studio/`, video in `src/videos/wolf-sheep/`.
- **Story (new, not used before):** a farm with a flock of sheep and a wolf that learns to walk among them in a sheep's coat; the saying is explained and then traced to one old warning.
- **Verse (plain text, last 6.4 s):** Matthew 7:15 — "Watch out for false prophets. They come to you in sheep's clothing, but inwardly they are ferocious wolves."
- **Comment question:** "Who have you trusted just because they looked safe?"
- **Files:** `ahapop-wolf-sheep-short.mp4`, `ahapop-wolf-sheep-thumbnail.png` (1280x720), `description.txt`, `checks.txt`, `source/{script.json,scenes.js,timeline.json}`, `work/`.
- **Final MP4 checks:** 37,118,927 bytes (37.1 MB); 53.12 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; engine `tools/check.py`: voice over everything 14.3 dB, audio RMS -14.2 dBFS; black segments 0; 1593/1593 unique frames (53 full 30-frame blocks of 30, last partial block 3/3); freeze events 0 at `d=0.1`; audio mean -17.2 dB, max -5.0 dB.
- **Reveal:** starts at 46.72 s (last 6.4 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible" line, no cross.
- **Caveats:** audio not listened to (numeric checks only); Kokoro TTS voice, not human. Final adds the dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M).
