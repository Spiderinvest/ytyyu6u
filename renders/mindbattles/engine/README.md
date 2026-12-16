# Mind Battles Studio

A static, browser-based 3D arena story engine for vertical 9:16 Shorts. It replaces the old stick-figure starter with real articulated 3D fighters, a lit stone arena with ink outlines, real battle actions, a broadcast overlay, an original procedural score and a fixed-clock MP4 export that needs no Python server.

## Run it

Open `index.html` in a modern desktop browser (Chrome or Edge recommended for MP4 export). Everything is local and static: no build step, no server, no network calls. If your browser blocks module scripts from `file://`, serve this folder from any static host (GitHub Pages, Netlify, Cloudflare Pages) or run `npx serve .` once on a computer.

## What is in the studio

- **Storyboard** — add, duplicate, delete and reorder-by-time beats. Each beat has a start/end time, a caption, a left action, a right action, an arena effect and a camera rig.
- **Script to scenes** — paste a script, one line per beat. The studio splits it into timed beats with captions, actions and camera moves.
- **Captions** — uppercase broadcast captions with automatic keyword highlighting and fit-to-width wrapping.
- **Audio** — the built-in score is generated in the browser (drums, bass, brass stabs, risers, impacts, water, crowd, reveal pad). You can also upload your own audio track for preview. Export the built-in score as WAV.
- **Preview** — play, pause, scrub, step one frame with arrow keys, space to play. Optional score preview.
- **Export** — `Export MP4` renders 1080x1920 at 30 fps with H.264 video and Opus audio in the browser using WebCodecs. `Export WAV` saves the score. `Save JSON` / `Import` move a project between machines.
- **Autosave** — the current project is kept in `localStorage`.

## Fighters and actions

Two original 3D fighters: **Eli** (blue tunic, gold trim, cape, headband, staff) and the rival champion (horned helm, red armor, spiked mace). Both are built from articulated 3D parts with inverted-hull ink outlines. A 450-figure instanced crowd fills the tiered stands.

Actions: `idle`, `ready`, `charge`, `strike`, `block`, `dodge`, `fall`, `victory`, `taunt`, `work`, `cast`, `pour`, `guard`.

Arena effects: `clash`, `water`, `spark`, `fire`.

Camera moves: `push`, `pull`, `orbit`, `orbitR`, `sweep`, `crane`, `crash`, `low`, `wide`, `track`.

## Files

```
engine/
  index.html          studio UI
  styles.css          studio theme
  project.json        default Episode 01 project (also embedded in src/project.js)
  render.html         headless render page (no UI)
  src/
    project.js        default project + normalization
    characters.js     fighters, poses, 450 crowd
    arena.js          arena, lights, stands, jars, trench, fire/water/clash FX
    overlay.js        HUD, captions, hook, reveal card
    engine.js         stage orchestration + camera rigs
    audio.js          procedural score + WAV encoder
    mp4.js            WebCodecs H.264/Opus MP4 writer
    render.js         headless API (renderFrame / renderSegment / renderAudio)
    main.js           studio logic
  vendor/             Three.js r187, mp4-muxer, Anton / Inter / Montserrat fonts
```

## Headless cloud render

The repo root holds the scripts used to render Episode 01 without a desktop:

```
node renders/mindbattles/stills.mjs "0.4,2,30,46.6,53"     # review stills
bash renders/mindbattles/run_render.sh                      # resumable segments + score
node renders/mindbattles/render_segments.mjs 0 348 out.mp4  # one segment
node renders/mindbattles/render_segments.mjs audio out.wav  # score only
```

Segments are concatenated with ffmpeg and muxed with the WAV score.

## Assets and licenses

- Three.js r187 — MIT.
- mp4-muxer — MIT.
- Anton, Inter, Montserrat — SIL Open Font License.
- All models, arena geometry, textures, effects, UI and music are original and generated in code. No third-party art, no AI-generated images, no stock audio.
