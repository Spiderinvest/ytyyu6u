# What the six channels actually do, and what the evidence says works

This is the research the engines were built from: the six channels as they exist today, the comparable
channels that are already large, and the short-form mechanics that are supported by sources rather than
by folklore. Where a claim is a recommendation from a creator rather than a measured result, it says so.

Last checked: November 2026.

## 1. The six channels, as found

All six were read from their public channel pages (`/videos`, `/shorts`). Sizes are the public counts on
the day of writing.

| channel | subs | what it publishes | format |
|---|---|---|---|
| [BloxTales](https://youtube.com/@bloxtales-w7m) | 7 | "In This World, X" Roblox story shorts | one absurd rule of physics, played straight, 25-40 s |
| [Blitzstudios](https://youtube.com/@bltzstdio) | 11 | a new game prototype broken on camera, daily | "Floor 50 doesn't exist, so I'm pressing it anyway", 20-30 s |
| [Blitzstudios+](https://youtube.com/@bltzplus) | 1 | one puzzle mechanic per short | "How do you hit a x7 combo with one ball?", 18-25 s |
| [Were They Wrong?](https://youtube.com/@weretheywrongtv) | 0 | acted-out AITA dilemmas | "My brother ate my cake. So I ate his Xbox.", 30-45 s |
| [HistoryCaps](https://youtube.com/@historycaps) | 4 | weird true history, one fact per short | "A tsunami of beer flooded London", 25-45 s |
| [Sticklabs](https://youtube.com/@sticklabsss) | 21 | stick-figure "what if" / "why do you" explainers | "What if nobody could lie for one day?", 18-30 s |

What the six have in common, and why the engines are shaped the way they are:

1. **Every title is a complete premise.** No channel branding, no "episode 3", no "did you know". The
   title is the thing the viewer wants resolved. That is the single most consistent packaging habit across
   all six.
2. **Every video is one idea.** One rule (BloxTales), one prototype (Blitz), one puzzle (Blitz+), one
   dilemma (WTW), one fact (HistoryCaps), one question (Sticklabs). The engines enforce one idea per script.
3. **The channels are series, not uploads.** "In This World", "Floor N", "Every X has these 5 people" —
   the recurring first clause is the product. A returning viewer knows the shape before the video starts.
4. **They are faceless and cheap to produce.** None of them needs a camera, a voice actor or licensed
   footage. That is the whole reason this category grows: production cost per video is minutes, not days.

## 2. Comparable channels that are already large

These are the proof that each format has a ceiling far above 21 subscribers. They are not the same
channels; they are the same *shape*.

- **Weird history:** [Historically](https://www.youtube.com/@HeyHistorically/shorts) — "When a BEER
  TSUNAMI destroyed London" (~4.3M views), "Fanta was a N*ZI DRINK?!" (~2.5M), "The Cat that SAVED a
  Soldier" (~3.9M). Same construction HistoryCaps uses: familiar object + impossible-sounding event.
- **Weird history, question form:** [Weird History](https://www.youtube.com/playlist?list=PLJlSmMy6ldlkJP9TcNcfCxYdFefCRjIZp)
  publishes Shorts in the 28-77 second range ("What Was the Dancing Plague?" 0:40; "Is the Mona Lisa
  Smiling?" 0:46). Longer than HistoryCaps' current 25 s, and still short-form.
- **Stick-figure explainers:** [StickFigure Explains](https://www.youtube.com/@StickFigure_Explains)
  (111K subs) is long-form, but the what-if Shorts in this style reach six figures (one indexed example:
  141K views). The format's ceiling is proven even if the channel is not a pure Shorts channel.
- **Acted-out dilemmas:** [rSlash](https://www.youtube.com/@rSlash) is long-form readings; the Shorts
  version of the genre is the podcast-clip cut, e.g. Comfort Level Podcast's "refusing to let my sister
  move in after her third eviction" (371K views, ~1.5K comments — about 0.4% comments/views).
- **Prototype/puzzle game shorts:** the closest published numbers are game-marketing case studies rather
  than creator analytics (Acorn Games reports 1M+ Instagram views and 265K TikTok views on one puzzle
  campaign). Treat puzzle-short ceilings as real but unmeasured on YouTube.

## 3. The mechanics the engines encode

Each of these is either a platform statement or a measured example. Everything else in `channel.json`
is a house rule, not a finding.

**Hook in the first one to two seconds.** YouTube's own creator material quotes Jenny Hoyos on a hook in
the first second with a "shock, intrigue, satisfy" shape, and recommends opening on a question, a
surprising fact or a compelling visual rather than a preamble.
([YouTube Shorts deep dive](https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive),
[YouTube guide to Shorts](https://blog.youtube/creator-and-artist-stories/transitioning-your-long-form-content-to-youtube-shorts/))
→ All four flat skins put the premise in frame one: the headline card, the question, the HUD counter, the
vote card. No logo, no cold open, no "hey guys".

**Retention is the metric, not views.** YouTube reports Shorts analytics as "stayed to watch" vs swiped
away, average view duration and average percentage viewed, and flags dips and spikes in the retention
report. Since the 2025 change, a public Shorts view is counted at playback start with no minimum watch
time, so public counts are exposure, not attention.
([Shorts analytics](https://support.google.com/youtube/answer/12942217), [retention report](https://support.google.com/youtube/answer/9314415),
[view counting](https://support.google.com/youtube/thread/333869549/a-change-to-how-we-count-views-on-shorts))
→ `channel.json` states KPI targets as percentages at a timestamp (e.g. "> 80% at 15 s"), never as views.

**Comments are a designed output.** YouTube's guidance is to ask a direct, answerable question and to pin
a specific one. Observed comment rates vary by two orders of magnitude (0.4% on a 371K-view dilemma clip;
5.6% on an outlier TikTok AITA clip), so the target is a rate to beat, not a guarantee.
([comments and community](https://support.google.com/youtube/answer/11913117), [replying with Shorts](https://support.google.com/youtube/answer/12816427))
→ Every one of the six packs ends with a *specific* ask: a verdict with a reason, a floor you would never
press, a line you would draw, a rule for the next world. None ends with "like and subscribe" alone.

**A loop is worth engineering.** One creator case study reported Shorts with loops averaging 143% more
views than their non-looped Shorts — a single channel's result, not a platform rule.
([The Publish Press](https://news.thepublishpress.com/shorts-powered))
→ Blitz+ ends on the board it opened with; Blitz ends on "I'm pressing it again"; WTW ends on the vote
that started the argument.

**Length follows the idea.** Shorts can run three minutes
([YouTube](https://support.google.com/youtube/answer/15424877)), but the measured examples in these
niches sit at 18-77 seconds. The engines target 18-45 s by genre: 18-25 s for a puzzle, 25-45 s for a
history beat or a dilemma.

**Simple visuals are not a compromise.** The defensible argument for stick figures is attention, not
charm: simpler illustration reduces visual competition and leaves room for the thing being explained,
and attention-cueing in animation improves comprehension while decorative animation adds load.
([Eng et al., streamlining illustrations](https://www.nature.com/articles/s41539-020-00073-5),
[attention cueing](https://onlinelibrary.wiley.com/doi/10.1002/acp.1346))
→ The stick skin draws one figure per idea and animates only the narrated part.

**Cost decides cadence.** Published benchmarks put 2D animation far below 3D (a studio's entry 2D package
at $2,400/60 s against $5,500/60 s for premium 3D — vendor pricing, not a market rate), and the cheapest
route is a reusable template.
([b2w pricing comparison](https://www.b2w.tv/blog/how-much-does-animation-cost),
[Adobe After Effects pricing](https://www.adobe.com/products/aftereffects/plans.html))
→ This repo's answer: four 2D skins drawn by code, ~1 minute of render per 20-second short on two cores
with no GPU, versus ~30 minutes for a 26-second 3D short. That is what makes a daily cadence possible.

## 4. What could not be verified

- No public, audited retention benchmark exists for any of these six niches; every retention target in
  `channel.json` is a target, not an observed average.
- I could not verify view-level analytics for the six channels themselves (7, 11, 1, 0, 4 and 21
  subscribers): their public Shorts show views in the tens to low thousands, which is what a new channel
  looks like, not what the format can do.
- Comparative claims ("paper cut-outs beat maps", "stick figures beat 3D in-feed") are not supported by
  public data. YouTube states it does not favour a particular Shorts format; ranking follows performance
  and personalisation. ([Shorts discovery](https://support.google.com/youtube/answer/11914225))
- The loop result (143%) is one channel's case study, not a platform finding.
