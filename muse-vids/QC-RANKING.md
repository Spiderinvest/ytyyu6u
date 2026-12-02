# muse-vids QC Ranking — 2026-12-02

95 videos checked: 54 from `ytyyu6u/shorts/` (clone verified: counts match the known
inventory exactly — Blitz 9, HistoryCaps 9, Sticklabs 9, BlitzPlus 8, WTW 10,
Blox Tales 5, Brain Check 3, grandma-cake-test 1; 335 MB) + 41 workspace-staged
Shorts #180–#221 copied to `muse-vids/workspace-staged/` (171 MB).

Method: ffprobe (duration/res/size/audio) + first-frame vs 0.5s frozen check +
first-frame stills eyeballed for the weakest candidates. Raw data:
`qc/shorts.jsonl`, `qc/workspace.jsonl`; stills in `qc/frames-shorts/`,
`qc/frames-workspace/`.

## Baseline (good news)

- **Zero dead audio, zero frozen first frames** across all 95. Every file has AAC
  audio, mean volume ≈ −17 dB, max ≈ −1.3 dB where sampled.
- All 41 workspace Shorts are 1080×1920, 24–30 s — the house format holds.
- Audio provenance: the repo README states voice + a **synthesised** music bed —
  NOT the old copyrighted track. No old-bed risk in these files.
- Most first frames are strong: hook/question text is on screen at 0 s in the
  BlitzPlus puzzles, Brain Check, WTW, HistoryCaps newspaper, and Sticklabs
  What-If cuts I eyeballed.

## Weakest 3 (improvement batch 1)

### 1. `wtw-tip01-space-bar-PLACEHOLDER.mp4` — UNSHIPPABLE (worst)
- 19.6 s, 1080×1920, audio live. First frame is an empty dashed "RECORDED TAKE"
  card — the demo slot is blank by design. The repo README says it outright:
  "a plate, not a shippable tip" / "a filming aid: the voice times the hold,
  the drag and the lift." The `demo` skin itself refuses to fake a demo
  ("nothing here fakes a demonstration").
- **Fix needs filmed footage, not editing.** Staged edit plan in
  `improved/wtw-tip01-space-bar-PLAN.md` — no fake improved video produced.
  (One-take phone screen recording: tap typo → hold space bar → drag cursor →
  lift; drop into the slot; re-render via `engines/flat/render.mjs`.)

### 2. `blitz-floor-50-3d.mp4` — weakest shippable frame
- 22.4 s, **720×1280**, audio live. First frame: mostly empty black, a small
  dim 3D stick figure, caption "Floor fifty does not" clipped mid-phrase at the
  right edge, "THE RULE" low-contrast grey on black. The 2D twin
  (`blitz-floor-50.mp4`) is 1080p with the same 22.4 s — the 3D cut is the weak
  twin.
- **Improved:** `improved/blitz-floor-50-3d-v2.mp4` — brightness/contrast lift,
  full hook text at 0 s ("FLOOR 50 DOESN'T EXIST. SO WHY AM I PRESSING IT?"),
  upscaled to 1080×1920, original audio untouched.

### 3. `braincheck-spot-it-36.mp4` — clipped caption + shortest cut
- **17.5 s (shortest in the store)**, 1080×1920, audio live. First frame is
  otherwise good (36 triangles, one upside down) but the bottom caption reads
  "THIRTY SIX TRIANGLES. ONE" — clipped at the right edge. Also already
  scheduled (Dec 1, youtube.com/shorts/j7tYc5CaI8Q) per the repo README.
- **Improved:** `improved/braincheck-spot-it-36-v2.mp4` — corrected full caption
  bar overlaid on the opening ("THIRTY SIX TRIANGLES. ONE IS UPSIDE DOWN."),
  answer end card held from the last frame ("ANSWER: ROW 3, COLUMN 5 — DID
  YOU SPOT IT?") bringing it to ~24 s, original audio untouched.

## Next tier (batch 2 candidates)

- `sticklabs-truth-day-3d.mp4` (18.7 s, 720p) — strong hook ("WHAT IF NOBODY
  COULD LIE FOR ONE DAY?") but the stick figure's head covers the "E" in "ONE".
  Needs a full re-render to fix; edit alone can't move baked art.
- `blitzplus-x7-combo.mp4` (18.5 s) — **improved in batch 1 as the third
  video**: first frame is strong ("ONE THROW. SEVEN HITS."), only defect is
  duration under the 25 s floor. `improved/blitzplus-x7-combo-v2.mp4` adds a
  slow-motion replay of the combo + end card → ~26 s, original audio untouched.
- `blitzplus-no-jump.mp4` (19.9 s), `blitzplus-one-button.mp4` (20.6 s),
  `weretheywrong-cake-xbox.mp4` (18.5 s), `blitzplus-snake-walls.mp4`
  (21.7 s) — strong first frames, all under the 25 s floor. Same replay/end-card
  treatment as x7-combo would fix them.
- `historycaps-eiffel-twice.mp4` / `emu-war.mp4` / `tunnel-29.mp4` (~43 s) —
  strong newspaper frames, but 43 s is long for the house 25–30 s format.
- `weretheywrong-dad-car-keys.mp4` (28 s, **55.6 MB**) — fine picture, but 5–10×
  the size of its siblings; re-encode at crf 22 like the rest of the store.
- `wtw-brand-bumper.mp4` (10.3 s) — channel card, not a tip; do not upload as one.

## 720p 3D cuts (by design, noted not fixed)

The repo README states 3D cuts are 720×1280 because that is what this machine
renders in a couple of minutes with no GPU. 16 files are 720p
(blitz-floor-50-3d, blitz-mirror, blitz-road-behind, blitz-rpm-*, all 5
bloxtales-*, grandma-cake-test, historycaps-beer-flood-3d/great-stink/molasses/
semaphore/tunnel-29/war38, sticklabs-cringe/one-bad-comment/procrastination/
rereading/time-speeds-up/truth-day-3d). Upscaling helps presentation but a true
1080p 3D cut needs a re-render, not an upscale.

## Engines (verified present)

- `~/workspace/ytyyu6u/engines/flat/` — the repo's own engine (draw2d.js,
  render.mjs, skins: arena/demo/paper/quiz/stick/verdict + skins3d). This is
  what rendered the shorts/ cuts; story.json per episode under `channels/`.
- `~/workspace/blox-tales/roblox-remotion-lowpoly/` — Remotion engine
  (package.json + remotion.config.ts + node_modules + stories + out/). Ep 17
  render in progress elsewhere — do not touch.
- `~/workspace/youtube-shorts-ads-roblox-engine/` — Remotion engine, present.
- `~/workspace/youtube-shorts-ads-testlab-roblox-engine/` — Remotion engine, present.
- `~/workspace/sticklabs/low-poly-engine/mini-engine/` — Remotion
  (package.json + remotion.config.js + src). Present.
- `~/workspace/history-caps/low-poly-engine/mini-engine/` — same. Present.
- Music bed (verified clean, code-synthesised): `~/workspace/blitz-studios/
  media-overdrive/music-bed/blitz-bed.mp3` (md5 065354f287f55da9a5e1aa13c0de2cc0).
  The old copyrighted bed is NOT used anywhere in this batch.

## What's next

- Batch 2: the four under-25 s BlitzPlus/WTW cuts (replay + end card), the
  dad-car-keys re-encode, and the truth-day-3d re-render (needs the stick3d skin).
- Nothing pushed to GitHub — binaries need an auth path the parent sorts out.
