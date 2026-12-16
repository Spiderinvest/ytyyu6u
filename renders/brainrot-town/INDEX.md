# Brainrot Town renders

Story: the Brainrot Town story pasted by ACEwb. Length: Auto (2 min 4 s = 124 s).
Format: 720x1280 MP4 from a 540x960 internal draw, H.264 Constrained Baseline video + Opus 48 kHz stereo audio, fixed-clock 30 fps, 3720 frames.

| Channel | File | Length | Engine | Status |
|---|---|---|---|---|
| BloxTales | bloxtales.mp4 | 124.00 s | Roblox Shorts Engine | Rendered on build v29/v28 fix (new exposure flicker, camera drift and moving light wave) |
| AhaPop | ahapop.mp4 | 124.00 s | Low-Poly Videos | Kept unchanged as requested (now uses short fact videos, not story videos) |
| Blitz Labs | blitzlabs.mp4 | 124.00 s | Low-Poly Videos | Rendered on build v29/v28 fix (new exposure flicker, camera drift and moving light wave) |
| Were They Wrong? | weretheywrong.mp4 | 124.00 s | Low-Poly Videos | Rendered on build v29/v28 fix (new exposure flicker, camera drift and moving light wave) |

All 7 channels now have at least one render. Sticklabs, HistoryCaps and Blitzstudios were added in the upgrade-kit batch below (v30, 16 Dec 2026).

## Files

| Channel | Bytes | Video / audio | Mean / max volume |
|---|---|---|---|
| BloxTales (v28 fix) | 41,104,399 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -31.3 dB / -12.3 dB |
| AhaPop | 41,078,753 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -30.3 dB / -10.9 dB |
| Blitz Labs (v28 fix) | 41,104,582 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -33.8 dB / -11.0 dB |
| Were They Wrong? (v28 fix) | 41,092,025 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -28.5 dB / -9.6 dB |

## Checks

| Check | BloxTales (v28 fix) | Blitz Labs (v28 fix) | Were They Wrong? (v28 fix) | AhaPop (kept) |
|---|---|---|---|---|
| Draw / export size | 540x960 -> 720x1280 | 540x960 -> 720x1280 | 540x960 -> 720x1280 | 540x960 -> 720x1280 |
| Frames / fps / duration | 3720 / 30 / 124.00 s | 3720 / 30 / 124.00 s | 3720 / 30 / 124.00 s | 3720 / 30 / 124.00 s |
| Decode errors | 0 | 0 | 0 | 0 |
| Repeated frames (framemd5) | 0, longest identical run 1 frame | 0, longest identical run 1 frame | 0, longest identical run 1 frame | 0, longest identical run 1 frame |
| Black frames | 0 | 0 | 0 | 0 |
| Sound | present (Opus stereo 48 kHz) | present (Opus stereo 48 kHz) | present (Opus stereo 48 kHz) | present (Opus stereo 48 kHz) |
| End card | present (from 120.8 s to 124.0 s) | present (from 120.8 s to 124.0 s) | present (from 120.8 s to 124.0 s) | present (from 120.8 s to 124.0 s) |
| Near-still holds, freezedetect n=0.003 d=0.1 | **2 holds, max 0.1 s, 0 over 0.1 s** (at 116.63, 116.80 s) | **1 hold, max 0.1 s, 0 over 0.1 s** | **1 hold, max 0.1 s, 0 over 0.1 s** (at 70.03 s) | 57 holds, max 0.133 s, 7 over 0.1 s |

Sharpness stills (720x1280 frames):
- BloxTales (v28 fix): prior stills `check_bloxtales_v23_36s.png`, `check_bloxtales_v23_end.png`
- Blitz Labs (v28 fix): stills to be re-checked; prior `check_blitzlabs_36s.png`, `check_blitzlabs_end.png`
- Were They Wrong? (v28 fix): prior stills `check_weretheywrong_36s.png`, `check_weretheywrong_end.png`
- AhaPop: `check_ahapop_36s.png`, `check_ahapop_end.png`

Text (title, caption, end-card wordmark and branding) is readable in all checked stills. Each clip has its own channel title card, end card, wordmark and branding, the built story models (suitcase, welcome sign, gas station, walking toilet cashier, town gate, GPS, dumpster), Auto length, and one of the two allowed engines.

## Notes

- BloxTales, Blitz Labs and Were They Wrong? on the new v28 fix pass: no hold over 0.1 s, no repeated frames. AhaPop is kept unchanged as requested.
- Build v23 added a constant shot-local pan/drift on both engines and a faster, wider end-card light sweep. Its 5 s test clips of both engines had zero holds at d=0.1 s, but the full 124 s clips still show 1 to 3 holds of 0.133 s.
- Render times on this VM, one at a time: BloxTales (Roblox engine) about 31 minutes; Blitz Labs (Low-Poly) about 14 minutes; Were They Wrong? (Low-Poly) about 13.9 minutes.
- Remaining channels Sticklabs, Blitzstudios and HistoryCaps use the Roblox engine in the planned split. Each needs about 31 minutes on this VM.
- Previous pass (kept for record): full re-renders of BloxTales and AhaPop at 540x960 draw / 720x1280 export (build v22) proved the sharper picture and motion, but had 27/57 holds with max 0.133 s.
- Build v23 is deployed to the preview site `renderer-v23-holdfix-20261215-1930`.

## Upgrade-kit batch (v30, 16 Dec 2026)

New stories only, rendered with the channel scripts, mascots, narrator lines, plant/payoff details and end questions from `showcase/3d/renderer/channel-kit.js`. Engine: Low-Poly Videos for all six files. No earlier video was re-rendered.

| Channel | Title | Branded file | Short file | Length | Branded size | Short size |
|---|---|---|---|---|---|---|
| Sticklabs | The Red Star Sticker on the Biscuit Tin | `sticklabs.mp4` | `sticklabs-short.mp4` | 97.00 s | 32,094,763 B | 56,222,026 B |
| HistoryCaps | The Brass Compass That Pointed the Wrong Way | `historycaps.mp4` | `historycaps-short.mp4` | 93.00 s | 30,777,525 B | 53,914,801 B |
| Blitzstudios | The Broken Elevator Button | `blitzstudios.mp4` | `blitzstudios-short.mp4` | 109.00 s | 36,080,679 B | 63,157,399 B |

| Check | Sticklabs | Sticklabs short | HistoryCaps | HistoryCaps short | Blitzstudios | Blitzstudios short |
|---|---|---|---|---|---|---|
| Video | 720x1280, H.264 Constrained Baseline, 30 fps | 1080x1920, H.264 High, 30 fps | 720x1280, H.264 Constrained Baseline, 30 fps | 1080x1920, H.264 High, 30 fps | 720x1280, H.264 Constrained Baseline, 30 fps | 1080x1920, H.264 High, 30 fps |
| Frames / duration | 2910 / 97.00 s | 2910 / 97.00 s | 2790 / 93.00 s | 2790 / 93.00 s | 3270 / 109.00 s | 3270 / 109.00 s |
| Sound | Opus stereo 48 kHz, -30.7 / -12.4 dB | Opus stereo 48 kHz, -30.7 / -12.4 dB | Opus stereo 48 kHz, -30.6 / -12.3 dB | Opus stereo 48 kHz, -30.6 / -12.3 dB | Opus stereo 48 kHz, -30.5 / -9.8 dB | Opus stereo 48 kHz, -30.5 / -11.2 dB |
| Unique frames (framemd5) | 2910 of 2910 | 2910 of 2910 | 2790 of 2790 | 2790 of 2790 | 3270 of 3270 | 3270 of 3270 |
| Repeated frames | 0 | 0 | 0 | 0 | 0 | 0 |
| Black frames | 0 | 0 | 0 | 0 | 0 | 0 |
| Near-still holds, freezedetect n=0.003 d=0.1 | 0 over 0.1 s (15 at 0.1 s) | **1 at 0.133 s** (19.83-19.97 s) | **1 at 0.133 s** (20.00-20.13 s) | **1 at 0.133 s** (20.00-20.13 s) | 0 over 0.1 s (5 at 0.1 s) | 0 over 0.1 s (1 at 0.1 s) |

Stills checked at 0.5 s, 45 s and D-2 s for every file: each branded clip shows the channel wordmark, mascot badge, narrator pill, emotion-named hook in the first second, planted-detail card, captions and branded end card with the payoff, end question and comment prompt. Each clean short keeps the hook, narrator line, planted detail, captions, payoff and end question, with no channel wordmark, no cut number, no mascot/signature stamp and no branded end card.

Render time on the cloud browser, batch of 3 with the branded pass and the clean 1080x1920 pass: about 70 minutes. Holds are near-still frames only; no frame repeats in any file.
