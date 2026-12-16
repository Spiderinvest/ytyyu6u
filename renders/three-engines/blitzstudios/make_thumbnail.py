#!/usr/bin/env python3
"""Build the Blitzstudios 1280x720 thumbnail from a rendered still. No Bible words or names."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'frames', 'thumb-src.png')
OUT = os.path.join(ROOT, 'blitzstudios-floor-500-thumbnail.png')
ENG = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/three-engines/mindbattles/engine'
FONTS = os.path.join(ENG, 'vendor', 'fonts')
img = Image.open(SRC).convert('RGB'); W, H = img.size
ch = int(W * 9 / 16); top = 660
crop = img.crop((0, top, W, top + ch)).resize((1280, 720), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
grad = Image.new('L', (1, 720), 0)
for y in range(720):
    if y < 210: a = int(225 * (1 - y / 210) ** 1.3)
    elif y > 430: a = int(232 * ((y - 430) / 290) ** 1.05)
    else: a = 0
    grad.putpixel((0, y), a)
grad = grad.resize((1280, 720)); shade = Image.new('RGB', (1280, 720), (6, 5, 12))
crop = Image.composite(shade, crop, grad); d = ImageDraw.Draw(crop)
anton = lambda s: ImageFont.truetype(os.path.join(FONTS, 'Anton-Regular.ttf'), s)
inter = lambda s: ImageFont.truetype(os.path.join(FONTS, 'Inter.ttf'), s)
mont = lambda s: ImageFont.truetype(os.path.join(FONTS, 'Montserrat-Bold.ttf'), s)
def tw(txt, font): b = d.textbbox((0, 0), txt, font=font); return b[2] - b[0]
def center(txt, y, font, fill, stroke=0, stroke_fill=(6, 5, 12)):
    w = tw(txt, font); x = (1280 - w) // 2
    d.text((x + 4, y + 5), txt, font=font, fill=(0, 0, 0), stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text((x, y), txt, font=font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill); return w
fb = mont(24); brand = 'BLITZSTUDIOS  ·  EPISODE 03'
bw = tw(brand, fb)
d.rounded_rectangle(((1280 - bw) // 2 - 22, 22, (1280 + bw) // 2 + 22, 66), radius=8, fill=(10, 8, 18), outline=(241, 184, 74), width=2)
d.text(((1280 - bw) // 2, 31), brand, font=fb, fill=(241, 184, 74))
fbig = anton(172)
parts = [('1', (101, 215, 255)), (' vs ', (255, 255, 255)), ('500', (255, 86, 72))]
total = sum(tw(p, fbig) for p, _ in parts); x = (1280 - total) // 2
for p, c in parts:
    d.text((x + 5, 87), p, font=fbig, fill=(0, 0, 0)); d.text((x, 82), p, font=fbig, fill=c, stroke_width=4, stroke_fill=(6, 5, 12)); x += tw(p, fbig)
center("CAN YOU BEAT FLOOR 500?", 318, mont(48), (255, 247, 230), 6)
center("YOU CAN'T.", 384, mont(48), (255, 86, 72), 6)
center('FLOOR CLIMB  ·  12 BOSSES  ·  ONE WAY UP', 660, mont(22), (200, 212, 232))
crop.save(OUT); print('wrote', OUT, crop.size)
