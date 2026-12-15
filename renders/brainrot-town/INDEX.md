# Brainrot Town renders

Story: the Brainrot Town story pasted by ACEwb. Length: Auto (2 min 4 s = 124 s).
Format: 720x1280 MP4 from a 540x960 internal draw (no 180x320 upscale), H.264 Constrained Baseline video + Opus 48 kHz stereo audio, fixed-clock 30 fps, 3720 frames.

| Channel | File | Length | Engine | Status |
|---|---|---|---|---|
| BloxTales | bloxtales.mp4 | 124.00 s | Roblox Shorts Engine | Re-rendered at 540x960 draw / 720x1280 export with camera+light motion and animated end card |
| AhaPop | ahapop.mp4 | 124.00 s | Low-Poly Videos | Re-rendered at 540x960 draw / 720x1280 export with camera+light motion and animated end card |

Not rendered yet: Sticklabs, Blitzstudios, Blitz Labs, HistoryCaps, Were They Wrong?.

## Files

| Channel | Bytes | Video / audio | Mean / max volume |
|---|---|---|---|
| BloxTales | 41,076,894 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -31.3 dB / -12.3 dB |
| AhaPop | 41,078,753 | 720x1280, 30 fps, 3720 frames, 124.00 s, H.264 + Opus stereo | -30.3 dB / -10.9 dB |

## Checks on the two full renders

| Check | BloxTales | AhaPop |
|---|---|---|
| Draw / export size | 540x960 -> 720x1280 | 540x960 -> 720x1280 |
| Frames / fps / duration | 3720 / 30 / 124.00 s | 3720 / 30 / 124.00 s |
| Decode errors | 0 | 0 |
| Repeated frames (framemd5) | 0, longest identical run 1 frame | 0, longest identical run 1 frame |
| Black frames | 0 | 0 |
| Sound | present (Opus stereo 48 kHz) | present (Opus stereo 48 kHz) |
| End card | present (from 120.8 s to 124.0 s) | present (from 120.8 s to 124.0 s) |
| Near-still holds, freezedetect n=0.003 d=0.1 | 27 holds, max 0.133 s, 2 over 0.1 s | 57 holds, max 0.133 s, 7 over 0.1 s |

Sharpness stills (720x1280 frames from these files): `check_bloxtales_36s.png`, `check_bloxtales_end.png`, `check_ahapop_36s.png`, `check_ahapop_end.png`. Text is sharp and readable: title, caption, end-card wordmark and branding.

Both clips were rendered with the real engines, the built story models (suitcase, welcome sign, gas station, walking toilet cashier, town gate, GPS, dumpster), Auto length, channel title card, end card and branding.

## Remaining fault after the full renders

- Motion added in the controllers (camera drift + handheld sway + rotation, sun intensity shimmer, animated caption card, end-card scrim/sweep/title/bar motion) removed most holds. A few near-still holds remain in the two full renders: 2 holds of 0.133 s in BloxTales and 7 holds of 0.133 s in AhaPop, all at the end card or shot moments where the sine motion slows. No repeated frames.
- Follow-up controller change (constant shot-local pan/drift on both engines + faster, wider end-card light sweep) passes ffmpeg freezedetect n=0.003 d=0.1 with zero holds on 5 s test clips of both engines (`test23_rbx.mp4`, `test23_lp.mp4`; 150 frames each, 720x1280). The two full files above were not re-rendered again with that follow-up change. The 5 remaining channels are not rendered.

## Notes

- The renderer draws frames on a fixed clock (frame i at i / 30 s) and encodes a 30 fps MP4 with WebCodecs (H.264 + Opus) and vendored mp4-muxer. Nothing uses the real clock for timing.
- On this VM a full 124 s render at 540x960 takes about 30-70 minutes per clip when two run together, so only BloxTales and AhaPop were re-rendered in this pass.
- Low-Poly composer MSAA was set to 0 samples (target was 4) to save time at 540x960; material dispose is skipped per frame already.
