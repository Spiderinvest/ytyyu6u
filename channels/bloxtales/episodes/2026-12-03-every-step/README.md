# Every Step 👟

BloxTales episode, day 1 of the 90-day slate (3 December 2026). Rebuilt and published on 3 December 2026.
The rule: in this world every step anyone takes is counted out loud, so nobody can sneak anywhere. The turn: the
counting stops when the room goes silent, so a kid who wanted to move quietly ends up standing still for the rest of
his life.

- **Rendered file:** `out/video.mp4`, 11.7 MB, 32.37 s, 720x1280 (9:16), 30 fps, H.264 High with stereo AAC at 44.1 kHz. Rebuilt on 3 December after the workspace restore dropped `out/`; the delivery copy is `shorts/bloxtales-2026-12-03-every-step.mp4`.
- **Published:** https://youtube.com/shorts/hdNdcQyDvFo - public, not made for kids, nine tags, category Entertainment, read back in Studio after saving.
- **Source plan:** `story.json` is the fitted plan the render used (voice timings, auto-cut fills and `style` included).
- **Cast:** `me` (the narrator, preset `kid`) and `friend` (preset `brother`).
- **Places:** the street, the house (living room), the hall (school cafeteria build), the porch.
- **Voice:** `en-US-AnaNeural` at 1.6, 217 words a minute.
- **Music:** the owner's own bed, `audio/bg.mp3` at -14.

## Upload copy (ASCII only)

**Title**
Every Step

(The emoji in the title is the running shoe, U+1F45F. The repo's ASCII rule applies to the metadata file, not to the
title YouTube shows.)

**Description**
#shorts #roblox #entertainment #viral #relatable

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit, every step

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
Would you take the step, or keep the silence? Best answer gets pinned.

## What is checked, and what is not

- Decode is clean: `ffmpeg -f null -` reports no errors over the whole file.
- Zero black frames (`blackdetect`, 0.1 s at 10 % threshold), so the cut does not blink.
- Captions: the shrink fix in `lib/blocky/direct.js` holds. Eight frames sampled every 4 s show every caption line
  inside the frame width, in the two-word uppercase style, clear of the characters' faces.
- The picture reads: the narrator is the same kid throughout, the friend appears in the hallway, and the four places
  look like four places. No frame shows a character standing inside furniture.
- **Not checked:** the audio was not listened to, the file was not played start to finish, and nothing here says how
  it performs on YouTube. Retention, the first-three-second hook and the thumbnail are unknown until it is uploaded.
