#!/usr/bin/env python3
"""patch_still.py KEY — after one still changes: rebuild the 4K blends on both sides of its shot,
its 1080p still and those 1080p blends. Frame symlinks keep their names, so nothing else changes."""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
key = sys.argv[1]
t = json.load(open('timeline.json')); S = t['shots']; TR = 10
idx = [i for i, s in enumerate(S) if s['still'] == key]
assert len(idx) == 1, idx
i = idx[0]
def blends(srcdir, q):
    def load(k): return Image.open(os.path.join(srcdir, k + '.jpg')).convert('RGB')
    cur = load(S[i]['still'])
    for ci in (i - 1, i):
        if ci < 0 or ci >= len(S) - 1: continue
        a, b = (cur, load(S[ci + 1]['still'])) if ci == i else (load(S[ci]['still']), cur)
        for j in range(TR):
            Image.blend(a, b, (j + 1) / (TR + 1)).save(os.path.join(srcdir, f'_b{ci:03d}_{j:02d}.jpg'), quality=q, subsampling=0)
        print('blends', srcdir, ci)
blends('stills', 93)
Image.open('stills/' + key + '.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save('stills1080/' + key + '.jpg', quality=93, subsampling=0)
blends('stills1080', 92)
print('patched', key)
