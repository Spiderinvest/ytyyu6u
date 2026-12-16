# BloxTales — Brainrot: Episode 1

## Title
I Chanted at the Gold Statue and Lost My Brother (Roblox Story)

## Deliverables
- `bloxtales-brainrot-episode-1-short.mp4` — clean 1080×1920 Short, 30 fps, 76.00 s, 2280 frames, 44,271,286 bytes, H.264 High + AAC stereo 48 kHz.
- `bloxtales-brainrot-episode-1-thumbnail.png` — 1280×720 PNG thumbnail. Text: “THE TOWN IS FULL OF BRAINROT” and “BRAINROT: EPISODE 1”. No Bible words or names.
- `bloxtales-brainrot-episode-1-description.txt` — upload description with `Brainrot: Episode 1`; no Bible words or names.

## Story
**The Golden Calf** — Exodus 32:4. A modern town square goes brainrot-mad. Joe goes up the hill for a meeting. Mia takes the town's gold and builds a gold bull. Dan passes the bag, and his brother Sam cheers the loudest. One small gold earring stays on the table; Dan tells himself he will give it later. Joe comes down with two stone slabs, smashes the bull and burns it to powder. He calls, “Who is on my side?” Sam leaves with Joe, and Dan never sees his brother again. The last seconds reveal the story, verse, gospel, and question.

- **Series / on-screen badge:** `Brainrot: Episode 1` (top-left pill and caption label).
- **Clue / payoff:** “one small gold earring on the table” → “One small gold earring was still on the table.”
- **Verse:** Exodus 32:4 — “He took the gold from them, formed it in a mold, and cast an image of a calf.”
- **Gospel:** We trade the living God for small things we can hold, and that is sin. Jesus went to the cross for that sin, rose again, and calls everyone who trusts him back to God.
- **Question:** Was this just a story, or is it for you too?
- **Outrage beat:** The dust moved. It must be the wind. **IT MUST BE THE WIND.**

## Engine and pipeline (chat pipeline, no renderer website)
- Engine: new Roblox engine (`roblox-shorts`) in `showcase/3d/renderer/engines/real-roblox.js`. New sets `brainrot-square`, `brainrot-mob`, `brainrot-ash`, first-person camera.
- Channel kit: `showcase/3d/renderer/channel-kit.js` → `bloxtales` = Brainrot: Episode 1 (script, title, series, reveal, outro).
- Overlay: series badge and caption label in `showcase/3d/renderer/overlay.js`; stronger animated reveal sheen so the reveal has no hold over 0.1 s.
- Local render: serves `showcase/3d` on `127.0.0.1` with headless Chrome (`puppeteer`). `render_segments.mjs` + `segment.html` render resumable frame ranges through the real engine and the repo's WebCodecs writer. `render_audio.mjs` renders the 76 s music bed from `synth.js`. Segments were joined with the repo's ffmpeg. `stills_local.mjs` + `stills.html` are the stills check. `render_local.mjs` is the single-pass local driver.
- The renderer website / preview site was not used.

## Checks (final file)
- **Format:** 1080×1920, 30 fps, 76.00 s, H.264 High (yuv420p), AAC LC stereo 48 kHz.
- **Frames:** 2280 frames total; 2280/2280 unique (framemd5); 0 adjacent duplicates; every 30-frame scene block has 30 unique frames.
- **Black frames:** 0 events (`blackdetect=d=0.01:pix_th=0.10`).
- **Holds:** `freezedetect=n=0.003:d=0.1` → 13 events, maximum 0.1 s, 0 events over 0.1 s.
- **Audio:** mean −31.3 dB, max −12.3 dB.
- **Reveal card:** checked in `check/final-75.8.png` (last frame) — story name, verse reference, verse line, gospel and question readable; badge and payoff line do not overlap.
- **Thumbnail:** 1280×720 RGB PNG, big short text, no Bible words or names.
- **Title/description:** no Bible words or names; title ends with `(Roblox Story)`.
