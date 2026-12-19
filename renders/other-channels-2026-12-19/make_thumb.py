#!/usr/bin/env python3
"""1280x720 thumbnail from a final MP4 + dark left panel + title lines + tag + channel label."""
import sys, subprocess, tempfile, os
from PIL import Image, ImageDraw, ImageFont
R = "/workspace/chats/1ff437d6e7d95057e0dcae11"
FF = R + "/renders/bloxtales/project2/node_modules/ffmpeg-static/ffmpeg"
FONTS = R + "/showcase/3d/fonts"
mp4, out, tsec, heading, lines_s, tag, label, accent = sys.argv[1:9]
acc = tuple(int(accent[i:i+2], 16) for i in (0, 2, 4))
tmp = tempfile.mktemp(suffix=".png")
subprocess.run([FF, "-y", "-loglevel", "error", "-ss", tsec, "-i", mp4, "-frames:v", "1", "-update", "1", tmp], check=True)
im = Image.open(tmp).convert("RGB")
band = im.crop((0, 500, 1080, 1108))
img = band.resize((1280, 720), Image.LANCZOS).convert("RGBA")
ov = Image.new("RGBA", (1280, 720), (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
for x in range(0, 860):
    a = int(225 * (1 - (x / 860) ** 1.35)); dr.line([(x, 0), (x, 720)], fill=(6, 7, 12, a))
dr.rectangle([0, 720 - 78, 1280, 720], fill=(6, 7, 12, 205))
img = Image.alpha_composite(img, ov); d = ImageDraw.Draw(img)
anton = lambda s: ImageFont.truetype(os.path.join(FONTS, "Anton-Regular.ttf"), s)
inter = lambda s: ImageFont.truetype(os.path.join(FONTS, "Inter.ttf"), s)
def title(text, y, size, fill, stroke=11):
    d.text((44, y), text, font=anton(size), fill=fill, stroke_width=stroke, stroke_fill=(8, 9, 14)); return y + size + 14
y = 44
y = title(heading, y, 62, (255, 255, 255))
ll = lines_s.split("|")
for i, ln in enumerate(ll):
    y = title(ln, y - (4 if i else 0), 92 if len(ll) == 1 else (76 if len(ll) == 2 else 64), acc, 13)
d.text((46, y + 16), tag, font=inter(30), fill=(243, 239, 230), stroke_width=5, stroke_fill=(8, 9, 14))
d.text((46, 720 - 56), label, font=anton(32), fill=acc, stroke_width=5, stroke_fill=(8, 9, 14))
img.convert("RGB").save(out); print("wrote", out, img.size)
os.remove(tmp)
