# Brainrot Town renders

Story: the Brainrot Town story pasted by ACEwb. Length: Auto (2 min 4 s = 124 s).
Format: 720x1280 MP4 (H.264 video, Opus stereo audio), fixed-clock 30 fps, 3720 frames.

| Channel | File | Length | Engine |
|---|---|---|---|
| BloxTales | bloxtales.mp4 | 124.00 s | Roblox Shorts Engine |
| AhaPop | ahapop.mp4 | 124.00 s | Low-Poly Videos |

All other channels are not rendered yet (Sticklabs, Blitzstudios, Blitz Labs, HistoryCaps, Were They Wrong?).

## Checks on the two finished files

| Check | BloxTales | AhaPop |
|---|---|---|
| Frames / fps | 3720 / 30.000 | 3720 / 30.000 |
| Decode errors | 0 | 0 |
| Identical frame run (longest) | 1 frame (0.033 s) | 1 frame (0.033 s) |
| Repeated frames | 0 | 0 |
| Black frames | 0 | 0 |
| Sound mean / max volume | -31.3 dB / -12.3 dB | -30.3 dB / -11.6 dB |
| End card | present at end | present at end |
| Near-still holds (ffmpeg freezedetect, 0.3% tolerance) | 81, max 0.47 s, 27 over 0.1 s | 362, max 0.97 s, 107 over 0.1 s |

Both clips were rendered with the real engines, the saved story models (suitcase, welcome sign, gas station, walking toilet cashier, town gate, GPS, dumpster), Auto length, channel title/end card and branding.

## Notes

- The renderer draws frames on a fixed clock (frame i at i / 30 s) and encodes a 30 fps MP4 with WebCodecs (H.264 + Opus) and mp4-muxer. Nothing uses the real clock for timing.
- Internal engine frame size is 180x320, upscaled to 720x1280, to keep full-length scene rendering practical on this machine.
- Near-still holds are moments where the engine camera and actors move very little (mostly late shots and the end card). Every frame is still a new frame; no frame is repeated.
