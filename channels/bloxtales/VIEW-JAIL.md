# The 1.4K ceiling, measured (4 December 2026)

BloxTales is in the 1K view jail. This file is the number, the cause, and the change; it is read from the channel's own
Studio analytics and the public channel page, not from a theory about the algorithm.

## The number

Sixteen Shorts, published 10 November to 3 December 2026. Views as the channel and Studio show them on 4 December:

| # | Short | length | views | comments |
|---|---|---|---|---|
| 16 | Every Step 👟 | 0:33 | 1,336 | 0 |
| 15 | In This World, You Stand Up When Someone Says Your Name | 0:28 | 1,439 | 2 |
| 14 | In This World, Every Server Already Knows Your Name | 0:24 | 1,293 | 0 |
| 13 | In This World, Every Ball You Throw Comes Back To You | 0:22 | 1,241 | 0 |
| 12 | In This World, There Is a Player Who Is Not on the List | 0:22 | 410 | 1 |
| 11 | In This World, Saving a Friend Costs You Everything | 0:24 | 1,248 | 1 |
| 10 | What If Whispering Was LOUDER Than Shouting? | 0:50 | 1,097 | 1 |
| 9 | In This World, You Turn Invisible When Nobody Is Looking at You | 0:45 | 1,295 | 1 |
| 8 | In This World, You Switch Bodies With Whoever You High-Five | 0:38 | 70 | 0 |
| 7 | In This World, Everyone Hears Your Thoughts on Your Birthday | 0:34 | 291 | 0 |
| 6 | In This World, Your Laughter Is Currency | 0:39 | 6 | - |
| 5 | In This World, Every Mirror Shows You Five Minutes Into The Future | - | 4 | - |
| 4 | In This World, Your Sneeze Teleports You One Street Over | - | 7 | - |
| 3 | In This World, Your Shadow Does The Opposite Of You | - | 642 | - |
| 2 | In This World, The Last Person Awake Controls The Weather | - | 189 | - |
| 1 | In This World, Homework Eats Your Memories | - | 212 | - |

Channel total: **10,674 views, 23 subscribers** (joined 10 November 2026).

The wall is not a slope. Seven consecutive uploads land inside 1,097-1,439 views; the flops are the four before the
format tightened (6, 4, 7, 70 views) and two that never got a test (410, 291). Whatever the feed is doing, it is
spending about the same thousand impressions per upload and stopping there.

## The three numbers that say why

Studio -> Analytics -> Content -> Shorts, last 28 days:

| number | value |
|---|---|
| Views | 10.7K |
| Watch time | 40.7 hours |
| Engaged views | 5.5K |
| **Stayed to watch** | **51.0 %** |
| **Swiped away** | **49.0 %** |
| Views from the Shorts feed | 95.4 % |
| Views from YouTube search | 3.7 % |
| Subscribers gained | +23 |

The best upload (`Stand Up`, the 1,439) did 61.5 % stayed / 38.5 % swiped, 16 likes, 0 comments, audience top line
Female 13-17, United States 32 %. The newest (`Every Step`) is the one whose first day shows **61 % average
percentage viewed** on the dashboard. The channel-wide top demographic is Female
35-44. **Half the feed leaves in the first second or two**, which is the exact signal that ends a Shorts test.

Comments, from the Comments column of the ten most recent Shorts: 0, 2, 0, 0, 1, 1, 1, 1, 0, 0. Seven comments in
sixteen uploads. Comments are **not** turned off: the composer opens on every Short and the two comments that exist
are public. Nobody is being asked, and nothing is pinned.

## What the pasted video says

`How to Escape EVERY YouTube Shorts View Jail` - vidIQ, published 2 October 2026, 12:46, 401,694 views, chapters
0:00 intro, 0:38 0-view jail, 1:57 1K jail, 5:04 10K jail, 10:27 30K jail.

Read as its public description, its chapter list and a published summary of its transcript - **the video itself was
not watched and its transcript panel would not load in the cloud browser**, so this is the argument, not a quotation:

- The jails are consistent view totals, not shadowbans; the feed shows a Short to a seed audience and widens only if
  that audience answers.
- Sitting on the same number across uploads means the format is not answering the seed audience. Posting more of the
  same does not move it; a **meaningful change of format or premise** does.
- The 1K-jail case studies change presentation (a static frame becomes moving gameplay) and narrow the premise so a
  stranger knows in one glance who the channel is for.
- Mass-produced, low-effort AI-looking uploads are called out as the thing that caps a channel.

Applied here: BloxTales' problem is not volume (16 uploads in 24 days) and not the look (the engine draws 3D scenes
with a cut about every second). It is that **every Short opens on a spoken premise over a wide shot** - "In this
world, every step anyone takes gets counted out loud" runs 3.8 s before anything impossible is visible - and that the
packaging invites a general audience instead of Roblox players.

## What changes

One lever this pass, not five: **frame one is the impossible thing already happening.**

1. **Line 1 is an action, not a law.** Twelve words or fewer, 2.5 s or less, no "In this world" opener - the series
   stamp moves to the description and the playlist, where it costs nothing. Line 1's `keys` word is the thing that
   breaks physics, and it is on screen in the first frame.
2. **Frame one is `face` or `medium`**, chest-up on the character the rule happens to, the place behind them. The wide
   establishing shot, if the line needs one, is the second shot.
3. **Captions carry the hook too**: `captions: true`, `caption.words: 2`, key in `#E8452C` on line 1 (already the
   pack's setting since `every-step`; the four uploads before it shipped without captions).
4. **The last line is the comment question and it is on screen**, not only in the voice: `comment_bait` in
   [channel.json](channel.json) is the bank, and the question must name the world ("what rule should this one have
   next?"), not ask for a follow.
5. **A pinned question on every upload** - posted within the first hour, answered by the channel, and every reply
   under it answered for 24 hours. The question is the one the video ends on, so the video and the comment thread ask
   the same thing.
6. **The channel says what it is**: the About page had no description at all (4 December). It now states the premise
   in one sentence.

### Applied to the next cut

`episodes/2026-12-04-borrowed-face` - the next unrendered world - now opens the new way:

- **line 1: "I took my sister's face for an hour."** - 1.8 s of voice, inside the 2.5 s cap, no "In this world".
- **shot 1: `medium`**, chest-up on the kid grinning with a smile that is not his, the street behind him. (`face` as the
  first shot is refused: the planner wants the place and the main person in frame one, so `medium` is the close end of
  what it allows.)
- **shot 2 on "face": `face`** - the borrowed smile holding still, so the impossible thing is in the first two
  seconds twice.

The planner's hook note used to sit inside the `directed`-only storyboard block, which this pack never sets, so it never
ran. `plan-scene.mjs` now prints it for any story with `"hookMax"`. Re-run on 4 December 2026:

```
hook: line 1 runs 1.8 s, under the 2.5 s cap (story.json "hookMax")
```

With the cap forced to 1 s the same run fails with `DIRECTOR'S NOTES (1): ... the hook (line 1) runs 1.8 s; the cap is
1 s`, so the check is live rather than decorative. The voice was re-made for the two rewritten lines (26.9 s, 12 lines,
26 shots); nothing was rendered or uploaded.

### The baseline to beat

Read again on 4 December, in the evening:

| metric | best on the channel | target for the next five |
|---|---|---|
| stayed to watch | 62.4 % (`Every Step`) | > 65 % |
| average % viewed | 61 % (Every Step, first day) | > 65 % |
| views | 1,455 (`Stand Up`) | > 1,500 on at least one of five |
| comments | 2 on 1,455 (`Stand Up`, 1.4 per 1,000) | 1 per 1,000 views (about 2 on a 2,000-view Short) |

The bar is now stay rate 62.4 %, views 1,455, and the comment line cleared once. `Stand Up` is the only upload
with both the most views and a stay rate above 60 %; `Every Step` beats it on stay rate and is the number to beat
there. Five uploads is the sample, and the review is on those numbers, not on how the cuts feel.

## The seventeenth upload - the hook test, answered (4 December 2026)

`Borrowed Face 🎭` went public on 4 December and is the first cut built to the new hook rule. Six hours in, Studio
reads:

| Short | hook | published (UTC) | views | stayed to watch | swiped |
|---|---|---|---|---|---|
| Borrowed Face 🎭 | action first, no "In this world" | 2026-12-04 15:00:08 | 1,073 | 44.7 % | 55.3 % |
| Every Step 👟 | law first | 2026-12-03 11:13 | 1,327 | 62.4 % | 37.6 % |
| Stand Up | law first | 2026-12-02 12:54 | 1,455 | 61.6 % | 38.4 % |

Read plainly: the change made the thing it was written to fix worse. Staying to watch fell **17.7 points** against
the upload before it, to 44.7 % - the worst in the 1.1-1.5K band, and below the 51.0 % channel average the hook was
meant to lift. The video still landed on the wall: 1,073 views, inside the same window as everything since
28 November. Eighteen likes, five subscribers, no comments.

It landed on it *faster*, and that is the useful part. Roughly a thousand views in six hours, where `Every Step`
took 33: the feed did run the seed test, about the same thousand-impression test as every other upload, and then
stopped. So the ceiling is not an impression budget being spent slowly - it is a test the format keeps failing, and
the new opening failed it harder than the old one.

Most likely why: "I took my sister's face for an hour" is a strange sentence with no world attached to it. The old
opener bought the viewer one frame of context - "in this world, every time somebody says your real name, you stand
up" - before it asked them to care. Cutting the premise to reach the action 1.8 s sooner cost the thing that made
the action mean anything.

One more thing that went wrong with this upload: it published at 15:00:08Z, not the 22:00Z it was queued for, so it
shares a minute with the HistoryCaps (15:00:19Z) and Sticklabs (15:00:18Z) cuts. The schedule in the dialog said
"Scheduled" and did not hold; the cadence rule's "nothing in the same minute" clause was broken by that, not by a
decision. Queued cuts need their publish time read off the watch page's `publishDate` afterwards, not trusted from
the dialog.

### The next lever, and only one

**Put the premise back in line 1 and keep everything else from the 4 December pass.**

Line 1 goes back to the law - "In this world, [rule]" - in 12 words or fewer. Frame one stays `medium`, chest-up on
the character, with the burned-in captions and the on-screen comment question unchanged. Those were in the failed
cut too, but none of them is what 17.7 points can be pinned on, and reverting them as well would leave the next
result unreadable. Reverting line 1 alone gives a clean A/B against this upload: same frame rule, different first
sentence, judged on stayed-to-watch at 24 hours rather than on views.

n=1 is not proof, and this file does not treat it as one. It is enough to stop repeating the change.

## What this file does not do

- It does not claim view jails are an official YouTube mechanism. YouTube publishes no threshold; the thresholds are
  what creators observe, and vidIQ's evidence is a handful of channels.
- It does not prove the hook is the only cause. Retention could also be losing people in the middle; the only number
  read here is stayed-vs-swiped and average percentage viewed, not the curve. Borrowed Face's retention curve has not
  rendered at all yet ("Not enough data"), so its 44.7 % is a swiped-at-the-start figure only.
- It does not settle the hook question on one upload. The comparison above is 1 new-hook cut against 2 law-first
  cuts; the next cut is the A/B, not the verdict.
- It does not change any published upload. The sixteen live Shorts stay exactly as they are; the change starts with
  the next cut.
- It does not post the pinned comment itself: the Studio comment composer opened, text was typed and the Comment
  button was pressed on 4 December but no comment was created and no `create_comment` request left the browser, so
  the first pinned comment is still a manual step (see `comments.pinnedFirst` in [channel.json](channel.json)).
- It does not create the playlist yet. Studio's Playlists page answers "Oops, something went wrong" for this channel
  and the watch page's Save dialog renders its title field inside a shadow root the browser session cannot reach, so
  "Every World, In Order" is written down in [channel.json](channel.json) and not built.
