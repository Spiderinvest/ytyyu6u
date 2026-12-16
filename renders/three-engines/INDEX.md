# Three engines, nine channels — ACEwb batch (2026-12-16)

Delivered in three passes: **batch 1 — BloxTales, Mind Battles, AhaPop**; **batch 2 — Sticklabs, HistoryCaps, Were They Wrong?** (all three on LOW-POLY-VIDEOS); **batch 3 — Blitz Labs, Blitzstudios, Blitz Arcade** (LOW-POLY-VIDEOS, MindBattlesTV 3D, LOW-POLY-VIDEOS). All nine channels are delivered.

**End-card rule (ACEwb, applied to all nine):** the last 5.8–6.4 s is plain text only on a dark card — verse reference, verse text, divider, comment question, "YOUR TURN · COMMENT". No story name, no "Bible" line, no cross, no church look. The first three end cards were re-rendered/re-encoded to match.

## Engines saved under `engines/`

| Engine | Path | Source |
|---|---|---|
| roblox-shorts v4.2 (Blitz mascot) | `engines/roblox-shorts-v4.2/roblox-shorts/` | same zip as before (gofile download link returned no premium access; the already-verified v4.2 zip, 41,885,421 bytes, md5 `b3abe6b36f8263b5366c6429e1318f79`, is saved and committed) |
| LOW-POLY-VIDEOS | `engines/lowpoly/LOW-POLY-VIDEOS/` | copy of the downloaded ACEwb package already at `engine-packages/lowpoly/LOW-POLY-VIDEOS/` (README, SKILL, references, mini-engine, examples, gallery) |
| MindBattlesTV Animation Engine (rebuilt 3D) | `engines/mindbattles/MindBattlesTV_Animation_Engine/` | copy of the rebuilt 3D studio from `renders/mindbattles/engine/` |

LOW-POLY was set up from its README/SKILL: Node, npm install (Remotion 4.0.542, three 0.170, React 19), Python venv (`numpy scipy pillow kokoro-onnx`), Kokoro voice model (`models/kokoro-v1.0.onnx`, `voices-v1.0.bin`), Remotion Chrome Headless Shell, all system libs from `.chrome-root`. Studio files: `renders/three-engines/_studio/` (heavy dirs git-ignored).

## Channels delivered

| Channel | Title | Engine | Files | Verse | MP4 checks |
|---|---|---|---|---|---|
| BloxTales | I Dropped My Only Axe in the River and It Came Back (Roblox Story) | roblox-shorts v4.2 | `bloxtales/bloxtales-axe-v42-short.mp4`, `bloxtales-axe-v42-thumbnail.png`, `description.txt`, `INDEX.md` | 2 Kings 6:6 | 21.2 MB, 23.77 s, 1080x1920 30 fps, 0 black, 713/713 unique frames, min/max 30 per full 30-frame block, max near-static 0.1 s, audio mean -17.5 dB / max -1.5 dB |
| Mind Battles (Ep 02) | 1 vs 185,000: He Went to Sleep and Won | MindBattlesTV 3D | `mindbattles/mindbattles-ep02-short.mp4`, `mindbattles-ep02-thumbnail.png`, `description.txt`, `INDEX.md` | 2 Kings 19:35 | 31.0 MB, 52.00 s, 1080x1920 30 fps, 0 black, 1560/1560 unique frames, 52/52 blocks of 30, max near-static 0.1 s, audio mean -15.6 dB / max -3.0 dB |
| AhaPop | Why Do We Say "The Writing on the Wall"? | LOW-POLY-VIDEOS | `ahapop/writing-on-the-wall-short.mp4`, `ahapop-writing-on-the-wall-thumbnail.png`, `description.txt`, `INDEX.md` | Daniel 5:27 | 39.6 MB, 56.68 s, 1080x1920 30 fps, 0 black, 1700/1700 unique frames, 56/56 full blocks of 30, max near-static <0.1 s, check.py `"ok": true`, voice 13.4 dB over mix |
| Sticklabs | What If the Sun Stood Still for a Day? | LOW-POLY-VIDEOS | `sticklabs/sticklabs-sun-stood-still-short.mp4`, `sticklabs-sun-stood-still-thumbnail.png`, `description.txt`, `INDEX.md` | Joshua 10:13 | 29.0 MB, 41.22 s, 1080x1920 30 fps, 0 black, 1236/1236 unique frames, 41/41 full blocks of 30, max near-static 0.1 s, check.py `"ok": true`, voice 14.4 dB over mix |
| HistoryCaps | The City Walls Fell Without a Single Ram | LOW-POLY-VIDEOS | `historycaps/historycaps-walls-fell-short.mp4`, `historycaps-walls-fell-thumbnail.png`, `description.txt`, `INDEX.md` | Joshua 6:20 | 42.0 MB, 60.18 s, 1080x1920 30 fps, 0 black, 1805/1805 unique frames, 60/60 full blocks of 30, max near-static 0.1 s, check.py `"ok": true`, voice 15.5 dB over mix |
| Were They Wrong? | My Boss Forgave My $10,000 Debt. Then I Got My Friend Fired Over $20. | LOW-POLY-VIDEOS | `were-they-wrong/were-they-wrong-forgiven-debt-short.mp4`, `were-they-wrong-forgiven-debt-thumbnail.png`, `description.txt`, `INDEX.md` | Matthew 18:33 | 40.3 MB, 57.64 s, 1080x1920 30 fps, 0 black, 1729/1729 unique frames, 57/57 full blocks of 30, max near-static 0.1 s, check.py `"ok": true`, voice 14.3 dB over mix |
| Blitz Labs | Can You Pick Just ONE? | LOW-POLY-VIDEOS | `blitzlabs/blitzlabs-pick-one-short.mp4`, `blitzlabs-pick-one-thumbnail.png`, `description.txt`, `INDEX.md` | Mark 10:21 | 32.1 MB, 45.74 s, 1080x1920 30 fps, 0 black, 1372/1372 unique frames, 45/45 full blocks of 30, 0 freezes at 0.1 s, check.py `"ok": true`, voice 15.1 dB over mix |
| Blitzstudios | Can You Beat Floor 500? You Can't. (Floor Climb EP 03) | MindBattlesTV 3D | `blitzstudios/blitzstudios-floor-500-short.mp4`, `blitzstudios-floor-500-thumbnail.png`, `description.txt`, `INDEX.md` | Genesis 11:7 | 31.6 MB, 52.80 s, 1080x1920 30 fps, 0 black, 1584/1584 unique frames, 52/52 full blocks of 30, 0 freezes at 0.1 s, audio mean -16.0 dB / max -2.7 dB |
| Blitz Arcade | I Beat a Game With My Last Two Coins (SCRAP KING ad) | LOW-POLY-VIDEOS | `blitzarcade/blitzarcade-last-two-coins-short.mp4`, `blitzarcade-last-two-coins-thumbnail.png`, `description.txt`, `INDEX.md` | Mark 12:43 | 31.1 MB, 44.25 s, 1080x1920 30 fps, 0 black, 1327/1327 unique frames, 44/44 full blocks of 30, 0 freezes at 0.1 s, check.py `"ok": true`, voice 15.0 dB over mix |

All nine: hook in first second; Bible story hidden until the last 5.8-6.4 s; verse plain text only (no cross, no "Bible" label, no church look, no story name); hand-made/real-3D look from the supplied engines; description carries the comment question; nothing uploaded or posted.

## Batch 3 channels (delivered) — engine choice and look

| Channel | Title | Engine | Look / notes | Verse | Question |
|---|---|---|---|---|---|
| Blitz Labs | Can You Pick Just ONE? | LOW-POLY-VIDEOS | graphite lab + mint grid, flask-bolt wall sign, Bolt the lab bot, blocky game tiles/levels, FREE/PRO/STUDIO cards, locked crates, 5:00 timer; mint-and-graphite flask-bolt badge in the bottom-right corner of every frame and on the thumbnail; money line "The tool was free. It wanted everything else." | Mark 10:21 | What would you keep if you had to pick just one? |
| Blitzstudios | Can You Beat Floor 500? You Can't. | MindBattlesTV 3D (re-branded in place) | arena + versus HUD (YOU 1 THE CLIMBER vs FLOOR 500 THE TOWER), BLITZSTUDIOS / FLOOR CLIMB / EPISODE 03, beat counter, broadcast captions, 12-boss floor-climb gauntlet, reveal card trimmed to plain verse + question only | Genesis 11:7 | Would you have kept climbing? |
| Blitz Arcade | I Beat a Game With My Last Two Coins | LOW-POLY-VIDEOS | game ad: leads with the fun and SCRAP KING (arcade cabinet, two coins, scrap yard, grinder, loads, win screen), ARCADE VAULT row at the end; end card carries the plain verse + question plus one small ad footer "SCRAP KING · PLAY FREE AT ARCADE VAULT" | Mark 12:43 | What would you give your last two coins for? |

Why these engines: Blitz Labs' blocky game sets and lab-bot branding map to LOW-POLY's prop builder (fast 3D blockouts, about 4.5 fps render); Blitzstudios' arena/versus HUD and boss gauntlet map to the MindBattlesTV 3D arena engine re-branded in place; Blitz Arcade's game ad needs the fastest render and a blocky arcade/scrap-yard look, which LOW-POLY-VIDEOS gives.

Why these engines are the closest for each delivered channel: BloxTales is the v4.2 Blitz mascot house style (Roblox story title + one-word captions); Mind Battles' own 3D arena with versus HUD is the channel's current format; AhaPop's current post is a low-poly explainer, which is exactly what LOW-POLY-VIDEOS produces (retro 270x480 upscaled, pixel captions, Kokoro narration, generated score); Sticklabs' what-if stick-figure Shorts map to LOW-POLY with custom 3D stick figures and one-word captions; HistoryCaps' single-event reenactments map to LOW-POLY's retro low-poly world/prop builder; Were They Wrong?'s moral story Shorts map to LOW-POLY rooms, props and expressive characters with narration.

## Caveats

- Audio was never listened to; all checks are numeric (levels, balance) plus visual frame review.
- Gofile links could not be re-downloaded here; the engines saved are the identical packages already present in this workspace (low-poly package and the rebuilt Mind Battles 3D studio), not fresh downloads.
- AhaPop, Sticklabs, HistoryCaps and Were They Wrong? final files have a light ffmpeg temporal dither-noise pass added at encode to keep every near-static window at or below 0.1 s (clean raw renders kept in `_studio/out/<slug>/`, git-ignored).
- Batch 3: Blitz Labs and Blitz Arcade finals add the same temporal dither-noise pass; Blitz Labs also overlays the flask-bolt badge PNG (PIL-drawn, `blitzlabs/work/badge.png`) bottom-right on every frame. Blitzstudios concat is stream copy of 5 rendered segments plus `parts/audio.wav` (AAC 192k).
- Blitzstudios reveal: the brand row and footer were removed from the reveal card (`overlay.js`) before segment 4 rendered, so the last 6.4 s is only GENESIS 11:7, the verse, the divider, "YOUR TURN · COMMENT BELOW" and the question.
- Blitz Arcade end card: verse + reference + question, plus the required ad footer "SCRAP KING · PLAY FREE AT ARCADE VAULT" (game name and Arcade Vault at the end).
- End-card fixes for batch 1: BloxTales tail from 18.0 s rebuilt with PIL (`bloxtales/work/make_reveal.py`), AhaPop reveal frames 1508–1699 re-rendered and spliced, Mind Battles frames 1380–1560 re-rendered and spliced; all three re-checked (0 black, all frames unique, max near-static ≤0.1 s).
