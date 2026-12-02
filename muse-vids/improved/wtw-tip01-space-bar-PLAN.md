# wtw-tip01-space-bar — EDIT PLAN (not a video)

- **Source:** `../shorts/wtw-tip01-space-bar-PLACEHOLDER.mp4` (Wait, That
  Works?!, TIP 01, "Stop Tapping the Screen to Fix a Typo", 19.62 s,
  1080×1920, engine `engines/flat` · demo)
- **Why no improved video was produced:** this file is a plate, not a shippable
  tip — the repo README says so ("a filming aid: the voice times the hold,
  the drag and the lift"), and the `demo` skin's own code refuses to fake a
  demonstration ("nothing here fakes a demonstration"). Every beat's art is
  the empty "RECORDED TAKE" slot. Editing around it would ship a tip with no
  demo, which breaks the channel's first guardrail (one unbroken take).
- **What it needs — one filmed take, ~20 s, phone screen recording:**
  1. Open a notes app with a typo. Tap between two letters, hit the wrong
     one (the problem, ~3 s).
  2. Hold the space bar down — the keyboard greys out into a trackpad (~3 s).
  3. Drag your thumb — the cursor slides to the typo (~4 s).
  4. Lift — the cursor stays exactly where you left it (~2 s).
  5. One line to camera (or on-screen text): "Try it, then tell me it didn't
     work. Which phone are you on?" (~4 s).
  - Film in one unbroken take, 1080×1920, 30 fps. No cuts, no speed ramps.
- **Assembly (once footage exists):**
  1. Drop the take into the slot — the skin already draws the frame, the VO
     (`channels/waitthatworks/episodes/2026-12-05-space-bar/story.json`,
     7 beats, Edge voice en-US-AriaNeural @ 1.6×) times the hold/drag/lift.
  2. Render with `engines/flat/render.mjs` from the episode folder.
  3. Re-encode crf 22 (delivery encode, matches the store) and rename
     `wtw-tip01-space-bar.mp4` (drop `-PLACEHOLDER` only when the real take
     is in).
  4. QC: hook text at 0 s, demo visible in the first second, duration 25–30 s.
- **What exists now:** the VO timing, the story.json, the slot art, and this
  plan. The only missing piece is the filmed take — that is a phone job, not
  a box job.
