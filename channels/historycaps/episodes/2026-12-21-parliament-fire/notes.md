# Notes, sources and images — 2026-12-21-parliament-fire

## Sources checked (UK Parliament and Parliament Heritage Collections)

- Fire date (16 October 1834), fire in the basement under the House of Lords, both Houses destroyed, Westminster Hall saved, wind change and firefighting — UK Parliament, "The Great Fire of 1834": https://www.parliament.uk/about/living-heritage/building/palace/architecture/palacestructure/great-fire/
- "Some two cartloads" of tally sticks; workmen told to dispose of them; burned in the furnaces/stoves in the basement; the tally system ended in 1826; the floor of the House of Lords caught fire; the sticks were obsolete — UK Parliament, "The fire of 1834 and the tally sticks": https://www.parliament.uk/about/living-heritage/building/palace/estatehistory/from-the-parliamentary-collections/fire-of-westminster/tallysticks
- Destruction of the old Palace; both Houses burned; the fire was an accident of housekeeping, not war — UK Parliament, "Destruction by fire, 1834": https://www.parliament.uk/about/living-heritage/building/palace/estatehistory/reformation-1834/destruction-by-fire
- Commons records lost, Commons Journals surviving (and how other records / the Lords archive survived) — UK Parliament, "Surviving the fire of 1834": https://www.parliament.uk/about/living-heritage/building/cultural-collections/archives/history-of-record-keeping/surviving-1834-fire
- Westminster Hall's survival: stone walls, scaffolding, a change in wind direction, and firemen who would not stop (Lord Melbourne's part) — UK Parliament, "Westminster Hall: the fire of 1834 and reconstruction": https://www.parliament.uk/about/living-heritage/building/palace/westminsterhall/architecture/reconstruction-fire-of-1834
- Other survivors: Jewel Tower, St Stephen's Undercroft / crypt, St Stephen's Cloisters, Chapter House — UK Parliament, "The Great Fire of 1834" booklet: https://www.parliament.uk/globalassets/documents/works-of-art/the-fire-of-1834-booklet.pdf
- Overview story, flames visible from across London, crowds watching — Parliament Heritage Collections, "The fire of 1834": https://heritagecollections.parliament.uk/stories/the-fire-of-1834

## Facts as the script uses them

| Beat | Claim | Check |
|---|---|---|
| 1 | 16 October 1834 | Yes. On-screen tag `16 OCTOBER 1834`; date is not spoken. |
| 2 | "Two cartloads" / "some two cartloads" | Yes: "some two cartloads" of tally sticks. On-screen `2 cartloads`. |
| 2 | Tally system ended in 1826 | Yes: the Exchequer stopped using tally sticks in 1826; obsolete stock was left to burn. |
| 3 | Workmen used the furnaces under the House of Lords; too many sticks, too much heat | Yes: the stoves/furnaces in the basement under the House of Lords; the fire started there. |
| 4 | The floor above the furnaces caught fire | Yes: the floor of the House of Lords over the furnace caught fire. |
| 5 | Both Houses burned; Commons lost almost every record, except its journals | Yes: both Houses were destroyed. The Commons lost most of its records; the Commons Journals survived (the Lords archive also largely survived elsewhere; the script makes no claim about the Lords records). |
| 6 | Westminster Hall survived: stone walls, a change in the wind, firemen who would not stop | Yes: thick stone walls, scaffolding, wind change, and persistent firefighting saved the Hall. |
| 7 | The sticks were obsolete; it was housekeeping, not an accident of war | Yes: an accidental fire caused by careless disposal of obsolete tallies. |

## What the video does not claim

- It does not say the fire was started on purpose. The on-screen stamp "NOT A WAR" and the last line ("It was housekeeping") frame it as a domestic housekeeping accident, not arson.
- It does not say all of Parliament burned. Westminster Hall, Jewel Tower, St Stephen's crypt and cloisters, and other parts survived; the film shows both Houses burning and the Hall surviving.
- It does not say the tally sticks were the only fuel in the fire. The fire spread through the Palace's timber, roofs and stored materials.
- It does not say the fire created the modern Parliament building in one step (the present Palace was rebuilt in stages after 1834).
- It does not use "visible for miles" or any crowd-size claim.
- It does not claim music until the last line.

## On-screen text and comment line (look rules, 2026-12-21)

One text idea at a time. There is no masthead, no handle, no footer and no permanent overlay or HUD. The video has a single text slot in the bottom safe area (8% side margins, 12% bottom margin, so the slot sits between y=1518 and y=1630 of 1920). Inside that slot only one thing is ever shown:

1. The **beat tag** first, alone, at the start of its beat (plain small caps on a quiet dark plate with a short crimson tick): `16 OCTOBER 1834` (hook, not spoken) → `2 cartloads` → `furnaces / under the Lords` → `the floor` → `both Houses`, then `records lost` → `Westminster Hall: saved` → `housekeeping` (one word, fades out before the end card).
2. When the beat tag has gone, the **spoken captions** (Oswald, five words a group, the spoken word in warm gold). Captions never share the screen with a tag.
3. After the last spoken word, the **comment card** appears on its own in the lower-middle safe area: kicker `YOUR VIEW` and the question.

The comment line **"Should old records be burned, stored, or given away?"** appears in two places:

1. As a small plain text card on screen at the end (from 44.7 s to 46.4 s, fading in and out).
2. As the closing line of `description.md`.

Text never covers a face or a hand in any shot: the slot sits below the table edge in the housekeeping shot, over the water in the burning-palace shot, and below the workmen, clerk and firemen in the others.

## Look family and characters

The episode keeps the HistoryCaps look family (cream paper, ink, crimson, Oswald/Anton type, karaoke captions with the spoken word picked out, the same calm male narrator) but not the earlier Short's intro card, masthead/footer or shot order.

The people are real three.js models with faces and signature details:

- **Tally-stick workman** (`tallySticks`): top hat with brass buckle, red neckerchief, bib apron with pocket, brass buttons, moustache; turns his head and taps the tally stick in his hand.
- **Furnace workmen** (`furnace`): one in a top hat with red scarf, one in a flat cap with brass buttons; both with rolled sleeves, soot smudges, moustaches, and a two-handed feeding move timed to the rising heat.
- **Commons clerk** (`records`): round spectacles, red neckerchief, leather satchel strap and bag, brass buttons, grey-brown hair; lifts the `JOURNALS` book and looks from it to the fire.
- **Firemen** (`westminsterHall`): brass-fronted fire helmets with comb and neck guard, brass chest badge, soot smudges, red, navy and gold neckerchiefs; the men on the ground, scaffold and roof move their arms with the water jets and axe.
- **Housekeeping sweeper** (`housekeeping`): grey hair, big moustache, flat cap, rolled sleeves, apron with bib and pocket; looks down at the ash and sweeps the broom back and forth.

Backgrounds stay calmer than the people: flat card walls, simple floors and one clear light source per set.

## Images used

No external images, photographs or paintings were downloaded or used. Every visual in the video is 3D geometry, procedural canvas texture, flame/ember/smoke particle mesh and vector text drawn in code by `engines/flat/skins3d/parlCore.js`, `parlModels.js`, `parlArtsA.js`, `parlArtsB.js`, `parlArtsC.js` and `parliament3d.js`:

- `fireStone` — hook: flames against a stone wall.
- `tallySticks` — carts of notched tally sticks, a board reading 1826, a workman and lantern.
- `furnace` — cutaway of the Lords chamber above the basement furnaces, two workmen.
- `floorFire` — the floor above the furnaces catching fire, thrones and benches.
- `burningPalace` — wide old Palace of Westminster (pre-1834 layout: Westminster Hall, St Stephen's Chapel, clock tower, Lords and Commons wings) burning beside the river.
- `records` — archive shelves, burning records, a clerk carrying the `JOURNALS` book.
- `westminsterHall` — Westminster Hall with scaffold, firemen, water arcs, a wind-vane and changing smoke.
- `housekeeping` — the final room: ledger, quill, tally sticks, ash, a workman sweeping, a window with the ruined Palace skyline.

The thumbnail (`thumbnail.png`, 1280x720) is drawn in code with the project's own fonts (Anton, Oswald) and the same paper-cut visual language; it is not a photo or an AI-generated image.

## Voice and sound

- Voice: `en-US-ChristopherNeural` (free Edge TTS, the channel's voice), speed 1.0, slow even pace (~134 wpm), generated by `engines/flat/voice.mjs`. Measured voice length 44.8 s; video 46.44 s including a 2.2 s tail.
- Music: none until the last line. A quiet synthesised low "paper" bed (from `engines/flat/bed.mjs`, made in code from sines and noise, no samples) fades in at 38.2 s — the start of "The sticks were obsolete." — and fades out by 46.4 s.
- No fire sound effects, no drum hits, no stingers.
- Mix: voice + bed, loudnorm to about -16 LUFS; AAC 48 kHz stereo, about 169 kb/s in the delivered files. Scripted mix measured -16.6 LUFS integrated, true peak -1.5 dBFS; after AAC the delivered file measures -16.6 LUFS and -4.3 dBFS peak. Voice-only section mean -17.6 dB; final-line section mean -17.7 dB (voice stays on top; the bed is subtle).

## Deliverables in this folder

| file | size | what |
|---|---|---|
| `parliament-fire-upload.mp4` | 42.0 MB (41,989,730 bytes) | final upload copy, under 50 MB. 46.38 s, 2160x3840, 30 fps, H.264 High 5.1, AAC 48 kHz stereo |
| `parliament-fire-4k-master.mp4` | 63.3 MB (63,347,393 bytes) | 4K master at higher bitrate (about 10.9 Mb/s). Same length, streams and audio |
| `thumbnail.png` | 170 KB | 1280x720 PNG thumbnail (Anton caps, crimson stamp, paper-cut 1834 Palace silhouette) |
| `titles.md` | 790 B | five plain question-style title options |
| `description.md` | 573 B | short honest description with the one comment question line, no links |
| `contact-sheet.jpg` | 206 KB | eight frames from the final 4K file (0.6, 3.8, 11.0, 20.5, 24.1, 28.2, 34.5, 42.5 s) in a 4x2 grid |
| `notes.md` | this file | sources, facts, images, sound and render notes |
| `story.json` | 2.6 KB | the episode script, beats, timing and look settings |

A copy of the upload file is also at `shorts/historycaps-parliament-fire.mp4` (42.0 MB), next to the earlier HistoryCaps Shorts. The voice files are in `voice/` (ignored by git, rebuilt by `voice.mjs`).

## Render and technical notes

- Engine: `engines/flat` with the new `parliament3d` skin (registered in `player3d.js`). Engine changes: `--res 2160` (and 1440), `--from/--until` segment rendering, `--gl` internal-resolution factor, `--crf`, fast in-page JPEG grab for 3D video frames, DPR-scaled GL and overlay canvases, level 5.1 + AAC stereo at 4K.
- Output: 2160x3840, 30 fps, H.264 High level 5.1, yuv420p, bt709, 46.38 s, 1393 frames, AAC 48 kHz stereo.
- **4K detail:** the 2160x3840 composite and every piece of lettering (beat tags, captions, comment card) are drawn natively at 4K. The 3D scene itself is rendered off-screen at 864x1536 and scaled 2.5x with smooth filtering into the 4K composite (`--gl 0.4`). This machine has no GPU: native-4K software WebGL needed 2-13 s per frame, and even with a 1080p 3D layer one frame took about 0.8-1.1 s. The result is a true 2160x3840 file with crisp 4K lettering and a softer 3D layer.
- Picture rendered in seven silent parts of about 6.64 s each (`--from 0 --until 6.64`, ..., `--from 39.84 --until 46.44`) at CRF 20, 157-213 s each, concatenated with ffmpeg. The voice + bed mix was encoded to AAC separately and muxed in.
- Master: single-pass CRF 21 from the concatenated parts, 63.3 MB. Upload copy: two-pass at 7000 kb/s, 42.0 MB, so it stays under 50 MB for YouTube.
- Stills were reviewed at 540 wide (15 frames across all beats, including tags, captions, the fade-out and the comment card); the burning-palace frame was reviewed at 4K from the test render; the `thumbnail.png` and `contact-sheet.jpg` were reviewed.

## Not checked

- No audio was listened to by ear. Levels, loudness and the bed's start/fade were measured by ffmpeg filters only.
- The video was not watched in motion or on a phone / in the YouTube uploader. Stills and frames extracted from the final 4K file were checked; caption timing comes from `voice/timing.json`.
- The 864x1536 3D layer at 2.5x upscale was checked at 4K only on the earlier burning-palace test (at 1080p 3D); the delivered file was checked through 540-wide stills and 360-wide contact-sheet frames, not at full 4K playback.
- Safe-margin and face/hand clearance were checked on stills for every shot, not on every frame in motion.
- The earlier Short's comment card wording is not reused; the new comment question is shown on its own.
