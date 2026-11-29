# Six channels, six engines

The six channels are six different formats that happen to be faceless, cheap and publishable daily. Each
one now has a production engine, a packaging pack and a finished demo short in this repo.

| channel | engine | look | demo | length |
|---|---|---|---|---|
| [BloxTales](https://youtube.com/@bloxtales-w7m) | `roblox-shorts/` (3D, pre-existing) | Roblox-style 3D, kid narrator | `shorts/grandma-cake-test.mp4` | 25.9 s |
| [Blitzstudios](https://youtube.com/@bltzstdio) | `engines/flat` · `arena3d` (3D run) | a dark lift shaft in 3D, neon HUD | `shorts/blitz-floor-50-3d.mp4` | 23.4 s |
| [Blitzstudios+](https://youtube.com/@bltzplus) | `engines/flat` · `arena` (puzzle) | same HUD, a solvable board | `shorts/blitzplus-x7-combo.mp4` | 18.5 s |
| [Were They Wrong?](https://youtube.com/@weretheywrongtv) | `engines/flat` · `verdict` | warm room, two people, evidence, vote bar | `shorts/weretheywrong-cake-xbox.mp4` | 18.5 s |
| [HistoryCaps](https://youtube.com/@historycaps) | `engines/flat` · `diorama3d` (3D) | a paper diorama in 3D, filmed with a long lens, newspaper type in front | `shorts/historycaps-beer-flood-3d.mp4` | 25.8 s |
| [Sticklabs](https://youtube.com/@sticklabsss) | `engines/flat` · `stick3d` (3D) | 3D stick figures in a white studio | `shorts/sticklabs-truth-day-3d.mp4` | 19.6 s |

Research behind the packs — what the six channels do, what the large channels in each niche do, and which
mechanics are actually supported by sources — is in [RESEARCH.md](RESEARCH.md).

The slate for the week of 30 November 2026 (14 shorts, two a day, with titles, descriptions, pinned comments and
the rules for deciding what becomes a longer video) is in [WEEK-2026-11-30.md](WEEK-2026-11-30.md).

Each released episode lives in its own folder, `channels/<name>/episodes/<date-slug>/`, with the story, its voice
track, its stills and its render. The `story.json` / `story3d.json` at the channel root are the original demos.
Voice and render run from inside the episode folder:

```bash
cd channels/historycaps/episodes/2026-11-30-war38
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.4
node ../../../../engines/flat/render.mjs stills --channel channels/historycaps/episodes/2026-11-30-war38 --res 720
node ../../../../engines/flat/render.mjs video  --channel channels/historycaps/episodes/2026-11-30-war38 --res 720
```

## What "an engine" means here

Two things, and both are in the folder:

1. **A renderer.** `engines/flat/` draws shorts from a `story.json` — 2D graphic cuts on a canvas, or 3D
   cuts in three.js (`"view": "3d"`), then pipes the frames into ffmpeg (~1 minute for a 20-second 2D
   video, ~2-3 minutes for the same length in 3D, on two cores). `roblox-shorts/` draws Roblox-style 3D
   (~30 minutes for 26 seconds here). None of them uses an image generator, licensed footage, Blender or
   Roblox Studio: every pixel is drawn by code the repo owns.
2. **A packaging pack.** `channel.json` in each channel folder is the channel's brain: positioning,
   audience, voice and speed, length and word count, the beat structure with timings, hook formulas,
   title rules and a title bank, the thumbnail rule, the comment bait, the posting cadence, KPI targets
   and the guardrails that keep the format from drifting.

A video is one `story.json` plus one `voice.mjs make`. That is the unit of work, and it is deliberately
small enough to do three times in an evening.

## The folders

```
channels/<name>/channel.json   the pack: format, hooks, titles, thumbnail, cadence, KPIs, guardrails
channels/<name>/story.json     the episode: beats, lines, pictures (the 2D cut)
channels/<name>/story3d.json   the same episode for the 3D renderer ("view": "3d", a skins3d skin)
channels/<name>/episodes/<date-slug>/story.json   one folder per released episode (its own voice/, out/, stills/)
channels/<name>/voice/         voice.mp3, timing.json (made by voice.mjs; not committed)
channels/<name>/out/video.mp4  the render (not committed; the published copy lives in shorts/)
channels/<name>/out-3d/        the same for story3d.json (not committed)
engines/flat/                  the engine: 2D player + four skins, 3D player + three skins, renderer,
                               music beds, voice tool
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

# the 3D cut of the same episode (stills-3d/, out-3d/)
node engines/flat/render.mjs stills --channel channels/historycaps --story story3d.json
node engines/flat/render.mjs video  --channel channels/historycaps --story story3d.json
```

`render.mjs check --channel …` prints the beat and shot plan and the total length before anything is
drawn. `--res 720 --until 12` gives a 20-second look at a third of the cost.

For BloxTales the loop is the other 3D engine's own: edit `roblox-shorts/story.json`, then
`node plan-scene.mjs story --force && node render.mjs video` (see `roblox-shorts/DIRECTING.md`).

HistoryCaps, Sticklabs and Blitzstudios are 3D as well, but through `engines/flat`'s three.js skins
(`diorama3d`, `stick3d`, `arena3d`) — same voice files, same captions, same mux. Blitzstudios+ and
Were They Wrong? stay 2D.

## Honest status

- The eight demos in `shorts/` (five 2D, three 3D) are rendered, with voice and a synthesised bed, and
  every shot was checked in stills before rendering. None has been reviewed with sound, and no one has
  watched them on a phone yet.
- The three 3D cuts reuse the 2D cuts' voice files word for word, so the two versions of an episode say
  exactly the same thing and can be compared shot for shot.
- BloxTales' 3D engine is the pre-existing one; its demo here is the "grandma can summon cake" test cut,
  not yet rewritten as an "In This World" episode. The pack describes the format to write next.
- KPI numbers in the packs are targets. Public analytics for these six channels are not available, and
  the comparable channels' view counts are exposure, not retention (see RESEARCH.md §4).
