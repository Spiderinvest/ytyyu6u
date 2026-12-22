# What If Lab — Shorts

Channel: What If Lab (YouTube `UC6aaP8Vy7rZXhiV2i3H9M6w`, handle `@WhatIfLab-q3x`, determining396@gmail.com).
Format: every Short asks one bold "what if" question and answers it with a real test shown in hand-made 3D. One idea on screen at a time, numbers in plain words, a one-line finding at the end, and a rewatch detail.

Engine: own project copy in `project/` (Remotion + Three.js, same low-poly studio engine as the repo's other 3D channels), fonts Alfa Slab One + Barlow Condensed (OFL) in `project/public/fonts/`. `project/node_modules`, `.venv` and `models` are local symlinks to the installed engine and are not committed.

---

## Short 01 — "What if the Moon was 10 km above Earth?" (Real Test 01)

- **Deliverables in `short01/`:**
  - `whatiflab-short-01-moon.mp4` — 4K vertical master, clean: 2160x3840, 30 fps, H.264 High yuv420p + AAC LC 48 kHz stereo, **45.00 s, 1350 frames**, 76.58 MB (80,298,569 bytes). Rendered at a 1080x1920 WebGL canvas, upscaled to 2160x3840 per frame by the browser and encoded as the 2160x3840 master.
  - `whatiflab-short-01-moon-1080.mp4` — 1080x1920 web copy for upload: 30 fps, H.264 High + AAC 160k, 45.00 s, 1350 frames, **17.29 MB** (under 40 MB).
  - `whatiflab-short-01-moon-thumbnail.png` — 1280x720 thumbnail (frame at 5.6 s + title block).
  - `whatiflab-short-01-moon-cover.png` — 1080x1920 cover (frame at 44.9 s + title).
  - `title.txt`, `description.txt`, `checks.txt`, `preview/` (18 stills from the final web copy + `sheet.jpg`, `hook.jpg`, `middle.jpg`, `end.jpg`).
- **Source:** `source1/` holds the exact source of this short (`scenes.js`, `Captions.jsx`, `script.json`, `timeline.json`, `levels.json`, `make_script.py`, `build_audio.py`, `render_chunks1.sh`, `assemble1.sh`, `checks.sh`, `make_art.py`); live copies are in `project/src/videos/whatif1/`, `project/src/Captions.jsx` and `project/tools/`. `make_art.py` and `checks.sh` are in this folder; `checks-out/` holds the check logs.

### The test (one continuous 3D coastal take, no cuts, no holds)

All six shots use the same `coast` scene (cliff yard, house, person in yellow raincoat and bucket hat for scale, pines, fence, wooden "?" yard sign, sea, sky, huge Moon) with global time `T = T0 + t`, so shot boundaries are invisible.

| Time | Shot | On screen (one text idea at a time) | Action |
|---|---|---|---|
| 0.0–6.0 s | hook | "What if the Moon was 10 km above Earth?" (first 5 s) | Moon fills the sky, house and person below, person points up |
| 6.0–12.0 s | gap | "Gap: 10 km" → "Centre to centre: 8,118 km" | Moon slowly turns; sea and clouds move |
| 12.0–19.2 s | roche | "Roche limit: 9,500 km" → "8,118 km is inside it" | orange cracks spread over the Moon, first quake at 13.0 s, ground cracks, dust, person braces |
| 19.2–27.2 s | break | "Tidal pull: 2.6 m/s²" → "Moon's own gravity: 1.6 m/s²" | Moon bursts at 20.5 s into rock chunks with an orange flash; rocks fall into the sea (splashes); person covers head |
| 27.2–36.2 s | sea | "Ocean tide: about 38 km" → "Moon's pull on you: 0.7% of gravity" | sea rises from 20.8 s, big swell crest, flood reaches the house island; chunks stream across the sky |
| 36.2–45.0 s | ring | finding: "At 10 km, the Moon can't stay a Moon. It breaks into a ring." then "What If Lab" | debris settles into a giant "?" in the sky; a last pebble falls and bonks the yard "?" sign |

- **Physics behind the numbers:** Earth radius 6,371 km, Moon radius 1,737 km, gap 10 km → centre-to-centre 8,118 km. Moon's pull at that distance: GM_M/d² = 0.0744 m/s² = 0.7% of Earth's gravity (a person would not float). Rigid-body Roche limit: 1.26 R_E (ρ_E/ρ_M)^(1/3) ≈ 9,479 km (shown as 9,500 km); fluid limit ≈ 18,356 km. 8,118 km is inside even the rigid limit. Tidal acceleration across the Moon: 2 G M_E R_M / d³ ≈ 2.59 m/s² (shown 2.6), against the Moon's own surface gravity 1.62 m/s² (shown 1.6) → the Moon is pulled apart. Equilibrium ocean tide: (M_M/M_E)(R_E/d)³ R_E ≈ 38 km (shown "about 38 km"). If simply placed at rest, the Moon would also fall the 10 km gap in about 55 s; the short compresses time and shows the Roche break-up and the flooding as the finding.
- **Audio:** voice `am_michael` (Kokoro, rate 0, no captions), original generated score (moods wonder → mystery → uneasy → tense → dread → wonder), generated sea ambience, and matched SFX: whoosh (title), ticks (each number card), cracks/rumble (Moon cracks and quake), riser + explosion (break), whooshes + splashes timed to the falling rocks at 22.7, 24.3, 25.7, 27.1, 29.0, 30.5, 32.3, 33.9, 36.0, 38.1 s, thud/crack when the pebble hits the sign at 41.35 s, sparkle on the signature. Voice sits 11.0 dB over the rest.
- **Channel signature / rewatch loop:** a wooden hand-painted "?" sign stands in the yard from the first frame (channel mark); at the end the shattered Moon's debris ring settles into a giant "?" in the sky, and a pebble falls and bonks the yard "?" sign (the pebble then rests by the post). Also ends on "What If Lab".
- **No religion, no story, no verse, no game links, no AI wording on screen or in the description.**

### Checks (`short01/checks.txt`, `checks-out/`)

Both files:
- **Resolution:** master 2160x3840 PASS, web 1080x1920 PASS. 30 fps, 45.00 s.
- **Frame count:** 1350 PASS; **unique frames:** 1350 of 1350 PASS; 45 full 30-frame blocks, min 30, max 30; partial last block 0.
- **Black frames (d=0.01 pix_th=0.10):** 0 segments. **Freeze (n=0.003 d=0.1):** 0 events.
- **Audio:** master mean -17.1 dB / max -4.1 dB, -14.2 LUFS, LRA 2.5 LU, peak -4.0 dBFS; web mean -17.2 dB / max -4.3 dB.
- **Web copy size:** 17.29 MB PASS (under 40 MB). **Master:** 76.58 MB.
- Stills looked at: `short01/preview/hook.jpg` (0.5 s), `middle.jpg` (23.0 s), `end.jpg` (44.9 s), `sheet.jpg` (18 frames), plus the thumbnail and cover.
