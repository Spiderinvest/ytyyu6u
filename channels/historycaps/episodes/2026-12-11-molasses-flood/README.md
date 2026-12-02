# HistoryCaps — A Wave of Molasses Broke Boston (11 December 2026)

The 1919 Boston molasses flood, rendered on the 3D paper diorama (`diorama3d`).

- **File:** `shorts/historycaps-molasses-flood.mp4` — 37.8 s, 720x1280, 30 fps, H.264 + AAC.
- **Voice:** `en-US-ChristopherNeural`, speed 1.35 (the channel's voice).
- **Title:** A Wave of Molasses Broke Boston
- **Run:** `DAY 04` (the third HistoryCaps cut to go out, so the fourth number in the run). The file in `shorts/`
  was rendered on 1 December, before the run existed, so it does not show the number yet; the story does, and the
  next render of it will.
- **Description:** On 15 January 1919 a 50-foot tank in Boston's North End split open and sent 2.3 million
  gallons of molasses through the streets at about 35 mph. It took an elevated train off its tracks and
  killed 21 people. The company blamed a bomb; in 1925 a court blamed the tank, and the payout was $628,000.
  #history #boston #molasses
- **Pinned comment:** Twenty one people, for a tank that leaked from its first day. Dumbest disaster in history?

## Where the numbers come from

- 2.3 million US gallons, 50-foot tank, burst at about 12:30 on 15 January 1919, wave at about 35 mph —
  City of Boston, "100 years ago today: Molasses crashes through Boston's North End" (boston.gov).
- Tank 50 ft high and 90 ft across, 21 killed, about 150 injured — Britannica, "Great Molasses Flood".
- Wave height: sources disagree (15 ft to 40 ft). The video uses 15 ft, the Boston Public Library's figure.
- 1925 ruling against United States Industrial Alcohol and the $628,000 paid to victims and families —
  HISTORY, "Great Molasses Flood of 1919".
- The leak and the humming were reported from the tank's first filling; the company's own defence was that a
  bomb had been planted, which the 1925 hearing rejected.

## Render

```bash
cd channels/historycaps/episodes/2026-12-11-molasses-flood
node ../../../../engines/flat/voice.mjs make --provider free --speed 1.35
node ../../../../engines/flat/render.mjs stills --channel channels/historycaps/episodes/2026-12-11-molasses-flood --res 720
node ../../../../engines/flat/render.mjs video  --channel channels/historycaps/episodes/2026-12-11-molasses-flood --res 720
```

`figure` and `stampText` were removed from this cut: at `--res 720` the diorama's overlay draws those at
1080-wide coordinates, so they were clipped by the right edge and by the frame. The headline, kicker, body and
the rubber-stamp prop carry the same beats without them.

## Not checked

No audio has been listened to, and the cut has not been watched on a phone. Stills were checked before the render.
