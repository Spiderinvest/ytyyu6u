#!/usr/bin/env python3
"""Build the Blitz Arcade 1280x720 thumbnail from a frame of the final MP4. No Bible words."""
import subprocess, os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = Path(__file__).resolve().parents[3]
D = Path(__file__).resolve().parent
FF = R / "engine-packages/ffm/node_modules/ffmpeg-static/ffmpeg"
MP4 = D / "blitzarcade-last-two-coins-short.mp4"
OUT = D / "blitzarcade-last-two-coins-thumbnail.png"
FONT_T = R / "showcase/3d/fonts/Anton-Regular.ttf"
FONT_S = R / "showcase/3d/fonts/Inter.ttf"

tmp = D / "work" / "thumb_bg.png"
tmp.parent.mkdir(exist_ok=True)
subprocess.run([str(FF), "-y", "-loglevel", "error", "-ss", "30.6", "-i", str(MP4), "-frames:v", "1", str(tmp)], check=True)
bg = Image.open(tmp).convert("RGB")
top = 460
bg = bg.crop((0, top, 1080, top + 608)).resize((1280, 720), Image.LANCZOS)

ov = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
d = ImageDraw.Draw(ov)
for x in range(1280):
    a = int(228 * max(0.0, 1 - x / 860) ** 1.3)
    d.line([(x, 0), (x, 720)], fill=(8, 6, 16, a))
for y in range(720):
    a = int(150 * max(0.0, (y - 400) / 320))
    d.line([(0, y), (1280, y)], fill=(8, 6, 16, a))
img = Image.alpha_composite(bg.convert("RGBA"), ov)
d = ImageDraw.Draw(img)

GOLD = (255, 210, 63)
PINK = (255, 90, 208)
f_top = ImageFont.truetype(str(FONT_S), 40)
d.text((56, 52), "BLITZ ARCADE", font=f_top, fill=(255, 255, 255, 255))
d.text((56, 104), "A REAL GAME, REAL WIN", font=ImageFont.truetype(str(FONT_S), 28), fill=(*GOLD, 255))

f_title = ImageFont.truetype(str(FONT_T), 154)
def sh(d, xy, text, font, fill):
    d.text((xy[0] + 5, xy[1] + 7), text, font=font, fill=(0, 0, 0, 210))
    d.text(xy, text, font=font, fill=fill)
sh(d, (52, 176), "MY LAST", f_title, (255, 255, 255, 255))
sh(d, (52, 320), "TWO", f_title, (255, 255, 255, 255))
sh(d, (52, 464), "COINS", f_title, (*GOLD, 255))

f_tag = ImageFont.truetype(str(FONT_S), 32)
tag = "SCRAP KING  ·  PLAY FREE AT ARCADE VAULT"
tw = d.textlength(tag, font=f_tag)
d.rounded_rectangle([52, 646, 52 + tw + 46, 700], radius=14, fill=(8, 6, 16, 232), outline=(*PINK, 255), width=3)
d.text((52 + 23, 654), tag, font=f_tag, fill=(*GOLD, 255))

img.convert("RGB").save(OUT, optimize=True)
print("thumbnail ok", OUT)
