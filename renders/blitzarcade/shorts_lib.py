#!/usr/bin/env python3
"""Shared helpers for the Blitz Arcade ad Shorts: hand-made PIL graphics + numpy audio + ffmpeg pipe."""
import math
import os
import random
import subprocess
import wave

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FONTS_DIR = os.path.join(ROOT, 'fonts')
FF = os.path.abspath(os.path.join(ROOT, '..', '..', 'engine-packages', 'ffm', 'node_modules', 'ffmpeg-static', 'ffmpeg'))

W, H, FPS = 1080, 1920, 30

FONTS = {
    'marker': 'PermanentMarker-Regular.ttf',
    'bangers': 'Bangers-Regular.ttf',
    'anton': 'Anton-Regular.ttf',
    'type': 'SpecialElite-Regular.ttf',
    'hand': 'PatrickHand-Regular.ttf',
    'caveat': 'Caveat[wght].ttf',
    'archivo': 'ArchivoBlack-Regular.ttf',
    'oswald': 'Oswald[wght].ttf',
    'nunito': 'Nunito[wght].ttf',
    'lora': 'Lora[wght].ttf',
    'inter': 'Inter.ttf',
    'mont': 'Montserrat-Bold.ttf',
}
_font_cache = {}


def font(name, size):
    key = (name, int(size))
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(os.path.join(FONTS_DIR, FONTS[name]), int(size))
    return _font_cache[key]


# ---------------------------------------------------------------- easing / misc
def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def lerp(a, b, t):
    return a + (b - a) * t


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def ease_in(t):
    t = clamp(t)
    return t ** 3


def ease_out_back(t, s=1.7):
    t = clamp(t)
    return 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2


def blit(canvas, layer, x, y):
    """alpha_composite layer onto canvas at (x, y), clipped to canvas bounds."""
    x = int(round(x))
    y = int(round(y))
    lw, lh = layer.size
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(canvas.width, x + lw), min(canvas.height, y + lh)
    if x1 <= x0 or y1 <= y0:
        return
    sub = layer.crop((x0 - x, y0 - y, x1 - x, y1 - y))
    canvas.alpha_composite(sub, (x0, y0))


def blit_scaled(canvas, layer, cx, cy, scale=1.0, alpha=1.0):
    """Paste layer centred at (cx, cy) with optional scale + alpha (for pop animations)."""
    if scale != 1.0:
        nw, nh = max(1, int(layer.width * scale)), max(1, int(layer.height * scale))
        layer = layer.resize((nw, nh), Image.BILINEAR)
    if alpha < 0.999:
        layer = layer.copy()
        a = layer.getchannel('A').point(lambda v: int(v * alpha))
        layer.putalpha(a)
    blit(canvas, layer, cx - layer.width / 2, cy - layer.height / 2)


# ---------------------------------------------------------------- text helpers
def wrap_lines(d, text, f, maxw):
    lines = []
    for para in text.split('\n'):
        words = para.split()
        if not words:
            lines.append('')
            continue
        cur = words[0]
        for wd in words[1:]:
            test = cur + ' ' + wd
            if d.textlength(test, font=f) <= maxw:
                cur = test
            else:
                lines.append(cur)
                cur = wd
        lines.append(cur)
    return lines


def draw_lines(d, lines, x, y, f, fill, align='center', gap=6, stroke_width=0, stroke_fill=None):
    asc, desc = f.getmetrics()
    lh = asc + desc
    cy = y
    for ln in lines:
        w = d.textlength(ln, font=f)
        if align == 'center':
            px = x - w / 2
        elif align == 'right':
            px = x - w
        else:
            px = x
        d.text((px, cy), ln, font=f, fill=fill, stroke_width=stroke_width, stroke_fill=stroke_fill)
        cy += lh + gap
    return cy - y - gap


# ---------------------------------------------------------------- paper / tape / marker
def torn_paper(w, h, color, seed=0, edge=9, pad=16, shadow=True, alpha=255, shadow_alpha=0.45):
    w, h = int(w), int(h)
    rng = np.random.default_rng(seed)
    n = max(10, w // 22)
    pts = [(i * w / n, rng.uniform(0, edge)) for i in range(n + 1)]
    m = max(4, h // 40)
    pts += [(w - rng.uniform(0, edge * 0.5), i * h / m) for i in range(1, m + 1)]
    pts += [(i * w / n, h - rng.uniform(0, edge)) for i in range(n, -1, -1)]
    pts += [(rng.uniform(0, edge * 0.5), i * h / m) for i in range(m - 1, 0, -1)]
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    base = np.zeros((h, w, 3), dtype=np.float32)
    base[:] = color
    noise = rng.normal(0, 4.5, (h, w, 1)).astype(np.float32)
    small = rng.normal(0, 1, (max(2, h // 48), max(2, w // 48))).astype(np.float32)
    blotch = np.array(Image.fromarray(small).resize((w, h), Image.BICUBIC))
    base += noise + blotch[..., None] * 4.0
    paper = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    paper.putalpha(mask.point(lambda v: int(v * alpha / 255)))
    out = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    if shadow:
        sm = Image.new('L', (w + 2 * pad, h + 2 * pad), 0)
        sm.paste(mask, (pad + 5, pad + 7))
        sm = sm.filter(ImageFilter.GaussianBlur(5))
        sh = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
        sh.putalpha(sm.point(lambda v: int(v * shadow_alpha)))
        out = Image.alpha_composite(out, sh)
    out.alpha_composite(paper, (pad, pad))
    return out, pad


def tape(w, h, color=(238, 222, 170), alpha=155, seed=0):
    rng = random.Random(seed)
    pad = 3
    W_, H_ = int(w) + 2 * pad, int(h) + 2 * pad
    mask = Image.new('L', (W_, H_), 0)
    d = ImageDraw.Draw(mask)
    pts = [(pad + rng.uniform(0, 5), pad), (pad + w - rng.uniform(0, 5), pad),
           (pad + w - rng.uniform(0, 5), pad + h), (pad + rng.uniform(0, 5), pad + h)]
    d.polygon(pts, fill=255)
    xs = np.arange(W_)
    a = np.full((H_, W_), float(alpha), dtype=np.float32)
    a *= (0.84 + 0.16 * np.sin(xs * 0.85))[None, :]
    arr = np.zeros((H_, W_, 4), dtype=np.uint8)
    arr[..., :3] = color
    arr[..., 3] = np.clip(a * (np.array(mask) / 255.0), 0, 255).astype(np.uint8)
    return Image.fromarray(arr, 'RGBA')


def highlight(w, h, color=(255, 211, 61), alpha=210, seed=0):
    """Marker swipe: rough rounded bar with dry streaks."""
    w, h = int(w), int(h)
    rng = np.random.default_rng(seed)
    pad = 6
    W_, H_ = w + 2 * pad, h + 2 * pad
    layer = Image.new('RGBA', (W_, H_), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([pad, pad + 2, pad + w, pad + h - 2], radius=max(6, h // 3), fill=color + (alpha,))
    arr = np.array(layer).astype(np.float32)
    xs = np.arange(W_)
    streak = 0.78 + 0.22 * np.sin(xs * 0.55 + rng.uniform(0, 3)) * np.sin(xs * 0.13 + 1.0)
    arr[..., 3] *= streak[None, :]
    # dry specks
    specks = rng.random((H_, W_)) < 0.035
    arr[..., 3][specks] *= 0.35
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')


def stamp_layer(text, color, size, font_name='archivo', border=7, pad_x=26, pad_y=14, seed=0, angle=0.0, alpha=235):
    f = font(font_name, size)
    tmp = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    bb = tmp.textbbox((0, 0), text, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    w, h = tw + pad_x * 2, th + pad_y * 2
    layer = Image.new('RGBA', (w + 16, h + 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([8, 8, 8 + w, 8 + h], radius=14, outline=color + (alpha,), width=border)
    d.text((8 + pad_x - bb[0], 8 + pad_y - bb[1]), text, font=f, fill=color + (alpha,))
    # rubber-stamp erosion
    rng = np.random.default_rng(seed)
    arr = np.array(layer).astype(np.float32)
    holes = rng.random((layer.height, layer.width)) < 0.09
    arr[..., 3][holes] *= 0.25
    layer = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    if angle:
        layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
    return layer


def text_card(text, font_name, size, color, maxw, paper_color, seed=0, hl_lines=(), hl_color=(255, 211, 61),
              align='center', pad_x=40, pad_y=30, rot=0.0, stroke=0, stroke_fill=None, gap=6, edge=9,
              line_spacing=None, alpha=255):
    """Torn paper note with wrapped marker text and optional highlighter swipes. Returns (layer, pad)."""
    f = font(font_name, size)
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lines = wrap_lines(d0, text, f, maxw - pad_x * 2)
    asc, desc = f.getmetrics()
    lh = asc + desc
    if line_spacing is not None:
        lh = line_spacing
    tw = max(d0.textlength(ln, font=f) for ln in lines)
    th = lh * len(lines) + gap * (len(lines) - 1)
    w = int(max(maxw, tw + pad_x * 2))
    h = int(th + pad_y * 2)
    paper, pad = torn_paper(w, h, paper_color, seed=seed, edge=edge, alpha=alpha)
    layer = Image.new('RGBA', paper.size, (0, 0, 0, 0))
    layer.alpha_composite(paper)
    d = ImageDraw.Draw(layer)
    cy = pad + pad_y
    for i, ln in enumerate(lines):
        lw = d.textlength(ln, font=f)
        if align == 'center':
            px = pad + w / 2 - lw / 2
        elif align == 'right':
            px = pad + w - pad_x - lw
        else:
            px = pad + pad_x
        if i in hl_lines:
            hw = int(lw + 26)
            hh = int(lh * 0.66)
            hl = highlight(hw, hh, color=hl_color, seed=seed * 7 + i)
            layer.alpha_composite(hl, (int(px - 13 - 6), int(cy + lh * 0.52 - hh / 2 - 6)))
            d = ImageDraw.Draw(layer)
        d.text((px, cy), ln, font=f, fill=color, stroke_width=stroke, stroke_fill=stroke_fill)
        cy += lh + gap
    if rot:
        layer = layer.rotate(rot, resample=Image.BICUBIC, expand=True)
    return layer, pad


# ---------------------------------------------------------------- hand-drawn doodles
def doodle_arrow(length=150, color=(27, 20, 12), width=9, seed=0, curve=0.25, head=34):
    rng = random.Random(seed)
    pad = 20
    w, h = length + pad * 2, int(length * abs(curve)) + head + pad * 2
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = []
    n = 14
    for i in range(n + 1):
        t = i / n
        x = pad + t * length
        y = pad + head + math.sin(t * math.pi) * length * curve * 0.5 + rng.uniform(-1.5, 1.5)
        pts.append((x, y))
    d.line(pts, fill=color, width=width, joint='curve')
    ex, ey = pts[-1]
    d.line([(ex - head * 0.75, ey - head * 0.75), (ex, ey), (ex - head * 0.85, ey + head * 0.55)], fill=color, width=width, joint='curve')
    return layer


def doodle_underline(w, color=(217, 74, 43), width=10, seed=0):
    rng = random.Random(seed)
    h = 34
    layer = Image.new('RGBA', (int(w) + 20, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = []
    n = 20
    for i in range(n + 1):
        t = i / n
        pts.append((10 + t * w, h / 2 + math.sin(t * 9 + seed) * 4 + rng.uniform(-1.5, 1.5)))
    d.line(pts, fill=color, width=width, joint='curve')
    return layer


def doodle_circle(w, h, color=(200, 40, 34), width=8, seed=0):
    rng = random.Random(seed)
    pad = 14
    layer = Image.new('RGBA', (int(w) + pad * 2, int(h) + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = []
    n = 46
    for i in range(n + 2):
        a = -0.4 + (i / n) * (2 * math.pi + 0.35)
        rx = w / 2 + rng.uniform(-3, 3)
        ry = h / 2 + rng.uniform(-3, 3)
        pts.append((pad + w / 2 + math.cos(a) * rx, pad + h / 2 + math.sin(a) * ry))
    d.line(pts, fill=color, width=width, joint='curve')
    return layer


def doodle_star(size=70, color=(255, 211, 61), outline=(27, 20, 12), seed=0):
    rng = random.Random(seed)
    layer = Image.new('RGBA', (size + 20, size + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx = cy = size / 2 + 10
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        r = size * (0.5 if i % 2 == 0 else 0.22) + rng.uniform(-2, 2)
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    d.polygon(pts, fill=color, outline=outline)
    d.line(pts + [pts[0]], fill=outline, width=5, joint='curve')
    return layer


def doodle_loaf(size=110, seed=0):
    """Hand-drawn loaf of bread."""
    layer = Image.new('RGBA', (size + 20, int(size * 0.72) + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    w, h = size, int(size * 0.62)
    x0, y0 = 10, 10
    ink = (27, 20, 12)
    d.rounded_rectangle([x0, y0 + h * 0.18, x0 + w, y0 + h], radius=int(h * 0.42), fill=(196, 132, 66), outline=ink, width=6)
    for i in range(3):
        sx = x0 + w * (0.26 + 0.22 * i)
        d.line([(sx - w * 0.07, y0 + h * 0.34), (sx + w * 0.07, y0 + h * 0.72)], fill=ink, width=5)
    return layer


def doodle_fish(size=130, seed=0):
    """Hand-drawn fish."""
    layer = Image.new('RGBA', (size + 20, int(size * 0.62) + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    w, h = size, int(size * 0.5)
    x0, y0 = 10, 10
    ink = (27, 20, 12)
    body = [(x0 + w * 0.08, y0 + h * 0.5), (x0 + w * 0.34, y0 + h * 0.12), (x0 + w * 0.68, y0 + h * 0.2),
            (x0 + w * 0.86, y0 + h * 0.5), (x0 + w * 0.68, y0 + h * 0.8), (x0 + w * 0.34, y0 + h * 0.88)]
    d.polygon(body, fill=(86, 150, 160), outline=ink)
    d.line(body + [body[0]], fill=ink, width=6, joint='curve')
    d.polygon([(x0 + w * 0.84, y0 + h * 0.5), (x0 + w, y0 + h * 0.18), (x0 + w * 0.97, y0 + h * 0.5), (x0 + w, y0 + h * 0.82)], fill=(86, 150, 160), outline=ink)
    d.line([(x0 + w * 0.84, y0 + h * 0.5), (x0 + w, y0 + h * 0.18), (x0 + w * 0.97, y0 + h * 0.5), (x0 + w, y0 + h * 0.82), (x0 + w * 0.84, y0 + h * 0.5)], fill=ink, width=6, joint='curve')
    d.ellipse([x0 + w * 0.22, y0 + h * 0.4, x0 + w * 0.3, y0 + h * 0.52], fill=ink)
    return layer


def doodle_basket(size=86, seed=0):
    """Hand-drawn basket."""
    layer = Image.new('RGBA', (size + 16, size + 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ink = (27, 20, 12)
    x0, y0, w, h = 8, 8, size, size
    d.arc([x0 + w * 0.18, y0 + h * 0.04, x0 + w * 0.82, y0 + h * 0.62], 180, 360, fill=ink, width=6)
    d.polygon([(x0 + w * 0.1, y0 + h * 0.34), (x0 + w * 0.9, y0 + h * 0.34), (x0 + w * 0.78, y0 + h * 0.94), (x0 + w * 0.22, y0 + h * 0.94)],
              fill=(206, 152, 82), outline=ink)
    d.line([(x0 + w * 0.1, y0 + h * 0.34), (x0 + w * 0.9, y0 + h * 0.34), (x0 + w * 0.78, y0 + h * 0.94), (x0 + w * 0.22, y0 + h * 0.94), (x0 + w * 0.1, y0 + h * 0.34)], fill=ink, width=6, joint='curve')
    for i in range(1, 4):
        yy = y0 + h * (0.34 + 0.15 * i)
        d.line([(x0 + w * (0.14 + 0.02 * i), yy), (x0 + w * (0.86 - 0.02 * i), yy)], fill=ink, width=4)
    for i in range(1, 4):
        xx = x0 + w * (0.2 + 0.15 * i)
        d.line([(xx, y0 + h * 0.38), (xx + (xx - (x0 + w * 0.5)) * -0.18, y0 + h * 0.9)], fill=ink, width=4)
    return layer


def doodle_book(w=260, h=200, seed=0, torn=False):
    """Open book doodle, optionally with a torn-out last page."""
    layer = Image.new('RGBA', (w + 40, h + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ink = (27, 20, 12)
    x0, y0 = 20, 20
    # pages
    d.polygon([(x0, y0 + h * 0.16), (x0 + w * 0.48, y0 + h * 0.06), (x0 + w * 0.48, y0 + h * 0.9), (x0, y0 + h)], fill=(244, 234, 210), outline=ink)
    d.polygon([(x0 + w * 0.52, y0 + h * 0.06), (x0 + w, y0 + h * 0.16), (x0 + w, y0 + h), (x0 + w * 0.52, y0 + h * 0.9)], fill=(236, 224, 196), outline=ink)
    d.line([(x0, y0 + h * 0.16), (x0 + w * 0.48, y0 + h * 0.06), (x0 + w * 0.52, y0 + h * 0.06), (x0 + w, y0 + h * 0.16)], fill=ink, width=7, joint='curve')
    d.line([(x0 + w * 0.5, y0 + h * 0.06), (x0 + w * 0.5, y0 + h * 0.9)], fill=ink, width=6)
    d.line([(x0, y0 + h * 0.16), (x0, y0 + h), (x0 + w * 0.48, y0 + h * 0.9)], fill=ink, width=6, joint='curve')
    d.line([(x0 + w, y0 + h * 0.16), (x0 + w, y0 + h), (x0 + w * 0.52, y0 + h * 0.9)], fill=ink, width=6, joint='curve')
    # text lines
    for side in (0, 1):
        for i in range(5):
            yy = y0 + h * (0.28 + 0.11 * i)
            xa = x0 + w * (0.08 + 0.5 * side)
            xb = xa + w * 0.34
            if torn and side == 1 and i >= 3:
                continue
            d.line([(xa, yy + 6 * side), (xb, yy - 4 + 6 * side)], fill=(90, 80, 66), width=4)
    if torn:
        # torn stub on the right page
        d.line([(x0 + w * 0.52, y0 + h * 0.62), (x0 + w * 0.62, y0 + h * 0.58), (x0 + w * 0.7, y0 + h * 0.66), (x0 + w * 0.82, y0 + h * 0.6), (x0 + w, y0 + h * 0.68)], fill=(180, 40, 34), width=6, joint='curve')
    return layer


def doodle_phone(size=120, color=(200, 40, 34), seed=0):
    layer = Image.new('RGBA', (size + 20, size + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ink = (27, 20, 12)
    x0, y0, w, h = 10, 10, size, size
    d.rounded_rectangle([x0 + w * 0.2, y0 + h * 0.08, x0 + w * 0.8, y0 + h * 0.92], radius=int(w * 0.12), fill=color, outline=ink, width=6)
    d.rounded_rectangle([x0 + w * 0.28, y0 + h * 0.18, x0 + w * 0.72, y0 + h * 0.72], radius=8, fill=(244, 234, 210), outline=ink, width=4)
    d.ellipse([x0 + w * 0.44, y0 + h * 0.78, x0 + w * 0.56, y0 + h * 0.86], fill=ink)
    return layer


def doodle_bell(size=110, color=(242, 201, 76), seed=0):
    layer = Image.new('RGBA', (size + 20, size + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ink = (27, 20, 12)
    x0, y0, w, h = 10, 10, size, size
    d.pieslice([x0 + w * 0.16, y0 + h * 0.12, x0 + w * 0.84, y0 + h * 0.9], 180, 360, fill=color, outline=ink, width=6)
    d.rectangle([x0 + w * 0.16, y0 + h * 0.5, x0 + w * 0.84, y0 + h * 0.76], fill=color, outline=ink, width=6)
    d.ellipse([x0 + w * 0.42, y0 + h * 0.76, x0 + w * 0.58, y0 + h * 0.9], fill=color, outline=ink, width=5)
    d.ellipse([x0 + w * 0.44, y0 + h * 0.02, x0 + w * 0.56, y0 + h * 0.14], fill=ink)
    return layer


# ---------------------------------------------------------------- photo panel
_panel_cache = {}


def panel_overlay(pw, ph, seed=0, border=12, paper=(247, 240, 224), pad=28, tape_color=(238, 222, 170), tape_alpha=160):
    key = (pw, ph, seed, border, paper, pad, tape_color, tape_alpha)
    if key in _panel_cache:
        return _panel_cache[key]
    w, h = pw + 2 * border, ph + 2 * border
    frame, fpad = torn_paper(w, h, paper, seed=seed, edge=5, pad=pad, shadow_alpha=0.5)
    # punch the photo hole
    hole = Image.new('L', frame.size, 255)
    hd = ImageDraw.Draw(hole)
    hd.rectangle([pad + border, pad + border, pad + border + pw - 1, pad + border + ph - 1], fill=0)
    frame.putalpha(ImageChops.multiply(frame.getchannel('A'), hole))
    d = ImageDraw.Draw(frame)
    d.rectangle([pad + border - 2, pad + border - 2, pad + border + pw + 1, pad + border + ph + 1], outline=(27, 20, 12, 255), width=3)
    # tape strips on the corners
    tw, th = 128, 40
    for i, (cx, cy, ang) in enumerate([(pad + 10, pad + 12, -38), (pad + w - 10, pad + 12, 38),
                                       (pad + 10, pad + h - 12, 38), (pad + w - 10, pad + h - 12, -38)]):
        tp = tape(tw, th, color=tape_color, alpha=tape_alpha, seed=seed * 11 + i).rotate(ang, resample=Image.BICUBIC, expand=True)
        blit(frame, tp, cx - tp.width / 2, cy - tp.height / 2)
    _panel_cache[key] = frame
    return frame


def make_panel(src, crop, pw, ph, angle=0.0, seed=0, border=12, paper=(247, 240, 224), pad=28,
               tape_color=(238, 222, 170), tape_alpha=160, grade=None):
    """Crop src at (cx, cy, cw) [16:9], resize to pw x ph, mount on torn paper with tape, rotate."""
    cx, cy, cw = crop
    ch = cw * 9.0 / 16.0
    sw, sh = src.size
    cw = min(cw, sw)
    ch = min(ch, sh)
    x0 = clamp(cx - cw / 2, 0, sw - cw)
    y0 = clamp(cy - ch / 2, 0, sh - ch)
    photo = src.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((pw, ph), Image.LANCZOS)
    if grade:
        photo = ImageEnhance.Contrast(photo).enhance(grade[0])
        photo = ImageEnhance.Color(photo).enhance(grade[1])
    frame = panel_overlay(pw, ph, seed=seed, border=border, paper=paper, pad=pad, tape_color=tape_color, tape_alpha=tape_alpha)
    base = frame.copy()
    base.alpha_composite(photo.convert('RGBA'), (pad + border, pad + border))
    if angle:
        base = base.rotate(angle, resample=Image.BICUBIC, expand=True)
    return base


# ---------------------------------------------------------------- grain
_grain_tiles = None


def grain_tiles(n=30, sigma=7.0):
    global _grain_tiles
    if _grain_tiles is None:
        rng = np.random.default_rng(1234)
        _grain_tiles = []
        for _ in range(n):
            arr = np.clip(rng.normal(128, sigma, (H, W, 3)), 0, 255).astype(np.uint8)
            _grain_tiles.append(Image.fromarray(arr, 'RGB'))
    return _grain_tiles


def finish_frame(frame, f, flicker=0.022, weave=2):
    """Add per-frame grain, old-film brightness flicker and 2 px gate weave so no two frames match."""
    tiles = grain_tiles()
    tile = tiles[f % len(tiles)]
    blk = f // len(tiles)
    if blk:
        tile = ImageChops.offset(tile, (blk * 37) % W, (blk * 53) % H)
    out = ImageChops.add(frame.convert('RGB'), tile, 1.0, -128)
    if flicker:
        seq = 2.0 * ((f * 0.61803398875) % 1.0) - 1.0
        out = ImageEnhance.Brightness(out).enhance(1.0 + flicker * seq)
    if weave:
        dx = int(round(weave * (2.0 * ((f * 0.7548776662) % 1.0) - 1.0)))
        dy = int(round(weave * (2.0 * ((f * 0.5698402910) % 1.0) - 1.0)))
        out = ImageChops.offset(out, dx, dy)
    return out


# ---------------------------------------------------------------- audio
SR = 48000


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12.0)


def adsr(n, a=0.005, d=0.08, s=0.65, r=0.05):
    env = np.ones(n, dtype=np.float32)
    na = min(n, max(1, int(a * SR)))
    env[:na] = np.linspace(0, 1, na, dtype=np.float32)
    nd = min(n - na, max(1, int(d * SR)))
    if nd > 0:
        env[na:na + nd] = np.linspace(1, s, nd, dtype=np.float32)
    env[na + nd:] = s
    nr = min(n, max(1, int(r * SR)))
    env[-nr:] *= np.linspace(1, 0, nr, dtype=np.float32)
    return env


def osc(freq, dur, wave='sine', detune=0.0, vibrato=0.0, vib_rate=5.5):
    n = max(1, int(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = freq * (1 + detune)
    if vibrato:
        f = f * (1 + vibrato * np.sin(2 * np.pi * vib_rate * t))
    ph = 2 * np.pi * np.cumsum(np.full(n, f, dtype=np.float32)) / SR
    if wave == 'sine':
        return np.sin(ph).astype(np.float32)
    if wave == 'tri':
        return (2 / np.pi * np.arcsin(np.sin(ph))).astype(np.float32)
    if wave == 'saw':
        return (2 * ((ph / (2 * np.pi)) % 1) - 1).astype(np.float32)
    if wave == 'square':
        return np.sign(np.sin(ph)).astype(np.float32)
    if wave == 'soft':
        return (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.16 * np.sin(3 * ph)).astype(np.float32)
    raise ValueError(wave)


def noise(dur, seed=0):
    rng = np.random.default_rng(seed)
    return rng.standard_normal(max(1, int(dur * SR))).astype(np.float32)


def fft_filter(x, lo=None, hi=None, order=2):
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1.0 / SR)
    Hf = np.ones_like(f)
    if hi:
        Hf *= 1.0 / np.sqrt(1.0 + (f / hi) ** (2 * order))
    if lo:
        Hf *= 1.0 - 1.0 / np.sqrt(1.0 + (f / lo) ** (2 * order))
    return np.fft.irfft(X * Hf, n).astype(np.float32)


def reverb(x, decay=1.2, mix=0.22, seed=3, hi=5000):
    rng = np.random.default_rng(seed)
    n_ir = int(decay * 1.6 * SR)
    t = np.arange(n_ir, dtype=np.float32) / SR
    ir = rng.standard_normal(n_ir).astype(np.float32) * np.exp(-t / (decay * 0.35))
    ir = fft_filter(ir, hi=hi, order=1)
    ir[:int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    n = len(x) + n_ir - 1
    nfft = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(x)]
    return (x * (1 - mix) + y * mix).astype(np.float32)


class Track:
    def __init__(self, dur):
        self.dur = dur
        self.n = int(dur * SR)
        self.buf = np.zeros((self.n, 2), dtype=np.float32)

    def add(self, sig, t, gain=1.0, pan=0.0):
        i = int(t * SR)
        if i >= self.n:
            return
        if i < 0:
            sig = sig[-i:]
            i = 0
        m = min(len(sig), self.n - i)
        if m <= 0:
            return
        l = math.cos((pan + 1) * math.pi / 4) * gain
        r = math.sin((pan + 1) * math.pi / 4) * gain
        self.buf[i:i + m, 0] += sig[:m] * l
        self.buf[i:i + m, 1] += sig[:m] * r

    def add_stereo(self, buf, t=0.0, gain=1.0):
        i = int(t * SR)
        m = min(len(buf), self.n - i)
        if m > 0:
            self.buf[i:i + m] += buf[:m] * gain


def load_wav_mono(path):
    with wave.open(path, 'rb') as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, path
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return data


def load_wav_stereo(path):
    with wave.open(path, 'rb') as w:
        assert w.getframerate() == SR and w.getnchannels() == 2 and w.getsampwidth() == 2, path
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return data.reshape(-1, 2)


def write_wav(path, buf):
    buf = np.clip(buf, -1.0, 1.0)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def moving_avg(x, win):
    win = max(1, int(win))
    if win <= 1:
        return x
    cs = np.cumsum(np.concatenate([[0.0], x.astype(np.float64)]))
    out = (cs[win:] - cs[:-win]) / win
    pad = np.full(win - 1, out[0] if len(out) else 0.0)
    return np.concatenate([pad, out]).astype(np.float32)[:len(x)]


def duck(music, vo, depth=0.55, win=0.06, smooth=0.14):
    env = np.abs(vo).max(axis=1)
    env = moving_avg(env, win * SR)
    env = np.clip(env * 7.0, 0, 1)
    g = moving_avg(env, smooth * SR)
    gain = 1.0 - depth * g
    return music * gain[:, None]


def master(buf, peak=0.94, drive=1.15):
    buf = buf - np.mean(buf, axis=0, keepdims=True)
    mx = float(np.max(np.abs(buf))) + 1e-9
    buf = buf / mx * 1.05
    buf = np.tanh(buf * drive) / np.tanh(drive)
    mx = float(np.max(np.abs(buf))) + 1e-9
    return (buf / mx * peak).astype(np.float32)


def encode_video(frames_iter, audio_path, out_path, total_frames, crf=22, preset='medium'):
    cmd = [FF, '-y', '-hide_banner', '-loglevel', 'error',
           '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-i', audio_path,
           '-c:v', 'libx264', '-preset', preset, '-crf', str(crf), '-maxrate', '7M', '-bufsize', '14M', '-pix_fmt', 'yuv420p',
           '-profile:v', 'high', '-level', '4.1', '-g', '60', '-bf', '2',
           '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), '-ac', '2',
           '-movflags', '+faststart', '-t', f'{total_frames / FPS:.3f}', out_path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = 0
    try:
        for fr in frames_iter:
            p.stdin.write(fr.tobytes())
            n += 1
    finally:
        p.stdin.close()
        rc = p.wait()
    if rc != 0:
        raise RuntimeError(f'ffmpeg failed rc={rc}')
    return n


# ---------------------------------------------------------------- SFX
def sfx_whoosh(dur=0.28, seed=0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    x = noise(dur, seed)
    lo = fft_filter(x, lo=300, hi=1200, order=2)
    hi = fft_filter(x, lo=1500, hi=6000, order=2)
    u = t / dur
    y = lo * (1 - u) + hi * u
    env = np.sin(np.pi * u) ** 1.5
    return (y * env).astype(np.float32)


def sfx_pop(freq=520, dur=0.12):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = freq * (1 - 0.5 * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 28)).astype(np.float32)


def sfx_cash():
    out = np.zeros(int(0.55 * SR), dtype=np.float32)
    for i, (f, dt) in enumerate([(1568, 0.0), (2093, 0.07), (2637, 0.14)]):
        n = int(0.4 * SR)
        t = np.arange(n, dtype=np.float32) / SR
        s = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 11)
        j = int(dt * SR)
        m = min(n, len(out) - j)
        out[j:j + m] += s[:m] * 0.5
    n = int(0.12 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    out[:n] += fft_filter(noise(0.12, 5), lo=3000, hi=9000, order=2) * np.exp(-t * 30) * 0.35
    return out


def sfx_thud():
    n = int(0.25 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    s = np.sin(2 * np.pi * (90 * np.exp(-t * 8) + 45) * t) * np.exp(-t * 18)
    s += fft_filter(noise(0.25, 9), hi=900, order=2) * np.exp(-t * 35) * 0.5
    return s.astype(np.float32)


def sfx_clank(freq=1400, seed=0):
    n = int(0.22 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    s = np.sin(2 * np.pi * freq * t) * np.exp(-t * 30) + 0.5 * np.sin(2 * np.pi * freq * 1.47 * t) * np.exp(-t * 38)
    s += fft_filter(noise(0.22, seed), lo=2000, hi=8000, order=2) * np.exp(-t * 60) * 0.6
    return s.astype(np.float32)


def sfx_trombone(notes=((233, 0.0, 0.22), (207, 0.24, 0.22), (185, 0.48, 0.5)), vib=0.012):
    total = sum(d for _, _, d in notes) + 0.2
    out = np.zeros(int(total * SR), dtype=np.float32)
    for f, t0, d in notes:
        s = osc(f, d, 'saw', vibrato=vib, vib_rate=6.0)
        s = fft_filter(s, hi=1100, order=2) * adsr(len(s), 0.02, 0.05, 0.8, 0.08)
        i = int(t0 * SR)
        m = min(len(s), len(out) - i)
        out[i:i + m] += s[:m]
    return out


def sfx_fanfare():
    out = np.zeros(int(1.6 * SR), dtype=np.float32)
    for i, m in enumerate([72, 76, 79, 84]):
        s = osc(midi(m), 0.35, 'soft') * adsr(int(0.35 * SR), 0.005, 0.08, 0.5, 0.15)
        j = int(i * 0.11 * SR)
        out[j:j + len(s)] += s * 0.5
    for m in [60, 64, 67, 72]:
        s = osc(midi(m), 1.1, 'soft') * adsr(int(1.1 * SR), 0.01, 0.2, 0.5, 0.4)
        j = int(0.44 * SR)
        mm = min(len(s), len(out) - j)
        out[j:j + mm] += s[:mm] * 0.28
    return out


def sfx_phone_ring(dur=0.75):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # old rotary/desk phone trill: two tones, 20 Hz bell modulation, two bursts
    car = np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)
    trill = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * t))
    env = np.zeros(n, dtype=np.float32)
    for (a, b) in [(0.0, 0.32), (0.42, 0.74)]:
        i0, i1 = int(a * SR), min(n, int(b * SR))
        seg = np.ones(i1 - i0, dtype=np.float32)
        k = int(0.01 * SR)
        seg[:k] = np.linspace(0, 1, k)
        seg[-k:] = np.linspace(1, 0, k)
        env[i0:i1] = seg
    return (car * trill * env * 0.5).astype(np.float32)


def sfx_bell(freq=1318.5, dur=0.9):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 2.01 * t) + 0.25 * np.sin(2 * np.pi * freq * 2.98 * t)
    return (s * np.exp(-t * 5.0) * 0.5).astype(np.float32)


def sfx_click(seed=0):
    n = int(0.09 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    s = fft_filter(noise(0.09, seed), lo=1200, hi=5000, order=2) * np.exp(-t * 70)
    s += np.sin(2 * np.pi * 220 * t) * np.exp(-t * 45) * 0.6
    return s.astype(np.float32)


def sfx_paper(dur=0.3, seed=0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    x = fft_filter(noise(dur, seed), lo=1500, hi=7000, order=2)
    env = np.abs(np.sin(2 * np.pi * 9 * t)) * np.exp(-t * 6)
    return (x * env * 0.6).astype(np.float32)


def sfx_heartbeat():
    out = np.zeros(int(0.7 * SR), dtype=np.float32)
    for dt, g in [(0.0, 1.0), (0.24, 0.75)]:
        n = int(0.22 * SR)
        t = np.arange(n, dtype=np.float32) / SR
        s = np.sin(2 * np.pi * (55 + 25 * np.exp(-t * 30)) * t) * np.exp(-t * 16)
        j = int(dt * SR)
        out[j:j + n] += s * g
    return out


def sfx_chime(freq=1046.5, dur=1.2):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 2 * t)
    return (s * np.exp(-t * 4.5) * 0.5).astype(np.float32)
