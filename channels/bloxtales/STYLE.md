# BloxTales, learned from the "In This World" winners (2 December 2026)

The reference set is the nine links in [../RESEARCH-MUSE-2026-12-02.md](../RESEARCH-MUSE-2026-12-02.md): the accounts
BloxTales sits next to, doing the same thing (one absurd rule, Roblox-looking 3D, deadpan kid narrator) and getting
7-13 million views on a short. This file is what their videos actually look like, item by item, and the concrete change
each one makes to ours. Every claim below is labelled with what it was read from.

**How it was read.** Titles, lengths and view counts from the public watch pages and Shorts tabs. **Public thumbnail
stills** (`i.ytimg.com/vi/<id>/maxresdefault.jpg`) for six linked videos, looked at one by one. One public description
(Gneef's). Nothing was downloaded into the repo and no frame, script or music of theirs was reused in a render: the
no-borrowed-assets rule stands. Reading a still to learn a look is not using it.

## The seven differences, and what each one means

### 1. Title: two to four words and one emoji. Not the rule, not the series name.

| account | examples |
|---|---|
| Gneef (2.3M) | `The Goose 🪿` 7.2M, `The Thoughts 💭` 10M, `The Moon's Face 🌖` 5.2M, `Stop 13 📍` 2.7M, `Line Of Sight 👁️` 8.3M |
| Butterbloxe | `The Fear King 😰` 8.7M, `The Superpower 🦸` 7.9M, `The Grim Reaper ☠️` 4.3M, `Mirror Day 🪞` 2.1M |
| studby (841K) | `The Red String 🧶` 1.2M, `Frozen In Time 🧊` 479K, `Chomp 🦖` 512K |
| Volze | `We Can't Turn Around` 13M, `I'm Fourth From The Bottom` 5.3M, `Our Mountains Stood Up` 3.2M |

The emoji is not decoration: it names the device. `🪿` is the goose, `💭` is the thoughts, `🌖` is the face on the moon,
`🧶` is the red string, `🍀` is the luck you can see. Pick the emoji for the thing the story is *about*, not a mood.

**The channel in the set that titles videos "In This World, …" is the 1.69K-sub one.** That is a correlation across nine
accounts, not a test, but it is the clearest packaging difference in the whole set, and it is the one BloxTales has been
on the wrong side of. See [channel.json](channel.json) `title_rules`.

### 2. Length: 35-57 s, and the escalation is why.

The linked winners: 35 s (studby), 41 s (Gneef, 7.6M), 47 s (Janky), 57 s (Ryo). The one 152 s upload is the 1.69K
channel's. BloxTales' own cuts are 22-27 s. Length is not the reason they win; it is the room a rule needs to escalate
three times and land a twist. **Target 35-45 s**, which is 90-115 words at the channel's 215-240 wpm - never padded to
hit the number.

### 3. The frame: chest-up on one character, the world behind them.

Five of the six stills are the same shot: **one character from the chest up, eyes in the upper third, filling the middle
of the frame, with the place visible behind them** - a city street at night (Butterbloxe), a bedroom (Gneef), a bed with
a wall of gold bars (Ryo), a screaming face in a red room (studby), a boy with a giant weeping creature over his
shoulder (Volze). Not one of them is a wide of an empty room with small people in it, which is what most of our cuts
open on.

The camera is close enough that a face change is the whole picture. That is also why their faces carry: at chest-up, a
deadpan or a scream *is* the shot.

### 4. Captions are burned in, one to three words, white with a black edge, and the key word is red.

What the stills show, verbatim:

| video | caption on the still |
|---|---|
| Gneef, `You Can See Your Luck 🍀` | `his chest` / `FLASHED` (FLASHED in red) |
| studby, `Every Window Is A Portal 🤯` | `it had` / `SEEN HIM` (in red) |
| Butterbloxe, `The Thoughts 💭` | `one of` |
| Volze, `We Can't Turn Around` | `and` (yellow) |

So: lowercase body words, the stressed word in caps and a second colour, black outline, sitting at the chin or chest,
two short lines at most. BloxTales has been rendering `"captions": false` on every episode. The engine already draws
exactly this (`engine.js` `drawCaptions`: `captionWords`, `captionCase`, `captionKeys` in caps, `captionKeyColor`,
`captionActive: false`), so this is a story.json setting, not a code change.

### 5. The description is hashtags, not a recap.

Gneef's entire public description for the 7.6M short is 48 characters:

```
#shorts #roblox #entertainment #viral #relatable
```

No story summary, no "follow for part 2", no link. **The video is the description.** Our episode READMEs write a full
recap into the description; that copy can stay as the README's record of the story, but the description that ships
should be the hashtags and at most one line.

### 6. No title card, no intro, no outro.

Inferred, not measured: every one of these stills is mid-story, and none is a card. Nothing in the set is a 25-second
video with a two-second logo on it. **Unverified** - see the last section; I did not watch them play.

### 7. The premise is the hook and the twist is the promise.

From the titles alone: `You Can See Your Luck`, `Everyone Has a Star That Can Have a Wish`, `We Can't Turn Around`,
`I'm Fourth From The Bottom`. Every one is a rule with a cost built into the wording, and every one is first- or
second-person. That is already BloxTales' pack ([channel.json](channel.json) `structure`), so the writing was never the
gap - the packaging and the frame were.

## What this changes in a story.json

| field | was | is |
|---|---|---|
| `title` | `In This World, Every Ball You Throw Comes Back To You` | 2-4 words + the device emoji: `I'm Fine 🙂` |
| `captions` | `false` | `true` |
| `captionWords` | - | `2` (their chunks are 1-3 words) |
| `captionCase` | - | `"lower"` (body lowercase, keys in caps) |
| `captionPunct` | - | `false` (their captions carry no full stops) |
| `captionActive` | - | `false` (no yellow active word; white body, red key) |
| beat `keys` | present, unused | the word that goes red on that line |
| `seconds` / line count | 10 lines, 25 s | 14-18 lines, 35-45 s |
| first shot of a place | `wide` | `medium` or `face`, chest-up, place behind |
| description | story recap | `#shorts #roblox #entertainment #viral #relatable` + one line |

## What this file does not do

- **No video of theirs was watched.** These are public stills plus public titles, lengths and one description. The
  caption *chunking* (how many words per flash, how fast) is inferred from four stills, not measured from motion; the
  "no intro/outro" claim is an inference and is marked unverified above.
- **No retention data.** Nothing here says a close frame or a red caption retains better. It says the winners share
  these traits; the only control is that they are the winners.
- **Nine accounts are not the niche.** This is the owner's own reference set.
- **No footage, script, music or font of theirs is in this repo, and none may be.** Learning a look is not a licence to
  reuse an asset.
- **It does not re-render anything by itself.** The change lands in the next episode; the pending one is re-rendered
  with captions on to prove the setting works.
