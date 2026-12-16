# Brainrot Town renders

Story: the Brainrot Town story pasted by ACEwb. Length: Auto (2 min 4 s = 124 s).
Format: 720x1280 MP4 from a 540x960 internal draw, H.264 Constrained Baseline video + Opus 48 kHz stereo audio, fixed-clock 30 fps, 3720 frames.

| Channel | File | Length | Engine | Status |
|---|---|---|---|---|
| BloxTales | bloxtales.mp4 | 124.00 s | Roblox Shorts Engine | Rendered on build v29/v28 fix (new exposure flicker, camera drift and moving light wave) |
| AhaPop | ahapop.mp4 | 124.00 s | Low-Poly Videos | Kept unchanged as requested (now uses short fact videos, not story videos) |
| Blitz Labs | blitzlabs.mp4 | 124.00 s | Low-Poly Videos | Rendered on build v29/v28 fix (new exposure flicker, camera drift and moving light wave) |
| Were They Wrong? | weretheywrong.mp4 | 124.00 s | Low-Poly Videos | Rendered on build v29/v28 fix (new exposure flicker, camera drift and moving light wave) |

Not rendered yet: Sticklabs, Blitzstudios, HistoryCaps.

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
