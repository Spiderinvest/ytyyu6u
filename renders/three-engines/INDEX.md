# Three engines, nine channels — ACEwb batch for Dec 18 (2026-12-17)

One new Short per channel, all new stories (nothing repeated from the Dec 17 batch or the forbidden list). Same engines and look per channel as the Dec 17 nine.

**End-card rule (ACEwb):** the last ~6 s is plain text only on a dark card — verse reference, verse text, divider, comment question, "YOUR TURN · COMMENT". No story name, no "Bible" line, no cross. LOW-POLY cards add nothing else except the Blitz Arcade ad footer; Blitz Labs keeps its mint flask-bolt corner badge.

## Channels delivered (Dec 18 batch)

| Channel | Title | Engine | Files (under `renders/three-engines/`) | Verse | Length | MP4 checks |
|---|---|---|---|---|---|---|
| BloxTales | I Was Too Proud to Wash in the River and Almost Died (Roblox Story) | roblox-shorts v4.2 | `bloxtales/bloxtales-naaman-v42-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | 2 Kings 5:14 | 37.40 s | 25.7 MB, 1080x1920 30 fps, 1119/1119 unique frames, 0 freezes, 1 black event 0.033 s (fade-in frame of the verse card), audio mean -17.7 / max -1.3 dB |
| Mind Battles (Ep 03) | 300 vs 135,000: They Won With Jars and Trumpets | MindBattlesTV 3D | `mindbattles/mindbattles-ep03-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | Judges 7:22 | 46.40 s | 27.6 MB, 1080x1920 30 fps, 1392/1392 unique frames, 0 black, 3 freeze hits 0.1–0.4 s inside the verse card, audio mean -17.0 / max -2.7 dB |
| AhaPop | Why Do We Say "A Wolf in Sheep's Clothing"? | LOW-POLY-VIDEOS | `ahapop/ahapop-wolf-sheep-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | Matthew 7:15 | 53.12 s | 37.1 MB, 1080x1920 30 fps, 1593/1593 unique frames, 0 black, 0 freezes, audio mean -17.2 / max -5.0 dB |
| Sticklabs | What If a Dead Man Walked Out of His Own Tomb? | LOW-POLY-VIDEOS | `sticklabs/sticklabs-four-days-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | John 11:43-44 | 33.45 s | 23.5 MB, 1080x1920 30 fps, 1003/1003 unique frames, 0 black, 0 freezes, audio mean -17.2 / max -5.4 dB |
| HistoryCaps | The Sea Opened a Dry Road at Midnight | LOW-POLY-VIDEOS | `historycaps/historycaps-sea-road-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | Exodus 14:21 | 54.64 s | 38.1 MB, 1080x1920 30 fps, 1639/1639 unique frames, 0 black, 0 freezes, audio mean -17.2 / max -5.8 dB |
| Were They Wrong? | I Worked 12 Hours in the Sun. He Worked 1. We Got Paid the Same. | LOW-POLY-VIDEOS | `were-they-wrong/were-they-wrong-same-pay-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | Matthew 20:15 | 52.72 s | 36.9 MB, 1080x1920 30 fps, 1581/1581 unique frames, 0 black, 0 freezes, audio mean -17.2 / max -5.1 dB |
| Blitz Labs | Can You Get a Whole Game in ONE Click? | LOW-POLY-VIDEOS | `blitzlabs/blitzlabs-one-click-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | Matthew 4:9 | 41.69 s | 29.2 MB, 1080x1920 30 fps, 1249/1249 unique frames, 0 black, 0 freezes, audio mean -17.2 / max -5.5 dB; flask-bolt badge bottom-right on every frame and on the thumbnail |
| Blitzstudios (EP 04) | Can You Survive the Furnace? You Can't. | MindBattlesTV 3D | `blitzstudios/blitzstudios-furnace-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | Daniel 3:25 | 48.20 s | 29.0 MB, 1080x1920 30 fps, 1446/1446 unique frames, 0 black, 0 freezes, audio mean -16.7 / max -2.7 dB |
| Blitz Arcade | I Saved 100 Loads of Scrap. I Never Got to Spend It. (SCRAP KING) | LOW-POLY-VIDEOS | `blitzarcade/blitzarcade-never-spent-short.mp4`, `-thumbnail.png`, `description.txt`, `INDEX.md` | Luke 12:20 | 44.74 s | 31.4 MB, 1080x1920 30 fps, 1342/1342 unique frames, 0 black, 0 freezes, audio mean -17.2 / max -5.5 dB; SCRAP KING ad footer on the end card |

All nine: 1080x1920, 30 fps, 25–55 s, hook in first second, story never named before the reveal; the audience makes the connection only at the end card. Nothing uploaded or posted (Buffy uploads and schedules).

## Notes and caveats

- **LOW-POLY (six channels):** authored in `renders/three-engines/_studio/src/videos/{never-spent,wolf-sheep,four-days,sea-road,same-pay,one-click}/`; sources copied to each channel's `source/`. Retro 270x480 x4 look, Kokoro TTS narration, generated score/SFX; final encode adds the dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M). Audio was not listened to (numeric checks only). Blitz Arcade footer: "SCRAP KING · PLAY FREE AT ARCADE VAULT"; Scrap King: https://arcade-vault-rzi4mf.freebuff.site/ . Blitz Labs badge is the mint flask-bolt lab logo only.
- **Mind Battles Ep 03:** MindBattlesTV engine rebuilt to Mind Battles branding (`engine/src/{project.js,overlay.js}`, source in `mindbattles/source/`); versus bar GIDEON 300 vs MIDIAN 135K; score + SFX only (no narration), same as Ep 02. Segments in `mindbattles/parts/seg-00..03.mp4`, `audio.wav`. freezedetect finds 3 short near-static hits at 43.17–43.5 s inside the verse card; every frame still has a unique hash.
- **Blitzstudios EP 04:** rendered from a parallel copy of the engine (`mindbattles/engine_bs/`) with Blitzstudios HUD "FURNACE · EPISODE 04" and versus bar YOU 3 vs 7X FURNACE; source in `blitzstudios/source/`; segments `mindbattles/parts/bs4-00..03.mp4`, `bs_audio.wav`; score + SFX only.
- **BloxTales:** new story in `bloxtales/project/story.json` (3 places, 13 lines, 25 shots) with new `custom/reveal-card.js` and `custom/title-card.js`; free TTS voice. Title card and the first word caption ("ROTTING") overlap slightly at the top during the first second. One 0.033 s blackdetect hit at 32.57 s is the fade-in frame of the verse card. The v4.2 caption layer still shows the spoken words above the card.
- Every LOW-POLY video: 0 black segments, 0 freeze events, all frames unique, voice-over-mix ≥14.3 dB; BloxTales: 0 freezes, all frames unique.

## Previous batch (Dec 17, live Dec 17)

The nine Dec 17 Shorts remain in the same channel folders under their own file names (e.g. `bloxtales/bloxtales-axe-v42-short.mp4`, `mindbattles/mindbattles-ep02-short.mp4`, `blitzstudios/blitzstudios-floor-500-short.mp4`, ...); channel `INDEX.md`, `description.txt`, `checks.txt` and `source/` now describe the new Dec 18 Short for that channel.
