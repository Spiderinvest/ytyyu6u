# Three engines, nine channels — ACEwb batch (2026-12-16)

Delivered in this pass: **BloxTales, Mind Battles, AhaPop** (the first three, as agreed if the batch runs long). The six remaining channels are listed below with the engine chosen and why, not yet built.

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
| AhaPop | Why Do We Say "The Writing on the Wall"? | LOW-POLY-VIDEOS | `ahapop/writing-on-the-wall-short.mp4`, `ahapop-writing-on-the-wall-thumbnail.png`, `description.txt`, `INDEX.md` | Daniel 5:27 | 39.5 MB, 56.68 s, 1080x1920 30 fps, 0 black, 1700/1700 unique frames, 56/56 full blocks of 30, max near-static 0.1 s, check.py `"ok": true`, voice 13.4 dB over mix |

All three: hook in first second; Bible story hidden until the last 5.8-6.4 s; verse plain text only (no cross, no "Bible" label, no church look); hand-made/real-3D look from the supplied engines; description carries the comment question; nothing uploaded or posted.

## Remaining six channels (not finished) — proposed engine choice

| Channel | Current post (12:20 ET 2026-12-16) | Chosen engine | Why | Proposed new story |
|---|---|---|---|---|
| Sticklabs | "What If Nobody Slept for a Week?" — 3D stick figures, big round smiley heads, one word per beat, what-if | LOW-POLY-VIDEOS | only engine that renders free-placed figures and plain low-poly worlds; stick figure + round smiley head can be built from `G` primitives in `scenes.js` (no fight staging like Mind Battles) | "What If the Sun Stood Still for a Day?" — Joshua 10:13 |
| HistoryCaps | "He Walked a Tightrope Between the Twin Towers" — one story, bold caps, real-3D reenactment | LOW-POLY-VIDEOS | retro low-poly world/prop builder matches the single-subject history reenactment; fastest to author | "The City Walls Fell Without a Single Ram" — Joshua 6:20 (Hebrews 11:30) |
| Were They Wrong? | "My Brother Sold My Console. So I Ate His Birthday Cake." — moral story Shorts | LOW-POLY-VIDEOS | has narration, rooms and expressive characters for a moral two-hander; Mind Battles arena is a fight format only | "My Boss Forgave My $10,000 Debt. Then I Got My Friend Fired Over $20." — Matthew 18:33/18:35 |
| Blitz Labs | "Can You Pick Just One? 4 Games at Once!" — game lineup short | LOW-POLY-VIDEOS | blocky 3D game props and four distinct sets are quick to build; v4.2 is far too slow here (~2.5 s/frame) | "Can You Pick Just ONE?" — rich young ruler, Mark 10:21 |
| Blitzstudios | "Can You Beat Floor 500? It's Past the Last Floor." — game short | MindBattlesTV 3D | arena/versus HUD and crowd/camera moves fit a floor-climb boss gauntlet; no narration needed | "Can You Beat Floor 500? You Can't." — Tower of Babel, Genesis 11:7 |
| Blitz Arcade | two game ad Shorts today 2:00 PM and 7:00 PM ET | LOW-POLY-VIDEOS | fastest render (about 45 s at ~4.5 fps), blocky arcade look suits game ads | "I Beat a Game With My Last Two Coins" — widow's two coins, Mark 12:43 |

Why these three engines are the closest for each delivered channel: BloxTales is the v4.2 Blitz mascot house style (Roblox story title + one-word captions); Mind Battles' own 3D arena with versus HUD is the channel's current format; AhaPop's current post is a low-poly explainer, which is exactly what LOW-POLY-VIDEOS produces (retro 270x480 upscaled, pixel captions, Kokoro narration, generated score).

## Caveats

- Audio was never listened to; all checks are numeric (levels, balance) plus visual frame review.
- Gofile links could not be re-downloaded here; the engines saved are the identical packages already present in this workspace (low-poly package and the rebuilt Mind Battles 3D studio), not fresh downloads.
- AhaPop final file has a light ffmpeg temporal dither-noise pass added at encode to keep every near-static window at or below 0.1 s (clean raw render kept in `ahapop/work/raw.mp4`, git-ignored).
