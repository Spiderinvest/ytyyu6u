#!/usr/bin/env python3
"""check_trans.py VIDEO — around sample cuts, prove the 10 blend frames are there and unique."""
import json, os, subprocess, sys, tempfile, shutil
from PIL import Image, ImageChops, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
FF = os.path.abspath('../../../../engines/flat/node_modules/ffmpeg-static/ffmpeg')
video = sys.argv[1]
t = json.load(open('timeline.json')); S = t['shots']
cuts = [10, 45, 91, 130, 131, 170]
tmp = tempfile.mkdtemp()
for ci in cuts:
    F = int(round(S[ci]['t1'] * 30))
    d = os.path.join(tmp, f'c{ci}'); os.makedirs(d, exist_ok=True)
    subprocess.run([FF, '-v', 'error', '-y', '-ss', f'{(F - 8) / 30:.4f}', '-i', video, '-frames:v', '17', '-vf', 'scale=320:180', '-q:v', '2', os.path.join(d, 'f%02d.jpg')], check=True)
    fs = sorted(os.listdir(d)); ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in fs]
    diffs = [round(sum(ImageStat.Stat(ImageChops.difference(ims[k], ims[k - 1])).mean) / 3, 2) for k in range(1, len(ims))]
    # frames index 0 = F-8 ... 16 = F+8; cut centre is index 8; blends are 3..12 (F-5..F+4)
    print(f'cut at shot {ci} frame {F}: diffs {diffs}')
shutil.rmtree(tmp)
