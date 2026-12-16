# Blitz Labs — "Can You Pick Just ONE?"

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy in `renders/three-engines/_studio/`, video in `src/videos/pick-one/`.
- **Look matched:** Blitz Labs — graphite lab with mint grid (`#3df0c0` / `#b7ff3a`), the flask-bolt wall sign, Bolt the blocky lab bot, blocky game sets and game tiles, mint-and-graphite flask-bolt badge in the bottom-right corner of every frame and on the thumbnail. One free tool ("BlockForge") tested in about five minutes: pick a style, pick a sound pack, build a level, then the FREE / PRO / STUDIO upgrade cards and locked crates appear.
- **Story:** One free tool, five minutes, and every step wants you to pick one option and give up the rest; the money line lands at the end — "The tool was free. It wanted everything else."
- **Verse (plain text, last 6.4 s):** Mark 10:21 — "Go, sell everything you have and give to the poor, and you will have treasure in heaven. Then come, follow me."
- **Comment question:** "What would you keep if you had to pick just one?"
- **Files:**
  - `blitzlabs-pick-one-short.mp4`
  - `blitzlabs-pick-one-thumbnail.png` (1280x720, flask-bolt badge + title, no Bible words)
  - `description.txt`, `checks.sh`, `checks.txt`, `check_py.txt`, `make_thumbnail.py`
  - `frames/f*.jpg`, `source/{script.json,scenes.js,timeline.json}`, `work/` (intermediate check files)
- **Final MP4 checks:** 32,056,648 bytes (32.1 MB); 45.74 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; engine `tools/check.py`: `"ok": true` (audio RMS -14.2 dBFS, voice over everything 15.1 dB); black segments 0; 1372/1372 unique frames (45 full 30-frame blocks all 30 unique, last partial block 22/22); freeze events 0 at `d=0.1`; audio mean -17.2 dB, max -5.6 dB.
- **Reveal:** starts at 39.3 s (last 6.4 s of 45.74 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible" line, no cross. Corner badge is the mint flask-bolt lab logo only.
- **Notes / caveats:** final file adds the light temporal dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M) and overlays the flask-bolt badge PNG on the clean Remotion render. Audio not listened to (numeric checks only); Kokoro TTS voice, not human. The "BlockForge" tool is a fictional stand-in the presenter tests in the Short.
- **Do not reuse:** story is not in the forbidden list.
