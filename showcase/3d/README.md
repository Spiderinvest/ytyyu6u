# Sticklabs — Marker World (3D test)

The first channel, rebuilt in real 3D. Sticky is no longer a drawing: he is one body of clay-thick
capsule limbs with a real skeleton, standing in a white studio with one warm lamp that casts his shadow
on the floor. The film and the playable page are the same scene — the renderer asks the page for the
picture at 12.4 s and gets exactly what a person sees at 12.4 s.

Nothing here touches `schedule/`, `showcase/days/`, any finished day page or any existing mp4. This
folder is self-contained: its own `package.json`, its own three.js copy in `vendor/`, its own fonts.

## What is in here

| file | what it is |
|---|---|
| `index.html` | the playable page **and** the render page (`?render=1`). One page, so they cannot drift |
| `src/stickman.js` | the model. Real geometry and a joint per limb, built in code, no outside files |
| `src/heroes.js` | the registry a channel's character is added to |
| `src/studio.js` | the set: white room, caught floor, warm lamp with a real shadow, the tall box, the biscuit tin, the crate |
| `src/motion.js` | what he does: the 41-second cut, its three camera shots, its eleven lines, and the four button actions |
| `src/stage.js` | camera (wide / medium / close), the stop-motion clock, the lights hookup |
| `src/config.js` | every number a person would want to change: speed, stop-motion, colours, format |
| `audio.mjs` | the voice, the warm bed and four hand-placed thumps, mixed to `out/audio.wav` |
| `render.mjs` | draws 1080x1920 at 30 fps in a headless browser and encodes `test-clip.mp4` |

**The body.** `buildStickman()` returns a group with a real skeleton: `root → turn → fall → body`, then
hips → legs (hip → knee → ankle), torso → shoulders (shoulder → elbow → wrist), neck → head. The limbs
are capsules with a hand-pressed surface (a small vertex noise), a near-black outline shell for a marker
edge, and a tail. The head carries the cat face: two ears, two eyes with pupils, a nose, a cat mouth
(five mouth shapes), whiskers. It stands, walks, turns, waves, jumps, falls over and looks up because
every joint has a pivot, not because a drawing was swapped.

**The look.** A white room, a floor that receives the lamp's shadow (`SpotLight`, 1024 shadow map,
`PCFSoftShadowMap`), one warm lamp in shot, warm rims, and a stop-motion clock: the pose is sampled 14
times a second, held, then mixed 62 % back toward smooth motion, with a per-step jitter on the body and
the camera. `WORLD.stopMotion` at 0 gives you clean computer animation; 1 gives you full 14 fps.

**The cut** is 41.0 s: hook on frame one (his face, close), the tall box, the stretch, two jumps, the
fall, the crate, the grab, the share, the end card. Eleven lines, three shots, cut on the action.

## Re-render it

```bash
cd showcase/3d
npm install                      # puppeteer, ffmpeg-static, three, msedge-tts

node render.mjs --stills         # 14 stills into out/stills/ — look before you render
node render.mjs                  # test-clip.mp4 (41.0 s, 1080x1920, 30 fps, AAC)
node render.mjs --until 6        # the first 6 seconds, to check a change fast
node render.mjs --out x.mp4      # somewhere else
node check-page.mjs              # clicks every button on the playable page, writes out/page-*.png
```

The voice is generated once and cached in `voice/lines/`; after that a re-render needs no network. The
sound is placed at fixed times on the timeline (`CLIP.lines[].t`), so it cannot drift from the picture.

Headless Chrome needs its usual system libraries (`libnss3`, `libgbm1`, `libasound2`, …). On a normal
desktop `npm install` plus running it is enough.

## Change the speed

- **The playable page** runs on `WORLD.speed` in `src/config.js`: `1` is the shipped speed, `0.8` is a
  calmer one, `1.15` a busier one. It scales the whole toy, buttons included.
- **The film's speed is the voice.** `VOICE.rate` in `audio.mjs` sets how fast the lines are read
  (`'+34%'` now). If you change it, re-time `CLIP.lines[].t` and the `KEYS` in `src/motion.js` so the
  action still lands on the words — `node audio.mjs --check` prints each line against its window and
  names any line that runs over.
- **The stop-motion feel** is `WORLD.stopMotionFps` and `WORLD.stopMotion` together. Lower the fps to 12
  for a chunkier made-by-hand look, raise `stopMotion` to 1 to hold every sample.

## Add another channel's model (no copying)

Every channel gets its own look and its own body; the studio, the cameras, the page and the render path
stay shared, because that is what makes them one family without being clones.

1. Write `src/<channel>.js` — a new model file, **not** an edit of `stickman.js`. It must export
   `build(opts)` that returns a `three.Group`, and `pose(model, p)` that takes the same plain pose object
   (`x, y, z, ry, fall, lean, squash, armL…armRz, legL…kneeR, headPitch…`, `mouth`, `eyes`). Different
   proportions, different silhouette, different face — the pose vocabulary is the contract, not the shape.
2. Register it in `src/heroes.js` under a new key with its ink colour. `stage.js` builds whatever hero it
   is asked for (`createStage(canvas, { hero: 'myhero' })`).
3. Give it its own set: add a `build<Name>Studio()` in a new file next to `studio.js`. The lamp and the
   caught floor are the house rule; the props and the palette belong to the channel.
4. Give it its own `src/motion-<channel>.js` with its own `CLIP` (lines + shots + keys) and its own
   button actions. `render.mjs` reads one `CLIP`, so a second channel is a second script file, not a fork.

What must **not** be copied: the page, the renderer, the audio mix, the stop-motion clock, the three
cameras. If a channel needs a fourth shot, add it to `SHOTS` in `stage.js` so every channel gets it.
