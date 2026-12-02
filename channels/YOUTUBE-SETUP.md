# Channel setup - the checklist from "How to FORCE YouTube to Push Your Videos"

Source: **"How to FORCE YouTube to Push Your Videos (Change These Settings NOW)"** - radeo, 28 Nov 2026,
<https://youtu.be/jUoywEFYz74>. The chapters that carry the advice: 0:39 what the "trust score" is said to be,
1:56 use an aged channel, 5:07 it starts before you post, 5:41 step 1 country + keywords, 6:15 step 2 not made
for kids, 6:41 automatic dubbing, 7:07 step 3 feature eligibility, 7:36 phone verification, 7:44 ID verification,
8:22 warm up the channel, 8:49 post once a day, max.

**What is a claim and what is a setting.** "Trust score" is not an official YouTube metric and the video says so
itself; nothing here can be verified from outside YouTube. The settings it points at are real Studio settings and
are correct regardless of the theory, so we do them - but we do not repeat the "trust score" claim in any video,
description or comment. Only the settings, the verification and the posting rule below are treated as instructions.

## The checklist (Studio -> Settings -> Channel)

| # | Page | Setting | Why |
|---|---|---|---|
| 1 | Basic info | **Country of residence** | An empty channel has nothing for YouTube to match on; the channel's country is one of the few signals it does have. Never guess it - it affects tax and monetisation. |
| 2 | Basic info | **Keywords** (comma-separated, the channel's niche) | The video's actual argument: keywords on the channel tell YouTube who to send a channel with no history to. |
| 3 | Advanced settings | Audience: **"No, set this channel as not made for kids"** | Sets the declaration at channel level so every upload is not made for kids without a per-video decision. Per-video overrides still win, and our rule (every upload not made for kids) does not change. |
| 4 | Advanced settings | **Automatic dubbing: Enable** | Reach into other languages at no cost. Caveat for Brain Check: the spoken answer must never be the only place the answer exists - it is on screen and in the pinned comment, so a bad dub cannot change the answer. |
| 5 | Advanced settings | Let YouTube enhance visual/audio quality | Free quality pass; it does not touch files already uploaded. |
| 6 | Feature eligibility | Read the three levels | 1 standard (enabled by default), 2 intermediate (custom thumbnails, videos over 15 minutes, live streaming), 3 advanced (higher upload limits, monetisation application). Intermediate needs phone verification; advanced needs ID verification. |
| 7 | - | **Warm up the account** | Use it like a person - watch, like, comment, subscribe - before and between posts. No automation, no follow loops, no comment spam. |
| 8 | - | **Two uploads per channel per day, maximum** | The owner's posting rule. It replaces the video's "one upload per channel per day" and the week slate's two a day. |

The posting rule is now the repo rule: two uploads per channel per day at most, spaced at least two hours from any
other post across the channels, still capped at four videos a day in total (see README).

## Channel keywords, one line each

Paste the line into Studio -> Settings -> Channel -> Basic info -> Keywords. ASCII only, comma separated, no
hashtags: these are channel keywords, not tags.

| channel | keywords |
|---|---|
| Brain Check | `brain check, puzzle, puzzles, brain teaser, riddle, riddles, quiz, logic test, spot the difference, optical illusion, memory test, counting puzzle, shorts` |
| Wait, That Works?! | `life hacks, kitchen hacks, does it work, hack test, tested tips, home tips, science tricks, how to, shorts` |
| Sticklabs | `psychology, what if, psychology facts, why do we, brain facts, human behaviour, stick figures, shorts` |
| HistoryCaps | `history, history facts, weird history, true story, historical events, did you know, history shorts` |
| Blitzstudios | `gamedev, indie game, devlog, game prototype, physics game, motorcycle game, rpm, game dev shorts` |
| Blitzstudios+ | `puzzle game, gaming, one rule, game puzzle, brain game, indie game, level design, shorts` |
| Were They Wrong? | `aita, am i the asshole, dilemma, vote, reddit stories, storytime, opinion, shorts` |
| BloxTales | `roblox, roblox story, in this world, roblox animation, roblox shorts, story, bloxtales` |

## Status, 1 December 2026

**Access, corrected 1 Dec 2026.** The browser session holds two Google accounts, and every channel above opens in
one of them - the earlier note that HistoryCaps and Sticklabs were refused under both was wrong: those "Oops" tabs
had been opened before the session refreshed. Studio chooses the account by the `authuser` index on the channel URL,
so a channel has to be loaded with the right one (`.../channel/<id>?authuser=1`); the Studio app then drops the
parameter from the address bar but keeps the session.

| account | `authuser` | channel dashboards that open |
|---|---|---|
| default (the Brain Check login) | 0 | Brain Check, HistoryCaps, Sticklabs, Were They Wrong?, Blitzstudios+ |
| `kildrippy@gmail.com` | 1 | Blitzstudios, BloxTales |

| channel | account | country | keywords | audience | eligibility |
|---|---|---|---|---|---|
| Brain Check | 0 | **not set** | **set** - 13 chips, read back after reload | **not made for kids**, read back after reload | 1 Enabled; 2 and 3 **Eligible** (phone/ID not verified) |
| Blitzstudios | 1 | **not set** | **set** - 8 chips, read back after reload | **not made for kids**, read back after reload | 1, 2 and 3 all **Enabled** |
| BloxTales | 1 | **not set** | **set** - 7 chips, read back after reload | **not made for kids**, read back after reload | 1 Enabled; 2 and 3 **Eligible** (phone/ID not verified) |
| HistoryCaps | 0 | not set | not set | still "review every video" | not read |
| Sticklabs | 0 | not set | not set | still "review every video" | not read |
| Were They Wrong? | 0 | not set | not set | still "review every video" | not read |
| Blitzstudios+ | 0 | not set | not set | still "review every video" | not read |
| Wait, That Works?! | - | - | - | - | channel not yet located in Studio |

The two channels set on 1 December were done in the order the checklist is written: keywords, then the channel-level
audience declaration, then eligibility read straight out of the dialog. Both saves returned "Settings saved", and both
channels were reloaded afterwards to confirm the keywords and the radio really persisted.

## Account hygiene, from the growth video

- **One login per channel, and no channel sharing an email with another.** Already true here: two Google accounts
  cover the eight channels, and each channel sits on exactly one of them.
- **Separate browser profiles per login** rather than one browser signed into everything; it keeps the accounts from
  looking like one operator and stops a single revoked session from taking down all eight.
- **Warm an account before posting on it** by using it like a person - watch, like, comment, subscribe - for a week.
- **Not adopted:** buying aged or pre-monetised accounts, or buying "warmed" accounts from a vendor. It is against
  YouTube's terms, and a bought login puts the owner's real channels at risk.
- Proxies and anti-detection tools are not needed and are not used.

## What only the owner can do

- **Country of residence** for each channel - unknown, and guessing it is worse than leaving it blank.
- **Phone verification** - unlocks intermediate features, which is the same gate that blocks custom thumbnails
  on Brain Check ("Unlock more on YouTube - To add custom thumbnails, verify your phone number").
- **ID verification** - unlocks advanced features.
- **Nothing for access.** Both Google accounts already in the browser cover every channel except Wait, That Works?!.

## What this file does not do

- It does not claim the settings make YouTube push anything. They are the correct settings; the effect is
  unmeasured and will stay unmeasured until the channels have 24-hour and 7-day numbers in the slate's table.
- It does not change a single frame of any video. The one-post-a-day rule changes the calendar, not the cuts.
