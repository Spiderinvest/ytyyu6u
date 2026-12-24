#!/usr/bin/env python3
"""check_shots.py VIDEO — for every shot, take the frame at the middle of its hold from the encoded file
and compare it with the source still (should match); print mismatches. Proves no shot is missing or late."""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageChops, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
FF = os.path.abspath('../../../../engines/flat/node_modules/ffmpeg-static/ffmpeg')
video = sys.argv[1]
t = json.load(open('timeline.json')); S = t['shots']
bad = []; diffs = []
tmp = tempfile.mkdtemp()
for i, s in enumerate(S):
    tm = (s['t0'] + s['t1']) / 2 if i < len(S) - 1 else s['t0'] + 1.0
    p = os.path.join(tmp, 'f.jpg')
    subprocess.run([FF, '-v', 'error', '-y', '-ss', f'{tm:.3f}', '-i', video, '-frames:v', '1', '-vf', 'scale=640:360:flags=lanczos', '-q:v', '2', p], check=True)
    a = Image.open(p).convert('RGB')
    b = Image.open(os.path.join('stills1080', s['still'] + '.jpg')).convert('RGB').resize((640, 360), Image.LANCZOS)
    d = sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3
    diffs.append(d)
    if d > 7.0: bad.append((i, s['still'], round(tm, 2), round(d, 2)))
print(f'shots checked: {len(S)}; mean diff {sum(diffs)/len(diffs):.2f}; max diff {max(diffs):.2f}')
for b in bad: print('MISMATCH', b)
print('result:', 'OK' if not bad else f'{len(bad)} mismatches')
