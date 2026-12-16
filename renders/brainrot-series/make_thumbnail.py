import sys, os
sys.path.insert(0, '/workspace/chats/1ff437d6e7d95057e0dcae11/.pydeps')
from PIL import Image, ImageDraw, ImageFont

ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
FONT_DIR = os.path.join(ROOT, 'showcase/3d/fonts')
ANTON = os.path.join(FONT_DIR, 'Anton-Regular.ttf')
INTER = os.path.join(FONT_DIR, 'Inter.ttf')
W, H = 1280, 720

def anton(size):
    return ImageFont.truetype(ANTON, size)

def inter(size, weight=800):
    f = ImageFont.truetype(INTER, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f

def cover(img, w, h):
    iw, ih = img.size
    s = max(w / iw, h / ih)
    nw, nh = int(iw * s + 0.5), int(ih * s + 0.5)
    img = img.resize((nw, nh), Image.LANCZOS)
    x = (nw - w) // 2
    y = (nh - h) // 2
    return img.crop((x, y, x + w, y + h))

def gradient(w, h, top_alpha, bottom_alpha):
    g = Image.new('L', (1, h))
    for y in range(h):
        k = y / max(1, h - 1)
        a = top_alpha * (1 - k) ** 1.4 + bottom_alpha * k ** 1.6
        g.putpixel((0, y), int(max(0, min(255, a))))
    return g.resize((w, h))

def shadow_text(draw, xy, text, font, fill, shadow=(0, 0, 0), off=(0, 5)):
    x, y = xy
    for dx in range(-2, 3):
        for dy in range(-2, 3):
            draw.text((x + off[0] + dx, y + off[1] + dy), text, font=font, fill=shadow + (220,))
    draw.text((x, y), text, font=font, fill=fill)

def main():
    src = Image.open(os.path.join(ROOT, 'renders/brainrot-series/thumbnail-source.png')).convert('RGB')
    crop = src.crop((0, 420, 1080, 1028))
    img = cover(crop, W, H).convert('RGBA')
    bot = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bot.putalpha(gradient(W, H, 0, 245).point(lambda a: int(a * 0.95)))
    img = Image.alpha_composite(img, bot)
    top = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    top.putalpha(gradient(W, H, 150, 0).point(lambda a: int(a * 0.8)))
    img = Image.alpha_composite(img, top)
    d = ImageDraw.Draw(img)
    # top-left series tag
    tag = "BRAINROT: EPISODE 1"
    ft = inter(36, 800)
    tw = d.textlength(tag, font=ft)
    d.rounded_rectangle([48, 36, 48 + tw + 52, 92], radius=28, fill=(18, 10, 34, 240))
    d.rectangle([48, 36, 60, 92], fill=(255, 60, 156, 255))
    d.text((48 + 32, 63), tag, font=ft, fill=(255, 255, 255, 255), anchor='lm')
    # big bottom text
    d.rectangle([48, 430, 48 + 170, 440], fill=(255, 60, 156, 255))
    shadow_text(d, (44, 448), "THE TOWN IS", anton(88), (255, 255, 255, 255))
    shadow_text(d, (44, 532), "FULL OF BRAINROT", anton(108), (61, 240, 255, 255))
    out = os.path.join(ROOT, 'renders/brainrot-series/bloxtales-brainrot-episode-1-thumbnail.png')
    img.convert('RGB').save(out, 'PNG')
    print(out)

if __name__ == '__main__':
    main()
