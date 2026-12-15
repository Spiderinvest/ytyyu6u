# Brainrot Town renders

Story: the Brainrot Town story pasted by ACEwb. Length: Auto (2 min 4 s = 124 s).
Format: 720x1280 MP4 from a 540x960 internal draw, H.264 Constrained Baseline video + Opus 48 kHz stereo audio, fixed-clock 30 fps, 3720 frames.

| Channel | File | Length | Engine | Status |
|---|---|---|---|---|
| BloxTales | bloxtales.mp4 | 124.00 s | Roblox Shorts Engine | Rendered on build v23 (540x960 draw, constant shot pan, faster end-card sweep) |
| AhaPop | ahapop.mp4 | 124.00 s | Low-Poly Videos | Kept unchanged as requested (now uses short fact videos, not story videos) |

Not rendered yet: Sticklabs, Blitzstudios, Blitz Labs, HistoryCaps, Were They Wrong?.

## Files

| Channel | Bytes | Video / audio | Mean / max volume |
|---|---|---|---|
| BloxTales (v23) | 41,086,518 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -31.3 dB / -12.3 dB |
| AhaPop | 41,078,753 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -30.3 dB / -10.9 dB |

## Checks

| Check | BloxTales (v23) | AhaPop |
|---|---|---|
| Draw / export size | 540x960 -> 720x1280 | 540x960 -> 720x1280 |
| Frames / fps / duration | 3720 / 30 / 124.00 s | 3720 / 30 / 124.00 s |
| Decode errors | 0 | 0 |
| Repeated frames (framemd5) | 0, longest identical run 1 frame | 0, longest identical run 1 frame |
| Black frames | 0 | 0 |
| Sound | present (Opus stereo 48 kHz) | present (Opus stereo 48 kHz) |
| End card | present (from 120.8 s to 124.0 s) | present (from 120.8 s to 124.0 s) |
| Near-still holds, freezedetect n=0.003 d=0.1 | 16 holds, max 0.133 s, 3 over 0.1 s (at 116.10, 116.30 and 116.73 s) | 57 holds, max 0.133 s, 7 over 0.1 s |

BloxTales v23 sharpness stills (720x1280 frames): `check_bloxtales_v23_36s.png`, `check_bloxtales_v23_end.png`. Title, caption, end-card wordmark and branding are readable.
AhaPop stills from the earlier pass: `check_ahapop_36s.png`, `check_ahapop_end.png`.

Both clips use the real engines, the built story models (suitcase, welcome sign, gas station, walking toilet cashier, town gate, GPS, dumpster), Auto length, channel title card, end card and branding.

## Notes

- BloxTales v23 full-clip result: near-still holds dropped from 27 to 16, but 3 holds of 0.133 s remain at about 116 s (story shot), so the rule "no hold over 0.1 s" is still not fully met on the full clip. End-card holds are gone. No frames repeat.
- Build v23 added a constant shot-local pan/drift on both engines and a faster, wider end-card light sweep. Its 5 s test clips of both engines had zero holds at d=0.1 s.
- On this VM one 124 s clip rendered alone takes about 30 minutes on the Roblox engine, so the remaining channels were not all reached in this pass.

## Previous pass (kept for record)

- Full re-renders of BloxTales and AhaPop at 540x960 draw / 720x1280 export (build v22) proved the sharper picture and motion, but had 27/57 holds with max 0.133 s.
- Build v23 was deployed to the preview site `renderer-v23-holdfix-20261215-1930`.
