# Borrowed Face 🎭

BloxTales episode, day 2 of the 90-day slate (4 December 2026). Rendering, not yet checked.
The rule: in this world you can wear any face you have seen for one hour. The turn: the borrowed face keeps the memory
of the person who made it, so a kid wears his teacher's face for a test and gets her answers with her worst day
attached.

- **Source plan:** `story.json` in this folder is the queued plan. `plan-scene` re-fits shots to the voice while it
  runs; when the queue finishes, the fitted copy replaces this one and the notes below get the real timings.
- **Cast:** `kid` (the narrator) and `sister` (the first face he borrows, and the last).
- **Places:** the street (a house outside, lines 1, 2, 3, 9) and the living room (lines 4-8, 10-12). Two builds only,
  both already proven on day 1.
- **Voice:** the channel's kid voice, `en-US-AnaNeural` at 1.6, set in `story.json`.
- **Music:** the owner's own bed, `audio/bg.mp3` at -14.

## Upload copy (ASCII only)

**Title**
Borrowed Face

(The emoji in the title is the two theater masks, U+1F3AD. The repo's ASCII rule applies to the metadata file, not to
the title YouTube shows.)

**Description**
#shorts #roblox #entertainment #viral #relatable

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit, borrowed face

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
Whose face would you borrow for an hour? Best answer gets pinned.

## What is checked, and what is not

- The plan passes `plan-scene`'s own verdict and `plan-check` in full: 12 beats, 27 shots (the voice fit adds
  cuts), 8 of 12 lines in the living room so neither place holds more than 70 % of the story, every shot carries a
  visible `does`, every `on` word exists in its line, both builds are real (`city:house`, `building:house:living`),
  and no run of five identical or three wide frames.
- **Not checked, because it has not rendered:** `plan-scene`'s own verdict, the caption line breaks, the flicker and
  decode checks, the audio, and the picture.
- The story names a face arriving and nobody physically changing; the engine only has preset faces, so the "borrowed"
  look has to carry in the face choice, not a morph. Watch that the first two shots read as a swap.
