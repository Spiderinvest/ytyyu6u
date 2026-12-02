# blitzplus-x7-combo-v2 — KIT NOTE

- **Source:** `../shorts/blitzplus-x7-combo.mp4` (Blitzstudios+, PUZZLE 014,
  "How do you hit a x7 combo with one ball?", 18.49 s, 1080×1920, engine
  `engines/flat` · arena)
- **What was wrong:** first frame is strong ("ONE THROW. SEVEN HITS.") — the
  only defect was duration, 18.5 s against the 25 s floor.
- **What changed:**
  - Appended a 0.5× slow-motion replay of the throw + payoff (source 11–15 s:
    "THE DOUBLE TAP" through the x7 confetti), 8 s, labelled "REPLAY"
    top-right — the payoff is the moment worth a second look.
  - Replay audio is the same segment slowed with `atempo=0.5` (standard
    slow-mo treatment); main audio untouched.
  - Re-encoded crf 22, 1080×1920.
- **Result:** `blitzplus-x7-combo-v2.mp4`, 26.50 s, 1080×1920, H.264 + AAC,
  5,177,174 B. Replay frame verified by eye (label clear of the
  BLITZSTUDIOS+ header — first pass collided with it and was rebuilt).
- **QC: 95** — docked only because the replay's slowed VO is a touch
  draggy; a music-only replay would be the next polish.
- **Build:** `build_batch1.sh` (step 3). No old copyrighted bed anywhere.
