# The run, as it stands

Snapshot: 2 December 2026. The rule is [rule 3 in HOW-WE-RUN-IT.md](HOW-WE-RUN-IT.md); this file is the
ledger the number is counted from, so the next cut's number is never a guess. It is a snapshot, not a live
counter - when a cut goes out, add it here in the same commit that writes the story.

## Where each run stands

Only uploaded cuts are counted. A cut that was written, voiced and blocked is not in the run.

| channel | unit | uploaded so far | last number in use | the next cut gets |
|---|---|---|---|---|
| HistoryCaps | `DAY` | 3 - war38, emu war, Eiffel Tower | none (all three predate the rule) | `DAY 04` - molasses flood; `DAY 05` - the Great Stink and `DAY 06` - Tunnel 29 are built and wait behind it |
| Sticklabs | `QUESTION` | 3 - embarrassment, internet day, group chat | none (all three predate the rule) | `QUESTION 04` - time speeding up; `QUESTION 05` - re-reading and `QUESTION 06` - one bad comment are built and wait behind it |
| Were They Wrong? | `VERDICT` | 3 - abandoned trip, fridge lock, console cake | none (all three predate the rule) | `VERDICT 04` - landlord, `VERDICT 05` - car keys, `VERDICT 06` - the sublet |
| Blitzstudios | `PROTOTYPE` | 5 - three RPM builds, floor 404, deep dig | `PROTOTYPE 053` | `PROTOTYPE 054` - the road behind you; `055` - the mirror is built and waits behind it |
| Blitzstudios+ | `PUZZLE` | 3 - one button, snake walls, three doors | `017` (long-hop combo, not yet out) | `PUZZLE 017`, then `018` - nine dots, then `019` - the star |
| BloxTales | `WORLD` | 4 - server list, server name, ball back, saving a friend | none | `WORLD 01` - the name rule, built and waiting |
| Brain Check | `PUZZLE` | 2 - the sequence (30 Nov, 1,084 views) and 36 triangles (1 Dec, 1,073 views) | `PUZZLE 002` | `PUZZLE 003` - the checker shadow, built and waiting |
| Wait, That Works?! | `TIP` | 0 (only the brand bumper) | none | `TIP 01` - built as a scripted plate only; it has no recorded demo, so it is not shippable |

## Cuts published before the rule

HistoryCaps' first three, Sticklabs' first three, Were They Wrong?'s first three and all four BloxTales cuts
went out before `run` existed. Their live videos carry no number and cannot be changed, so their story files
are left exactly as they were rendered: the file is the record of what shipped, not of what we wish had.

That is why HistoryCaps' next cut is `DAY 04` and not `DAY 01` - the run counts the channel's real output,
not the day the rule was written. BloxTales is the exception: its four cuts are on the slower engine and none
of them is numbered, so the next one starts at `WORLD 01` rather than pretending to be the fifth of a run
that never started.

## The three re-renders of 2 December

`DAY 04` (molasses), `QUESTION 04` (time speeding up) and `VERDICT 04` (landlord) were written before the `run` field
existed and had been rendered without a number. They are not live, so unlike the pre-rule cuts below they can be
re-rendered, and they were: the footer of each now carries its number. `VERDICT 05` was re-rendered on 1 December for
the same reason. This is the only case where a rendered file is replaced - a cut that has been published is never
re-rendered to add a number, because the file is the record of what shipped.

## One known collision

Blitzstudios+ has `PUZZLE 016` twice: one-button (uploaded 30 November) and three doors (uploaded 3 December).
Both live videos say 016 on screen, so neither file is being renumbered - that would make the file disagree
with what is published. The next unused number is 017, which long-hop combo already takes, so the collision
ends there. `render.mjs check` prints the number on every run, which is what should have caught this before
the second 016 went out.

## What this file does not do

It does not predict anything and it does not replace the upload records (`UPLOAD-*.json`, which hold the video
ids and `publishAt` times). Where the two disagree about what is live, the upload record wins.
