# Wait, That Works?! - branding and channel setup

Copy-paste ready. The look is defined in [channel.json](channel.json) under `identity` - white field, one yellow
highlighter stroke, no ring - and the assets here are drawn from it.

## Assets

| file | size | used for |
|---|---|---|
| [brand/avatar.png](brand/avatar.png) | 800 x 800 | channel picture |
| [brand/banner.png](brand/banner.png) | 2048 x 1152 (1235 x 338 safe area) | channel banner |
| [brand/watermark.png](brand/watermark.png) | 150 x 150, transparent | video watermark |
| [brand/thumbnail.jpg](brand/thumbnail.jpg) | 1280 x 720 | episode thumbnail layout |

Regenerate:

```bash
cd engines/flat && npm ci           # once, and only if node_modules is missing
cd ../.. && source env.sh
node engines/flat/brand.mjs waitthatworks
```

It prints each asset's yellow share; the avatar and the banner must stay below 8% yellow. A third of a banner in
yellow is Brain Check's, not this channel's.

## Channel description (paste into About)

```text
Tips you didn't know you needed.

Every tip is performed on camera in one unbroken take, with the result visible before the video ends. No montage, no "life hack" promises, and no cut hiding the part that didn't work.

Phone features, keyboard shortcuts, and a few physical things you can try tonight. If a tip only works on one phone, the video says so out loud.

New tips every week. Tell me what to test next.
```

Tagline under the name in Studio: `Tips you didn't know you needed.`

## Handle and identity

- Live handle: **`@waitthatworkstv`** - https://youtube.com/@waitthatworkstv (channel ID `UCS757NGF259Vy33lZxIxnlg`). `@waitthatworks` was taken on 30 November 2026.
- Country: the account owner's.
- Contact email: not set yet.
- Links: none yet.

## Upload defaults

| field | value |
|---|---|
| Title | the annoyance, not the feature: `Stop Tapping the Screen to Fix a Typo` |
| Description | the annoyance, the tip in one line, the honest limit, then the hashtags |
| Tags | `phone tips, keyboard shortcuts, life hacks that work, tech tips, productivity, wait that works, shorts` |
| Category | 27 Education (verified available; 26 Howto & Style is the closer fit but was not in the last category check) |
| Visibility | Private until the filmed take is watched back once |
| Audience | Not made for kids |

Description template:

```text
<the annoyance, one line>

<the tip, and the exact keys or object>

<the honest limit: which phone, which version, what it does not work on>

#tips #tech #shorts
```

## Playlists

1. Phone and keyboard
2. In the kitchen
3. Testing log (tips that were requested, and whether they worked)

The third one is the point of the channel: it is where a tip that failed in the comments gets tested on camera.

## The bumper, and what it is not

- [../../shorts/wtw-brand-bumper.mp4](../../shorts/wtw-brand-bumper.mp4), 10.3 s, 1080 x 1920.
- It is the channel card: the mark, the three rules, the slot a take drops into, and the ask.
- **It is not a tip and must not be uploaded as one.** The channel's rule is that a tip ships only with a recorded
  demonstration, and there is no recording in this repo. Use it as the channel trailer, or as the opening card the
  first real episode is cut against.
- The episode folder is [channels/waitthatworks](.) - story, voice and stills for the bumper.

## Studio setup checklist

- [x] Create the channel (brand account)
- [x] Set the handle and the display name `Wait, That Works?!`
- [x] Avatar, banner, tagline
- [~] Watermark uploaded and saved before publishing, but not confirmed afterwards - check the watermark section in Studio on the next visit
- [x] Paste the About text (country still to confirm)
- [ ] Upload defaults: title, description, tags, category 27, not made for kids
- [ ] Create the three playlists
- [ ] Set the bumper as the channel trailer
- [ ] Do not publish a tip video until the take is filmed and watched back

## What is not done

- **The channel exists but has no videos.** Created as a brand account, named `Wait, That Works?!` at `@waitthatworkstv`, with the banner, avatar and About text published.
- **No tip has been filmed.** The six scheduled tips in [PLAN-2026-12-07.md](PLAN-2026-12-07.md) each need a real
  one-take recording; that footage does not exist in this repo and cannot be drawn by the engine without becoming
  the fake demo the channel is built to avoid.
- **No thumbnail from a real take.** The current thumbnail shows the layout with a placeholder tip name.
