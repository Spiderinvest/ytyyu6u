# Were They Wrong? — My Dad Gave My Car Away. So I Stopped Paying His Rent. (12 December 2026)

Rendered on the 2D verdict set (`verdict`), the day after the 11 December batch, from the mechanics in
[`channels/RESEARCH-ETEMES.md`](../../../RESEARCH-ETEMES.md): a label on the cold open, the act inside the first
three seconds, two defensible sides and a vote that starts close.

- **File:** `shorts/weretheywrong-dad-car-keys.mp4` — 875 frames at 30 fps (29.2 s of frames; the container reads
  27.96 s), 1080x1920, H.264 + AAC.
- **Voice:** `en-US-JennyNeural`, speed 1.45 (the channel's voice), 251 wpm.
- **Title:** My Dad Gave My Car Away. So I Stopped Paying His Rent. (54 characters; the first draft was 63, which
  a phone truncates)
- **Run:** `VERDICT 05`, drawn in the footer's right slot. Re-rendered on 2 December 2026 so the file carries it:
  1080x1920, 27.96 s, 55.6 MB, H.264 High at 15.8 Mb/s, AAC 48 kHz mono at 170 kb/s (the mix had been shipping
  at 96 kHz, which `render.mjs` now prevents).
- **Description:** I bought that car at nineteen and it went into Dad's name because the insurance was cheaper.
  On Friday he handed the keys to my brother in front of me. I have paid Dad's rent since March, four hundred a
  month, on the first. This month I paid nothing. Vote below.
  #family #drama #aita
- **Tags:** aita, reddit stories, family drama, were they wrong, verdict, family argument, shorts
- **Audience:** Not made for kids (the channel's declaration on every upload).
- **Pinned comment:** His name on the paper. My money on the car. Team me or team dad?

## Notes on the case

Invented dilemma, not a lifted post. Both sides are defensible on purpose: the car really is in the father's name,
so he can dispose of it, and the narrator's rent is a separate obligation he walked away from without notice. The
vote starts at 54/46 because a case where one side is obviously right gets no comments - and because the "vs"
shape is the one that produced the highest comment rate in the teardown.

The on-screen label is deliberately a colon label ("POV: YOU PAID FOR IT"), the one Etemes mechanic the `verdict`
skin can carry. The top-centre meme caption cannot be done here: the skin draws labels as small black tags and the
karaoke caption owns the upper third.

## Render

```bash
cd channels/weretheywrong/episodes/2026-12-12-dad-car-keys
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.45
node engines/flat/render.mjs stills --channel channels/weretheywrong/episodes/2026-12-12-dad-car-keys
node engines/flat/render.mjs video  --channel channels/weretheywrong/episodes/2026-12-12-dad-car-keys
```

## What was checked, and what was not

- Stills sheet reviewed twice. The first pass had three tag-on-bubble collisions ("SINCE MARCH", "HIS SIDE",
  "MY ARGUMENT" under the close-up bubble); two beats moved to the room art with the bubble pushed to `sayY: 560`
  and the third lost its tag. Second sheet is clean.
- The MP4 decodes end to end with no error (`ffmpeg -v error -i ... -f null -`), H.264 High + AAC, 30 fps.
- **Not checked:** no audio has been listened to, and nobody has watched it on a phone.
- **Not uploaded, not scheduled.** It exists as a file only.
