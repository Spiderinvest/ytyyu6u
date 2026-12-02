# Sticklabs — Why Does Time Speed Up as You Get Older? (11 December 2026)

Rendered on the 3D stick studio (`stick3d`).

- **File:** `shorts/sticklabs-time-speeds-up.mp4` — 28.5 s, 720x1280, 30 fps, H.264 + AAC.
- **Voice:** `en-US-AriaNeural`, speed 1.55 (the channel's voice).
- **Title:** Why Does Time Speed Up as You Get Older?
- **Run:** `QUESTION 04`. The file in `shorts/` was rendered on 1 December, before the run existed, so it does not
  show the number yet; the story does, and the next render of it will.
- **Description:** In 1897 Paul Janet suggested a year feels long in proportion to how much of your life it
  is: at five it is 20 percent, at fifty it is 2 percent. The rest is memory. A routine year files fewer new
  memories, so there is less of it to look back on. Nothing speeds up. #psychology #brain #time
- **Pinned comment:** Which year still feels long to you? Mine is the one I moved house in.

## The claim

Janet's proportional theory is a hypothesis, not a settled result, and the video says so ("offered a
theory"). The percentages are arithmetic on that theory: 1/5 and 1/50. The memory-encoding half is the
standard account of why routine weeks blur together; it is framed as an explanation, not as a measurement.

## Render

```bash
cd channels/sticklabs/episodes/2026-12-11-time-speeds-up
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.55
node ../../../../engines/flat/render.mjs stills --channel channels/sticklabs/episodes/2026-12-11-time-speeds-up --res 720
node ../../../../engines/flat/render.mjs video  --channel channels/sticklabs/episodes/2026-12-11-time-speeds-up --res 720
```

The first pass of this cut had a five-line title over the figure's head, two bar charts that buried their own
numbers, and a crowded `crowd` frame that broke the pack's one-figure-per-idea rule. The script was re-cut to
short on-screen type (`20% AT FIVE`, `LESS MEMORY`) on the same voice track.

## Not checked

No audio has been listened to, and the cut has not been watched on a phone.
