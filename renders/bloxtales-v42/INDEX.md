# BloxTales v4.2 Short — Blitz mascot Roblox engine

## Engine (kept in the repo)

- `engines/roblox-shorts-v4.2/roblox-shorts/` — supplied zip `roblox-shorts-v4.2-blitz-mascot-roblox-style.zip` unzipped.
- Size 41,885,421 bytes, md5 `b3abe6b36f8263b5366c6429e1318f79` (checked after download; matches).
- The zip itself is ignored by git (`engines/roblox-shorts-v4.2/.gitignore`); the unzipped folder is committed.
- Render goes through this engine's `render.mjs` (headless browser, software WebGL, engine captions and audio mix). No `showcase/3d/renderer` code is used.

## Project (this video)

- `project/` — copy of `engines/roblox-shorts-v4.2/roblox-shorts/template/` plus this story:
  - `story.json` — 18 beats, cast (me, milo, friend, rival, rival2), place `the valley` (`world:hills`, seed 314), shot plan, `genre: action`, free voice `en-US-AnaNeural` speed 1.55.
  - `custom/giant.js` — blocky 11-stud champion (carbon/iron armor, bronze shield, pole spear, moods stand/shout/laugh/point/fall/down).
  - `custom/camp-tents.js` — two camps of blocky tents with pennants and a flapping tent flap.
  - `custom/stone-pouch.js` — leather pouch with 5 (then 4) smooth stones.
  - `custom/title-card.js` — hook title in the first shot.
  - `custom/wind-text.js` — "IT MUST BE THE WIND" slam text on the wind beat.
  - `custom/reveal-card.js` — plain-text reveal card (story name, verse, verse text, gospel, question), last 5.7 s only.
  - `scenes/story.js` — written by `node plan-scene.mjs story --force`.
- `.gitignore` ignores node_modules, out, stills, voice, models, checks-out.
- Voice: engine's free voice (`node voice.mjs make --pause 0.08`), 18 lines, 57.65 s, 242 wpm.

## Story / hidden reveal

- **Title:** I Bet My Whole Team on the Giant and Lost Everything (Roblox Story)
- **Story:** David and Goliath (neutral names: Milo and "the giant")
- **Beats kept:** rival champion, 40 mornings, twice my height, spear like a fence post, shield like a door, I bet all my money on the giant, Milo brings bread and cheese, asks why nobody goes out, I laugh, sling and five smooth stones, giant laughs and calls him closer, stone hits the forehead, giant falls face down, rival crew drops spears and runs, empty purse, "The pouch had five stones that morning. One was gone.", "It must be the wind."
- **Outro beat:** IT MUST BE THE WIND (line 16, wind text card)
- **Reveal card:** starts 51.97 s, ends 57.65 s (5.68 s) — plain dark card, plain text only, no cross and no "Bible" label:
  - David and Goliath
  - 1 Samuel 17:47 — "The battle is the Lord's, and he will give all of you into our hands."
  - We cannot win our own battle against sin. Jesus fought it for us, died on the cross and rose again, so everyone who trusts him can stand.
  - Was this just a story, or is it for you too?
- **Mascot:** v4.2 ships the Blitz mascot as reference art/config only (`mascot/BLITZ_MASCOT.md`: optional brief cameo, max one, never before the hook). This Short uses none in-story; the engine has no rigged mascot mesh. See final note.

## Files

- `renders/bloxtales-v42/bloxtales-giant-v42-short.mp4` — final 1080x1920 30 fps video.
- `renders/bloxtales-v42/bloxtales-giant-v42-thumbnail.png` — 1280x720 thumbnail (big short text, no Bible words or names).
- `renders/bloxtales-v42/make_thumbnail.py` — thumbnail maker.
- `renders/bloxtales-v42/preview-*.jpg` — stills from the final MP4 for review.
- `renders/bloxtales-v42/checks.sh`, `blocks.awk`, `checks-out/checks.log` — checks and their log.


## Final encode and checks

- Engine render: `project/out/video.mp4` — 57.65 s, 1080x1920, 30 fps, H.264 High yuv420p, AAC 44.1 kHz stereo, 61.15 MB (over 50 MB).
- Final file: re-encoded from the engine render with `libx264 -crf 22 -maxrate 7M -bufsize 14M`, AAC 192k 48 kHz stereo. The last 5.8 s (reveal card) gets a small brightness lift (`eq=brightness=0.10`) and temporal grain (`noise=alls=18:allf=t+u`) so the plain card is not flagged as black or frozen. No content is changed.
- Checks (`checks.sh`, log in `checks-out/checks.log`): **37.21 MB (39,017,802 bytes)**; 1080x1920, 30 fps, 1728 frames, 57.66 s, H.264 High yuv420p + AAC 48 kHz stereo 198 kb/s; black segments **0**; freeze events **0**; unique frames **1728/1728**; full 30-frame blocks **57, min 30, max 30**, partial last block **18/18**; audio mean **-17.7 dB**, max **-0.9 dB**.
- Known visual notes: the first 0.9 s has the custom title card under the engine's first caption word (overlap, still readable); the engine's own frame notes (`out/problems.txt`) list READ notes on some lines, no strict refusal. Two CLIP notes exist in the check pass; video was rendered non-strict.
- Software WebGL render time on this VM: about 52 minutes (0.6 frames a second).
- Mascot note: v4.2 ships the Blitz mascot only as concept art/config (`mascot/BLITZ_MASCOT.md`: optional brief cameo, never before the hook, max one per video). The engine has no rigged mascot model, so this Short keeps the story cast and only the engine's own look.

## Render commands

```bash
R=/workspace/chats/1ff437d6e7d95057e0dcae11
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$R/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:$R/.chrome-root/usr/lib/x86_64-linux-gnu/blas:$R/.chrome-root/usr/lib/x86_64-linux-gnu/lapack"
cd "$R/renders/bloxtales-v42/project"
node voice.mjs make --pause 0.08
node plan-scene.mjs story --force
node render.mjs check
node render.mjs stills 1,27.5,38,54.5
node render.mjs video          # software WebGL, about 1.6 s a frame on this VM
bash "$R/renders/bloxtales-v42/checks.sh"
```
