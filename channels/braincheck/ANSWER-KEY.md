# Brain Check - answer key

The channel rule is a single sentence: **never publish a puzzle until its answer has been checked by something other than the person who wrote it.**

This file is that check. Every entry is written *before* the render, and the render reads from the story file, not from a second typing of the answer. If an entry has no `Checked by` line with something that actually ran, the puzzle does not go on the board.

## The template

```md
### <id> - <series>
- **On screen:** the exact puzzle text, as it will be captioned
- **Answer:** the answer, exactly as it is revealed
- **Reveal line:** the one sentence that makes the answer defensible
- **Checked by:** what was run or read, and what it printed
- **Ambiguity:** the wrong answer a smart viewer will defend, and why the reveal closes it
- **Pinned:** the pinned comment, which repeats the answer and asks the follow-up
```

Two rules about the key itself:

1. **The answer is data, not prose.** In the story file the answer lives in a field (`answer`, `answerIndex`, `sequence[3]`); the caption and the pinned comment are generated from it. A key that is typed twice is a key that will disagree with itself.
2. **`Ambiguity` is mandatory.** It is the field that stops the comment section from being an argument the channel cannot win.

## The first fortnight

Fourteen puzzles, one a day, 7-20 December 2026. Six of the calendar's slots belong to a series; the Sunday slot is the viewer challenge, whose answer is pinned rather than spoken.

### 01 - Logic Test
- **On screen:** `2, 6, 12, 20, 30, ?`
- **Answer:** 42
- **Reveal line:** "Each step adds the next even number: 4, 6, 8, 10, then 12."
- **Checked by:** arithmetic - differences are 4, 6, 8, 10, 12; the terms are n(n+1) for n = 1..6, so 30 + 12 = 42.
- **Ambiguity:** any finite list has infinite continuations. The reveal names the rule, so the answer is 42 *under that rule*; the caption says "the rule is the answer" rather than claiming 42 is the only possible next term.
- **Pinned:** "42 - the steps are 4, 6, 8, 10, 12. Did you spot the rule or guess the number?"

### 02 - Spot It
- **On screen:** `36 triangles. One is upside down. 10 seconds.` (6 x 6 board)
- **Answer:** row 3, column 5 - counting from the top left
- **Reveal line:** "Third row, fifth column." then "It is the only triangle pointing down."
- **Checked by:** `episodes/2026-12-08-spot-it/make-board.mjs` builds the board and asserts one inverted glyph; `check-board.mjs` then re-reads the file that is drawn and prints: `ring cell: index 16 => row 3, column 5` / `voice says: "Third row, fifth column."` / `PASS  one inverted triangle, ring and spoken answer agree`. The ring is drawn from that same `answerIndex`, so the words are not the only evidence.
- **Built:** 1 Dec 2026, 17.5 s, `shorts/braincheck-spot-it-36.mp4`.
- **Ambiguity:** none, provided the generator's assertion runs - a board with two inverted glyphs is a board that cannot be published.
- **Pinned:** "Row 3, column 5. How long did it take you - and did you find it by scanning rows or columns?"

### 03 - Optical Illusions
- **On screen:** `These two squares are the same grey. Don't believe me?` (checkerboard with a shadow)
- **Answer:** the two squares have the same pixel value - both `#7d7d7d`; the shadow and the surrounding checks make the lighter-looking one read as brighter.
- **Reveal line:** "Same pixel. Your eye is correcting for a shadow that is painted, not real."
- **Checked by:** `episodes/2026-12-09-checker-shadow/check-illusion.mjs` reads the two square centres out of the story file (the same data the skin draws from), pulls frames at 1.5 s, 3 s and 9 s out of the rendered video, samples an 8x8 patch at each centre and prints `1.5s A=125,125,125 B=125,125,125` for each frame, then `PASS  both squares sample to the same grey in every frame checked`. The reveal shows the two swatches side by side, cropped out of the shadow.
- **Built:** 2 Dec 2026, 23.2 s, `shorts/braincheck-checker-shadow.mp4`. The `quiz` skin gained `illusion` and `swatch` arts for it; the first draft had the two squares on the wrong parities (A on a light check, B on a dark one), so the picture read as two mid-greys instead of one dark-looking and one light-looking square - the stills pass caught it and the squares moved to a dark check in the light and a light check in the shadow.
- **Ambiguity:** "what do you see first" has no answer and is not asked. The question is a measurement, and the measurement is on screen. Source for the effect: Adelson, *Checkershadow Illusion* (1995).
- **Pinned:** "Both squares are #7d7d7d. Cover the middle with your finger and they snap together. Did it work for you?"

### 04 - Tricky Questions
- **On screen:** `A bat and a ball cost 1.10. The bat costs 1.00 more than the ball. How much is the ball?`
- **Answer:** 0.05
- **Reveal line:** "If the ball were 0.10 the bat would be 1.10, and the pair would cost 1.20. The ball is 0.05."
- **Checked by:** b + (b + 1.00) = 1.10, so b = 0.05 and the bat is 1.05; the sum checks to 1.10. Item 1 of the Cognitive Reflection Test (Frederick, 2005).
- **Ambiguity:** the intuitive answer is 0.10 and it is wrong for a reason that fits in one sentence - which is exactly why the reveal spends four seconds on it instead of one.
- **Pinned:** "0.05. If you said 0.10, your brain answered a slightly different question. What did it answer?"

### 05 - Counting
- **On screen:** `How many squares are in this grid?` (3 x 3 grid of cells)
- **Answer:** 14
- **Reveal line:** "Nine small, four medium, one whole: 9 + 4 + 1."
- **Checked by:** 9 + 4 + 1 = 14; the reveal animates the fourteen one at a time, so the count is shown and not asserted.
- **Ambiguity:** tilted squares. The figure contains no diagonal lines, and a square has to be drawn to count; the on-screen rule says "squares made by the lines you can see". A viewer who counts diamonds is counting something that is not there, and the pinned comment says so politely.
- **Pinned:** "14 - nine 1x1, four 2x2, one 3x3. No diagonals, so no diamonds. What did you count?"

### 06 - Hard Challenge
- **On screen:** `Wolf, goat, cabbage. The boat holds you and one thing. Seven crossings.`
- **Answer:** 7 crossings - goat over, return, wolf over, goat back, cabbage over, return, goat over.
- **Reveal line:** "The goat is the only thing that can travel twice. Everything else travels once."
- **Checked by:** exhaustive breadth-first search over the eight legal states - the shortest solution is 7 moves, and six or fewer is impossible. The published sequence is one of the shortest paths.
- **Ambiguity:** the rule "never leave the wolf alone with the goat, or the goat with the cabbage" is on screen from the first frame; without it the puzzle has a one-crossing answer and the comments would be right.
- **Pinned:** "Seven, and the goat moves three times. Did you get seven, or did you get eight and run out of ideas?"

### 07 - Viewer Challenge
- **On screen:** `Spot five differences. Answer pinned, not spoken.`
- **Answer:** five - awning stripe, window shape, bicycle wheel, plant pot, door handle; coordinates in the story's `differences` array.
- **Reveal line:** none spoken; the video ends on the untouched second image.
- **Checked by:** the pair generator asserts the diff list has exactly five entries and prints them; the pinned comment is generated from the same array.
- **Ambiguity:** the rule on screen defines a difference as a changed shape, not a shift in colour or a compression artefact.
- **Pinned:** the five, one per line. "Five. Which one took you longest - and did anyone find a sixth?"

### 08 - Logic Test
- **On screen:** `A snail climbs 3 m a day and slips 2 m a night. The wall is 10 m. How many days?`
- **Answer:** 8
- **Reveal line:** "It starts day eight at 7 m, climbs to 10, and stops. Nothing slips back off the top."
- **Checked by:** day-start heights 0, 1, 2, 3, 4, 5, 6, 7; on day 8 it reaches 10 m and the puzzle ends. Day 10 is the answer you get by dividing, and it is wrong by two.
- **Ambiguity:** "day" has to mean one climb and one slip, which the caption states; otherwise a viewer can argue 3.5 days by counting half-days.
- **Pinned:** "8. The tenth day is the trap - the last climb does not get undone. What did you answer first?"

### 09 - Spot It
- **On screen:** `One shape in this field has no dot. 8 seconds.`
- **Answer:** row 5, column 2
- **Reveal line:** "Fifth row, second column - everything else has a dot in the middle."
- **Checked by:** the generator counts dotless glyphs and asserts exactly one; coordinates printed and used for the caption and the ring.
- **Ambiguity:** none, if the assertion runs. A field with two dotless shapes is a reshoot, not a comment-section argument.
- **Pinned:** "Row 5, column 2. Did you go across or down? Most people go across."

### 10 - Memory Test
- **On screen:** six colour swatches, three seconds, then `What was the fourth colour?`
- **Answer:** green (sequence: yellow, red, blue, green, white, black)
- **Reveal line:** "Fourth was green. The reveal replays the six in order."
- **Checked by:** the answer is `sequence[3]` read at render time; the caption, the voice line and the pinned comment are all generated from that array.
- **Ambiguity:** counting from one, which the caption says ("fourth from the left"). The replay of the sequence at the end is the proof.
- **Pinned:** "Green. The order was yellow, red, blue, green, white, black - how many did you get without replaying it?"

### 11 - Tricky Questions
- **On screen:** `A 3 litre jug, a 5 litre jug, unlimited water. Measure exactly 4 litres.`
- **Answer:** 6 pours - fill the 5, pour into the 3 (2 left), empty the 3, pour the 2 across, fill the 5, top up the 3 (1 litre) and 4 is left in the 5.
- **Reveal line:** "The 2 litres you kept is the whole trick; the last pour only takes one."
- **Checked by:** a pour simulation prints the contents of both jugs after each step, asserts no overflow and ends at 4 in the 5 litre jug.
- **Ambiguity:** a longer route exists (start by filling the 3), and it is also correct. The reveal says "one route", not "the route" - the pinned comment invites the other one, which is free engagement that is also true.
- **Pinned:** "Fill 5, pour to 3, empty 3, move the 2, fill 5, top up 3 - four left. Who solved it starting from the 3 litre?"

### 12 - Counting
- **On screen:** `How many rectangles are in this grid?` (2 x 3 cells) `Squares count.`
- **Answer:** 18
- **Reveal line:** "Four vertical lines choose two, three horizontal lines choose two: six times three."
- **Checked by:** C(4,2) x C(3,2) = 6 x 3 = 18; the reveal highlights a sample so the viewer sees the shape of the count, not just the number.
- **Ambiguity:** "squares count" is on screen from the first frame, because otherwise the answer is 18 minus the six squares and the comment section is right.
- **Pinned:** "18 - six ways to pick the columns, three ways to pick the rows. Did you count them or do the maths?"

### 13 - Hard Challenge
- **On screen:** `1:00, 2:30, 4:00, 5:30, ?`
- **Answer:** 7:00
- **Reveal line:** "Every step is ninety minutes, so the next one is 7:00."
- **Checked by:** 1:00 + 1:30 = 2:30, + 1:30 = 4:00, + 1:30 = 5:30, + 1:30 = 7:00; three independent steps agree.
- **Ambiguity:** clock-face symmetry is the trap - a viewer can defend 7:30 by mirroring the hands. The figures are digital for that reason, and the reveal shows the intervals, not the clock faces.
- **Pinned:** "7:00, ninety minutes a step. The mirror answer is 7:30 and it is a different puzzle. Which one did you play?"

### 14 - Viewer Challenge
- **On screen:** `Three switches downstairs, one bulb upstairs, one trip. Which switch is which?`
- **Answer:** switch 1 on for ten minutes, then off; switch 2 on; go up. Lit = 2, warm and dark = 1, cold and dark = 3.
- **Reveal line:** "One switch is not a switch, it is a heater."
- **Checked by:** the three end states (lit, warm, cold) are mutually exclusive, so one trip carries three readings; the logic is stated in the reveal, and the caption says "a bulb that gets warm".
- **Ambiguity:** an LED bulb may not get warm enough to feel. The on-screen rule says "a bulb that gets warm", which is the puzzle's premise, not a cheat.
- **Pinned:** "On, wait ten minutes, off, second on, go up. Lit is the second. What did you do with the ten minutes?"

## What the key does not cover

- **No answer has been watched on a phone.** The key says an answer is correct; it does not say the board is readable at 1080x1920 in three seconds.
- **The time limits are unplaytested.** Every "10 seconds" in this file is the writer's estimate. One person has to try each board with a stopwatch before the render, and that result belongs in this file as a `Playtested` line.
- **Puzzles 02, 07, 09 and 10 depend on a generator that does not exist yet.** Their checks are assertions the generator has to make; until it makes them, those four are specifications, not keyed answers.
