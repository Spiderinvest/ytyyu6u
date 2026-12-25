#!/usr/bin/env python3
"""make_contact.py — contact sheet (4x3) from the final 4K master, with time and shot labels."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
FF = os.path.join(ROOT, 'engines/flat/node_modules/ffmpeg-static/ffmpeg')
OUT = os.path.join(os.path.dirname(HERE), 'contact-sheet.jpg')
MASTER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'build/master-4k.mp4')
T = [(1.6, '0:00 the question'), (43.4, '0:39 the idea'), (57.2, 'coins and streak'), (207.5, '2:59 art: real page image'),
     (128.5, 'v3 to v23 in one day'), (190.2, 'real 3D parts, real UI'), (250.4, '3 acts of 8 days'), (316.6, '5 plays'),
     (346.8, 'ads: paused'), (367.0, '6:00 TikTok: no chapter yet'), (412.0, '6:47 made so far: $0.00'), (542.0, '7:40 the verdict')]
tmp = os.path.join(HERE, 'build/contact'); os.makedirs(tmp, exist_ok=True)
tw, th = 640, 360
sheet = Image.new('RGB', (tw * 4, th * 3), (10, 18, 32)); d = ImageDraw.Draw(sheet)
f = ImageFont.truetype(os.path.join(ROOT, 'engines/flat/fonts/Oswald.ttf'), 22)
for i, (t, label) in enumerate(T):
    p = os.path.join(tmp, f'c{i:02d}.jpg')
    subprocess.run([FF, '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', MASTER, '-frames:v', '1', '-vf', f'scale={tw}:{th}:flags=lanczos', '-q:v', '2', p], check=True)
    im = Image.open(p).convert('RGB'); x, y = (i % 4) * tw, (i // 4) * th
    sheet.paste(im, (x, y))
    mm, ss = int(t // 60), int(t % 60)
    d.rectangle([x, y, x + tw, y + 30], fill=(8, 16, 30)); d.text((x + 8, y + 2), f'{mm}:{ss:02d}  {label}', font=f, fill=(255, 214, 90))
sheet.save(OUT, quality=88)
print('wrote', OUT, os.path.getsize(OUT))
