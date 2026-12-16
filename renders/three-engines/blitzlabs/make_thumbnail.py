"""Builds the Blitz Labs 1280x720 thumbnail from a frame of the final MP4 plus the flask-bolt logo."""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = Path(__file__).resolve().parents[3]
D = Path(__file__).resolve().parent
FF = R / "engine-packages/ffm/node_modules/ffmpeg-static/ffmpeg"
MP4 = D / "blitzlabs-pick-one-short.mp4"
W, H = 1280, 720
FONT_T = R / "showcase/3d/fonts/Anton-Regular.ttf"
FONT_S = R / "showcase/3d/fonts/Inter.ttf"

# 1. background: final frame at t=21s (platformer level), cropped to 16:9
tmp = D / "work" / "thumb_bg.png"
tmp.parent.mkdir(exist_ok=True)
subprocess.run([str(FF), "-y", "-loglevel", "error", "-ss", "21.0", "-i", str(MP4), "-frames:v", "1", str(tmp)], check=True)
bg = Image.open(tmp).convert("RGB")
# crop a 1080x608 window around the middle (slightly higher to keep platforms + bot)
top = 560
bg = bg.crop((0, top, 1080, top + 608)).resize((W, H), Image.LANCZOS)

# 2. dark mint-tinted gradient at left and bottom for text
ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(ov)
for x in range(W):
    a = int(225 * max(0.0, 1 - x / 820) ** 1.3)
    d.line([(x, 0), (x, H)], fill=(6, 16, 13, a))
for y in range(H):
    a = int(150 * max(0.0, (y - 380) / 340))
    d.line([(0, y), (W, y)], fill=(6, 16, 13, a))
ov = ov.filter(ImageFilter.GaussianBlur(0))
img = Image.alpha_composite(bg.convert("RGBA"), ov)

MINT = (61, 240, 192)
LIME = (183, 255, 58)

def draw_badge(img, x, y, size):
    b = Image.open(D / "work" / "badge.png").convert("RGBA").resize((size, size), Image.LANCZOS)
    img.alpha_composite(b, (x, y))

# badge + label
badge = Image.open(D / "work" / "badge.png").convert("RGBA").resize((104, 104), Image.LANCZOS)
img.alpha_composite(badge, (56, 48))
d = ImageDraw.Draw(img)
f_lab = ImageFont.truetype(str(FONT_T), 44)
d.text((178, 70), "BLITZ LABS", font=f_lab, fill=(243, 254, 250, 255))

# title
f_title = ImageFont.truetype(str(FONT_T), 148)
def shadow_text(d, xy, text, font, fill, sh=(4, 6), shc=(0, 0, 0, 200)):
    d.text((xy[0] + sh[0], xy[1] + sh[1]), text, font=font, fill=shc)
    d.text(xy, text, font=font, fill=fill)
shadow_text(d, (54, 196), "CAN YOU", f_title, (255, 255, 255, 255))
shadow_text(d, (54, 338), "PICK JUST", f_title, (255, 255, 255, 255))
shadow_text(d, (54, 480), "ONE?", f_title, (*LIME, 255))

# tag pill
f_tag = ImageFont.truetype(str(FONT_S), 34)
tag = "ONE FREE TOOL  ·  5 MINUTES"
tw = d.textlength(tag, font=f_tag)
d.rounded_rectangle([54, 640, 54 + tw + 46, 696], radius=14, fill=(6, 16, 13, 225), outline=(*MINT, 255), width=3)
d.text((54 + 23, 650), tag, font=f_tag, fill=(*MINT, 255))

img.convert("RGB").save(D / "blitzlabs-pick-one-thumbnail.png", optimize=True)
print("thumbnail ok", D / "blitzlabs-pick-one-thumbnail.png")
