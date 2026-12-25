# Blitz Arcade — AI built my Roblox game. Here's what it made. (long-form 01, 24 December 2026)

A 9:26 long-form film about Destroy the Village! Snowball Race: a snowball rolls down a hill and smashes a village. The maker is 15, works from a phone only, and built the game through cloud AI chats. The film follows the reference structure (memosstr, "I'm 19 and Let AI Build My Roblox Game", 9:12) with our own words, cards and images: the question, the idea, building it, art and 3D models, launch and Roblox ads, TikTok (not done yet), how much it made, was it worth it.

## Files

| file | size | what |
|---|---|---|
| `ai-built-my-roblox-game-4k-master.mp4` | 96,109,671 B (96.1 MB) | 4K master: 3840x2160, 30 fps, H.264 High (about 1.15 Mb/s), AAC 48 kHz stereo 197 kb/s, 9:26.00, 16,980 frames |
| `ai-built-my-roblox-game-1080-upload.mp4` | 24,687,997 B (24.7 MB) | 1080p upload copy: 1920x1080, 30 fps, H.264 High 275 kb/s, AAC 48 kHz mono 64 kb/s, 9:26.00, under 25 MB |
| `thumbnail.png` | 1,413,272 B | 1280x720 PNG: real game-page image, real icon, "AI BUILT MY ROBLOX GAME. HERE'S WHAT IT MADE." and "$0.00 MADE SO FAR" |
| `contact-sheet.jpg` | 672,774 B | 12 frames from the final 4K master, 4x3, 2560x1080 |
| `description.md` | — | description, chapter list, tools list, AI disclosure line, comment prompt, tags |
| `titles.md` | — | 5 title options |
| `source/` | — | script, chapter voice timings, card renderer, audio builder, encoder and check scripts |

## Chapters (exact starts in the file)

0:00 Can a 15-year-old make a Roblox game that makes money? · 0:39 The idea · 1:37 Building it · 2:59 Art and 3D models · 4:51 Launch and Roblox ads · 6:00 TikTok · 6:47 How much it made · 7:40 Was it worth it

## Facts used (only what ACEwb supplied, plus real Roblox page data)

- Game: Destroy The Village! Snowball Race, place 122664800279446, version 147 (the version with the big content pass), https://www.roblox.com/games/122664800279446
- Maker: 15, phone only, no computer; built through cloud AI chats, one cloud chat per pass
- Idea: a snowball rolls down a hill and smashes a village; coins, streak, upgrades
- Build: rebuilt from v3 to v23 on 2026-12-23 (more than 20 builds in one day); real bugs: the error card, the ball wedged under a roof edge, coin text over the timer; each fixed
- Art: real 3D parts and models in the place file, real UI, no flat cut-out art
- Content pass (v147): three acts of 8 days, boss days, five unlockable balls, upgrades, a small optional store
- Ads: $0.20 a day (1,095 impressions, 17 clicks, 5 plays, 1.6% click rate, 4 cents a play); ads are paused now ("until the game passes a check on a phone" — from the earlier brief)
- Money: no cash out; DevEx about $0.0035 per Robux; 100,000 Robux needed to cash out; $1.40 a week and $350 are arithmetic on those supplied numbers (0.20 × 7; 100,000 × 0.0035)
- Public Roblox page data, read 24 Dec 2026 (in `source/real/game.json`): visits 10, favorites 0; creator SouthACeYT; max players 50
- TikTok: not done yet; the plan lines are the studio's plain wording (clips from the real game, posted honestly, keep what lands) — see "Needed from ACEwb"

## Visuals and honesty

- No game files or phone screenshots were supplied and the Roblox place asset download returns 401, so there is **no gameplay footage and no gameplay rebuild** in this cut.
- Every image of the game is a real public Roblox game-page image (5 thumbnails + icon, downloaded 24 Dec 2026 from the game's universe 10246720157, in `source/real/`) shown as a taped photo. Every photo card carries the line `REAL GAME-PAGE ART · ROBLOX · NOT LIVE GAMEPLAY` and the game URL.
- The three bug cards carry `FROM THE MAKER'S NOTES · PHONE SCREENSHOT NOT SUPPLIED`. They are text cards, not fake screenshots.
- No fake gameplay, no fake UI, no fake dashboards. Everything else is a plain text or number card drawn by code (Anton / Inter / Oswald).
- The verdict is written in the maker's first-person voice from ACEwb's facts only, including what is still weak: no real players yet (5 plays from ads, 10 visits, 0 favorites), ads paused, TikTok not done, still young with real bugs.
- Narration is the AI voice `en-US-ChristopherNeural` (free Edge TTS, speed 1.0); the disclosure line is in `description.md` and on the end card.

## How it was built (rebuild)

```bash
cd media/blitz-arcade/long-form-01/source
python3 make_chapters.py                                   # script.json -> chapters/<slug>/story.json
for s in ch1-hook ch2-idea ch3-building ch4-art ch5-launch ch6-tiktok ch7-money ch8-verdict; do
  (cd chapters/$s && node ../../../../../../engines/flat/voice.mjs make --provider free --speed 1.0); done
python3 make_audio.py decode && python3 make_audio.py build   # voice placed at chapter starts + coded bed/sfx -> voice/mix_master.{wav,m4a}
python3 make_stills.py all                                 # 176 stills at 3840x2160 (about 3 min, 4 processes)
python3 make_stills.py plan                                # 10-frame blends per cut -> frames/ (16,980 frames)
python3 make_frames_1080.py                                # 1080p copy of the frame list -> frames1080/
bash encode.sh 4k                                          # 4K master, 4 segments in parallel, 2-pass 1150k
bash encode.sh 1080                                        # 1080p copy, 4 segments in parallel, 2-pass 275k + AAC 64k mono
python3 make_thumb.py && python3 make_contact.py build/master-4k.mp4
python3 check_shots.py build/upload-1080.mp4 && python3 check_trans.py build/upload-1080.mp4
```

The phone report, number cards and photo cards use no motion inside a shot: a shot is a still, and each cut is a 10-frame cross-fade (so 30 fps, with 30/30 frames per second present; holds are constant cards by design). `patch_still.py KEY` + `bash reencode_seg.sh 4k 3` re-render one changed card, its 20 blends and only the segment that contains it — that is how the `$350` card was tightened without touching the rest.

## Checked

- Streams (`ffmpeg -hide_banner -i`): 4K master 3840x2160, 30 fps, H.264 High, AAC 48 kHz stereo 197 kb/s, 9:26.00, 1,358 kb/s total; upload copy 1920x1080, 30 fps, H.264 High 275 kb/s, AAC 48 kHz mono 64 kb/s, 9:26.00, 348 kb/s total, 24,687,997 B (< 25 MB).
- Frame counts by full decode: master 16,980 frames; upload 16,980 frames (566.0 s × 30).
- Black frames (`blackdetect d=0.05 pic_th=0.98`): 0 in master, 0 in upload.
- Shot placement: for all 176 shots the frame at the middle of the shot in the upload was compared with its source still — all match (mean diff 4.62, max 6.59 at 640x360, threshold 7); no missing, late or repeated shot.
- Transitions: at 6 sample cuts (frames 1280, 4882, 9330, 13108, 13264, 16351) the frames around the cut show a flat hold, then 10 consecutive clearly different blend frames, then a flat hold again.
- Big numbers checked by eye from the 4K master: 15, 147, v3 → v23, 3 × 8, 24, 1,095, 17, 5, 1.6%, $0.04, $0.00, $0.0035, 1,000 ROBUX, 100,000 ROBUX, $350, 10, 0 — all inside the frame with margin. The earlier clipped-number bug was in `num_card` (the number was drawn using the font ascender offset); it was rewritten with measured glyph boxes, all 176 stills were re-rendered, and the `$350` label was shortened afterwards (one still, its blends, 4K segment 3 and the upload copy re-encoded).
- Audio: −16.2 LUFS integrated, true peak −2.0 dBFS, LRA 3.2 LU; bed about 8 dB under speech in the gaps (gap mean −26.5 dB, speech mean −18.2 dB).
- Thumbnail 1280x720 PNG; contact sheet and stills looked at. The upload's 1080p frames at the hook, "1.6% / CLICK RATE" and "$350 / FOR 100,000 ROBUX" were looked at for legibility.

## Not checked

- No audio was listened to by ear (voice, bed and accents measured with ffmpeg only).
- The film was not watched in motion; stills, a contact sheet and frames pulled from the final files were looked at.
- Not watched on a phone or TV; upload copy at 275 kb/s is soft on grain (the hand-made paper grain costs bits) but text is clear.
- Not uploaded to YouTube; no platform checks (copyright, made-for-kids, thumbnail A/B).
- No real gameplay, phone screenshots or maker voice exist in this cut (see below).

## Needed from ACEwb

1. Real phone screenshots of the three bugs and the fixes (error card, ball wedged under a roof edge, coin text over the timer) — to replace the three text-only bug cards.
2. The maker's TikTok plan in their own words, and a yes/no on the plan wording in the 6:00 chapter (clips from the real game, posted honestly, keep what lands).
3. The maker's own recorded voice for the verdict (the narration is an AI voice right now).
4. The place file v147 (or a screen recording of real gameplay), if real gameplay is wanted in future cuts: the place asset download is 401 and no `.rbxl/.rbxm` exists in the repo or Drive.
5. Confirm the ads-paused reason ("until the game passes a check on a phone") and that version 147 is still current at upload time.
6. Re-read the Roblox page before publish: 10 visits and 0 favorites were read on 24 Dec 2026 and will drift.
