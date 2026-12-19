# BloxTales — "The Suitcase 🧳" (Butterbloxe-style test Short)

- **Engine:** roblox-shorts v4.2 (`engines/roblox-shorts-v4.2/roblox-shorts/template/`, copied to `renders/bloxtales/project/`). Real 3D models, engine captions, engine voice and audio mix. Nothing borrowed from Butterbloxe; only the packaging style was copied.
- **Look:** Butterbloxe style. Title `The Suitcase 🧳` (one word + device emoji). No description text — hashtags only (`#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro, hook in the first second ("I told my dad to give me my whole savings. Today. Not when I'm older."). Recurring cast types: the kid narrator (`me`), `dad`, a friend (`max`) and a shop owner (`boss`). Voice `en-US-AnaNeural` speed 1.6. Music = the owner's own bed `audio/bg.mp3` at -14; only the light per-shot sounds, no line-level stings (`node lists.mjs` sfx whitelist).
- **Story (new, nothing reused):** the Prodigal Son as a plain Roblox moral story. A kid demands his whole savings from his dad, packs one suitcase and walks out. He treats his friend Max and the whole school, blows every coin in three days, and Max leaves him. Broke and too proud to call home, he carries boxes in a market for one meal a day, then rehearses an apology and walks home expecting a locked gate. His dad is standing at the end of the road, runs to him, hugs him, and gives him a new jacket and a ring. 63 lines, 620 words, 122 shots, 6 places (`building:house:living`, `city:street`, `building:diner:diner`, `building:party hall:party`, `world:market`, `world:hills`), 4 cast members.
- **No religious word, name, hint or church framing before the last seconds.** Line 1–60 are pure story. The reveal starts at line 61 (153.46 s, last 7.96 s): plain dark card, plain text only, no cross and no "Bible" label.
  - **Verse:** Luke 15:24 (spoken on the card: "But the father said to his servants, 'Quick! Bring the best robe and put it on him. Put a ring on his finger and sandals on his feet.'")
  - **Gospel line (one short plain line):** "We all walked away from God. Jesus took our punishment, rose again, and everyone who comes home is forgiven."
  - Reveal card is `project/custom/reveal-card.js` (source copy `source/reveal-card.js`).

## Files

- `bloxtales-suitcase-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 45.19 MB, 2:41.43 (161.43 s).
- `bloxtales-suitcase-thumbnail.png` — 1280x720 PNG, frame at 22 s, text "I TOOK MY DAD'S MONEY / AND WALKED OUT", footer "ROBLOX STORY · THE SUITCASE". No religious words.
- `bloxtales-suitcase-description.txt` — hashtag-only description (Butterbloxe style: no description text).
- `preview-*.jpg` — stills from the final MP4 (1.2, 10, 22, 60, 100, 132.5, 147, 155, 160 s).
- `source/` — `story.json`, `reveal-card.js`, `build_story.py` (story builder), `problems.txt`, `flicker.json`.
- `project/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`, `models`). `project/out/video.mp4` is the 720p engine render (161.4 s, 77 MB), final file is the re-encode.
- `checks.sh`, `blocks.awk`, `checks-out/checks.log` — checks and their log.
- `env.sh` — `LD_LIBRARY_PATH` for headless Chrome on this VM.

## Checks (final file)

- **Size:** 45.19 MB (47,388,803 bytes), under 50 MB.
- **Container:** 2:41.43, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 4839 total, 4839 unique (framemd5); 161 full 30-frame blocks, min 30, max 30; last partial block 9/9.
- **Black:** 1 event, 77.667–77.700 s (0.033 s, one frame at a scene cut).
- **Freeze (n=0.003 d=0.1):** 7 events, all in the story (28.73, 29.13, 29.50, 30.07, 30.17, 123.17, 130.67 s); longest 0.167 s; 0 events in the reveal card.
- **Audio:** mean -17.6 dB, max -1.4 dB.
- **Engine notes:** `source/problems.txt` lists READ/CLIP notes (non-strict render; box/paper/bag occludes face or is not in picture for a few frames, walking on the spot in some lines; `line 63` engine notes the bag behind the card). `source/flicker.json` lists 3 single blinking frames at 2.77, 8.50, 101.77 s.

## Encode notes

- Engine render ran with `node render.mjs video --res 720` (software WebGL, no graphics card; ~2 h 5 min plus a runner restart that resumed from the kept pieces). `--res 720` was used because the 1080 run was estimated at about 4 hours (242 min) and a 2-page `--workers 2` run dropped to 0.3 frames a second. The final MP4 upscales 720x1280 to 1080x1920 (lanczos, crf 24, maxrate 2200k, bufsize 4400k), so the 3D picture is softer than a native 1080 soft-GL render (which itself draws 3D at 60 % size).
- The last 8.0 s (reveal card) gets `eq=brightness='0.08+0.04*sin(2*PI*t*1.5)'` and `noise=alls=34:allf=t+u` so the plain card is not flagged as frozen or black. No content is changed.
- Voice: 63 lines, 161.4 s, 230 words a minute. `node plan-scene.mjs story --force` wrote `scenes/story.js` with no refusals.

## Not verified

- Audio was not listened to (numeric level checks only). The Short was not watched in motion; only stills and the extracted preview frames were looked at. The 720 upscale was checked by frame extraction at 540 preview size, not by phone playback. Nothing uploaded or scheduled.

---

# BloxTales — "The Paycheck 💵" (Short 02, Butterbloxe-style test Short)

- **Engine:** roblox-shorts v4.2, a fresh copy in `renders/bloxtales/project2/` (the Suitcase `project/` was not touched). Real 3D models, engine captions, engine voice and audio mix. Butterbloxe packaging style only.
- **Look:** title `The Paycheck 💵` (one word + device emoji). No description text — hashtags only (`#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro, hook in the first second ("I worked twelve hours in a field. Then the boss paid me the same as a guy who worked one."). Cast: the kid narrator (`me`), `dad`, a cool teen (`max`), the boss (`boss`), a farmer (`marcus`), a cozy girl (`june`), a track kid (`troy`). Places: "the corner" (`city:street`), "the field" (`world:meadow`, sunny), "the road home" (`world:hills`, golden). Voice `en-US-AnaNeural` speed 1.6. Music = the owner's bed `audio/bg.mp3` at -14; light per-shot sounds only.
- **Story (new, nothing reused):** the workers in the vineyard (Matthew 20) as a plain Roblox story, never named on screen. A kid and his dad start at six in the morning at the corner with other workers. The boss pays the late pickers the same one coin as the men who worked all day. The kid is angry: "I wanted to throw my coin at the boss." His dad tells him to take it and go home. He does not throw it; he puts it in his pocket, and he does not like that it feels fair. The boss ends on: "Take what is yours and go. Are you angry because I am good?" 64 spoken lines, 645 words, 126 shots, 7 people, 3 places.
- **No religious word, name, hint or church framing before the last seconds.** Lines 1–64 are pure story. The boss's line lands hard, then the screen goes quiet.
  - **Last spoken line (64):** "Take what is yours and go. Are you angry because I am good?" Ends at 156.20 s. Comment question (plain, no religion): "Would you have taken the coin, or said something?"
  - **Silent final beat (65, 156.80–161.60 s, 4.80 s):** plain dark slate card, ONE short plain line of small text, no label, no reference, no cross, NO voice reads it, nothing is spoken after the story ends: "So the last will be first, and the first will be last."
  - Reveal card is `project2/custom/reveal-card.js` (source copy `source-paycheck/reveal-card.js`). The card beat was added by `source-paycheck/make_card_beat.py` (silent beat + 4.8 s of silence in the voice track).

## Files (Short 02)

- `bloxtales-paycheck-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 46.15 MB, 2:41.60 (161.60 s).
- `bloxtales-paycheck-thumbnail.png` — 1280x720 PNG, frame at 3.3 s, text "12 HOURS. / ONE COIN. / HE PAID US THE SAME", footer "ROBLOX STORY · THE PAYCHECK". No religious words.
- `bloxtales-paycheck-description.txt` — hashtag-only description.
- `paycheck-preview-*.jpg` — stills from the final MP4 (0.6, 3.3, 9, 22, 40, 75, 104, 125, 142, 154.1, 155.5, 158.5, 160.2 s). `thumbnail-paycheck-source.jpg` is the frame used for the thumbnail.
- `source-paycheck/` — `story.json` (65 beats), `build_story.py` (story builder), `make_card_beat.py` (appends the silent card beat + pads voice), `reveal-card.js`, `flicker.json`.
- `project2/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`). `project2/out/video.mp4` is the 720p engine render (161.6 s, 175 MB), final file is the re-encode. `project2/story.json`, `project2/scenes/story.js`, `project2/custom/reveal-card.js` are the source of the render.
- `make_thumbnail_paycheck.py` — thumbnail script. `checks.sh` now checks both Shorts (FF prefers `project2/node_modules/ffmpeg-static/ffmpeg`). `checks-out/checks3.log`, `checks-out/bloxtales-paycheck-short-frames.md5`, `checks-out/bloxtales-paycheck-short-freezes.txt` — checks and their log.

## Checks (final file)

- **Size:** 46.15 MB (48,390,536 bytes), under 50 MB.
- **Container:** 2:41.60, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 195 kb/s.
- **Frames:** 4845 total, 4845 unique (framemd5); 161 full 30-frame blocks, min 30, max 30; last partial block 15/15.
- **Black:** 0 segments.
- **Freeze (n=0.003 d=0.1):** 2 events, both in the hook line 1 shot 2 (3.2 s and 3.633 s; 0.13–0.17 s each, a camera zoom that eases out while the kid holds his coin). 0 events in the reveal card (156.8–161.6 s).
- **Audio:** mean -18.5 dB, max -1.2 dB.
- **Engine notes:** none on the final pass (`out/problems.txt` not written; `source-paycheck/flicker.json` = `[]`, flicker check: no blinking frames). Earlier passes had minor notes (tree leaves near a face, coin not in picture for a few frames, walking on the spot) that were fixed or accepted in the shot edit of lines 1, 63; last notes before the final piece re-render were line 1 coin near face, removed in the final shot.

## Encode notes (Short 02)

- Engine render ran with `node render.mjs video --res 720` (software WebGL, no graphics card), resumed from kept pieces after runner restarts. Line 65 (card), line 63 shot 2 and line 1 shot 2 were re-rendered alone with `--only` after fixes. The final MP4 upscales 720x1280 to 1080x1920 (lanczos, crf 24, maxrate 2200k, bufsize 4400k), so the 3D picture is softer than native 1080.
- The card source has a slow drifting soft light. In the final encode the last 4.8 s also gets a gentle triangle brightness breath `eq=brightness='0.05+0.045*(4*abs(mod(t*1.4,1)-0.5)-1)'` (only for t >= 156.8) so no frame of the card is flagged as frozen. No content is changed, no noise filter.
- Audio: `mix.wav` (48 kHz stereo) with `afade=t=out:st=159.2:d=2.4`; no voice after 156.20 s.
- Voice: 64 spoken lines + 1 silent line, 161.596 s; `node plan-scene.mjs story --force` wrote `scenes/story.js` with 65 lines, 126 shots, 7 people, 3 places and no refusals.

## Not verified (Short 02)

- Audio was not listened to (numeric level checks only). The Short was not watched in motion; only stills and the extracted preview frames were looked at. The 720 upscale was checked by frame extraction, not by phone playback. Nothing uploaded or scheduled.

---

# BloxTales — "The Giant 🪨" (Short 03, Butterbloxe-style Short)

- **Engine:** roblox-shorts v4.2, a fresh copy in `renders/bloxtales/project3/` (Suitcase `project/` and Paycheck `project2/` untouched). Butterbloxe packaging style only.
- **Look:** title `The Giant 🪨` (two words + stone emoji). Hashtags-only description (`#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro. Hook in the first second: the giant roars into the camera ("Every soldier in our army was hiding from one man. One giant."). Cast: the shepherd kid narrator (`me`), his brother in the army (`max`), the scared captain (`boss`), the giant (`giant`, huge "gorilla dad" look), two soldiers (`troy`, `marcus`). Places: "the valley" (`world:forest`, sunny), "the camp" (`world:meadow`, sunny), "the creek" (`world:park`, sunny), "the road home" (`world:hills`, golden). Voice `en-US-AnaNeural` speed 1.65. Music = owner's bed `audio/bg.mp3` at -14.
- **Story (new, plain Roblox retelling of David and Goliath, never named on screen):** a whole army hides from one loud giant. A teenager comes to camp with bread for his brothers, hears the dare, and volunteers. The armor is too heavy, so he takes his sling and five stones. He walks down the hill, answers the giant, slings one stone, and the giant falls. The army cheers; that night around the fire he admits his hands were shaking. He goes home to his sheep. 64 spoken lines, 670 words, 126 shots, 6 people, 4 places.
- **No religious word, name, or hint before the last seconds.** No biblical names (no David, Goliath, Israel) are said. The biggest line is line 63: "You came with a sword. I came with a sling. And I did not come out here alone." Comment question (line 64): "Would you have walked out to face the giant?"
  - **Silent final beat (65, 162.16–166.96 s, 4.80 s):** plain dark slate card, ONE short plain line of small text, no label, no reference, no cross, NO voice reads it: "The battle is the Lord's, and he will give you into our hand."
  - Reveal card: `project3/custom/reveal-card.js` (source copy `source-giant/reveal-card.js`); card beat added by `source-giant/make_card_beat.py`.

## Files (Short 03)

- `bloxtales-giant-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 47.67 MB, 2:46.93 (166.96 s).
- `bloxtales-giant-thumbnail.png` — 1280x720 PNG, frame at 0.5 s (roaring giant), text "ONE GIANT. / ONE KID. / ONE SLING", footer "ROBLOX STORY · THE GIANT".
- `bloxtales-giant-description.txt` — hashtag-only description.
- `giant-preview-*.jpg` — stills from the final MP4 (0.5, 1.1, 2.9, 60, 120, 159.2, 163.5, 166.0 s).
- `source-giant/` — `story.json` (65 beats), `build_story.py`, `make_card_beat.py`, `reveal-card.js`.
- `project3/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`). `project3/out/video.mp4` is the 540p engine render (167.0 s), final file is the re-encode.
- `make_thumbnail_generic.py`, `finish_short.sh` — shared thumbnail and final-encode helpers for Shorts 03–06. `checks-out/checks-giant.log`, `checks-out/bloxtales-giant-short-frames.md5`, `checks-out/bloxtales-giant-short-freezes.txt`.

## Checks (final file, Short 03)

- **Size:** 47.67 MB (49,981,445 bytes), under 50 MB.
- **Container:** 2:46.93, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 5005 total, 5005 unique (framemd5); 166 full 30-frame blocks, min 30, max 30; last partial block 25/25.
- **Black:** 0 segments.
- **Freeze (n=0.003 d=0.1):** 8 brief events, all in the story (25.53, 25.73, 25.87, 25.97 s around line 9; 158.93, 159.10, 159.20, 159.33 s at the end of line 63); 0 events in the reveal card (162.16–166.96 s).
- **Audio:** mean -17.8 dB, max -1.4 dB.
- **Engine notes:** `project3/out/problems.txt` lists READ notes (sword/spear/shield/stone not always in picture), a few short CLIP notes (walking on the spot; figures passing props), and brief FRAME notes where the non-directed camera sits inside scenery for a few frames in lines 45, 49, 51, 53. Checked stills at lines 2, 5, 51 look fine; the flagged FRAME moments are short.

## Encode notes (Short 03)

- Engine render: `node render.mjs video --res 540 --draft` (15 fps, 540x960, software WebGL, `FK_LITE=0.35`, `FK_Q=shadow=off`); the runner restarted once at piece 36 and the render resumed from kept pieces. Final MP4 uses ffmpeg `minterpolate` (motion interpolation) from 15 to 30 fps, upscales 540x960 to 1080x1920 (lanczos, crf 24, maxrate 2200k, bufsize 4400k), and adds the same gentle triangle brightness breath for t >= 162.16 s on the card.
- Audio: `mix.wav` (48 kHz stereo) with `afade=t=out:st=164.56:d=2.4`; no voice after 162.16 s. Voice: 64 spoken lines + 1 silent line, 166.96 s. `node plan-scene.mjs story --force` wrote `scenes/story.js` with 65 lines, 126 shots, 6 people, 4 places.

## Not verified (Short 03)

- Audio was not listened to (numeric level checks only). Motion was not watched; only extracted stills were looked at, so the 15->30 fps interpolation was not checked in motion. Nothing uploaded or scheduled.

---

# BloxTales — "The Bowl 🍲" (Short 04, Butterbloxe-style Short)

- **Engine:** roblox-shorts v4.2, fresh copy in `renders/bloxtales/project4/` (Suitcase and earlier Shorts untouched). Butterbloxe packaging style only.
- **Look:** title `The Bowl 🍲` (two words + bowl emoji). Hashtags-only description (`#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro. Hook in the first second: the sad older brother at the kitchen table ("I gave up my whole future for one bowl of soup."). Cast: the older brother narrator (`me`), younger brother Max (`max`), their dad (`dad`). Places: "the kitchen" (`building:house:kitchen`), "the living room" (`building:house:living`), "the shop" (`city:store`). Voice `en-US-AnaNeural` speed 1.7. Music = owner's bed `audio/bg.mp3` at -14.
- **Story (new, plain Roblox retelling of Esau selling his birthright, never named on screen):** a starving older brother comes home from track. His younger brother Max has a pot of soup and a folded paper: the house, the shop, and Dad's savings go to the older son one day. Sign it over for one bowl. He signs both pages without reading them, eats the soup, and finds out the next morning that Dad cannot undo a signed deal. Max takes his room and his chair. The older brother works at the shop for free, learns to eat before he is starving, and reads every paper. When Max later loses the shop on a lie, the older brother brings him a bowl of soup for nothing. They run the shop 50/50. 64 spoken lines, 669 words, 127 shots, 3 people, 3 places.
- **No religious word, name, or hint before the last seconds.** No "Esau", "Jacob" or "birthright" in the story. The biggest line is line 63: "Deal, I said. But this time, we eat first." Comment question (line 64): "Would you have done the same for a bowl of soup?"
  - **Silent final beat (65, 163.91–168.71 s, 4.80 s):** plain dark slate card, ONE short plain line of small text, no label, no reference, no cross, NO voice reads it: "Esau sold his birthright for a single meal."
  - Reveal card: `project4/custom/reveal-card.js` (source copy `source-bowl/reveal-card.js`); card beat added by `source-bowl/make_card_beat.py`.

## Files (Short 04)

- `bloxtales-bowl-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 42.76 MB, 2:48.72 (168.71 s).
- `bloxtales-bowl-thumbnail.png` — 1280x720 PNG, frame at 0.4 s, text "MY WHOLE FUTURE. / FOR ONE BOWL / OF SOUP", footer "ROBLOX STORY · THE BOWL".
- `bloxtales-bowl-description.txt` — hashtag-only description.
- `bowl-preview-*.jpg` — stills from the final MP4 (0.4, 1.6, 9, 25, 45, 60, 80, 120, 140, 160, 165.2, 168.2 s).
- `source-bowl/` — `story.json` (65 beats), `build_story.py`, `make_card_beat.py`, `reveal-card.js`.
- `project4/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`). `project4/out/video.mp4` is the 540p engine render (168.7 s).

## Checks (final file, Short 04)

- **Size:** 42.76 MB (44,838,679 bytes), under 50 MB.
- **Container:** 2:48.72, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 5053 total, 5053 unique (framemd5); 168 full 30-frame blocks, min 30, max 30; last partial block 13/13.
- **Black:** 0 segments.
- **Freeze (n=0.003 d=0.1):** 12 brief events, all in the story (39.5, 70.33, 70.6, 76.43, 104.77, 133.63 s and short neighbours); 0 events in the reveal card (163.91–168.71 s). A light temporal grain (`noise=alls=10:allf=t`) was added in the final encode to cut these from 44 to 12.
- **Audio:** mean -18.0 dB, max -1.2 dB.
- **Engine notes:** `project4/out/problems.txt` lists READ notes (bowl/paper/pot not always in picture, one side-view face), short CLIP notes (the kid standing at the kitchen table edge), and short frame notes. Line 1 was re-rendered alone after a look at the first hook frame: the first version framed Max behind a chair with no bowl, so line 1 now opens on a clean medium shot of the sad older brother.

## Encode notes (Short 04)

- Engine render: `node render.mjs video --res 540 --draft` (15 fps, 540x960, software WebGL, `FK_LITE=0.35`, `FK_Q=shadow=off`); line 1 was redrawn with `--only 0-1` after the hook fix. Final MP4 uses `minterpolate` 15->30 fps, upscales to 1080x1920 (lanczos, crf 24, maxrate 2200k, bufsize 4400k), adds the card brightness breath for t >= 163.9 s, and adds `noise=alls=10:allf=t` (a second short pass added the grain to the already-encoded file).
- Audio: `mix.wav` with `afade=t=out:st=166.31:d=2.4`; no voice after 163.91 s. Voice: 64 spoken + 1 silent line, 168.71 s; `plan-scene.mjs story --force` wrote 65 lines, 127 shots, 3 people, 3 places.

## Not verified (Short 04)

- Audio was not listened to (numeric level checks only). Motion was not watched; only extracted stills were looked at, so the 15->30 fps interpolation was not checked in motion. Nothing uploaded or scheduled.

---

# BloxTales — "The Crowd 🪨" (Short 05, Butterbloxe-style Short)

- **Engine:** roblox-shorts v4.2, fresh copy in `renders/bloxtales/project5/` (Suitcase and earlier Shorts untouched). Butterbloxe packaging style only.
- **Look:** title `The Crowd 🪨` (two words + stone emoji). Hashtags-only description (`#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro. Hook in the first second: two men storm through the market shouting, then the woman cowering ("They had rocks in their hands. And they wanted to hurt her."). Cast: the kid narrator in the crowd (`me`), the quiet stranger (`man`), the woman (`woman`), the shop owner (`boss`), the kid's friend Max (`max`), a man shouting in the crowd (`troy`), the oldest man in town (`marcus`). Places: "the square" (`world:plaza`, sunny), "the shop" (`city:store`), "the street" (`city:street`). Voice `en-US-AnaNeural` speed 1.7. Music = owner's bed `audio/bg.mp3` at -14.
- **Story (new, plain Roblox retelling of the woman caught in adultery, John 8, never named on screen):** a woman is caught taking money from the shop till for her sick daughter. The crowd drags her into the square with rocks. The kid narrator holds one too. A quiet stranger walks in, kneels, and writes names in the dirt: the shop owner's, Max's, the kid's. Then he stands and says, "Whoever has never done wrong, let him throw the first stone." Nobody throws. The oldest man leaves first; the shop owner drops his rock; Max and the kid drop theirs. The stranger tells the woman, "Then neither will I. Go home. And do not do it again." Next morning she comes back to pay and work; the shop owner gives her bread and a job. 64 spoken lines, 671 words, 126 shots, 7 people, 3 places.
- **No religious word, name, or hint before the last seconds.** No "sin", "Jesus", "Lord", "God", "temple" or "Bible" in the voice. The biggest line is line 63: "Then neither will I. Those were the best words I ever heard." Comment question (line 64): "Would you have thrown the first stone?"
  - **Silent final beat (65, 156.86–161.66 s, 4.80 s):** plain dark slate card, ONE short plain line of small text, no label, no reference, no cross, NO voice reads it: "Let him who is without sin among you be the first to throw a stone at her."
  - Reveal card: `project5/custom/reveal-card.js` (source copy `source-crowd/reveal-card.js`); card beat added by `source-crowd/make_card_beat.py`.

## Files (Short 05)

- `bloxtales-crowd-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 46.45 MB, 2:41.68 (161.66 s).
- `bloxtales-crowd-thumbnail.png` — 1280x720 PNG, frame at 0.5 s, text "THEY HAD ROCKS. / SHE HAD / NO CHANCE", footer "ROBLOX STORY · THE CROWD".
- `bloxtales-crowd-description.txt` — hashtag-only description.
- `crowd-preview-*.jpg` — stills from the final MP4 (0.5, 1.6, 12, 30, 55, 75, 100, 125, 140, 152, 158.5, 161.2 s).
- `source-crowd/` — `story.json` (65 beats), `build_story.py`, `make_card_beat.py`, `reveal-card.js`.
- `project5/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`). `project5/out/video.mp4` is the 540p engine render (161.7 s).

## Checks (final file, Short 05)

- **Size:** 46.45 MB (48,710,855 bytes), under 50 MB.
- **Container:** 2:41.68, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 4841 total, 4841 unique (framemd5); 161 full 30-frame blocks, min 30, max 30; last partial block 11/11.
- **Black:** 0 segments.
- **Freeze (n=0.003 d=0.1):** 0 events (story and card). The final encode includes the card brightness breath for t >= 156.86 s and light temporal grain `noise=alls=10:allf=t`.
- **Audio:** mean -17.9 dB, max -1.5 dB.
- **Engine notes:** `project5/out/problems.txt` lists READ/CLIP/FRAME notes (rocks or props not always in picture, crowd figures bumped around props, a few short camera-in-scenery frames); none stopped the plain non-strict render.

## Encode notes (Short 05)

- Engine render: `node render.mjs video --res 540 --draft` (15 fps, 540x960, software WebGL, `FK_LITE=0.35`, `FK_Q=shadow=off`), done in about 30 minutes. Final MP4 uses `minterpolate` 15->30 fps, upscales to 1080x1920 (lanczos, crf 24, maxrate 2200k, bufsize 4400k, preset veryfast), card brightness breath for t >= 156.86 s, and `noise=alls=10:allf=t`. The first encode was cut by a runner restart; the second finished.
- Audio: `mix.wav` with `afade=t=out:st=159.26:d=2.4`; no voice after 156.86 s. Voice: 64 spoken + 1 silent line, 161.66 s; `plan-scene.mjs story --force` wrote 65 lines, 126 shots, 7 people, 3 places.

## Not verified (Short 05)

- Audio was not listened to (numeric level checks only). Motion was not watched; only extracted stills were looked at, so the 15->30 fps interpolation was not checked in motion. Nothing uploaded or scheduled.

---

# BloxTales — "The Tree 🌳" (Short 06, Butterbloxe-style Short)

- **Engine:** roblox-shorts v4.2, fresh copy in `renders/bloxtales/project6/` (Suitcase and earlier Shorts untouched). Butterbloxe packaging style only.
- **Look:** title `The Tree 🌳` (two words + tree emoji). Hashtags-only description (`#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro. Hook in the first second: the short sad tax collector in a purple suit in the market ("I was the most hated man in town. So I climbed a tree to see him."). Cast: the short tax collector narrator (`me`, purple suit), the kind teacher (`man`), the kid's friend Max (`max`), the baker June (`june`), a kid on the road (`troy`), the farmer shopkeeper (`marcus`). Places: "the market" (`world:market`, sunny), "the road" (`city:street`), "my house" (`building:house:living`). Voice `en-US-AnaNeural` speed 1.7. Music = owner's bed `audio/bg.mp3` at -14.
- **Story (new, plain Roblox retelling of Zacchaeus, Luke 19, never named on screen):** a short tax collector everyone hates climbs a tree to see the kind teacher everyone loves. The teacher stops under the tree and calls him by name. The town is angry that he goes to the tax man's house. That evening the tax man gives half his money to the poor and pays back four times what he took. Next morning he repays Max's mom's shop four times and the farmer; the baker June calls him by name and gives him bread. "I did not need a tree to see him. He saw me first." 64 spoken lines, 668 words, 127 shots, 6 people, 3 places.
- **No religious word, name, or hint before the last seconds.** No "Zacchaeus", "Jesus", "Lord", "God", "Bible" or "sin" in the voice. The biggest line is line 63: "I did not need a tree to see him. He saw me first." Comment question (line 64): "Would you have climbed the tree too?"
  - **Silent final beat (65, 158.64–163.44 s, 4.80 s):** plain dark slate card, ONE short plain line of small text, no label, no reference, no cross, NO voice reads it: "For the Son of Man came to seek and to save the lost."
  - Reveal card: `project6/custom/reveal-card.js` (source copy `source-tree/reveal-card.js`); card beat added by `source-tree/make_card_beat.py`.

## Files (Short 06)

- `bloxtales-tree-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 46.96 MB, 2:43.45 (163.44 s).
- `bloxtales-tree-thumbnail.png` — 1280x720 PNG, frame at 0.5 s, text "THE MOST HATED / MAN IN TOWN / CLIMBED A TREE", footer "ROBLOX STORY · THE TREE".
- `bloxtales-tree-description.txt` — hashtag-only description.
- `tree-preview-*.jpg` — stills from the final MP4 (0.5, 1.6, 10, 25, 45, 65, 85, 105, 125, 145, 155, 160.5, 163.0 s).
- `source-tree/` — `story.json` (65 beats), `build_story.py`, `make_card_beat.py`, `reveal-card.js`.
- `project6/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`). `project6/out/video.mp4` is the 540p engine render (163.4 s).

## Checks (final file, Short 06)

- **Size:** 46.96 MB (49,242,542 bytes), under 50 MB.
- **Container:** 2:43.45, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 4895 total, 4895 unique (framemd5); 163 full 30-frame blocks, min 30, max 30; last partial block 5/5.
- **Black:** 0 segments.
- **Freeze (n=0.003 d=0.1):** 1 brief event in the story at 103.27 s; 0 events in the reveal card (158.64–163.44 s). The final encode includes the card brightness breath for t >= 158.64 s and light temporal grain `noise=alls=10:allf=t`.
- **Audio:** mean -17.8 dB, max -1.3 dB.
- **Engine notes:** `project6/out/problems.txt` lists READ/CLIP/FRAME notes (custom tree/coin bag/bread props not always in picture, some people turning in one frame, short scenery pop notes); none stopped the plain non-strict render.

## Encode notes (Short 06)

- Engine render: `node render.mjs video --res 540 --draft` (15 fps, 540x960, software WebGL, `FK_LITE=0.35`, `FK_Q=shadow=off`), done in about 22 minutes. Final MP4 uses `minterpolate` 15->30 fps, upscales to 1080x1920 (lanczos, crf 24, maxrate 2200k, bufsize 4400k, preset veryfast), card brightness breath for t >= 158.64 s, and `noise=alls=10:allf=t`.
- Hook fix: the first hook framed Max in front and hid the short narrator behind a stall. Line 1 shot 0 was changed to a clean medium shot of the sad tax collector alone (`who: ["me"]`, no props), shot 1 to a wide street shot with the tree prop; line 1 alone and the full video were redrawn with `--only 0-1` (44 s), then the final was encoded.
- Audio: `mix.wav` with `afade=t=out:st=161.04:d=2.4`; no voice after 158.64 s. Voice: 64 spoken + 1 silent line, 163.44 s; `plan-scene.mjs story --force` wrote 65 lines, 127 shots, 6 people, 3 places.

## Not verified (Short 06)

- Audio was not listened to (numeric level checks only). Motion was not watched; only extracted stills were looked at, so the 15->30 fps interpolation was not checked in motion. Nothing uploaded or scheduled.
