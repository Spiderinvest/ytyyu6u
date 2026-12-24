#!/usr/bin/env python3
"""cards.py — every still in the film is drawn here at 3840x2160 with PIL.
Design units are 1920x1080; S=2 scales them to 4K. All visuals are either real Roblox game-page
images (real/thumb*.png, real/icon512.png) shown as taped photos, or plain text and number cards.
Nothing here draws gameplay, a game screen, a phone screenshot or a dashboard."""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
REAL = os.path.join(HERE, 'real')
FONTDIR = os.path.join(ROOT, 'engines/flat/fonts')
CACHE = os.path.join(HERE, 'cache')
W, H, S = 3840, 2160, 2

NAVY = (12, 25, 46)
NAVY2 = (22, 44, 78)
NAVY3 = (34, 62, 104)
LINE = (58, 88, 128)
CREAM = (246, 240, 227)
PAPER = (241, 233, 217)
INK = (19, 31, 53)
ICE = (156, 214, 247)
AMBER = (255, 198, 57)
RED = (224, 72, 58)
GREEN = (48, 182, 118)
MUTED = (146, 164, 192)
GRAY = (118, 108, 93)
WHITE = (255, 255, 255)

URL = 'roblox.com/games/122664800279446'
TAG_REAL = 'REAL GAME-PAGE ART  ·  ROBLOX  ·  NOT LIVE GAMEPLAY'
TAG_BUG = 'FROM THE MAKER\'S NOTES  ·  PHONE SCREENSHOT NOT SUPPLIED'
TAG_PAGE = 'PUBLIC ROBLOX PAGE DATA  ·  24 DEC 2026'

FONTS = {
    'anton': ('Anton-Regular.ttf', None),
    'inter': ('Inter.ttf', b'Medium'),
    'inter_md': ('Inter.ttf', b'Medium'),
    'inter_sb': ('Inter.ttf', b'SemiBold'),
    'inter_bd': ('Inter.ttf', b'Bold'),
    'inter_xb': ('Inter.ttf', b'ExtraBold'),
    'osw': ('Oswald.ttf', b'Medium'),
    'osw_sb': ('Oswald.ttf', b'SemiBold'),
    'osw_bd': ('Oswald.ttf', b'Bold'),
}
_fontcache = {}
def F(name, size):
    key = (name, size)
    if key not in _fontcache:
        fn, var = FONTS[name]
        f = ImageFont.truetype(os.path.join(FONTDIR, fn), int(round(size * S)))
        if var is not None:
            try: f.set_variation_by_name(var)
            except Exception: pass
        _fontcache[key] = f
    return _fontcache[key]
def fit(name, size, lines, max_w, min_size=30):
    if isinstance(lines, str): lines = [lines]
    while size > min_size:
        f = F(name, size)
        if max(f.getlength(l) for l in lines) / S <= max_w: return f, size
        size -= 2
    return F(name, min_size), min_size

# ---------------------------------------------------------------- base backgrounds (cached in cache/)
def _grain():
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, 'grain.jpg')
    if not os.path.exists(p):
        g = Image.effect_noise((W // 2, H // 2), 26).convert('RGB').resize((W, H), Image.BILINEAR)
        g.save(p, quality=92)
    return Image.open(p).convert('RGB')
def _vignette():
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, 'vig.jpg')
    if not os.path.exists(p):
        v = Image.new('L', (192, 108), 0)
        d = ImageDraw.Draw(v)
        for yy in range(108):
            for xx in range(192):
                ux, uy = (xx - 96) / 96.0, (yy - 54) / 54.0
                r = math.sqrt(ux * ux * 0.85 + uy * uy * 0.9)
                d.point((xx, yy), int(255 * max(0.0, min(1.0, 1.0 - 0.30 * max(0.0, r - 0.45) ** 1.6 * 1.9))))
        v.resize((W, H), Image.BICUBIC).save(p, quality=95)
    return Image.open(p).convert('L')
_bgcache = {}
def base(kind):
    if kind in _bgcache: return _bgcache[kind].copy()
    g = _grain(); v = _vignette()
    if kind == 'navy':
        grad = Image.new('RGB', (8, 256))
        for y in range(256):
            t = y / 255.0
            grad.putpixel((0, y), tuple(int(NAVY[c] * (1 - t) + (17, 34, 62)[c] * t) for c in range(3)))
        for x in range(8):
            for y in range(256): grad.putpixel((x, y), grad.getpixel((0, y)))
        img = grad.resize((W, H), Image.BILINEAR)
        img = ImageChops.add(img, g, 1, -128)
        img = ImageChops.multiply(img, Image.merge('RGB', (v, v, v)))
    else:
        img = Image.new('RGB', (W, H), PAPER)
        img = ImageChops.add(img, g, 1, -98)
        vv = v.point(lambda p: int(255 - (255 - p) * 0.45))
        img = ImageChops.multiply(img, Image.merge('RGB', (vv, vv, vv)))
    _bgcache[kind] = img
    return img.copy()

def snow(img, seed, n=70, dark=False):
    r = random.Random(seed)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for _ in range(n):
        x, y = r.uniform(0, W), r.uniform(0, H)
        rad = r.choice([2, 2, 3, 3, 4, 5, 7, 9]) * S * r.uniform(0.7, 1.2)
        a = r.randint(26, 110) if not dark else r.randint(10, 34)
        col = (255, 255, 255) if not dark else (60, 50, 35)
        d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=col + (a,))
    img.alpha_composite(ov) if img.mode == 'RGBA' else img.paste(Image.alpha_composite(img.convert('RGBA'), ov).convert('RGB'))
    return img

# ---------------------------------------------------------------- primitives (design units)
def text(d, xy, s, font, fill, anchor='la', sp=0):
    if sp == 0:
        d.text((xy[0] * S, xy[1] * S), s, font=font, fill=fill, anchor=anchor); return
    f = font; total = sum(f.getlength(ch) for ch in s) + sp * S * (len(s) - 1)
    x = xy[0] * S
    if anchor[0] == 'm': x -= total / 2
    elif anchor[0] == 'r': x -= total
    y = xy[1] * S
    a2 = 'l' + anchor[1]
    for ch in s:
        d.text((x, y), ch, font=f, fill=fill, anchor=a2); x += f.getlength(ch) + sp * S

def vbounds(font, lines, top, lh=1.06):
    """Visual top and bottom (design units) of lines drawn top-down from `top`."""
    b0 = font.getbbox(lines[0], anchor='la'); bn = font.getbbox(lines[-1], anchor='la')
    return top + b0[1] / S, top + (len(lines) - 1) * font.size * lh / S + bn[3] / S

def block(d, lines, cx, top, font, size, fill, lh=1.06, anchor='m', hi=None, hi_fill=AMBER, sp=0):
    """Draw lines top-down; returns y of bottom. anchor 'm' centers each line on cx, 'l' starts at cx."""
    y = top
    for i, ln in enumerate(lines):
        col = hi_fill if (hi is not None and i in hi) else fill
        if anchor == 'm': text(d, (cx, y), ln, font, col, 'ma', sp)
        else: text(d, (cx, y), ln, font, col, 'la', sp)
        y += size * lh
    return y

def pill(d, s, cx, y, font, fg, bg, padx=34, pady=16, anchor='m', sp=2):
    w = (sum(font.getlength(ch) for ch in s) + sp * S * (len(s) - 1)) / S + padx * 2
    asc, desc = font.getmetrics(); h = (asc + desc) / S + pady * 2
    x0 = cx - w / 2 if anchor == 'm' else (cx if anchor == 'l' else cx - w)
    d.rounded_rectangle([x0 * S, y * S, (x0 + w) * S, (y + h) * S], radius=int(18 * S), fill=bg)
    text(d, (x0 + padx, y + pady - 2), s, font, fg, 'la', sp)
    return x0, y, x0 + w, y + h

def marker(d, x0, x1, y, col=AMBER, th=14):
    """Hand-drawn highlighter stroke: two slightly wobbly passes."""
    for off, dx0, dx1, dy in ((0, 0, 0, 0), (th * 0.45, -6, 8, 4)):
        pts = []
        n = 14
        for i in range(n + 1):
            t = i / n
            pts.append(((x0 + dx0 + (x1 - x0 + dx1 - dx0) * t) * S, (y + off + dy + math.sin(t * 7.3 + off) * 3.0) * S))
        d.line(pts, fill=col, width=int(th * 0.62 * S), joint='curve')
        for p in (pts[0], pts[-1]): d.ellipse([p[0] - th * 0.31 * S, p[1] - th * 0.31 * S, p[0] + th * 0.31 * S, p[1] + th * 0.31 * S], fill=col)

def kicker(d, s, x=110, y=64, col=ICE, size=34, right=None, rcol=GRAY, sp=3):
    f = F('osw_sb', size)
    text(d, (x, y), s, f, col, 'la', sp)
    if right is not None:
        text(d, (1920 - x if right == 'r' else right, y + 2), s, F('osw_sb', size), col, 'la', sp)
    return y

def tagline(d, s, y=1024, col=GRAY, size=26, x=None, right=None):
    f = F('osw_sb', size)
    if right is not None: text(d, (1830 - 0, y), right, f, col, 'ra', 2)
    if x is None: text(d, (960, y), s, f, col, 'ma', 2)
    else: text(d, (x, y), s, f, col, 'la', 2)

def snowball(d, cx, cy, r, fill=WHITE, outline=INK, lw=9, face=False):
    d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=fill, outline=outline, width=int(lw * S))
    if face:
        for sx in (-1, 1):
            ex, ey = cx + sx * r * 0.34, cy - r * 0.12
            d.ellipse([(ex - r * 0.075) * S, (ey - r * 0.09) * S, (ex + r * 0.075) * S, (ey + r * 0.09) * S], fill=outline)
            d.line([((cx + sx * r * 0.16) * S, (cy - r * 0.42) * S), ((cx + sx * r * 0.50) * S, (cy - r * 0.30) * S)], fill=outline, width=int(lw * 0.9 * S))
        d.arc([(cx - r * 0.42) * S, (cy - r * 0.05) * S, (cx + r * 0.42) * S, (cy + r * 0.52) * S], 25, 155, fill=outline, width=int(lw * 0.8 * S))

def stamp(img, s, cx, cy, angle=-8, col=RED, size=60, pad=24):
    f = F('osw_bd', size)
    tw = f.getlength(s) / S + pad * 2; asc, desc = f.getmetrics(); th = (asc + desc) / S + pad * 1.2
    lw, lh = int((tw + 40) * S), int((th + 24) * S)
    lay = Image.new('RGBA', (lw, lh), (0, 0, 0, 0)); dd = ImageDraw.Draw(lay)
    dd.rounded_rectangle([6, 6, lw - 6, lh - 6], radius=int(16 * S), outline=col + (230,), width=int(7 * S))
    dd.text((lw / 2, lh / 2 - 3 * S), s, font=f, fill=col + (235,), anchor='mm')
    lay = lay.rotate(angle, resample=Image.BICUBIC, expand=True)
    img.paste(lay, (int(cx * S - lay.width / 2), int(cy * S - lay.height / 2)), lay)

# ---------------------------------------------------------------- real images as taped photos
_imgs = {}
def realimg(key, crop=None):
    if key not in _imgs:
        p = os.path.join(REAL, 'icon512.png' if key == 'icon' else f'thumb{key[1:]}.png')
        _imgs[key] = Image.open(p).convert('RGB')
    im = _imgs[key]
    if crop:
        x0, y0, x1, y1 = crop
        im = im.crop((int(x0), int(y0), int(x1), int(y1)))
    return im

def paste_photo(img, key, cx, cy, w, rot=-1.4, crop=None, border=14, tape=True, shadow=True):
    """Tape a real image onto img, centred at (cx, cy) in design units, w = photo width in design units."""
    src = realimg(key, crop); ph = int(round(w * 9 / 16))
    photo = src.resize((int(w * S), int(ph * S)), Image.LANCZOS)
    b = int(border * S); tw, th = photo.width + 2 * b, photo.height + 2 * b
    card = Image.new('RGBA', (tw, th), (252, 249, 240, 255)); card.paste(photo, (b, b))
    if rot:
        card = card.rotate(rot, resample=Image.BICUBIC, expand=True)
    x0, y0 = int(cx * S - card.width / 2), int(cy * S - card.height / 2)
    if shadow:
        sh = Image.new('RGBA', (card.width + 160, card.height + 160), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle([80, 80, 80 + card.width, 80 + card.height], radius=10, fill=(10, 14, 24, 120))
        sh = sh.filter(ImageFilter.GaussianBlur(22 * S / 2))
        img.paste(sh, (x0 - 80, y0 - 80 + int(10 * S)), sh)
    img.paste(card, (x0, y0), card)
    if tape:
        for sgn in (-1, 1):
            tp = Image.new('RGBA', (int(170 * S), int(50 * S)), (0, 0, 0, 0))
            td = ImageDraw.Draw(tp)
            td.rectangle([0, 0, tp.width, tp.height], fill=(236, 223, 190, 200))
            td.line([(6, 4), (tp.width - 6, 4)], fill=(255, 250, 235, 150), width=3)
            tp = tp.rotate(sgn * (-33 if sgn < 0 else 33), resample=Image.BICUBIC, expand=True)
            tx = x0 + (card.width * (0.10 if sgn < 0 else 0.90)) - tp.width / 2
            ty = y0 + (card.height * 0.10) - tp.height / 2
            img.paste(tp, (int(tx), int(ty)), tp)
    return (cx - w / 2, cy - ph / 2, cx + w / 2, cy + ph / 2)

# ================================================================ CARDS
def ch_card(num, title, sub=None, link=None, seed=1):
    img = snow(base('paper'), seed, 40, dark=True)
    d = ImageDraw.Draw(img)
    snowball(d, 1710, 200, 96, fill=WHITE, outline=INK, lw=9)
    for (ox, oy, rr) in ((1690, 180, 16), (1745, 232, 12), (1660, 236, 10)):
        d.ellipse([(ox - rr) * S, (oy - rr) * S, (ox + rr) * S, (oy + rr) * S], fill=PAPER, outline=INK, width=int(5 * S))
    pill(d, f'CHAPTER {num}', 112, 84, F('osw_bd', 34), CREAM, NAVY, anchor='l', sp=4)
    nf = F('anton', 360)
    text(d, (104, 128), num, nf, AMBER, 'la')
    nb = nf.getbbox(num, anchor='la')
    title_top = 128 + nb[3] / S + 34
    f, sz = fit('anton', 190, title, 1620)
    lines = title.split('\n')
    yb = block(d, lines, 112, title_top, f, sz, INK, lh=1.02, anchor='l')
    vt, vbot = vbounds(f, lines, title_top, 1.02)
    marker(d, 112, min(1300, 112 + max(f.getlength(l) for l in lines) / S), vbot + 14, AMBER, 16)
    if sub:
        text(d, (112, vbot + 62), sub, F('osw_sb', 50), GRAY, 'la', 1)
    if link:
        y = 1000 if sub else vbot + 78
        d.line([(112 * S, (y - 26) * S), (1808 * S, (y - 26) * S)], fill=(196, 184, 162), width=3)
        text(d, (112, y), link, F('inter_bd', 52), NAVY2, 'la')
    text(d, (112, 1036), 'BLITZ ARCADE  ·  LONG-FORM 01', F('osw_sb', 26), GRAY, 'la', 3)
    text(d, (1808, 1036), 'DESTROY THE VILLAGE!  ·  VERSION 147', F('osw_sb', 26), GRAY, 'ra', 3)
    return img

def hook_card(lines, kicker_s=None, hi=None, tag=None, sub=None, seed=2, size=None, bg='navy', mid=None):
    img = snow(base(bg), seed, 64)
    d = ImageDraw.Draw(img)
    if kicker_s: kicker(d, kicker_s)
    ws = 1640
    sz = size or 158
    f, sz = fit('anton', sz, lines, ws)
    lh = 1.05
    # vertical centring on the visible glyphs, with room left for mid / sub / tag
    probe_top = 0
    vt0, vb0 = vbounds(f, lines, probe_top, lh)
    extra = (78 if mid else 0) + (72 if sub else 0) + (84 if tag else 0)
    top = 540 - (vb0 + extra) / 2 - vt0
    yb = block(d, lines, 960, top, f, sz, CREAM, lh=lh, hi=hi)
    if hi is not None:
        last_hi = max(hi)
        bb = f.getbbox(lines[last_hi], anchor='la')
        wy = top + last_hi * sz * lh + bb[3] / S + 18
        wl = f.getlength(lines[last_hi]) / S
        marker(d, 960 - wl / 2, 960 + wl / 2, wy, AMBER, 14)
    y = top + vb0 + 52
    if mid:
        text(d, (960, y), mid, F('inter_sb', 48), ICE, 'ma'); y += 78
    if sub:
        text(d, (960, y), sub, F('inter_md', 44), ICE, 'ma'); y += 72
    if tag:
        pill(d, tag, 960, y + 4, F('osw_bd', 34), NAVY, AMBER, sp=3)
    return img

def num_card(big, label, kicker_s=None, rows=(), note=None, seed=3, big_col=AMBER, big_size=400, label_col=CREAM, row_col=ICE, top_tag=None):
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    if kicker_s: kicker(d, kicker_s)
    if top_tag: text(d, (1810, 64), top_tag, F('osw_sb', 30), MUTED, 'ra', 3)
    f, sz = fit('anton', big_size, big, 1720)
    bb = f.getbbox(big, anchor='ma'); big_h = (bb[3] - bb[1]) / S
    lf, lsz = fit('osw_bd', 86, label, 1680) if label else (None, 0)
    lb = lf.getbbox(label, anchor='ma') if label else (0, 0, 0, 0); lab_h = (lb[3] - lb[1]) / S
    rows = list(rows); rows_h = len(rows) * 72
    total = big_h + (34 + lab_h if label else 0) + (34 + rows_h if rows else 0) + (54 if note else 0)
    y = max(120, (1080 - total) / 2)
    text(d, (960, y - bb[1] / S), big, f, big_col, 'ma')
    y += big_h
    if label:
        y += 34
        text(d, (960, y - lb[1] / S), label, lf, label_col, 'ma', 3); y += lab_h
    if rows:
        y += 34
        for r in rows:
            rf, rsz = fit('inter_sb', 50, r, 1640)
            text(d, (960, y), r, rf, row_col, 'ma'); y += 72
    if note:
        text(d, (960, 1010), note, F('osw_sb', 28), MUTED, 'ma', 2)
    return img

def rows_card(kicker_s, rows, n_show=None, note=None, seed=4, size=132, hi=(), tag=None, num=False, kicker_col=ICE, row_col=CREAM, hi_col=AMBER, foot=None):
    """rows: list of strings. n_show: how many rows are visible (None = all)."""
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    if kicker_s: kicker(d, kicker_s, col=kicker_col)
    n = len(rows) if n_show is None else n_show
    ws = 1560 if not num else 1420
    f, sz = fit('anton', size, rows, ws)
    lh = 1.28
    top = 540 - len(rows) * sz * lh / 2 - (30 if note else 0) + 20
    x0 = 960 - (max(f.getlength(r) for r in rows) / S) / 2 - (40 if num else 0)
    if num: x0 = 250
    y = top
    for i in range(n):
        col = hi_col if i in hi else row_col
        if num:
            text(d, (x0 - 110, y + sz * 0.06), f'{i + 1:02d}', F('anton', sz * 0.42), AMBER, 'la')
        else:
            d.rounded_rectangle([(x0 - 46) * S, (y + sz * 0.16) * S, (x0 - 30) * S, (y + sz * 0.80) * S], radius=8, fill=AMBER if i not in hi else CREAM)
        text(d, (x0, y), rows[i], f, col, 'la')
        y += sz * lh
    if tag:
        pill(d, tag, 960, min(y + 10, 984), F('osw_bd', 34), NAVY, AMBER, sp=3)
    if note: text(d, (960, 1010), note, F('osw_sb', 28), MUTED, 'ma', 2)
    if foot: tagline(d, foot, 1026, MUTED, 24)
    return img

def grid_card(kicker_s, items, n_show, note=None, seed=5, cols=2):
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    if kicker_s: kicker(d, kicker_s)
    per = (len(items) + 1) // 2 if cols == 2 else len(items)
    bw, bh, gap = 820, 150, 30
    y0 = 250 if len(items) > 6 else 300
    for i, it in enumerate(items[:n_show]):
        c, r = (i // per, i % per) if cols == 2 else (0, i)
        x = 110 + c * (bw + 60); y = y0 + r * (bh + gap)
        last = (i == n_show - 1)
        fill = AMBER if last else NAVY2; outl = CREAM if last else LINE; tc = NAVY if last else CREAM
        d.rounded_rectangle([x * S, y * S, (x + bw) * S, (y + bh) * S], radius=int(22 * S), fill=fill, outline=outl, width=int(3 * S))
        text(d, (x + 40, y + bh / 2 - 4), it, F('anton', min(84, 76 if len(it) > 15 else 84)), tc, 'lm')
    if note: text(d, (960, 1006), note, F('osw_sb', 28), MUTED, 'ma', 2)
    if kicker_s is None: pass
    return img

def photo_card(key, headline=None, lines=(), seed=6, crop=None, step=0, kicker_s=TAG_REAL, url=URL, rot=-1.3, hl_hi=None, size=None, foot=None):
    img = snow(base('paper'), seed, 34, dark=True)
    d = ImageDraw.Draw(img)
    kicker(d, kicker_s, 104, 54, GRAY, 27, sp=2)
    text(d, (1816, 54), url, F('osw_sb', 25), GRAY, 'ra', 1)
    B = 14; rotpad = 20
    if headline:
        hl = headline if isinstance(headline, list) else headline.split('\n')
        hs = min(size or 98, 92 if len(hl) > 1 else (size or 98))
        f, sz = fit('anton', hs, hl, 1620)
        yb = block(d, hl, 960, 106, f, sz, INK, lh=1.03, hi=hl_hi, hi_fill=(170, 60, 30))
        vt, vbot = vbounds(f, hl, 106, 1.03)
        if hl_hi is not None:
            li = max(hl_hi); bb = f.getbbox(hl[li], anchor='la')
            marker(d, 960 - f.getlength(hl[li]) / S / 2, 960 + f.getlength(hl[li]) / S / 2, 106 + li * sz * 1.03 + bb[3] / S + 10, AMBER, 12)
        top = vbot + 40 + rotpad
    else:
        top = 140 + rotpad
    capts = list(lines)[:step] if step else list(lines)
    cap_h = 0
    if capts:
        _, csz = fit('inter_sb', 46, capts, 1680)
        cap_h = len(capts) * csz * 1.34
    bottom_lim = 1040 if not foot else 990
    photo_bottom = bottom_lim - (cap_h + 26 if capts else 0)
    avail = photo_bottom - top
    ph = avail - 2 * B
    w = ph * 16 / 9
    wmax = {0: 1320, 1: 1180, 2: 1080, 3: 1030}.get(len(headline) if headline else 0, 1000)
    if w > wmax: w = wmax; ph = w * 9 / 16
    cy = top + (avail - (ph + 2 * B)) / 2 + (ph + 2 * B) / 2
    paste_photo(img, key, 960, cy, w, rot=rot, crop=crop, border=B)
    d = ImageDraw.Draw(img)
    ycap = cy - (ph + 2 * B) / 2 + 2 * B + ph + 34
    for ln in capts:
        cf, csz = fit('inter_sb', 46, ln, 1680)
        text(d, (960, ycap), ln, cf, INK, 'ma'); ycap += csz * 1.34
    if foot: tagline(d, foot, 1032, GRAY, 25)
    return img

def split_card(lines, key, crop=None, seed=7, rot=1.4, caption=None, kicker_s=TAG_REAL, url=URL, step=None, hi=None, size=112, foot=None, reverse=False):
    img = snow(base('paper'), seed, 34, dark=True)
    d = ImageDraw.Draw(img)
    kicker(d, kicker_s, 104, 58, GRAY, 27, sp=2)
    text(d, (1816, 58), url, F('osw_sb', 25), GRAY, 'ra', 1)
    shown = lines if step is None else lines[:step]
    f, sz = fit('anton', size, lines, 760)
    lh = 1.06; total = len(lines) * sz * lh
    top = 540 - total / 2 + 10
    xl = 104
    if reverse:
        paste_photo(img, key, 1390, 520, 900, rot=rot, crop=crop)
        d = ImageDraw.Draw(img)
    else:
        paste_photo(img, key, 520, 520, 880, rot=-rot, crop=crop)
        d = ImageDraw.Draw(img)
        xl = 1030
    vt, vbot = vbounds(f, shown, top, lh)
    shift = 540 - (vt + vbot) / 2 + 10
    top = top + shift
    yb = block(d, shown, xl, top, f, sz, INK, lh=lh, anchor='l', hi=hi, hi_fill=(170, 60, 30))
    vt, vbot = vbounds(f, shown, top, lh)
    if hi is not None and shown:
        li = max(i for i in hi if i < len(shown))
        bb = f.getbbox(shown[li], anchor='la')
        marker(d, xl, xl + f.getlength(shown[li]) / S, top + li * sz * lh + bb[3] / S + 12, AMBER, 12)
    if caption:
        cff, csz = fit('inter_sb', 42, caption, 780)
        text(d, (xl, vbot + 52), caption, cff, GRAY, 'la')
    if foot: tagline(d, foot, 1030, GRAY, 25)
    return img

def note_card(kicker_s, title, body=(), foot=TAG_BUG, seed=8, stamp_s=None, stamp_col=RED, body_size=54, title_size=150, title_col=INK, hi=None, kicker_bg=RED):
    img = snow(base('paper'), seed, 34, dark=True)
    d = ImageDraw.Draw(img)
    pill(d, kicker_s, 104, 78, F('osw_bd', 32), CREAM, kicker_bg, anchor='l', sp=4)
    tl = title if isinstance(title, list) else title.split('\n')
    f, sz = fit('anton', title_size, tl, 1560)
    ttop = 190
    vt, vbot = vbounds(f, tl, ttop, 1.03)
    yb = block(d, tl, 104, ttop, f, sz, title_col, lh=1.03, anchor='l', hi=hi, hi_fill=(170, 60, 30))
    if hi is not None:
        li = max(hi); bb = f.getbbox(tl[li], anchor='la')
        marker(d, 104, 104 + f.getlength(tl[li]) / S, ttop + li * sz * 1.03 + bb[3] / S + 12, AMBER, 12)
    y = vbot + 54
    for ln in body:
        bf, bsz = fit('inter_sb', body_size, ln, 1600)
        text(d, (104, y), ln, bf, INK, 'la'); y += bsz * 1.34
    if stamp_s: stamp(img, stamp_s, 1620, 250, -7, stamp_col, 58)
    if foot: tagline(d, foot, 1030, GRAY, 25)
    return img

def stat_card(rows, n_show, kicker_s='ROBLOX GAME PAGE  ·  24 DEC 2026', title='THE LIVE PAGE, TODAY', foot='PUBLIC ROBLOX PAGE DATA  ·  ROBLOX APIS  ·  24 DEC 2026', seed=9, note=None):
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    kicker(d, kicker_s)
    text(d, (104, 150), title, *fit('anton', 92, title, 1700), CREAM)[0] if False else None
    f, sz = fit('anton', 92, title, 1700); text(d, (104, 140), title, f, CREAM, 'la')
    y = 310
    for i, row in enumerate(rows[:n_show]):
        lab, val = row[0], row[1]
        last = (i == n_show - 1)
        d.line([(104 * S, (y - 24) * S), (1816 * S, (y - 24) * S)], fill=LINE, width=3)
        text(d, (104, y + 30), lab, F('osw_sb', 60), MUTED if not last else CREAM, 'la', 2)
        text(d, (1816, y - 4), val, F('anton', 132), AMBER if last else CREAM, 'ra')
        y += 180
    if note: text(d, (104, 900), note, F('inter_md', 40), ICE, 'la')
    if foot: tagline(d, foot, 1030, MUTED, 25)
    return img

def ad_recap_card(n_show, seed=10):
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    kicker(d, 'READ THOSE NUMBERS AGAIN')
    cols = [('1,095', 'IMPRESSIONS'), ('17', 'CLICKS'), ('5', 'PLAYS')]
    xs = [350, 960, 1570]
    for i, ((num, lab), x) in enumerate(zip(cols, xs)):
        if i >= n_show: continue
        last = (i == n_show - 1)
        text(d, (x, 330), num, F('anton', 250), AMBER if last else CREAM, 'ma')
        text(d, (x, 640), lab, F('osw_bd', 56), CREAM if last else MUTED, 'ma', 3)
        if i:
            text(d, (x - 305, 400), '→', F('anton', 130), MUTED if not last else ICE, 'ma')
    if n_show >= 4:
        y = 790
        pill(d, '1.6% CLICK RATE', 700, y, F('osw_bd', 44), NAVY, ICE, sp=3)
        pill(d, '4¢ PER PLAY', 1300, y, F('osw_bd', 44), NAVY, AMBER, sp=3)
        text(d, (960, 920), 'It does not pay for anything yet.', F('inter_sb', 52), CREAM, 'ma')
    tagline(d, 'ROBLOX ADS  ·  $0.20 A DAY', 1030, MUTED, 25)
    return img

def icon_card(lines, hi=None, kicker_s='REAL GAME ICON  ·  ROBLOX', seed=11, foot=None):
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    kicker(d, kicker_s)
    ic = realimg('icon').resize((int(700 * S), int(700 * S)), Image.LANCZOS)
    mask = Image.new('L', ic.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, ic.width, ic.height], radius=int(92 * S), fill=255)
    sh = Image.new('RGBA', (ic.width + 160, ic.height + 160), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([80, 80, 80 + ic.width, 80 + ic.height], radius=int(92 * S), fill=(0, 0, 0, 150)); sh = sh.filter(ImageFilter.GaussianBlur(26 * S / 2))
    img.paste(sh, (int(230 * S - 80), int(195 * S - 80 + 14 * S)), sh)
    img.paste(ic, (int(230 * S), int(195 * S)), mask)
    d = ImageDraw.Draw(img)
    f, sz = fit('anton', 126, lines, 900)
    lh = 1.05
    vt, vb = vbounds(f, lines, 0, lh)
    top = 540 - (vb - vt) / 2 - vt
    block(d, lines, 1090, top, f, sz, CREAM, lh=lh, anchor='l', hi=hi)
    if hi is not None:
        li = max(hi); bb = f.getbbox(lines[li], anchor='la')
        marker(d, 1090, 1090 + f.getlength(lines[li]) / S, top + li * sz * lh + bb[3] / S + 12, AMBER, 12)
    if foot: tagline(d, foot, 1030, MUTED, 25)
    return img

def loop_card(seed=12):
    """Heavy rain, gutter, tank: the loop as one line of words with hand-drawn arrows."""
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    kicker(d, 'THE LOOP')
    steps = ['ROLL', 'SMASH', 'COLLECT COINS', 'UPGRADE']
    f = F('anton', 128); xs = [270, 760, 1270, 1620]
    # two rows: ROLL -> SMASH -> COLLECT COINS -> UPGRADE -> back to ROLL
    r1 = steps[:3]; r2 = ['UPGRADE']
    y1, y2 = 400, 720
    for i, s in enumerate(r1):
        text(d, (960 - 0, 0), '', f, CREAM)
    xs1 = [330, 960, 1520]
    for i, s in enumerate(r1):
        last = (i == 2)
        text(d, (xs1[i], y1), s, F('anton', 118 if i != 2 else 100), AMBER if last else CREAM, 'ma')
        if i < 2:
            text(d, ((xs1[i] + xs1[i + 1]) / 2, y1 - 10), '→', F('anton', 120), ICE, 'ma')
    # hand-drawn arrow down from COLLECT COINS to UPGRADE
    pts = [(1610 * S, (y1 + 130) * S), (1660 * S, (y1 + 240) * S), (1540 * S, (y1 + 310) * S), (1400 * S, (y2 + 20) * S), (1345 * S, (y2 + 56) * S)]
    d.line(pts, fill=ICE, width=int(12 * S), joint='curve')
    d.polygon([(1320 * S, (y2 + 76) * S), (1372 * S, (y2 + 30) * S), (1378 * S, (y2 + 104) * S)], fill=ICE)
    text(d, (960, y2), 'UPGRADE', F('anton', 118), AMBER, 'ma')
    # arrow back up from UPGRADE to ROLL
    pts = [(700 * S, (y2 + 70) * S), (560 * S, (y2 + 20) * S), (420 * S, (y1 + 250) * S), (330 * S, (y1 + 170) * S), (330 * S, (y1 + 150) * S)]
    d.line(pts, fill=ICE, width=int(12 * S), joint='curve')
    d.polygon([(330 * S, (y1 + 138) * S), (300 * S, (y1 + 196) * S), (362 * S, (y1 + 192) * S)], fill=ICE)
    text(d, (960, 900), 'the next roll hits harder than the last', F('inter_sb', 50), ICE, 'ma')
    tagline(d, 'DESTROY THE VILLAGE  ·  VERSION 147', 1030, MUTED, 25)
    return img

def roadmap_card(seed=13):
    img = snow(base('navy'), seed, 55)
    d = ImageDraw.Draw(img)
    kicker(d, 'IN THIS VIDEO')
    items = [('01', 'The idea', '0:39'), ('02', 'Building it', '1:37'), ('03', 'Art and 3D models', '2:59'), ('04', 'Launch and Roblox ads', '4:51'), ('05', 'TikTok', '6:00'), ('06', 'How much it made', '6:47'), ('07', 'Was it worth it', '7:40')]
    y = 200
    for num, t, tm in items:
        text(d, (190, y + 10), num, F('anton', 58), AMBER, 'la')
        text(d, (320, y), t, F('anton', 82), CREAM, 'la')
        text(d, (1740, y + 22), tm, F('osw_sb', 52), ICE, 'ra', 1)
        d.line([(190 * S, (y + 112) * S), (1740 * S, (y + 112) * S)], fill=LINE, width=2)
        y += 116
    tagline(d, 'DESTROY THE VILLAGE  ·  VERSION 147  ·  LIVE ON ROBLOX', 1034, MUTED, 24)
    return img

def end_card(seed=14):
    img = snow(base('navy'), seed, 70)
    d = ImageDraw.Draw(img)
    ic = realimg('icon').resize((int(430 * S), int(430 * S)), Image.LANCZOS)
    mask = Image.new('L', ic.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, ic.width, ic.height], radius=int(60 * S), fill=255)
    img.paste(ic, (int(120 * S), int(250 * S)), mask)
    d = ImageDraw.Draw(img)
    kicker(d, 'BLITZ ARCADE  ·  LONG-FORM 01', 610, 190, ICE, 34)
    f, sz = fit('anton', 132, ['DESTROY THE VILLAGE!', 'SNOWBALL RACE'], 1140)
    yb = block(d, ['DESTROY THE VILLAGE!', 'SNOWBALL RACE'], 610, 260, f, sz, CREAM, lh=1.02, anchor='l')
    text(d, (610, yb + 22), 'VERSION 147  ·  LIVE ON ROBLOX', F('osw_bd', 48), AMBER, 'la', 2)
    text(d, (610, yb + 92), URL, F('inter_bd', 56), ICE, 'la')
    # comment prompt box
    d.rounded_rectangle([120 * S, 772 * S, 1800 * S, 974 * S], radius=int(26 * S), fill=AMBER)
    text(d, (960, 792), 'WOULD YOU KEEP GOING?', F('anton', 86), NAVY, 'ma')
    text(d, (960, 902), 'Tell me in the comments.', F('inter_sb', 44), NAVY, 'ma')
    text(d, (960, 1004), 'Narration: AI voice  ·  Images: real Roblox game-page art  ·  Built from the maker\'s facts', F('osw_sb', 27), MUTED, 'ma', 1)
    return img

def bumper_card(text, seed=15):
    img = snow(base('navy'), seed, 50)
    d = ImageDraw.Draw(img)
    pill(d, text, 960, 470, F('osw_bd', 50), NAVY, AMBER, sp=4, padx=50, pady=26)
    return img

def value_card(big, label, sub_rows=(), kicker_s=None, seed=16, note=None, table=False):
    return num_card(big, label, kicker_s=kicker_s, rows=sub_rows, note=note, seed=seed)
