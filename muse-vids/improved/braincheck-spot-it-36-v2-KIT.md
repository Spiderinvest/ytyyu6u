# braincheck-spot-it-36-v2 — KIT NOTE

- **Source:** `../shorts/braincheck-spot-it-36.mp4` (Brain Check, PUZZLE 002,
  "36 triangles, one upside down", 17.50 s, 1080×1920, engine `engines/flat` ·
  quiz). Answer per repo README: row 3, column 5.
- **What was wrong:** shortest cut in the store (17.5 s) AND the opening caption
  was clipped — the karaoke bar only ever showed "THIRTY SIX TRIANGLES. ONE"
  (verified at 0.2 s, 1.2 s); the rest of the line never fit.
- **What changed:**
  - Opening caption (0–2.2 s) replaced with a full two-line bar: "THIRTY SIX
    TRIANGLES." (white) / "ONE IS UPSIDE DOWN." (Brain Check yellow #FFE600),
    Archivo Black, over the original bar.
  - Duration 17.5 s → 25.5 s: last frame ("DID YOU FIND IT?") held 8 s with
    "ANSWER: ROW 3, COLUMN 5" added in the yellow zone — the payoff the
    original only promised ("the answer is pinned").
  - Hold audio: the studio's own synthesised bed (`blitz-bed.mp3`, 8 s at
    −12 dB with fades) under the held card; original VO + bed untouched for
    the first 17.5 s.
  - Re-encoded crf 22, 1080×1920.
- **Result:** `braincheck-spot-it-36-v2.mp4`, 25.50 s, 1080×1920, H.264 + AAC,
  2,258,364 B. Opening frame and hold frame verified by eye (one clean answer
  line, no overlap — an earlier pass doubled the line and was rebuilt from
  source).
- **QC: 96** — docked only for the original's tail caption ("ME BELOW." is the
  tail of a longer line) which the edit leaves as-is.
- **Build:** `build_batch1.sh` (step 2), rebuilt clean from source after the
  first pass. No old copyrighted bed anywhere.
