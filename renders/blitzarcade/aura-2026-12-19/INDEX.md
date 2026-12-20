# Blitz Arcade — aura wave (2026-12-19 batch)

Six vertical Shorts, 2160x3840, 30 fps, 20–35 s, 150 bpm grid (cuts every 0.4 s).
Each one is built around one real gameplay moment: hook in second 1, aura counter, punch-in zooms, freeze frame at the peak, slow-mo, flash, payoff, then the end card with one plain line of verse text.

| # | key | game | title | dur | main | upload copy | verse |
|---|-----|------|-------|-----|------|-------------|-------|
| 1 | rush-s01 | RUSH DELIVERY | Bro Really Said "Slide Under It" 💀 | 25.6 s | rush-s01-short.mp4 | rush-s01-upload.mp4 | Psalm 90:12 |
| 2 | wrong-dimension-s02 | WRONG DIMENSION | Bro Really Said "Gravity Is Optional" 💀 | 24.0 s | wrong-dimension-s02-short.mp4 | wrong-dimension-s02-upload.mp4 | Hebrews 11:1 |
| 3 | the-vacancy-s03 | THE VACANCY | Bro Really Said "Room 8, Two Nights" 💀 | 24.0 s | the-vacancy-s03-short.mp4 | the-vacancy-s03-upload.mp4 | Luke 6:31 |
| 4 | last-customer-s04 | THE LAST CUSTOMER | Bro Really Said "One Coffee, 3 AM" 💀 | 22.0 s | last-customer-s04-short.mp4 | last-customer-s04-upload.mp4 | Galatians 6:9 |
| 5 | customer-chaos-s05 | CUSTOMER CHAOS | Bro Got Hit by His Own Cart 💀 (Aura Lost) | 25.6 s | customer-chaos-s05-short.mp4 | customer-chaos-s05-upload.mp4 | Proverbs 19:21 |
| 6 | scrap-king-s06 | SCRAP KING | Bro Really Said "I Can Fix That" 💀 | 24.4 s | scrap-king-s06-short.mp4 | scrap-king-s06-upload.mp4 | Proverbs 21:31 |

Per Short: `<key>-short.mp4` (main, 2160x3840, 30 fps, H.264 + AAC 192k), `<key>-upload.mp4` (< ~18 MB copy, same 2160x3840, lower bitrate), `<key>-title.txt`, `<key>-description.md`, `preview/<key>-sheet.png` (14 frames cut from the final mp4).

## Verses (end card, plain grey text, not read aloud, no cross, no label)

1. rush-s01 — Psalm 90:12 — "Teach us to number our days, that we may gain a heart of wisdom."
2. wrong-dimension-s02 — Hebrews 11:1 — "Now faith is confidence in what we hope for and assurance about what we do not see."
3. the-vacancy-s03 — Luke 6:31 — "Do to others as you would have them do to you."
4. last-customer-s04 — Galatians 6:9 — "Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up."
5. customer-chaos-s05 — Proverbs 19:21 — "Many are the plans in a person's heart, but it is the LORD's purpose that prevails."
6. scrap-king-s06 — Proverbs 21:31 — "The horse is made ready for the day of battle, but victory rests with the LORD."

No verse reference was used in any earlier render in this repo.

## Aura arc

- rush, wrong-dimension, vacancy, scrap: AURA CHECK → AURA FARMING (+105, +20, … up to 5 000 / 4 200 / 6 000 / 3 937).
- last-customer: AURA LOST (-500) at the glass closing → recovers → AURA FARMING ("bro kept the light on for her").
- customer-chaos: AURA FARMING → runaway cart hit → AURA LOST (-500) ending.

## Capture sources (real runs, live pages)

- rush-s01: fresh capture `capture/rush` (1920x1080, 60 fps, 235 frames) — slide under the gate, SMASH! DIRECT HIT +$35, CHAIN X3 +$100.
- customer-chaos-s05: fresh capture `capture/cc` (1920x1080, 30 fps, 930 frames, real inputs, `events.json` with CC_EVENT lines) — cart returns, clean spill +75, milk picked, then RUNAWAY CART hit (amount 4, health 96).
- wrong-dimension-s02: earlier real-run capture `capture-dimension/frames` (1920x1080, 30 fps) — room 13 clear, room 14 upside-down door, room 15 roll, results card "YOU FOUND THE WAY OUT 15/15, 1:05.8".
- the-vacancy-s03: earlier real-run capture `capture-vacancy/frames` (1280x720, 15 fps, upscaled) — ESAU PRICE … THEO, closing card "The night passes… 4200 RIGHT 12/12 A CLEAN NIGHT".
- last-customer-s04: earlier real-run capture `capture-customer/frames` (1920x1080, 30 fps) — June's order (coffee + silver card, CASH $4.00), glass closes, ending "THE LIGHT ON", served 10 tips $500.
- scrap-king-s06: earlier real-run capture `capture-scrap/frames` (1920x1080, 20 fps) — FURNACE +$125, loads later $1317, ending $1562 "You made the yard".

## Audio

Code-built mix per Short (`aura_lib.build_audio`): 150 bpm synth beat (kick, clap, hats, 808 bass, arp, stabs, fills), tape-stop into an end-card pad, and a synthesized SFX layer cued to the real gameplay events (boom, riser, cash, chime, clank, bell, whoosh, pop, thud, trombone, fanfare, paper, tick, …). Mastered to -14.0 LUFS (customer-chaos -14.7). Game audio was not recorded; the captures are muted.

## Rebuild

```
PYTHONPATH=$PWD/.pydeps python3 renders/blitzarcade/aura-2026-12-19/make_aura.py <key> render   # mp4 + upload copy
PYTHONPATH=$PWD/.pydeps python3 renders/blitzarcade/aura-2026-12-19/make_aura.py <key> sheet    # preview/<key>-sheet.png
bash renders/blitzarcade/aura-2026-12-19/work/check_aura.sh > work/checks.txt                  # probe, sizes, frames, loudness
```

Capture scripts: `work/cc_capture.mjs` (+ `work/run_cc.sh`) and `renders/blitzarcade/rush-delivery-promo/work/capture2.mjs` (+ `work/run_rush.sh`).
Video configs live in `videos.py`; compositor and audio in `aura_lib.py`.
