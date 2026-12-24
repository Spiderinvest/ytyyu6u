#!/usr/bin/env python3
"""make_frames_1080.py — build a 1920x1080 copy of the frame list (stills1080/ + frames1080/ symlinks)
so the 1080p upload copy encodes without decoding 4K JPEGs for every frame. Same pictures, same timeline."""
import os, shutil, json
from multiprocessing import Pool
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
FR = os.path.join(HERE, 'frames'); ST = os.path.join(HERE, 'stills'); S1080 = os.path.join(HERE, 'stills1080'); F1080 = os.path.join(HERE, 'frames1080')

def conv(src):
    dst = os.path.join(S1080, src)
    im = Image.open(os.path.join(ST, src)).convert('RGB').resize((1920, 1080), Image.LANCZOS)
    im.save(dst, quality=93, subsampling=0)
    return src

def main():
    os.makedirs(S1080, exist_ok=True)
    # every frame symlink points at ../stills/<name>.jpg (relative or absolute); collect unique targets
    names = sorted(os.listdir(FR))
    targets = {}
    for n in names:
        t = os.readlink(os.path.join(FR, n))
        targets[n] = os.path.basename(t)
    uniq = sorted(set(targets.values()))
    with Pool(3) as p:
        for i, _ in enumerate(p.imap_unordered(conv, uniq)):
            if (i + 1) % 200 == 0: print(f'{i+1}/{len(uniq)}', flush=True)
    if os.path.exists(F1080): shutil.rmtree(F1080)
    os.makedirs(F1080)
    for n, t in targets.items():
        os.symlink(os.path.join(S1080, t), os.path.join(F1080, n))
    print('frames1080:', len(targets), 'frames from', len(uniq), 'stills')

if __name__ == '__main__':
    main()
