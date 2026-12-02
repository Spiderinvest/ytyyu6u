# blitz-floor-50-3d-v2 — KIT NOTE

- **Source:** `../shorts/blitz-floor-50-3d.mp4` (Blitzstudios, PROTOTYPE 051,
  "Floor 50 doesn't exist, so I'm pressing it anyway", 22.36 s, 720×1280,
  engine `engines/flat` · arena3d)
- **What was wrong:** weakest shippable first frame in the store — mostly empty
  black, small dim 3D figure, caption clipped mid-phrase, "THE RULE"
  low-contrast. 720p while its 2D twin is 1080p.
- **What changed:**
  - Grade lift: `eq=brightness=0.08:contrast=1.15:saturation=1.1` — figure and
    yellow rails read clearly now.
  - Hook text at 0–3 s, Archivo Black: "FLOOR 50 DOES NOT EXIST." (white) /
    "SO WHY AM I PRESSING IT?" (Blitz green #B8FF29) — the episode's own hook,
    now on screen in the first second.
  - Upscaled 720×1280 → 1080×1920 (lanczos), re-encoded crf 22 to match the
    store's delivery encode.
  - Original audio untouched (VO + synthesised bed, mean −16.9 dB).
- **Result:** `blitz-floor-50-3d-v2.mp4`, 22.36 s, 1080×1920, H.264 + AAC,
  3,771,849 B. First frame verified by eye: hook reads clean, no collisions.
- **QC: 94** — docked only because duration (22.4 s) is still under the 25 s
  floor; a replay/end-card extension is queued for batch 2.
- **Build:** `build_batch1.sh` (step 1). No old copyrighted bed anywhere —
  source audio is the repo's own synth bed.
