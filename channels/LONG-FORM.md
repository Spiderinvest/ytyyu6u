# The long-form cut

Every channel now has one. A long-form here is not a different kind of video: it is a **cold open**, then the
channel's own cuts **in run order**, then a **close**. The open and the close are ordinary episode stories drawn by
that channel's own skin, with the same voice, the same footer and the same music bed - so a long-form is the channel
at length, not a compilation from somewhere else.

Built by `engines/flat/longform.mjs` from `channels/<channel>/longform.json`:

```bash
node engines/flat/longform.mjs plan   --channel channels/historycaps     # the chapter table and the total
node engines/flat/longform.mjs build  --channel channels/historycaps     # open, close, assemble
node engines/flat/longform.mjs build  --all                              # every channel at once
node engines/flat/longform.mjs verify longs/historycaps-the-run.mp4      # decode check, streams, length
```

A build writes `channels/<ch>/longs/<slug>/{intro,outro}/` (story, voice, render - the renders are git-ignored and
rebuilt), then `longs/<channel>-<slug>.mp4` at 720x1280, 30 fps, AAC 48 kHz mono, crf 25, and a manifest next to it
with every chapter's start time and the packaging. The `{{chapters}}` token in a description is replaced with the
real timestamps, so the chapter list can never drift from the file.

## The eight cuts

| channel | file | length | chapters | the open and the close |
|---|---|---|---|---|
| HistoryCaps | `longs/historycaps-the-run.mp4` | 5:50 | 7 | `diorama3d`, seven days introduced by their own headlines |
| Blitzstudios | `longs/blitz-prototype-run.mp4` | 4:02 | 7 | `arena3d`, the three RPM builds and four numbered prototypes |
| Were They Wrong? | `longs/weretheywrong-verdict-run.mp4` | 4:32 | 8 | `verdict`, eight verdicts, no vote spoiled |
| Sticklabs | `longs/sticklabs-question-run.mp4` | 4:12 | 8 | `stick3d`, eight questions about the brain |
| Blitzstudios+ | `longs/blitzplus-puzzle-run.mp4` | 3:47 | 8 | `arena`, eight boards, easiest first, no answer in the metadata |
| BloxTales | `longs/bloxtales-worlds-in-order.mp4` | 2:23 | 6 | **chapters only** - see below |
| Brain Check | `longs/braincheck-puzzle-run.mp4` | 2:02 | 3 | `quiz`, three puzzles, the answers stay on screen |
| Wait, That Works?! | `longs/waitthatworks-format-cut.mp4` | 1:19 | 2 | `demo`, **a format cut, not a tip video** |

All eight were checked with `verify`: 0 decode errors, one h264 720x1280 30 fps stream, one AAC 48 kHz mono stream.

## Two more, built from the published runs

The eight above are built from this repo's own masters. Two more are built from the copies of the channel's
**published** cuts - the ones that went out before these records existed and so have no `story.json` to re-render.
Those copies are in `downloads/mine/`, which is git-ignored:

| channel | file | length | chapters | the open and the close |
|---|---|---|---|---|
| Sticklabs | `longs/sticklabs-first-seven.mp4` | 2:12 | 7 | `stick3d`, the seven questions from before the run number, strongest first |
| Blitzstudios | `longs/blitz-six-prototypes.mp4` | 2:55 | 6 | `arena3d`, the six builds from before the numbers, strongest first |

They are built by the same `longform.mjs` from `channels/sticklabs/longform-muse.json` and
`channels/blitz/longform-muse.json`. A channel can only own one `channels/<ch>/longform.json`, so the builder
takes `--spec` and reads a second spec instead:

```bash
node engines/flat/longform.mjs build --spec channels/sticklabs/longform-muse.json
node engines/flat/longform.mjs verify longs/sticklabs-first-seven.mp4
```

The chapters are the owner's own uploads, ranked by the exact public view count taken on 2026-12-02 and written
into [MY-TOP-2026-12-02.json](MY-TOP-2026-12-02.json). The publication dates in that record are day-level only,
so a strict run order cannot be reconstructed from it: the open says "strongest first" on screen instead of
claiming a date order, and every spoken line about a chapter is that chapter's own published title.

## The rule that keeps the long-form honest

**The open and the close may not add a fact.** Every number, date, name and claim spoken in a new line has to be
already on screen in one of that cut's chapters. That is why the HistoryCaps open can say "a man sold the Eiffel
Tower for scrap metal, twice" - that is the chapter's own line - and why it does not say what he was paid, which the
chapter never says. The rule is written into each channel's `longform.json` `notes`, and it is the same prohibition on
invention that every short already carries.

Two corollaries:

- **No chapter was re-rendered.** The chapters are the files that shipped, footers and all. Where a cut predates the
  run number, it still has no number - the opens say so on screen instead of pretending the count covers them.
- **No answer moves into metadata.** Brain Check's and Blitzstudios+' descriptions carry the board and the pause, never
  the solution.

## Where this sits in the rules

[HOW-WE-RUN-IT.md](HOW-WE-RUN-IT.md) listed long-form as the one lesson from the eleven reference videos that this
repo had not used: Garrett Carlock's challenge format, rules stated in the first fifteen seconds, a chapter per day, a
result admitted at the end. The open is now that promise (what the run is, what it costs, stay to the end), the
chapters are the run, and the close is the admission - including where the run is not finished yet.

It is not a 20-minute video. The material each channel has published so far is 2-6 minutes, and padding it would be
the one thing the reference video is not: a promise the file cannot keep. These are the honest length of the run at
the day they were built; the same builder takes more chapters as the runs go on.

## What this file does not do

- **The two built cuts have not been watched with sound either.** Frames were sampled from each open, a chapter
  and a chapter's first frame; two composition faults were caught that way and fixed (the Sticklabs open put big
  type across a figure's head, and the Blitzstudios close printed a label inside the HUD ring). The mix and the
  small-screen read were not checked.
- **Their chapters are not in git.** `downloads/mine/` is ignored, so the two longest files in the repo rebuild
  only on a machine that still has those copies.
- **Nothing here is uploaded.** The eight cuts are in `longs/`. What went up on 2 December, and what did not, is in
  [UPLOAD-2026-12-02.json](UPLOAD-2026-12-02.json).
- **BloxTales has no open and no close.** Its engine (`roblox-shorts/`) draws about a second of video per minute of
  wall time, so a new open in that engine would cost longer than the whole cut. Joining six worlds is what could be
  built today; a cheap title-card path in that engine is the follow-up.
- **Wait, That Works?! is a format cut, and the file name says so.** The channel forbids a tip without a recorded
  take and there is no footage, so its "chapter" is the storyboard plate, labelled on screen. It is not shippable as a
  tip video and it is not in the upload record as one.
- **No audio has been listened to and no cut has been watched on a phone.** Frames from each open and close were
  checked on a contact sheet; the mix and the small-screen read were not. One composition fault was found that way and
  fixed (Sticklabs' first card put the big word under the caption, so the beat now opens on the studio), and one
  was reduced (Blitzstudios+' first frame printed the same line twice, so it opens on the board).
- **No thumbnails.** Every cut still reports `thumbnail missing`: that needs the owner's phone verification.
