# Engine upgrade notes

## What changed

- Added a `cinematic` render profile while keeping `retro` as the default.
- Added higher internal render sizes for cinematic exports, with smooth upscaling to the same delivery resolutions.
- Cinematic mode enables WebGL antialiasing, omits the Bayer dither pass, uses smoother outlined captions, and uses a more restrained post-processing baseline.
- Added `tools/preflight.py` to validate video scripts, aspect/profile choices, shot IDs, scene references, and basic audio settings before running expensive generation steps.
- Added an `npm run preflight` convenience script.
- Added a first vertical demo project: `coffee-shop-coffee`, with an eight-shot 3D explainer script and custom Three.js scenes.
- Preserved the original `pick-a-door` project and its retro profile.

## Output profiles

| Profile | Aspect | Internal render | Delivery output |
|---|---|---:|---:|
| retro | 9:16 | 270×480 | 1080×1920 |
| cinematic | 9:16 | 540×960 | 1080×1920 |
| retro | 16:9 | 480×270 | 1920×1080 |
| cinematic | 16:9 | 960×540 | 1920×1080 |

Other supported aspects remain 1:1 and 4:5.

## Validation completed here

- ZIP integrity test passed.
- Python source compilation passed.
- `renderer.js`, `kit.js`, and both scene files passed Node's ESM syntax check.
- `tools/preflight.py` passed for both included video projects.

## Not yet verified

The archive does not include installed npm dependencies, the Kokoro voice model, Python virtual environment, or Remotion's downloaded Chromium runtime. Therefore a real MP4 render and audio listen-through have not yet been completed. First-time setup is expected to download roughly 1 GB as described in `README.md` and `references/setup.md`.
