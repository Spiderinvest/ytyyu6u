# PUZZLE 004 - A Bat and a Ball Cost 1.10. How Much Is the Ball?

Brain Check, built and published on 3 December 2026. The board is answer-key entry 04 (Tricky Questions), which was
written and checked before this render existed: `b + (b + 1.00) = 1.10`, so `b = 0.05` and the bat is `1.05`, and the
two add up to `1.10`. Source for the puzzle: item 1 of the Cognitive Reflection Test (Frederick, 2005).

- **File:** `out/video.mp4`, 4.9 MB, 23.5 s of container (24.6 s of frames), 1080x1920, 30 fps, H.264 High at
  1.5 Mb/s with AAC 48 kHz mono. Delivery copy `shorts/braincheck-bat-and-ball.mp4`.
- **Voice:** `en-US-ChristopherNeural`, speed 1.5, 225 wpm over 23.5 s.
- **Run:** `PUZZLE 004` in the header, ring closing over ten seconds from 2 s.
- **Published:** https://youtube.com/shorts/MNeS_FB71qM - public, not made for kids, category Education, twelve tags
  (seven written, five the Studio box already carried from PUZZLE 003 and kept because they are still true of the
  channel: logic puzzle, find the odd one out, optical illusion, memory test, shorts). Read back in Studio after
  saving.

## Upload copy (ASCII only)

**Title**
A Bat and a Ball Cost 1.10. How Much Is the Ball? (49 characters)

**Description**
A bat and a ball cost 1.10 together. The bat costs 1.00 more than the ball. How much is the ball? Most people say
0.10, and 0.10 is wrong: if the ball were 0.10 the bat would be 1.10 and the pair would cost 1.20. Two balls plus
1.00 is 1.10, so two balls are 0.10, so the ball is 0.05. The bat is 1.05 and the two add up to 1.10.
#puzzle #riddle #brainteaser #shorts

**Tags**
puzzle, brain teaser, tricky question, bat and ball, cognitive reflection, riddles, brain check

**Pinned (not posted - no comment tool in this workspace)**
0.05. If you said 0.10, your brain answered a slightly different question. What did it answer?

## Two new pictures in the quiz skin

The board needed a written question and an arithmetic check, and the skin had neither: `board` is the number
sequence, `steps` draws the gaps between terms, `answer` is the big stamp, and the rest are the spot-it, illusion and
clock arts. So `engines/flat/skins/quiz.js` gained:

- **`problem`** - the question on the white card, one line at a time, each line fitted to the card width. The lines
  are data in the shot (`lines`), not drawn into the skin, so the question on screen is the question the key checked.
- **`working`** - the arithmetic, one row per said word, the last row the only one with the rule under it. Same
  reason: the rows are data (`rows`), so the sum on screen is the sum in the key.

Neither art decides an answer. If the sum were wrong the video would show a wrong sum in the channel's own typeface,
which is why the rows are copied from the key and not typed twice from memory.

## What was checked, and what was not

- The stills sheet was read before the render, twice: the first pass had a note under the trap board reading
  "BUT 1.10 + 1.10 IS 2.20", which is not the argument, and it was changed to "BUT THE PAIR COSTS 1.10".
- Decode is clean (`ffmpeg -f null -`), zero black frames at a 0.1 s / 10 % threshold, container 1080x1920 at 30 fps.
- The answer on screen (`0.05`) is the value in the answer key, and the arithmetic rows are the key's working.
- Anonymous oEmbed answers 200 with the right title and channel, so the cut is publicly playable.
- **Not checked:** the audio was not listened to, nothing was played start to finish on a phone, and no thumbnail
  exists (that needs the owner's phone verification).
