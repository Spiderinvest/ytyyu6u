# Sticklabs — "What If a Dead Man Walked Out of His Own Tomb?"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy `renders/three-engines/_studio/`, video in `src/videos/four-days/`.
- **Story (new, not used before):** a man dies, is laid in a tomb, and four days pass; a teacher arrives, calls into the tomb, and the dead man walks out in grave cloth.
- **Verse (plain text, last 6.4 s):** John 11:43-44 — "\"Lazarus, come out!\" The dead man came out, his hands and feet wrapped with strips of linen."
- **Comment question:** "What would you say to a friend who has been gone four days?"
- **Files:** `sticklabs-four-days-short.mp4`, `sticklabs-four-days-thumbnail.png` (1280x720), `description.txt`, `checks.txt`, `source/{script.json,scenes.js,timeline.json}`, `work/`.
- **Final MP4 checks:** 23,516,380 bytes (23.5 MB); 33.45 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; engine `tools/check.py`: voice over everything 14.4 dB, audio RMS -14.2 dBFS; black segments 0; 1003/1003 unique frames (33 full blocks of 30, last partial block 13/13); freeze events 0 at `d=0.1`; audio mean -17.2 dB, max -5.4 dB.
- **Reveal:** starts at 27.04 s (last 6.4 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible" line, no cross.
- **Caveats:** audio not listened to (numeric checks only); Kokoro TTS voice, not human. Final adds the dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M).
