# Brainrot Town renders

Story: the Brainrot Town story pasted by ACEwb. Length: Auto (2 min 4 s = 124 s).
Format: 720x1280 MP4 from a 540x960 internal draw, H.264 Constrained Baseline video + Opus 48 kHz stereo audio, fixed-clock 30 fps, 3720 frames.

| Channel | File | Length | Engine | Status |
|---|---|---|---|---|
| BloxTales | bloxtales.mp4 | 124.00 s | Roblox Shorts Engine | Rendered on build v23 (540x960 draw, constant shot pan, faster end-card sweep) |
| AhaPop | ahapop.mp4 | 124.00 s | Low-Poly Videos | Kept unchanged as requested (now uses short fact videos, not story videos) |
| Blitz Labs | blitzlabs.mp4 | 124.00 s | Low-Poly Videos | Rendered on build v23 (540x960 draw, constant shot pan, faster end-card sweep) |

Not rendered yet: Sticklabs, Blitzstudios, HistoryCaps, Were They Wrong?.

## Files

| Channel | Bytes | Video / audio | Mean / max volume |
|---|---|---|---|
| BloxTales (v23) | 41,086,518 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -31.3 dB / -12.3 dB |
| AhaPop | 41,078,753 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -30.3 dB / -10.9 dB |
| Blitz Labs (v23) | 41,099,346 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -33.8 dB / -11.0 dB |

## Checks

| Check | BloxTales (v23) | Blitz Labs (v23) | AhaPop (kept) |
|---|---|---|---|
| Draw / export size | 540x960 -> 720x1280 | 540x960 -> 720x1280 | 540x960 -> 720x1280 |
| Frames / fps / duration | 3720 / 30 / 124.00 s | 3720 / 30 / 124.00 s | 3720 / 30 / 124.00 s |
| Decode errors | 0 | 0 | 0 |
| Repeated frames (framemd5) | 0, longest identical run 1 frame | 0, longest identical run 1 frame | 0, longest identical run 1 frame |
| Black frames | 0 | 0 | 0 |
| Sound | present (Opus stereo 48 kHz) | present (Opus stereo 48 kHz) | present (Opus stereo 48 kHz) |
| End card | present (from 120.8 s to 124.0 s) | present (from 120.8 s to 124.0 s) | present (from 120.8 s to 124.0 s) |
| Near-still holds, freezedetect n=0.003 d=0.1 | 16 holds, max 0.133 s, 3 over 0.1 s (at 116.10, 116.30, 116.73 s) | 33 holds, max 0.133 s, 1 over 0.1 s (at 83.00 s) | 57 holds, max 0.133 s, 7 over 0.1 s |

Sharpness stills (720x1280 frames):
- BloxTales: `check_bloxtales_v23_36s.png`, `check_bloxtales_v23_end.png`
- Blitz Labs: `check_blitzlabs_36s.png`, `check_blitzlabs_end.png`
- AhaPop: `check_ahapop_36s.png`, `check_ahapop_end.png`

Text (title, caption, end-card wordmark and branding) is readable in all checked stills. All clips use the real engines, the built story models (suitcase, welcome sign, gas station, walking toilet cashier, town gate, GPS, dumpster), Auto length, channel title card, end card and branding.

## Notes

- Full-clip freezedetect rule is still not fully met on v23 clips: BloxTales has 3 holds of 0.133 s at about 116 s, Blitz Labs has 1 hold of 0.133 s at 83.0 s. No end-card holds. No repeated frames.
- Build v23 added a constant shot-local pan/drift on both engines and a faster, wider end-card light sweep. Its 5 s test clips of both engines had zero holds at d=0.1 s.
- Render times on this VM, one at a time: BloxTales (Roblox engine) about 31 minutes; Blitz Labs (Low-Poly) about 14 minutes.
- Previous pass (kept for record): full re-renders of BloxTales and AhaPop at 540x960 draw / 720x1280 export (build v22) proved the sharper picture and motion, but had 27/57 holds with max 0.133 s.
- Build v23 is deployed to the preview site `renderer-v23-holdfix-20261215-1930`.
