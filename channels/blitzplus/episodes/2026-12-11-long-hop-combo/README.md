# Blitzstudios+ — Every Peg Doubles the Combo. Hit Nine in One Line. (11 December 2026)

Rendered on the 2D arena (`arena`), Puzzle 017.

- **File:** `shorts/blitzplus-long-hop-combo.mp4` — 23.3 s, 1080x1920, 30 fps, H.264 + AAC.
- **Voice:** `en-US-ChristopherNeural`, speed 1.6 (the channel's voice).
- **Title:** Every Peg Doubles the Combo. Hit Nine in One Line.
- **Description:** One ball, nine pegs. Each peg doubles the combo, but only if the next peg is further from
  the last one than the hop before it. The obvious line takes four pegs and stalls at x16. Puzzle 017.
  #puzzle #gaming #combo
- **Pinned comment:** What is your best chain? Comment the number.

## The puzzle, checked

The rule is stated once and used once: **a peg doubles the combo only when the hop that reaches it is longer
than the previous hop.** Two doubling hops give x4, three give x8; the cut shows x1 -> x4 -> x16 -> x32 ->
x512 across nine hops, which is 2^9 = 512 from the first peg (shown as x1). Short hops still score; they do
not double, which is the trap the obvious line falls into at x16 with the ball doubling back over its own
path. The solution is a zigzag: near, far, near, far, each hop longer than the last.

## Render

```bash
cd channels/blitzplus/episodes/2026-12-11-long-hop-combo
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.6
node ../../../../engines/flat/render.mjs stills --channel channels/blitzplus/episodes/2026-12-11-long-hop-combo
node ../../../../engines/flat/render.mjs video  --channel channels/blitzplus/episodes/2026-12-11-long-hop-combo
```

The first version of this episode was a "trap the straight-line bug" puzzle drawn on the `board` art. The
board draws its path as a fixed curve from the lower left into the bug, so the stills showed the line
nowhere near the pit the narration described. The episode was rewritten around the counter the skin does
draw honestly, and the old story folder was deleted.

## Not checked

No audio has been listened to, and the cut has not been watched on a phone.
