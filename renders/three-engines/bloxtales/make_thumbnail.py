import sys, os
sys.path.insert(0, '/workspace/chats/1ff437d6e7d95057e0dcae11/.pydeps')
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
FONT_DIR = os.path.join(ROOT, 'showcase/3d/fonts')
ANTON = os.path.join(FONT_DIR, 'Anton-Regular.ttf'); INTER = os.path.join(FONT_DIR, 'Inter.ttf')
W, H = 1280, 720
def inter(size, weight=400):
    f = ImageFont.truetype(INTER, size)
    try: f.set_variation_by_axes([weight])
    except Exception: pass
    return f
def anton(size): return ImageFont.truetype(ANTON, size)
def fit_bg(frame_path):
    im = Image.open(frame_path).convert('RGB'); sw, sh = im.size
    cover = im.resize((int(sw * H / sh), H), Image.LANCZOS)
    bg = im.resize((W, int(sh * W / sw)), Image.LANCZOS).crop((0, 0, W, H)).filter(ImageFilter.GaussianBlur(22))
    bg = ImageEnhance.Brightness(bg).enhance(0.62)
    x0 = (W - cover.width) // 2 if cover.width < W else 0
    if cover.width >= W:
        cover = cover.crop(((cover.width - W) // 2, 0, (cover.width + W) // 2, H)); x0 = 0
    bg.paste(cover, (x0, 0)); return bg
def make(frame_path, out_path):
    img = fit_bg(frame_path)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for x in range(0, 760):
        a = int(205 * (1 - (x / 760) ** 1.5)); d.line([(x, 0), (x, H)], fill=(6, 8, 12, a))
    d.rectangle([0, H - 96, W, H], fill=(6, 8, 12, 190))
    img = Image.alpha_composite(img.convert('RGBA'), ov).convert('RGB')
    dr = ImageDraw.Draw(img)
    def title(text, y, size, fill, stroke=12):
        dr.text((42, y), text, font=anton(size), fill=fill, stroke_width=stroke, stroke_fill=(8, 10, 14)); return y + size + 4
    y = 38
    y = title('I DROPPED MY', y, 88, (255, 255, 255))
    y = title('ONLY AXE', y, 96, (255, 255, 255))
    y = title('IN THE RIVER', y - 6, 132, (255, 210, 63), 15)
    y = title('AND IT CAME BACK', y - 12, 66, (255, 74, 61), 11)
    dr.text((46, H - 62), 'ROBLOX STORY  ·  BLOXTALES', font=inter(30, 800), fill=(255, 210, 63), stroke_width=5, stroke_fill=(8, 10, 14))
    img.save(out_path); print('wrote', out_path, img.size)
if __name__ == '__main__':
    make(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frames', 'thumb-src.jpg'), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bloxtales-axe-v42-thumbnail.png'))
