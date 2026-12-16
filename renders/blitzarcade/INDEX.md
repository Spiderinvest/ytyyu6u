# Blitz Arcade — Ad Shorts 01 & 02

Organic ad Shorts for ACEwb's channel **Blitz Arcade** (@BlitzArcadeAds, UC9lC_UMFQ0UGkW1BvYwF_cg), for the two live games at **Arcade Vault**: https://arcade-vault-rzi4mf.freebuff.site/

Both are entertainment first, ad second: a real winning run from the live game, jokes and fast cuts, the game and Arcade Vault at the end, and ACEwb's hidden Bible beat that only lands on the reveal card in the last ~10 seconds.

| | Short 01 | Short 02 |
| --- | --- | --- |
| Game | **SCRAP KING** — https://arcade-vault-rzi4mf.freebuff.site/games/scrap-king/ | **THE VACANCY** — https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/ |
| Title | **I Tried to Pay a Scrap Truck With Junk** | **I Tried to Survive 12 Guests at The Vacancy** |
| Final MP4 | `renders/blitzarcade/scrap-king-ad-short.mp4` | `renders/blitzarcade/the-vacancy-ad-short.mp4` |
| Thumbnail (1280x720) | `renders/blitzarcade/scrap-king-thumbnail.png` | `renders/blitzarcade/the-vacancy-thumbnail.png` |
| Title + description | `renders/blitzarcade/scrap-king-description.md` | `renders/blitzarcade/the-vacancy-description.md` |
| Length | 44.00 s (1320 frames) | 44.40 s (1332 frames) |
| File size | 38.25 MB | 38.59 MB |

---

## Short 01 — SCRAP KING: "I Tried to Pay a Scrap Truck With Junk"

**Hook (first second):** "I tried to pay a scrap truck with junk." The truck wants $90 and there are five loads to clear.

**Story (real gameplay, seeded full winning run):** Join a motor and a belt into a grinder ($90, load 1 paid). Load 2: sieve + spring makes "JUNK" ($3), a loose coil is scrapped ("Thank you, truck."), then a winch ($100) pays load 2. Load 3: fan, stove, fan, bin. Load 4: clock, heater, furnace. Load 5: grinder, boiler, fan, bin, furnace — five loads paid, $1,562, "You made the yard."

**Hidden beat (planted, not explained):** every recipe takes **two parts**, and there are **five loads**. The last story beat says it out loud: "5 loads. 2 parts each. Huh. Sounds familiar..."

**Reveal (32.60–44.00 s, 11.4 s):**
- **5 loaves. 2 fish. 12 baskets of leftovers.**
- Verse: **John 6:12** — *"Gather the leftover pieces. Let nothing be wasted."*
- Gospel: "Jesus didn't throw the leftovers away. He gave his life on the cross and rose again to gather everyone who trusts him."
- Question: **"What would you do with twelve baskets?"**
- End card (on screen for the whole reveal): **SCRAP KING · Play free at Arcade Vault · https://arcade-vault-rzi4mf.freebuff.site/**

**Capture:** `capture/scrap_capture.mjs` drives the live page in headless Chrome at 1920x1080, seeded `mulberry32` (seed 3), 1527 frames at 30 fps. Full run: 5 loads, 20 sales, $1,562, end screen "FIVE LOADS PAID / You made the yard." Event log: `capture-scrap/events.json`.

---

## Short 02 — THE VACANCY: "I Tried to Survive 12 Guests at The Vacancy"

**Hook (first second):** "12 guests. 5 were already dead." The register lists five names that did not check out.

**Story (real gameplay, full 12/12 winning night):** Check the book; if the name is in it, lift the phone. Mira Holt (normal, ring the bell), June Talbot (1996, phone), Ida Merrin (1971, "Nice try, Ida."), Harlow Vance (1984) and Nora Wick (2011, "Phone, phone."), Bea and Cole (real people, ring ring), Esau Price (2003, "Absolutely not."), Owen, Wes and Della (real people, come in), and last guest Theo Brant — not in the book, but no reflection in the glass. Phone. Twelve for twelve, "A CLEAN NIGHT", $4,200, "The night passes."

**Hidden beat (planted, not explained):** the register says **"Somebody tore the last page out of the book."** The last story beat circles it: "One thing bugged me. Somebody tore the last page out of the book."

**Reveal (34.17–44.40 s, 10.2 s):**
- **There's another book. No page gets torn out of this one. The Book of Life.**
- Verse: **Luke 10:20** — *"Rejoice that your names are written in heaven."*
- Gospel: "We all deserve the list of the dead. Jesus took our place on the cross and rose again, so everyone who trusts him is written in God's book."
- Question: **"Is your name in the book?"**
- End card (on screen for the whole reveal): **THE VACANCY · Play free at Arcade Vault · https://arcade-vault-rzi4mf.freebuff.site/**

**Capture:** `capture/vacancy_capture.mjs` drives the live page in headless Chrome at 1280x720, 1958 frames. Full night: 12 guests, 12/12 right, $4,200, "A CLEAN NIGHT". Event log: `capture-vacancy/events.json`. The Good Samaritan story from the earlier `renders/witness/` long-form is **not** reused; this Short uses Luke 10:20.

---

## Video checks (ffmpeg on the final MP4s, `checks.sh`)

| Check | SCRAP KING | THE VACANCY |
| --- | --- | --- |
| Container | 44.00 s, H.264 High yuv420p, 1080x1920, 30 fps, ~7.1 Mb/s | 44.40 s, H.264 High yuv420p, 1080x1920, 30 fps, ~7.1 Mb/s |
| Audio | AAC LC, 48 kHz stereo, 192 kb/s | AAC LC, 48 kHz stereo, 192 kb/s |
| File size | 38.25 MB (under 50 MB) | 38.59 MB (under 50 MB) |
| Black frames (`blackdetect=d=0.01:pix_th=0.10`) | 0 | 0 |
| Freeze (`freezedetect=n=0.003:d=0.1`) | 0 events | 0 events |
| Unique frames (`framemd5`) | 1320 / 1320 | 1332 / 1332 |
| Unique frames per 30-frame scene block | 44 full blocks, min 30, max 30 | 44 full blocks, min 30, max 30; last partial block 12 / 12 |
| Audio level (`volumedetect`) | mean -15.3 dB, max -0.7 dB | mean -15.1 dB, max -0.6 dB |

Full log: `checks-out/checks.log` (not committed; regenerate with `bash renders/blitzarcade/checks.sh`).

---

## How it is built (this chat's own pipeline, no renderer site)

1. **Capture** — `capture/scrap_capture.mjs`, `capture/vacancy_capture.mjs`: Puppeteer + headless Chrome on the live Arcade Vault game pages. Fixed-step RAF, full-page JPEG screenshots at 30 fps. Fonts are installed from `fonts/` with `fontconfig-fonts.conf` so the canvas/DOM text renders in headless Chrome.
2. **Narration** — `tts.py` + `audio/vo_scrap.json`, `audio/vo_vacancy.json`: Microsoft Edge neural voices (`en-US-BrianNeural` for SCRAP, `en-US-AndrewNeural` for THE VACANCY), trimmed to 48 kHz mono WAV; `durations.json` drives the timeline.
3. **Picture** — `make_scrap.py`, `make_vacancy.py` + `shorts_lib.py`: Python/Pillow hand-made compositing (kraft cardboard, torn paper, masking tape, marker highlights, rubber stamps, doodles, taped gameplay panels, old-film grain + 2 px gate weave), piped as raw frames to ffmpeg-static (libx264 CRF 22, maxrate 7M, AAC 192k).
4. **Sound** — procedural music and SFX synthesised in numpy inside the same scripts (junk groove / noir ticking bed, phone rings, bell, cash, trombone, fanfare, reveal chimes), VO placed on the beat, music ducked under VO, soft-clipped master.
5. **Thumbnails** — `make_thumbs.py` builds both 1280x720 PNGs from the captured frames and the same hand-made layers.
6. **Checks** — `checks.sh` + `blocks.awk`.

Rebuild:
```bash
R=/workspace/chats/1ff437d6e7d95057e0dcae11
cd "$R"
# capture (needs Chrome + puppeteer, see capture/*.mjs headers)
# narration
PYTHONPATH=/tmp/tts-deps python3 renders/blitzarcade/tts.py renders/blitzarcade/audio/vo_scrap.json
PYTHONPATH=/tmp/tts-deps python3 renders/blitzarcade/tts.py renders/blitzarcade/audio/vo_vacancy.json
# picture + sound + encode
PYTHONPATH="$R/.pydeps" python3 renders/blitzarcade/make_scrap.py render
PYTHONPATH="$R/.pydeps" python3 renders/blitzarcade/make_vacancy.py render
PYTHONPATH="$R/.pydeps" python3 renders/blitzarcade/make_thumbs.py
bash renders/blitzarcade/checks.sh
```
(`.pydeps` needs Pillow + numpy; `tts.py` needs edge-tts.)

---

## Caveats / what is not done

- **Narration is neural TTS, not a recorded human voice.** No human recording was available in this environment. The voices are `en-US-BrianNeural` (SCRAP) and `en-US-AndrewNeural` (THE VACANCY) from edge-tts, with rate/pitch tuning. If ACEwb wants a real human read, the VO scripts (`audio/vo_*.json`) and timings are ready to re-record and drop in.
- **Audio was not listened to.** Levels, durations and placement were checked numerically (volumedetect, durations.json, beat timeline); music/SFX balance and voice naturalness were not judged by ear.
- **Capture is headless Chrome on the live pages**, not a phone recording. The gameplay is real game logic and rendering; the SCRAP run is deterministic (seed 3) and the VACANCY run is one real 12/12 night.
- **Heavy capture frames are not committed** (131 MB + 150 MB). `capture-scrap/` and `capture-vacancy/` keep the event logs and frame indexes; rerun the capture scripts to regenerate frames.
- **Fonts** are open-licence TTFs downloaded into `renders/blitzarcade/fonts/` (Anton, Archivo Black, Bangers, Caveat, Inter, Lora, Montserrat Bold, Nunito, Oswald, Patrick Hand, Permanent Marker, Special Elite).
- **Thumbnails** are 1280x720 PNGs with the game name, hook and "Play free at Arcade Vault"; no Bible words appear before the reveal in either video's story part, title, thumbnail or description.
