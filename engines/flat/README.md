# flat — the channel engine

Seven channel looks, two renderers. Every frame is drawn in headless Chrome and piped straight into
ffmpeg, so a 20-second short takes about a minute flat and two to three minutes in 3D on a machine with
no GPU.

- **2D** (`player.html`, `skins/`): flat graphic cuts on a canvas.
- **3D** (`player3d.html`, `skins3d/`): real three.js sets — a stick figure in a white studio, a lift
  shaft, a paper diorama — filmed by a moving camera.

Both read the same `voice/timing.json`, cut on the same words, draw the same karaoke captions and mux the
same way, so an episode can be rendered in either look from one voice track. It is the sibling of the
Roblox-look engine in `roblox-shorts/` (BloxTales), which films a full game world; this one keeps the
scene small enough to render a video while you make the next one.

## Run it

```bash
cd engines/flat && npm install          # puppeteer + ffmpeg-static + the voice tool
cd ../..

# one channel, end to end
cd channels/historycaps
node ../../engines/flat/voice.mjs make --provider free --speed 1.35   # voice/voice.mp3 + timing.json
cd ../..
source ../env.sh 2>/dev/null || true    # LD_LIBRARY_PATH for Chrome on this box
node engines/flat/render.mjs stills --channel channels/historycaps    # one picture per shot + a sheet
node engines/flat/render.mjs video  --channel channels/historycaps    # out/video.mp4
```

Flags: `--res 720` (quick look), `--until 12` (first 12 s), `--silent` (no voice or bed), `--out file.mp4`,
`--story story3d.json` (render the 3D cut instead; its output goes to `stills-3d/` and `out-3d/`).

`node render.mjs check --channel ...` prints the beat/shot plan and the total length without drawing.

## The script

A channel owns one file, `channels/<name>/story.json`. It is the same file the voice tool reads, so a
script is written once.

```json
{
  "skin": "paper",
  "channel": "HISTORYCAPS", "handle": "@HistoryCaps", "date": "OCTOBER 1814",
  "mood": "paper", "fps": 30, "captions": "karaoke", "captionWords": 5,
  "cta": "NEW WEIRD HISTORY DAILY",
  "run": "DAY 12",
  "voice": { "provider": "free", "id": "en-US-ChristopherNeural" },
  "beats": [
    { "line": "On October 17th, 1814, London was hit by a tsunami.",
      "shots": [
        { "on": 0, "art": "headline", "kicker": "OCTOBER 17, 1814", "lines": ["LONDON WAS HIT", "BY A TSUNAMI"] },
        { "on": "tsunami", "art": "street", "flood": 0.12, "label": "TOTTENHAM COURT ROAD" }
      ] }
  ]
}
```

- `line` is what the voice says. Everything is timed to it: `voice/timing.json` gives the start and end of
  every word, and a shot's `"on": "<word>"` cuts exactly on that word (matching is case- and
  punctuation-blind). `"on": 0` or no `shots` at all means one picture for the line.
- `art` names a picture the skin knows (`skins/<skin>.js`). Every other key on the shot is handed to that
  picture as `p`, so a skin can take any parameters it wants — this is the whole authoring surface.
- `mood` picks the music bed (`bed.mjs`), `cta` is the one line under the captions, `tail` is how long
the last picture is held after the voice stops.
- `run` is the series number this cut belongs to (`"DAY 12"`, `"PROTOTYPE 052"`, `"VERDICT 09"`). Every
  skin prints it in the footer's right slot, in its own type, from the first frame to the last; the older
  key `ep` is read as the same thing. `render.mjs check` names the run and says when a script has none.
- `look` tunes the house look for this one episode (see below); leave it out and the defaults apply.

## The skins

| skin | channel | the look | pictures |
|---|---|---|---|
| `paper` | HistoryCaps | newsprint, halftone, paper cut-outs, rubber stamps | `headline` `street` `wave` `barrel` `stamp` `fact` `map` `figures` `cellar` `quote` |
| `stick` | Sticklabs | ink doodles on warm white, one marker colour | `title` `stage` `phone` `crowd` `chart` `tower` `word` |
| `arena` | Blitzstudios, Blitzstudios+ | game capture: dark UI, grid, neon HUD, scanlines | `elevator` `mine` `board` `combo` `fail` `win` `hud` |
| `verdict` | Were They Wrong? | a warm room, two people, evidence, a vote bar | `room` `closeup` `object` `split` `vote` `flashback` |

## The look

Every cut, in every skin, is finished by `look.js` — the engine owns this, so a channel cannot render
without it and a new skin gets it for free:

- **Camera.** Four moves in rotation, one per shot: an eased push in, a sideways truck, a carried arc,
  and a quick punch that arrives and holds. The move is picked from the shot itself, not the clock, so a
  still stays reproducible; all of them ease out, so the move slows into the cut instead of running into
  it, and the frame is scaled just enough that a truck never uncovers an edge. On top of the move: 1-2 px
  of handheld drift and a hair of scale that settles in 0.2 s after each cut.
  The reason is that a video where every cut pushes in by the same amount at the same speed reads as a
  template even when each frame is good. `variety: 0` puts the single push back.
- **Grade.** A warm top and a cool bottom at low opacity, putting every palette in the same light.
- **Vignette and grain.** A soft vignette and film grain that is re-offset every frame, so it moves
  rather than sitting on the picture as a texture. The grain tile is made once and tiled.
- **Encode.** `render.mjs` scales with lanczos, tags the picture bt709 (a phone then shows the colour it
  was graded in), encodes at crf 17 with `-tune animation` and 2-second keyframes.

On the 3D side the same look adds `NeutralToneMapping` (a filmic highlight rolloff instead of clipped
whites), a warm rim light in `studioLight`, and feathered contact shadows in `kit3d.js`. A 3D skin poses
its own camera, so the look adds only what a camera operator adds after the setup — a hair of roll and a
slow slide (`LOOK.lens`, called once per frame after the skin has placed the camera).

The defaults are deliberately low, because a skin already has its own palette and usually its own
vignette: the house look is there to put the seven skins in one light, never to re-light them. Any
episode can tune or switch a part off:

```json
"look": { "push": 0.04, "drift": 1.2, "settle": 0.006, "grade": 0.07, "vignette": 0.12, "grain": 0.05, "variety": 1 }
```

`0` turns that part off. Everything else about the skin (palette, type, masthead, captions) is untouched.

## The 3D skins

A 3D script sets `"view": "3d"` and names a skin in `skin`; it then renders through `player3d.html` with
the same `beats`, `shots`, `on`-a-word cuts and `p` props as a 2D script:

```json
{ "view": "3d", "skin": "stick3d", "channel": "STICKLABS", "fps": 30, "beats": [ … ] }
```

| skin | channel | the set | pictures |
|---|---|---|---|
| `stick3d` | Sticklabs | 3D stick figures, white seamless studio, speech bubbles anchored to the heads | `title` `stage` `phone` `crowd` `chart` `tower` `word` |
| `arena3d` | Blitzstudios | a lift shaft you ride down, neon floor markers, HUD, a city with nobody in it | `elevator` `board` `combo` `city` `fail` `win` `hud` |
| `diorama3d` | HistoryCaps | a card-and-paper diorama of a street, water volumes, a barrel, a rubber stamp | `street` `wave` `barrel` `fact` `stamp` `cellar` |

A 3D skin is an ES module with four parts:

```js
import { box, cyl, stick, stickFace, poseStick, frameSubject } from './kit3d.js';
export default {
  name: 'mine',
  init(ctx) {},        // lights and backdrop, once
  build(c) {},         // the meshes for this shot: c.world is emptied before every cut
  update(c) {},        // move them: everything is a function of c.t, so a still is reproducible
  overlay(ctx, c) {},  // its type and HUD, on the 2D canvas over the 3D one
  frame(ctx) {},       // grain, vignette, scanlines
};
```

`kit3d.js` holds the shared pieces: `stick()` (a 3D figure of cylinders with a pivoted pose and a face),
`shadow()` (a contact shadow, so a figure stands on something), `box/cyl/sphere/plane`, `studioLight`,
`gridFloor`, and `frameSubject(camera, { h, w, margin, screenMid, zoom })` — the camera move every shot
uses: fit the subject in the safe area between the header and the caption band, then push in.

Rendering is three.js r187 from `node_modules` through an import map; nothing is fetched at picture time.

## A 2D skin

A skin is a plain object registered on `window.FLAT.skins`:

```js
window.FLAT.skins.mine = {
  accent: '#ff0000',            // the spoken word in the captions
  init(ctx) {},                 // pre-render textures once (optional)
  art(ctx, c) {},               // one picture; c has { t, k, local, dur, beat, shot, p, said(n), after(n) }
  captions(ctx, c) {},          // optional: c.group (the words on screen), c.active (index being said)
  frame(ctx, c) {},             // optional: masthead, footer, grain, vignette, drawn over everything
};
```

`c.p` is the shot object from `story.json`. `c.said(n)` is true once the n-th word of the line has been
spoken, so type and highlights can arrive with the voice; `c.k` runs 0→1 across the shot.

Add a skin by writing `skins/<name>.js` and adding one `<script>` line to `player.html`. Each skin file is
wrapped in an IIFE because classic scripts share one global scope.

## Rules the engine holds so a skin cannot cheat

- **Cut on the word, never between words.** Shot times come from the voice, so a cut always lands on the
  syllable the script asked for. A shot with no room is pulled back to the previous cut.
- **One second of picture per three to five words.** `captionWords` and the beat length decide the pace;
  beats that are too long for their word count are visible in `check`.
- **Captions are karaoke.** The words on screen are the words being said, the spoken one is accented.
  This is the retention device, not decoration — a viewer who has sound off still reads the video.
- **The footer never moves.** Channel, handle, run and CTA are the same in every frame of every
  video, so the channel is recognisable without a logo.
- **The run is on screen.** A cut in a numbered series prints its number in the footer's right slot,
  under the skin's own type, so the series is visible in a screenshot with no caption and no sound. A
  cut with no run number is a one-off, and one-offs do not build a channel.
- **No picture is drawn outside the safe area.** Art lives in 262–1462 px, captions in 1502–1772, the
  footer at 1846; a skin that draws elsewhere will be covered by the caption band.
- **Everything is a function of `t`.** No state accumulates between frames, so a still at 12.4 s is the
  same picture whether it is drawn first or last.

## Music

`bed.mjs` synthesises a quiet bed per mood from detuned sines, a click and a hiss, low-passed, mixed
14 dB under the voice. Nothing is downloaded and nothing is licensed. `bedLevel` in `story.json` raises
or lowers it.

## Adding a channel

1. `mkdir channels/<name>` and copy the closest `channel.json` (the packaging rules) and `story.json`.
2. Write the beats. Check them with `node render.mjs check`.
3. `voice.mjs make` (pick a voice and keep it forever — the voice is the channel).
4. `render.mjs stills`: look at every picture with the sound off. If a still does not say its sentence,
   fix that beat before rendering video.
5. `render.mjs video`. Post. Read the retention graph, not the view count.
