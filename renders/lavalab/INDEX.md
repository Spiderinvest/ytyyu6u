# Lava Lab (@LavaLabShorts) — Shorts 01–08 (lava experiment Shorts)

## Short 08 — "Fire Extinguisher vs Lava 🌋" (pure lava experiment Short, 4K master + 1080 upload copy)

- **Engine:** same repo LOW-POLY studio copy (`project/`), new Remotion slug `lavalab8ext` in `project/src/videos/lavalab8ext/` (source copy `source8/`). Same real 3D crater take and look as Shorts 05–07: voronoi-plate molten lava shader, crater rim terrain, sky, ridges, smoke/steam/powder, glow sparks, embers, point lights, impact flashes, bloom. Raw chunks at 540x960 composed 4x = **2160x3840**, 30 fps. No captions, no text, no title card: one text idea at a time is the spoken line only.
- **One continuous low, close take, no cuts:** 5 shots (`extinguisher` 0–10.5, `rice` 10.5–21.0, `plates` 21.0–32.0, `tyre` 32.0–44.0, `outro` 44.0–56.0 s), all the same `crater` scene with global time `T = T0 + t`. Rendered as 8 chunks of 210 frames (`tools/render_chunks8.sh`, `--gl=swangle --concurrency=4 --crf=10`), video stream concatenated, then one encode with the mixed WAV (`tools/assemble8.sh`: 4K master at 2160x3840 crf 18 maxrate 14M; 1080x1920 copy at crf 21 maxrate 3.2M, AAC 192k, faststart).
- **Title:** `Fire Extinguisher vs Lava 🌋` (one emoji). **Description:** what goes in, closing question, hashtags, then the exact AI disclosure line on its own last line. Audience: not made for kids.
- **Four new drops (nothing repeated from Shorts 01–07):**
  - 0–10.5 s — hook in the first second: a **red fire extinguisher canister** (red tank, dark valve and handles, hose with cone nozzle, cream label) is already falling at frame 0 and hits the lava at 0.62 s with a splash and fizz. It topples and vents at 1.12 s: a hard white cone of **powder blasts out** across the crater, then a **steam puff** lifts off (1.5–3.5 s), the canister scorches black, glows hot and sinks by 6.8 s.
  - 10.5–21.0 s — a **cloth bag of dry rice** falls from 10.92 s and lands at 11.55 s. It swells on the lava, then **splits open at 13.25 s**: two half shells peel apart and **84 rice grains spill out** across the lava, toast golden and char dark. At 15.25 s the lava **pops and spits** (four bursts: sparks, white-hot droplets, grains tossed up) while the grains sink away by 21.0 s.
  - 21.0–32.0 s — a **stack of 5 ceramic dinner plates** (white dishes with blue rims) drops from 21.38 s and lands at 22.0 s. The stack bounces, jolts, heats up and **cracks** (chips and dust puffs at 22.6, 23.0, 23.3 s), then at 23.6 s it **shatters into 40 shards** that fly out, land and sink one by one until ~30.5 s.
  - 32.0–44.0 s — a **car tyre** (black rubber tread ring with lugs and a steel wire bead ring) falls from 32.2 s and hits hard at 32.85 s. It lies flat, the rubber softens, glows and **curls**, then **ignites at 35.85 s**: orange flames and a thick **black smoke column** climb through the top of the frame. The rubber burns away by ~38.3 s and the **steel wire beads stay behind, glowing orange** until they sink at ~42.6 s.
  - 44.0–56.0 s — quiet lava aftermath like Short 07: slow pull-back, drifting warm embers, steam column, flowing plates. No text.
- **Audio:** human-style voice (Kokoro `am_fenrir`, rate 0, no captions) + generated score (moods tense → mystery → dread → playful → wonder) + SFX (`whoosh`, `thud`, `lava_splash`, `sizzle`, `flare`, `pop`, `crack`, `glass`, `rumble`) and `lavaroar` ambience.

### Short 08 files

- `eighth/lava-lab-short-08-4k.mp4` — 4K master: 2160x3840, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 96.07 MB (100,740,026 bytes), 56.00 s (1680 frames).
- `eighth/lava-lab-short-08.mp4` — 1080x1920 upload copy: 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 22.95 MB (24,065,826 bytes), 56.00 s (1680 frames), under 25 MB.
- `eighth/title.txt`, `eighth/description.txt` (ends with the AI disclosure line), `eighth/thumbnail.jpg` (1080x1920 frame at 1.25 s: extinguisher down, powder blast), `eighth/checks.sh`, `eighth/checks.txt`.
- `eighth/preview/` — 34 stills from the 1080 copy (`preview-*.jpg`), plus `hook.jpg` (0.35 s), `middle.jpg` (37.5 s tyre fire), `end.jpg` (55.5 s), `sheet.jpg`.
- `source8/` — `scenes.js`, `script.json`, `timeline.json`, `levels.json`, `make_script8.py`, `render_chunks8.sh`, `assemble8.sh`, `checks.sh`. `checks-out/checks8.log` — full check log. `project/out/lavalab8ext/` holds the raw 4K chunk renders and `raw_video.mp4` (ignored).

### Short 08 checks (final files)

- **4K master:** 96.07 MB; 56.00 s, H.264 High yuv420p 2160x3840 30 fps, AAC LC 48 kHz stereo 203 kb/s, faststart. Frames 1680 total, 1680 unique; 56 full 30-frame blocks, min 30, max 30. Black 0 segments. Freeze 0 events. Audio mean -17.1 dB, max -4.8 dB; ebur128 I -14.5 LUFS, LRA 6.6 LU, true peak -4.8 dBFS.
- **1080 copy:** 22.95 MB (under 25 MB); 56.00 s, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 203 kb/s, faststart. Frames 1680 total, 1680 unique; 56 full 30-frame blocks, min 30, max 30. Black 0 segments. Freeze 0 events. Same audio levels.


## Short 07 — "Butter vs Lava 🌋" (pure lava experiment Short, 4K master + 1080 upload copy)

- **Engine:** same repo LOW-POLY studio copy (`project/`), new Remotion slug `lavalab7butter` in `project/src/videos/lavalab7butter/` (source copy `source7/`). Same real 3D crater take and look as Shorts 05 and 06: voronoi-plate molten lava shader, crater rim terrain, sky, ridges, smoke/steam/fog, glow sparks, embers, point lights, impact flashes, bloom. Raw chunks at 540x960 composed 4x = **2160x3840**, 30 fps. No captions, no text, no title card: one text idea at a time is the spoken line only.
- **One continuous low, close take, no cuts:** 5 shots (`butter` 0–10.5, `dryice` 10.5–21.0, `jar` 21.0–32.0, `bag` 32.0–44.0, `outro` 44.0–56.0 s), all the same `crater` scene with global time `T = T0 + t`. Rendered as 8 chunks of 210 frames (`tools/render_chunks7.sh`, `--gl=swangle --concurrency=4 --crf=10`), video stream concatenated, then one encode with the mixed WAV (`tools/assemble7.sh`: 4K master at 2160x3840 crf 18 maxrate 14M; 1080x1920 copy at crf 21 maxrate 3.2M, AAC 192k, faststart).
- **Title:** `Butter vs Lava 🌋` (one emoji). **Description:** what goes in, closing question, hashtags, then the exact AI disclosure line on its own last line. Audience: not made for kids.
- **Four new drops (nothing repeated from Shorts 01–06):**
  - 0–10.5 s — hook in the first second: a **whole stick of butter** (pale yellow block with a cream paper band) is already falling at frame 0 and hits the lava at 0.62 s with a splash and fizz. It flattens and melts into a glossy yellow puddle by 2.4 s, then flares up: a tall yellow-orange flame column climbs off it with dark greasy smoke and yellow sparks (2.0–5.5 s, strong warm light on the crater), and the butter chars and sinks away by 6.6 s.
  - 10.5–21.0 s — a **block of dry ice** (frosty white-blue block with frost lumps) falls from 10.92 s and lands at 11.55 s. Cold white spray, then it hisses on the lava: thick white fog rolls low and wide over the pool (11.8–17.3 s), the block shakes and shrinks, then at 17.35 s it **bursts violently**: white flash, steam blast, 14 frost chunks fly up and out, sparks and a big lava ripple, and the fog thins out to 21.0 s.
  - 21.0–32.0 s — a **tipped glass jar of marshmallows** swings in at 21.0 s and pours 16 white marshmallows from 21.3 s, landing at 22.0 s onward. They bob on the lava, **puff up** bigger, turn golden, then toast and char dark with a little smoke and glow; then they sink one by one (27.2–31.5 s).
  - 32.0–44.0 s — a **brown paper bag of glass marbles** (with marbles poking out of the top) falls from 32.2 s and hits at 32.85 s with a splash; the bag flattens and sinks as 22 glossy coloured glass marbles scatter across the lava, rest, sink a little and heat up to glowing orange by ~37 s. From 38.6 s they **pop back up** as bright glowing orange blobs, arc up and trail embers, then fall back and sink until ~43 s.
  - 44.0–56.0 s — quiet lava aftermath like Short 06: slow pull-back, drifting warm embers, steam column, flowing plates. No text.
- **Audio:** human-style voice (Kokoro `am_fenrir`, rate 0, no captions) + generated score (moods tense → mystery → dread → playful → wonder) + SFX (`whoosh`, `thud`, `lava_splash`, `sizzle`, `flare`, `sparkle`, `pop`, `rumble`, `explosion`, `glass`) and `lavaroar` ambience.

### Short 07 files

- `seventh/lava-lab-short-07-4k.mp4` — 4K master: 2160x3840, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 96.12 MB (100,784,335 bytes), 56.00 s (1680 frames).
- `seventh/lava-lab-short-07.mp4` — 1080x1920 upload copy: 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 22.89 MB (23,998,431 bytes), 56.00 s (1680 frames), under 25 MB.
- `seventh/title.txt`, `seventh/description.txt` (ends with the AI disclosure line), `seventh/thumbnail.jpg` (1080x1920 frame at 3.1 s: butter flare), `seventh/checks.sh`, `seventh/checks.txt`.
- `seventh/preview/` — 29 stills from the 1080 copy (`preview-*.jpg`), plus `hook.jpg` (0.35 s), `middle.jpg` (25.4 s toasted marshmallows), `end.jpg` (55.5 s), `sheet.jpg`.
- `source7/` — `scenes.js`, `script.json`, `timeline.json`, `levels.json`, `make_script7.py`, `build_audio.py`, `music.py`, `sfx.py`, `voice.py`, `render_chunks7.sh`, `assemble7.sh`, `checks.sh`. `checks-out/checks7.log` — full check log. `project/out/lavalab7butter/` holds the raw 4K chunk renders and `raw_video.mp4` (ignored).

### Short 07 checks (final files)

- **4K master:** 96.12 MB; 56.00 s, H.264 High yuv420p 2160x3840 30 fps, AAC LC 48 kHz stereo 203 kb/s, faststart. Frames 1680 total, 1680 unique; 56 full 30-frame blocks, min 30, max 30. Black 0 segments. Freeze 0 events. Audio mean -17.2 dB, max -4.3 dB; ebur128 I -14.6 LUFS, LRA 6.9 LU, true peak -4.3 dBFS.
- **1080 copy:** 22.89 MB (under 25 MB); 56.00 s, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 203 kb/s, faststart. Frames 1680 total, 1680 unique; 56 full 30-frame blocks, min 30, max 30. Black 0 segments. Freeze 0 events. Same audio levels.


## Short 06 — "Cement vs Lava 🌋" (pure lava experiment Short, 4K master + 1080 upload copy)

- **Engine:** same repo LOW-POLY studio copy (`project/`), new Remotion slug `lavalab6cement` in `project/src/videos/lavalab6cement/` (source copy `source6/`). Same real 3D crater take and look as Short 05: voronoi-plate molten lava shader, crater rim terrain, sky, ridges, smoke/steam, glow sparks, embers, point lights, impact flashes, bloom. Raw chunks at 540x960 composed 4x = **2160x3840**, 30 fps. No captions, no text, no title card: one text idea at a time is the spoken line only. (The earlier `lavalab6` "Soda Cans vs Lava" slug from the all-channels batch is untouched.)
- **One continuous low, close take, no cuts:** 5 shots (`pour` 0–10.5, `block` 10.5–21.0, `rebar` 21.0–32.0, `cinder` 32.0–44.0, `outro` 44.0–56.0 s), all the same `crater` scene with global time `T = T0 + t`. Rendered as 8 chunks of 210 frames (`tools/render_chunks6.sh`, `--gl=swangle --concurrency=4 --crf=10`), video stream concatenated, then one encode with the mixed WAV (`tools/assemble6.sh`: 4K master at 2160x3840 crf 18 maxrate 14M; 1080x1920 copy at crf 21 maxrate 3.2M, AAC 192k, faststart).
- **Title:** `Cement vs Lava 🌋` (one emoji). **Description:** what goes in, closing question, hashtags, then the exact AI disclosure line on its own last line.
- **Four new drops (nothing repeated from Shorts 01–05):**
  - 0–10.5 s — hook in the first second: a **tipped steel bucket pours wet concrete** from frame one; the grey stream falls from 0.2 s and hits the lava at 0.62 s with a splash and fizz. The wet concrete spreads into a grey mound, sets darker, cracks at 7.2 s and sinks in 8 chunks (7.4–9.4 s) with steam.
  - 10.5–21.0 s — a **cured concrete block** (two halves with chipped corners) falls from 10.9 s and lands hard at 11.55 s. It glows orange at the base, a bright crack line runs down the front face (14.45–16.0 s), then it splits in two at 17.0 s and both halves sink slowly until 21.0 s.
  - 21.0–32.0 s — a **ribbed steel rebar rod** drops tumbling from 21.38 s and hits at 22.0 s with orange sparks. It heats red-orange, sags and bends like rubber (22.9–25.3 s), then sinks end-first at 25.6–27.6 s with a steam column.
  - 32.0–44.0 s — a **hollow two-core cinder block** (real open holes) falls from 32.2 s and hits at 32.85 s with a big splash. It **floats** and bobs; lava rises inside both holes (34.45–37.45 s) while steam shoots out; it tips over at 37.75–40.45 s and slowly sinks at 38.85–42.55 s.
  - 44.0–56.0 s — quiet lava aftermath like Short 05: slow pull-back, drifting warm embers, steam column, flowing plates. No text.
- **Audio:** human-style voice (Kokoro `am_fenrir`, rate 0, no captions) + generated score (moods tense → mystery → dread → playful → wonder) + SFX (`whoosh`, `thud`, `lava_splash`, `sizzle`, `flare`, `sparkle`, `pop`, `crack`, `rumble`) and `lavaroar` ambience.

### Short 06 files

- `sixth/lava-lab-short-06-4k.mp4` — 4K master: 2160x3840, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 96.09 MB (100,755,455 bytes), 56.00 s (1680 frames).
- `sixth/lava-lab-short-06.mp4` — 1080x1920 upload copy: 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 22.94 MB (24,052,460 bytes), 56.00 s (1680 frames), under 25 MB.
- `sixth/title.txt`, `sixth/description.txt` (ends with the AI disclosure line), `sixth/checks.sh`, `sixth/checks.txt`.
- `sixth/preview/` — 20 stills from the 1080 copy (`preview-*.jpg`), plus `hook.jpg` (0.65 s), `middle.jpg` (35.5 s floating cinder block), `end.jpg` (55.5 s), `sheet.jpg`.
- `source6/` — `scenes.js`, `script.json`, `timeline.json`, `levels.json`, `make_script6.py`, `build_audio.py`, `render_chunks6.sh`, `assemble6.sh`, `checks.sh`. `checks-out/checks6.log` — full check log. `project/out/lavalab6cement/` holds the raw 4K chunk renders and `raw_video.mp4` (ignored).

### Short 06 checks (final files)

- **4K master:** 96.09 MB; 56.00 s, H.264 High yuv420p 2160x3840 30 fps, AAC LC 48 kHz stereo 206 kb/s, faststart. Frames 1680 total, 1680 unique; 56 full 30-frame blocks, min 30, max 30. Black 0 segments. Freeze 0 events. Audio mean -17.2 dB, max -4.4 dB; ebur128 I -14.6 LUFS, LRA 6.8 LU, true peak -4.1 dBFS.
- **1080 copy:** 22.94 MB (under 25 MB); 56.00 s, H.264 High yuv420p 1080x1920 30 fps, AAC LC 48 kHz stereo 206 kb/s, faststart. Frames 1680 total, 1680 unique; 56 full 30-frame blocks, min 30, max 30. Black 0 segments. Freeze 0 events. Same audio levels.


## Short 05 — "Candy vs Lava 🌋" (pure lava experiment Short, 4K raw → clean 1080x1920 master)

- **Engine:** same repo LOW-POLY studio copy (`project/`), new Remotion slug `lavalab5` in `project/src/videos/lavalab5/` (source copy `source5/`). Same real 3D crater take: voronoi-plate molten lava shader, crater rim terrain, sky, ridges, smoke/steam, glow sparks, embers, flame tongues, point lights, impact flashes, bloom. Raw chunks rendered at 540x960 composed 4x = **2160x3840**, 30 fps; final clean master encoded down to **1080x1920**, 30 fps. No captions burned in, no text, no title card, no story, no verse, no hidden twist.
- **One continuous low, close take, no cuts:** 5 shots (`jaw` 0–10.5, `pop` 10.5–21.0, `gum` 21.0–32.0, `copper` 32.0–44.0, `outro` 44.0–56.0 s), all the same `crater` scene with global time `T = T0 + t`. Rendered as 8 chunks of 210 frames (`tools/render_chunks5.sh`, `--gl=swangle --concurrency=4 --crf=10`), video stream concatenated, then one final encode with the mixed WAV (`tools/assemble5.sh`: scale to 1080x1920, `libx264 -preset medium -crf 19 -maxrate 5.2M -bufsize 10.4M`, AAC 192k, faststart).
- **Title:** `Candy vs Lava 🌋` (one emoji). **Description:** `Drops go in. Lava does the rest. Which one would you drop in next? #lava #experiment #shortvideo`. Audio: human-style voice (Kokoro `am_fenrir`, rate 0, no captions) + generated score (moods tense → playful → mystery → dread → wonder) + SFX (`whoosh`, `thud`, `lava_splash`, `sizzle`, `flare`, `sparkle`, `pop`, `boing`, `tick`, `rumble`) and `lavaroar` ambience.
- **New drop set (nothing repeated from Shorts 01–04):**
  - 0–10.5 s — hook in the first second: a **giant rainbow jawbreaker** (swirl of pink, orange, yellow, green, blue, violet, magenta) falls into frame at 0.14 s and hits the lava at 0.62 s. Magenta and cyan sparks, sweet tinted steam, it glows hot, shrinks and sinks.
  - 10.5–21.0 s — a **pink-and-blue twin ice popsicle** with frost bands and a wooden stick hits at 11.55 s. Pink and cyan drip sparks, cold steam, it melts flat, the stick chars and burns, then it sinks.
  - 21.0–32.0 s — a tipped glass jar with a plain paper label pours **40 gumballs** (pink, cyan, lime, yellow, orange, purple, cream) from 21.49 s, first hit at 22.0 s, one every 0.105 s. They bounce high like rubber, glow, shrink and sink.
  - 32.0–44.0 s — a **big copper pipe** (two bolt-ringed flanges, centre collar, patina bands) falls tumbling and hits at 32.85 s. It glows and **green flame tongues** rise with a green light and green sparks — the new reaction, copper turning the fire green. It bends and sinks.
  - 44.0–56.0 s — quiet lava aftermath: slow pull-back, drifting warm and green-tinted embers, smoke column, flowing plates. No text.

### Short 05 files

- `fifth/lava-lab-short-05.mp4` — final clean master: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 34.39 MB (36,056,124 bytes), 56.00 s (1680 frames).
- `fifth/lava-lab-short-05-description.txt` — description text. `fifth/title.txt` — title line.
- `fifth/preview/` — 19 stills from the final MP4 (`preview-*.jpg`, 360x640), plus `hook.jpg` (0.6 s), `middle.jpg` (35.0 s copper green flame), `end.jpg` (55.8 s), `sheet.jpg`.
- `fifth/checks.sh` + `checks-out/checks5.log` — checks and log for Short 05. `project/tools/render_chunks5.sh`, `project/tools/assemble5.sh` — chunked render and final encode scripts.
- `source5/` — `scenes.js`, `script.json`, `timeline.json`, `levels.json`, `make_script.py`, `build_audio.py`, `render_chunks5.sh`, `assemble5.sh` (same as `project/src/videos/lavalab5/` and tools). `project/out/lavalab5/` holds the raw 4K chunk renders and `raw_video.mp4` (ignored).

### Short 05 checks (final file)

- **Size:** 34.39 MB (36,056,124 bytes), under 50 MB.
- **Container:** 56.00 s, H.264 High yuv420p 1080x1920 30 fps (30 tbr), AAC LC 48 kHz stereo 206 kb/s, faststart.
- **Frames:** 1680 total, 1680 unique (framemd5); 56 full 30-frame blocks, min 30, max 30, each block 30 unique frames.
- **Black (d=0.01 pix_th=0.10):** 0 segments. **Freeze (n=0.003 d=0.1):** 0 events.
- **Audio:** mean -17.2 dB, max -3.8 dB; ebur128 I -14.5 LUFS, LRA 6.7 LU, true peak -3.8 dBFS.


## Short 04 — "100 Ice Cubes vs Lava 🌋" (pure lava experiment Short, 4K)

- **Engine:** same repo LOW-POLY studio copy (`project/`), new Remotion slug `lavalab4` in `project/src/videos/lavalab4/` (source copy `source4/`). Same real 3D crater take as Short 03: voronoi-plate molten lava shader, crater rim terrain, sky, ridges, smoke/steam, glow sparks, embers, point lights, impact flashes, bloom. Internal 540x960, composed at 4x to **2160x3840**, 30 fps. No captions, no text, no title card, no voice (0 captions in the timeline; `tools/build_audio.py` now skips narration cleanly when a script has no lines). Music: generated score, moods tense → dread → wonder. SFX: `tick`, `sizzle`, `lava_splash`, `whoosh`, `rumble`, `thud`, `flare`, `pop` and `lavaroar` ambience.
- **One continuous low, close take, no cuts:** 5 shots (`cubes1` 0–14, `cubes2` 14–23, `cubes3` 23–30, `bearing` 30–40.5, `melon` 40.5–56.0 s), all the same `crater` scene with global time `T = T0 + t`. Rendered as 8 chunks of 210 frames (`tools/render_chunks4.sh`, `--gl=swangle --concurrency=4 --crf=10`), video stream concatenated, then one final encode with the mixed WAV (`libx264 -preset medium -crf 19 -maxrate 5.2M -bufsize 10.4M`, AAC 192k, faststart).
- **Title:** `100 Ice Cubes vs Lava 🌋` (one emoji). **Description:** `Drops go in. Lava does the rest. Which drop would you throw in next? #lava #experiment #shortvideo`. Not made for kids, no custom thumbnail. No story, no moral, no hidden twist, no verse or quote.
- **New drop set (nothing repeated from Shorts 01–03):**
  - 0–28 s — a tipped wooden crate pours **100 small ice cubes** into the pool one by one (one every 0.27 s, first hit at 0.74 s). Each cube drops, lands with a white flash, bobs on the lava, shrinks and melts into steam with a few cold sparks.
  - 29.7–39.4 s — a **big steel bearing** (grooved steel ball, radius 0.95) rolls in from the right rim, drops onto the lava at 32.0 s, rolls to the middle leaving an ember trail, then sits glowing and sinks at 35.5–39.2 s.
  - 40.9–45.9 s — a **whole watermelon** drops from above, hits at 41.6 s, splits open left/right at 42.7 s showing red seeded flesh, catches fire, and sinks with a steam column.
  - 46–56 s — quiet lava aftermath: slow pull-back, drifting embers, smoke column, flowing plates. No text.

### Short 04 files

- `fourth/lavalab-100-ice-cubes-short.mp4` — final Short: 2160x3840, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 36.60 MB (38,376,067 bytes), 56.00 s (1680 frames).
- `fourth/lavalab-100-ice-cubes-description.txt` — description text.
- `fourth/preview/` — 18 stills from the final MP4 (`preview-*.jpg`, 300x533), `sheet.jpg`, `last-frame.jpg`.
- `fourth/checks.sh` + `checks-out/checks4.log` — checks and log for Short 04. `project/tools/render_chunks4.sh` — chunked render script.
- `source4/` — `scenes.js`, `script.json`, `timeline.json`, `levels.json`, `build_audio.py` (same files as `project/src/videos/lavalab4/`). `project/out/lavalab4/` holds the raw chunk renders and `raw_video.mp4` (ignored).

### Short 04 checks (final file)

- **Size:** 36.60 MB (38,376,067 bytes), under 50 MB.
- **Container:** 56.00 s, H.264 High yuv420p 2160x3840 30 fps (30 tbr), AAC LC 48 kHz stereo 211 kb/s, faststart.
- **Frames:** 1680 total, 1680 unique (framemd5); 56 full 30-frame blocks, min 30, max 30, each block 30 unique frames.
- **Black (d=0.01 pix_th=0.10):** 0 segments. **Freeze (n=0.003 d=0.1):** 0 events.
- **Audio:** mean -16.9 dB, max -5.4 dB; ebur128 I -15.8 LUFS, LRA 2.9 LU, true peak -5.3 dBFS.


## Short 03 — "Fire Never Misses 🌋" (lava experiment Short, 4K)

- **Engine:** same repo LOW-POLY studio copy (`project/`), new Remotion slug `lavalab3` in `project/src/videos/lavalab3/` (source copy `source3/`). Same real 3D crater take: voronoi-plate molten lava shader, crater rim terrain, sky, ridges, smoke/steam, glow sparks, embers, flame tongues, point lights, impact flashes, bloom. Internal 540x960, composed at 4x to **2160x3840**, 30 fps. No captions burned in (`no_captions` on every shot, 0 captions in the timeline). Voice: Kokoro `am_fenrir`, rate 0. Music: generated score, moods tense → mystery → wonder. SFX: `whoosh`, `lava_splash`, `sizzle`, `flare`, `thud`, `boing`, `pop`, `rumble`, `riser`, `sparkle`.
- **One continuous take, no cuts:** every shot is the same `crater` scene with global time `T = T0 + t`; the verse text is an in-scene camera-facing plane that fades in over the same take. Rendered as 8 chunks of 210 frames (`tools/render_chunks3.sh`, `--gl=swangle --concurrency=4 --crf=10`), video stream concatenated, then one final encode with the mixed WAV (`libx264 -preset medium -crf 19 -maxrate 5.2M -bufsize 10.4M`, AAC 192k, faststart).
- **Title:** `Fire Never Misses 🌋` (one emoji). **Description:** hashtags only — `#shorts #lava #experiment #satisfying #story`.
- **NEW drop set, plain experiment language (0–31.0 s, no religious word, name, hint or church framing):**
  - 0.0–9.0 s — hook in the first second: "One: a block of ice." A jittered ice block falls from 0.3 s and hits the lava at 0.50 s with a white flash, shrinks, and goes up in steam. "It turned to steam in one second." "We dropped four things into lava heated seven times hotter."
  - 9.0–15.5 s — "Two: a heavy steel tin." A ribbed steel tin hits at 9.80 s, glows orange, folds flat and sinks. "It glowed, then folded like paper."
  - 15.5–22.5 s — "Three: a fresh red apple." An apple with stem and leaf hits at 16.55 s, hops, chars, catches fire and sinks. "It caught fire before it even sank."
  - 22.5–31.0 s — "Four: a tiny toy with a face." A small round toy with eyes, a smile and a star sticker on its belly hits at 24.00 s, bounces and wobbles, then catches fire and melts away. "It bounced, it waved, then it went up in a puff."
- **Hidden story (31.0–56.0 s, told only by picture and plain narration, revealed at the end):** the camera pulls back and seven small clay figures are sitting around the rim, facing the lava. "Wait. Look at the rim." / "The fire is coming down." / "It split apart, and stopped on every single one." Seven tongues of fire lift off the lava (from 35.8 s), arc up, separate, come down and come to rest above each figure's head; each figure lifts its head and glows warm. Quiet wonder pad, no more narration.
- **Ending (verse fades in 45.0–47.4 s, held quietly to 56.0 s over the same take, no cut, no heading):** small plain cream text, centred low: "They saw what seemed to be tongues of fire that separated and came to rest on each one of them." (Acts 2:3, words only: no reference, no label, no cross, not spoken, no gospel line, no comment question).

### Short 03 files

- `third/lavalab-fire-never-misses-short.mp4` — final Short: 2160x3840, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 36.52 MB (38,296,292 bytes), 56.00 s (1680 frames).
- `third/lavalab-fire-never-misses-description.txt` — hashtag-only description.
- `third/preview/` — 30 stills from the final MP4 (`preview-*.jpg`, 360x640), `end-crop.png` / `last-crop.png` (4K crops of the verse band), `end-small.png`, `sheet.png`.
- `third/checks.sh` + `checks-out/checks3.log` — checks and log for Short 03. `third/render_chunks3.sh` — chunked render script.
- `source3/` — `scenes.js`, `script.json`, `timeline.json`, `levels.json`, `build_audio.py` (same files as `project/src/videos/lavalab3/`). `project/tools/build_audio.py` gained an optional script `"scale"` override (Short 03 uses `"scale": 4`).
- `project/out/lavalab3/` holds the raw chunk renders and `raw_video.mp4` (ignored).

### Short 03 checks (final file)

- **Size:** 36.52 MB (38,296,292 bytes), under 50 MB.
- **Container:** 56.00 s, H.264 High yuv420p 2160x3840 30 fps (30 tbr), AAC LC 48 kHz stereo 209 kb/s, faststart.
- **Frames:** 1680 total, 1680 unique (framemd5); 56 full 30-frame blocks, min 30, max 30, each block 30 unique frames.
- **Black (d=0.01 pix_th=0.10):** 0 segments. **Freeze (n=0.003 d=0.1):** 0 events.
- **Audio:** mean -17.2 dB, max -3.0 dB; ebur128 I -14.7 LUFS, LRA 10.9 LU, true peak -3.0 dBFS.
- **Look fixes during the build:** transparent clearcoat ice material caused a full-frame teal cast in software WebGL at impact (switched to opaque MeshStandardMaterial); drop-shot cameras moved closer so the rim figures only appear in the ending; extra gentle handheld drift and slow push added during the verse so the last seconds never freeze.


## Short 01 — "Lava vs Everything 🌋"


- **Engine:** repo's own LOW-POLY studio (`renders/three-engines/_studio`, copied to `renders/lavalab/project/`), custom Three.js "cinematic" scenes in `project/src/videos/lavalab/scenes.js` (source copy `source/scenes.js`). Not roblox-shorts. Real 3D geometry: voronoi-plate molten lava shader with flow, waves and impact ripples, crater rim terrain, sky shader, distant ridges, billboard smoke/steam, glow sparks, droplets, embers and flame tongues, point lights, impact flashes and bloom. Internal 540x960, composed to 1080x1920, smooth captions, no Bayer dither.
- **Look:** one continuous crater take (no cuts) across five shots on the same `crater` scene with global time `T = params.T0 + t`, then a hard cut to a plain end card (`card` scene, `no_captions: true`). Burned-in word captions (Archivo Black, yellow highlight, bottom 72%). Voice: Kokoro `am_fenrir`, rate 0. Music: generated score, moods tense → dread → wonder. SFX: `sizzle`, `lava_splash`, `flare` one-shots and `lavaroar` ambience (added in `project/tools/sfx.py`).
- **Title:** `Lava vs Everything 🌋` (one emoji). **Description:** hashtags only — `#shorts #lava #experiment #satisfying #story`.
- **Experiment (0–32.4 s, no religious word, name, hint or church framing):**
  - 0.0–9.0 s — hook in the first second: "One: a block of ice." Ice hits lava at 0.45 s. "Gone in one second." "We dropped four things into lava heated seven times hotter."
  - 9.0–15.0 s — "Two: solid steel." Steel I-beam hits at 9.80 s. "It melted like butter."
  - 15.0–22.0 s — "Three: a whole roast dinner." Giant burger hits at 16.55 s. "Nothing left but smoke."
  - 22.0–32.4 s — "Four: something giant." Giant golden crowned statue hits at 25.00 s. "A giant golden statue." "It sank without a trace."
- **Hidden story (revealed at 32.4 s, last 23.2 s, over the crater):** "Three young men refused to bow to a giant statue." / "They were thrown into a furnace seven times hotter." / "A fourth figure walked with them." / "They came out without even a smell of smoke."
- **End card (43.8–55.6 s, last 11.8 s):** plain warm-dark card, plain text only, no cross, no "Bible" label, no religious framing.
  - **Verse:** Daniel 3:25 — "He said, 'Look! I see four men walking around in the fire, unbound and unharmed, and the fourth looks like a son of the gods.'"
  - **Gospel line (shown and spoken):** "We all deserve the fire. Jesus walked through it for us, rose again, and everyone who trusts him comes out unharmed."
  - **Comment question (shown and spoken):** "Would you bow, or would you walk into the fire?" Footer: "Y O U R   T U R N   ·   C O M M E N T".

---

## Short 02 — "Lava Never Loses 🌋" (lava experiment Short)

- **Engine:** same repo LOW-POLY studio copy (`project/`), new Remotion slug `lavalab2` in `project/src/videos/lavalab2/` (source copy `source2/`). Not roblox-shorts. Same real 3D crater take: voronoi-plate molten lava shader with flow, waves and impact ripples, crater rim terrain, sky, ridges, smoke/steam, glow sparks, droplets, embers, flame tongues, point lights, impact flashes, bloom. Internal 540x960, composed to 1080x1920, smooth captions.
- **Look:** one continuous crater take (no cuts) across five shots on the same `crater` scene with global time `T = params.T0 + t`, then a hard cut to the plain warm-dark end card (`card` scene, `no_captions: true`). Same burned-in word captions (Archivo Black, yellow highlight). Voice: Kokoro `am_fenrir`, rate 0. Music: generated score, moods tense → dread → wonder. SFX: `whoosh`, `lava_splash`, `sizzle`, `flare`, `rumble`, `explosion`.
- **Title:** `Lava Never Loses 🌋` (one emoji). **Description:** hashtags only — `#shorts #lava #experiment #satisfying #story`.
- **NEW drop set (0–46.5 s, no religious word, name, hint or church framing):**
  - 0.0–9.0 s — hook in the first second: "One: a glass bottle." A green glass bottle hits the lava at 0.50 s, tips, softens and melts. "It melted in seconds." "We dropped four things into lava heated seven times hotter."
  - 9.0–15.0 s — "Two: a brand new phone." A blue-screen phone hits at 9.80 s; the screen flickers, dies and the phone sinks. "It never turned on again."
  - 15.0–22.0 s — "Three: a whole watermelon." A whole striped watermelon hits at 16.55 s and splits open, the red flesh catches fire and sinks. "Gone in one bite."
  - 22.0–32.4 s — "Four: something giant." A giant faceted blue diamond falls from 3.0 s and hits at 25.00 s with a large pale-blue spark burst, sinks and melts. "A giant diamond." "It sank without a trace."
- **Hidden story (revealed at 32.4 s, last 27.0 s, over the crater):** "A lone man stood against 450 prophets." / "They cried to their god all day. Nothing happened." / "He poured water over his offering three times, then prayed once." / "Fire fell and burned the offering, the wood, the stones and the water."
- **End card (46.5–59.4 s, last ~13 s):** plain warm-dark card, plain text only, no cross, no "Bible" label, no religious framing.
  - **Verse:** 1 Kings 18:38 — "Then the fire of the Lord fell and burned up the sacrifice, the wood, the stones and the soil, and also licked up the water in the trench."
  - **Gospel line (shown and spoken):** "We all stand far from God. Jesus took the fire we deserved, rose again, and everyone who calls on him is answered."
  - **Comment question (shown and spoken):** "Would you wait all day for a fire that never comes, or pray once to the one who answers?" Footer: "Y O U R   T U R N   ·   C O M M E N T".

### Short 02 files

- `lavalab-lava-never-loses-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 37.36 MB, 59.43 s (1783 frames).
- `lavalab-lava-never-loses-thumbnail.png` — 1280x720 PNG, giant-diamond frame (still 00745) with text "4 NEW DROPS. NO MERCY." / "LAVA NEVER LOSES". No emoji, no religious words.
- `lavalab-lava-never-loses-description.txt` — hashtag-only description.
- `preview2/preview-*.jpg` — stills from the final MP4 (0.3, 1.1, 3.5, 9.6, 10.3, 12.0, 16.6, 17.4, 24.9, 25.4, 27.0, 33.5, 40.0, 46.5, 48.5, 53.0, 58.0 s), 270x480.
- `make_thumbnail2.py` — thumbnail builder for Short 02.
- `source2/` — `scenes.js`, `script.json`, `timeline.json`, `levels.json`, `build_audio.py`.
- `project/src/videos/lavalab2/` — Remotion files for Short 02; `project/out/lavalab2/lavalab2.mp4` is the raw Remotion render (46.2 MB, ignored).

### Short 02 checks (final file)

- **Size:** 37.36 MB (39,170,844 bytes), under 50 MB.
- **Container:** 59.43 s, H.264 High yuv420p 1080x1920 30 fps (30 tbr), AAC LC 48 kHz stereo 205 kb/s, faststart.
- **Frames:** 1783 total, 1783 unique (framemd5); 59 full 30-frame blocks, min 30, max 30; last partial block 13/13.
- **Black (d=0.01 pix_th=0.10):** 0 segments.
- **Freeze (n=0.003 d=0.1):** 0 events.
- **Audio:** mean -17.2 dB, max -4.1 dB.
- **Encode:** raw Remotion render (`npx remotion render src/index.js lavalab2 out/lavalab2/lavalab2.mp4 --gl=swangle`, ~25 min software WebGL), then one final encode with the full mixed WAV (`public/audio/lavalab2.wav`, built by `tools/build_audio.py lavalab2`: 59.4 s, 1783 frames, 87 captions, voice-over-mix 11.5 dB) using the same x264 settings as Short 01 (crf 19, maxrate 5.2M, AAC 192k, faststart). The first pass had 0 freezes and 0 black segments, so no card re-render was needed.

## Short 01 details

## Files (Short 01)

- `lavalab-lava-vs-everything-short.mp4` — final Short: 1080x1920, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, 34.60 MB, 55.60 s (1668 frames).
- `lavalab-lava-vs-everything-thumbnail.png` — 1280x720 PNG, lava-lake frame (still 01000) with text "4 DROPS. NO MERCY." / "LAVA vs EVERYTHING". No emoji, no religious words.
- `lavalab-lava-vs-everything-description.txt` — hashtag-only description.
- `preview/preview-*.jpg` — stills from the final MP4 (0.3, 1.1, 9.9, 16.6, 24.6, 25.6, 33.6, 40.0, 43.7, 44.5, 52.0 s), 540x960.
- `source/` — `script.json`, `scenes.js`, `timeline.json`, `levels.json`, `build_audio.py`, `sfx.py`, `voice.py`, `music.py`, `stills.mjs`.
- `project/` — working studio copy (`.gitignore` ignores `node_modules`, `.venv`, `models`, `public`, `.cache`, `out`, logs, `__pycache__`). `project/out/lavalab/lavalab.mp4` is the raw Remotion render (41.9 MB); `card.mp4` is the re-rendered end card (frames 1314–1667).
- `checks.sh`, `blocks.awk`, `checks-out/checks.log` — checks and their log. `checks.sh` now loops over both Shorts and writes `checks-out/checks2.log` (run: `bash checks.sh > checks-out/checks2.log`).
- `env.sh` — `LD_LIBRARY_PATH` for headless Chrome on this VM.
- `make_thumbnail.py` — thumbnail builder (Pillow from `.pydeps`, Anton font from `showcase/3d/fonts`).

## Checks (final file)

- **Size:** 34.60 MB (36,280,537 bytes), under 50 MB.
- **Container:** 55.60 s, H.264 High yuv420p 1080x1920 30 fps (30 tbr), AAC LC 48 kHz stereo 206 kb/s, faststart.
- **Frames:** 1668 total, 1668 unique (framemd5); 55 full 30-frame blocks, min 30, max 30; last partial block 18/18.
- **Black (d=0.01 pix_th=0.10):** 0 segments.
- **Freeze (n=0.003 d=0.1):** 0 events.
- **Audio:** mean -17.2 dB, max -4.7 dB.

## Encode notes

- Raw Remotion render: `npx remotion render src/index.js lavalab out/lavalab/lavalab.mp4 --gl=swangle` (software WebGL, no GPU; ~25 min for 1668 frames).
- The first full render had 44 freezedetect hits and a 0.1 s black fade at the end card. The `card` scene was changed (no fade veil, warmer dark background `#2b1812`, stronger push-in and drift, 200 embers, drifting warm haze, pulsing glow, gentle text float) and only the card frames were re-rendered: `npx remotion render src/index.js lavalab out/lavalab/card.mp4 --gl=swangle --frames=1314-1667` (~2.5 min).
- Final encode joins frames 0–1313 of the raw render with the 354 card frames and the full mixed WAV, then encodes once: `-filter_complex "[0:v]trim=end_frame=1314,setpts=PTS-STARTPTS[a];[1:v]trim=end_frame=354,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,setpts=N/30/TB[v]" -fps_mode passthrough -c:v libx264 -preset medium -crf 19 -maxrate 5.2M -bufsize 10.4M -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart`. No noise/dither pass (cinematic profile).
- Audio: `project/.venv/bin/python tools/build_audio.py lavalab` (Kokoro cached takes), 81 captions, voice-over-mix 11.4 dB.

## Not verified

- Audio was not listened to (numeric level checks only). The Short was not watched in motion; only stills and the extracted preview frames were looked at. Nothing uploaded or scheduled.
