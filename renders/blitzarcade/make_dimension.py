#!/usr/bin/env python3
"""WRONG DIMENSION ad Short: 'I tried to beat 15 rooms by staring at walls.'
Usage:
  python3 make_dimension.py stills 0.4 2.2 ...   -> renders/blitzarcade/stills/dim_XX.png
  python3 make_dimension.py render               -> renders/blitzarcade/wrong-dimension-ad-short.mp4
"""
import json
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shorts_lib import *  # noqa

ROOT = os.path.dirname(os.path.abspath(__file__))
FRAMES_DIR = os.path.join(ROOT, 'capture-dimension', 'frames')
AUDIO_DIR = os.path.join(ROOT, 'audio', 'dimension')
OUT_MP4 = os.path.join(ROOT, 'wrong-dimension-ad-short.mp4')
STILLS_DIR = os.path.join(ROOT, 'stills')

INK = (26, 22, 54)
CREAM = (251, 241, 218)
YELLOW = (255, 210, 92)
ORANGE = (229, 91, 43)
RED = (200, 40, 34)
TEAL = (24, 122, 112)
MINT = (111, 240, 196)
NAVY = (23, 22, 50)
DRAFT = (38, 35, 78)

DUR = json.load(open(os.path.join(AUDIO_DIR, 'durations.json')))['durations']
MAX_FRAME = 2038

# ------------------------------------------------------------------ beats
BEATS = [
    dict(vo='d01', gap=0.18,
         head="I TRIED TO BEAT 15 ROOMS BY STARING AT WALLS.", hl=(1,), head_size=70,
         deal="15 ROOMS · 3 CHAPTERS", deal2="ONE TRICK: WHAT YOU SEE",
         stamp=None, punch="STARE AT THE RIGHT WALL.",
         clips=[dict(src=(4, 20), crop=(960, 540, 1500)), dict(src=(24, 40), crop=(960, 540, 1640))],
         done=[], rooms=[]),
    dict(vo='d02', gap=0.18,
         head="ROOM 1: STAND ON THE EYE. LOOK AT THE SEAM.", hl=(1,), head_size=72,
         deal="EYE MARK + PAINTED SEAM", deal2="THE GAP",
         stamp=("REAL.", MINT, 2.05), punch="THE BRIDGE SHOWS UP.",
         clips=[dict(src=(38, 62), crop=(960, 560, 1600)), dict(src=(62, 128), crop=(960, 540, 1500))],
         done=[(2.05, 1)], rooms=[(1.55, 'THE GAP', '01')]),
    dict(vo='d03', gap=0.18,
         head="STAIRS FROM NOWHERE. TWO BRIDGES. FINE.", hl=(1,), head_size=76,
         deal="STAIRS FROM NOWHERE", deal2="TWO BRIDGES",
         stamp=("SNAP!", ORANGE, 1.75), punch="TWO BRIDGES. ONE ROOM.",
         clips=[dict(src=(312, 356), crop=(960, 540, 1500)), dict(src=(584, 644), crop=(960, 540, 1500))],
         done=[(1.10, 2), (1.75, 3)], rooms=[(0.75, 'STAIRS FROM NOWHERE', '03'), (1.70, 'TWO BRIDGES', '05')]),
    dict(vo='d04', gap=0.18,
         head="CHAPTER 2: DOORS.", hl=(1,), head_size=86,
         deal="PAINTED DOOR", deal2="REAL DOOR — FROM HERE",
         stamp=("REAL DOOR.", ORANGE, 2.05), punch="ONLY REAL FROM WHERE I STAND.",
         clips=[dict(src=(756, 784), crop=(960, 540, 1400)), dict(src=(784, 844), crop=(960, 540, 1500))],
         done=[(2.0, 6)], rooms=[(1.80, 'PAINTED DOOR', '06')]),
    dict(vo='d05', gap=0.18,
         head="SMALL DOOR. TRAPDOOR. CORNER DOOR.", hl=(0,), head_size=74,
         deal="AND THE WAY OUT", deal2="IS BEHIND ME?",
         stamp=("BEHIND YOU.", ORANGE, 2.85), punch="LOOK BACK.",
         clips=[dict(src=(888, 926), crop=(960, 540, 1500)), dict(src=(1032, 1072), crop=(960, 560, 1500)),
                dict(src=(1160, 1196), crop=(960, 540, 1500)), dict(src=(1300, 1346), crop=(960, 540, 1500))],
         done=[(0.45, 7), (1.15, 8), (1.85, 9), (2.55, 10)],
         rooms=[(0.45, 'SMALL DOOR', '07'), (1.15, 'LOOK DOWN', '08'), (1.85, 'CORNER DOOR', '09'), (2.52, 'LOOK BACK', '10')]),
    dict(vo='d06', gap=0.18,
         head="THEN THE ROOMS STOP AGREEING WITH GRAVITY.", hl=(1,), head_size=68,
         deal="CHAPTER 3: GRAVITY", deal2="THE FLOOR IS WHAT YOU SEE",
         stamp=("FLIP!", ORANGE, 0.85), punch="I FELL SIDEWAYS.",
         clips=[dict(src=(1412, 1442), crop=(960, 540, 1600)), dict(src=(1478, 1522), crop=(960, 540, 1500))],
         done=[(0.80, 11), (1.30, 12)], rooms=[(0.75, 'FALL SIDEWAYS', '11'), (1.28, 'SIDEWAYS', '12')]),
    dict(vo='d07', gap=0.18,
         head="LOOK AT THE ARROW. THE WALL BECOMES THE FLOOR.", hl=(1,), head_size=68,
         deal="LOOK AT THE MARKED FACE", deal2="THAT FACE IS THE FLOOR",
         stamp=("FLIP!", MINT, 2.35), punch="NOW I WALK ON THE CEILING.",
         clips=[dict(src=(1592, 1650), crop=(960, 540, 1500)), dict(src=(1736, 1766), crop=(960, 540, 1500))],
         done=[(2.2, 13)], rooms=[(2.0, 'AROUND THE ROOM', '13')]),
    dict(vo='d08', gap=0.18,
         head="UPSIDE-DOWN DOOR.", hl=(1,), head_size=86,
         deal="OPENED FROM THE CEILING", deal2="STILL A DOOR",
         stamp=("OPENED.", MINT, 1.55), punch="THE CEILING IS A FLOOR.",
         clips=[dict(src=(1770, 1816), crop=(960, 540, 1500))],
         done=[(1.5, 14)], rooms=[(1.35, 'UPSIDE-DOWN DOOR', '14')]),
    dict(vo='d09', gap=0.18,
         head="ROOM 15: WRONG DIMENSION.", hl=(1,), head_size=82,
         deal="WALKING ON THE WALL", deal2="A HOLE IN THE FLOOR",
         stamp=("WALL.", ORANGE, 2.75), punch="NOTHING IS WHERE IT SHOULD BE.",
         clips=[dict(src=(1864, 1902), crop=(960, 540, 1500)), dict(src=(1902, 1964), crop=(960, 540, 1500))],
         done=[(2.7, 15)], rooms=[(2.55, 'WRONG DIMENSION', '15')]),
    dict(vo='d10', gap=0.18,
         head="AND THE DOOR OPENS. 15 FOR 15.", hl=(1,), head_size=80,
         deal="ROOMS DONE", deal2="15 / 15",
         stamp=("OUT!", MINT, 1.60), punch="I FOUND THE WAY OUT.",
         clips=[dict(src=(1968, 2030), crop=(960, 560, 1250)), dict(src=(2006, 2030), crop=(960, 520, 980))],
         done=[], rooms=[]),
    dict(vo='d11', gap=0.18,
         head="ONE RULE THE WHOLE TIME...", hl=(0,), head_size=78,
         deal="TRUST THE VIEW", deal2="BEFORE THE BRIDGE IS THERE",
         stamp=("WAIT.", ORANGE, 2.05), punch="WHY DOES THAT SOUND FAMILIAR?",
         clips=[dict(src=(46, 58), crop=(960, 540, 1400)), dict(src=(1992, 2028), crop=(960, 550, 1000))],
         done=[], rooms=[]),
]

# compute beat times
_t = 0.0
for _b in BEATS:
    _b['t0'] = _t
    _b['dur'] = DUR[_b['vo']] + _b['gap']
    _b['t1'] = _t + _b['dur']
    _t = _b['t1']
R1_T = _t
R2_T = R1_T + DUR['r1']
R3_T = R2_T + DUR['r2']
TOTAL = max(44.0, R3_T + DUR['r3'] + 0.6)
NFRAMES = int(round(TOTAL * FPS))

# expand clips to absolute times
for _b in BEATS:
    clips = _b['clips']
    fixed = sum(c.get('dur', 0) for c in clips)
    flex = [c for c in clips if 'dur' not in c]
    rem = _b['dur'] - fixed
    for c in flex:
        c['dur'] = rem / len(flex)
    ct = _b['t0']
    for c in clips:
        c['start'] = ct
        c['end'] = ct + c['dur']
        c['crop2'] = c.get('crop2', c['crop'])
        ct = c['end']

ROOM_EVENTS = []
for _b in BEATS:
    for (dt, name, num) in _b['rooms']:
        ROOM_EVENTS.append((_b['t0'] + dt, name, num))
ROOM_EVENTS.sort(key=lambda e: e[0])


# ------------------------------------------------------------------ backgrounds
def make_bg_draft():
    rng = np.random.default_rng(23)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = DRAFT
    yy, xx = np.mgrid[0:H, 0:W]
    # drafting grid: fine squares + heavier every 5
    fine = ((xx % 38 == 0) | (yy % 38 == 0)).astype(np.float32)
    heavy = ((xx % 190 == 0) | (yy % 190 == 0)).astype(np.float32)
    base += fine[..., None] * 9.0 + heavy[..., None] * 9.0
    # warm glow top, cool corners
    d = np.sqrt(((xx - W / 2) / (W * 0.66)) ** 2 + ((yy - H * 0.42) / (H * 0.62)) ** 2)
    base *= np.clip(1.18 - 0.42 * d ** 2, 0.6, 1.18)[..., None]
    small = rng.normal(0, 1, (H // 64, W // 64)).astype(np.float32)
    blotch = np.array(Image.fromarray(small).resize((W, H), Image.BICUBIC))
    base += blotch[..., None] * 5.0 + rng.normal(0, 3.0, (H, W, 1))
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    d2 = ImageDraw.Draw(img)
    # pencil compass arcs and dashes
    rnd = random.Random(11)
    for cx, cy, r in [(880, 330, 120), (140, 1500, 170), (930, 1500, 110)]:
        d2.arc([cx - r, cy - r, cx + r, cy + r], rnd.randint(0, 90), rnd.randint(200, 340), fill=(235, 225, 200, 42), width=3)
    for _ in range(9):
        x0, y0 = rnd.randint(40, 980), rnd.randint(120, 1780)
        pts = [(x0 + i * 16, y0 + math.sin(i * 0.8 + rnd.random()) * 8) for i in range(rnd.randint(4, 8))]
        d2.line(pts, fill=(235, 225, 200, 34), width=2)
    # torn cream blueprint edges top/bottom
    top, _ = torn_paper(W, 26, (224, 210, 180), seed=221, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, _ = torn_paper(W, 26, (224, 210, 180), seed=222, edge=7, pad=0, shadow=False)
    img.alpha_composite(bot, (0, H - 26))
    return img


def make_bg_reveal():
    rng = np.random.default_rng(29)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (20, 18, 42)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H * 0.45) / (H * 0.6)) ** 2)
    glow = np.clip(1.4 - 0.8 * d ** 2, 0.32, 1.4)
    base *= glow[..., None]
    base[..., 0] *= 1.08
    base[..., 2] *= 1.06
    base += rng.normal(0, 3.5, (H, W, 1))
    fine = ((xx % 64 == 0) | (yy % 64 == 0)).astype(np.float32)
    base += fine[..., None] * 5.0
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    top, _ = torn_paper(W, 24, (146, 110, 70), seed=231, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, _ = torn_paper(W, 24, (146, 110, 70), seed=232, edge=7, pad=0, shadow=False)
    img.alpha_composite(bot, (0, H - 24))
    return img


# ------------------------------------------------------------------ static layers
def marker_line(text, size, color, hl_color=YELLOW, maxw=980, seed=0, hl_all=True, align='center', font_name='marker', stroke=0, stroke_fill=None):
    f = font(font_name, size)
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lines = wrap_lines(d0, text, f, maxw)
    asc, desc = f.getmetrics()
    lh = asc + desc
    gap = 4
    tw = max(d0.textlength(ln, font=f) for ln in lines)
    th = lh * len(lines) + gap * (len(lines) - 1)
    pad = 16
    layer = Image.new('RGBA', (int(tw) + pad * 2 + 20, int(th) + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cy = pad
    for i, ln in enumerate(lines):
        lw = d.textlength(ln, font=f)
        px = pad + 10 + (tw - lw) / 2 if align == 'center' else pad + 10
        if hl_all:
            hw = int(lw + 26)
            hh = int(lh * 0.64)
            hl = highlight(hw, hh, color=hl_color, seed=seed * 5 + i)
            layer.alpha_composite(hl, (int(px - 13 - 6), int(cy + lh * 0.52 - hh / 2 - 6)))
            d = ImageDraw.Draw(layer)
        d.text((px, cy), ln, font=f, fill=color, stroke_width=stroke, stroke_fill=stroke_fill)
        cy += lh + gap
    return layer


def doodle_eye(size=150, color=MINT, seed=0):
    layer = Image.new('RGBA', (size + 30, int(size * 0.72) + 30), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = layer.width / 2, layer.height / 2
    w, h = size, int(size * 0.56)
    pts = []
    n = 28
    for i in range(n + 1):
        t = i / n
        x = cx - w / 2 + w * t
        y = cy - math.sin(t * math.pi) * h / 2
        pts.append((x, y))
    for i in range(n + 1):
        t = i / n
        x = cx + w / 2 - w * t
        y = cy + math.sin(t * math.pi) * h / 2
        pts.append((x, y))
    d.line(pts + [pts[0]], fill=CREAM, width=9, joint='curve')
    d.ellipse([cx - w * 0.18, cy - w * 0.18, cx + w * 0.18, cy + w * 0.18], fill=color, outline=CREAM, width=7)
    d.ellipse([cx - w * 0.07, cy - w * 0.07, cx + w * 0.07, cy + w * 0.07], fill=INK)
    return layer


def doodle_bridge(w=360, h=140, seed=0):
    layer = Image.new('RGBA', (w + 30, h + 30), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x0, y0 = 15, 15
    # two cliffs
    d.polygon([(x0, y0 + h), (x0, y0 + h * 0.35), (x0 + w * 0.22, y0 + h * 0.35), (x0 + w * 0.22, y0 + h)], fill=(58, 52, 112), outline=CREAM)
    d.line([(x0, y0 + h), (x0, y0 + h * 0.35), (x0 + w * 0.22, y0 + h * 0.35), (x0 + w * 0.22, y0 + h)], fill=CREAM, width=7, joint='curve')
    d.polygon([(x0 + w * 0.78, y0 + h), (x0 + w * 0.78, y0 + h * 0.35), (x0 + w, y0 + h * 0.35), (x0 + w, y0 + h)], fill=(58, 52, 112), outline=CREAM)
    d.line([(x0 + w * 0.78, y0 + h), (x0 + w * 0.78, y0 + h * 0.35), (x0 + w, y0 + h * 0.35), (x0 + w, y0 + h)], fill=CREAM, width=7, joint='curve')
    # ghost planks (dashed)
    for i in range(5):
        px0 = x0 + w * (0.24 + i * 0.11)
        px1 = px0 + w * 0.095
        d.line([(px0, y0 + h * 0.42), (px1, y0 + h * 0.42)], fill=ORANGE, width=10)
        d.line([(px0, y0 + h * 0.58), (px1, y0 + h * 0.58)], fill=ORANGE, width=10)
    return layer


def build_assets():
    A = {}
    A['bg'] = make_bg_draft()
    A['bg_reveal'] = make_bg_reveal()

    # header
    hdr = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(330, 62, color=(254, 246, 228), alpha=238, seed=33).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp, 34, 22)
    d = ImageDraw.Draw(hdr)
    d.text((34 + 165, 22 + 31), "BLITZ ARCADE", font=font('archivo', 30), fill=INK, anchor='mm')
    tp2 = tape(330, 62, color=(255, 210, 92), alpha=242, seed=34).rotate(2.0, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp2, 712, 22)
    d = ImageDraw.Draw(hdr)
    d.text((712 + 165, 22 + 31), "WRONG DIMENSION", font=font('marker', 30), fill=INK, anchor='mm')
    d.text((540, 56), "AD BREAK · 02", font=font('type', 26), fill=CREAM, anchor='mm')
    A['header'] = hdr

    # footer
    strip, sp = torn_paper(1040, 96, (20, 18, 44), seed=241, edge=6, pad=14, shadow_alpha=0.55)
    d = ImageDraw.Draw(strip)
    d.text((strip.width / 2, sp + 28), "WRONG DIMENSION  ·  PLAY FREE AT ARCADE VAULT", font=font('marker', 36), fill=CREAM, anchor='mm')
    d.text((strip.width / 2, sp + 68), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 30), fill=YELLOW, anchor='mm')
    A['footer'] = strip
    A['footer_pos'] = (20, 1782)

    for bi, b in enumerate(BEATS):
        rot = (-1.2, 1.0, -0.8, 1.2, -1.0, 0.9, -1.1, 1.0, -0.9, 1.1, -1.0)[bi % 11]
        head, hpad = text_card(b['head'], 'marker', b.get('head_size', 78), INK, 1000, CREAM, seed=300 + bi,
                               hl_lines=b['hl'], hl_color=YELLOW, pad_x=44, pad_y=26, rot=rot, edge=10, gap=2)
        b['head_layer'] = head
        b['head_pos'] = (540 - head.width / 2, 100 - hpad)

        deal_txt = b['deal'] + (("\n" + b['deal2']) if b['deal2'] else "")
        deal, dpad = text_card(deal_txt, 'marker', 44, INK, 800, (255, 224, 140), seed=320 + bi,
                               hl_lines=(), pad_x=30, pad_y=18, rot=(-0.8 if bi % 2 else 0.8), edge=9, gap=0)
        b['deal_layer'] = deal
        b['deal_pos'] = (540 - deal.width / 2, 1270 - deal.height / 2)

        if b['stamp']:
            st_txt, st_col, st_t = b['stamp']
            st_size = 80 if len(st_txt) <= 5 else (62 if len(st_txt) <= 8 else 46)
            st = stamp_layer(st_txt, st_col, st_size, 'archivo', seed=340 + bi, angle=(-9 if bi % 2 else 8))
            b['stamp_layer'] = st
            b['stamp_pos'] = (900 - st.width / 2, 1408 - st.height / 2)
            b['stamp_t'] = st_t
        else:
            b['stamp_layer'] = None

        b['punch_layer'] = marker_line(b['punch'], 46, CREAM, hl_color=(58, 52, 112), maxw=960, seed=400 + bi)
        b['punch_pos'] = (540 - b['punch_layer'].width / 2, 1500 - b['punch_layer'].height / 2)

    # rooms tracker strip
    strip, sp = torn_paper(1000, 200, (244, 234, 212), seed=251, edge=6, pad=14, shadow_alpha=0.45)
    A['tracker_strip'] = strip
    A['tracker_pos'] = (40 - 14, 962 - 14)
    A['tracker_sp'] = sp
    boxes = []
    for i in range(15):
        bx_, bxp = torn_paper(56, 108, (250, 243, 226), seed=260 + i, edge=4, pad=6, shadow_alpha=0.3)
        boxes.append((bx_, bxp))
    A['boxes'] = boxes
    A['box_x'] = [76 + i * 60 for i in range(15)]
    A['box_y'] = [1018] * 15
    A['tag_cache'] = {}

    # ---------------- reveal assets
    rh = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(560, 62, color=(254, 246, 228), alpha=238, seed=43).rotate(-1.5, resample=Image.BICUBIC, expand=True)
    blit(rh, tp, 260, 24)
    d = ImageDraw.Draw(rh)
    d.text((540, 24 + 31), "BLITZ ARCADE  ·  ONE MORE THING", font=font('archivo', 28), fill=INK, anchor='mm')
    A['rev_header'] = rh

    A['eye'] = doodle_eye(190, MINT)
    A['bridge'] = doodle_bridge(420, 150)
    A['arrow'] = doodle_arrow(150, color=CREAM, width=9, seed=2, curve=0.3)

    A['compact'] = marker_line("15 ROOMS  ·  1 RULE  ·  TRUST THE VIEW", 46, CREAM, hl_color=(66, 58, 120), maxw=1000, seed=71)
    A['clue1'] = marker_line("TRUST THE VIEW BEFORE THE BRIDGE IS THERE.", 58, CREAM, hl_color=(66, 58, 120), maxw=960, seed=72)
    A['clue2'] = marker_line("THAT'S FAITH.", 70, YELLOW, maxw=960, seed=73, hl_all=False)
    A['clue3'] = marker_line("SOUND FAMILIAR?", 64, CREAM, maxw=960, seed=74, hl_all=True)

    # verse card
    verse, vp = text_card("“We live by faith,\nnot by sight.”", 'lora', 66, INK, 960, CREAM, seed=281,
                          hl_lines=(), pad_x=50, pad_y=30, rot=-0.6, edge=10, gap=6, line_spacing=88)
    A['verse_card'] = verse
    A['verse_pos'] = (540 - verse.width / 2, 214 - vp)
    A['verse_ref'] = stamp_layer("2 CORINTHIANS 5:7", RED, 40, 'archivo', seed=282, angle=-3)
    A['verse_ref_pos'] = (540 - A['verse_ref'].width / 2, 200 - A['verse_ref'].height / 2)

    # gospel card + lines
    gospel_lines = ["Jesus asks us to follow him", "before we see the whole road.", "He gave his life on the cross", "and rose again, so everyone",
                    "who trusts him can walk with him."]
    f = font('marker', 38)
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lh = sum(f.getmetrics()) + 6
    gw = 1000
    gh = int(lh * len(gospel_lines) + 60)
    gcard, gp = torn_paper(gw, gh, (238, 226, 200), seed=283, edge=10, pad=16, shadow_alpha=0.45)
    A['gospel_card'] = gcard
    A['gospel_pos'] = (540 - gcard.width / 2, 560 - gp)
    A['gospel_lines'] = []
    for i, ln in enumerate(gospel_lines):
        lw = d0.textlength(ln, font=f)
        lay = Image.new('RGBA', (int(lw) + 60, int(lh) + 20), (0, 0, 0, 0))
        dd = ImageDraw.Draw(lay)
        if i in (2, 4):
            hl = highlight(int(lw + 24), int(lh * 0.62), color=YELLOW, seed=390 + i)
            lay.alpha_composite(hl, (10, 14))
            dd = ImageDraw.Draw(lay)
        dd.text((30, 8), ln, font=f, fill=INK)
        A['gospel_lines'].append((lay, 540 - lay.width / 2, 560 + 28 + i * lh - 8))

    # question card
    q, qp = text_card("WHAT HAS GOD ASKED YOU TO TRUST HIM WITH?", 'marker', 62, INK, 980, (255, 210, 92), seed=285,
                      hl_lines=(), pad_x=44, pad_y=30, rot=1.2, edge=10, gap=2)
    A['q_card'] = q
    A['q_pos'] = (540 - q.width / 2, 1120 - qp)
    A['q_comment'] = stamp_layer("COMMENT BELOW", RED, 44, 'archivo', seed=286, angle=-4)
    A['q_arrow'] = doodle_arrow(120, color=RED, width=9, seed=8, curve=0.2).rotate(-90, expand=True)

    # end card
    ec, ep = torn_paper(1000, 290, (20, 18, 44), seed=287, edge=8, pad=16, shadow_alpha=0.55)
    d = ImageDraw.Draw(ec)
    d.text((ec.width / 2, ep + 62), "WRONG DIMENSION", font=font('anton', 80), fill=YELLOW, anchor='mm')
    d.text((ec.width / 2, ep + 148), "Play free at Arcade Vault", font=font('marker', 52), fill=CREAM, anchor='mm')
    d.text((ec.width / 2, ep + 220), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 34), fill=CREAM, anchor='mm')
    A['end_card'] = ec
    A['end_pos'] = (540 - ec.width / 2, 1556 - ep)
    return A


# ------------------------------------------------------------------ dynamic drawing
def draw_tracker(canvas, A, t, done_n, cur_room, done_pop_t):
    blit(canvas, A['tracker_strip'], *A['tracker_pos'])
    d = ImageDraw.Draw(canvas)
    d.text((70, 990), "ROOMS", font=font('marker', 34), fill=INK, anchor='lm')
    d.text((1012, 990), f"CLEARED {done_n:02d} / 15", font=font('marker', 34), fill=INK, anchor='rm')
    for i in range(15):
        bx_, bxp = A['boxes'][i]
        x, y = A['box_x'][i], A['box_y'][i]
        state = 'done' if i < done_n else ('cur' if i == cur_room else 'future')
        if state == 'future':
            lay = bx_.copy()
            lay.putalpha(lay.getchannel('A').point(lambda v: int(v * 0.45)))
            blit(canvas, lay, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.text((x + 28, y + 54), str(i + 1), font=font('anton', 32), fill=(70, 60, 110, 140), anchor='mm')
        elif state == 'cur':
            blit(canvas, bx_, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 3, y + 3, x + 53, y + 105], radius=6, fill=(255, 210, 92, 235), outline=INK, width=3)
            d.text((x + 28, y + 54), str(i + 1), font=font('anton', 32), fill=INK, anchor='mm')
        else:
            blit(canvas, bx_, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 3, y + 3, x + 53, y + 105], radius=6, fill=(24, 122, 112, 235))
            d.text((x + 28, y + 54), str(i + 1), font=font('anton', 32), fill=CREAM, anchor='mm')
            pop = 1.0
            if done_pop_t is not None and i == done_n - 1:
                u = clamp((t - done_pop_t) / 0.28)
                pop = 0.6 + 0.4 * ease_out_back(u)
            pts = [(x + 36, y + 16), (x + 44, y + 28), (x + 56, y + 6)]
            pts = [(x + 28 + (px - (x + 28)) * pop, y + 54 + (py - (y + 54)) * pop) for px, py in pts]
            d.line(pts, fill=(255, 235, 140), width=7, joint='curve')


def draw_ticker(canvas, A, t):
    items = [(et, n, num) for (et, n, num) in ROOM_EVENTS if et <= t][-6:]
    for k, (et, name, num) in enumerate(items):
        key = (name, num)
        if key not in A['tag_cache']:
            tag, tp = torn_paper(310, 78, (250, 243, 226), seed=sum(ord(ch) for ch in name) % 9999, edge=5, pad=8, shadow_alpha=0.35)
            dd = ImageDraw.Draw(tag)
            dd.text((tp + 16, tp + 39), num, font=font('anton', 34), fill=ORANGE, anchor='lm')
            dd.text((tp + 62, tp + 39), name, font=font('type', 25), fill=INK, anchor='lm')
            A['tag_cache'][key] = (tag, tp)
        tag, tp = A['tag_cache'][key]
        col, row = k % 3, k // 3
        cx = 60 + 155 + col * 330
        cy = 1622 + row * 86
        newest = (k == len(items) - 1)
        if newest:
            u = clamp((t - et) / 0.22)
            sc = 0.7 + 0.3 * ease_out_back(u)
            blit_scaled(canvas, tag, cx, cy, scale=sc, alpha=clamp(u * 2.2))
        else:
            blit(canvas, tag, cx - tag.width / 2, cy - tag.height / 2)


def done_at(b, t):
    n = 0
    pop_t = None
    idx = BEATS.index(b)
    for j in range(idx - 1, -1, -1):
        if BEATS[j]['done']:
            n = BEATS[j]['done'][-1][1]
            break
    for (dt, v) in b['done']:
        if t >= b['t0'] + dt:
            n = v
            pop_t = b['t0'] + dt
    return n, pop_t


def current_beat(t):
    for b in BEATS:
        if b['t0'] <= t < b['t1']:
            return b
    return BEATS[-1]


_frame_cache = {'idx': -1, 'img': None}


def load_src(idx):
    idx = max(0, min(MAX_FRAME, int(idx)))
    if _frame_cache['idx'] != idx:
        _frame_cache['img'] = Image.open(os.path.join(FRAMES_DIR, f'f_{idx:05d}.jpg')).convert('RGB')
        _frame_cache['idx'] = idx
    return _frame_cache['img']


def clip_for(b, t):
    for c in b['clips']:
        if c['start'] <= t < c['end'] or c is b['clips'][-1]:
            u = clamp((t - c['start']) / max(1e-6, c['end'] - c['start']))
            a, bb = c['src']
            idx = int(round(a + (bb - 1 - a) * u))
            crop = tuple(lerp(c['crop'][k], c['crop2'][k], u) for k in range(3))
            return idx, crop
    c = b['clips'][-1]
    return c['src'][0], c['crop']


def compose_gameplay(A, t):
    b = current_beat(t)
    canvas = A['bg'].copy()
    lt = t - b['t0']
    shake_x = shake_y = 0
    if b['stamp_layer'] is not None:
        dt = t - (b['t0'] + b['stamp_t'])
        if 0 <= dt < 0.22:
            amp = 10 * (1 - dt / 0.22)
            shake_x = amp * math.sin(dt * 90)
            shake_y = amp * math.cos(dt * 70)

    idx, crop = clip_for(b, t)
    src = load_src(idx)
    panel = make_panel(src, crop, 1000, 562, angle=-0.7, seed=13, grade=(1.05, 1.05))
    blit(canvas, panel, 540 - panel.width / 2 + shake_x, 632 - panel.height / 2 + shake_y)
    blit(canvas, A['header'], 0, 0)

    # head card
    if b is BEATS[0]:
        sc, al = 1.0, 1.0
    else:
        u = clamp(lt / 0.16)
        sc = 1.14 - 0.14 * ease_out(u)
        al = clamp(u * 2.5)
    blit_scaled(canvas, b['head_layer'], 540 + shake_x, 100 + b['head_layer'].height / 2 + shake_y, scale=sc, alpha=al)

    # deal card
    du = clamp((lt - 0.08) / 0.16)
    if b is BEATS[0]:
        du = 1.0
    if du > 0:
        sc = 1.16 - 0.16 * ease_out(du)
        blit_scaled(canvas, b['deal_layer'], 540 + shake_x, 1270 + shake_y, scale=sc, alpha=clamp(du * 2.5))

    # stamp
    if b['stamp_layer'] is not None:
        su = clamp((lt - b['stamp_t']) / 0.11)
        if su > 0:
            sc = 1.9 - 0.9 * ease_out(su)
            blit_scaled(canvas, b['stamp_layer'], 900 + shake_x, 1408 + shake_y, scale=sc, alpha=clamp(su * 3))

    # punch line
    pu = clamp((lt - 0.22) / 0.16)
    if b is BEATS[0]:
        pu = 1.0
    if pu > 0:
        sc = 1.12 - 0.12 * ease_out(pu)
        blit_scaled(canvas, b['punch_layer'], 540 + shake_x, 1500 + shake_y, scale=sc, alpha=clamp(pu * 2.5))

    dn, pop_t = done_at(b, t)
    cur_room = None
    for (et, n, num) in ROOM_EVENTS:
        if et <= t:
            cur_room = None
    # next room number is shown as the current box until it is cleared
    for i in range(15):
        pass
    next_room = min(14, dn)
    draw_tracker(canvas, A, t, dn, next_room, pop_t)
    draw_ticker(canvas, A, t)
    blit(canvas, A['footer'], *A['footer_pos'])
    return canvas


def compose_reveal(A, t):
    canvas = A['bg_reveal'].copy()
    blit(canvas, A['rev_header'], 0, 0)

    if t < R2_T + 0.25:
        fade = 1.0 if t < R2_T else clamp(1 - (t - R2_T) / 0.25)
        u = clamp((t - (R1_T + 0.08)) / 0.3)
        if u > 0:
            blit_scaled(canvas, A['bridge'], 540, 300, scale=0.75 + 0.25 * ease_out_back(u), alpha=clamp(u * 2.5) * fade)
            blit_scaled(canvas, A['eye'], 540, 490, scale=0.6 + 0.4 * ease_out_back(clamp((t - (R1_T + 0.35)) / 0.3)), alpha=clamp((t - (R1_T + 0.35)) / 0.25) * fade)
        for (key, tt, yy) in [('clue1', R1_T + 0.35, 790), ('clue2', R1_T + 1.15, 930), ('clue3', R1_T + 1.75, 1080)]:
            u2 = clamp((t - tt) / 0.2)
            if u2 > 0:
                lay = A[key]
                blit_scaled(canvas, lay, 540, yy, scale=1.1 - 0.1 * ease_out(u2), alpha=clamp(u2 * 2.5) * fade)
    else:
        u = clamp((t - (R2_T + 0.15)) / 0.2)
        blit_scaled(canvas, A['compact'], 540, 128, scale=1.06 - 0.06 * ease_out(u), alpha=clamp(u * 2.5))

    if t >= R2_T:
        u = clamp((t - R2_T) / 0.18)
        sc = 1.12 - 0.12 * ease_out(u)
        blit_scaled(canvas, A['verse_card'], 540, 214 + A['verse_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        blit_scaled(canvas, A['verse_ref'], 540, 200, scale=sc, alpha=clamp(u * 2.5))
        gu = clamp((t - (R2_T + 0.35)) / 0.2)
        if gu > 0:
            blit_scaled(canvas, A['gospel_card'], 540, 560 + A['gospel_card'].height / 2, scale=1.08 - 0.08 * ease_out(gu), alpha=clamp(gu * 2.5))
            times = [0.15, 1.25, 2.35, 3.45, 4.45]
            for i, (lay, lx, ly) in enumerate(A['gospel_lines']):
                lu = clamp((t - (R2_T + times[i])) / 0.18)
                if lu > 0:
                    blit_scaled(canvas, lay, lx + lay.width / 2, ly + lay.height / 2, scale=1.1 - 0.1 * ease_out(lu), alpha=clamp(lu * 2.5))

    if t >= R3_T:
        u = clamp((t - R3_T) / 0.16)
        sc = 1.16 - 0.16 * ease_out(u)
        blit_scaled(canvas, A['q_card'], 540, 1140 + A['q_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        cu = clamp((t - (R3_T + 0.30)) / 0.18)
        if cu > 0:
            blit_scaled(canvas, A['q_comment'], 540, 1140 + A['q_card'].height + 52, scale=1.2 - 0.2 * ease_out(cu), alpha=clamp(cu * 2.5))
            blit_scaled(canvas, A['q_arrow'], 540, 1140 + A['q_card'].height + 142, scale=1.0, alpha=clamp(cu * 2.5))

    eu = clamp((t - (R1_T + 0.25)) / 0.22)
    if eu > 0:
        pulse = 1.0
        if t >= R3_T:
            pulse = 1.0 + 0.035 * math.sin((t - R3_T) * 9.0) * clamp(1 - (t - R3_T) / 1.2)
        sc = (1.12 - 0.12 * ease_out(eu)) * pulse
        blit_scaled(canvas, A['end_card'], 540, 1556 + A['end_card'].height / 2, scale=sc, alpha=clamp(eu * 2.5))
    return canvas


def compose(A, f):
    t = f / FPS
    if t < R1_T:
        canvas = compose_gameplay(A, t)
    else:
        canvas = compose_reveal(A, t)
    return finish_frame(canvas, f)


# ------------------------------------------------------------------ audio
def build_audio(A):
    dur = TOTAL
    vo_tr = Track(dur)
    vo_events = [(b['t0'], b['vo']) for b in BEATS] + [(R1_T, 'r1'), (R2_T, 'r2'), (R3_T, 'r3')]
    for (t0, lid) in vo_events:
        wav = load_wav_mono(os.path.join(AUDIO_DIR, lid + '.wav'))
        wav = wav / (np.max(np.abs(wav)) + 1e-9) * 0.92
        vo_tr.add(wav, t0, 1.0, 0.0)

    # ---------------- gameplay music (116 BPM puzzle-box synth)
    bpm = 116.0
    beat = 60.0 / bpm
    mus = Track(dur)
    chords = [(57, [57, 60, 64]), (64, [64, 67, 71]), (53, [53, 57, 60]), (55, [55, 59, 62])]
    end_groove = R1_T + 0.15
    nbars = int(end_groove / (4 * beat)) + 1
    for bar in range(nbars):
        t_bar = bar * 4 * beat
        if t_bar >= end_groove:
            break
        root, triad = chords[bar % 4]
        for k in range(4):
            tk = t_bar + k * beat
            n = int(0.2 * SR); tt = np.arange(n) / SR
            kick = np.sin(2 * np.pi * (52 + 80 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 16)
            mus.add(kick.astype(np.float32), tk, 0.52, 0.0)
            if k in (1, 3):
                sn = fft_filter(noise(0.15, 300 + bar * 5 + k), lo=1200, hi=7000, order=2) * np.exp(-np.arange(int(0.15 * SR)) / SR * 30)
                mus.add(sn.astype(np.float32), tk, 0.26, 0.05)
            for h in (0.0, 0.5):
                th = tk + h * beat
                hn = int(0.045 * SR); ht = np.arange(hn) / SR
                hat = fft_filter(noise(0.045, int(th * 900) % 9999), lo=6500, hi=12000, order=2) * np.exp(-ht * 80)
                mus.add(hat.astype(np.float32), th, 0.10 if h == 0 else 0.06, -0.25 if h == 0 else 0.25)
        # bouncy bass
        bass_pat = [(0.0, 0, 0.4), (0.5, 0, 0.3), (1.0, 7, 0.3), (1.5, 0, 0.35), (2.0, 12, 0.3), (2.5, 7, 0.3), (3.0, 0, 0.35), (3.5, 7, 0.3)]
        for (bt, semi, d) in bass_pat:
            f0 = midi(root - 12 + semi)
            s = osc(f0, d * beat, 'tri') * adsr(int(d * beat * SR), 0.004, 0.05, 0.6, 0.04)
            s = fft_filter(s, hi=700, order=2)
            mus.add(s, t_bar + bt * beat, 0.46, 0.0)
        # arpeggio sparkle
        arp = [(0.0, 69), (0.25, 76), (0.5, 72), (0.75, 76), (1.0, 69), (1.25, 79), (1.5, 72), (1.75, 76),
               (2.0, 69), (2.25, 76), (2.5, 74), (2.75, 72), (3.0, 69), (3.25, 72), (3.5, 76), (3.75, 72)]
        if bar % 2 == 1:
            arp = [(bt, m + 2) for (bt, m) in arp]
        for (bt, m) in arp:
            s = osc(midi(m + 12), 0.2, 'square') * adsr(int(0.2 * SR), 0.003, 0.04, 0.25, 0.05)
            s = fft_filter(s, hi=3200, order=2)
            mus.add(s, t_bar + bt * beat, 0.095, 0.3 if bt % 0.5 == 0 else -0.3)
        # crystalline chord pluck on bar start
        for m in triad:
            s = osc(midi(m + 12), 0.7, 'soft') * adsr(int(0.7 * SR), 0.005, 0.15, 0.2, 0.3)
            mus.add(s, t_bar, 0.075, (m - 63) / 40.0)
    tt = np.arange(mus.n) / SR
    fade = np.clip((end_groove - tt) / 0.7, 0, 1)
    mus.buf *= fade[:, None]

    # ---------------- reveal bed
    rev = Track(dur)
    rev_chords = [(48, [60, 64, 67, 72]), (55, [59, 62, 67, 71]), (57, [60, 64, 69, 72]), (53, [60, 65, 69, 72])]
    seg = 2.75
    t_r = R1_T
    k = 0
    while t_r < dur:
        root, notes = rev_chords[k % 4]
        for m in notes:
            s = osc(midi(m), seg + 0.6, 'soft') * adsr(int((seg + 0.6) * SR), 0.25, 0.3, 0.7, 0.5)
            rev.add(s, t_r, 0.075, (m - 64) / 30.0)
        s = osc(midi(root - 12), seg, 'sine') * adsr(int(seg * SR), 0.05, 0.2, 0.7, 0.3)
        rev.add(s, t_r, 0.22, 0.0)
        for i in range(8):
            m = notes[i % len(notes)] + 12
            s = osc(midi(m), 0.32, 'soft') * adsr(int(0.32 * SR), 0.004, 0.08, 0.3, 0.12)
            rev.add(s, t_r + i * (seg / 8), 0.085, 0.25 if i % 2 else -0.25)
        t_r += seg
        k += 1
    rev.buf = reverb(rev.buf[:, 0], decay=1.4, mix=0.3, seed=5)[:, None] * np.array([[1.0, 1.0]], dtype=np.float32)
    rev.buf = np.stack([rev.buf[:, 0], np.roll(rev.buf[:, 0], 240)], axis=1)

    # ---------------- SFX
    sfx = Track(dur)

    def whoosh(t, g=0.22):
        sfx.add(sfx_whoosh(0.26, int(t * 100) % 999), t - 0.06, g, 0.0)

    for b in BEATS:
        whoosh(b['t0'])
        sfx.add(sfx_pop(560), b['t0'] + 0.02, 0.22, -0.2)
        sfx.add(sfx_pop(420), b['t0'] + 0.10, 0.18, 0.2)
        for (dt, v) in b['done']:
            sfx.add(sfx_clank(1500, int(b['t0'] * 37) % 999), b['t0'] + dt, 0.30, 0.1)
            sfx.add(sfx_chime(880 + 110 * (v % 5)), b['t0'] + dt + 0.02, 0.16, -0.15)
        if b['stamp_layer'] is not None:
            sfx.add(sfx_thud(), b['t0'] + b['stamp_t'], 0.5, 0.0)
    # big wins
    sfx.add(sfx_fanfare(), BEATS[9]['t0'] + 1.5, 0.32, 0.0)
    sfx.add(sfx_chime(1318.5, 1.4), BEATS[9]['t0'] + 0.9, 0.18, 0.0)
    # gravity whoosh flips
    for tt_ in [BEATS[5]['t0'] + 0.78, BEATS[6]['t0'] + 2.1]:
        sfx.add(sfx_whoosh(0.4, int(tt_ * 10) % 99), tt_, 0.32, 0.0)
    # reveal chimes
    for (t, f0) in [(R1_T, 1046.5), (R2_T, 1318.5), (R3_T, 1568.0)]:
        n = int(1.2 * SR); tt = np.arange(n) / SR
        ch = (np.sin(2 * np.pi * f0 * tt) + 0.5 * np.sin(2 * np.pi * f0 * 2 * tt)) * np.exp(-tt * 4.5)
        sfx.add(ch.astype(np.float32), t, 0.16, 0.0)
        whoosh(t, 0.16)

    # ---------------- mix
    music = mus.buf + rev.buf * 0.95
    music = reverb(music[:, 0], decay=0.8, mix=0.1, seed=9)[:, None] * np.array([[1.0, 1.0]], dtype=np.float32)
    music = np.stack([music[:, 0], music[:, 0]], axis=1)
    music = duck(music, vo_tr.buf, depth=0.5)
    mix = vo_tr.buf * 1.0 + music * 0.62 + sfx.buf * 0.9
    mix = master(mix, peak=0.93)
    out_wav = os.path.join(AUDIO_DIR, 'mix.wav')
    write_wav(out_wav, mix)
    return out_wav


# ------------------------------------------------------------------ main
def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'render'
    A = build_assets()
    if mode == 'stills':
        os.makedirs(STILLS_DIR, exist_ok=True)
        for i, ts in enumerate(sys.argv[2:]):
            t = float(ts)
            f = int(round(t * FPS))
            img = compose(A, f)
            p = os.path.join(STILLS_DIR, f'dim_{i:02d}_{t:05.2f}.png')
            img.save(p)
            print(p)
        return
    print(f'timeline: reveal at {R1_T:.2f}s, r2 {R2_T:.2f}s, r3 {R3_T:.2f}s, total {TOTAL:.2f}s, frames {NFRAMES}')
    wav = build_audio(A)
    print('audio:', wav)
    out = OUT_MP4
    if len(sys.argv) > 2:
        out = sys.argv[2]

    def gen():
        for f in range(NFRAMES):
            yield compose(A, f)
            if f % 150 == 0:
                print(f'frame {f}/{NFRAMES}', flush=True)

    n = encode_video(gen(), wav, out, NFRAMES)
    print('encoded', n, 'frames ->', out)


if __name__ == '__main__':
    main()
