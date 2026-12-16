#!/usr/bin/env python3
"""1280x720 thumbnail from a rendered frame. No Bible words or names."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'frames', 'thumb-src.png')
OUT = os.path.join(ROOT, 'ahapop-writing-on-the-wall-thumbnail.png')
FONTS = '/workspace/chats/1ff437d6e7d95057e0dcae11/showcase/3d/fonts'
ANTON = os.path.join(FONTS, 'Anton-Regular.ttf'); INTER = os.path.join(FONTS, 'Inter.ttf')
im = Image.open(SRC).convert('RGB')
# crop the middle band below the in-video caption (portrait 1080x1920) to a 16:9 window
band = im.crop((0, 500, 1080, 1108))
img = band.resize((1280, 720), Image.LANCZOS)
# left dark panel for text
ov = Image.new('RGBA', (1280, 720), (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
for x in range(0, 800):
    a = int(215 * (1 - (x / 800) ** 1.4)); dr.line([(x, 0), (x, 720)], fill=(6, 7, 12, a))
dr.rectangle([0, 720 - 84, 1280, 720], fill=(6, 7, 12, 200))
img = Image.alpha_composite(img.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(img)
anton = lambda s: ImageFont.truetype(ANTON, s)
inter = lambda s: ImageFont.truetype(INTER, s)
def title(text, y, size, fill, stroke=11):
    d.text((44, y), text, font=anton(size), fill=fill, stroke_width=stroke, stroke_fill=(8, 9, 14)); return y + size + 2
y = 44
y = title('WHY DO WE SAY', y, 72, (255, 255, 255))
y = title('THE WRITING', y, 104, (255, 214, 92), 13)
y = title('ON THE WALL?', y - 6, 104, (255, 214, 92), 13)
d.text((46, y + 8), 'FOUR WORDS. ONE NIGHT.', font=inter(34), fill=(243, 239, 230), stroke_width=5, stroke_fill=(8, 9, 14))
d.text((46, 720 - 58), 'AHA POP', font=anton(34), fill=(255, 214, 92), stroke_width=5, stroke_fill=(8, 9, 14))
img.save(OUT); print('wrote', OUT, img.size)
