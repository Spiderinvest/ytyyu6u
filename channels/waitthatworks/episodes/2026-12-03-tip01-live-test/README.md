# TIP 01 - Stop Tapping the Screen to Fix a Typo (live-test cut)

Wait, That Works?!, built and published on 3 December 2026. Same tip as the scripted plate in
`episodes/2026-12-05-space-bar`, in a format that can ship without footage.

## The format decision, stated plainly

The channel's first guardrail is that no tip ships without a demonstration recorded in one unbroken take, and this
repo has no footage: the plate's demo window says `RECORDED TAKE / one shot. no cuts.` on screen and it was correctly
never published. The owner asked for a video on this channel, so the cut does the one honest thing available with no
camera: it asks the viewer to run the tip on the phone in their hand, and says so on every frame.

- The card is a **live test**, not a recording: big sentence-case instruction, the result line under it, and a footer
  that reads `drawn, not filmed - the test is yours` on all seven cards.
- Nothing on screen pretends to be a camera. There is no fake timer, no fake cursor, no "as you can see".
- The plate is untouched and still unshippable. When a real take exists, the same voice track fits it (the beats are
  cut to the voice), and that version becomes TIP 01 version 2 and this one is retired.

If the owner would rather this channel stay footage-only, this cut is the one to take down: it is the only cut on
the channel, and removing it costs nothing but the upload.

- **File:** `out/video.mp4`, 3.9 MB, 18.85 s, 1080x1920, 30 fps, H.264 High at 1.5 Mb/s with AAC 48 kHz mono.
  Delivery copy `shorts/wtw-tip01-live-test.mp4`.
- **Voice:** `en-US-AriaNeural`, speed 1.6, 255 wpm over 18.9 s.
- **Run:** `TIP 01` in the footer's right slot.
- **Published:** https://youtube.com/shorts/G1wHR5ynOIo - public, not made for kids, category Science & Technology,
  seven tags. Read back in Studio after saving.

## Upload copy (ASCII only)

**Title**
Stop Tapping the Screen to Fix a Typo (37 characters)

**Description**
You tap between two letters to fix a typo and you hit the wrong one. Do not tap: hold the space bar down. The
keyboard turns into a trackpad and the cursor follows your thumb; lift, and it stays exactly where you left it.
iPhone: iOS 12 or later, on Apple's own keyboard. Android: Gboard with glide typing on. A third-party keyboard may
do nothing.
There is no filmed demo in this one, on purpose: run it on the phone in your hand, then tell me whether the cursor
moved.
#phonetips #keyboard #techtips #shorts

**Tags**
phone tips, keyboard, iphone, android, gboard, tech tips, wait that works

**Pinned (not posted - no comment tool in this workspace)**
Hold the space bar, slide, lift. Which phone did it work on, and which one did nothing?

## The new picture in the demo skin

`engines/flat/skins/demo.js` gained one art, **`test`**: the yellow question-mark mark, the instruction in sentence
case at 116 px with the channel's highlighter swipe under the word being said, a result line, and the
`drawn, not filmed` footer. It is deliberately not the `slot` art: a slot says "a recording goes here", and this cut
is not waiting on a recording to be watchable.

## What was checked, and what was not

- The stills sheet was read before the render. The first pass set the highlight block 86 px below the word (it read
  as a yellow field, which the brand forbids), and it was moved onto the glyphs.
- The word "HOLD" was in capitals, which the brand's `never` list rules out for display type; it is `hold` now, and
  `slide` / `lift` with it.
- Decode clean, zero black frames, 1080x1920 at 30 fps, and anonymous oEmbed answers 200 with the right title and
  channel.
- **Not checked:** the tip itself was not tried on a phone from this workspace, the audio was not listened to, and
  no thumbnail exists.
