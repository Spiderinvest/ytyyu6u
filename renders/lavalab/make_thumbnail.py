#!/usr/bin/env python3
"""Lava Lab thumbnail: 1280x720 PNG from a rendered frame, bold title, no religious words."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
SRC = ROOT + '/renders/lavalab/project/out/lavalab/stills/01000.png'
OUT = ROOT + '/renders/lavalab/lavalab-lava-vs-everything-thumbnail.png'
FONT = ROOT + '/showcase/3d/fonts/Anton-Regular.ttf'
FONT2 = ROOT + '/showcase/3d/fonts/Montserrat-Bold.ttf'

W, H = 1280, 720
im = Image.open(SRC).convert('RGB')
# vertical frame 1080x1920 -> crop 1080x608 from the lower-middle (statue + lava + sparks)
im = im.crop((0, 560, 1080, 1168)).resize((W, H), Image.LANCZOS)

# darken top and bottom for text legibility
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(ov)
for y in range(0, 150):
    a = int(150 * (1 - y / 150) ** 1.5)
    d.line([(0, y), (W, y)], fill=(0, 0, 0, a))
for y in range(H - 250, H):
    a = int(215 * ((y - (H - 250)) / 250) ** 1.2)
    d.line([(0, y), (W, y)], fill=(0, 0, 0, a))
im = Image.alpha_composite(im.convert('RGBA'), ov)

d = ImageDraw.Draw(im)
# top tag
tag_font = ImageFont.truetype(FONT2, 34)
tag = '4 DROPS. NO MERCY.'
tw = d.textlength(tag, font=tag_font)
d.rounded_rectangle([40, 34, 40 + tw + 44, 92], radius=10, fill=(10, 6, 5, 210), outline=(238, 176, 74, 255), width=3)
d.text((62, 44), tag, font=tag_font, fill=(255, 220, 150, 255))

# big title
title_font = ImageFont.truetype(FONT, 146)
sub_font = ImageFont.truetype(FONT, 100)
def draw_big(text, x, y, font, fill, stroke=10):
    d.text((x, y), text, font=font, fill=fill, stroke_width=stroke, stroke_fill=(12, 7, 6))
# line 1: LAVA vs
w1 = d.textlength('LAVA ', font=title_font) + d.textlength('vs', font=sub_font)
x0 = (W - w1) / 2
y1 = H - 330
draw_big('LAVA', x0, y1, title_font, (255, 245, 235))
xx = x0 + d.textlength('LAVA ', font=title_font)
draw_big('vs', xx, y1 + 52, sub_font, (255, 205, 70))
# line 2: EVERYTHING
t2 = 'EVERYTHING'
w2 = d.textlength(t2, font=title_font)
y2 = H - 196
draw_big(t2, (W - w2) / 2, y2, title_font, (255, 186, 60))
# warm underline accent
d.rectangle([(W - 360) / 2, H - 34, (W + 360) / 2, H - 24], fill=(232, 69, 44, 255))

im.convert('RGB').save(OUT, 'PNG')
print('wrote', OUT, im.size)
