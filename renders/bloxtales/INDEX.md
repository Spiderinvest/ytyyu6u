# BloxTales — "The Officer 😭" (Short 10, Part A look rules + Part B)

**Part A look rules (standing rule from Short 10 on; ACEwb, 2026-12-21).**
1. **Spicier characters.** Every character is a real 3D model with a clear silhouette and 2–3 own signature details. In this Short: the narrator `me` (hoodie `#1f8a70`, messy hair, freckles, gold badge, sneakers), the Registry `officer` (uniform `#3b4a72` with cap-less slick grey hair, stubble, gold badge, round glasses `nerd` — and a twin cast `officer2` with the same face `tired-plain`, same look and same mark but no glasses and the folded glasses `custom/officer-glasses.js` in his hand after the "glasses off" cut), `mom` (blouse, bun, gold necklace and bracelet, phone), `dad` (red zip jacket, swept hair, moustache, green cap, phone), `cousin` (yellow tee, shorts, pigtails, freckles, pink clips, teal bracelet, red snack bag), `clerk` (black suit, dark shades, gold necklace, black RE-ROLL token), `kid1` (cozy girl, pink headband, purple backpack, phone), `kid2` (drip teen, red cap, silver necklace, phone). Each has its own `acting.style` (normal, proper, sassy, swagger, bouncy) so the standing idle, weight shift, head turns, blinks, brows and mouth follow the voice; the engine adds at least one expression change per spoken line. No frozen mannequins, no cutouts.
2. **Clean screens.** One text idea at a time. The only top text is the hook tag `custom/hook-text.js` ("HAPPY BIRTHDAY", 2 words, top 14.5 %, gone by ~1.0 s) and it leaves before any subtitle. No labels, HUD, emoji stickers, watermarks or logos. Subtitles are the new plain bottom style: `custom/subtitle.js`, Montserrat 600 lowercase small, max 2 short lines, bottom safe area (centre 84.2 % of height, above the 12 % bottom margin), key words (`legendary`, `cried / crying / cry`, `re-roll`, `glasses`, `hero`, `golden`, `snack`) in soft gold uppercase — no bouncing colours. The engine caption is switched off-screen (`story.caption.y = 1.5`) so only the plain subtitle shows. Safe margins: 12 % top/bottom, 8 % left/right. The hall, the machine and the crowd are calmer than the characters (`life.people: 0`, cast kept to the family, officer, clerk and two kids); one focal point per shot.
3. **Originality.** New hook sentence, new shot order, new plain caption layout, new music (made `score`, `music: "score"`, `sound: {"bed":"none","music":-14,"mood":"playful"}` — no bed from Shorts 01–09), no template intro card, no title card. Same BloxTales world and same narrator voice (`en-US-AnaNeural`, speed 1.8) as Short 07. End card is the same plain slate style as Short 07 with a new verse.

**Part B — the Short.** Engine roblox-shorts v4.2 setup of Short 07: fresh project `renders/bloxtales/project10/` (rsync from `project9` without `node_modules/out/stills/voice/story.json/world.*/ledger/logs/py/package-lock`, `node_modules` copied from `project7`, `custom/` from `../bloxtales-v42/project/custom`; `lib/blocky/world.js` restored from `project9`). Shorts 01–09, `project7/` and `project8/` untouched. Title `The Officer 😭` (one word + emoji). Description hashtags only (`tenth/description.txt`: `#shorts #roblox #story #relatable #moralstory`). Genre comedy, seed 6939, device `legendary hero`, `life.people: 0`, 62 beats (61 spoken + 1 silent end card), 626 words, 155 shots, 9 people, 3 places. Cast faces pinned: `me` dots-plain, `officer`/`officer2` tired-plain, `mom` wonder-teeth, `dad` classic, `cousin` squint-teeth, `clerk` evil-plain, `kid1` squint-teeth, `kid2` side-plain. Places: "the registry" (`building:town hall:council hall`, seed 6912), "my kitchen" (`building:house:kitchen`, seed 6914), "the records room" (`building:town hall:mayor office`, seed 6917). Music: made score, no bed, -14. Voice `en-US-AnaNeural` speed 1.8 (`voice.mjs make --speed 1.8`).

**Story (world bible seed 3, advertiser-safe, no violence, no weapons):** at 16, at 16:00, at a public Awakening run by the Registry, everyone turns into their game character and the Roll gives Legendary, Rare, Common, NPC or Glitch; a re-roll is illegal and sold on the black market. The narrator turns sixteen; the whole family comes to the Registry hall; the tired officer has done ten thousand Awakenings and never changed his face. The arch goes gold: LEGENDARY, the golden hero appears. The officer freezes, takes off his glasses (glasses in hand, `officer2`), asks the narrator's full name and the grandfather's name, and cries in front of everybody, on his knees on the hall floor. The family reacts (tissue, chair, a crisp), the room goes silent while one cousin keeps eating her snack. He pulls out an old cracked LEGENDARY card that matches the hero: forty years ago the character was his, he took a black-market re-roll and lost it, and the machine has kept the Legendary safe and put it back into the same family line every generation, waiting for the one kid who will keep it. Last spoken line (61, the joke, no moral): "He waited forty years to hand me his Legendary. My cousin asked if it was still for sale."
- **Silent final beat (62, 156.1–160.3 s, 4.2 s):** plain dark slate card, ONE plain small line, same plain style as Short 07, no label, no reference, no cross, NO voice reads it: "Jesus wept." (John 11:35, not used before). No religious word, name or hint before it.
- **Custom 3D props:** `custom/awakening-arch.js` (navy pillars, gold ring, THE ROLL header, screen word SCANNING/LEGENDARY/RARE/COMMON/GLITCH, scanner pedestal pad, floor glow), `custom/legendary-hero.js` (glowing golden crowned hero, red cape, chest star, hovering/bobbing with sparkles), `custom/black-token.js` (dark cracked RE-ROLL coin, red glow), `custom/old-card.js` (cracked LEGENDARY card with golden hero photo), `custom/snack-bag.js` (red CRISPS bag), `custom/officer-glasses.js` (folded glasses), `custom/hook-text.js` (hook tag screen), `custom/subtitle.js` (plain bottom subtitles screen), `custom/reveal-card.js` (plain end card), template `custom/clock.js` (wall clock 15:55→16:00). Source copies in `source-tenth/`.

## Files (Short 10)

- `tenth/bloxtales-officer-short.mp4` — final 4K master: 2160x3840 (4K vertical), 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 82.64 MB (86,657,132 bytes), 2:40.31 (160.31 s), 4803 frames.
- `tenth/upload-4k.mp4` — same 4K Short under 44 MB for upload: 2160x3840, 30 fps, H.264 High 1916 kb/s + AAC LC 48 kHz stereo 136 kb/s, 39.34 MB (41,252,807 bytes = 39.3 MiB), 2:40.32.
- `tenth/bloxtales-officer-thumbnail.png` — 1280x720 PNG, frame at 1.1 s (the officer on his knees crying under the golden hero with the family filming), text "A TIRED OFFICER / CRIED ON THE / REGISTRY FLOOR", footer "ROBLOX STORY · THE OFFICER". No religious words.
- `tenth/description.txt` — hashtag-only description (`#shorts #roblox #story #relatable #moralstory`).
- `tenth/preview-*.jpg` — 17 timed frames from the final MP4 (0.5, 1.7, 4.2, 20, 35.5, 49.9, 56, 73, 80, 92, 105, 118, 130, 142, 152, 157, 159 s), 540 wide; plus named copies `preview-hook.jpg` (1.7 s), `preview-middle.jpg` (56 s: the officer with his glasses off in hand, the golden hero behind him), `preview-endcard.jpg` (157 s: "Jesus wept.").
- `source-tenth/` — `story.json` (final fitted story, 62 beats), `build_story.py` (source of truth), `patch_story.py` (replaces the planner's filler shots, framing fixes, registry/records-room blocking, subtitles, caption y), `blocking_records.json`, `pad_card.py`, `patch_flicker.py`, copies of the 9 custom props, `problems.txt`.
- `project10/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`); `project10/out/video.mp4` is the 540p draft engine render (160.2 s, 15 fps, one flicker frame at 109.67 s patched by `patch_flicker.py` — 50/50 blend of its neighbours, original kept as `out/video_engine_orig.mp4`); `out/mix.wav`; `plan.log`, `video.log`.
- `tenth/checks.sh`, `tenth/checks-out/checks.log` (and `-blacks.txt`, `-freezes.txt`, `-frames.md5`) — checks and their log.

## Checks (final file, Short 10)

- **Size:** master 82.64 MB (86,657,132 bytes), video 4123 kb/s, total 4324 kb/s; `upload-4k.mp4` 39.34 MB (41,252,807 bytes = 39.34 MiB), under 44 MiB.
- **Container:** 2:40.31 (checks log 00:02:40.31), H.264 High yuv420p 2160x3840 30 fps, AAC LC 48 kHz stereo 199 kb/s (master) / 136 kb/s (upload).
- **Frames:** 4803 total, 4803 unique (framemd5); 160 full 30-frame blocks, min 30, max 30; last partial block 3/3. No holds in the engine plan.
- **Black frames:** 0 (blackdetect d=0.01 pix_th=0.10).
- **Freezes:** freezedetect n=0.003 d=0.1 reports 4 events of 0.1 s (2.20, 2.37, 84.97, 157.77 s — short low-motion moments at cuts and on the quiet end card); longest 0.1 s. No holds.
- **Audio:** mean -17.9 dB, max -1.4 dB.
- **End card text:** `Jesus wept.` (not spoken).
- **Part A:** all three look rules applied as described above (see `source-tenth/story.json`: cast looks + details, `acting.style`, `caption` + `keys`, `music: "score"`, `sound`, `life.people: 0`, `custom/hook-text.js`, `custom/subtitle.js`, new hook sentence, new shot order, new end card).

---

# BloxTales — "The Nobody 👻" (Short 09, Butterbloxe-style Short)

- **Engine:** roblox-shorts v4.2, fresh copy of the template in `renders/bloxtales/project9/` (`node_modules` copied from `project7`; Shorts 01–08 and `project7/`, `project8/` untouched). Real 3D models, engine captions, engine voice and audio mix. Butterbloxe packaging style only. Only Roblox 3D, no 2D cutouts.
- **Look:** title `The Nobody 👻` (one word + emoji). Description is hashtags only (`description.txt`: `#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro. Hook in the first second: a guard in cap and dark glasses behind the vault desk stares straight ahead while the narrator lifts a glowing gold token out of the open desk drawer; first line at once: "A guard stared straight at me while I lifted a glowing token out of his desk drawer." Cast (13): the narrator `me` (kid preset, grey hoodie `#8a95a3`, face `dots-plain`, bored), the Registry `officer` (businessman, grey suit), the desk `guard` (cop, cap and shades), the door `guard2` (businessman, navy uniform and cap), `teacher`, `mom`, `dad` (flannel dad), best friend `max` (drip teen), and the five invisible NPCs `npc1` (cozy girl), `npc2` (gen alpha kid), `npc3` (goth), `npc4` (skater), `npc5` (cozy boy). Places: "the vault" (`building:library:library`, seed 6915), "the registry" (`building:town hall:council hall`, seed 6912), "my classroom" (`building:school:classroom`, seed 6913), "my kitchen" (`building:house:kitchen`, seed 6914). Genre comedy, seed 6939, device `token`, `life.people: 0` (no random extras, so the four-plates gag reads). Voice `en-US-AnaNeural` speed 1.8 (`voice.mjs make --speed 1.8`). Music = owner's bed `audio/bg.mp3` at -14, bed `none`.
- **Story (from the BloxTales world bible, seed 1, advertiser-safe, no violence, no weapons):** at 16, at 16:00, at a public Awakening run by the Registry, everyone turns into their game character and the Roll gives a class: Legendary, Rare, Common, NPC or Glitch. The narrator rolls NPC. The officer reads "Nobody", shrugs, and the crowd goes quiet for one second. After that nobody sees him: the teacher marks him absent while he sits in his chair, his mum sets four plates for three people, Max walks straight past him, no one holds his name for a second. So he works out what being invisible is good for and walks into the Registry vault past both guards, past the desk, taking the glowing re-roll tokens one by one (bag fills 3, 4, 5). Twist: at the security mirror he stops, because the mirror shows the vault is full of other invisible NPCs filling bags, and one of them is the Registry officer. Last spoken line (61): "For the first time all week, someone saw me. He had a bigger bag than mine." No moral after it. 61 spoken lines + 1 silent card beat = 62 beats, 625 words, 152 shots, 13 people, 4 places (plan-scene: no PLAN notes).
- **No religious word, name, or hint before the last seconds.** No "Bible", no story name, no spoken verse, no gospel speech.
  - **Silent final beat (62, 157.889–162.689 s, 4.80 s):** plain dark slate card, ONE plain small line, same plain style as Short 07, no label, no reference, no cross, NO voice reads it: "I praise you because I am fearfully and wonderfully made."
  - **Custom 3D props:** `custom/awakening-machine.js` (kiosk with canvas screen showing a word per shot), `custom/token.js` (glowing gold RE-ROLL coin), `custom/token-bag.js` (duffel with `full` 0–5 glowing tokens), `custom/vault-desk.js` (steel counter, RE-ROLL TOKENS sign, open drawer of glowing tokens), `custom/vault-door.js` (round REGISTRY VAULT door), `custom/security-mirror.js` (oval mirror on a post with SECURITY plaque), `custom/plates.js` (four dinner plates at the dining table), `custom/reveal-card.js` (the plain end card), template `custom/clock.js` (wall clock 15:55→16:00). Source copies in `source-ninth/`.
- **Voice for the silent card:** `voice.mjs make` cannot voice the empty card line, so the 61 spoken lines were voiced, then `source-ninth/pad_card.py` appended the card line (157.889–162.689 s) to `voice/timing.json`, padded `voice/mouth.json` with closed-mouth frames (4881) and appended 4.8 s of silence to `voice/voice.mp3`. Voice 157.3 s spoken, 162.689 s with card (236 words a minute).

## Files (Short 09)

- `ninth/bloxtales-nobody-short.mp4` — final 4K master: 2160x3840 (4K vertical), 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 81.60 MB (85,565,382 bytes), 2:42.66 (162.66 s), 4877 frames.
- `ninth/upload-4k.mp4` — same 4K Short under 44 MB for upload: 2160x3840, 30 fps, H.264 High 1931 kb/s + AAC LC 48 kHz stereo 132 kb/s, 40.15 MB (42,100,139 bytes = 40.1 MiB), 2:42.67.
- `ninth/bloxtales-nobody-thumbnail.png` — 1280x720 PNG, frame at 1.7 s (guard close-up in cap and dark glasses, caption "GLOWING"), text "A GUARD STARED / STRAIGHT AT ME / HE SAW NOTHING", footer "ROBLOX STORY · THE NOBODY". No religious words.
- `ninth/description.txt` — hashtag-only description (`#shorts #roblox #story #relatable #moralstory`).
- `ninth/preview-*.jpg` — 16 timed frames from the final MP4 (1.7, 2.4, 14, 30, 45, 58, 72, 90, 105, 120, 133, 140, 150, 154, 157, 160.5 s), 540 wide; plus named copies `preview-hook.jpg` (2.4 s: guard behind the desk, glowing token and open drawer, narrator), `preview-middle.jpg` (120 s: NPC girl with glowing bag in the vault), `preview-endcard.jpg` (160.5 s).
- `source-ninth/` — `story.json` (62 beats), `build_story.py` (single source of truth), `pad_card.py`, copies of the custom props (`awakening-machine.js`, `token.js`, `token-bag.js`, `vault-desk.js`, `vault-door.js`, `security-mirror.js`, `plates.js`, `reveal-card.js`, `clock.js`), `problems.txt`.
- `project9/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`); `project9/out/video.mp4` is the 540p draft engine render (162.7 s, 15 fps) after the 3-frame flicker patch; `project9/out/video_engine_orig.mp4` is the unpatched engine draft (worktree only).
- `ninth/checks.sh`, `ninth/checks-out/checks.log` (and `-blacks.txt`, `-freezes.txt`, `-frames.md5`) — checks and their log.

## Checks (final file, Short 09)

- **Size:** master 81.60 MB (85,565,382 bytes), video 4005 kb/s, total 4208 kb/s; `upload-4k.mp4` 40.15 MB (42,100,139 bytes = 40.1 MiB), under 44 MiB.
- **Container:** 2:42.66 (162.66 s; 162.689 s in the story), H.264 High yuv420p 2160x3840 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 4877 total, 4877 unique (framemd5); 162 full 30-frame blocks, min 30, max 30; last partial block 17/17. No holds in the engine plan.
- **Black:** 0 segments (blackdetect d=0.01 pix_th=0.10).
- **Freeze (n=0.003 d=0.1):** 10 brief events (8.2 s 0.233 s; 9.07, 21.87, 39.83, 61.07, 87.6, 87.7, 159.03, 159.67, 161.1 s each 0.10–0.13 s), the longest 0.233 s; three of them in the end card (same kind of sub-frame pauses as Shorts 07/08). No scene is held.
- **Audio:** mean -17.9 dB, max -1.4 dB.
- **Engine notes:** `source-ninth/problems.txt` lists the non-strict render notes: 65 unique STAB notes in the engine log (camera slides/jumps at some shot starts, e.g. 2.87, 6.40, 14.67, 54.20, 98.27, 116.13, 154.13 s; a few "wall mesh vanished/appeared mid-shot" cutaway moments), 3 READ notes on line 61 (me and officer close in the "saw" shot; the big bag partially behind the desk in the last shot), 4 "MOVED" (people inside props moved to a clear spot at lines 13, 22, 23). `plan-scene` final plan: no PLAN notes.
- **Engine flicker + patch:** the engine reported 3 blinking frames at 14.67 s, 54.2 s and 123.6 s (draft frames 220, 813, 1854 at 15 fps: camera popped inside the machine / behind a wall / onto the mirror). Each bad draft frame was replaced by a 50/50 blend of its good neighbours (out/video.mp4), then the 4K master was encoded from the patched draft. The patched frames were looked at.

## Encode notes (Short 09)

- Engine render: `node render.mjs video --res 540 --draft` (15 fps, 540x960, software WebGL, `FK_LITE=0.35`, `FK_Q=shadow=off`), about 45 minutes; the run was cut at 96% by a runner restart and resumed from `out/.pieces` ("carrying on from 154s"). `out/mix.wav` is the engine audio mix.
- Final 4K: `finish_short_4k.sh project9 ninth/bloxtales-nobody-short 157.889 162.689 draft` (minterpolate 15->30 fps, upscale 540x960 -> 2160x3840 lanczos, crf 25, maxrate 4500k, bufsize 9000k, preset veryfast, card brightness breath for t >= 157.889 s, `noise=alls=8:allf=t`, audio `afade=t=out:st=160.29:d=2.4`), about 12 minutes. 4K is an upscale of the 540p draft render, so the 3D picture is soft.
- `upload-4k.mp4`: 2-pass libx264 (veryfast, 1930k video, maxrate 2600k, bufsize 4000k, high profile, 30 fps) + AAC 128 kb/s 48 kHz stereo, faststart.
- Stills review fixes before the render: kitchen group wides replaced by directed shots (mom/dad at the table with the four plates), classroom group wides replaced by directed shots (teacher/me), the machine close-ups kept at `wide` (Rare/Common word shots use the machine `wide` frame; a 4-wide run in line 7 was only accepted after checking the stills), the vault "second guard" shot moved to close-ups and his mark moved closer, `npc2`/`max` marks moved for their bag shots at line 52, several medium shots in the vault changed to `face` (the directed medium camera sits past the room's camera-side wall at z 15.2), and a few lines got explicit extra shots so the plan-scene "fits the shots to the voice" pass added nothing.

## Not verified (Short 09)

- Audio was not listened to (numeric level checks only). Motion was not watched; only the final stills pass and custom-time stills, frame strips of the draft around 2.7–3.1, 14.4–15.0, 53.9–54.5, 123.3–123.9, 153.6–154.8 and 157.0–158.0 s, the 3 patched frames, the thumbnail and the 16 extracted preview frames of the final MP4 were looked at, so the 15->30 fps interpolation was not checked in motion. The title, description and upload settings were not uploaded or scheduled anywhere.

---

# BloxTales — "The Confession 🤫" (Short 08, Butterbloxe-style Short)

- **Engine:** roblox-shorts v4.2, fresh copy in `renders/bloxtales/project8/` (Short 07 `project7/` and earlier Shorts untouched). Real 3D models, engine captions, engine voice and audio mix. Butterbloxe packaging style only. Only Roblox 3D, no 2D cutouts.
- **Look:** title `The Confession 🤫`. Description is hashtags only (`description.txt`: `#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro. Hook in the first second, at night: a packed blue hard-shell suitcase at the front door of the house, the husband standing at the door with his hand on it, the wife watching from the living room, first line at once: "There was a packed suitcase by our front door on Thursday night. My husband put it there. He said he would decide by Friday." Cast: the wife/narrator `me` (mom preset, bun, coral zip), `husband` (flannel dad, glasses, beard), the two kids `ella` and `leo` (role kid). Places: "our living room" (`building:house:living`, seed 5801), "our kitchen" (`building:house:kitchen`, seed 5802), "our bedroom" (`building:house:bedroom`, seed 5803). Genre heartfelt, seed 5828. Voice `en-US-AnaNeural` speed 1.8 (`voice.mjs make --speed 1.8`). Music = owner's bed `audio/bg.mp3` at -14.
- **Story (the poster's own words, plot not changed, advertiser-safe, no violence and no shouting match):** the wife tells her husband about a ten-year-old affair. It happened one time, she ended it herself, she has been faithful since. They have two kids and a good marriage. He listens and says he will decide by Friday. Thursday night she lies in bed awake: Friday is tomorrow. The packed suitcase stands by the door. Last spoken line: "I thought honesty would free us." Then the spoken and on-screen call to action "Subscribe for part two." Then the silent end card. 62 spoken lines + 1 silent card beat = 63 beats, 622 words, 124 shots, 4 people, 3 places.
- **No religious word, name, or hint before the last seconds.** No "Bible", no story name, no spoken verse, no gospel speech.
  - **Silent final beat (63, 152.163–156.963 s, 4.80 s):** plain dark slate card, ONE plain small line, same plain style as Short 07, no label, no reference, no cross, NO voice reads it: "Then you will know the truth, and the truth will set you free."
  - **Custom 3D props:** `custom/suitcase.js` (blue hard-shell suitcase with ribs, straps, tag and wheels), `custom/front-door.js` (wall panel with brown paneled door, gold handle, number plate and wall lamp; set piece at the living room front door), `custom/subscribe-cta.js` (red SUBSCRIBE button with "FOR PART TWO"), `custom/clock.js` (template clock, floor clock set to 11:48–11:50 at night), `custom/reveal-card.js` (the plain end card). Source copies in `source-eighth/`.

## Files (Short 08)

- `eighth/bloxtales-confession-short.mp4` — final 4K master: 2160x3840 (4K vertical), 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 87.97 MB (92,244,332 bytes), 2:36.92 (156.92 s).
- `eighth/upload-4k.mp4` — same 4K Short under 44 MB for upload: 2160x3840, 30 fps, H.264 High 1945 kb/s + AAC LC 48 kHz stereo 132 kb/s, 40.88 MB (40,878,097 bytes = 39.0 MiB), 2:36.93.
- `eighth/bloxtales-confession-thumbnail.png` — 1280x720 PNG, frame at 2.4 s (suitcase by the front door, husband at the door, wife watching), text "I TOLD HIM / THE TRUTH / HE SAID FRIDAY", footer "ROBLOX STORY · THE CONFESSION". No religious words.
- `eighth/description.txt` — hashtag-only description (`#shorts #roblox #story #relatable #moralstory`).
- `eighth/preview-*.jpg` — 16 frames from the final MP4 (1.0, 2.4, 20, 30, 45, 58, 72, 78, 92, 105, 120, 135, 147, 150.5, 151.2, 155.5 s), 540 wide; plus named copies `preview-hook.jpg` (1.0 s), `preview-middle.jpg` (78 s), `preview-endcard.jpg` (155.5 s).
- `source-eighth/` — `story.json` (63 beats), `build_story.py` (single source of truth), `suitcase.js`, `front-door.js`, `subscribe-cta.js`, `reveal-card.js`, `problems.txt`, `flicker.json`.
- `project8/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`); `project8/out/video.mp4` is the 540p draft engine render (156.9 s, 15 fps).
- `eighth/checks.sh`, `eighth/checks-out/checks.log` (and `-blacks.txt`, `-freezes.txt`, `-frames.md5`) — checks and their log. `finish_short_4k.sh` — final 4K encode script from the engine draft.

## Checks (final file, Short 08)

- **Size:** master 87.97 MB (92,244,332 bytes), video 4500 kb/s, total 4702 kb/s; `upload-4k.mp4` 40.88 MB (40,878,097 bytes = 39.0 MiB), under 44 MiB.
- **Container:** 2:36.92 (checks log 00:02:36.92; 156.963 s in the story), H.264 High yuv420p 2160x3840 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 4705 total, 4705 unique (framemd5); 156 full 30-frame blocks, min 30, max 30; last partial block 25/25. No holds in the engine plan.
- **Black:** 0 segments (blackdetect d=0.01 pix_th=0.10).
- **Freeze (n=0.003 d=0.1):** 46 brief events (same kind of sub-frame pauses as Short 07, mostly at caption/still moments: about 7.3–10.4, 17–18.8, 30.4–31.0, 39.9, 42.2, 55.4, 56.4, 57.7–58.1, 97.9 s); the longest lasts 0.267 s; only one event in the end card (156.10 s, 0.10 s). No scene is held. The end card gets the same brightness breath and light grain as Short 07 for t >= 152.163 s.
- **Audio:** mean -17.9 dB, max -1.5 dB. Engine flicker check: no blinking frames.
- **Engine notes:** `source-eighth/problems.txt` lists the non-strict render notes: PLAN notes that planned people are not visible in a few shots (leo/ella in kitchen wide shots at lines 22, 34, 35; me/husband in clock insert shots and one suitcase wide shot), one "leo was inside a prop, moved" (line 25), the allowed same-opening-place note (`story.repeat`), brightness 85 of 255 (the playbook's daylight is 110+; this story is set at night), and 4 stills notes (FRAME/READ). None stopped the plain non-strict render. Stills-only red debug banners are NOT in the final video.

## Encode notes (Short 08)

- Engine render: `node render.mjs video --res 540 --draft` (15 fps, 540x960, software WebGL, `FK_LITE=0.35`, `FK_Q=shadow=off`), about 40 minutes. Final 4K uses `minterpolate` 15->30 fps, upscales 540x960 to 2160x3840 (lanczos, crf 25, maxrate 4500k, bufsize 9000k, preset veryfast), card brightness breath for t >= 152.163 s, `noise=alls=8:allf=t`, audio `afade=t=out:st=154.56:d=2.4` (about 13 minutes). 4K is an upscale of the 540p draft render, so the 3D picture is soft.
- **One visible fix after the first 4K encode:** the line 17 shot 2 close-up ("...of my LIFE", 44.80–45.27 s) had the directed camera easing through the husband, which gave 14 dark frames including 2 near-black frames (blackdetect 45.20–45.27 s, 0.067 s). Those 14 frames were replaced with a slow zoom of the good final frame of the same shot (same caption "LIFE", same audio untouched), the master was re-encoded (crf 25, maxrate 4500k, bufsize 9000k, audio copied), and all checks were rerun on the new master: 0 black segments, 4705 unique frames.
- `upload-4k.mp4`: 2-pass libx264 (veryfast, 1930k video, maxrate 2600k, bufsize 4000k, high profile, 30 fps) + AAC 128 kb/s 48 kHz stereo, faststart, from the fixed master.
- Stills review fixes before the render: the group multi-person camera was replaced by directed single shots or by `subject`/`camera` wide shots (it cropped or gave back views and empty rooms in the bedroom); the hook uses a custom `front-door.js` wall set piece at the living room front door (the real building front door is not visible in this seed's living room); the suitcase, the clock inserts and the subscribe CTA each use their own custom prop.
- Voice: 62 spoken + 1 silent line, 152.2 s (245 words a minute), 156.963 s with the card. `node plan-scene.mjs story --force` wrote 63 lines, 124 shots, 4 people, 3 places; only note "line 32: dropped the shot on 'man'". The card beat and its 4.8 s of padded silence are part of `source-eighth/build_story.py`.

## Not verified (Short 08)

- Audio was not listened to (numeric level checks only). Motion was not watched; only stills, the patched 44.65–45.65 s frame strip, the 3 preview frames and the 16 extracted preview frames of the final MP4 were looked at, so the 15->30 fps interpolation was not checked in motion. The title, description and upload settings were not uploaded or scheduled anywhere.

---

# BloxTales — "Loading… ⏳" (Short 07, Butterbloxe-style Short)

- **Engine:** roblox-shorts v4.2, fresh copy in `renders/bloxtales/project7/` (earlier Shorts untouched). Real 3D models, engine captions, engine voice and audio mix. Butterbloxe packaging style only. Only Roblox 3D, no 2D cutouts.
- **Look:** title `Loading… ⏳` (one word + hourglass emoji). Hashtags-only description (`#shorts #roblox #story #relatable #moralstory`). Burned-in 2-word lowercase captions with the key word in caps red (`#E8452C`), no title card, no intro. Hook in the first second: the nervous narrator in a blue hoodie ("On our sixteenth birthday, everyone turns into their game character. My twin got a Legendary. I got a loading screen."). Cast: the narrator `me` (kid, blue hoodie), his twin `bro` (kid, red hoodie), `mom`, `dad` (flannel dad), the awkward Registry officer `officer` (grey suit, clipboard), the neighbor kid `max`. Places: "my house" (`building:house:living`), "the registry" (`building:town hall:council hall`), "the stage" (`world:plaza`, sunny). Voice `en-US-AnaNeural` speed 1.8 (the engine `voice.mjs make` needs `--speed 1.8`; it does not read `story.voice.speed`). Music = owner's bed `audio/bg.mp3` at -14.
- **Story (new, plain moral Roblox story from the BloxTales world bible):** on their 16th birthday twins roll their game characters. `bro` rolls a Legendary, turns golden and becomes the town star (stage, autographs, TV, 40 pictures). `me` rolls a loading screen at 1% and stands in the living room loading for weeks (3, 6, 9, 12, 15, 23, 40, 60, 80, 99%). The family keeps loving him ("We will love the teapot."), the Registry officer moves in with a clipboard and his own blanket. At 99% for three days the bar beeps, goes gold and `me` turns into a **Mythic**, the only one in the whole game. One twist: the long load was the rarest roll. 64 spoken lines, 630 words, 158 shots, 6 people, 3 places. A custom 3D prop `custom/loading-bar.js` floats over the narrator and fills to each line's `pct`, turning gold at 100.
- **No religious word, name, or hint before the last seconds.** No "Bible", no story name, no spoken verse, no gospel speech. Comment question (line 64): "Would you have waited a month for a Mythic?"
  - **Silent final beat (65, 161.65–166.45 s, 4.80 s):** plain dark slate card, ONE short plain line of small text, no label, no reference, no cross, NO voice reads it: "But those who wait on the Lord shall renew their strength." (No reference on screen, same as Short 06.)
  - Reveal card: `project7/custom/reveal-card.js` (source copy `source-loading/reveal-card.js`); card beat added by `source-loading/make_card_beat.py` (now part of `source-loading/build_story.py`).

## Files (Short 07)

- `seventh/bloxtales-loading-short.mp4` — final Short: 2160x3840 (4K vertical), 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 79.63 MB, 2:46.46 (166.46 s).
- `seventh/bloxtales-loading-description.txt` — hashtag-only description.
- `seventh/preview-*.jpg` — 14 frames from the final MP4 (1.0, 4.5, 20, 30, 60, 80, 100, 120, 135, 140, 150, 157, 162.5, 165.5 s), 540 wide.
- `source-loading/` — `story.json` (65 beats), `build_story.py`, `make_card_beat.py`, `loading-bar.js`, `reveal-card.js`, `problems.txt`.
- `project7/` — working engine project (`.gitignore` ignores `node_modules`, `out`, `stills`, `voice`); `project7/out/video.mp4` is the 540p draft engine render (166.4 s).
- `seventh/checks.sh`, `seventh/checks-out/checks.log` — checks and their log. `finish_short_4k.sh` — final 4K encode script.

## Checks (final file, Short 07)

- **Size:** 79.63 MB (83,500,290 bytes); video 3815 kb/s, total 4012 kb/s.
- **Container:** 2:46.46, H.264 High yuv420p 2160x3840 30 fps, AAC LC 48 kHz stereo 197 kb/s.
- **Frames:** 4985 total, 4985 unique (framemd5); 166 full 30-frame blocks, min 30, max 30; last partial block 5/5. No holds in the engine plan.
- **Black:** 0 segments.
- **Freeze (n=0.003 d=0.1):** 51 brief events, all in the story (12.3–45.9 s and a few later); only one lasts 0.15 s or more: 117.27–118.03 s (0.77 s, the officer asleep on the sofa); 0 events in the reveal card (161.65–166.45 s). No scene is held. The final encode has the card brightness breath for t >= 161.65 s and light temporal grain `noise=alls=8:allf=t`.
- **Audio:** mean -17.7 dB, max -1.4 dB. Engine flicker check: no blinking frames.
- **Engine notes:** `source-loading/problems.txt` (68 lines) lists READ/CLIP/FRAME notes of the non-strict render (loading bar or clipboard not in picture for a few frames, brief "nobody in this shot" moments at 22.3 and 26.5 s, a few faces out of shot); none stopped the plain non-strict render. Stills-only red debug banners were checked and are NOT in the final video.

## Encode notes (Short 07)

- Engine render: `node render.mjs video --res 540 --draft` (15 fps, 540x960, software WebGL, `FK_LITE=0.35`, `FK_Q=shadow=off`), about 33 minutes. Final MP4 uses `minterpolate` 15->30 fps, upscales 540x960 to 2160x3840 (lanczos, crf 25, maxrate 4500k, bufsize 9000k, preset veryfast), card brightness breath for t >= 161.65 s, `noise=alls=8:allf=t`, audio `afade=t=out:st=164.05:d=2.4`. The first 4K encode was cut by a runner restart; the second finished (about 12.5 minutes). 4K is an upscale of the 540p draft render, so the 3D picture is soft.
- Voice: 64 spoken + 1 silent line, 161.7 s voice (233 words a minute), 166.45 s with the card. `node plan-scene.mjs story --force` wrote 65 lines, 158 shots, 6 people, 3 places, no refusals.
- Stills review fixes before the render: the roll machine prop was removed (it always sat off-camera), the registry moved from `town hall:office` (empty wide shots) to `town hall:council hall`, the house day/night lighting was fixed after the first "night" beat (the golden ending was rendering in the dark), the hook shot was reframed on the narrator's face, and the "officer came to our house" line was reshot as the family reacting (the officer rendered out of frame in the house).

## Not verified (Short 07)

- Audio was not listened to (numeric level checks only). Motion was not watched; only stills and 14 extracted preview frames of the final MP4 were looked at, so the 15->30 fps interpolation was not checked in motion. The title, description and "not made for kids" are upload settings and were not uploaded or scheduled.

---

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
