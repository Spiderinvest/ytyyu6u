# What the niche's videos actually do, read off YouTube (2 December 2026)

A second pass over the "In This World" story-shorts niche, this time reading public **videos** rather than stills:
Shorts tabs, watch pages, view/like/comment counts and descriptions. It updates [STYLE.md](STYLE.md) where the two
disagree, and it is the basis for the packaging in [episodes/2026-12-04-borrowed-face](episodes/2026-12-04-borrowed-face)
onwards.

**How it was read.** One YouTube Data API search (`in this world roblox`, shorts, sorted by views, 25 results) on 2
December 2026, then the public Shorts tabs, watch pages and descriptions of the channels it returned, read through
search-result excerpts. Nothing was downloaded, and no footage, script, music or font of theirs is in this repo. The
API's video-details endpoint returned 403 (project quota exhausted) straight after the search, so per-video likes and
comment counts below come from the watch pages where the excerpt carried them, not from the API.

## The numbers

| channel (subs) | title as published | views | likes | comments | read from |
|---|---|---|---|---|---|
| ItsGuestCap (664K) | `In This World, Everyone Can See How Many People Love You ❤️ #roblox #shorts #viral` | 22M | 397K | - | watch page, 1 Sep 2026, **duration 1:19** |
| Ryex | `In This World, EVERYONE has an voice in their head...😭#roblox #rblx #stories` | 16M | 479K | 4.4K | watch page, 26 Oct 2026 |
| ItsGuestCap | `Pencils and Erasers ✏️` | 15M | - | - | Shorts tab |
| playit | `You Can Stop Time For Five MINUTES... #roblox #shorts` | 13M | - | - | playlist listing |
| Ryex | `In This World, MOVING is deadly...😭#roblox #rblx #stories` | 11M | 172K | 1.6K | watch page, 16 Sep 2026 |
| ItsGuestCap | `Whirlpool 🌀` | 10M | - | - | Shorts tab |
| ItsGuestCap | `In this town, touching the ground is forbidden` | 10M | - | - | Shorts tab |
| ItsGuestCap | `In This World, Everyone Has 3 Steal Buttons` | 9.8M | - | - | Shorts tab |
| Gneef (2.3M) | `In This World, You Can See Your Luck 🍀` | 7M | 101K | 636 | watch page, 18 Aug 2026 |
| ItsGuestCap | `In this world... you only get 10,000 words` | 7.1M | - | - | Shorts tab |
| Ryex | `In This World, POWERS are random...😭` | 2.3M | 36K | 2.1K | watch page, 23 Sep 2026 |
| ItsGuestCap | `In This World, Everyone Can Replay Any Memory They Want.` | **150K** | - | - | Shorts tab |
| ItsGuestCap | `The Dark 🌑` | 157K | - | - | Shorts tab |

Two things fall out of the last four rows. The **same channel** published a long `In This World, …` title that did 22M
and another that did 150K, and its two-word device titles range from 157K to 15M. Within one channel, title shape does
not separate a hit from a flop: the spread is two orders of magnitude in every shape. Anyone who tells you the wording
of the title is the lever is reading noise. That is why the day 2-4 titles stay as they are rather than being re-cut to
match whichever pattern sits at the top of the table this week.

## The three title shapes, and who uses them

1. **Two to four words plus a device emoji** - Gneef (`The Goose 🪿`, `The Thoughts 💭`), ItsGuestCap (`Whirlpool 🌀`,
   `Pencils and Erasers ✏️`), Butterbloxe (`The Fear King 😰`). This is BloxTales' shape, on [channel.json](channel.json)
   `title_rules`, and it is also what the 15M and 10M uploads above use.
2. **`In this world/town, [rule]` as a full sentence** - Ryex, and about half of ItsGuestCap. Ryex runs it with the
   hashtags *inside the title* (`...😭#roblox #rblx #stories`) and no space before the first tag.
3. **A cold statement of the rule with no series stamp** - `You Can Stop Time For Five MINUTES...`, `Never Open Your
   Mouth In This Town 🤐`.

All three produce millions. The one thing the set agrees on is that the rule is legible in the title, which ours are.

## Descriptions: two live patterns, both short

- Gneef's 7M upload: `#shorts #roblox #entertainment #viral #relatable` and nothing else.
- Ryex's 16M upload: one sentence of premise, then `#roblox #rblx #stories #relatable #robloxstory`.

So hashtags-only is not a quirk of one account, but it is also not the only working form. The hashtag **sets** differ:
Gneef's set is the generic entertainment one, Ryex's names the format (`stories`, `robloxstory`) and the platform
spelling (`rblx`). [STYLE.md](STYLE.md) only recorded Gneef's.

**What changed because of this:** day 4's description uses Ryex's story set, days 2 and 3 keep Gneef's entertainment
set. Same-length, same hashtag-only rule, so the slate ends up carrying both measured sets and 90 days of uploads say
which one this channel's audience answers to. One line each is cheap; guessing is not.

## Length: the ceiling is higher than STYLE.md says

STYLE.md concluded 35-57 s from the linked set. The biggest upload found in this pass is **1:19** (22M views), and
Ryex's uploads are long enough that YouTube lists several of them as regular videos rather than short-form. BloxTales'
four planned cuts run **117, 120, 113 and 117 words - about 31-33 s** each at the channel's 217 wpm, which is inside
STYLE.md's target but at the bottom of the niche's range.

**What did not change:** the scripts. Extending a cut to ~60 s means roughly six more lines and doubles its render time
on a machine already taking ~40 minutes per 30 s cut. That is a decision for the owner, not something to slip into a
queued batch. Flagged here as the largest untested lever on this channel.

## The comment benchmark in channel.json is wrong by an order of magnitude

The winners' comment rates, from the rows where the excerpt carried both numbers: 4.4K/16M = **0.028%**, 1.6K/11M =
**0.015%**, 2.1K/2.3M = **0.09%**, 636/7M = **0.009%**. [channel.json](channel.json) sets the KPI at **>0.5%**, which is
between 5x and 50x what the reference set actually achieves. Restating it as an absolute number on a first upload (for
example "20+ comments on the first 10K views") would measure something real. The number was left in the file: it is the
owner's target, not a fact to overwrite.

## The channel that was pasted: @NateJBiz

Nathan Johnson, 12.6K subscribers, 124 videos. Long-form are curiosity/money titles about the clipping business
(`I quit clipping to make $1m/month doing this instead...`, 144K views; `How To Build A $1.3m/mo Clipping Agency From
Scratch`, 2.4K). His Shorts tab is casual fragments with no hashtags - `clipping is that easy` 1.4K, `new angle of the
accident 🤣` 30K, `what's he talking about` 207, `Letting him drive so I can crack` 206.

There is nothing there to copy for an animated story channel: different audience, different format, and his shorts are
the weakest-performing thing on his channel. It is a good example of long-form packaging (a claim plus a number), and
that is all it is used for here.

## What this file does not do

- **No retention, CTR or swipe data.** View counts say a video was served and watched, not why. Every claim above is
  about what is published, not what works.
- **The API quota ran out.** One search call succeeded; `videos.list` returned 403 (quota exceeded) on the next call, so
  durations exist only where a watch-page excerpt showed one, and no tag fields were read - the hashtags quoted are the
  ones in titles and descriptions, which is not the same as the tags box.
- **View counts are snapshots** of the numbers the pages showed on 2 December 2026, rounded as displayed (`7M`, `150K`).
- **It does not change the scripts, the slate or the render queue.** The one edit it made is day 4's hashtag set.
- **It is not evidence for copying anything.** Nothing of theirs is reproduced; the numbers are read, the assets stay
  theirs.
