# Blitz Arcade — "I Beat a Game With My Last Two Coins" (SCRAP KING ad)

- **Engine:** LOW-POLY-VIDEOS (`engines/lowpoly/LOW-POLY-VIDEOS/`), studio copy in `renders/three-engines/_studio/`, video in `src/videos/last-two-coins/`.
- **Look matched:** Blitz Arcade game ad — blocky neon arcade room with SCRAP KING cabinets, two spinning gold coins, the coin slot, then the blocky scrap yard from the game: grinder, junk parts, conveyor, truck, load lights, "+$90", "$1,562", "FIVE LOADS PAID", win screen with confetti, and an ARCADE VAULT cabinet row. Leads with the fun and the game; the game name and Arcade Vault close the video.
- **Story:** Two coins left, one cabinet, no continues. The game is Scrap King: join two parts, feed the grinder, pay the truck — five loads paid, $1,562, "You made the yard" — and it is free to play now at Arcade Vault.
- **Verse (plain text, last 6.4 s):** Mark 12:43 — "She out of her poverty put in all she had to live on."
- **Comment question:** "What would you give your last two coins for?"
- **End card:** plain verse + reference + question ("YOUR TURN · COMMENT") with one small ad footer line: "SCRAP KING · PLAY FREE AT ARCADE VAULT" (game name + Arcade Vault at the end, as required for the ad). No story name, no "Bible" line, no cross.
- **Files:**
  - `blitzarcade-last-two-coins-short.mp4`
  - `blitzarcade-last-two-coins-thumbnail.png` (1280x720, title + "SCRAP KING · PLAY FREE AT ARCADE VAULT", no Bible words)
  - `description.txt`, `checks.sh`, `checks.txt`, `check_py.txt`, `make_thumbnail.py`
  - `frames/f*.jpg`, `source/{script.json,scenes.js,timeline.json}`, `work/` (intermediate check files)
- **Final MP4 checks:** 31,057,599 bytes (31.1 MB); 44.25 s; 1080x1920, 30 fps, H.264 High + AAC LC 48 kHz stereo; engine `tools/check.py`: `"ok": true` (audio RMS -14.2 dBFS, voice over everything 15.0 dB); black segments 0; 1327/1327 unique frames (44/44 full 30-frame blocks all 30 unique, last partial block 7/7); freeze events 0 at `d=0.1`; audio mean -17.2 dB, max -5.6 dB.
- **Reveal:** starts at 37.8 s (last 6.4 s of 44.25 s).
- **Notes / caveats:** final file adds the light temporal dither-noise pass (`noise=alls=20:allf=t`, crf 19, maxrate 5.2M) to the clean Remotion render. Audio not listened to (numeric checks only); Kokoro TTS voice, not human. Game link: https://arcade-vault-rzi4mf.freebuff.site/ (SCRAP KING).
- **Do not reuse:** story is not in the forbidden list.
