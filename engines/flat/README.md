# flat — the 2D channel engine

Four channel looks, one renderer. It draws every frame on a canvas in headless Chrome and pipes the
frames straight into ffmpeg, so a 20-second short takes about a minute on a machine with no GPU.

It is the sibling of the 3D engine in `roblox-shorts/` (BloxTales). That one builds a 3D scene and films
it; this one draws flat graphic shorts, which is what the other five channels need and what makes a daily
upload possible.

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

Flags: `--res 720` (quick look), `--until 12` (first 12 s), `--silent` (no voice or bed), `--out file.mp4`.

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
- `mood` picks the music bed (`bed.mjs`), `cta` is the one line under the captions, `tail` is how long the
  last picture is held after the voice stops.

## The skins

| skin | channel | the look | pictures |
|---|---|---|---|
| `paper` | HistoryCaps | newsprint, halftone, paper cut-outs, rubber stamps | `headline` `street` `wave` `barrel` `stamp` `fact` `map` `figures` `cellar` `quote` |
| `stick` | Sticklabs | ink doodles on warm white, one marker colour | `title` `stage` `phone` `crowd` `chart` `tower` `word` |
| `arena` | Blitzstudios, Blitzstudios+ | game capture: dark UI, grid, neon HUD, scanlines | `elevator` `mine` `board` `combo` `fail` `win` `hud` |
| `verdict` | Were They Wrong? | a warm room, two people, evidence, a vote bar | `room` `closeup` `object` `split` `vote` `flashback` |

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
- **The footer never moves.** Channel, handle, CTA and safe area are the same in every frame of every
  video, so the channel is recognisable without a logo.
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
