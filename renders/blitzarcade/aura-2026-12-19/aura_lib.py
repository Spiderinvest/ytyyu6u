#!/usr/bin/env python3
"""Shared builder for the Blitz Arcade "aura moment" Shorts (2160x3840, 30 fps).

Vertical hype-montage edit: full-width 16:9 real gameplay panel, punch-in zooms on the beat,
freeze frame at the peak, slow-mo, white flash, counting AURA points overlay that ends in
AURA FARMING / AURA LOST, beat-driven synth track with game-hit SFX, small plain verse line
on the end card.
"""
import math
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ARCADE = os.path.dirname(HERE)
sys.path.insert(0, ARCADE)
from shorts_lib import *  # noqa: F401,F403
import shorts_lib as SL

W, H, FPS = 2160, 3840, 30
PANEL_Y, PANEL_H = 1215, 1215
FF = SL.FF

INK = (16, 14, 20)
WHITE = (255, 252, 244)
YELLOW = (255, 214, 64)
RED = (232, 46, 42)
GREEN = (70, 232, 130)
ORANGE = (255, 126, 36)
CYAN = (86, 220, 255)
PINK = (255, 86, 170)

_fc = {}


def F(name, size):
    key = (name, int(size))
    if key not in _fc:
        fn = {'anton': 'Anton-Regular.ttf', 'archivo': 'ArchivoBlack-Regular.ttf', 'inter': 'Inter.ttf',
              'marker': 'PermanentMarker-Regular.ttf', 'mont': 'Montserrat-Bold.ttf', 'bangers': 'Bangers-Regular.ttf'}[name]
        _fc[key] = ImageFont.truetype(os.path.join(SL.FONTS_DIR, fn), int(size))
    return _fc[key]


# ------------------------------------------------------------------ text layers
def text_layer(lines, font='anton', size=180, fill=WHITE, stroke=0, stroke_fill=INK, line_gap=1.02,
               hl=(), hl_fill=YELLOW, shadow=True, colors=None, pad=40):
    """Centered multi-line text on a transparent RGBA layer."""
    if isinstance(lines, str):
        lines = lines.split('\n')
    f = F(font, size)
    d0 = ImageDraw.Draw(Image.new('RGBA', (8, 8)))
    ws, hs = [], []
    for ln in lines:
        bb = d0.textbbox((0, 0), ln if ln else ' ', font=f, stroke_width=stroke)
        ws.append(bb[2] - bb[0])
        hs.append(bb[3] - bb[1])
    asc, desc = f.getmetrics()
    lh = int((asc + desc) * line_gap)
    tw = max(ws) + stroke * 2
    th = lh * (len(lines) - 1) + int((asc + desc)) + stroke * 2
    layer = Image.new('RGBA', (tw + pad * 2, th + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i, ln in enumerate(lines):
        if not ln:
            continue
        y = pad + stroke + i * lh
        w = d.textlength(ln, font=f)
        x = pad + (tw - w) / 2
        col = (colors[i] if colors and i < len(colors) and colors[i] else (hl_fill if i in hl else fill))
        if shadow:
            sh = Image.new('RGBA', layer.size, (0, 0, 0, 0))
            ImageDraw.Draw(sh).text((x + max(4, size // 26), y + max(6, size // 20)), ln, font=f, fill=(0, 0, 0, 150),
                                    stroke_width=stroke, stroke_fill=(0, 0, 0, 150))
            layer.alpha_composite(sh)
            d = ImageDraw.Draw(layer)
        d.text((x, y), ln, font=f, fill=col, stroke_width=stroke, stroke_fill=stroke_fill)
    bb = layer.getbbox()
    return layer.crop(bb) if bb else layer


def round_rect_layer(w, h, radius, fill, outline=None, outline_w=0, alpha=255):
    layer = Image.new('RGBA', (int(w), int(h)), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    fill4 = tuple(fill) + ((alpha,) if len(fill) == 3 else ())
    if outline:
        d.rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=fill4, outline=tuple(outline) + (255,), width=outline_w)
    else:
        d.rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=fill4)
    return layer


# ------------------------------------------------------------------ source frames
class Src:
    def __init__(self, d, prefix='f_', digits=4, ext='jpg', offset=0):
        self.d = d
        self.files = sorted(x for x in os.listdir(d) if x.startswith(prefix) and x.endswith('.' + ext))
        self.digits, self.ext, self.offset = digits, ext, offset
        self.cache = {}
        im = Image.open(os.path.join(d, self.files[0]))
        self.w, self.h = im.size

    def __len__(self):
        return len(self.files)

    def _raw(self, i):
        i = max(0, min(len(self.files) - 1, i))
        if i not in self.cache:
            if len(self.cache) > 7:
                self.cache.pop(next(iter(self.cache)))
            self.cache[i] = Image.open(os.path.join(self.d, self.files[i])).convert('RGB')
        return self.cache[i]

    def get(self, x):
        x = max(0.0, min(float(x), len(self.files) - 1.0))
        i0 = int(math.floor(x))
        fr = x - i0
        a = self._raw(i0)
        if fr < 0.03 or i0 + 1 >= len(self.files):
            return a
        return Image.blend(a, self._raw(i0 + 1), fr)


def shot_srcpos(shot, u):
    """Source frame index at u seconds into the shot, integrating speed segments."""
    segs = shot.get('segs') or [(shot['dur'], shot.get('speed', 1.0))]
    if shot.get('kind') == 'freeze':
        return float(shot['src0'])
    acc = 0.0
    pos = float(shot['src0'])
    rem = u * FPS
    for (dur, speed) in segs:
        seg_frames = dur * FPS
        take = min(rem, seg_frames)
        pos += take * speed
        rem -= take
        acc += take
        if rem <= 1e-9:
            return pos
    if segs:
        pos += rem * segs[-1][1]
    return pos


def shot_zoom(shot, u, t, bpm):
    kind = shot.get('kind', 'normal')
    frac = u / max(1e-6, shot['dur'])
    z = shot.get('zoom', 1.0)
    if kind == 'freeze':
        z = z + shot.get('push', 0.16) * clamp(frac)
    else:
        z = z * (1.0 + shot.get('push', 0.05) * frac)
        if shot.get('pulse', True):
            beat = 60.0 / bpm
            ph = (t / beat) % 1.0
            z *= 1.0 + shot.get('pulse_amp', 0.085) * math.exp(-ph * 6.0)
    # flash punch
    for ft in shot.get('punches', []):
        dt = t - ft
        if 0 <= dt < 0.22:
            z *= 1.0 + 0.10 * math.exp(-dt * 14.0)
    return z


def make_panel(src, shot, t, bpm):
    u = t - shot['t0']
    if shot.get('kind') == 'freeze':
        idx = float(shot['src0'])
    else:
        idx = shot_srcpos(shot, u)
    z = max(1.0, shot_zoom(shot, u, t, bpm))
    im = src.get(idx)
    sw, sh = im.size
    cx = shot.get('cx', 0.5) * sw
    cy = shot.get('cy', 0.5) * sh
    vw = sw / z
    vh = vw * 9.0 / 16.0
    if vh > sh:
        vh = sh
        vw = vh * 16.0 / 9.0
    x0 = clamp(cx - vw / 2, 0, sw - vw)
    y0 = clamp(cy - vh / 2, 0, sh - vh)
    box = (x0, y0, x0 + vw, y0 + vh)
    return im.resize((W, PANEL_H), Image.BILINEAR, box=box)


# ------------------------------------------------------------------ colour helpers
def darken(col, k):
    return tuple(int(c * k) for c in col)


def build_bg(cfg):
    rng = np.random.default_rng(cfg.get('seed', 1))
    base = np.zeros((H, W, 3), np.float32)
    c0 = np.array(cfg.get('bg0', (18, 18, 34)), np.float32)
    c1 = np.array(cfg.get('bg1', (8, 8, 16)), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u = yy / H
    for k in range(3):
        base[..., k] = c0[k] * (1 - u) + c1[k] * u
    # radial glow behind the top zone and bottom zone
    acc = np.array(cfg.get('accent', YELLOW), np.float32)
    d = np.sqrt(((xx - W * 0.5) / (W * 0.75)) ** 2 + ((yy - H * 0.14) / (H * 0.34)) ** 2)
    base += np.exp(-d * d * 1.7)[..., None] * acc * 0.20
    d2 = np.sqrt(((xx - W * 0.5) / (W * 0.8)) ** 2 + ((yy - H * 0.82) / (H * 0.28)) ** 2)
    base += np.exp(-d2 * d2 * 1.7)[..., None] * acc * 0.14
    # diagonal speed stripes
    diag = ((xx + yy * 0.55) % 220.0) < 16.0
    stripe = np.where(diag, 1.0, 0.0)[..., None]
    base += stripe * (acc * 0.055 + 8.0)
    # halftone dots fading with height
    dot = (((xx % 64) - 32) ** 2 + ((yy % 64) - 32) ** 2) < 10 ** 2
    fade = np.clip(1.0 - np.abs(u - 0.5) * 1.2, 0, 1)[..., None]
    base += np.where(dot[..., None], 16.0 * fade, 0.0)
    base += rng.normal(0, 3.0, (H, W, 1))
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB')


# ------------------------------------------------------------------ assets
class Assets:
    def __init__(self, cfg):
        self.cfg = cfg
        self.bg = build_bg(cfg)
        self.white = Image.new('RGB', (W, H), (255, 255, 255))
        accent = cfg.get('accent', YELLOW)
        accent2 = cfg.get('accent2', RED)
        self.accent, self.accent2 = accent, accent2
        # HUD plate
        self.plate = round_rect_layer(1560, 470, 56, (12, 12, 24), outline=accent, outline_w=10, alpha=214)
        self.plate_shadow = round_rect_layer(1590, 500, 70, (0, 0, 0), alpha=120)
        self.hud_label = text_layer('AURA POINTS', 'archivo', 62, accent, stroke=0, shadow=False)
        # digits
        self.glyph = {}
        for ch in '0123456789,-+$∞':
            self.glyph[ch] = text_layer(ch, 'anton', 272, WHITE, stroke=14, stroke_fill=INK, shadow=False, pad=10)
        self.neg_tint = None
        # status ribbons
        self.ribbons = {}
        for key, (txt, bgc, fgc) in cfg.get('ribbons', {}).items():
            tl = text_layer(txt, 'anton', 168, fgc, stroke=0, shadow=False)
            bw, bh = tl.width + 150, tl.height + 64
            bar = round_rect_layer(bw, bh, 34, bgc, outline=INK, outline_w=10)
            bar.alpha_composite(tl, ((bw - tl.width) // 2, (bh - tl.height) // 2))
            sh = Image.new('RGBA', (bw + 40, bh + 40), (0, 0, 0, 0))
            ImageDraw.Draw(sh).rounded_rectangle([20, 28, 20 + bw, 28 + bh], radius=34, fill=(0, 0, 0, 120))
            sh.alpha_composite(bar, (12, 8))
            self.ribbons[key] = sh
        # bottom tag (story)
        self.tag = text_layer('@BLITZARCADE  ·  ' + cfg['game'], 'archivo', 54, (214, 210, 224), stroke=0, shadow=False)
        # end card
        self.end_overlay = Image.new('RGBA', (W, H), (8, 8, 18, 196))
        self.end_tag = text_layer('BLITZ ARCADE', 'archivo', 66, accent, stroke=0, shadow=False)
        name_lines = cfg['end_name'].split('\n')
        self.end_name = text_layer(name_lines, 'anton', 258 if len(name_lines) == 1 else 232, WHITE, stroke=12, stroke_fill=INK,
                                   line_gap=0.96, hl=tuple(range(len(name_lines))), hl_fill=accent)
        self.end_cta = text_layer(cfg.get('end_cta', 'FREE TO PLAY'), 'anton', 172, INK, stroke=0, shadow=False)
        self.end_cta_bar = round_rect_layer(self.end_cta.width + 130, self.end_cta.height + 54, 40, accent, outline=INK, outline_w=12)
        self.end_plat = text_layer(cfg['end_plat'], 'archivo', 78, WHITE, stroke=8, stroke_fill=INK)
        lk_size = 74
        while lk_size > 40:
            lk = text_layer(cfg['end_link'], 'archivo', lk_size, accent, stroke=8, stroke_fill=INK)
            if lk.width <= 1960:
                break
            lk_size -= 4
        self.end_link = lk
        ps = 78
        while ps > 46:
            pl = text_layer(cfg['end_plat'], 'archivo', ps, WHITE, stroke=8, stroke_fill=INK)
            if pl.width <= 1900:
                break
            ps -= 4
        self.end_plat = pl
        # verse: quiet and plain
        vf = F('inter', 56)
        vd = ImageDraw.Draw(Image.new('RGBA', (8, 8)))
        vlines, cur = [], ''
        for wd in cfg['verse'].split():
            test = (cur + ' ' + wd).strip()
            if vd.textlength(test, font=vf) > 1860 and cur:
                vlines.append(cur)
                cur = wd
            else:
                cur = test
        if cur:
            vlines.append(cur)
        self.verse = text_layer(vlines, 'inter', 56, (206, 204, 214), stroke=0, shadow=False, line_gap=1.28)
        self.verse_ref = text_layer(cfg['verse_ref'], 'inter', 46, (158, 156, 170), stroke=0, shadow=False)
        # per-video text layers
        self.texts = {}
        for i, ev in enumerate(cfg.get('texts', [])):
            self.texts[i] = text_layer(ev['lines'], ev.get('font', 'anton'), ev.get('size', 160), ev.get('color', WHITE),
                                       stroke=ev.get('stroke', 12), stroke_fill=INK, hl=tuple(ev.get('hl', ())),
                                       hl_fill=ev.get('hl_color', accent), line_gap=ev.get('gap', 1.0),
                                       colors=ev.get('colors'))
        self.hook = text_layer(cfg['hook_lines'], 'anton', cfg.get('hook_size', 190), WHITE, stroke=13, stroke_fill=INK,
                               hl=tuple(cfg.get('hook_hl', ())), hl_fill=cfg.get('hook_hl_color', accent), line_gap=0.98)
        self.deltas = {}
        for i, d in enumerate(cfg.get('deltas', [])):
            col = d.get('color', accent if d['text'][0] != '-' else RED)
            self.deltas[i] = text_layer(d['text'], 'anton', 112, col, stroke=11, stroke_fill=INK, shadow=True)
        # end card text layers popped one by one
        self.end_layers = [self.end_tag, self.end_name, None, self.end_plat, self.end_link]


# ------------------------------------------------------------------ compose
def fmt_num(v):
    v = int(round(v))
    neg = v < 0
    s = f'{abs(v):,}'
    return ('-' if neg else '') + s


def aura_value(cfg, t):
    keys = cfg['aura_keys']
    if t <= keys[0][0]:
        return keys[0][1]
    for i in range(len(keys) - 1):
        t0, v0 = keys[i]
        t1, v1 = keys[i + 1]
        if t <= t1:
            if t1 == t0:
                return v1
            u = (t - t0) / (t1 - t0)
            if cfg.get('aura_ease', True):
                u = u * u * (3 - 2 * u)
            return v0 + (v1 - v0) * u
    return keys[-1][1]


def paste_layer(canvas, layer, cx, cy, scale=1.0, alpha=1.0, rot=0.0):
    if scale != 1.0 or rot:
        if rot:
            layer = layer.rotate(rot, resample=Image.BILINEAR, expand=True)
        if scale != 1.0:
            layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.BILINEAR)
    if alpha < 0.999:
        layer = layer.copy()
        a = layer.getchannel('A').point(lambda v: int(v * clamp(alpha)))
        layer.putalpha(a)
    x = int(round(cx - layer.width / 2))
    y = int(round(cy - layer.height / 2))
    canvas.paste(layer, (x, y), layer)


def compose(A, f):
    cfg = A.cfg
    t = f / FPS
    bpm = cfg['bpm']
    end_t = cfg['end_t']
    canvas = A.bg.copy()
    # shot
    shot = None
    for s in cfg['shots']:
        if s['t0'] <= t < s['t0'] + s['dur'] + 1e-6:
            shot = s
            break
    if shot is None:
        shot = cfg['shots'][-1] if t >= cfg['shots'][-1]['t0'] else cfg['shots'][0]
    panel = make_panel(A.src, shot, t, bpm)
    canvas.paste(panel, (0, PANEL_Y))
    # thin accent line under/over the panel
    d = ImageDraw.Draw(canvas)
    d.rectangle([0, PANEL_Y - 8, W, PANEL_Y + 8], fill=A.accent)
    d.rectangle([0, PANEL_Y + PANEL_H - 8, W, PANEL_Y + PANEL_H + 8], fill=A.accent)

    if t < end_t:
        # freeze frame border
        if shot.get('kind') == 'freeze':
            u = (t - shot['t0'])
            wdt = 26 + int(18 * math.exp(-u * 9))
            d.rectangle([wdt // 2, PANEL_Y - wdt // 2, W - wdt // 2, PANEL_Y + PANEL_H + wdt // 2], outline=WHITE, width=wdt)
        # hook (frame 1)
        if t < cfg.get('hook_t1', 1.6):
            u = t
            sc = 1.0 + 0.10 * math.exp(-u * 14.0) if u < 0.3 else 1.0
            shake = 0.0
            for ft in cfg.get('flashes', []):
                dt = t - ft
                if 0 <= dt < 0.2:
                    shake = 18 * math.exp(-dt * 16.0)
            ox = shake * math.sin(t * 97.0)
            oy = shake * math.cos(t * 83.0)
            paste_layer(canvas, A.hook, W / 2 + ox, cfg.get('hook_y', 360) + oy, scale=sc, alpha=clamp(u / 0.04 + 0.6))
        # other texts
        for i, ev in enumerate(cfg.get('texts', [])):
            if ev.get('kind') == 'hook':
                continue
            t0, t1 = ev['t0'], ev['t1']
            if t0 <= t < t1:
                lay = A.texts[i]
                u = t - t0
                anim = ev.get('anim', 'pop')
                sc, al, dy, rot = 1.0, 1.0, 0.0, ev.get('rot', 0.0)
                if anim == 'pop':
                    uu = clamp(u / 0.13)
                    sc = 1.30 - 0.30 * ease_out(uu)
                    al = clamp(uu * 3.0)
                elif anim == 'slide':
                    uu = clamp(u / 0.16)
                    dy = (1 - ease_out(uu)) * 90
                    al = clamp(uu * 3.0)
                elif anim == 'punch':
                    sc = 1.0 + 0.16 * math.exp(-u * 12.0)
                elif anim == 'shake':
                    sc = 1.0 + 0.06 * math.exp(-u * 10.0)
                    dy = 16 * math.exp(-u * 12.0) * math.sin(u * 70.0)
                    rot = 3.0 * math.exp(-u * 10.0) * math.sin(u * 55.0)
                fade_out = ev.get('out', 0.0)
                if fade_out and t > t1 - fade_out:
                    al *= clamp((t1 - t) / fade_out)
                paste_layer(canvas, lay, ev.get('x', W / 2), ev['y'] + dy, scale=sc, alpha=al, rot=rot)
        # aura HUD
        paste_layer(canvas, A.plate_shadow, W / 2, 822)
        paste_layer(canvas, A.plate, W / 2, 800)
        paste_layer(canvas, A.hud_label, W / 2, 640)
        val = aura_value(cfg, t)
        neg = val < -0.5
        s = fmt_num(val)
        # compose the number from glyphs
        gl = A.glyph
        widths = [gl[c].width - 8 for c in s]
        total = sum(widths)
        sc = 1.0
        for dlt in cfg.get('deltas', []):
            dt = t - dlt['t']
            if 0 <= dt < 0.25:
                sc = 1.0 + 0.10 * math.exp(-dt * 16.0)
        x = 1030 - total / 2
        for c, w in zip(s, widths):
            g = gl[c]
            if neg and c not in '-':
                g = tint(g, (255, 120, 110))
            gw, gh = int(g.width * sc), int(g.height * sc)
            if sc != 1.0:
                g = g.resize((gw, gh), Image.BILINEAR)
            canvas.paste(g, (int(round(x - 4)), int(round(850 - g.height / 2))), g)
            x += w * sc
        # delta chips
        for i, dlt in enumerate(cfg.get('deltas', [])):
            dt = t - dlt['t']
            if 0 <= dt < 0.85:
                u = dt / 0.85
                al = 1.0 if u < 0.72 else clamp((1 - u) / 0.28)
                sc = 1.30 - 0.30 * ease_out(clamp(dt / 0.12))
                paste_layer(canvas, A.deltas[i], dlt.get('x', 1660), dlt.get('y', 880) - 30 * u, scale=sc, alpha=al)
        # status ribbon
        rk = None
        for (t0, key) in cfg.get('status', []):
            if t >= t0:
                rk = key
        if rk:
            rib = A.ribbons[rk]
            t0 = max([t0 for (t0, key) in cfg['status'] if key == rk and t >= t0])
            u = t - t0
            sc = 1.0 + 0.22 * math.exp(-u * 11.0) if u < 0.6 else 1.0
            if u < 0.02 and t0 == 0.0:
                sc = 1.0
            paste_layer(canvas, rib, W / 2, 1240, scale=sc, alpha=clamp(u / 0.06 + 0.2))
        # bottom tag
        paste_layer(canvas, A.tag, W / 2, 3680, alpha=0.92)
    else:
        # ---------- end card
        u = t - end_t
        canvas.paste(A.end_overlay, (0, 0), A.end_overlay)
        # stacked layout computed from the real layer heights (no overlap)
        nh = A.end_name.height
        name_cy = 300 + 46 + nh / 2
        tag_y = 300
        if tag_y + A.end_tag.height / 2 + 30 > name_cy - nh / 2:
            name_cy = 300 + A.end_tag.height / 2 + 40 + 40 + nh / 2
        paste_layer(canvas, A.end_tag, W / 2, tag_y, alpha=clamp(u / 0.15))
        uu = clamp(u / 0.18)
        paste_layer(canvas, A.end_name, W / 2, name_cy, scale=1.14 - 0.14 * ease_out(uu), alpha=clamp(uu * 2.5))
        by = name_cy + nh / 2 + 190
        ub = clamp((u - 0.18) / 0.16)
        if ub > 0:
            bar = A.end_cta_bar.copy()
            bar.alpha_composite(A.end_cta, ((bar.width - A.end_cta.width) // 2, (bar.height - A.end_cta.height) // 2))
            paste_layer(canvas, bar, W / 2, by, scale=1.20 - 0.20 * ease_out(ub), alpha=clamp(ub * 2.5))
        up = clamp((u - 0.34) / 0.16)
        if up > 0:
            py = by + A.end_cta_bar.height / 2 + 90
            paste_layer(canvas, A.end_plat, W / 2, py, alpha=clamp(up * 2.5))
            paste_layer(canvas, A.end_link, W / 2, py + 118, alpha=clamp(up * 2.5))
        # verse: small, plain, quiet, last
        uv = clamp((u - 0.55) / 0.35)
        if uv > 0:
            al = 0.88 * uv
            paste_layer(canvas, A.verse, W / 2, 3470, alpha=al)
            paste_layer(canvas, A.verse_ref, W / 2, 3470 + A.verse.height / 2 + 56, alpha=al)
    # flashes
    for ft in cfg.get('flashes', []):
        dt = t - ft
        if 0 <= dt < 0.14:
            a = 0.82 * (1 - dt / 0.14) ** 2
            canvas = Image.blend(canvas, A.white, a)
    # micro flicker so nothing is dead-static
    k = 1.0 + 0.012 * math.sin(f * 2.399) * (0.5 + 0.5 * math.sin(f * 0.7))
    if abs(k - 1.0) > 0.002:
        canvas = Image.fromarray(np.clip(np.asarray(canvas, np.float32) * k, 0, 255).astype(np.uint8), 'RGB')
    return canvas


def tint(layer, col):
    arr = np.asarray(layer, np.float32)
    rgb = arr[..., :3]
    alpha = arr[..., 3:4] / 255.0
    out = rgb * (1 - alpha) + (np.array(col, np.float32) * 0.55 + rgb * 0.45) * alpha
    return Image.fromarray(np.concatenate([np.clip(out, 0, 255), arr[..., 3:4]], axis=2).astype(np.uint8), 'RGBA')


# ------------------------------------------------------------------ audio
def sfx_boom():
    n = int(1.3 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    sub = np.sin(2 * np.pi * (38 + 70 * np.exp(-t * 9)) * t) * np.exp(-t * 2.6)
    crack = fft_filter(noise(1.3, 77), lo=700, hi=5000, order=2) * np.exp(-t * 16) * 0.5
    return (sub * 0.9 + crack).astype(np.float32)


def sfx_riser(dur=0.9):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    u = t / dur
    hi = fft_filter(noise(dur, 31), lo=900, hi=9000, order=2)
    lo = fft_filter(noise(dur, 32), lo=120, hi=900, order=2)
    y = (lo * (1 - u) + hi * u) * (u ** 2.2)
    return y.astype(np.float32)


def sfx_snare(seed=0):
    n = int(0.14 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    s = fft_filter(noise(0.14, 410 + seed), lo=1300, hi=7500, order=2) * np.exp(-t * 30)
    s += np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40) * 0.5
    return s.astype(np.float32)


def sfx_kick():
    n = int(0.22 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    return (np.sin(2 * np.pi * (46 + 150 * np.exp(-t * 36)) * t) * np.exp(-t * 13)).astype(np.float32)


def sfx_808(freq, dur):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = freq * (1 + 0.7 * np.exp(-t * 42))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t * 2.2)
    y *= adsr(n, 0.004, 0.06, 0.85, 0.05)
    return y.astype(np.float32)


def add_beat(sfx, t, kind, gain=1.0, pan=0.0):
    if kind == 'boom':
        sfx.add(sfx_boom(), t, 0.85 * gain, 0.0)
    elif kind == 'riser':
        sfx.add(sfx_riser(0.9), t - 0.9, 0.50 * gain, 0.0)
    elif kind == 'snare':
        sfx.add(sfx_snare(int(t * 100) % 9999), t, 0.55 * gain, 0.0)
    elif kind == 'cash':
        sfx.add(sfx_cash(), t, 0.60 * gain, 0.1)
    elif kind == 'chime':
        sfx.add(sfx_chime(1318.5, 0.9), t, 0.34 * gain, 0.0)
    elif kind == 'chime_low':
        sfx.add(sfx_chime(783.99, 1.0), t, 0.36 * gain, 0.0)
    elif kind == 'clank':
        sfx.add(sfx_clank(1500, int(t * 100) % 999), t, 0.50 * gain, 0.2)
    elif kind == 'bell':
        sfx.add(sfx_bell(1318.5, 0.9), t, 0.50 * gain, 0.0)
    elif kind == 'bell_low':
        sfx.add(sfx_bell(659.25, 1.1), t, 0.50 * gain, 0.0)
    elif kind == 'whoosh':
        sfx.add(sfx_whoosh(0.26, int(t * 100) % 999), t - 0.05, 0.42 * gain, 0.0)
    elif kind == 'whoosh_big':
        sfx.add(sfx_whoosh(0.42, int(t * 100) % 999), t - 0.08, 0.62 * gain, 0.0)
    elif kind == 'pop':
        sfx.add(sfx_pop(520), t, 0.42 * gain, -0.15)
    elif kind == 'pop_hi':
        sfx.add(sfx_pop(880), t, 0.42 * gain, 0.15)
    elif kind == 'thud':
        sfx.add(sfx_thud(), t, 0.75 * gain, 0.0)
    elif kind == 'click':
        sfx.add(sfx_click(int(t * 100) % 99), t, 0.55 * gain, 0.1)
    elif kind == 'trombone':
        sfx.add(sfx_trombone(), t, 0.50 * gain, 0.0)
    elif kind == 'fanfare':
        sfx.add(sfx_fanfare(), t, 0.52 * gain, 0.0)
    elif kind == 'ring':
        sfx.add(sfx_phone_ring(0.75), t, 0.36 * gain, 0.0)
    elif kind == 'paper':
        sfx.add(sfx_paper(0.3, int(t * 100) % 99), t, 0.55 * gain, 0.0)
    elif kind == 'heart':
        sfx.add(sfx_heartbeat(), t, 0.80 * gain, 0.0)
    elif kind == 'tick':
        n = int(0.05 * SR)
        tt = np.arange(n, dtype=np.float32) / SR
        sfx.add((np.sin(2 * np.pi * 1650 * tt) * np.exp(-tt * 120)).astype(np.float32), t, 0.32 * gain, 0.0)


def build_audio(cfg, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    total = cfg['total']
    end_t = cfg['end_t']
    bpm = cfg['bpm']
    beat = 60.0 / bpm
    bar = beat * 4
    root = cfg['root']                       # midi root of the minor key
    prog = cfg.get('prog', [0, 8, 3, 10])    # chord roots (semitones from root) per bar: i, VI, III, VII
    swing = cfg.get('swing', 0.0)
    mus = Track(total)
    kick = sfx_kick()
    # ---- beat grid up to a little before the end card
    groove_end = end_t - 0.12
    nbar = int(groove_end / bar) + 1
    for b in range(nbar):
        tb = b * bar
        if tb >= groove_end:
            break
        cr = root + prog[b % len(prog)]
        third = 3 if (prog[b % len(prog)] in (0, 8)) else 4
        tones = [0, third, 7, 12]
        # kick: 4-on-floor + a pushed hit on alternate bars
        ksteps = [0, 4, 8, 12] + ([14] if b % 2 == 1 else [])
        for st in ksteps:
            tk = tb + st * beat / 4
            if tk < groove_end:
                mus.add(kick, tk, 0.62, 0.0)
        # clap on 2 and 4, drop out every 4th bar
        if (b % 4) != 3:
            for st in (4, 12):
                tk = tb + st * beat / 4
                sn = fft_filter(noise(0.16, 300 + b * 7 + st), lo=1100, hi=7000, order=2) * np.exp(-np.arange(int(0.16 * SR)) / SR * 24)
                mus.add(sn.astype(np.float32), tk, 0.34, 0.06 if st == 4 else -0.06)
        # hats 16ths with accents, open hat offbeat
        for st in range(16):
            tk = tb + st * beat / 4 + (swing * beat / 4 if st % 2 == 1 else 0.0)
            if tk >= groove_end:
                break
            acc = 0.16 if st % 4 == 2 else (0.11 if st % 2 == 0 else 0.07)
            hn = int(0.045 * SR)
            ht = np.arange(hn, dtype=np.float32) / SR
            hat = fft_filter(noise(0.045, (b * 16 + st) % 9973), lo=7200, hi=12500, order=2) * np.exp(-ht * (70 if st % 4 != 2 else 45))
            mus.add(hat.astype(np.float32), tk, acc, 0.28 * (1 if st % 2 else -1))
        # 808 bass
        bass_pat = cfg.get('bass', [(0, 3, 0), (6, 2, 0), (8, 2, 7), (12, 2, 10), (14, 2, 0)])
        for (st, ln, semi) in bass_pat:
            tk = tb + st * beat / 4
            if tk >= groove_end:
                continue
            f0 = midi(cr - 24 + semi)
            y = sfx_808(f0, ln * beat / 4 * 1.05)
            mus.add(y, tk, 0.52, 0.0)
        # arp / lead pluck
        arp = [0, 7, 12, 7, third + 12, 7, 12, 7, 0, 7, 12, 19, third + 12, 12, 7, 12]
        arp = arp if b % 2 == 0 else [(x + (2 if x < 12 else 0)) for x in arp]
        for st in range(16):
            tk = tb + st * beat / 4
            if tk >= groove_end:
                continue
            m = cr + 24 + arp[st]
            s = osc(midi(m), 0.15, 'square') * adsr(int(0.15 * SR), 0.002, 0.03, 0.2, 0.04)
            s = fft_filter(s, hi=4200, order=2)
            mus.add(s, tk, 0.075 * (1.15 if st % 4 == 0 else 1.0), 0.36 if st % 2 else -0.36)
        # chord stab
        for j, m in enumerate(tones):
            s = osc(midi(cr + 12 + m), 0.5, 'soft') * adsr(int(0.5 * SR), 0.004, 0.1, 0.25, 0.2)
            mus.add(s, tb, 0.062, (j - 1.5) * 0.22)
        # bar 4 of each 4: fill with snare roll in last beat
        if (b % 4) == 3:
            for k in range(4):
                tk = tb + 12 * beat / 4 + k * beat / 8
                if tk < groove_end:
                    mus.add(sfx_snare(900 + k), tk, 0.24 + 0.05 * k, 0.0)
    # tape-stop the groove into the end card
    tt = np.arange(mus.n, dtype=np.float32) / SR
    fade = np.clip((groove_end + 0.10 - tt) / 0.14, 0, 1)
    mus.buf *= fade[:, None]
    # end-card pad (soft, resolves the track)
    rev = Track(total)
    seg = 1.6
    t_r = end_t
    k = 0
    tones_end = [(root + 12, [0, 7, 12, 15]), (root + 5 + 12, [0, 7, 12, 16]), (root + 3 + 12, [0, 7, 12, 19])]
    while t_r < total - 0.05:
        cr, notes = tones_end[k % len(tones_end)]
        for m in notes:
            s = osc(midi(cr + m), seg + 1.0, 'soft') * adsr(int((seg + 1.0) * SR), 0.05, 0.2, 0.6, 0.6)
            rev.add(s, t_r, 0.085, (m - 8) / 30.0)
        s = osc(midi(root - 12), seg, 'sine') * adsr(int(seg * SR), 0.02, 0.2, 0.7, 0.4)
        rev.add(s, t_r, 0.22, 0.0)
        for i in range(4):
            m = cr + notes[i] + 12
            s = osc(midi(m), 0.35, 'soft') * adsr(int(0.35 * SR), 0.004, 0.1, 0.25, 0.2)
            rev.add(s, t_r + 0.28 + i * (seg / 4.5), 0.075, 0.25 if i % 2 else -0.25)
        t_r += seg
        k += 1
    rv = reverb(rev.buf[:, 0], decay=1.5, mix=0.32, seed=6)
    rev.buf = np.stack([rv, np.roll(rv, 240)], axis=1)
    music = mus.buf + rev.buf
    rv2 = reverb(music[:, 0], decay=0.8, mix=0.10, seed=10)
    rv2b = reverb(music[:, 1], decay=0.8, mix=0.10, seed=11)
    music = np.stack([rv2, rv2b], axis=1)
    # ---- SFX track
    sfx = Track(total)
    for (t, kind, g) in cfg.get('sfx', []):
        add_beat(sfx, t, kind, g)
    # end card: boom + soft chime
    add_beat(sfx, end_t, 'boom', 0.9)
    add_beat(sfx, end_t + 0.55, 'chime_low', 0.7)
    mix = music * 0.62 + sfx.buf * 0.95
    mix = master(mix, peak=0.95)
    wav = os.path.join(out_dir, cfg['key'] + '-mix.wav')
    write_wav(wav, mix)
    # loudness to about -14 LUFS
    target = cfg.get('lufs', -14.0)
    for _ in range(3):
        I = measure_lufs(wav)
        if I is None:
            break
        diff = target - I
        if abs(diff) < 0.25:
            break
        gain = 10 ** (diff / 20.0)
        buf = load_wav_stereo(wav)
        buf = buf * gain
        pk = float(np.max(np.abs(buf)))
        if pk > 0.985:
            buf = np.tanh(buf * 1.0) * 0.985 / max(pk, 0.985) if pk > 0.985 else buf
            buf = buf / max(1.0, pk / 0.985)
        write_wav(wav, buf.astype(np.float32))
    # true-peak guard (AAC can add a little overshoot): keep the decoded true peak under -0.9 dBFS
    for _ in range(3):
        tp = measure_peak(wav)
        if tp is None or tp <= -0.9:
            break
        gain = 10 ** ((-0.9 - tp) / 20.0)
        buf = load_wav_stereo(wav) * gain
        write_wav(wav, buf.astype(np.float32))
    return wav


def measure_lufs(wav):
    cmd = [FF, '-hide_banner', '-nostats', '-i', wav, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-']
    p = subprocess.run(cmd, capture_output=True, text=True)
    txt = p.stderr
    m = re.findall(r'I:\s+(-?[0-9.]+)\s+LUFS', txt)
    if not m:
        return None
    return float(m[-1])


def measure_peak(wav):
    cmd = [FF, '-hide_banner', '-nostats', '-i', wav, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-']
    p = subprocess.run(cmd, capture_output=True, text=True)
    m = re.findall(r'Peak:\s+(-?[0-9.]+)\s+dBFS', p.stderr)
    return float(m[-1]) if m else None


# ------------------------------------------------------------------ encode
def encode(frames_iter, wav, out_path, nframes, crf=22, preset='veryfast', maxrate='26M', bufsize='52M', abitrate='192k'):
    cmd = [FF, '-y', '-hide_banner', '-loglevel', 'error',
           '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-i', wav,
           '-c:v', 'libx264', '-preset', preset, '-crf', str(crf), '-maxrate', maxrate, '-bufsize', bufsize,
           '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '5.1', '-g', '60', '-bf', '2',
           '-c:a', 'aac', '-b:a', abitrate, '-ar', str(SR), '-ac', '2',
           '-movflags', '+faststart', '-t', f'{nframes / FPS:.3f}', out_path]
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


def make_small(src_mp4, out_path, crf=31, maxrate='4.5M', bufsize='9M', abitrate='128k'):
    cmd = [FF, '-y', '-hide_banner', '-loglevel', 'error', '-i', src_mp4,
           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', str(crf), '-maxrate', maxrate, '-bufsize', bufsize,
           '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '5.1', '-g', '60', '-bf', '2',
           '-c:a', 'aac', '-b:a', abitrate, '-ar', str(SR), '-ac', '2', '-movflags', '+faststart', out_path]
    subprocess.run(cmd, check=True)
    return out_path


def probe(path):
    import shutil
    if shutil.which('ffprobe'):
        p = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,sample_rate,channels',
                            '-of', 'default=nw=1', path], capture_output=True, text=True)
        return p.stdout.strip()
    p = subprocess.run([SL.FF, '-hide_banner', '-i', path], capture_output=True, text=True)
    keep = [ln.strip() for ln in p.stderr.splitlines() if any(k in ln for k in ('Duration', 'Stream #0', 'Video:', 'Audio:'))]
    return '\n'.join(keep)
