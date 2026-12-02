# TIP 01 - Stop Tapping the Screen to Fix a Typo

**This is a scripted plate, not a publishable tip video.** The voice, the timing, the seven cards and the packaging
are done; the demonstration is not, because a demonstration has to be a recorded take and this repo has no footage.
The file is named `-PLACEHOLDER` for that reason.

- **File:** `shorts/wtw-tip01-space-bar-PLACEHOLDER.mp4` (19.6 s, 1080 x 1920, 1.7 MB)
- **The tip:** hold the space bar and drag to move the cursor, instead of tapping between letters.
- **The honest limit, spoken in the video:** iPhone needs iOS 12 or later and Apple's own keyboard; on Android it is
  Gboard with glide typing on; a third-party keyboard probably does nothing.

## What is on screen

Seven cards drawn by the `demo` skin: six `slot` cards, each naming one step of the tip at the top left, then the
`cta` card. The slot is the skin's placeholder for footage - it says `RECORDED TAKE / one shot. no cuts.` and, under
it, `the demo is filmed, not drawn`. So the demo window is empty on purpose, and the picture says so.

That is why this cut cannot be published as a tip. The channel's first guardrail is that no tip ships without a
recorded demo that works in one unbroken take, and this has no recording. The plate is the thing to film against:
play it on a phone and the voice tells you when to hold, when to drag and when to lift. Replace each `slot` card with
the take (or drop the recording into the slot the skin already reserves) and the same voice track still fits, because
the beats are cut to it.

## What was checked

- **Voice:** `en-US-AriaNeural` at speed 1.6, 81 words over 19.0 s = 256 wpm, inside the pack's 240-265.
- **Stills:** `render.mjs stills --res 1080` and the contact sheet read back. Two tip lines ran under the `ONE TAKE`
  badge (`The keyboard becomes a trackpad`, `Android: Gboard, glide typing on`) and were shortened.
- **Render:** 20.5 s at 30 fps, delivered copy re-encoded at crf 22 (1.7 MB), decodes with zero errors.
- **`render.mjs check`:** prints `run TIP 01 · title 37 chars, "Stop Tapping the Screen to Fix a Typo" · thumbnail missing`.

## What was not checked, and what is wrong

- **No demo was recorded, so nothing in this file has been demonstrated.** No phone was used, nothing was measured,
  and the guardrail is unmet. Do not upload this as a tip.
- **The run number is not on screen.** The `demo` skin's footer prints `ONE TAKE` where the pack wants `TIP 01`;
  `TIP 01` lives in `story.json` and in `check` only. Changing the skin is an engine change and was out of scope here.
- **The captions repeat the tip lines.** The voice says "on iPhone this is iOS 12 and later" while the card says the
  same thing; that is fine for a plate and should be trimmed when the take exists.
- No audio was listened to and nothing was watched on a phone.

## Upload copy, for when the take exists (ASCII only)

**Title:** Stop Tapping the Screen to Fix a Typo (37 chars)

**Description:**
Tapping between two letters to fix a typo lands you next to the letter you wanted, so you tap again.
Hold the space bar instead: the keyboard turns into a trackpad and the cursor goes where your thumb goes. Lift, and
it stays.
On iPhone this is iOS 12 and later, with Apple's own keyboard. On Android it is Gboard with glide typing on. A
third-party keyboard probably does nothing.
#tips #tech #shorts

**Pinned:** Hold the space bar and drag. Which phone are you on? If nothing moved, tell me the keyboard and I will
test it.

**Audience:** not made for kids. **Visibility:** private until a filmed take is watched back once.
