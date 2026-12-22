"""Builds the What If Lab Short 01 thumbnail (1280x720) and cover (1080x1920) from final-video frames."""
import os
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = Path(__file__).resolve().parent
FF = HERE / "project/node_modules/ffmpeg-static/ffmpeg"
MASTER = HERE / "short01/whatiflab-short-01-moon.mp4"
FONTS = HERE / "project/public/fonts"
FRAMES = HERE / "assets/frames"
FRAMES.mkdir(parents=True, exist_ok=True)

CREAM = (255, 241, 214)
AMBER = (255, 194, 61)
NAVY = (10, 20, 38)
NAVY_LINE = (8, 16, 32)

ALFA = FONTS / "AlfaSlabOne-Regular.ttf"
XB = FONTS / "BarlowCondensed-ExtraBold.ttf"
SB = FONTS / "BarlowCondensed-SemiBold.ttf"


def grab(t, name):
    out = FRAMES / name
    if os.environ.get('WIL_TEST') and out.exists():
        return Image.open(out).convert('RGB')
    subprocess.run([str(FF), "-y", "-hide_banner", "-loglevel", "error", "-ss", str(t), "-i", str(MASTER),
                    "-frames:v", "1", str(out)], check=True)
    return Image.open(out).convert("RGB")


def centered(draw, text, font, cx, y, fill, stroke=0, stroke_fill=NAVY_LINE, sw=14):
    w = draw.textlength(text, font=font)
    draw.text((cx - w / 2, y), text, font=font, fill=fill, stroke_width=sw if stroke else 0, stroke_fill=stroke_fill)


def make_thumbnail():
    # frame at 5.6 s: Moon still huge in the sky, house, person pointing, "?" sign, no text
    fr = grab(5.6, "thumb_frame.png")
    W, H = 1280, 720
    bg = Image.new("RGB", (W, H), NAVY)
    # soft sky wash on the right side from the scene colours
    top = fr.crop((0, 0, 1080, 240)).resize((1280, 720)).filter(ImageFilter.GaussianBlur(38))
    bg.paste(top)
    bg = Image.blend(bg, Image.new("RGB", (W, H), NAVY), 0.45)
    # left panel: sharp vertical scene
    panel_w = 405
    panel = fr.resize((panel_w, H), Image.LANCZOS)
    bg.paste(panel, (0, 0))
    # shade panel edge into the navy
    d = ImageDraw.Draw(bg, "RGBA")
    for x in range(panel_w - 90, panel_w + 60):
        a = int(255 * max(0.0, min(1.0, 1 - (x - (panel_w - 90)) / 150)))
        d.line([(x, 0), (x, H)], fill=(10, 20, 38, a))
    # right text block
    x0 = 448
    f_lab = ImageFont.truetype(str(XB), 34)
    f_title = ImageFont.truetype(str(ALFA), 84)
    f_sub = ImageFont.truetype(str(SB), 36)
    d.text((x0, 78), "W H A T  I F  L A B   /   R E A L  T E S T  0 1", font=f_lab, fill=AMBER)
    d.line([(x0, 128), (x0 + 760, 128)], fill=CREAM, width=3)
    lines = [("What if the", CREAM), ("Moon was", AMBER), ("10 km above", CREAM), ("Earth?", AMBER)]
    y = 168
    for text, col in lines:
        d.text((x0 - 4, y), text, font=f_title, fill=col, stroke_width=10, stroke_fill=NAVY_LINE)
        y += 104
    # amber swash under the title
    d.line([(x0, y + 8), (x0 + 430, y + 8)], fill=AMBER, width=8)
    d.line([(x0 + 430, y + 8), (x0 + 520, y - 2)], fill=AMBER, width=8)
    d.text((x0, y + 28), "The Moon, 10 km up. Real physics.", font=f_sub, fill=CREAM)
    out = HERE / "short01/whatiflab-short-01-moon-thumbnail.png"
    bg.save(out)
    print("thumbnail", out, bg.size)


def make_cover():
    # frame at 44.9 s: the debris ring is a giant "?" in the sky, island flooded, pebble at the sign, no text
    fr = grab(44.9, "cover_frame.png")
    W, H = 1080, 1920
    im = fr.resize((W, H), Image.LANCZOS).convert("RGBA")
    # darken the lower grass band so the cover text reads cleanly
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for y in range(1380, H):
        a = int(175 * min(1.0, (y - 1380) / 220))
        gd.line([(0, y), (W, y)], fill=(10, 20, 38, a))
    im = Image.alpha_composite(im, grad).convert("RGB")
    d = ImageDraw.Draw(im)
    f_title = ImageFont.truetype(str(ALFA), 70)
    lines = [("What if the Moon", CREAM), ("was 10 km above", CREAM), ("Earth?", AMBER)]
    y = 1492
    for text, col in lines:
        centered(d, text, f_title, W / 2, y, col, stroke=True, sw=10)
        y += 84
    f_lab = ImageFont.truetype(str(ALFA), 52)
    centered(d, "What If Lab", f_lab, W / 2, 1800, AMBER, stroke=True, sw=9)
    tw = d.textlength("What If Lab", font=f_lab)
    d.line([(W / 2 - tw / 2, 1862), (W / 2 + tw / 2, 1862)], fill=CREAM, width=5)
    out = HERE / "short01/whatiflab-short-01-moon-cover.png"
    im.save(out)
    print("cover", out, im.size)


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "both"
    if mode in ("both", "thumb"):
        make_thumbnail()
    if mode in ("both", "cover"):
        make_cover()
