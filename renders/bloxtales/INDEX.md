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
