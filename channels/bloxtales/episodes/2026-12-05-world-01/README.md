# In This World, You Stand Up When Someone Says Your Name

BloxTales episode built 2 December 2026 on the channel's own 3D engine (`roblox-shorts`, 720p, 30 fps, 27 s).
The rule: every time somebody says your real name, you stand up. Three places (a street, a classroom, a town hall
office), one gag repeated (arms up, on your feet), a loophole (change the name) and a reversal (nobody can say the new
one, but Mum still says the old one).

- **Source plan:** `story.json` in this folder is the plan the video was rendered from. The engine renders from
  `roblox-shorts/story.json`, so this file was copied there before the render; `roblox-shorts/story.json` still holds
  this story, not the ball-back one.
- **Voice:** the channel's kid voice (`en-US-AnaNeural`) at 1.7, measured 232 wpm over 27.4 s - inside the pack's
  215-240 wpm and its 25-40 s window. It was voiced at 2.0 first (269 wpm, 23 s), which was too fast and too short.
- **Music:** the owner's own bed, `audio/bg.mp3` at -14.

## Structure

| lines | place | what happens |
|---|---|---|
| 1-3 | the street | the rule, from the kid himself: the real name, not a nickname |
| 4-7 | the classroom | the register: she says it, he is up; thirty kids look; she says it again |
| 8-9 | the street | Mum says it when she is angry, three times |
| 10-11 | the town hall | he changes it to a sound nobody can say, and the clerk cannot read it |
| 12 | the classroom | the teacher tries it once and gives up |
| 13 | the street | Mum still calls him Milo, so he stands up on the walk home |
| 14 | the street | the comment question |

## Upload copy (ASCII only)

**Title**
In This World, You Stand Up When Someone Says Your Name

**Description**
In this world every time somebody says your real name, you have to stand up. Not a nickname - the real one. So the
register is a minefield: the teacher reads the list and I am on my feet in front of thirty kids. It is worse on the way
home, because Mum says my name three times when she is angry. So I went to the town hall and changed my name to a sound
nobody can say. The teacher tried it once and gave up. Mum still calls me Milo, so I stand up on the walk home.

#roblox #story #shorts

**Tags**
roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales, roblox edit

**Audience**
Not made for kids (the channel's declaration on every upload).

**Pinned comment**
What name would you never answer to? Best answer gets pinned.

## What was checked, and what was not

- `plan-scene` refused the first drafts and every fix is in the plan: the town hall has no "lobby" (it has a council
  hall, a mayor's office, an office and a bathroom - the cut uses `office`), `pose: "stand"` is not an animation
  (`arms_up` and `point_accuse` gestures are used; body pose is set in `blocking`), `smug` is not in this face pack
  (`smirk` is) and `worker` is not a cast preset (`businessman` is).
- The stills pass caught the rest: two people standing inside each other at the register line (the teacher now stands
  on `whiteboard:front`), two shots around line 10 with nobody in frame (both carry explicit blocking at the office
  desk), and people with their backs to the camera (every shot that wants a face sets `"facing": "camera"`).
- **The kitchen was cut.** The first two renders put the kitchen beats inside the room's table, and the engine moved
  the people to a clear spot while the camera stayed on the table: the frames came out empty. Rather than tune
  coordinates in a room whose centre is occupied, the Mum beats were moved to the street, where the camera and the
  road already read. The line that said "at dinner" now says "on the walk home", and that is the one line re-voiced.
- **Left open:** the director's note that three `wide` shots sit in a row around line 7. A closer frame is the fix it
  asks for, but closer frames were what pushed heads against the top of the picture, so the wides were kept.
- **Weak frame:** the camera sits close on a single standing character, so in a few shots the top of the hair touches
  the frame edge. That is this engine's own framing and the weakest part of the cut.
- Nobody has listened to the audio or watched this on a phone.
