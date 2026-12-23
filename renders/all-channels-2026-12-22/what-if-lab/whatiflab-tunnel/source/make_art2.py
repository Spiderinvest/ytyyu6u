"""Builds the What If Lab Short 02 thumbnail (1280x720) and cover (1080x1920) from final-video frames."""
import os, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = Path(__file__).resolve().parent
FF = HERE / "project/node_modules/ffmpeg-static/ffmpeg"
R = HERE.parent.parent
OUT = R / "renders/all-channels-2026-12-22/what-if-lab/whatiflab-tunnel"
MASTER = OUT / "whatiflab-tunnel-short.mp4"
FONTS = HERE / "project/public/fonts"
FRAMES = HERE / "assets/frames2"
FRAMES.mkdir(parents=True, exist_ok=True)
CREAM = (255, 241, 214); AMBER = (255, 194, 61); NAVY = (10, 20, 38); NAVY_LINE = (8, 16, 32)
ALFA = FONTS / "AlfaSlabOne-Regular.ttf"; XB = FONTS / "BarlowCondensed-ExtraBold.ttf"; SB = FONTS / "BarlowCondensed-SemiBold.ttf"

def grab(t, name):
    out = FRAMES / name
    if os.environ.get('WIL_TEST') and out.exists():
        return Image.open(out).convert('RGB')
    subprocess.run([str(FF), "-y", "-hide_banner", "-loglevel", "error", "-ss", str(t), "-i", str(MASTER), "-frames:v", "1", str(out)], check=True)
    return Image.open(out).convert("RGB")

def centered(draw, text, font, cx, y, fill, stroke=0, stroke_fill=NAVY_LINE, sw=14):
    w = draw.textlength(text, font=font)
    draw.text((cx - w / 2, y), text, font=font, fill=fill, stroke_width=sw if stroke else 0, stroke_fill=stroke_fill)

def make_thumbnail():
    # hook frame at 1.5 s: wide Earth with the golden '?' halo
    fr = grab(5.12, "thumb_frame.png")
    W, H = 1280, 720
    bg = Image.new("RGB", (W, H), NAVY)
    wash = fr.resize((W, int(W * fr.height / fr.width))).crop((0, 120, W, 840)).filter(ImageFilter.GaussianBlur(40))
    bg.paste(wash)
    bg = Image.blend(bg, Image.new("RGB", (W, H), NAVY), 0.4)
    panel_w = 405
    panel = fr.resize((panel_w, H), Image.LANCZOS)
    bg.paste(panel, (0, 0))
    d = ImageDraw.Draw(bg, "RGBA")
    for x in range(panel_w - 90, panel_w + 60):
        a = int(255 * max(0.0, min(1.0, 1 - (x - (panel_w - 90)) / 150)))
        d.line([(x, 0), (x, H)], fill=(10, 20, 38, a))
    x0 = 448
    f_lab = ImageFont.truetype(str(XB), 34); f_title = ImageFont.truetype(str(ALFA), 88); f_sub = ImageFont.truetype(str(SB), 36)
    d.text((x0, 70), "W H A T  I F  L A B   /   R E A L  T E S T  0 2", font=f_lab, fill=AMBER)
    d.line([(x0, 120), (x0 + 770, 120)], fill=CREAM, width=3)
    lines = [("FALL THROUGH", CREAM), ("EARTH?", AMBER), ("42 MINUTES", CREAM)]
    y = 158
    for text, col in lines:
        d.text((x0 - 4, y), text, font=f_title, fill=col, stroke_width=10, stroke_fill=NAVY_LINE)
        y += 108
    d.line([(x0, y + 10), (x0 + 470, y + 10)], fill=AMBER, width=9)
    d.line([(x0 + 470, y + 10), (x0 + 560, y - 2)], fill=AMBER, width=9)
    d.text((x0, y + 32), "A tunnel through Earth. Real physics.", font=f_sub, fill=CREAM)
    out = OUT / "whatiflab-tunnel-thumbnail.png"
    bg.save(out); print("thumbnail", out, bg.size)

def make_cover():
    # finding frame at 35.2 s: cut-away Earth, core, tunnel and the '?' halo
    fr = grab(5.12, "cover_frame.png")
    W, H = 1080, 1920
    im = fr.resize((W, H), Image.LANCZOS).convert("RGBA")
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(grad)
    for y in range(1400, H):
        a = int(190 * min(1.0, (y - 1400) / 200))
        gd.line([(0, y), (W, y)], fill=(10, 20, 38, a))
    im = Image.alpha_composite(im, grad).convert("RGB")
    d = ImageDraw.Draw(im)
    f_title = ImageFont.truetype(str(ALFA), 74)
    lines = [("FALL THROUGH EARTH", CREAM), ("42 MINUTES,", CREAM), ("FOR FREE", AMBER)]
    y = 1500
    for text, col in lines:
        centered(d, text, f_title, W / 2, y, col, stroke=True, sw=10); y += 88
    f_lab = ImageFont.truetype(str(ALFA), 52)
    centered(d, "What If Lab", f_lab, W / 2, 1806, AMBER, stroke=True, sw=9)
    tw = d.textlength("What If Lab", font=f_lab)
    d.line([(W / 2 - tw / 2, 1864), (W / 2 + tw / 2, 1864)], fill=CREAM, width=5)
    out = OUT / "whatiflab-tunnel-cover.png"
    im.save(out); print("cover", out, im.size)

if __name__ == "__main__":
    mode = os.sys.argv[1] if len(os.sys.argv) > 1 else "both"
    if mode in ("both", "thumb"): make_thumbnail()
    if mode in ("both", "cover"): make_cover()
