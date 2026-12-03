# Sold Out 🚫

BloxTales short, built 3 December 2026 on the channel's own 3D engine (`roblox-shorts`, 720p, 30 fps, ~36 s).
The rule: anything you say you want disappears on the spot. Escalations in the shop (cake, pizza, trophy), the
loophole (say the opposite), and the reversal: Mum works out she can use it to get the chores done.

**The channel's characters, not stock presets.** Both leads are hand-built `look`s in `story.json`:

- **Blox**, the mascot from the channel art (`channels/bloxtales/brand/mascot.json`): the motorcycle helmet
  (`motohelmet`, charcoal shell, gold visor), the dark jacket with the red inner.
- **Rip**, the second character: red jacket, gold cap, visible face.

- **Source plan:** `story.json` is the plan the video was rendered from (`plan-scene.mjs` refits the cut words to the
  voice and writes the fitted plan back here, as the queue does for every episode).
- **Voice:** the channel's kid voice (`en-US-AnaNeural`, speed 1.6), same as every BloxTales cut.
- **Captions:** on, 2 words at a time, key word in `#E8452C`, per `STYLE.md`.
- **Props:** built-in engine props only (`cake`, `pizza`, `trophy`, `book`, `trash bag`, `ball`), so every disappear
  is a real object leaving the picture rather than a described one.

## Upload copy (ASCII only)

**Title**
Sold Out 🚫

**Description**
In this world anything you say you want disappears - so my mum started wanting my chores.

#shorts #roblox #entertainment #viral #relatable

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
What would you make disappear forever?

## What was checked, and what was not

- `plan-scene` accepted the plan with no refusals; its only notes were the automatic shot-fitting to the voice.
- `render.mjs stills` first flagged a trash-bag insert with nobody in it and the ball covering Blox's face in a
  close-up; both shots were changed and the plan re-rendered without those notes.
- Both videos were rendered by `queue.sh` at 720p; the render's own notes are in `../queue.log`.
- **Not checked:** nobody has watched the finished video or listened to the audio.
