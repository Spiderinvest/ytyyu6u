#!/usr/bin/env python3
"""Build the 1280x720 thumbnail from a rendered still. No Bible words or names."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'stills', 'still-2.png')
OUT = os.path.join(ROOT, 'mindbattles-ep01-thumbnail.png')
FONTS = os.path.join(ROOT, 'engine', 'vendor', 'fonts')

img = Image.open(SRC).convert('RGB')
W, H = img.size
# crop a 16:9 window around the fighters and the crowd
ch = int(W * 9 / 16)
top = 760
crop = img.crop((0, top, W, top + ch)).resize((1280, 720), Image.LANCZOS)
crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))

# darken top and bottom for text
grad = Image.new('L', (1, 720), 0)
for y in range(720):
    if y < 190:
        a = int(200 * (1 - y / 190) ** 1.4)
    elif y > 470:
        a = int(225 * ((y - 470) / 250) ** 1.1)
    else:
        a = 0
    grad.putpixel((0, y), a)
grad = grad.resize((1280, 720))
shade = Image.new('RGB', (1280, 720), (4, 7, 13))
crop = Image.composite(shade, crop, grad)

d = ImageDraw.Draw(crop)
anton = lambda s: ImageFont.truetype(os.path.join(FONTS, 'Anton-Regular.ttf'), s)
inter = lambda s, w='Bold': ImageFont.truetype(os.path.join(FONTS, 'Inter.ttf'), s)
mont = lambda s: ImageFont.truetype(os.path.join(FONTS, 'Montserrat-Bold.ttf'), s)

def text_w(txt, font):
    b = d.textbbox((0, 0), txt, font=font)
    return b[2] - b[0]

def center(txt, y, font, fill, stroke=0, stroke_fill=(4, 7, 13), shadow=True):
    w = text_w(txt, font)
    x = (1280 - w) // 2
    if shadow:
        d.text((x + 4, y + 5), txt, font=font, fill=(0, 0, 0), stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text((x, y), txt, font=font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
    return w

# top brand
f_brand = mont(24)
brand = 'MIND BATTLES  ·  EPISODE 01'
bw = text_w(brand, f_brand)
d.rounded_rectangle(((1280 - bw) // 2 - 22, 22, (1280 + bw) // 2 + 22, 66), radius=8, fill=(7, 11, 20), outline=(241, 184, 74), width=2)
d.text(((1280 - bw) // 2, 31), brand, font=f_brand, fill=(241, 184, 74))

# main versus line: 1 vs 450
f_big = anton(190)
parts = [('1', (101, 215, 255)), (' vs ', (255, 255, 255)), ('450', (255, 86, 72))]
total = sum(text_w(p, f_big) for p, _ in parts)
x = (1280 - total) // 2
y = 80
for p, col in parts:
    d.text((x + 6, y + 7), p, font=f_big, fill=(0, 0, 0), stroke_width=8, stroke_fill=(0, 0, 0))
    d.text((x, y), p, font=f_big, fill=col, stroke_width=8, stroke_fill=(4, 7, 13))
    x += text_w(p, f_big)

# bottom hook
f_mid = anton(74)
center('HE SOAKED HIS OWN STAGE', 512, f_mid, (255, 255, 255), stroke=6)
f_gold = anton(104)
center('AND WON.', 588, f_gold, (241, 184, 74), stroke=7)

crop.save(OUT, 'PNG', optimize=True)
print(OUT, crop.size)
