# Witness batch — 2026-12-16

Hidden-reveal witness pieces. Neutral modern story first; the Bible story, verse, gospel and comment question appear only in the last 5–8 seconds. Nothing was uploaded or posted.

## 1. BloxTales Short (clean 1080x1920)

- **File:** `renders/witness/bloxtales-prodigal-short.mp4`
- **Title:** I Took My Dad’s Money and Left Him at the Gate (Roblox Story)
- **Story:** The Prodigal Son (modern name: Sam)
- **Planted detail / payoff:** porch light left on → “The porch light had been on all night.”
- **Verse:** Luke 15:20 — “While he was still a long way off, his father saw him and ran to him.”
- **Gospel:** We all walked away from God and can never pay the debt. Jesus paid it for us on the cross and rose again, so whoever comes home to him is forgiven.
- **Question:** Was this just a story, or is it for you too?
- **Specs:** 1080x1920, 30 fps, 3150 frames, 105.00 s, H.264 High + Opus 48 kHz stereo, 60,901,408 bytes, mean −31.3 dB / max −12.2 dB.
- **Checks:** 3150/3150 unique frames (0 duplicates); 0 black events; freezedetect n=0.003 d=0.1 → no holds over 0.1 s.
- **Stills:** `bt-1.png`, `bt-30.png`, `bt-70.png`, `bt-96.png`, `bt-101.png` (reveal verified readable).
- **Note:** rendered clean-only (`?shortonly=1`). The branded main pass for this Short was cancelled for time and was not rendered.

## 2. Blitzstudios long-form (1920x1080)

- **File:** `renders/witness/blitzstudios-i-survived-12-guests-at-the-vacancy.mp4`
- **Title:** I Survived 12 GUESTS at THE VACANCY
- **Game:** THE VACANCY (live Arcade Vault game, `https://arcade-vault-rzi4mf.freebuff.site/games/`)
- **Story:** The Good Samaritan
- **Planted detail / payoff:** two coins on the desk → “The two coins were still on the desk at dawn. One of them was warm.”
- **Verse:** Luke 10:33 — “But a Samaritan, as he traveled, came where the man was; and when he saw him, he took pity on him.”
- **Gospel:** We were beaten down by sin and could not save ourselves. Jesus came down to us, paid our debt on the cross, rose again, and is coming back for everyone who trusts him.
- **Question:** Was this just a story, or is it for you too?
- **Specs:** 1920x1080 (SAR 1:1, DAR 16:9), 30 fps, 23348 frames, 12:58.27, H.264 High + AAC 48 kHz stereo, 422,478,682 bytes, mean −31.9 dB / max −11.7 dB.
- **Run:** live browser recording of THE VACANCY, 12/12 guest calls correct, 4/4 rooms, end screen reached, reveal card in last 8 s (starts 770.25 s).
- **Checks:** 0 black events; 0 freezedetect events (n=0.003 d=0.1); 23338/23348 unique frames, 10 repeated frames, longest identical run 2 frames (0.067 s).
- **Stills:** `lf4-2.png` (hook), `lf4-100.png`, `lf4-400.png`, `lf4-768.png` (end screen), `lf4-775.png` (reveal).
- **Build:** `build_longform.sh` (raw `vacancy-raw2.webm` + `longform-reveal.png` + audio bed from `renders/brainrot-town/blitzstudios.mp4`; subtle per-frame exposure flicker keeps the frame alive).
- **Note:** the 422 MB master is over GitHub’s 100 MB per-file limit and is left untracked in the workspace. The raw browser capture (`vacancy-raw2.webm`) was variable-rate (~18.6 fps early, ~3.6 fps later), so the 30 fps transcode uses the exposure flicker to avoid holds.
