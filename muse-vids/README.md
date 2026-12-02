# muse-vids

Videos made and improved by Muse for Detreck's channels, staged here before they go to YouTube.

This is the working library inside the `ytyyu6u` channel video store (`shorts/` holds the 54 channel videos already on GitHub).

## Batch 1 — 2026-12-02

QC pass over 95 videos (54 from `shorts/` + 41 workspace-staged). Zero dead audio, zero frozen first frames. The three weakest were rebuilt:

| Video | What changed | QC |
| --- | --- | --- |
| `improved/blitz-floor-50-3d-v2.mp4` (22.4s, 1080x1920) | Grade lift, hook text at 0s ("FLOOR 50 DOES NOT EXIST. / SO WHY AM I PRESSING IT?"), upscaled from 720p | 94 |
| `improved/braincheck-spot-it-36-v2.mp4` (25.5s) | Full opening caption restored, 8s answer hold ("ANSWER: ROW 3, COLUMN 5") | 96 |
| `improved/blitzplus-x7-combo-v2.mp4` (26.5s) | 0.5x slow-mo replay labelled REPLAY | 95 |

Each improved video has a `-KIT.md` next to it with the build notes. `QC-RANKING.md` is the full ranking. `build_batch1.sh` rebuilds batch 1.

`workspace-staged/` holds the 41 workspace Shorts (#180–#221) copied in for the QC pass.

Still open: `improved/wtw-tip01-space-bar-PLAN.md` — the WTW placeholder needs a ~20s phone screen recording before it can be rebuilt (a phone job, not a box job).

QC frame grabs and raw probe data (`qc/`) stay local and are not pushed.
