#!/usr/bin/env python3
# Adds the silent 4.2 s end-card beat to project10/voice: appends the card line to timing.json,
# pads mouth.json with closed-mouth frames and appends 4.8 s of silence to voice.mp3.
# Run AFTER `voice.mjs make` on the spoken lines only (story.json without the card beat).
import json, os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJ = os.path.join(ROOT, 'project10')
voice = os.path.join(PROJ, 'voice')
ff = os.path.join(PROJ, 'node_modules', 'ffmpeg-static', 'ffmpeg')

t = json.load(open(os.path.join(voice, 'timing.json'), encoding='utf-8'))
last_end = t['lines'][-1]['end']
start = round(last_end + 0.6, 3)
end = round(start + 4.2, 3)
if t['lines'][-1].get('text', 'x') != '':
    t['lines'].append({'index': len(t['lines']), 'text': '', 'start': start, 'end': end, 'words': []})
t['duration'] = end
json.dump(t, open(os.path.join(voice, 'timing.json'), 'w', encoding='utf-8'), indent=1)
print('timing: spoken lines', len(t['lines']) - 1, 'card', start, '->', end)

mp = os.path.join(voice, 'mouth.json')
m = json.load(open(mp, encoding='utf-8'))
fps = m.get('fps', 30)
need = int(round(end * fps))
if len(m['frames']) < need:
    m['frames'] += [[0, 0, 0]] * (need - len(m['frames']))
json.dump(m, open(mp, 'w', encoding='utf-8'))
print('mouth: frames', len(m['frames']), 'fps', fps)

src = os.path.join(voice, 'voice.mp3')
tmp = os.path.join(voice, 'voice_pad.mp3')
pad = end - start  # the trailing 0.6 s pause already sits at the end of voice.mp3
subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', f'apad=pad_dur={pad:.3f}',
                '-c:a', 'libmp3lame', '-q:a', '2', tmp], check=True)
os.replace(tmp, src)
print('voice.mp3 padded by', round(pad, 3), 's')
