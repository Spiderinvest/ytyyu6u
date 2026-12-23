"""Builds the Lava Lab Short 06 thumbnail (1280x720) and cover (1080x1920) from final-video frames."""
import os, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = Path(__file__).resolve().parent
FF = HERE / "project/node_modules/ffmpeg-static/ffmpeg"
R = HERE.parent.parent
OUT = R / "renders/all-channels-2026-12-22/lava-lab/lavalab-cans"
MASTER = OUT / "lavalab-cans-short.mp4"
FONTS = R / "renders/whatiflab/project/public/fonts"
FRAMES = HERE / "assets/frames6"
FRAMES.mkdir(parents=True, exist_ok=True)
CREAM = (255, 241, 214); AMBER = (255, 194, 61); NAVY = (26, 10, 6); NAVY_LINE = (14, 5, 3); RED = (255, 96, 48)
ALFA = FONTS / "AlfaSlabOne-Regular.ttf"; XB = FONTS / "BarlowCondensed-ExtraBold.ttf"; SB = FONTS / "BarlowCondensed-SemiBold.ttf"

def grab(t, name):
    out = FRAMES / name
    if os.environ.get('LAVA_TEST') and out.exists():
        return Image.open(out).convert('RGB')
    subprocess.run([str(FF), "-y", "-hide_banner", "-loglevel", "error", "-ss", str(t), "-i", str(MASTER), "-frames:v", "1", str(out)], check=True)
    return Image.open(out).convert("RGB")

def centered(draw, text, font, cx, y, fill, stroke=0, stroke_fill=NAVY_LINE, sw=14):
    w = draw.textlength(text, font=font)
    draw.text((cx - w / 2, y), text, font=font, fill=fill, stroke_width=sw if stroke else 0, stroke_fill=stroke_fill)

def make_thumbnail():
    fr = grab(9.1, "thumb_frame.png")
    W, H = 1280, 720
    bg = Image.new("RGB", (W, H), NAVY)
    wash = fr.resize((W, int(W * fr.height / fr.width))).crop((0, 120, W, 840)).filter(ImageFilter.GaussianBlur(40))
    bg.paste(wash)
    bg = Image.blend(bg, Image.new("RGB", (W, H), NAVY), 0.45)
    panel_w = 405
    panel = fr.resize((panel_w, H), Image.LANCZOS)
    bg.paste(panel, (0, 0))
    d = ImageDraw.Draw(bg, "RGBA")
    for x in range(panel_w - 90, panel_w + 60):
        a = int(255 * max(0.0, min(1.0, 1 - (x - (panel_w - 90)) / 150)))
        d.line([(x, 0), (x, H)], fill=(26, 10, 6, a))
    x0 = 448
    f_lab = ImageFont.truetype(str(XB), 34); f_title = ImageFont.truetype(str(ALFA), 104); f_sub = ImageFont.truetype(str(SB), 38)
    d.text((x0, 66), "L A V A  L A B   /   E X P E R I M E N T  0 6", font=f_lab, fill=RED)
    d.line([(x0, 116), (x0 + 770, 116)], fill=CREAM, width=3)
    lines = [("SODA CANS", CREAM), ("vs", AMBER), ("LAVA", RED)]
    y = 150
    for text, col in lines:
        d.text((x0 - 4, y), text, font=f_title, fill=col, stroke_width=10, stroke_fill=NAVY_LINE)
        y += 112 if text != "vs" else 92
    d.line([(x0, y + 14), (x0 + 450, y + 14)], fill=RED, width=9)
    d.line([(x0 + 450, y + 14), (x0 + 540, y + 2)], fill=RED, width=9)
    d.text((x0, y + 34), "Three cans. One lake. Sealed bursts.", font=f_sub, fill=CREAM)
    out = OUT / "lavalab-cans-thumbnail.png"
    bg.save(out); print("thumbnail", out, bg.size)

def make_cover():
    fr = grab(13.23, "cover_frame.png")
    W, H = 1080, 1920
    im = fr.resize((W, H), Image.LANCZOS).convert("RGBA")
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(grad)
    for y in range(1080, H):
        a = int(235 * min(1.0, (y - 1080) / 200))
        gd.line([(0, y), (W, y)], fill=(26, 10, 6, a))
    im = Image.alpha_composite(im, grad).convert("RGB")
    d = ImageDraw.Draw(im)
    f_title = ImageFont.truetype(str(ALFA), 112)
    lines = [("SODA CANS", CREAM), ("vs", AMBER), ("LAVA", RED)]
    y = 1400
    for text, col in lines:
        centered(d, text, f_title, W / 2, y, col, stroke=True, sw=12); y += 116 if text != "vs" else 96
    f_lab = ImageFont.truetype(str(ALFA), 56)
    centered(d, "Lava Lab", f_lab, W / 2, 1790, RED, stroke=True, sw=10)
    tw = d.textlength("Lava Lab", font=f_lab)
    d.line([(W / 2 - tw / 2, 1856), (W / 2 + tw / 2, 1856)], fill=CREAM, width=6)
    out = OUT / "lavalab-cans-cover.png"
    im.save(out); print("cover", out, im.size)

if __name__ == "__main__":
    mode = os.sys.argv[1] if len(os.sys.argv) > 1 else "both"
    if mode in ("both", "thumb"): make_thumbnail()
    if mode in ("both", "cover"): make_cover()
