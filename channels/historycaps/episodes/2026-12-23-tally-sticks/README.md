# HistoryCaps — Why did England keep its money on sticks? (23 December 2026)

The tally stick, made as one hand-built 3D prop in a warm dark study, on a new skin (`tally3d`) in `engines/flat`, in the same pipeline and style as Short 03 ("Did old money burn down Parliament?", 21 December 2026).

- **Final upload copy:** `tally-stick-short.mp4` — 36.3 MB (under 40 MB), 46.87 s, 1080x1920, 30 fps, H.264 High 4.2 + AAC 48 kHz stereo.
- **Copy for the channel:** `shorts/historycaps-tally-sticks.mp4` — the same file, next to the earlier HistoryCaps Shorts.
- **4K master:** `tally-stick-4k-master.mp4` — 64,741,302 bytes (64.7 MB), 2160x3840, 30 fps, 1406 frames, H.264 High 5.1, about 10.9 Mb/s, AAC 48 kHz stereo 192 kb/s, same length and audio.
- **Cover:** `cover.png` — 1080x1920 PNG, the two halves meeting in candlelight, `MONEY ON STICKS`, `The tally stick · 700 years`, `HISTORYCAPS` and the `TALLY STICK / 700 YEARS` stamp.
- **Thumbnail:** `thumbnail.png` — 1280x720 PNG, the same clean 4K still with `ENGLAND KEPT ITS MONEY ON STICKS`.
- **Voice:** `en-US-ChristopherNeural` (free Edge TTS, the channel's voice), speed 1.0, calm and dry, about 2.6 words a second while speaking (145 words a minute with pauses).
- **Sound:** a quiet low bed made in code; three knife cuts into wood; one wood crack at the split; one low note at the word "1826". No samples, no downloads.
- **Title:** Why did England keep its money on sticks?
- **Run:** `SHORT 04` (the brief's numbering; not drawn on screen — no footer or HUD in this look).
- **Look:** one text idea at a time in the bottom safe area; spoken captions five words a group, bottom centre, two lines maximum, spoken word in gold; the briefed beats `ENGLAND. / MONEY. / WOOD.`, `1 notch = 1 sum`, `HALF 1: the payer`, `HALF 2: the treasury`, `match the notches`, `tally (v.): to match`, `1826: the end`; the comment card at the end. Real 3D only: hazel stick with seven V notches, clean split, knife and hand, payer's hand, iron-bound chest, candle, desk, wall and shelf — all three.js geometry with canvas-drawn wood textures. No flat cutouts, no external images.
- **Ending line:** "Would you trust a bank that gave you half a stick?" — on screen as the final card (from 45.0 s) and the last line of `description.md`.
- **Titles:** `titles.md` (five plain options).
- **Description:** `description.md` (one paragraph and the comment line).
- **Contact sheet:** `contact-sheet.jpg` (eight frames from the final 4K master, 4x2).
- **Sources, facts, images and technical notes:** `notes.md`.

## Where the facts come from

The spoken script, the on-screen text beats and the "do not claim" list were given fact-checked for this Short, and the script is read exactly as written. The tally-stick and 1826 background matches the previous episode's UK Parliament source ("The fire of 1834 and the tally sticks", URL in `notes.md`). No claim outside the checked script was added.

## Render

```bash
cd channels/historycaps/episodes/2026-12-23-tally-sticks
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.0
node mix.mjs                                   # bed + knife cuts + wood crack + low note -> voice/mix.m4a
# seven silent parts at 4K (about 6.7 s each), concatenated, then:
#   master: one CRF 22 encode with the mix; upload copy: two-pass 1080x1920 at 6000 kb/s
```

## Not checked

No audio was listened to by ear; levels, loudness and segment volumes were measured with ffmpeg only. The cut was not watched in motion or on a phone; stills across every beat and frames from the final 4K file were checked. Safe margins and hand clearance were checked on stills, not on every frame.
