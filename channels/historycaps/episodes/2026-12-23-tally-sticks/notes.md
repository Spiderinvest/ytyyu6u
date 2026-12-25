# Notes, sources and build — 2026-12-23-tally-sticks

## Where the facts come from

The spoken script, the on-screen text beats and the "do not claim" list were given already fact-checked for this Short. The script is read exactly as written; no line, claim or quote was added, and no real person is named.

Background used when the shot list was planned (the same tally-stick and 1826 sources as the previous HistoryCaps Short, 2026-12-21-parliament-fire):

- Tally sticks in the Exchequer: hazel wood, notches for sums, split in two so that each half carried the same notches; the system ended in 1826 — UK Parliament, "The fire of 1834 and the tally sticks": https://www.parliament.uk/about/living-heritage/building/palace/estatehistory/from-the-parliamentary-collections/fire-of-westminster/tallysticks
- The meaning of the word tally ("to match", from a cutting / a stick) — general etymology, as the script states it.

The full script and its fact-check sit in this conversation; this file does not re-verify them beyond the earlier episode's sources.

## What the video does not claim

- It does not say tally sticks were England's only money. The script says "England's money was wood" and "the English treasury kept payments on sticks"; coins were the main money, and the film never says otherwise on screen.
- It does not mention "stock" or a stock market.
- It does not say the system was unique to England.
- It does not say a tally could not be forged.
- It does not say there was no writing on the stick.
- No notch measurements appear on screen; only `1 notch = 1 sum`, as briefed.
- No date appears on screen before the `1826: the end` tag. The first date in any text is 1826, at the last beat.

## Spoken script (exact)

| Beat | Time | Line |
|---|---|---|
| 1 | 0.00–1.53 | England's money was wood. |
| 2 | 2.00–6.15 | For seven hundred years, the English treasury kept payments on sticks. |
| 3 | 6.85–14.71 | A clerk cut notches into hazel wood. Bigger notch, bigger sum. Then he split the stick down the middle. |
| 4 | 14.91–19.62 | One half went to the person who paid. One half stayed in the treasury. |
| 5 | 20.22–27.19 | To check it, you put the two halves together. If the notches line up and the grain matches, the numbers are true. |
| 6 | 27.69–31.28 | That is the word tally. It means to match. |
| 7 | 31.78–38.30 | It needed no paper. And a stick survives water, rats, and five hundred years in a chest. |
| 8 | 38.45–44.58 | Then, in 1826, the treasury stopped. The old sticks stayed in the building. |

Ending line on screen after the last word (not spoken): `Would you trust a bank that gave you half a stick?`

## On-screen text

One text idea at a time in the bottom safe area (8% sides, 12% bottom). No masthead, no handle, no footer, no HUD, no emoji, no arrows.

1. `ENGLAND.` / `MONEY.` / `WOOD.` — three short lines, white on dark, 0.00–1.94 s (the first beat's caption is this card).
2. `1 notch = 1 sum` — small, bottom left, from 8.0 s to the end of beat 3 (14.71 s); it is a margin note and sits alongside the spoken captions.
3. `HALF 1: the payer`, then `HALF 2: the treasury` — two cards, one second apart, at 14.91 s and 15.93 s, each about one second.
4. `match the notches` — at the join shot, 21.60–23.75 s, while the two halves slide together.
5. `tally (v.): to match` — small, 27.73–30.0 s.
6. `1826: the end` — 38.50–40.65 s. The first and only date on screen.
7. Spoken captions in the gaps: five words a group, single line (two lines maximum), bottom centre, spoken word in gold, as in Short 03.

The text never covers a hand or the stick: the captions sit in the bottom slot, and the hand in the payer and carving shots stays in the upper part of the frame.

## One hero prop, real 3D

Everything in the film is real three.js geometry on the `tally3d` skin (`engines/flat/skins3d/tally3d.js`), drawn in headless Chrome and encoded with ffmpeg. No external images, photos, paintings, AI images or flat cutouts.

- **The stick** — a 6-unit hazel stick cut from a hand-drawn profile: a wavy branch underside, rounded ends and seven knife-cut V notches of different widths and depths, the third one clearly the big notch. It is an extruded, bevelled solid split into three material groups: hazel outer face, cut edge, and the pale split face. Two halves (`F` and `B`) share the same shape and the same grain texture mapping, so the split faces show the same grain lines and knot.
- **The split** — the front half tips forward and lands split-face-up in front of the back half.
- **The check** — both halves are laid split-face-up, side by side, with their notched edges facing each other; `matchApart` holds them apart, `matchJoin` slides them together, holds, then closes them back into one stick.
- **The knife and hand** — a steel blade with a wooden handle in a low-poly grip hand and wool sleeve; it cuts two notches in `carve` and the big notch in `bigNotch`, with a wood-shaving curl and six chips per cut.
- **The payer's hand** — a low-poly open hand in a brown sleeve lifts the front half and carries it off to the right.
- **The chest** — an iron-bound oak chest with brass lock plate, built from real panels (not a box texture), closed in the treasury beat and opening on a hinge to show the sticks inside, with water drops falling past the candlelight.
- **The study** — dark walnut desk, panelled wall, shelf of ledgers, a brass candlestick with a lit candle (flickering flame mesh, glow sprite and point light), floating dust motes, warm rim from a second fill light.
- **Textures** — all drawn on canvases in code: hazel outer grain, fresh split-face grain, edge grain, walnut, wall panels, chest oak; soft contact shadows under the stick.

## Voice and sound

- **Voice:** `en-US-ChristopherNeural`, the channel's voice, speed 1.0 (free Edge TTS through `engines/flat/voice.mjs`), calm and dry. Measured 106 words in 45.18 s of voice, 145 words a minute including pauses, about 2.6 words a second while speaking.
- **Mix (`mix.mjs`, all made in code, no samples):**
  - a quiet bed: 55 Hz drone with a fifth and a slow pulse, soft filtered hiss, fades in and out, about 9 dB under the voice;
  - the knife cutting wood at 7.53 s, 8.44 s and 10.45 s (matched to the three cuts on screen);
  - one wood crack at 12.79 s (the split);
  - one low note (55 Hz with a fifth) at 39.22 s, on the word "1826".
- **Levels:** mix is -16.2 LUFS integrated, true peak -1.2 dBFS (max sample -1.8 dB), AAC 48 kHz stereo 192 kb/s, 46.88 s. Voice section mean about -19 dB; bed-only gaps about -28 dB. The delivered master was measured at the same -16.2 LUFS, mean -19.6 dB, peak -1.2 dBFS.

## Render and technical notes

- Engine: `engines/flat` (player3d + `look.js`), new skin `tally3d`; `noText` flag added for clean hero stills.
- 4K master: 2160x3840, 30 fps, 1406 frames, 46.87 s, 64,741,302 bytes (64.7 MB), about 10.9 Mb/s. Picture rendered silent in seven parts (`--res 2160 --gl 0.4 --crf 18`, about 6.7 s each, two lanes in parallel), concatenated, then encoded once at CRF 22 with the mix.
- The 3D layer is drawn at 864x1536 and scaled 2.5x into the 4K composite (`--gl 0.4`); lettering is native 4K. This machine has no GPU.
- 1080x1920 upload copy: two-pass H.264 at 6000 kb/s, 36,340,453 bytes (36.3 MB), under 40 MB; audio copied from the master.
- Thumbnail (`thumbnail.png`, 1280x720) and cover (`cover.png`, 1080x1920) are laid out in code (PIL) over a clean 4K still of the two halves meeting, with Anton and Oswald from `engines/flat/fonts`. No AI images.

## Not checked

- No audio was listened to by ear; levels, loudness and segment volumes were measured with ffmpeg only.
- The finished cut was not watched in motion or on a phone. Stills across every beat, frames from the final 4K file, the thumbnail and the cover were reviewed as images.
- Safe-margin and hand clearance were checked on stills, not on every frame.
- The 3D layer at 864x1536 scaled to 4K is softer than the lettering; it was reviewed through 540-wide stills and a full-size frame check, not full 4K playback.
