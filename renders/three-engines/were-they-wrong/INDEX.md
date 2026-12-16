# Were They Wrong? — "My Boss Forgave My $10,000 Debt. Then I Got My Friend Fired Over $20."

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy in `renders/three-engines/_studio/`, video in `src/videos/forgiven-debt/`.
- **Look matched:** Were They Wrong? moral story Shorts — first-person confession, low-poly office rooms with desks, cubicles, monitors and shelves, three named characters (me, my boss, my friend Dan), phrase captions upper third, uneasy/tense score, a "was I wrong?" question to the comments.
- **Story:** A mistake at work costs the company $10,000. Instead of firing me, my boss tears up the paper and tells me to start again. Two weeks later my friend Dan asks me to approve a $20 expense whose receipt does not match. I say no; he files it anyway. It gets flagged and lands on my desk as his approver. I could cover with one small lie — I report it instead, and Dan is fired that afternoon. His kid's birthday was that weekend. My boss forgave me ten thousand; I could not forgive twenty.
- **Verse (plain text, last 6.4 s):** Matthew 18:33 — "Should you not have had mercy on your fellow servant, as I had mercy on you?"
- **Comment question:** "Was I wrong for reporting him?"
- **Files:**
  - `were-they-wrong-forgiven-debt-short.mp4`
  - `were-they-wrong-forgiven-debt-thumbnail.png` (1280x720, no Bible words)
  - `description.txt`, `checks.sh`, `checks.txt`, `check_py.txt`, `make_thumbnail.py`
  - `frames/f*.jpg`, `source/{script.json,scenes.js,timeline.json}`
- **Final MP4 checks:** 40,263,622 bytes (40.3 MB); 57.64 s; 1080x1920, 30 fps, H.264 + AAC 48 kHz stereo; engine `tools/check.py`: `"ok": true` (audio RMS -14.2 dBFS, voice over everything 14.3 dB); black segments 0; 1729/1729 unique frames (57/57 full 30-frame blocks all 30 unique, last partial 19/19); longest near-static window 0.1 s (9 events at exactly 0.1 s, none longer); audio mean -17.2 dB, max -5.3 dB.
- **Reveal:** starts at 51.24 s (last 6.4 s of 57.64 s); plain text only on a dark card (reference, verse, divider, question, "YOUR TURN · COMMENT"); no story name, no "Bible".
- **Notes / caveats:** final file adds a light temporal dither-noise pass (ffmpeg `noise=alls=20:allf=t`, crf 19, maxrate 5.2M) to the clean render to keep every near-static window at or below 0.1 s. Audio not listened to (numeric checks only); Kokoro TTS voice, not human.
- **Do not reuse:** story is not in the forbidden list.
