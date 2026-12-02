# Niche, topics and the 15-video test

Source: **"How To Get Monetized SO FAST YouTube Thinks You're Cheating"** - Steffen Miro, 17 Nov 2026,
<https://youtu.be/BGr0VKDa2eU>, 25:10. Read from a machine transcript of the whole video, plus its chapters. The
speaker's own numbers (30k a month, hundreds of channels) are his claims and are not verifiable from here; only the
procedure is taken, and each step is marked below as adopted, adapted or rejected for this project.

## What the video says

1. **Account and trust** - aged, brand-new, personal and "domain" accounts (a Google Workspace address on your own
   domain) start with more trust than a throwaway login; one email per channel; warm an account for a week by
   watching 1-2 hours a day, liking, commenting and subscribing.
2. **Account test** - upload a 3-4 minute phone clip to a fresh account and read impressions at 24 hours: 0-50 is a
   dead account, 200-400 usable, 1000+ ready for real content.
3. **Niche selection** - treat YouTube as a market. Look for a niche where under five small channels get more views
   than they have subscribers, no channel in it has over 100k subscribers, no small channel is failing, the niche is
   younger than six months, and you can make better content than what is there.
4. **Dummy-account research** - a throwaway YouTube login trained on faceless videos until the home feed only
   recommends them; the feed then hands you small channels with outsized views.
5. **Niche transfer** - take a proven format and move it to a market nobody has applied it to (medieval -> stone
   age -> pirates -> homeless), instead of cloning a video one for one.
6. **Topics** - a copied title and thumbnail does nothing, because the niche's fans have already watched the
   original; check how many people already copied a topic before adding to it. A topic has to interest the
   audience, be on time if it is a trend, repeat what already worked, and lean on negativity.
7. **Niche testing framework** - two weeks of research, one account, 15 topics (one to two hours of topic research
   a day), AI script, bought voiceover, a paid editor at 15-20 dollars a video, a proven thumbnail and title, and
   videos **1.5x longer** than the competing ones. Post all 15 before judging the channel: if something picks up,
   keep going; if nothing does, diagnose niche, topic, packaging or length, and if there were no impressions at all,
   the account is the problem - move the same videos to another channel and restart.
8. **Doubling down** - 80% what already works, 20% new tests, and keep repeating a winner until it stops working.

## What this repo adopts

| item | decision | why |
|---|---|---|
| One login per channel | **adopt** | Already true here: two Google accounts cover the eight channels, and no channel shares a login with another. |
| Warm-up before posting | **adopt** | Consistent with the setup checklist in [YOUTUBE-SETUP.md](YOUTUBE-SETUP.md); no automation, no comment spam. |
| 15-upload test before judging a channel | **adopt, with a measured threshold** | One video is not a verdict. The rule is in `channels/README.md`. |
| 80/20 double down | **adopt** | It replaces "kill anything under 50% at 5 s twice" in the week slate: a concept that works gets repeated; the 20% is the next test. |
| Niche criteria checklist | **adopt as a checklist, not a gate** | The channels are already picked. The criteria are used to judge *the next* channel, and to audit the current ones. |
| Transfer instead of clone | **adopt** | This is already the house rule ("original ideas rather than generic AI slop"); the video agrees a one-for-one copy fails. |
| Be on time for trends | **adopt** | Nothing in the slate is trend-chasing today; if a trend is used, it has to be inside its window. |
| Log impressions at 24 hours | **adapt** | Impressions are only visible in Studio Analytics, per channel, to the owner. I can read them for the channels this session can open, and they belong in the slate's measurement table next to views. |

## What this repo rejects, and why

| item | why not |
|---|---|
| Buying or using pre-monetized accounts, or buying "warmed" accounts from a vendor | Against YouTube's terms. The channels here are the owner's own; a bought login is a ban risk on real assets. |
| The dummy-account home feed as the main research method | It needs a separate logged-in Google account and hours of browsing; the public channel pages already give subscriber and view counts through the API, which is what the criteria actually need. |
| "1.5x longer than the competition" as a literal rule | These are Shorts; length is capped by the format and a 40-second puzzle is worse than a 20-second one. The adaptation: match or beat the **median length of the winning shorts** in the niche, measured, and never pad to hit a number. |
| "Leverage negativity" | It collides with the guardrails: no fake science, no ragebait, no "most people fail" without a source on screen. The honest version - a genuine problem the viewer recognises - is already in the formats. |
| A paid editor at 15-20 dollars a video | Every frame here is drawn by the repo's own engines. Outsourcing the cut would break the one thing the channels actually own. |

## The 15-video test, as it applies here

A channel is judged after **15 uploads**, not after two, and the judgement is made on numbers, not on mood:

1. **Read at 24 hours and 7 days**: impressions, viewed-vs-swiped, average percentage viewed, comments per 1k views,
   subscribers per 1k views. Impressions come from Studio Analytics; the rest from the same screen.
2. **A channel passes** if any concept holds 80%+ at 15 seconds with 0.5%+ comments (the slate's existing promotion
   rule). That is the only bar for a longer video.
3. **A channel fails** if the best of its 15 uploads cannot beat 50% at 5 seconds. Then the diagnosis order is the
   video's: niche, then topic, then packaging, then length, and only then the channel.
4. **Zero impressions across three uploads** is an account or setup problem, not a content problem: check the
   [setup checklist](YOUTUBE-SETUP.md) before writing another script.

## Where the current eight channels stand

Public counters read through the YouTube API on 1 December 2026. "Views per upload" is total channel views divided by
public uploads - a rough figure, not a retention number.

| channel | subscribers | uploads | views | views per upload | note |
|---|---|---|---|---|---|
| Blitzstudios | 11 | 106 | 22,511 | 212 | mixed with unrelated indie-game uploads, so the figure is not this format's |
| Blitzstudios+ | 1 | 4 | 1,779 | 445 | four uploads, all this format |
| Sticklabs | 21 | 43 | 17,253 | 401 | older uploads are a different format |
| HistoryCaps | 4 | 21 | 7,560 | 360 | 21 uploads, all history |
| Were They Wrong? | 0 | 3 | 549 | 183 | three uploads: too early to judge under the 15 rule |
| Brain Check | 0 | 2 | 889 on puzzle 001 | - | puzzle 002 publishes 1 Dec 12:00 |
| BloxTales | not read | 3 uploaded | not read | - | no API account for this channel |
| Wait, That Works?! | not read | 1 bumper | not read | - | no tip has shipped yet |

None of the eight has 15 uploads of a single format yet, which is the honest reason the 15-video rule changes the plan
more than any single setting does: the next four weeks are tests, not a schedule to fill.

## What this file does not do

- It does not re-pick the niches. The eight channels exist, with packs and renders; the criteria are for the ninth.
- It does not claim any of the speaker's results. Nothing here has been A/B tested on these channels.
- It does not touch a single video. The only changes it makes to policy are the 15-upload test and the 80/20 rule.
