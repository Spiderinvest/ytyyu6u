# In This World, Every Ball You Throw Comes Back To You

BloxTales episode built 1 December 2026 on the channel's own 3D engine (`roblox-shorts`, 720p, 30 fps, ~22 s).
The rule: every ball you throw comes back to you, the same second. Three escalations (the shop wall, a cliff, Dex),
a loophole (give them all away), a 3 AM reversal, and a comment question.

- **Source plan:** `story.json` in this folder is the plan the video was rendered from.
- **Voice:** the channel's kid voice (`en-US-AnaNeural`, speed 2.0), same as the previous three episodes.
- **Music:** the owner's own bed, `roblox-shorts/audio/bg.mp3` at -14.

## Upload copy (ASCII only)

**Title**
In This World, Every Ball You Throw Comes Back To You

**Description**
In this world every ball you throw comes back to you. Not later - the same second, on the same arc. I threw one at
the shop wall and it knocked me over. I threw one off the cliff behind my house and it came back from behind me.
So I gave every ball I owned to my little sister. She has nine. I still have one.

#roblox #story #shorts

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
Comment one thing you would never want back. Best answer gets pinned.

## What was checked, and what was not

- The plan passed `plan-scene` with no refusals; `render.mjs stills` returned no `CLIP` problems and only the
  "ball not in the picture" note on the split second the ball is at the far end of its flight.
- The ball is built from shapes (`make.ball`), not the built-in ball prop: giving the prop a `from`/`to` flight
  crashes this engine build (`director.js` placeThing dereferences a null group for prop things).
- Nobody has listened to the audio or watched this on a phone.
