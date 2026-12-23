#!/usr/bin/env python3
"""LAST SECOND: RUSH DELIVERY promo Short for Blitz Arcade (1080x1920, 30 fps).

Real gameplay is captured from the live page (see capture2.mjs) and mounted on hand-made torn-paper
panels with marker captions, stamps, a controls strip and a receipt card. The last 8.0 s are the plain
reveal card (verse Ecclesiastes 9:11, two gospel lines, comment question) and the end card.

Usage:
  python3 make_rush.py stills 0.0 1.5 ...   -> stills/rush_XX_YY.YY.png
  python3 make_rush.py render               -> rush-delivery-promo-short.mp4
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

HERE = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/blitzarcade/rush-delivery-promo'
ARCADE = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/blitzarcade'
sys.path.insert(0, ARCADE)
from shorts_lib import *  # noqa
import shorts_lib
shorts_lib.FF = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg'
import make_dimension as D

CAP = os.path.join(HERE, 'capture')
AUDIO_DIR = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/_studio/out/blitzarcade/audio'
OUT_MP4 = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/blitz-arcade/blitzarcade-rush/blitzarcade-rush-short-1080.mp4'
STILLS = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/_studio/out/blitzarcade/stills'

INK = (27, 20, 12)
CREAM = (247, 240, 224)
YELLOW = (255, 211, 61)
RED = (200, 34, 30)
NAVY = (24, 36, 62)
SKY = (120, 184, 230)
ORANGE = (229, 91, 43)
GREEN = (36, 130, 84)
PAPER = (238, 226, 200)

R1_T = 20.0            # story -> reveal (story 0.0-20.0 = 20.0 s)
END_T = 25.0           # reveal -> end card (reveal runs 5.0 s)
TOTAL = 28.0           # video end (ending block 20.0-28.0 = 8.0 s)
NFRAMES = int(round(TOTAL * FPS))

# ------------------------------------------------------------------ beat sheet
# state, f0/f1: source frame range in that capture (see capture/*/manifest.json), crop: (cx, cy, cw) in
# source pixels (960x540 capture), speed: source frames per output frame (1.0 = real time for 30 fps takes;
# for 60 fps takes 1.0 is half speed slow motion, 2.0 is real time). clip length in output frames must be
# >= beat length in frames so no source frame is ever repeated.
BEATS = [
    dict(key='hook', t0=0.00, t1=2.60, crop=(480, 270, 960), rot=0.7, seed=601,
         head="YOU HAVE 40 SECONDS\nTO DELIVER THIS.", hl=(0,), head_size=76, accent=RED,
         punch="ONE POSTIE. ONE STREET. ONE CLOCK.", stamp=("0:40", RED, 0.10, 64), active='SPACE',
         strip=("LIVE NOW \u00b7 FREE TO PLAY", "NEIGHBORHOOD MAIL"),
         fact=("THE JOB", "Neighborhood Mail \u00b7 12 letters to deliver", "40 seconds on the clock \u00b7 $8 a letter")),
    dict(key='title', t0=2.60, t1=5.30, crop=(480, 270, 960), rot=-0.6, seed=602,
         head="12 LETTERS. 5 HAZARDS.\nONE DEADLINE.", hl=(1,), head_size=74, accent=RED,
         punch="PICK A CONTRACT. START THE RUN.", stamp=("START RUN", NAVY, 0.30, 54), active=None,
         strip=("TITLE SCREEN \u00b7 LIVE GAME", "CONTRACT BOARD"),
         fact=("THE CONTRACT BOARD", "Neighborhood Mail: 12 letters \u00b7 5 hazards", "40 seconds on the clock \u00b7 $8 a letter \u00b7 reward $96")),
    dict(key='jump', t0=5.30, t1=7.35, crop=(480, 270, 960), rot=0.7, seed=603,
         head="CLEAN JUMP.\n+60.", hl=(0,), head_size=82, accent=RED,
         punch="TIME THE LIFT. JUMP ON.", stamp=("JUMP +60", RED, 0.35, 58), active='SPACE',
         strip=("LIFT OVER THE PIT", "CLEAN JUMP"),
         fact=("CLEAN JUMP +60", "Jump onto the lift and ride it over the pit", "Smooth landing +20 \u00b7 the flow climbs")),
    dict(key='slide', t0=7.35, t1=8.95, crop=(480, 270, 960), rot=-0.7, seed=604,
         head="SLIDE UNDER\nTHE GATE.", hl=(1,), head_size=80, accent=RED,
         punch="STAY LOW. KEEP THE FLOW.", stamp=("SLIDE +105", RED, 0.80, 54), active='S',
         strip=("LOW GATE", "PERFECT SLIDE"),
         fact=("PERFECT SLIDE +105", "Slide under the lowered gate", "Flow X1.5 \u00b7 chain X2")),
    dict(key='throw', t0=8.95, t1=12.45, crop=(480, 270, 960), rot=0.6, seed=605,
         head="THROW A LETTER.\nSMASH THE OBSTACLE.", hl=(1,), head_size=70, accent=RED,
         punch="DIRECT HIT +$35. CHAIN +$100.", stamp=("SMASH!", RED, 2.82, 84), active='F',
         strip=("BARRICADE IN THE WAY?", "SMASH IT"),
         fact=("SMASH! DIRECT HIT +$35", "One thrown letter breaks the barricade", "CHAIN X3 +$100 \u00b7 letters left 11 / 12")),
    dict(key='late', t0=12.45, t1=16.05, crop=(480, 270, 960), rot=-0.6, seed=606,
         head="MISS THE CLOCK?\nTOO LATE.", hl=(1,), head_size=80, accent=ORANGE,
         punch="THE DEADLINE DOES NOT WAIT. PAYOUT $0.", punch_size=46, stamp=("TOO LATE", ORANGE, 2.80, 68), active=None,
         strip=("DEADLINE HITS 0:00", "TOO LATE"),
         fact=("TOO LATE!", "The clock hit 0:00 before the mailbox", "0:00.0 left \u00b7 12 / 12 letters \u00b7 payout $0")),
    dict(key='win', t0=16.05, t1=20.00, crop=(480, 270, 960), rot=0.6, seed=607,
         head="BEAT THE CLOCK.\nGET PAID.", hl=(1,), head_size=78, accent=GREEN,
         punch="DELIVERED! $92 PAYOUT. NEW BEST.", punch_size=46, stamp=("WIN", GREEN, 2.15, 100), active='E',
         strip=("RUN COMPLETE", "DELIVERED!"),
         fact=("DELIVERED!", "0:25.6 left \u00b7 11 / 12 letters \u00b7 $92 payout", "Score 2,466 \u00b7 new best \u00b7 bank $92")),
]

# how to read each beat's frames from its capture: {state, clips: [{src0, n}], speed}
CLIP_PLAN = {}

STATE = {}


# ------------------------------------------------------------------ backgrounds
def make_bg_story():
    rng = np.random.default_rng(71)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    base = np.zeros((H, W, 3), np.float32)
    # sky blue top -> pale blue -> warm cream street at the bottom
    top = np.array([74, 142, 202], np.float32)
    mid = np.array([186, 220, 240], np.float32)
    bot = np.array([246, 236, 214], np.float32)
    u = yy / H
    for k in range(3):
        base[..., k] = np.where(u < 0.55, lerp(top[k], mid[k], u / 0.55), lerp(mid[k], bot[k], (u - 0.55) / 0.45))
    # soft sun glow top-right
    d = np.sqrt(((xx - W * 0.86) / 420.0) ** 2 + ((yy - H * 0.10) / 420.0) ** 2)
    glow = np.exp(-d ** 2 * 1.6)
    base += glow[..., None] * np.array([70, 60, 24], np.float32)
    # hand-cut paper clouds (flat blobs, slightly different tone)
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    clouds = [(150, 150, 150, 60, 18), (900, 250, 190, 66, 20), (300, 1260, 220, 70, 16), (860, 1500, 210, 64, 15)]
    cl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cl)
    rr = np.random.default_rng(72)
    for (cx, cy, cw, ch, sd) in clouds:
        for j in range(5):
            ox = rr.uniform(-cw * 0.42, cw * 0.42)
            oy = rr.uniform(-ch * 0.22, ch * 0.22)
            ww = rr.uniform(cw * 0.35, cw * 0.6)
            cd.ellipse([cx + ox - ww, cy + oy - ch * 0.5, cx + ox + ww, cy + oy + ch * 0.55], fill=(255, 252, 244, 70))
    cl = cl.filter(ImageFilter.GaussianBlur(1.2))
    img.alpha_composite(cl)
    # halftone dots (subtle), like a cheap printed flyer
    hd = ImageDraw.Draw(img)
    for gy in range(140, H - 140, 34):
        off = 17 if (gy // 34) % 2 else 0
        for gx in range(20 + off, W, 34):
            hd.ellipse([gx - 2, gy - 2, gx + 2, gy + 2], fill=(24, 44, 80, 26))
    # hand-drawn dashed route line across the lower paper area
    pts = [(40, 1720), (240, 1690), (430, 1712), (640, 1686), (860, 1712), (1040, 1690)]
    rd = ImageDraw.Draw(img)
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        for k in range(3):
            a, b = k / 3.0, k / 3.0 + 0.22
            rd.line([(lerp(x0, x1, a), lerp(y0, y1, a)), (lerp(x0, x1, b), lerp(y0, y1, b))], fill=(24, 44, 80, 70), width=7)
    arr = np.array(img.convert('RGB')).astype(np.float32)
    arr += rng.normal(0, 3.2, (H, W, 1))
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


def make_bg_reveal():
    rng = np.random.default_rng(73)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (20, 26, 42)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W * 0.5) / (W * 0.8)) ** 2 + ((yy - H * 0.42) / (H * 0.68)) ** 2)
    spot = np.clip(1.35 - 0.62 * d ** 2, 0.42, 1.35)
    base[..., 0] *= spot * 1.02
    base[..., 1] *= spot * 1.0
    base[..., 2] *= spot * 0.96
    base += rng.normal(0, 3.2, (H, W, 1))
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    hd = ImageDraw.Draw(img)
    for gy in range(160, H - 100, 40):
        off = 20 if (gy // 40) % 2 else 0
        for gx in range(24 + off, W, 40):
            hd.ellipse([gx - 2, gy - 2, gx + 2, gy + 2], fill=(180, 200, 230, 16))
    return img


# ------------------------------------------------------------------ doodles
def doodle_stopwatch(size=190, color=INK, face=CREAM, seed=0):
    s = int(size)
    layer = Image.new('RGBA', (s + 34, s + 48), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy, r = layer.width / 2, 24 + s / 2, s / 2 - 6
    # top button + side knob
    d.rounded_rectangle([cx - r * 0.16, 2, cx + r * 0.16, 28], radius=7, fill=YELLOW, outline=color, width=7)
    d.line([(cx + r * 0.72, cy - r * 0.78), (cx + r * 0.98, cy - r * 1.04)], fill=color, width=11)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=face, outline=color, width=11)
    for i in range(12):
        a = i * math.pi / 6
        r0 = r * (0.74 if i % 3 == 0 else 0.82)
        d.line([(cx + math.cos(a) * r0, cy + math.sin(a) * r0), (cx + math.cos(a) * r * 0.92, cy + math.sin(a) * r * 0.92)],
               fill=color, width=6 if i % 3 else 9)
    # red wedge showing the last 5 seconds
    import PIL.ImageDraw as _ID
    d.pieslice([cx - r * 0.66, cy - r * 0.66, cx + r * 0.66, cy + r * 0.66], start=-90, end=-60, fill=RED)
    d.line([(cx, cy), (cx - r * 0.42, cy - r * 0.34)], fill=color, width=11)
    d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=RED, outline=color, width=6)
    return layer.rotate(-8, resample=Image.BICUBIC, expand=True)


def doodle_envelope(w=210, color=INK, paper=(252, 245, 226), stamp_col=RED, seed=0):
    h = int(w * 0.68)
    layer = Image.new('RGBA', (w + 26, h + 26), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x0, y0 = 13, 13
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=10, fill=paper, outline=color, width=9)
    d.line([(x0, y0 + 6), (x0 + w / 2, y0 + h * 0.56), (x0 + w, y0 + 6)], fill=color, width=9, joint='curve')
    d.rectangle([x0 + w - 58, y0 + 18, x0 + w - 18, y0 + 58], fill=YELLOW, outline=color, width=5)
    d.line([(x0 + 24, y0 + h - 26), (x0 + w - 24, y0 + h - 26)], fill=(170, 150, 120), width=6)
    return layer.rotate(-10, resample=Image.BICUBIC, expand=True)


def doodle_arrow_up(size=110, color=RED, seed=0):
    return doodle_arrow(size, color=color, width=11, seed=seed, curve=0.24, head=38).rotate(-90, expand=True)


# ------------------------------------------------------------------ assets
def build_keycaps():
    """Torn paper strip with the real game controls; returns (card, {key: active overlay layer})."""
    cw, ch = 1000, 178
    paper, pad = torn_paper(cw, ch, CREAM, seed=311, edge=6, pad=12, shadow_alpha=0.42)
    keys = [('SPACE', 'JUMP', 22, 214, 34), ('S', 'SLIDE', 250, 132, 48), ('F', 'THROW', 418, 132, 48),
            ('E', 'DELIVER', 586, 168, 48)]
    # centre the group of four inside the 1000-wide card
    total = 214 + 132 + 132 + 168 + 26 * 3
    x = (cw - total) / 2
    rects = {}
    for (cap, label, _, w, fs) in keys:
        rects[cap] = (x, w, label, fs)
        x += w + 26
    ty0, ty1 = 20, 112

    def draw_layer(active=None):
        lay = Image.new('RGBA', paper.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for cap, (x, w, label, fs) in rects.items():
            on = (active == cap)
            fill = YELLOW if on else (250, 247, 238)
            if on:
                d.rounded_rectangle([pad + x - 8, pad + ty0 - 8, pad + x + w + 8, pad + ty1 + 8], radius=24, fill=YELLOW + (255,))
            d.rounded_rectangle([pad + x, pad + ty0, pad + x + w, pad + ty1], radius=16, fill=fill,
                                outline=INK + (255,), width=7)
            d.rounded_rectangle([pad + x + 4, pad + ty0 + 58, pad + x + w - 4, pad + ty1 - 5], radius=12,
                                fill=(214, 203, 180, 255) if not on else (240, 184, 44, 255))
            d.rounded_rectangle([pad + x + 4, pad + ty0 + 4, pad + x + w - 4, pad + ty0 + 56], radius=12,
                                fill=fill, outline=INK + (255,), width=4)
            tf = font('archivo', fs if len(cap) < 3 else 32)
            d.text((pad + x + w / 2, pad + ty0 + 34), cap, font=tf, fill=INK, anchor='mm')
            d.text((pad + x + w / 2, pad + 142), label, font=font('marker', 32), fill=RED if on else INK, anchor='mm')
        return lay

    base = draw_layer(None)
    out = paper.copy()
    out.alpha_composite(base)
    overlays = {k: draw_layer(k) for k in ('SPACE', 'S', 'F', 'E')}
    return out, overlays


def build_fact_card(fact):
    title, l1, l2 = fact
    paper, pad = torn_paper(1000, 190, (250, 243, 226), seed=321, edge=7, pad=14, shadow_alpha=0.42)
    d = ImageDraw.Draw(paper)
    d.text((pad + 54, pad + 40), title, font=font('type', 30), fill=(126, 102, 72), anchor='lm')
    d.line([(pad + 54, pad + 64), (paper.width - pad - 54, pad + 64)], fill=(170, 148, 116), width=3)
    maxw = paper.width - (pad + 54) - (pad + 50) - 150
    fs1 = 44
    while fs1 > 28 and d.textlength(l1, font=font('marker', fs1)) > maxw:
        fs1 -= 2
    f1 = font('marker', fs1)
    d.text((pad + 54, pad + 104), l1, font=f1, fill=INK, anchor='lm')
    fs2 = 32
    while fs2 > 22 and d.textlength(l2, font=font('type', fs2)) > paper.width - 2 * (pad + 54):
        fs2 -= 2
    f2 = font('type', fs2)
    d.text((pad + 54, pad + 152), l2, font=f2, fill=(74, 62, 46), anchor='lm')
    # little yellow envelope stamp on the right
    env = doodle_envelope(92, color=INK, seed=3).rotate(-6, expand=True)
    blit(paper, env, paper.width - pad - 148, pad + 62)
    return paper


def build_assets(S):
    A = {}
    A['bg'] = make_bg_story()
    A['bg_reveal'] = make_bg_reveal()
    A['stopwatch'] = doodle_stopwatch(190, INK, CREAM)
    A['envelope'] = doodle_envelope(200, INK, seed=5)
    A['arrow'] = doodle_arrow_up(120, RED, seed=8)

    # header
    hdr = Image.new('RGBA', (W, 112), (0, 0, 0, 0))
    tp = tape(330, 62, color=NAVY, alpha=236, seed=23).rotate(-2.4, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp, 30, 22)
    d = ImageDraw.Draw(hdr)
    d.text((30 + 165, 22 + 31), "BLITZ ARCADE", font=font('archivo', 30), fill=CREAM, anchor='mm')
    tp2 = tape(430, 62, color=CREAM, alpha=242, seed=24).rotate(1.8, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp2, 624, 22)
    d = ImageDraw.Draw(hdr)
    d.text((624 + 215, 22 + 31), "LAST SECOND: RUSH DELIVERY", font=font('type', 27), fill=INK, anchor='mm')
    A['header'] = hdr

    # footer
    strip, sp = torn_paper(1040, 100, NAVY, seed=141, edge=6, pad=14, shadow_alpha=0.55)
    d = ImageDraw.Draw(strip)
    d.text((strip.width / 2, sp + 30), "LAST SECOND: RUSH DELIVERY  \u00b7  FREE TO PLAY", font=font('marker', 35), fill=CREAM, anchor='mm')
    d.text((strip.width / 2, sp + 72), "PLAYKOVO.COM  \u00b7  ARCADE VAULT", font=font('type', 31), fill=YELLOW, anchor='mm')
    A['footer'] = strip
    A['footer_pos'] = (20, 1756)

    # progress strip
    sp_img, sp_pad = torn_paper(900, 84, CREAM, seed=151, edge=5, pad=10, shadow_alpha=0.42)
    A['strip'] = sp_img
    A['strip_y'] = 1018

    # keycap strip
    A['keycaps'], A['keycap_on'] = build_keycaps()

    for bi, b in enumerate(BEATS):
        rot = (-1.0, 1.0, -0.8, 0.9, -0.9, 0.8, -0.7)[bi % 7]
        head, hpad = text_card(b['head'], 'marker', b['head_size'], INK, 1000, CREAM, seed=500 + bi,
                               hl_lines=b['hl'], hl_color=YELLOW, pad_x=44, pad_y=24, rot=rot, edge=10, gap=0)
        b['head_layer'] = head
        b['head_pos'] = (540 - head.width / 2, 92 - hpad)
        st_txt, st_col, st_t, st_size = b['stamp']
        b['stamp_layer'] = stamp_layer(st_txt, st_col, st_size, 'archivo', seed=700 + bi, angle=(8 if bi % 2 else -7))
        b['stamp_t'] = st_t
        psize = b.get('punch_size', 54)
        d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
        while psize > 38 and len(wrap_lines(d0, b['punch'], font('marker', psize), 960)) > 1:
            psize -= 2
        b['punch_layer'] = D.marker_line(b['punch'], psize, INK, hl_color=YELLOW, maxw=960, seed=800 + bi)
        b['fact_layer'] = build_fact_card(b['fact'])
        b['accent'] = b.get('accent', RED)

    # ---------------- reveal / finding assets
    rh = Image.new('RGBA', (W, 112), (0, 0, 0, 0))
    tp = tape(600, 62, color=(16, 15, 24), alpha=238, seed=113).rotate(-1.4, resample=Image.BICUBIC, expand=True)
    blit(rh, tp, 240, 24)
    d = ImageDraw.Draw(rh)
    d.text((540, 24 + 31), "BLITZ ARCADE  \u00b7  WHAT I FOUND", font=font('archivo', 28), fill=CREAM, anchor='mm')
    A['rev_header'] = rh

    verse, vp = text_card("\u201cThe run is fair.\nThe clock is not.\u201d", 'lora', 52, INK, 980, CREAM, seed=181,
                          hl_lines=(), pad_x=44, pad_y=28, rot=-0.5, edge=10, gap=4, line_spacing=64)
    A['verse_card'] = verse
    A['verse_y'] = 142
    A['verse_ref'] = stamp_layer("MY FINDING", RED, 42, 'archivo', seed=182, angle=-3)
    A['verse_ref_pos'] = (540 - A['verse_ref'].width / 2, 128)

    g_text = "I delivered 11 of 12 letters with 25.6 seconds left. Every second I saved came from one clean jump or one thrown letter."
    g_lines = wrap_lines(ImageDraw.Draw(Image.new('RGBA', (10, 10))), g_text, font('marker', 40), 860)
    gf = font('marker', 40)
    gd = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lh = sum(gf.getmetrics()) + 8
    gw, gh = 1000, int(lh * len(g_lines) + 66)
    gcard, gp = torn_paper(gw, gh, (238, 226, 200), seed=183, edge=10, pad=16, shadow_alpha=0.45)
    A['gospel_card'] = gcard
    A['gospel_y'] = 430
    A['gospel_lines'] = []
    for i, ln in enumerate(g_lines):
        lw = gd.textlength(ln, font=gf)
        lay = Image.new('RGBA', (int(lw) + 60, int(lh) + 20), (0, 0, 0, 0))
        dd = ImageDraw.Draw(lay)
        if i == len(g_lines) - 1:
            hl = highlight(int(lw + 24), int(lh * 0.62), color=YELLOW, seed=190 + i)
            lay.alpha_composite(hl, (10, 14))
            dd = ImageDraw.Draw(lay)
        dd.text((30, 8), ln, font=gf, fill=INK)
        A['gospel_lines'].append((lay, 540 - lay.width / 2, 0))

    q, qp = text_card("WHAT WOULD YOU SPEND\nTHE $92 ON?", 'marker', 68, INK, 980, YELLOW, seed=185,
                      hl_lines=(), pad_x=44, pad_y=28, rot=1.0, edge=10, gap=0)
    A['q_card'] = q
    A['q_y'] = 750
    A['q_comment'] = stamp_layer("COMMENT BELOW", RED, 42, 'archivo', seed=186, angle=-4)
    A['q_arrow'] = doodle_arrow(120, color=RED, width=9, seed=8, curve=0.2).rotate(90, expand=True)

    # end card: game name, free to play, PlayKovo and Arcade Vault with both links
    ec, ep = torn_paper(1000, 520, (16, 20, 34), seed=187, edge=8, pad=16, shadow_alpha=0.6)
    d = ImageDraw.Draw(ec)
    d.rectangle([ep + 18, ep + 18, ec.width - ep - 18, ec.height - ep - 18], outline=(244, 234, 210, 80), width=4)
    d.text((ec.width / 2, ep + 92), "LAST SECOND:", font=font('anton', 92), fill=YELLOW, anchor='mm')
    d.text((ec.width / 2, ep + 186), "RUSH DELIVERY", font=font('anton', 104), fill=CREAM, anchor='mm')
    d.text((ec.width / 2, ep + 262), "FREE TO PLAY", font=font('marker', 56), fill=YELLOW, anchor='mm')
    d.line([(ep + 190, ep + 306), (ec.width - ep - 190, ep + 306)], fill=(244, 234, 210, 90), width=3)
    d.text((ec.width / 2, ep + 350), "PlayKovo  \u00b7  Arcade Vault", font=font('marker', 48), fill=CREAM, anchor='mm')
    d.text((ec.width / 2, ep + 412), "playkovo.com/games/last-second-rush-delivery", font=font('type', 30), fill=YELLOW, anchor='mm')
    d.text((ec.width / 2, ep + 456), "arcade-vault-rzi4mf.freebuff.site/games/last-second-rush-delivery", font=font('type', 26), fill=(214, 206, 190), anchor='mm')
    A['end_card'] = ec
    A['end_y'] = 1212
    return A


# ------------------------------------------------------------------ frame source
_frame_cache = {}
_manifest = {}


def manifest(state):
    if state not in _manifest:
        p = os.path.join(CAP, state, 'manifest.json')
        _manifest[state] = json.load(open(p)) if os.path.exists(p) else {}
    return _manifest[state]


def load_frame(state, idx):
    idx = max(0, int(idx))
    m = manifest(state)
    n = m.get('frames')
    if n:
        idx = min(idx, n - 1)
    key = (state, idx)
    if key not in _frame_cache:
        if len(_frame_cache) > 14:
            _frame_cache.pop(next(iter(_frame_cache)))
        _frame_cache[key] = Image.open(os.path.join(CAP, state, f'f_{idx:04d}.jpg')).convert('RGB')
    return _frame_cache[key]


def current_beat(t):
    for b in BEATS:
        if b['t0'] <= t < b['t1']:
            return b
    return BEATS[-1]


def beat_src(b, t):
    """Source capture frame for beat b at time t (multi-clip, no repeats)."""
    plan = CLIP_PLAN[b['key']]
    k = (t - b['t0']) * FPS
    speed = plan.get('speed', 1.0)
    acc = 0.0
    for c in plan['clips']:
        n = c['n']
        if k < acc + n - 1e-6 or c is plan['clips'][-1]:
            local = min(max(0.0, k - acc), max(0.0, n - 1.0))
            return plan['state'], int(round(c['src0'] + local * speed)), k
        acc += n
    return plan['state'], plan['clips'][-1]['src0'], k


def panel_for(state, idx, crop, rot, seed):
    src = load_frame(state, idx)
    cx, cy, cw = crop
    src_w, src_h = src.size
    k = src_w / 960.0
    cx, cy, cw = cx * k, cy * k, cw * k
    ch = cw * 9.0 / 16.0
    x0 = clamp(cx - cw / 2, 0, src_w - cw)
    y0 = clamp(cy - ch / 2, 0, src_h - ch)
    photo = src.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((1000, 562), Image.LANCZOS)
    if src_w < 900:
        photo = photo.filter(ImageFilter.UnsharpMask(radius=2.0, percent=120, threshold=2))
    photo = ImageEnhance.Contrast(photo).enhance(1.04)
    photo = ImageEnhance.Color(photo).enhance(1.04)
    frame = panel_overlay(1000, 562, seed=seed, border=12, paper=PAPER, pad=28, tape_color=(255, 226, 130), tape_alpha=190)
    base = frame.copy()
    base.alpha_composite(photo.convert('RGBA'), (40, 40))
    if rot:
        base = base.rotate(rot, resample=Image.BICUBIC, expand=True)
    return base


def compose_story(A, t, f):
    b = current_beat(t)
    canvas = A['bg'].copy()
    lt = t - b['t0']
    bi = BEATS.index(b)

    # gentle camera breathe so every frame moves even on the title screen
    dx = 7.0 * math.sin(t * 1.7 + 0.4)
    dy = 5.0 * math.sin(t * 2.3 + 1.1)
    shake_x = shake_y = 0
    st = t - (b['t0'] + b['stamp_t'])
    if 0 <= st < 0.22:
        amp = 10 * (1 - st / 0.22)
        shake_x = amp * math.sin(st * 90)
        shake_y = amp * math.cos(st * 70)

    # panel
    state, sidx, kk = beat_src(b, t)
    cx, cy, cw = b['crop']
    if b['key'] == 'title':
        zoom = 1.0 - 0.06 * clamp(lt / max(0.1, b['t1'] - b['t0']))   # slow push-in on the real title screen
        cw = cw * zoom
        cy = cy + 6 * math.sin(t * 1.3)
    elif b['key'] == 'win':
        # slow push-in on the DELIVERED! card once it is up (second clip)
        n1 = CLIP_PLAN[b['key']]['clips'][0]['n']
        zoom = 1.0 - 0.10 * clamp((kk - n1) / max(1.0, CLIP_PLAN[b['key']]['clips'][-1]['n']))
        cw = cw * zoom
        cy = cy + 4 * math.sin(t * 2.1)
    else:
        cw = cw * (1.0 + 0.014 * math.sin(t * 2.6 + bi))
        cy = cy + 5 * math.sin(t * 2.1 + bi * 0.7)
    cx = cx + 9 * math.sin(t * 1.5 + bi)
    panel = panel_for(state, sidx, (cx, cy, cw), b['rot'], b['seed'])
    blit(canvas, panel, 540 - panel.width / 2 + dx * 0.6 + shake_x, 686 - panel.height / 2 + dy * 0.6 + shake_y)

    blit(canvas, A['header'], 0, 0)

    # headline card
    if bi == 0:
        sc, al = 1.0, 1.0
    else:
        u = clamp(lt / 0.16)
        sc = 1.10 - 0.10 * ease_out(u)
        al = clamp(u * 2.5)
    hc = b['head_layer']
    blit_scaled(canvas, hc, 540 + dx + shake_x, 94 + hc.height / 2 + dy + shake_y, scale=sc, alpha=al)

    # stamp on the panel's lower right
    su = clamp((lt - b['stamp_t']) / 0.11)
    if su > 0:
        sc = 1.9 - 0.9 * ease_out(su)
        blit_scaled(canvas, b['stamp_layer'], 850 + dx + shake_x, 980 + dy + shake_y, scale=sc, alpha=clamp(su * 3))

    # progress strip
    sy = A['strip_y']
    blit(canvas, A['strip'], 90 - 10, sy - 10)
    d = ImageDraw.Draw(canvas)
    d.text((120, sy + 42), b['strip'][0], font=font('type', 29), fill=INK, anchor='lm')
    d.text((960, sy + 42), b['strip'][1], font=font('marker', 34), fill=b['accent'], anchor='rm')

    # receipt / fact card
    fc = b['fact_layer']
    cu = 1.0 if bi == 0 else clamp((lt - 0.10) / 0.16)
    if cu > 0:
        blit_scaled(canvas, fc, 540 + dx, 1540 + dy, scale=1.08 - 0.08 * ease_out(cu), alpha=clamp(cu * 2.5))

    # keycaps strip (active key highlighted)
    kc = A['keycaps']
    pu = 1.0 if bi == 0 else clamp((lt - 0.06) / 0.16)
    if pu > 0:
        blit_scaled(canvas, kc, 540 + dx, 1332 + dy, scale=1.06 - 0.06 * ease_out(pu), alpha=clamp(pu * 2.5))
        if b.get('active'):
            blit_scaled(canvas, A['keycap_on'][b['active']], 540 + dx, 1332 + dy, scale=1.06 - 0.06 * ease_out(pu), alpha=clamp(pu * 2.5))

    # punch line
    pl = b['punch_layer']
    pu2 = 1.0 if bi == 0 else clamp((lt - 0.20) / 0.16)
    if pu2 > 0:
        blit_scaled(canvas, pl, 540 + dx + shake_x, 1160 + dy + shake_y, scale=1.10 - 0.10 * ease_out(pu2), alpha=clamp(pu2 * 2.5))

    blit(canvas, A['footer'], *A['footer_pos'])
    return canvas


def compose_reveal(A, t, f):
    canvas = A['bg_reveal'].copy()
    blit(canvas, A['rev_header'], 0, 0)
    dy = 4.0 * math.sin(t * 1.6)

    # verse card
    u = clamp((t - R1_T) / 0.18)
    sc = 1.10 - 0.10 * ease_out(u)
    vc = A['verse_card']
    blit_scaled(canvas, vc, 540, A['verse_y'] + vc.height / 2 + dy, scale=sc, alpha=clamp(u * 2.5))
    blit_scaled(canvas, A['verse_ref'], 540, A['verse_y'] - 6 + dy, scale=sc, alpha=clamp(u * 2.5))

    # gospel card + two lines
    gu = clamp((t - (R1_T + 0.42)) / 0.2)
    if gu > 0:
        gc = A['gospel_card']
        blit_scaled(canvas, gc, 540, A['gospel_y'] + gc.height / 2 + dy, scale=1.07 - 0.07 * ease_out(gu), alpha=clamp(gu * 2.5))
        lh = sum(font('marker', 40).getmetrics()) + 8
        for i, (lay, lx, _) in enumerate(A['gospel_lines']):
            lu = clamp((t - (R1_T + 0.70 + i * 0.45)) / 0.18)
            if lu > 0:
                ly = A['gospel_y'] + 54 + i * lh
                blit_scaled(canvas, lay, lx + lay.width / 2, ly + lay.height / 2 + dy, scale=1.08 - 0.08 * ease_out(lu), alpha=clamp(lu * 2.5))

    # question card
    qt = R1_T + 1.95
    if t >= qt:
        u = clamp((t - qt) / 0.16)
        sc = 1.14 - 0.14 * ease_out(u)
        qc = A['q_card']
        blit_scaled(canvas, qc, 540, A['q_y'] + qc.height / 2 + dy, scale=sc, alpha=clamp(u * 2.5))
        cu = clamp((t - (qt + 0.28)) / 0.18)
        if cu > 0:
            blit_scaled(canvas, A['q_comment'], 812, A['q_y'] + qc.height - 4 + dy, scale=1.2 - 0.2 * ease_out(cu), alpha=clamp(cu * 2.5))
            blit_scaled(canvas, A['q_arrow'], 836, A['q_y'] + qc.height + 104 + dy, scale=1.0, alpha=clamp(cu * 2.5))

    # end card (last 3.0 s)
    if t >= END_T:
        eu = clamp((t - END_T) / 0.2)
        sc = 1.10 - 0.10 * ease_out(eu)
        ec = A['end_card']
        blit_scaled(canvas, ec, 540, A['end_y'] + ec.height / 2 + dy, scale=sc, alpha=clamp(eu * 2.5))
    return canvas


def compose(A, f):
    t = f / FPS
    if t < R1_T:
        canvas = compose_story(A, t, f)
    else:
        canvas = compose_reveal(A, t, f)
    return finish_frame(canvas, f, flicker=0.018, weave=2)


# ------------------------------------------------------------------ audio
def build_audio(A):
    dur = TOTAL
    vo = Track(dur)
    vo_events = [(0.12, 'm01'), (2.68, 'm02'), (5.64, 'm03'), (7.60, 'm04'), (9.00, 'm05'),
                 (12.82, 'm06'), (16.92, 'm07'), (END_T + 0.02, 'e1')]
    for (t0, lid) in vo_events:
        wav = load_wav_mono(os.path.join(AUDIO_DIR, lid + '.wav'))
        wav = wav / (np.max(np.abs(wav)) + 1e-9) * 0.92
        vo.add(wav, t0, 1.0, 0.0)

    mus = Track(dur)
    end_groove = R1_T + 0.10
    bpm = 138.0
    beat = 60.0 / bpm
    chords = [(45, [57, 60, 64, 67]), (41, [53, 57, 60, 64]), (43, [55, 59, 62, 66]), (40, [52, 56, 59, 62])]
    nbars = int(end_groove / (4 * beat)) + 1
    for bar in range(nbars):
        t_bar = bar * 4 * beat
        if t_bar >= end_groove:
            break
        root, chord = chords[bar % 4]
        for k in range(4):
            tk = t_bar + k * beat
            # kick
            n = int(0.22 * SR)
            tt = np.arange(n, dtype=np.float32) / SR
            kick = np.sin(2 * np.pi * (48 + 110 * np.exp(-tt * 34)) * tt) * np.exp(-tt * 15)
            mus.add(kick.astype(np.float32), tk, 0.60, 0.0)
            # clap / snare on 2 and 4
            if k in (1, 3):
                sn = fft_filter(noise(0.16, 300 + bar * 7 + k), lo=1100, hi=6500, order=2) * np.exp(-np.arange(int(0.16 * SR)) / SR * 26)
                mus.add(sn.astype(np.float32), tk, 0.34, 0.06)
            # hats on 8ths + a pushed 16th
            for h, g in ((0.0, 0.12), (0.5, 0.16), (0.75, 0.06)):
                th = tk + h * beat
                hn = int(0.04 * SR)
                ht = np.arange(hn, dtype=np.float32) / SR
                hat = fft_filter(noise(0.04, int(th * 900) % 9999), lo=7000, hi=12000, order=2) * np.exp(-ht * 90)
                mus.add(hat.astype(np.float32), th, g, -0.3 if h == 0 else 0.3)
        # bouncy bass
        bass_pat = [(0.0, 0, 0.42), (0.5, 0, 0.28), (1.0, 12, 0.32), (1.5, 0, 0.28), (2.0, 0, 0.42), (2.5, 7, 0.3), (3.0, 12, 0.32), (3.5, 7, 0.28)]
        for (bt, semi, d) in bass_pat:
            f0 = midi(root - 12 + semi)
            s = (osc(f0, d * beat, 'tri') + 0.45 * osc(f0, d * beat, 'square')) * adsr(int(d * beat * SR), 0.004, 0.04, 0.55, 0.03)
            s = fft_filter(s, hi=620, order=2)
            mus.add(s, t_bar + bt * beat, 0.44, 0.0)
        # bright pluck arp (postal-service jingle)
        arp = [(0.0, 4), (0.25, 7), (0.5, 12), (0.75, 7), (1.0, 4), (1.25, 9), (1.5, 12), (1.75, 7)]
        if bar % 2 == 1:
            arp = [(bt, m + 2) for (bt, m) in arp]
        for (bt, m) in arp:
            s = osc(midi(chord[0] + m + 12), 0.17, 'square') * adsr(int(0.17 * SR), 0.003, 0.04, 0.2, 0.04)
            s = fft_filter(s, hi=3600, order=2)
            mus.add(s, t_bar + bt * beat, 0.085, 0.32 if bt % 0.5 == 0 else -0.32)
        for j, m in enumerate(chord):
            s = osc(midi(m + 12), 0.6, 'soft') * adsr(int(0.6 * SR), 0.005, 0.12, 0.22, 0.25)
            mus.add(s, t_bar, 0.065, (j - 1.5) * 0.2)
    # clock tick-tock under the first three beats, then fades
    for i in range(int(5.7 / 0.25)):
        tk = i * 0.25
        n = int(0.05 * SR)
        tt = np.arange(n, dtype=np.float32) / SR
        tick = np.sin(2 * np.pi * (1550 if i % 2 == 0 else 1180) * tt) * np.exp(-tt * 110)
        mus.add(tick.astype(np.float32), tk, 0.10 * (1.0 if tk < 4.2 else max(0.0, 1 - (tk - 4.2) / 1.5)), -0.25 if i % 2 == 0 else 0.25)
    # win-beat rise into the reveal
    t_rise = BEATS[6]['t0']
    span = max(0.5, R1_T - t_rise)
    tr = np.arange(int(span * SR), dtype=np.float32) / SR
    pad = (osc(midi(57), span, 'soft') + 0.7 * osc(midi(64), span, 'soft') + 0.5 * osc(midi(69), span, 'sine', vibrato=0.005, vib_rate=5.0)) * 0.11
    pad *= (tr / span) ** 1.5
    mus.add(pad, t_rise, 1.0, 0.15)
    tt = np.arange(mus.n, dtype=np.float32) / SR
    fade = np.clip((end_groove - tt) / 0.5, 0, 1)
    mus.buf *= fade[:, None]

    # reveal bed
    rev = Track(dur)
    rev_chords = [(48, [60, 64, 67, 72]), (55, [59, 62, 67, 71]), (57, [60, 64, 69, 72]), (53, [60, 65, 69, 72])]
    seg = 2.0
    t_r = R1_T
    k = 0
    while t_r < dur:
        root, notes = rev_chords[k % 4]
        for m in notes:
            s = osc(midi(m), seg + 0.6, 'soft') * adsr(int((seg + 0.6) * SR), 0.2, 0.25, 0.7, 0.45)
            rev.add(s, t_r, 0.075, (m - 64) / 30.0)
        s = osc(midi(root - 12), seg, 'sine') * adsr(int(seg * SR), 0.05, 0.2, 0.7, 0.3)
        rev.add(s, t_r, 0.20, 0.0)
        for i in range(6):
            m = notes[i % len(notes)] + 12
            s = osc(midi(m), 0.30, 'soft') * adsr(int(0.30 * SR), 0.004, 0.08, 0.3, 0.12)
            rev.add(s, t_r + i * (seg / 6), 0.08, 0.25 if i % 2 else -0.25)
        t_r += seg
        k += 1
    rv = reverb(rev.buf[:, 0], decay=1.4, mix=0.3, seed=6)
    rev.buf = np.stack([rv, np.roll(rv, 240)], axis=1)

    # SFX
    sfx = Track(dur)

    def whoosh(t, g=0.22):
        sfx.add(sfx_whoosh(0.26, int(t * 100) % 999), t - 0.06, g, 0.0)

    for b in BEATS:
        whoosh(b['t0'])
        sfx.add(sfx_pop(470), b['t0'] + 0.02, 0.2, -0.2)
        sfx.add(sfx_thud(), b['t0'] + b['stamp_t'], 0.5, 0.0)
    # beat-specific sound accents on real game moments
    sfx.add(sfx_click(3), 5.30 + 0.35, 0.42, 0.15)          # jump stamp
    sfx.add(sfx_whoosh(0.3, 5), 5.30 + 0.30, 0.25, 0.0)
    sfx.add(sfx_click(4), 7.35 + 0.80, 0.42, -0.15)         # slide stamp
    sfx.add(sfx_whoosh(0.34, 6), 7.35 + 0.22, 0.26, 0.0)
    sfx.add(sfx_clank(1500, 2), 8.95 + 2.80, 0.34, 0.2)     # letter smashes the barricade
    sfx.add(sfx_cash(), 8.95 + 2.88, 0.34, 0.1)
    sfx.add(sfx_trombone(), 12.45 + 2.82, 0.36, 0.0)        # too late
    sfx.add(sfx_fanfare(), 16.05 + 2.17, 0.44, 0.0)         # delivered
    for (t, f0) in [(R1_T, 1046.5), (R1_T + 1.95, 1318.5), (END_T, 1568.0)]:
        sfx.add(sfx_chime(f0, 1.2), t, 0.16, 0.0)
        whoosh(t, 0.15)

    music = mus.buf + rev.buf * 0.95
    rv2 = reverb(music[:, 0], decay=0.9, mix=0.12, seed=10)
    music = np.stack([rv2, rv2], axis=1)
    music = duck(music, vo.buf, depth=0.5)
    mix = vo.buf * 1.0 + music * 0.58 + sfx.buf * 0.9
    mix = master(mix, peak=0.93)
    out_wav = os.path.join(AUDIO_DIR, 'mix.wav')
    write_wav(out_wav, mix)
    return out_wav


def main():
    global CLIP_PLAN
    cp = os.path.join(HERE, 'clips.json')
    if os.path.exists(cp):
        CLIP_PLAN = json.load(open(cp))
    mode = sys.argv[1] if len(sys.argv) > 1 else 'render'
    A = build_assets(STATE)
    if mode == 'stills':
        os.makedirs(STILLS, exist_ok=True)
        for i, ts in enumerate(sys.argv[2:]):
            t = float(ts)
            f = int(round(t * FPS))
            img = compose(A, f)
            p = os.path.join(STILLS, f'rush_{i:02d}_{t:05.2f}.png')
            img.save(p)
            print(p)
        return
    print(f'story end {R1_T:.2f}s, end card {END_T:.2f}s, total {TOTAL:.2f}s, frames {NFRAMES}', flush=True)
    wav = build_audio(A)
    print('audio:', wav, flush=True)
    out = OUT_MP4 if len(sys.argv) < 3 else sys.argv[2]

    def gen():
        for f in range(NFRAMES):
            yield compose(A, f)
            if f % 150 == 0:
                print(f'frame {f}/{NFRAMES}', flush=True)

    n = encode_video(gen(), wav, out, NFRAMES, crf=21)
    print('encoded', n, 'frames ->', out)


if __name__ == '__main__':
    main()
