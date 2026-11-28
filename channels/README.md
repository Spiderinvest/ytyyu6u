# Six channels, six engines

The six channels are six different formats that happen to be faceless, cheap and publishable daily. Each
one now has a production engine, a packaging pack and a finished demo short in this repo.

| channel | engine | look | demo | length |
|---|---|---|---|---|
| [BloxTales](https://youtube.com/@bloxtales-w7m) | `roblox-shorts/` (3D, pre-existing) | Roblox-style 3D, kid narrator | `shorts/grandma-cake-test.mp4` | 25.9 s |
| [Blitzstudios](https://youtube.com/@bltzstdio) | `engines/flat` · `arena` (run) | game capture, HUD, neon | `shorts/blitz-floor-50.mp4` | 22.4 s |
| [Blitzstudios+](https://youtube.com/@bltzplus) | `engines/flat` · `arena` (puzzle) | same HUD, a solvable board | `shorts/blitzplus-x7-combo.mp4` | 18.5 s |
| [Were They Wrong?](https://youtube.com/@weretheywrongtv) | `engines/flat` · `verdict` | warm room, two people, evidence, vote bar | `shorts/weretheywrong-cake-xbox.mp4` | 18.5 s |
| [HistoryCaps](https://youtube.com/@historycaps) | `engines/flat` · `paper` | newsprint, halftone, rubber stamps | `shorts/historycaps-beer-flood.mp4` | 25.0 s |
| [Sticklabs](https://youtube.com/@sticklabsss) | `engines/flat` · `stick` | ink doodles, one marker colour | `shorts/sticklabs-truth-day.mp4` | 18.7 s |

Research behind the packs — what the six channels do, what the large channels in each niche do, and which
mechanics are actually supported by sources — is in [RESEARCH.md](RESEARCH.md).

## What "an engine" means here

Two things, and both are in the folder:

1. **A renderer.** `engines/flat/` draws 2D graphic shorts from a `story.json` (canvas → ffmpeg, ~1 minute
   for a 20-second video on two cores). `roblox-shorts/` draws 3D Roblox-style shorts (~30 minutes for a
   26-second video here). Neither uses an image generator, licensed footage, Blender or Roblox Studio:
   every pixel is drawn by code the repo owns.
2. **A packaging pack.** `channel.json` in each channel folder is the channel's brain: positioning,
   audience, voice and speed, length and word count, the beat structure with timings, hook formulas,
   title rules and a title bank, the thumbnail rule, the comment bait, the posting cadence, KPI targets
   and the guardrails that keep the format from drifting.

A video is one `story.json` plus one `voice.mjs make`. That is the unit of work, and it is deliberately
small enough to do three times in an evening.

## The folders

```
channels/<name>/channel.json   the pack: format, hooks, titles, thumbnail, cadence, KPIs, guardrails
channels/<name>/story.json     the episode: beats, lines, pictures
channels/<name>/voice/         voice.mp3, timing.json (made by voice.mjs; not committed)
channels/<name>/out/video.mp4  the render (not committed; the published copy lives in shorts/)
engines/flat/                  the 2D engine: player, four skins, renderer, music beds, voice tool
```

## The daily loop

```bash
# 1. write (one beat list per video; the pack says the shape)
$EDITOR channels/historycaps/story.json

# 2. voice (keep the same voice on every video — it is the channel)
cd channels/historycaps && node ../../engines/flat/voice.mjs make --provider free --speed 1.35 && cd ../..

# 3. look, with the sound off
node engines/flat/render.mjs stills --channel channels/historycaps

# 4. render
node engines/flat/render.mjs video --channel channels/historycaps
```

`render.mjs check --channel …` prints the beat and shot plan and the total length before anything is
drawn. `--res 720 --until 12` gives a 20-second look at a third of the cost.

For BloxTales the loop is the 3D engine's own: edit `roblox-shorts/story.json`, then
`node plan-scene.mjs story --force && node render.mjs video` (see `roblox-shorts/DIRECTING.md`).

## Honest status

- The five flat demos in `shorts/` are rendered, with voice and a synthesised bed, and were checked frame
  by frame in stills before rendering. They have **not** been reviewed with sound, and no one has watched
  them on a phone yet.
- BloxTales' 3D engine is the pre-existing one; its demo here is the "grandma can summon cake" test cut,
  not yet rewritten as an "In This World" episode. The pack describes the format to write next.
- KPI numbers in the packs are targets. Public analytics for these six channels are not available, and
  the comparable channels' view counts are exposure, not retention (see RESEARCH.md §4).
