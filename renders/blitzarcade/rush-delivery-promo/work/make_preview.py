#!/usr/bin/env python3
"""Extract frames from the final mp4 into work/preview/ and build work/preview-grid.png (12 shots)."""
import os, subprocess, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HERE)
R = os.path.abspath(os.path.join(D, '..', '..', '..'))
FF = os.path.join(R, 'showcase', '3d', 'node_modules', 'ffmpeg-static', 'ffmpeg')
MP4 = os.path.join(D, 'rush-delivery-promo-short.mp4')
OUT = os.path.join(HERE, 'preview'); os.makedirs(OUT, exist_ok=True)
times = [0.10, 1.00, 2.45, 3.20, 4.90, 6.30, 7.20, 8.25, 11.80, 12.70, 14.60, 16.40, 18.10, 21.80, 23.60, 25.60]
paths = []
for i, t in enumerate(times):
    p = os.path.join(OUT, f'p_{i:02d}_{t:05.2f}.jpg')
    subprocess.run([FF, '-y', '-hide_banner', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', MP4, '-frames:v', '1', '-q:v', '2', p], check=True)
    paths.append((t, p))
w, h = 270, 480; cols = 8; rows = (len(paths) + cols - 1) // cols
grid = Image.new('RGB', (w * cols, h * rows), (16, 16, 20)); d = ImageDraw.Draw(grid)
for i, (t, p) in enumerate(paths):
    x, y = (i % cols) * w, (i // cols) * h
    grid.paste(Image.open(p).resize((w, h)), (x, y))
    d.rectangle([x, y, x + 62, y + 20], fill=(0, 0, 0)); d.text((x + 4, y + 4), f'{t:.2f}s', fill=(255, 230, 80))
grid.save(os.path.join(HERE, 'preview-grid.png'))
print(os.path.join(HERE, 'preview-grid.png'), len(paths))
