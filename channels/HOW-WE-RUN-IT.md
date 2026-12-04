# How we run this from now on

Eleven creator videos were watched between November and December 2026: ten on growth, packaging and editing,
and one challenge video. This file is what survived. Each rule below says where it came from, which file or
command enforces it, and what is still done by hand.

A rule is only on this list if it can be checked. Anything that was interesting but unenforceable lives in
[RESEARCH.md](RESEARCH.md), [MONETISATION.md](MONETISATION.md) or [NICHE-AND-TOPICS.md](NICHE-AND-TOPICS.md)
as a finding, not as a rule.

## The seven rules

| # | rule | where it came from | enforced by | still manual |
|---|---|---|---|---|
| 1 | One idea per cut, stated in the first frame | the six channels' own habit ([RESEARCH.md](RESEARCH.md) §1), YouTube's hook guidance (§3) | every skin puts the premise in frame one; `render.mjs check` prints the line of each beat | the writing |
| 2 | A camera operator, not a locked-off frame | Rick's Clips (`Iyg_0vJxnSc`: drone moves, dynamic angles), Ben c Studio (`1pT03q1Jfv8`: readability, wind the shot up before impact, tone effects down), Mr omi (`oiVnIoRoDV0`: why AI 3D reads fake) | `look.js` four-move camera and `LOOK.lens`; `kit3d.js` feathered contact shadow, warm rim, `NeutralToneMapping`, `windUp`/`impact`; the five-stage build below | looking at the stills before rendering |
| 3 | The run is on screen | Garrett Carlock (`ofnm2BAjXQ0`) | `run` in the script, drawn by all seven skins; `render.mjs check` names it and warns when absent; `run.endsAt` in every pack; the number ledger is [RUNS.md](RUNS.md) | setting the number when a run starts |
| 4 | The title is the premise; the thumbnail is the click | Mr omi (the thumbnail is roughly 70% of the decision), Blake Ryan (`6For-Z0wgSQ`: non-repetitive titles, a channel brand), the packs' own `title_rules` | `render.mjs check` prints the title and its length and flags anything past 60 characters | choosing the title from the bank; drawing and uploading the thumbnail |
| 5 | Formatting is the identity | Brem (`AtfHF8RnR6c`: a revived channel is a channel that stopped changing its shape) | the footer never moves, one voice per channel (`voice.mjs`), one caption system, `cta` | keeping it constant when a video underperforms |
| 6 | Nothing borrowed | house rule, kept against Mr omi's advice to download high-quality models and Poly Haven textures | every pixel is drawn by code in the repo; `bed.mjs` synthesises the music; nothing is licensed | checking a new idea does not sneak in stock |
| 7 | Judge on retention and comments, 15 uploads before a verdict | [MONETISATION.md](MONETISATION.md), [RESEARCH.md](RESEARCH.md) §3, Blake Ryan's demonetisation story for the guardrails | cadence caps in [README.md](README.md); KPI fields in every pack | reading the retention graph - the Data API is quota-blocked, so numbers are read off the page |

## The 3D build, in five stages

Ben c Studio's *Stop Making Ugly Roblox Models With AI* ([1pT03q1Jfv8](https://youtu.be/1pT03q1Jfv8)) is about
generating Roblox components with an AI agent and Blender. This repo does neither - rule 6 forbids borrowed models
and there is no Blender in the pipeline - so the tools are not what transfers. The stages are. A 3D set here is
drawn by code in `engines/flat/skins3d/`, which makes the video's five steps cheaper to follow, not harder.

| # | the tip, at the timestamp | what it means for a code-drawn set | where it lives |
|---|---|---|---|
| 1 | start with **one specific component**, not a whole map (27-53 s) | a scene is one object with a job, not a crowd of props: the lift, the drill, the arch, the board | one `arts.<name>` per scene in each skin; a scene that needs two ideas is two shots |
| 2 | build it **in stages**: shape, then detail, then motion, then effects (89-140 s) | the silhouette is chosen first (`frameSubject` + one base mesh), detail is a handful of cards and windows, motion is one channel (`update`), effects are the ring and the flash | `frameSubject`, `box`/`cyl`/`sphere`, `update(c)`, `impact` |
| 3 | direct it in **Blender with an agent**, look at the result after every change (141-206 s) | the equivalent is the stills pass: change one thing, re-render the contact sheet, look, change the next thing | `render.mjs stills --res 720`, then `stills/sheet.jpg` |
| 4 | animation and effects **match the action**: a wind-up, then a fast hit, then a wave; tone effects down if they hide what is happening (207-252 s) | `windUp()` pulls an object back before it lands, `impact()` is the ring after it, and nothing is allowed to cover the subject | `kit3d.windUp`, `kit3d.impact`, `pulseRing`; used by the stamp, the drill, the X, the counters and the chart bars |
| 5 | **test it in the game** from the player's distance and fix what the test shows (253-300 s) | the stills pass at 720 is the test: one frame per shot, at the size the phone shows, before the video render | `render.mjs stills` - step 3 of the daily loop in `channels/README.md` |

The tip this repo cannot use is the Blender half of 3: there is no model file to edit, because the set is code. The
thing that replaces it is the stills contact sheet, which is also the only place a scene has ever been rejected here.

Two consequences that are now rules rather than taste:

- **A hit needs a wind-up.** A stamp that fades down, a drill that slides and a bar that grows without anticipation
  all read as animation; a pull-back and a strike read as weight. If an object's only motion is `easeOut`, it is
  unfinished.
- **One effect per hit.** A flash and a ring, not a particle system. If an effect makes the subject harder to see,
  the effect is the thing to cut, not the subject.

## What changed because of them

- **The look layer** (`engines/flat/look.js`): an eased camera move that changes from shot to shot, handheld
  drift, a settle on the cut, a warm-top/cool-bottom grade, a soft vignette, grain that moves every frame, and
  a better encode (crf 17, bt709, lanczos). Rule 2.
- **The 3D half of the same idea**: `LOOK.lens` adds camera roll and slide after a skin has posed its camera;
  `kit3d.js` got the contact shadow, the rim light and the seamless floor. Rule 2.
- **The run** (`run` in the script, all seven skins, `run` blocks in all eight packs). Rule 3.
- **Rejected on purpose**: downloading 3D models and texture packs from Poly Haven (rule 6), and re-styling each
  channel's palette to look more "premium" (the skins own their palette; the house look only has to put them in
  one light). Both were tempting and both were wrong for this repo.

## How a cut is queued

Scheduling is the one publishing step with no API route: `YOUTUBE_UPDATE_VIDEO` has a privacy status and no publish
time, so a cut that has to wait is queued by hand in Studio. The control is easy to miss, and missing it is what
sends a cut out hours early instead of into the queue.

The Visibility dialog has **two sections**, not four radios:

1. **Save or publish** - `PRIVATE`, `UNLISTED`, `PUBLIC`. Choosing one of these and saving publishes the video with
   that visibility now. There is no fourth radio for scheduling.
2. **Schedule** - a second section that opens collapsed. Its header is a plain `p#visibility-title` reading
   "Schedule", which is why it reads as a label rather than a control. **Click the header** - the chevron does not
   select it - and the section expands to "Schedule as public", a `ytcp-datetime-picker` and its own **Done** button.

Then: set the date and time, press **Done** inside the dialog, and click the page's **Save**. Done alone leaves the
page Save enabled and unsaved; Save alone queues nothing. Two checks that the queue **took**: the video's Visibility
card reads **Scheduled**, and the Content list row reads "Scheduled" with the date. A video that ends up Private, or
Public, was never queued at all.

**"Scheduled" is not proof of the time.** It proves the dialog accepted a queue entry, nothing more. On 4 December
2026 BloxTales' `Borrowed Face` read "Scheduled" in both places and went public at **15:00:08Z** - 10:00:08 AM
channel time - instead of the 5:00 PM it had been set to. It landed in the same minute as the HistoryCaps and
Sticklabs cuts, which the cadence rule forbids. So the queued time is checked **after** the cut publishes, not from
the dialog:

- open the watch page and read `ytInitialPlayerResponse.videoDetails.publishDate` - it carries the time *and* the zone
  offset, so there is no local-time arithmetic to get wrong;
- or read `status.publishAt` from `YOUTUBE_GET_VIDEO_DETAILS_BATCH`, on a channel that has an API account and quota
  left.

A cut that goes public in the wrong minute is a queue failure even though every check in Studio said "Scheduled".

The time is channel-local, shown with the zone Studio has selected (`GMT-0500`, US Eastern, on these channels), so
15:00Z is 10:00 AM and 19:00Z is 2:00 PM. Pick a slot that clears the cadence rule in [README.md](README.md)
against everything already queued, not only against what went out today.

## What is still open

- **Custom thumbnails.** Every pack specifies one; none is uploaded, because that needs the owner's phone
  verification ([YOUTUBE-SETUP.md](YOUTUBE-SETUP.md)). Until then rule 4 is half-held.
- **The queue is only half-visible from the API.** `YOUTUBE_GET_VIDEO_DETAILS_BATCH` returns `publishAt` while a cut
  is still private, but the quota is small and shared across all five accounts, and several channels - BloxTales,
  Brain Check, The Biblical Story - have no API account at all. For those, the "Scheduled" card in Studio is the only
  pre-publish evidence there is, which is exactly why the post-publish `publishDate` check above is not optional.
- **No audio has been listened to and no cut has been watched on a phone**, for any batch. The frames were
  checked; the mix and the small-screen read were not. That is a gap in verification, not in the rules.
- **Long-form.** Three of the eleven videos are about 20-minute videos - a stated challenge, chapters by day, a
  result admitted at the end. All eight channels now have a first long-form cut ([LONG-FORM.md](LONG-FORM.md)): the
  open states the run and the promise, the chapters are the run, the close admits where it stands. They run 1:19 to
  5:50 rather than 20 minutes, because that is all the material the runs hold so far; the builder takes more chapters
  as the runs grow. BloxTales' cut has no open or close (its engine's render cost), and Wait, That Works?!'s is a
  format cut, not a tip video.
- **Titles are still chosen by hand** from each pack's bank. The check catches length and absence; it cannot tell
  you the title is boring.

## What this file does not do

It makes no claim about views, subscriber growth or monetisation. The videos it distils are one creator's
experience each, and several are selling a course - the "what works" claims in them are not measurements. What
is written here is the part this repo can hold constant: the frame, the number, the title, the prohibition on
borrowed assets, and the metric it refuses to be judged on.
