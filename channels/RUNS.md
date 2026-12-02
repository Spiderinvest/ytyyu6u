# The run, as it stands

Snapshot: 2 December 2026, after the 2 December publishing pass (seven channels live, one each - the ids are in
[UPLOAD-2026-12-02.json](UPLOAD-2026-12-02.json)).

Snapshot before that pass: 2 December 2026. The rule is [rule 3 in HOW-WE-RUN-IT.md](HOW-WE-RUN-IT.md); this file is the
ledger the number is counted from, so the next cut's number is never a guess. It is a snapshot, not a live
counter - when a cut goes out, add it here in the same commit that writes the story.

## Where each run stands

Only uploaded cuts are counted. A cut that was written, voiced and blocked is not in the run.

| channel | unit | uploaded so far | last number in use | the next cut gets |
|---|---|---|---|---|
| HistoryCaps | `DAY` | 4 - war38, emu war, Eiffel Tower, molasses | `DAY 04` (molasses, live 2 Dec) | `DAY 05` - the Great Stink (uploaded private, waiting on its slot); `DAY 06` - Tunnel 29 behind it |
| Sticklabs | `QUESTION` | 4 - embarrassment, internet day, group chat, time speeding up | `QUESTION 04` (live 2 Dec) | `QUESTION 05` - re-reading; `QUESTION 06` - one bad comment behind it |
| Were They Wrong? | `VERDICT` | 4 - abandoned trip, fridge lock, console cake, landlord | `VERDICT 04` (live 2 Dec) | `VERDICT 05` - car keys, `VERDICT 06` - the sublet, `VERDICT 07` - the nephew |
| Blitzstudios | `PROTOTYPE` | 6 - three RPM builds, floor 404, deep dig, 054 | `PROTOTYPE 054` (live 2 Dec) | `PROTOTYPE 055` - the mirror, built |
| Blitzstudios+ | `PUZZLE` | 4 - three doors, snake walls, one button, 017 | `PUZZLE 017` (live 2 Dec) | `PUZZLE 018` - nine dots (uploaded private, waiting on its slot), then `019` - the star |
| BloxTales | `WORLD` | 5 - server list, server name, ball back, saving a friend, 01 | `WORLD 01` (live 2 Dec) | `WORLD 02` - not written yet |
| Brain Check | `PUZZLE` | 3 - the sequence, 36 triangles, the checker shadow | `PUZZLE 003` (live 2 Dec) | `PUZZLE 004` - not written yet |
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
