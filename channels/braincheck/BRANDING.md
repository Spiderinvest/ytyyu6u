# Brain Check - branding and channel setup

Everything here is copy-paste ready. The look itself is not decided in this file: the ground, the mark, the type
and the drift test live in [channel.json](channel.json) under `identity`, and the assets below are drawn from it.

## Assets

| file | size | used for |
|---|---|---|
| [brand/avatar.png](brand/avatar.png) | 800 x 800 | channel picture |
| [brand/banner.png](brand/banner.png) | 2048 x 1152 (1235 x 338 safe area) | channel banner |
| [brand/watermark.png](brand/watermark.png) | 150 x 150, transparent | video watermark |
| [brand/thumbnail.jpg](brand/thumbnail.jpg) | 1280 x 720 | default episode thumbnail |

Regenerate after any change to the pack:

```bash
cd engines/flat && npm ci           # once, and only if node_modules is missing
cd ../.. && source env.sh
node engines/flat/brand.mjs braincheck
```

It prints each asset's yellow share; the avatar and the banner must stay above 45% yellow or they are not this
channel. The thumbnail is the board on a yellow frame, so it sits below the band on purpose - the pack's drift rule
is a frame rule.

## Channel description (paste into About)

```text
Puzzles you can actually solve.

One puzzle per video. One clock. One answer. Pause it, work it out, then watch the reveal and see if you were right.

Spot the difference, logic tests, optical illusions, memory tests, counting puzzles, and questions where the obvious answer is wrong.

Every answer is checked before the video is made, and the answer is pinned in the comments.

New puzzle every day. Think you can beat the clock?
```

Tagline under the name in Studio: `Think you can beat the clock?`

## Handle and identity

- Live handle: **`@braincheckpuzzles`** - https://youtube.com/@braincheckpuzzles (channel ID `UCW4o104nxDNh46HtSLS9yrA`).
- `@braincheck`, `@braincheckofficial`, `@bra1ncheck`, `@braincheck.tv` and `@brainchecktv` were all taken on 30 November 2026. `@braincheck` belongs to BrainCheck Inc, a digital health company: this channel must never present itself as that company, and the About text stays about puzzles.
- Country of residence: the account owner's (needed for monetisation later; it is not public).
- Contact email: not set yet.
- Links: none yet. Add the first one when there is somewhere to send people, not before.

## Upload defaults (Studio -> Settings -> Upload defaults)

Set on 30 November 2026 through Studio's Settings dialog (the direct `/editing/upload_defaults` URL still returns
"Oops, something went wrong"; the dialog itself works). Saved and verified by reopening the dialog.

| field | value set as default |
|---|---|
| Title | left blank - the puzzle itself is the title, so any fixed default would be wrong from episode 02 on |
| Description | `Answer pinned in the comments. New puzzle every day.` + `#puzzle #brainteaser #shorts` (the puzzle line and the rule are typed per episode) |
| Tags | `puzzle, brain teaser, logic puzzle, find the odd one out, optical illusion, memory test, brain check, shorts` |
| Category | Entertainment |
| Visibility | Private |
| Comments | On |

The Audience question (not made for kids) is not part of the defaults dialog - it is still set by hand in every
upload, as it was on puzzle 001.

Description template:

```text
<the puzzle, one line>

<the rule: what counts and what does not>

Answer pinned in the comments. New puzzle every day.

#puzzle #brainteaser #shorts
```

## Playlists (the six pillars, in this order)

1. Spot It
2. Logic Test
3. Optical Illusions
4. Tricky Questions
5. Counting
6. Memory Test

Add every episode to exactly one. The channel page should read as six series, not as a feed of unrelated puzzles.

All six exist as of 30 November 2026 and are Public; puzzle 001 is in **Logic Test**. The five empty playlists stay
hidden on the public channel pages until they hold a video (YouTube hides a playlist whose contents are all
private). Set each playlist's sort to oldest-first once episode 02 exists.

## First video, live

- Public: https://youtu.be/napW26LULPY (published 30 November 2026, private first, then public on the owner's
  instruction).
- Render: [../../shorts/braincheck-sequence-42.mp4](../../shorts/braincheck-sequence-42.mp4), 24.0 s, 1080 x 1920.
- Episode folder: [episodes/2026-12-07-sequence](episodes/2026-12-07-sequence) (story, voice, stills, out).
- Answer and its check: [ANSWER-KEY.md](ANSWER-KEY.md), entry 01 (42, gaps 4/6/8/10/12, checked by arithmetic).
- Answer comment: **posted** as `@braincheckpuzzles` -
  `42 - the steps are 4, 6, 8, 10, 12. Did you spot the rule or guess the number?` It is not pinned: YouTube
  answers a pin attempt with "To pin comments, complete a quick, one-time verification in YouTube Studio" and
  `/verify` asks for a phone number and an SMS or voice code. That is the owner's personal detail, so the pin is
  theirs to finish (the comment is already the only one on the video and shows first under Top comments).
- Thumbnail: **not set, and the cause is not the browser.** Driven at desktop width on 30 November 2026, the
  editor shows "Upload file", but clicking it returns a dialog: "Unlock more on YouTube - To add custom thumbnails,
  verify your phone number. Learn more / Verify / Cancel". Loading the image into `#file-loader` as a real File and
  dispatching `change` returns the same dialog and clears the input, which is why earlier attempts looked like a
  silent failure. Custom thumbnails sit behind the exact same one-time phone verification as pinning the answer
  comment. Once the owner verifies: Studio - video - Details - Thumbnail - Upload file -
  [brand/thumbnail.jpg](brand/thumbnail.jpg) - Save.

## Studio setup checklist

- [x] Create the channel (brand account, not a new Google account)
- [x] Set the handle and the display name `Brain Check`
- [x] Avatar, banner, watermark, tagline
- [x] Paste the About text (country still to confirm)
- [x] Upload defaults - set through the Settings dialog on 30 November 2026 (Private, the eight tags, the
  description footer, Entertainment, comments on). The direct page URL stays broken; the dialog is the way in.
- [x] Create the six playlists, in the order above
- [x] Add the first video to Logic Test (https://youtu.be/napW26LULPY), now public
- [ ] Watch it once with sound. The track is verified present (mono AAC, 24.03 s, mean -18.2 dB, peak
  -1.3 dB, no clipping), but nobody has listened to it - and the video went public without this check on
  30 November 2026. Do it before episode 02, so a bad read is caught while it is still cheap to fix.
- [~] Answer comment: posted and visible; **not pinned** - the pin needs the owner's phone verification.
- [~] Thumbnail: drawn and ready, but blocked behind the same phone verification (see "First video, live").
  One verification unlocks both the pin and custom thumbnails.
- [ ] Set the channel trailer once there are three puzzles to point at

## What is not done

- **One video, and it is public.** Created as a brand account on 30 November 2026, named `Brain Check` at `@braincheckpuzzles`, with the banner, avatar, watermark and About text published; puzzle 001 is live and already taking views.
- **No ticking or stamp sound.** The pack asks for one tick a second and one stamp on the reveal; the engine renders
  voice only for these two channels so far, so the first cut is silent apart from the narration. The sound design is
  a real gap against the identity, not a detail.
- **No second episode rendered.** Puzzle 02 (the inverted triangle) needs its board generator before its answer can
  be checked, as the answer key says.
- **The cover image is still the auto frame.** The custom thumbnail is drawn and ready, but Studio answers every
  upload with "To add custom thumbnails, verify your phone number", so it is waiting on the same one-time
  verification as the pin - both are the owner's to unlock.
