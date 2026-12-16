# Mind Battles — Episode 01

## Title
**1 vs 450: He Soaked His Own Stage and Won**

## Story (neutral names, no Bible words before the reveal)
One man, Eli, faces a crowd of 450 in the arena. Both sides must light their own stage. The 450 shout all morning and nothing happens. Eli smiles: "Shout louder. Maybe he is asleep." They rush him; he dodges and blocks. Then Eli rebuilds his stage with **twelve stones**, and has **twelve jars** of water poured over it until the trench is full. He looks up. Fire falls from the sky. The crowd hits the dust: "He is the one."

## Clue (easy to miss)
Twelve stones + twelve jars of water. Payoff on the reveal card: **"Twelve stones. Twelve jars. One fire."**

## Reveal (last 6 seconds, 52.0–58.0 s)
- Story: **Elijah on Mount Carmel**
- Verse: **1 Kings 18:39** — *"The Lord, he is God."*
- Gospel: "We turn from the living God to things that cannot answer, and that is sin. Jesus took the punishment for that sin on the cross and rose again, so everyone who trusts him can know the true God."
- Question: **"Who do you think really won?"**

## Files
| What | Path |
| --- | --- |
| Final Short (1080x1920, 58 s, 30 fps, H.264 + AAC) | `renders/mindbattles/mindbattles-ep01-short.mp4` |
| Thumbnail (1280x720 PNG) | `renders/mindbattles/mindbattles-ep01-thumbnail.png` |
| Title + description (no Bible words) | `renders/mindbattles/description.md` |
| Engine (static studio + headless render page) | `renders/mindbattles/engine/` |
| Engine README | `renders/mindbattles/engine/README.md` |
| Default project | `renders/mindbattles/engine/project.json` |
| Final stills from the MP4 | `renders/mindbattles/stills/final-*.png` |
| Studio UI screenshot | `renders/mindbattles/stills/studio-ui.png` |
| Headless tools | `renders/mindbattles/{stills,render_segments,ui_check}.mjs`, `run_render.sh`, `finish.sh`, `checks.sh`, `make_thumbnail.py` |

## Video checks (ffmpeg on the final MP4)
- Container: **58.00 s**, video **h264 High, yuv420p, 1080x1920, 30 fps**, audio **AAC LC, 48 kHz stereo, 191 kb/s**.
- Black frames (`blackdetect=d=0.01:pix_th=0.10`): **0**.
- Freeze (`freezedetect=n=0.003:d=0.1`): **2 events, both 0.1 s** (55.17 s and 55.50 s on the reveal card). Longest hold **0.1 s**, not over 0.1 s.
- Unique frames (`framemd5`): **1740 / 1740**.
- Unique frames per 30-frame scene block: **58 blocks, min 30, max 30**.
- Audio level: mean **-16.7 dB**, max **-2.7 dB** (not silent, no clipping).

## Engine rebuild (what changed from the starter)
- **Real 3D fighters** instead of stick figures: articulated capsule/box characters with armor, faces, hair/beard/headband, cape, staff and horned mace, plus inverted-hull ink outlines. A 450-figure instanced crowd fills the stands.
- **Proper 3D arena**: gradient sky, moon, mountains, stone floor with emblem, two stages, trench, 12 clay jars, tiered stands, columns, banners, braziers, dust motes, shadows and rim lights.
- **Real battle actions**: `charge`, `strike`, `block`, `dodge`, `fall`, `victory`, plus `taunt`, `work`, `cast`, `pour`, `guard`, `ready`, `idle`.
- **Arena effects**: clash spark, water streams + puddle + trench glow, sky spark, fire beam + burst + shockwave + embers.
- **Camera rigs**: push, pull, orbit, orbitR, sweep, crane, crash, low, wide, track, with impact shake.
- **Broadcast overlay**: versus scoreboard, hook slam, highlighted captions, segmented progress, full reveal card with clue payoff.
- **Studio UI rebuilt**: dark broadcast look, storyboard list, beat inspector, script-to-scenes, audio score + upload, preview/scrub, JSON save/import, WAV export and in-browser MP4 export via WebCodecs.
- **No Python server**: static files only; headless cloud render uses Chrome + WebCodecs segments + ffmpeg mux.
- **Original assets only**: procedural models, textures, effects, UI and score; Three.js r187, mp4-muxer and OFL fonts are vendored.

## Notes
- No Bible words or names appear in the title, thumbnail, description, story captions or the first 52 seconds.
- The story is told straight as a contest, not as a trick or mockery; the reveal names the story and verse plainly.
- Not reused from BloxTales (Joseph, Prodigal Son, Good Samaritan, woman caught in adultery, rainbow, David and Goliath, golden calf).
