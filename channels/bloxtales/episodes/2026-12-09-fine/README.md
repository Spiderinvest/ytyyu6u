# I'm Fine 🙂

BloxTales episode built 2 December 2026 on the channel's own 3D engine (`roblox-shorts`, 720x1280, 30 fps, 24.9 s).
The rule: in this world, saying "I'm fine" works - the bad thing goes, and so does the reason you were sad. One kid
finds out what that costs when his friend says it.

The packaging and the caption look follow [../../STYLE.md](../../STYLE.md), the write-up of what the niche's winning
accounts do: two words and one emoji for a title, burned-in captions two words at a time, the line's key word in caps
and red. Two things the style asks for and this cut does not have: it is 25 s where the winners run 35-57 s, and it
keeps the engine's mid/wide frames rather than their chest-up close-ups.

- **Source plan:** `story.json` in this folder is what rendered (plan-scene re-fitted a few shots to the voice; the
  fitted version is the copy here).
- **Voice:** the channel's kid voice, `en-US-AnaNeural` at 1.6 - 263 wpm over 24.9 s.
- **Music:** the owner's own bed, `audio/bg.mp3` at -14.

## Upload copy (ASCII only)

**Title**
I'm Fine

(The emoji in the title is 🙂. The repo's ASCII rule applies to the file, not to the title YouTube shows.)

**Description**
#shorts #roblox #entertainment #viral #relatable

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
Would you keep the pain, or the reason? Best answer gets pinned.

## What was checked, and what was not

- `plan-scene` accepted the plan; the render finished with `flicker check: no blinking frames` and a clean
  `ffmpeg` decode (h264 720x1280 30 fps + AAC 44.1 stereo, 0 errors).
- The captions are burned in and were checked on extracted frames: `FINE actually` (key word red), `the gate`,
  `again`, `pain or`.
- The closing line used to frame the camera inside a character (a grey torso filled the picture for ~0.4 s). Two
  fixed-camera blocking errors: both characters now stand apart on the porch, and the closing line was re-rendered
  and re-checked.
- **Not checked:** nobody has listened to the audio on a phone, and the video has not been watched end to end - the
  review was extracted frames at 1.4, 7.6, 13.2, 21.0, 21.9, 22.7 and 23.5 s.
- The engine still prints `JUMP: person me moved ... in one frame` around 21-23 s (the closing shots reset blocking);
  it is a motion note, not a frame fault, and it was left as is.
