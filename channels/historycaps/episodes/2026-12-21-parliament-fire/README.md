# HistoryCaps — Did old money burn down Parliament? (21 December 2026)

The 1834 fire at the old Palace of Westminster, made as real 3D models on a new episode skin (`parliament3d`) in `engines/flat` for the 4K vertical brief.

- **Final upload file:** `parliament-fire-upload.mp4` — 42.0 MB (under 50 MB), 46.38 s, 2160x3840, 30 fps, H.264 High 5.1 + AAC 48 kHz stereo.
- **Copy for the channel:** `shorts/historycaps-parliament-fire.mp4` — same file, next to the earlier HistoryCaps Shorts.
- **4K master:** `parliament-fire-4k-master.mp4` — 63.3 MB, higher bitrate (about 10.9 Mb/s), same length and audio.
- **Voice:** `en-US-ChristopherNeural` (free Edge TTS, the channel's voice), speed 1.0, slow even pace (about 134 words per minute). No music until the last line; then a quiet synthesised bed fades in at 38.2 s.
- **Title:** Did old money burn down Parliament?
- **Run:** `SHORT 03` (the brief's numbering; no longer drawn on screen because the new look rules remove the permanent footer).
- **Look:** one text idea at a time in the bottom safe area, no masthead, no footer, no HUD; beat tag first, then spoken captions, then a standalone comment card. Real 3D workman, furnace men, clerk, firemen and sweeper with faces, clothing details and moves.
- **Thumbnail:** `thumbnail.png`, 1280x720 PNG.
- **Titles:** `titles.md` (five plain question-style options).
- **Description:** `description.md` (short honest description and the one comment question line, no links).
- **Comment line:** "Should old records be burned, stored, or given away?" is both the end card on screen (from 44.7 s) and the last line of `description.md`.
- **Contact sheet:** `contact-sheet.jpg` (eight frames from the 4K master, 4x2).
- **Sources, images and technical notes:** `notes.md`.

## Where the facts come from

- 16 October 1834, fire under the House of Lords in the basement, both Houses destroyed, Westminster Hall saved, wind change and firefighting — UK Parliament, "The Great Fire of 1834".
- "Some two cartloads" of tally sticks, obsolete since the tally system ended in 1826, burned in the furnaces/stoves under the House of Lords; the floor of the Lords caught fire — UK Parliament, "The fire of 1834 and the tally sticks".
- Commons records lost except the Commons Journals (and the other collections that survived) — UK Parliament, "Surviving the fire of 1834".
- Westminster Hall's survival and the other survivors (Jewel Tower, St Stephen's crypt and cloisters) — UK Parliament, Westminster Hall history and the 1834 fire booklet.

Full URLs are in `notes.md`.

## Render

```bash
cd channels/historycaps/episodes/2026-12-21-parliament-fire
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.0
node ../../../../engines/flat/render.mjs video --channel channels/historycaps/episodes/2026-12-21-parliament-fire \
  --res 2160 --gl 0.4 --silent --from 0 --until 6.64 --crf 20 --out part0.mp4
# ...seven parts, concatenated with ffmpeg, then muxed with the voice + bed mix.
```

## Not checked

No audio was listened to by ear, and the cut was not watched in motion or on a phone. Stills, frames from the final 4K file, audio levels and stream data were checked.
