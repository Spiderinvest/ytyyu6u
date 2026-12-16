import sys, os
sys.path.insert(0, '/workspace/chats/1ff437d6e7d95057e0dcae11/.pydeps')
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
FONT_DIR = os.path.join(ROOT, 'showcase/3d/fonts')
ANTON = os.path.join(FONT_DIR, 'Anton-Regular.ttf')
INTER = os.path.join(FONT_DIR, 'Inter.ttf')
W, H = 1280, 720

def anton(size):
    return ImageFont.truetype(ANTON, size)

def inter(size, weight=700):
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

def shadow_text(draw, xy, text, font, fill, anchor='la', shadow=(0, 0, 0), blur=6, off=(0, 5)):
    x, y = xy
    for dx in range(-2, 3):
        for dy in range(-2, 3):
            draw.text((x + off[0] + dx, y + off[1] + dy), text, font=font, fill=shadow + (210,), anchor=anchor)
    draw.text((x, y), text, font=font, fill=fill, anchor=anchor)

def bloxtales():
    src = Image.open(os.path.join(ROOT, 'renders/witness/bt-96.png')).convert('RGB')
    # 16:9 crop of the porch scene: roof, porch, dad and son.
    crop = src.crop((0, 500, 1080, 1108))
    img = cover(crop, W, H).convert('RGBA')
    # dark top and bottom bands for text
    top = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    top.putalpha(gradient(W, H, 235, 0).point(lambda a: int(a * 0.9)))
    img = Image.alpha_composite(img, top)
    bot = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bot.putalpha(gradient(W, H, 0, 230).point(lambda a: int(a * 0.85)))
    img = Image.alpha_composite(img, bot)
    d = ImageDraw.Draw(img)
    # top accent bar
    d.rectangle([54, 44, 54 + 170, 54], fill=(232, 69, 44, 255))
    f1 = anton(92)
    f2 = anton(92)
    shadow_text(d, (54, 68), "I TOOK MY DAD'S MONEY", f1, (255, 255, 255, 255))
    shadow_text(d, (54, 162), "AND LEFT HIM AT THE GATE", f2, (255, 210, 63, 255))
    # bottom tag
    tag = "(Roblox Story)"
    ft = inter(40, 800)
    tw = d.textlength(tag, font=ft)
    d.rounded_rectangle([54, H - 92, 54 + tw + 52, H - 34], radius=29, fill=(232, 69, 44, 245))
    d.text((54 + 26, H - 63), tag, font=ft, fill=(255, 255, 255, 255), anchor='lm')
    out = os.path.join(ROOT, 'renders/witness/bloxtales-prodigal-thumbnail.png')
    img.convert('RGB').save(out, 'PNG')
    return out

def vacancy():
    src = Image.open(os.path.join(ROOT, 'renders/witness/lf4-400.png')).convert('RGB')
    img = cover(src, W, H).convert('RGBA')
    # dark panel on the left so the big text sits clean and the guest stays visible.
    panel = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = panel.load()
    for x in range(W):
        a = 242 if x < 640 else max(0, int(242 * (1 - (x - 640) / 260)))
        for y in range(H):
            px[x, y] = (4, 8, 12, a)
    img = Image.alpha_composite(img, panel)
    d = ImageDraw.Draw(img)
    d.rectangle([48, 44, 48 + 170, 54], fill=(61, 240, 255, 255))
    shadow_text(d, (48, 66), "I SURVIVED", anton(62), (255, 255, 255, 255))
    shadow_text(d, (44, 122), "12 GUESTS", anton(128), (61, 240, 255, 255))
    shadow_text(d, (48, 252), "AT THE VACANCY", anton(78), (255, 210, 63, 255))
    out = os.path.join(ROOT, 'renders/witness/blitzstudios-vacancy-thumbnail.png')
    img.convert('RGB').save(out, 'PNG')
    return out

if __name__ == '__main__':
    print(bloxtales())
    print(vacancy())
