# Six channels, six engines

The six channels are six different formats that happen to be faceless, cheap and publishable daily. Each
one now has a production engine, a packaging pack and a finished demo short in this repo.

| channel | engine | look | demo | length |
|---|---|---|---|---|
| [BloxTales](https://youtube.com/@bloxtales-w7m) | `roblox-shorts/` (3D, pre-existing) | Roblox-style 3D, kid narrator | `shorts/grandma-cake-test.mp4` | 25.9 s |
| [Blitzstudios](https://youtube.com/@bltzstdio) | `engines/flat` · `arena3d` (3D run) | a dark lift shaft in 3D, neon HUD | `shorts/blitz-floor-50-3d.mp4` | 23.4 s |
| [Blitzstudios+](https://youtube.com/@bltzplus) | `engines/flat` · `arena` (puzzle) | same HUD, a solvable board | `shorts/blitzplus-x7-combo.mp4` | 18.5 s |
| [Were They Wrong?](https://youtube.com/@weretheywrongtv) | `engines/flat` · `verdict` | warm room, two people, evidence, vote bar | `shorts/weretheywrong-cake-xbox.mp4` | 18.5 s |
| [HistoryCaps](https://youtube.com/@historycaps) | `engines/flat` · `diorama3d` (3D) | a paper diorama in 3D, filmed with a long lens, newspaper type in front | `shorts/historycaps-beer-flood-3d.mp4` | 25.8 s |
| [Sticklabs](https://youtube.com/@sticklabsss) | `engines/flat` · `stick3d` (3D) | 3D stick figures in a white studio | `shorts/sticklabs-truth-day-3d.mp4` | 19.6 s |

Research behind the packs — what the six channels do, what the large channels in each niche do, and which
mechanics are actually supported by sources — is in [RESEARCH.md](RESEARCH.md).

The slate for the week of 30 November 2026 (14 shorts, two a day, with titles, descriptions, pinned comments and
the rules for deciding what becomes a longer video) is in [WEEK-2026-11-30.md](WEEK-2026-11-30.md).
The ten new cuts of 7-10 December (two each on five channels, with a release plan that keeps the cadence rule) are
in [WEEK-2026-12-07.md](WEEK-2026-12-07.md).

The standing rules - what eleven creator videos were reduced to, where each one is enforced and what is still done
by hand - are in [HOW-WE-RUN-IT.md](HOW-WE-RUN-IT.md). The five-stage 3D build it now carries is the one to read
before adding a scene.

The fortnight of 2-13 December - what is ready, the 3 December scheduling collision and the seven days of next week
that still need cuts - is in [WEEK-2026-12-02.md](WEEK-2026-12-02.md).

Every channel now has a long-form cut: a new cold open, its own cuts in run order as chapters, and a close, built by
`engines/flat/longform.mjs` from `channels/<name>/longform.json`. The eight cuts, the builder and their limits are in
[LONG-FORM.md](LONG-FORM.md). What actually went live on 2 December - and what is uploaded but still private - is in
[UPLOAD-2026-12-02.json](UPLOAD-2026-12-02.json).

## Posting cadence - the rule for every channel

- **Two uploads per channel per day, maximum.** Two is the ceiling, not a target: no batch posting, no third
  upload to catch up. This is the owner's rule; it replaces the channel-setup video's "one upload per channel per
  day" (see [YOUTUBE-SETUP.md](YOUTUBE-SETUP.md)).
- **At most four videos a day** across the channels. A cap, not a quota: a day with two good posts is a full day.
- **At least two hours between any two posts**, whether they are on the same channel or different ones. Nothing goes
  up in a batch, and two channels never post at the same minute.
- Times are channel-local times, as YouTube Studio shows them.

The channel-level settings that go with this rule - country, keywords, the not-made-for-kids declaration, automatic
dubbing, feature eligibility - and how far each channel has got with them are in [YOUTUBE-SETUP.md](YOUTUBE-SETUP.md).

## Every description ends with one line

Every video description this project writes ends with this exact line, on its own line and with nothing after it:

```
AI disclosure: this video was made with the help of AI tools.
```

The template is `renders/all-channels-2026-12-22/DESCRIPTION-TEMPLATE.txt`. Copy it and keep that last line as written.

## The run - the rule for every channel

Every channel runs a numbered series, not a feed of one-offs: a named run with one counted unit, carried in the
footer of every cut from the first frame to the last.

- **The number is on screen.** `"run"` in the episode's story file is drawn by all seven skins in the footer's right
  slot (`"DAY 12"`, `"PROTOTYPE 052"`, `"VERDICT 09"`). A cut with no number is a one-off, and one-offs do not build
  a channel.
- **The rule is said in the first three seconds.** What makes this run hard - the constraint - is its own beat, not
  something the viewer infers by the end.
- **The run is bounded, and it closes honestly.** Each pack's `run.endsAt` is where the run stops; the last cut of a
  run states the result as a number and says plainly when the run failed. A run that is admitted to have failed is
  watchable; a run that quietly stops is not.
- **The carried number is the scoreboard.** The number in the footer is the same number the title and the description
  use, so the three cannot drift apart.

The channels that already numbered their prototypes and puzzles were the ones that read as a series; this makes the
number a field every channel fills and every skin prints. Observed in Garrett Carlock's *One Week AI Business
Challenge ($0 - $10,000)* ([ofnm2BAjXQ0](https://youtu.be/ofnm2BAjXQ0)): the rules stated at 0:14, the promise to
stay to the end made before the first minute, a chapter per day through Day 7, the failure admitted at 20:33, and a
recap at 15:32 before the outro. 35,762 views from 983 subscribers, two weeks after upload.

## How a channel is judged

- **15 uploads before a verdict.** No channel is called working or dead on one or two videos; the numbers are read at
  24 hours and at 7 days, and the judgement is written into the slate's table.
- **80% of the output repeats what worked, 20% tests something new.** A concept that holds is repeated until it stops
  holding, instead of being replaced because the calendar wants a new idea.
- **Zero impressions across three uploads** is a setup problem, not a content problem - check
  [YOUTUBE-SETUP.md](YOUTUBE-SETUP.md) before writing another script.

The reasoning, the niche criteria and an audit of where the eight channels stand are in
[NICHE-AND-TOPICS.md](NICHE-AND-TOPICS.md). What actually sets the rate per thousand views - and why subscribers and
comment counts are the wrong scoreboard - is in [MONETISATION.md](MONETISATION.md).

The week slate's calendar already satisfies this (its closest pair is two and a half hours apart). The 30 November
batch - five channels, every cut in the same minute - is the thing this rule exists to stop.

Two more channels exist as specifications only - packs, calendars and answer keys, no engine skin and no render:

| channel | plan | the one rule | first cut |
|---|---|---|---|
| [Brain Check](https://youtube.com/@braincheckpuzzles) | [PLAN](braincheck/PLAN-2026-12-07.md) · [answer key](braincheck/ANSWER-KEY.md) · [branding](braincheck/BRANDING.md) | no puzzle ships without a checked answer | [24.0 s](../shorts/braincheck-sequence-42.mp4) |
| [Wait, That Works?!](https://youtube.com/@waitthatworkstv) | [PLAN](waitthatworks/PLAN-2026-12-07.md) · [branding](waitthatworks/BRANDING.md) | no tip ships without a demo in one unbroken take | [10.3 s bumper](../shorts/wtw-brand-bumper.mp4), not a tip |

Each released episode lives in its own folder, `channels/<name>/episodes/<date-slug>/`, with the story, its voice
track, its stills and its render. The `story.json` / `story3d.json` at the channel root are the original demos.
Voice and render run from inside the episode folder:

```bash
cd channels/historycaps/episodes/2026-11-30-war38
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.4
node ../../../../engines/flat/render.mjs stills --channel channels/historycaps/episodes/2026-11-30-war38 --res 720
node ../../../../engines/flat/render.mjs video  --channel channels/historycaps/episodes/2026-11-30-war38 --res 720
```

## What "an engine" means here

Two things, and both are in the folder:

1. **A renderer.** `engines/flat/` draws shorts from a `story.json` — 2D graphic cuts on a canvas, or 3D
   cuts in three.js (`"view": "3d"`), then pipes the frames into ffmpeg (~1 minute for a 20-second 2D
   video, ~2-3 minutes for the same length in 3D, on two cores). `roblox-shorts/` draws Roblox-style 3D
   (~30 minutes for 26 seconds here). None of them uses an image generator, licensed footage, Blender or
   Roblox Studio: every pixel is drawn by code the repo owns.
2. **A packaging pack.** `channel.json` in each channel folder is the channel's brain: positioning,
   audience, voice and speed, length and word count, the beat structure with timings, hook formulas,
   title rules and a title bank, the thumbnail rule, the comment bait, the posting cadence, KPI targets
   and the guardrails that keep the format from drifting.

A video is one `story.json` plus one `voice.mjs make`. That is the unit of work, and it is deliberately
small enough to do three times in an evening.

## The folders

```
channels/<name>/channel.json   the pack: format, hooks, titles, thumbnail, cadence, KPIs, guardrails
channels/<name>/story.json     the episode: beats, lines, pictures (the 2D cut)
channels/<name>/story3d.json   the same episode for the 3D renderer ("view": "3d", a skins3d skin)
channels/<name>/episodes/<date-slug>/story.json   one folder per released episode (its own voice/, out/, stills/)
channels/<name>/voice/         voice.mp3, timing.json (made by voice.mjs; not committed)
channels/<name>/out/video.mp4  the render (not committed; the published copy lives in shorts/)
channels/<name>/out-3d/        the same for story3d.json (not committed)
engines/flat/                  the engine: 2D player + four skins, 3D player + three skins, renderer,
                               music beds, voice tool
```

## The daily loop

```bash
# 1. write (one beat list per video; the pack says the shape)
$EDITOR channels/historycaps/story.json

# 2. voice (keep the same voice on every video — it is the channel)
cd channels/historycaps && node ../../engines/flat/voice.mjs make --provider free --speed 1.35 && cd ../..

# 3. look, with the sound off
node engines/flat/render.mjs stills --channel channels/historycaps

# 4. render
node engines/flat/render.mjs video --channel channels/historycaps

# the 3D cut of the same episode (stills-3d/, out-3d/)
node engines/flat/render.mjs stills --channel channels/historycaps --story story3d.json
node engines/flat/render.mjs video  --channel channels/historycaps --story story3d.json
```

`render.mjs check --channel …` prints the beat and shot plan and the total length before anything is
drawn. `--res 720 --until 12` gives a 20-second look at a third of the cost.

For BloxTales the loop is the other 3D engine's own: edit `roblox-shorts/story.json`, then
`node plan-scene.mjs story --force && node render.mjs video` (see `roblox-shorts/DIRECTING.md`).

HistoryCaps, Sticklabs and Blitzstudios are 3D as well, but through `engines/flat`'s three.js skins
(`diorama3d`, `stick3d`, `arena3d`) — same voice files, same captions, same mux. Blitzstudios+ and
Were They Wrong? stay 2D.

## Honest status

- The eight demos in `shorts/` (five 2D, three 3D) are rendered, with voice and a synthesised bed, and
  every shot was checked in stills before rendering. None has been reviewed with sound, and no one has
  watched them on a phone yet.
- The three 3D cuts reuse the 2D cuts' voice files word for word, so the two versions of an episode say
  exactly the same thing and can be compared shot for shot.
- BloxTales' 3D engine is the pre-existing one; its demo here is the "grandma can summon cake" test cut,
  not yet rewritten as an "In This World" episode. The pack describes the format to write next.
- KPI numbers in the packs are targets. Public analytics for these six channels are not available, and
  the comparable channels' view counts are exposure, not retention (see RESEARCH.md §4).
