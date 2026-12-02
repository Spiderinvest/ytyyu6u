# Were They Wrong? — My Landlord Walked In Mid-Exam. So I Changed the Locks. (11 December 2026)

Rendered on the 2D verdict set (`verdict`).

- **File:** `shorts/weretheywrong-landlord-lock.mp4` — 28.0 s, 1080x1920, 30 fps, H.264 + AAC.
- **Voice:** `en-US-JennyNeural`, speed 1.45 (the channel's voice).
- **Title:** My Landlord Walked In Mid-Exam. So I Changed the Locks. (55 characters, under the 60 that a phone
  shows before it truncates; the first draft was 61.)
- **Run:** `VERDICT 04`. The file in `shorts/` was rendered on 1 December, before the run existed, so it does not
  show the number yet; the story does, and the next render of it will.
- **Description:** He emailed two days before to say he was coming and I said no. Then he let himself in
  while I was sitting a timed exam, took photos of the boiler and left. I changed the locks that evening.
  He says the lease gives him a key. Vote below. #landlord #drama #aita
- **Pinned comment:** A right to inspect is not a right to interrupt. Team me or team him?

## Notes on the case

This is an invented dilemma, not a lifted Reddit post, and both sides are kept defensible: the lease in the
story does give him a key and an inspection right, and the narrator did refuse a lawful notice period. The
vote starts at 61/39 because a case where one side is obviously right gets no comments.

## Render

```bash
cd channels/weretheywrong/episodes/2026-12-11-landlord-lock
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.45
node ../../../../engines/flat/render.mjs stills --channel channels/weretheywrong/episodes/2026-12-11-landlord-lock
node ../../../../engines/flat/render.mjs video  --channel channels/weretheywrong/episodes/2026-12-11-landlord-lock
```

The `object` exhibit art only draws a cake, a console, a plate or a plain box, so this cut uses room,
split and close-up shots instead of an evidence photo.

## Not checked

No audio has been listened to, and the cut has not been watched on a phone.
