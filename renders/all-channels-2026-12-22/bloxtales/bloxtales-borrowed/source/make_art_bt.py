"""Builds the BloxTales Borrowed thumbnail (1280x720) and cover (1080x1920) from master frames."""
import math, os, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = Path("/workspace/chats/1ff437d6e7d95057e0dcae11")
FF = R / "renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg"
OUT = R / "renders/all-channels-2026-12-22/bloxtales/bloxtales-borrowed"
MASTER = OUT / "bloxtales-borrowed-short.mp4"
FONTS = R / "renders/whatiflab/project/public/fonts"
FRAMES = R / "renders/bloxtales-v42/project/out/chunks/art"
FRAMES.mkdir(parents=True, exist_ok=True)
ALFA = FONTS / "AlfaSlabOne-Regular.ttf"; XB = FONTS / "BarlowCondensed-ExtraBold.ttf"; SB = FONTS / "BarlowCondensed-SemiBold.ttf"
CREAM = (255, 244, 220); YELLOW = (255, 210, 31); ORANGE = (255, 122, 26); NAVY = (22, 16, 36); LINE = (10, 7, 18)
SHADOW = (0, 0, 0, 150)

def grab(t, name):
    out = FRAMES / name
    subprocess.run([str(FF), "-y", "-hide_banner", "-loglevel", "error", "-ss", str(t), "-i", str(MASTER), "-frames:v", "1", str(out)], check=True)
    return Image.open(out).convert("RGB")

def ball(d, cx, cy, r):
    # simple basketball badge drawn in code (same look as the ball in the story)
    d.ellipse([cx - r - 6, cy - r - 6, cx + r + 6, cy + r + 6], fill=LINE)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=ORANGE)
    w = max(4, int(r * 0.11))
    d.line([(cx - r, cy), (cx + r, cy)], fill=LINE, width=w)
    d.line([(cx, cy - r), (cx, cy + r)], fill=LINE, width=w)
    d.arc([cx - r * 1.25, cy - r * 0.9, cx - r * 0.05, cy + r * 0.9], -70, 70, fill=LINE, width=w)
    d.arc([cx + r * 0.05, cy - r * 0.9, cx + r * 1.25, cy + r * 0.9], 110, 250, fill=LINE, width=w)
    d.ellipse([cx - r * 0.55, cy - r * 0.7, cx - r * 0.1, cy - r * 0.35], fill=(255, 180, 110))

def make_thumbnail():
    fr = grab(5.0, "thumb_frame.png")
    W, H = 1280, 720
    bg = Image.new("RGB", (W, H), NAVY)
    wash = fr.resize((W, int(W * fr.height / fr.width))).crop((0, 200, W, 920)).filter(ImageFilter.GaussianBlur(40))
    bg.paste(wash)
    bg = Image.blend(bg, Image.new("RGB", (W, H), NAVY), 0.4)
    panel_w = 405
    panel = fr.resize((panel_w, H), Image.LANCZOS)
    bg.paste(panel, (0, 0))
    d = ImageDraw.Draw(bg, "RGBA")
    for x in range(panel_w - 90, panel_w + 60):
        a = int(255 * max(0.0, min(1.0, 1 - (x - (panel_w - 90)) / 150)))
        d.line([(x, 0), (x, H)], fill=(22, 16, 36, a))
    x0 = 448
    f_lab = ImageFont.truetype(str(XB), 36); f_sub = ImageFont.truetype(str(SB), 40)
    size = 104
    while size > 40:
        f_title = ImageFont.truetype(str(ALFA), size)
        if d.textlength("BORROWED", font=f_title) <= 620: break
        size -= 4
    d.text((x0, 64), "B L O X T A L E S", font=f_lab, fill=YELLOW)
    d.line([(x0, 114), (x0 + 770, 114)], fill=CREAM, width=3)
    d.text((x0 - 4, 200), "BORROWED", font=f_title, fill=CREAM, stroke_width=9, stroke_fill=LINE)
    ball(d, x0 + 700, 280, 76)
    d.line([(x0, 400), (x0 + 450, 400)], fill=ORANGE, width=9)
    d.line([(x0 + 450, 400), (x0 + 540, 388)], fill=ORANGE, width=9)
    d.text((x0, 436), "He took the ball. He kept his word.", font=f_sub, fill=CREAM)
    out = OUT / "bloxtales-borrowed-thumbnail.png"
    bg.save(out); print("thumbnail", out, bg.size)

def make_cover():
    fr = grab(12.0, "cover_frame.png")
    W, H = 1080, 1920
    im = fr.resize((W, H), Image.LANCZOS).convert("RGBA")
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(grad)
    for y in range(1280, H):
        a = int(235 * min(1.0, (y - 1280) / 200))
        gd.line([(0, y), (W, y)], fill=(22, 16, 36, a))
    im = Image.alpha_composite(im, grad).convert("RGB")
    d = ImageDraw.Draw(im)
    f_title = ImageFont.truetype(str(ALFA), 128)
    tw = d.textlength("BORROWED", font=f_title)
    d.text(((W - tw) / 2, 1450), "BORROWED", font=f_title, fill=CREAM, stroke_width=12, stroke_fill=LINE)
    ball(d, W / 2, 1680, 72)
    f_lab = ImageFont.truetype(str(ALFA), 54)
    lw = d.textlength("BloxTales", font=f_lab)
    d.text(((W - lw) / 2, 1790), "BloxTales", font=f_lab, fill=YELLOW, stroke_width=10, stroke_fill=LINE)
    d.line([((W - lw) / 2, 1856), ((W + lw) / 2, 1856)], fill=CREAM, width=6)
    out = OUT / "bloxtales-borrowed-cover.png"
    im.save(out); print("cover", out, im.size)

if __name__ == "__main__":
    make_thumbnail(); make_cover()
