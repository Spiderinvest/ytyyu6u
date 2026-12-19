#!/usr/bin/env python3
# After `node voice.mjs make`, this appends the silent final beat (the plain-text card)
# to project2/story.json and extends voice/timing.json + voice/voice.mp3 by 4.8 s of silence.
# No voice reads the card. Run once; then run `node plan-scene.mjs story --force`.
import json, subprocess, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'project3')
s = json.load(open(os.path.join(P, 'story.json')))
t = json.load(open(os.path.join(P, 'voice', 'timing.json')))
assert len(s['beats']) == len(t['lines']) == 64, (len(s['beats']), len(t['lines']))
start = round(t['duration'], 3); extra = 4.8; end = round(start + extra, 3)
s['beats'].append({
 "line": "", "place": "the road home", "scene": "story", "style": "town", "time": "evening",
 "shots": [{"on": 0, "frame": "medium", "who": ["me"], "face": {"me": "neutral"},
            "does": "the plain text card fills the screen while the kid stands still",
            "has": [{"thing": "reveal card"}]}],
 "holds": 1,
})
json.dump(s, open(os.path.join(P, 'story.json'), 'w'), ensure_ascii=False, indent=1)
t['lines'].append({"index": 64, "text": "", "start": start, "end": end, "words": []})
t['duration'] = end
json.dump(t, open(os.path.join(P, 'voice', 'timing.json'), 'w'), ensure_ascii=False, indent=1)
ff = os.path.join(P, 'node_modules', 'ffmpeg-static', 'ffmpeg')
v = os.path.join(P, 'voice')
subprocess.run([ff, '-v', 'error', '-y', '-i', os.path.join(v, 'voice.mp3'), '-af', f'apad=pad_dur={extra}',
                '-t', f'{end:.3f}', '-c:a', 'libmp3lame', '-q:a', '2', os.path.join(v, 'voice_pad.mp3')], check=True)
os.replace(os.path.join(v, 'voice_pad.mp3'), os.path.join(v, 'voice.mp3'))
print('card beat added; total', end)
