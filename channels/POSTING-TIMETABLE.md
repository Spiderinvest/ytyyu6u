# Posting timetable — one slot per hour, nothing crowds the day

> **Status: proposal, not applied.** Only BloxTales has moved, to 11:00 and 15:00 (16:00Z and 20:00Z), which is
> what was asked. The other eight channels still carry their original posting windows in `channel.json`, and the
> weekly rotation below is a proposal you sign off on — nothing is locked to one day a week yet.

The rule that forces this is not a preference. From [README.md](README.md):

- **at most four videos a day** across every channel,
- **at least two hours between any two posts**, on the same channel or different ones,
- **nothing in the same minute**, and never two channels in the same hour.

Ten channels cannot all post daily under that. Four posts a day, two hours apart, is 07:00 / 11:00 / 15:00 / 19:00
and nothing else fits. So the timetable is **four fixed slots a day and a rotation for everything that is not
BloxTales**. Times are channel-local (US Eastern, GMT-0500), which is what Studio shows; UTC is in brackets.

| slot | channel | every |
|---|---|---|
| 07:00 (12:00Z) | **The Biblical Story** | daily — its pack asks for 06:30-08:00, and this is the only channel that wants the morning |
| 11:00 (16:00Z) | **BloxTales**, regular cut | daily |
| 15:00 (20:00Z) | **BloxTales**, twist edition | daily |
| 19:00 (00:00Z) | **one rotating channel** | see below |

Every pair above is exactly four hours apart, so the two-hour rule is satisfied with room to spare, and no two
channels share an hour.

## The 19:00 rotation

Seven channels take that slot one day in seven:

| day | channel |
|---|---|
| Sunday | HistoryCaps |
| Monday | Sticklabs |
| Tuesday | Blitzstudios |
| Wednesday | Blitzstudios+ |
| Thursday | Were They Wrong? |
| Friday | Brain Check |
| Saturday | Wait, That Works?! |

## Why BloxTales holds two slots and everyone else rotates

BloxTales is the only channel the owner asked to run twice a day (one regular, one twist). Two cuts a day is half
the four-a-day budget, so the other eight channels cannot also run daily — the arithmetic does not allow it. The
rotation gives each of them one guaranteed day a week at a fixed hour instead of a daily upload that collides.

That is a real cost and it should be named: **HistoryCaps, Sticklabs, Blitzstudios, Blitzstudios+, Were They Wrong?,
Brain Check and Wait, That Works?! drop from roughly daily to once a week.** If that is not the intent, the choice is
one of three:

1. raise the four-a-day cap (then the two-hour rule still holds at 6 slots: 07:00 / 09:00 / 11:00 / 13:00 / 15:00 / 17:00,
   which is the most a day can hold), or
2. cut BloxTales back to one a day, or
3. keep the rotation and accept weekly for the rest.

## What changed on 4 December 2026

- BloxTales' regular cut moved **off 10:00 AM Eastern**. 10:00 AM is 15:00Z, the minute where HistoryCaps,
  Sticklabs and BloxTales all landed on 4 December — the collision this file exists to stop.
- Every channel's `posting.best_slots` now states its assigned slot, so the packs and this table cannot drift.

## What this file does not do

- It does not schedule anything. A slot here is a time to aim at; only a `publishAt` read back from the API or a
  `publishDate` read off the watch page proves a cut went out when it was meant to (see
  [HOW-WE-RUN-IT.md](HOW-WE-RUN-IT.md)).
- It does not claim the times are optimal for the algorithm. They are the times that satisfy the cadence rule.
