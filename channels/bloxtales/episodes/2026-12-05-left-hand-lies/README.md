# Left Hand Lies 🖐️

BloxTales episode, day 3 of the 90-day slate (5 December 2026). Planned and queued, not yet rendered.
The rule: in this world your left hand answers every question honestly, out loud. The turn: the kid tapes it shut and
the right hand starts lying, naming his friend for something the friend did not do.

- **Source plan:** `story.json` in this folder is the queued plan. `plan-scene` re-fits shots to the voice while it
  runs; when the queue finishes, the fitted copy replaces this one and the notes below get the real timings.
- **Cast:** `kid` (the narrator) and `brother` (the friend who gets named).
- **Places:** the living room, then the street. Two builds only, both already proven on day 1.
- **Voice:** the channel's kid voice, `en-US-AnaNeural` at 1.6, set in `story.json`.
- **Music:** the owner's own bed, `audio/bg.mp3` at -14.

## Upload copy (ASCII only)

**Title**
Left Hand Lies

(The emoji in the title is the raised hand with fingers splayed, U+1F590 FE0F. The repo's ASCII rule applies to the
metadata file, not to the title YouTube shows.)

**Description**
#shorts #roblox #entertainment #viral #relatable

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit, left hand

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
Would you tape your hands, or your face? Best answer gets pinned.

## What is checked, and what is not

- The plan passes a structural check against the engine's own lists: 12 beats, 23 shots, every shot carries a visible
  `does`, every `on` word exists in its line, all gestures and both builds are real (`building:house:living`,
  `city:house`), and no run of five identical or three wide frames.
- **Not checked, because it has not rendered:** `plan-scene`'s own verdict, the caption line breaks, the flicker and
  decode checks, the audio, and the picture.
- The taped fist is told, not built: the engine has no tape prop, so the video says "taped" while the hands do the
  acting. If the picture reads as unmotivated, the fallback is a bandage-coloured glove, not a new prop.
