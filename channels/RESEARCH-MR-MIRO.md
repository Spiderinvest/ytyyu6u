# "How I Monetized This YouTube Channel in 7 Days": what holds up

Asked to break down <https://youtu.be/xKDHbRca_gk>. Everything below is read from the YouTube API and from
YouTube's own Help pages on 1 December 2026. **No part of the video was watched or heard from here**; the
audio, the screen recording and the appeal screenshots are all unverified. Where a claim is checkable I checked
it; where it is not, it says so.

This is not an entertainment Short. It is a 19:51 talking-head tutorial from a channel **teaching our exact
workflow** - Claude-generated Roblox and cartoon Shorts - so the useful read is not "why it works as a video",
it is "which of its claims are true, and what do they mean for the eight channels".

## The channel, at a glance

| | |
|---|---|
| channel | mr miro, `UCcu92lwn4VLVByZhpvWDEnQ`, pinned comment links a Skool community |
| first upload | 13 Nov 2026 - **18 days old** on the day of this read |
| uploads | 13 long-form videos, 5:49-19:51, **no Shorts visible at all** |
| this video | 30 Nov 2026, 19:51, 35,851 views, 1,369 likes (3.8%), 408 comments |
| best other video | "Do You Need Blender for Claude Ai Shorts?", 9:14, 28,478 views |
| subject | how to make the Shorts we make, with Claude, on a phone or with Blender |

Every title is a how-to aimed at the same buyer: Roblox Shorts on a phone, Blender vs no Blender, "In This
Town" format, GTA 6 cartoons, free vs $20 vs $200 Claude. It is a tutorial channel about our niche, run by
someone one step ahead of it, not a channel competing with Etemes for viewers.

## The "7 days" claim does not survive its own channel's arithmetic

The video says: *"Two weeks ago this channel didn't exist. Seven days in, I hit the monetization threshold."*

To be paid ads on a channel he must have cleared **1,000 subscribers and 4,000 qualified watch hours** (see the
next section - the Shorts route needs 10 M views in 90 days and he has no Shorts). 4,000 hours is 240,000
minutes of watch time.

Across the six of his thirteen uploads with public counters, the channel has **121,461 views in total**. At a
2-minute average view duration on every view it has ever received, that is 242,922 minutes - just over the bar.
Tutorial videos of 7-20 minutes do not average 2 minutes per view; the real figure is lower, so the true total
is under 4,000 hours even today.

So even reading the counters generously, the channel reaches the threshold **now**, on day 18, with its best
video published on day 17 - not on day 7. Two innocent explanations exist and I cannot tell them apart from
outside: he may mean seven days of posting rather than seven days of channel, or he may have deleted uploads
that cleared it early (deleted videos keep their watch hours banked for the 12-month window). Neither is
checkable, and the headline number is doing marketing work either way.

**Treat the timeline as unverified. The methods in it do not depend on the timeline being true.**

## The four claims, checked

| claim in the video | verdict | YouTube's own words |
|---|---|---|
| YPP needs 1,000 subs + 4,000 watch hours, or 10 M Shorts views in 90 days | **true** | "1,000 subscribers with 4,000 qualified watch hours in the last 12 months, or 1,000 subscribers with 10 million qualified Shorts views in the last 90 days" ([eligibility](https://support.google.com/youtube/answer/72851)) |
| a lower tier exists at 500 subs / 3 M Shorts views | **true** | 500 subs, 3 valid public uploads in 90 days, and 3,000 qualified hours (365 days) or 3 M qualified Shorts views (90 days) - fan funding and Shopping only, **not ads** |
| from February 2027 new applicants need double | **true** | "Starting Feb. 1, 2027, YPP entry thresholds for new creators are changing to 8,000 qualified watch hours in the last 365 days, or 20M qualified Shorts views in the last 90 days, in addition to still needing 1k subscribers. If you are already in YPP, your status is not impacted" ([changes to YPP](https://support.google.com/youtube/answer/12843009)) |
| he was rejected for "reused content", appealed, and was accepted | **the label is probably wrong, the outcome is plausible** | "reused content" is the policy about *other people's* footage - clips, compilations, reactions. Generated animation is judged under a different rule, below. Which one a rejection notice names is not something I can see |

The 2027 date is the one that matters to us and it is **five weeks away**: 8,000 hours instead of 4,000, and
20 M Shorts views instead of 10 M, for channels applying after 31 January 2027. Channels already in the program
are explicitly not affected. Nothing in this repo is monetised today (see [MONETISATION.md](MONETISATION.md)),
so every one of the eight is a "new applicant" and the doubled bar is the bar we are aiming at.

## The rule that actually governs these eight channels

The video's "reused content" framing points at the wrong policy. The one that bites a channel made of code-drawn,
formulaic, multi-per-day uploads is **inauthentic content**, and YouTube spells out the test in first person:

> "your content should be original and 'authentic'. This means that we expect your content to:
> - Be your original creation. If you borrow content from someone else, you need to change it significantly to make it your own.
> - **Not be mass-produced, generic, repetitive, or manipulative.** It should be made for the enjoyment or education of viewers, rather than for the sole purpose of getting views."

— [YouTube channel monetization policies](https://support.google.com/youtube/answer/1311392), read 1 Dec 2026

The policy was renamed from "repetitious content" on **15 July 2025** to clarify that it "includes content that
is repetitive or mass-produced". In the July 2025 follow-up, YouTube's own examples of mass-produced content are:

- "A channel that uploads narrated stories with only superficial differences between them"
- "A channel that uploads slideshows that all have the same narration"

And on AI, YouTube is explicit that the tool is not the problem: "We welcome creators using AI tools to enhance
their storytelling, and channels that use AI in their content remain eligible to monetize."

**This is the finding worth acting on.** Read the two examples again against this repo: eight channels, one
engine each, a `story.json` per video, the same voice and the same beatreel every time, up to two uploads per
channel per day. The differences between two HistoryCaps cuts are *superficially* large to a viewer and
structurally small to a reviewer: same shot grammar, same narrator, same length, same beat sheet. Nothing about
that is against the rules - the rules ask for "made for the enjoyment or education of viewers" - but the
reviewer checks "main theme, most viewed videos, newest videos, biggest proportion of watch time, metadata and
About section", and a channel whose main theme is one template repeated is exactly the shape the policy names.

A secondary source (wyrlo.com, Oct 2026) reports that from **16 July 2026** the policy was set out in three
groups - generic or repetitive, unsatisfying or off-putting, and AI personas on sensitive topics. I could not
confirm the three-group wording on the primary page today, so treat it as a lead, not a fact; the quoted
"mass-produced, generic, repetitive" test above is primary and sufficient.

## The parts that are folklore

- **"Shorts view jail" (0 / 1-10K / 30K).** Not a YouTube term, not in any Help page, and unfalsifiable from
  outside - there is no public per-video impressions data to test it against. It may be a useful description of
  how distribution feels; it is not a rule, and nothing in it can be verified. Do not build a calendar on it.
- **"Semantic IDs" and "YouTube sees copies".** Semantic IDs are real published Google research on
  recommendation. The step from that paper to "copied videos get suppressed" is the speaker's inference. It
  happens to agree with our own guardrail (never build on borrowed material), which is why our channels are
  safe from it - but agreement is not evidence.
- **"Interviews with YouTube's Shorts and growth teams."** Unverifiable and unquoted. Nothing in the video
  rests on a named source saying a nameable thing.
- **The rejected-then-appealed story.** Plausible as described, and the appeal path is real, but the only
  evidence is the speaker's account.

## The comment section is the interesting data

**408 comments on 35,851 views - 11.4 per 1,000 views.** For scale, the best Etemes video manages 1.82 per
1,000 and its 25 M outlier manages 0.26 ([RESEARCH-ETEMES.md](RESEARCH-ETEMES.md)). This is six times the
best comment rate we have measured anywhere, and the comments are almost all one shape:

- "Mi learn much thanks man", "Insights are great .", "thanks for the tips", "Thanks brooo", "Great work",
  "Appreciate you doing free work for us, TYSM", "Premium side of youtube!!"
- One long testimonial ("I've been watching your videos since your third upload") on a channel that is 18 days
  old and had three uploads about a week before the comment was posted.

And the accounts leaving them are the tell. Handles in the first page of "most relevant": `@WangsClips-0528`,
`@ZinoClips-n5p`, `@aclipps777`, `@itsFoxyBlox`, `@Animora-N05`, `@PlotMigo`, `@xtloop-z5h`, `@SoulMeteor`,
`@leopardexplains`, `@JackExplains0`, `@trinityk4355`. These are **small faceless Shorts channels**, i.e. the
commenters are his competitors - the people trying to build what he is teaching. The comment rate is not
audience delight, it is operators in a funnel saying thank you to the person selling the shortcut.

Two things follow. First, this comment rate is **not a benchmark** for our channels: it measures a tutorial
niche where the viewer's incentive is to be seen by the teacher, not to react to a story. Our 1% targets in the
packs are for entertainment audiences and stay where they are. Second, the comment section is a free
competitor list - a dozen channels in our niche small enough to study, which is more useful than another
teardown of a 25 M outlier.

## The business model, stated plainly

The channel's own pinned comment is a Skool link. The videos give away a "free Claude skill" and sell a paid
one, and the free tier exists to route people into the community. So the product is not the Shorts and not the
ads on these 19-minute videos: it is **teaching our pipeline to people who want to run it**. That is worth
naming because it means his incentives and ours diverge - he is rewarded for a story that makes the method look
fast and reliable, and "7 days" is that story.

## What transfers to the eight channels, and what does not

**Take these:**

1. **The 2027 bar is the real target.** Plan to 8,000 hours or 20 M Shorts views, not today's 4,000 / 10 M.
   Nothing we publish is monetised yet, so the doubled threshold applies to us on 1 February 2027 regardless.
2. **Write the "not mass-produced" test into how a batch is judged.** The concrete question for a reviewer is
   "is this the same video with superficial changes?" - which is answerable before upload. Two cuts a day per
   channel that differ only in the puzzle's numbers are the failure case, and the packs already have the
   counter-lever (80/20, a new concept tested every fifth upload); this is the policy reason to actually hold
   to it.
3. **Read our own comment sections the way I read his.** For each channel, the question is who is commenting,
   not how many. A comment rate built from other operators is worth nothing.
4. **The audience-then-tool framing.** He found a niche where the viewer is a builder and sold the tool, rather
   than competing with the 25 M entertainment channels. That is a legitimate ninth-channel idea and it is not
   what these eight are for; noted, not actioned.

**Do not take:**

- The "7 days" timeline, or any part of the method's speed claims. They do not reconcile with the channel's own
  counters.
- "View jail" as a scheduling or diagnosis framework - it cannot be tested from our side.
- His posting rhythm: 13 long-form uploads in 18 days on one channel, all tutorials, is a different machine
  from eight channels on a 2-a-day ceiling.
- Any asset, prompt or skill file. The prompts are behind his pinned comment and are his; the guardrail against
  borrowed material is the reason our channels are safe under this policy in the first place.

## What this file does not do

- It has not watched or heard the video, so it says nothing about what is on screen at 4:33 or 10:19.
- It does not establish that he is monetised. Nothing public confirms it.
- It does not claim the 2027 thresholds are the only change coming; the same YouTube page also mentions a new
  "channel activity" test, which I have not verified and which lands on us only if we are in the program.
- It is not a claim that mr miro is the "Steffen Miro" already cited in [MONETISATION.md](MONETISATION.md);
  no connection was found either way.
- It changes no video, no pack and no file except adding this one.
