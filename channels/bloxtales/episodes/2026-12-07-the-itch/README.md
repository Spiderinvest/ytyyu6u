# The Itch 🐜

BloxTales short, built 3 December 2026 on the channel's own 3D engine (`roblox-shorts`, 720p, 30 fps, ~39 s).
The rule: nobody can scratch an itch until somebody else says the word, and the word only works once per person.
Three escalations (the street, the classroom, the whole class scratching), a loophole (trade the word), a return of
the itch, and a comment question.

**The channel's characters, not stock presets.** Both leads are hand-built `look`s in `story.json`:

- **Blox**, the mascot from the channel art (`channels/bloxtales/brand/mascot.json`): the motorcycle helmet
  (`motohelmet`, charcoal shell, gold visor), the dark jacket with the red inner. The helmet hides his face, so he
  carries the joke with his body, and the friend carries the reactions.
- **Rip**, the second character: red jacket, gold cap, visible face. He is the one the helmet kid begs and then trades with.

- **Source plan:** `story.json` is the plan the video was rendered from (`plan-scene.mjs` refits the cut words to the
  voice and writes the fitted plan back here, as the queue does for every episode).
- **Voice:** the channel's kid voice (`en-US-AnaNeural`, speed 1.6), same as every BloxTales cut.
- **Captions:** on, 2 words at a time, key word in `#E8452C`, per `STYLE.md`.

## Upload copy (ASCII only)

**Title**
The Itch 🐜

**Description**
In this world nobody can scratch an itch until somebody else says the word - and the word only works once on each
person.

#shorts #roblox #entertainment #viral #relatable

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
Who would you trust with your one scratch? Wrong answers only.

## What was checked, and what was not

- `plan-scene` accepted the plan with no refusals; its only notes were the automatic shot-fitting to the voice.
- `render.mjs stills` showed no `ISSUE` lines on this episode.
- Both videos were rendered by `queue.sh` at 720p; the render's own notes are in `../queue.log`.
- **Not checked:** nobody has watched the finished video or listened to the audio. The helmet is brand-accurate and
  therefore faceless; the expressions come from Rip and from Blox's body language.
