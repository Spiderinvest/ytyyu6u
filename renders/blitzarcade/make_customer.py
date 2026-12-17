#!/usr/bin/env python3
"""THE LAST CUSTOMER ad Short: 'I tried to run a 24-hour store for six nights.'
Usage:
  python3 make_customer.py stills 0.4 2.2 ...   -> renders/blitzarcade/stills/cus_XX.png
  python3 make_customer.py render               -> renders/blitzarcade/the-last-customer-ad-short.mp4
"""
import json
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shorts_lib import *  # noqa

ROOT = os.path.dirname(os.path.abspath(__file__))
FRAMES_DIR = os.path.join(ROOT, 'capture-customer', 'frames')
AUDIO_DIR = os.path.join(ROOT, 'audio', 'customer')
OUT_MP4 = os.path.join(ROOT, 'the-last-customer-ad-short.mp4')
STILLS_DIR = os.path.join(ROOT, 'stills')

INK = (27, 20, 12)
CREAM = (247, 240, 224)
YELLOW = (255, 211, 61)
RED = (200, 40, 34)
TEAL = (24, 122, 112)
ORANGE = (229, 91, 43)
MAX_FRAME = 3153

DUR = json.load(open(os.path.join(AUDIO_DIR, 'durations.json')))['durations']

# ------------------------------------------------------------------ beats
BEATS = [
    dict(vo='c01', gap=0.16,
         head="SIX NIGHTS. ONE CLOCK STUCK AT 3:17.", hl=(1,), head_size=74,
         cards=[(0.0, "THE CLOCK", "LAST MART · ROUTE 9", "3:17 · ALL WEEK", RED)],
         stamp=None, punch="SIX NIGHTS. ONE CLOCK.",
         clips=[dict(src=(4, 18), crop=(960, 500, 1700)), dict(src=(40, 70), crop=(860, 390, 1320))],
         score=[(0.0, 0)], done=[], log=[(0.30, '3:17', 'STUCK')]),
    dict(vo='c02', gap=0.16,
         head="PELL WANTS MILK, PAPER, AND A CARD.", hl=(1,), head_size=72,
         cards=[(0.0, "PELL", "MILK · PAPER · SILVER CARD", "TOTAL $5.29 · PAID", TEAL)],
         stamp=("PAID!", TEAL, 2.35), punch="SCAN. CASH. CHANGE.",
         clips=[dict(src=(132, 160), crop=(960, 470, 1750)), dict(src=(152, 166), dur=0.7, crop=(1040, 600, 1500))],
         score=[(2.35, 0)], done=[], log=[(0.40, 'PELL', 'PAID')]),
    dict(vo='c03', gap=0.16,
         head="THE KID IS 40 CENTS SHORT.", hl=(1,), head_size=80,
         cards=[(0.0, "DIB", "SILVER CARD · $2.40", "40¢ SHORT FOR A SODA", RED)],
         stamp=("ON ME.", TEAL, 2.05), punch="TAKE THE SODA, KID.",
         clips=[dict(src=(362, 376), dur=1.0, crop=(960, 540, 1700)), dict(src=(398, 420), crop=(720, 640, 1560))],
         score=[(2.05, 0)], done=[], log=[(0.35, 'DIB', '-40¢')]),
    dict(vo='c04', gap=0.16,
         head="MARLA ASKS IF I LOCK THE DOOR AFTER THREE.", hl=(1,), head_size=64,
         cards=[(0.0, "MARLA", "BLACK COFFEE · MINTS", "“DO YOU LOCK THE DOOR AFTER THREE?”", INK)],
         stamp=("IT'S OPEN.", TEAL, 1.85), punch="IT'S OPEN.",
         clips=[dict(src=(506, 524), dur=1.1, crop=(960, 540, 1700)), dict(src=(585, 602), crop=(720, 640, 1560))],
         score=[(1.85, 0)], done=[(1.85, 1)], log=[(0.40, 'MARLA', 'COFFEE'), (1.90, 'DOOR', 'OPEN')]),
    dict(vo='c05', gap=0.16,
         head="RADIO: A WOMAN WAS HIT AT 3:17.", hl=(1,), head_size=76,
         cards=[(0.0, "THE RADIO", "HIT AND RUN · RESERVOIR BEND", "JUNE ALVI · 34 · 3:17", RED)],
         stamp=("3:17", RED, 1.65), punch="JUNE ALVI.",
         clips=[dict(src=(641, 651), dur=1.9, crop=(640, 690, 1560)), dict(src=(651, 661), crop=(700, 660, 1560))],
         score=[(1.65, 0)], done=[(1.65, 2)], log=[(0.40, 'JUNE ALVI', '3:17')]),
    dict(vo='c06', gap=0.16,
         head="THE DEPUTY COMES IN.", hl=(0,), head_size=84,
         cards=[(0.0, "DEPUTY HALE", "BLACK COFFEE · NO SUGAR", "“DARK PICKUP. ONE HEADLIGHT OUT.”", INK)],
         stamp=("TOLD HIM.", TEAL, 1.95), punch="ONE HEADLIGHT OUT.",
         clips=[dict(src=(806, 824), dur=1.0, crop=(960, 540, 1700)), dict(src=(886, 902), crop=(720, 640, 1560)),
                dict(src=(1160, 1172), crop=(1180, 420, 1500))],
         score=[(1.95, 0)], done=[(1.95, 3)], log=[(0.40, 'HALE', 'COFFEE'), (1.95, 'PICKUP', '1 LIGHT')]),
    dict(vo='c07', gap=0.16,
         head="NELL SAYS JUNE'S CARD IS IN THE DRAWER.", hl=(1,), head_size=64,
         cards=[(0.0, "NELL", "JUNE'S SISTER", "“HER SILVER CARD IS STILL HERE.”", INK)],
         stamp=("DRAWER.", RED, 1.35), punch="STILL IN THE DRAWER.",
         clips=[dict(src=(1034, 1048), dur=0.8, crop=(960, 540, 1700)), dict(src=(1088, 1108), crop=(680, 660, 1560))],
         score=[(1.35, 0)], done=[], log=[(0.40, 'NELL', 'CARD')]),
    dict(vo='c08', gap=0.16,
         head="DIB SCRATCHES IT.", hl=(1,), head_size=84,
         cards=[(0.0, "DIB", "THE SILVER CARD", "FIVE HUNDRED DOLLARS", TEAL)],
         stamp=("$500!", RED, 1.05), punch="FIVE HUNDRED DOLLARS.",
         clips=[dict(src=(1786, 1800), dur=0.9, crop=(960, 540, 1700)), dict(src=(1816, 1846), crop=(700, 690, 1560))],
         score=[(1.05, 500)], done=[(1.05, 4)], log=[(0.35, 'DIB', 'CARD'), (1.05, '$500', 'SCRATCHED')]),
    dict(vo='c09', gap=0.16,
         head="NIGHT SIX, 3:17. SHE'S AT THE GLASS.", hl=(1,), head_size=68,
         cards=[(0.0, "NIGHT SIX", "3:17 · THE GLASS", "SHE IS WET THROUGH. NOT KNOCKING.", INK)],
         stamp=("UNLOCKED.", TEAL, 2.95), punch="I UNLOCK THE DOOR.",
         clips=[dict(src=(2730, 2746), dur=0.9, crop=(760, 470, 1500)), dict(src=(2752, 2768), dur=1.0, crop=(1120, 470, 1500)),
                dict(src=(2776, 2794), crop=(690, 660, 1560))],
         score=[(2.95, 500)], done=[(2.95, 5)], log=[(0.35, '3:17', 'AT GLASS'), (2.95, 'DOOR', 'UNLOCKED')]),
    dict(vo='c10', gap=0.16,
         head="WHY DIDN'T I OPEN IT THAT NIGHT?", hl=(1,), head_size=70,
         cards=[(0.0, "JUNE", "“WHY DIDN'T YOU OPEN THE DOOR?”", "“I WAS AFRAID.”", RED)],
         stamp=("AFRAID.", RED, 1.85), punch="OF WHAT I'D SEE.",
         clips=[dict(src=(2934, 2950), dur=0.9, crop=(690, 660, 1560)), dict(src=(2952, 2976), crop=(700, 600, 1560))],
         score=[(1.85, 500)], done=[], log=[(0.40, 'JUNE', 'WHY?'), (1.85, 'ME', 'AFRAID')]),
    dict(vo='c11', gap=0.16,
         head="SHE LEAVES. THE RAIN STOPS.", hl=(0,), head_size=80,
         cards=[(0.0, "NIGHT SIX", "COFFEE · SHE DRINKS IT ALL", "THE RAIN STOPS", TEAL)],
         stamp=("OPEN.", TEAL, 1.75), punch="I KEEP THE LIGHT ON.",
         clips=[dict(src=(2998, 3012), dur=0.7, crop=(760, 560, 1620)), dict(src=(3058, 3072), dur=0.8, crop=(760, 300, 1200)),
                dict(src=(3086, 3114), crop=(960, 520, 1340))],
         score=[(1.75, 500)], done=[(1.75, 6)], log=[(0.40, 'RAIN', 'STOPPED'), (1.75, 'LIGHT', 'ON')]),
    dict(vo='c12', gap=0.22,
         head="THE DOOR ONLY OPENS FROM THE INSIDE.", hl=(1,), head_size=68,
         cards=[(0.0, "ONE THING BUGGED ME", "SHE WAITED AT THE GLASS ALL WEEK", "THE DOOR ONLY OPENS FROM THE INSIDE.", RED)],
         stamp=("WAIT.", RED, 1.95), punch="WHO OPENS THE DOOR?",
         clips=[dict(src=(2072, 2096), dur=1.2, crop=(1200, 430, 1700)), dict(src=(2758, 2782), crop=(1130, 480, 1480))],
         score=[(1.95, 500)], done=[], log=[(0.35, 'THE DOOR', 'INSIDE')]),
]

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

LOG_EVENTS = []
for _b in BEATS:
    for (dt, name, val) in _b['log']:
        LOG_EVENTS.append((_b['t0'] + dt, name, val))
LOG_EVENTS.sort(key=lambda e: e[0])


# ------------------------------------------------------------------ backgrounds
def make_bg_store():
    rng = np.random.default_rng(37)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (16, 22, 34)
    yy, xx = np.mgrid[0:H, 0:W]
    # sickly fluorescent tube glow top-left + cold night window glow right
    d1 = np.sqrt(((xx - 300) / 780.0) ** 2 + ((yy - 220) / 720.0) ** 2)
    g1 = np.clip(1.35 - 0.6 * d1 ** 2, 0.35, 1.35)
    base[..., 0] *= g1 * 0.98
    base[..., 1] *= g1 * 1.06
    base[..., 2] *= g1 * 1.00
    d2 = np.sqrt(((xx - 820) / 520.0) ** 2 + ((yy - 1100) / 620.0) ** 2)
    g2 = np.clip(1.22 - 0.6 * d2 ** 2, 0.4, 1.22)
    base[..., 0] *= g2 * 1.05
    base[..., 1] *= g2 * 0.94
    base[..., 2] *= g2 * 0.84
    d3 = np.sqrt(((xx - W / 2) / (W * 0.64)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
    vig = np.clip(1.05 - 0.38 * d3 ** 2, 0.5, 1.05)
    base *= vig[..., None]
    small = rng.normal(0, 1, (H // 64, W // 64)).astype(np.float32)
    blotch = np.array(Image.fromarray(small).resize((W, H), Image.BICUBIC))
    base += blotch[..., None] * 4.5 + rng.normal(0, 2.8, (H, W, 1))
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    # faint wet-glass streaks / condensation scribbles
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    rnd = random.Random(41)
    for _ in range(26):
        x = rnd.randint(20, W - 20)
        y = rnd.randint(80, H - 160)
        ln = rnd.randint(30, 110)
        d.line([(x, y), (x + rnd.randint(-6, 6), y + ln)], fill=(170, 195, 220, rnd.randint(10, 24)), width=rnd.randint(2, 4))
    img.alpha_composite(ov)
    top, _ = torn_paper(W, 24, (90, 78, 62), seed=331, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, _ = torn_paper(W, 24, (90, 78, 62), seed=332, edge=7, pad=0, shadow=False)
    img.alpha_composite(bot, (0, H - 24))
    return img


def make_bg_reveal():
    rng = np.random.default_rng(39)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (15, 17, 24)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H * 0.45) / (H * 0.6)) ** 2)
    glow = np.clip(1.35 - 0.75 * d ** 2, 0.35, 1.35)
    base *= glow[..., None]
    base[..., 0] *= 1.07
    base[..., 1] *= 1.0
    base[..., 2] *= 0.96
    base += rng.normal(0, 3.5, (H, W, 1))
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    top, _ = torn_paper(W, 24, (96, 82, 60), seed=333, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, _ = torn_paper(W, 24, (96, 82, 60), seed=334, edge=7, pad=0, shadow=False)
    img.alpha_composite(bot, (0, H - 24))
    return img


# ------------------------------------------------------------------ layers
def marker_line(text, size, color, hl_color=YELLOW, maxw=980, seed=0, hl_all=True, font_name='marker'):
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
        px = pad + 10 + (tw - lw) / 2
        if hl_all:
            hw = int(lw + 26)
            hh = int(lh * 0.64)
            hl = highlight(hw, hh, color=hl_color, seed=seed * 5 + i)
            layer.alpha_composite(hl, (int(px - 13 - 6), int(cy + lh * 0.52 - hh / 2 - 6)))
            d = ImageDraw.Draw(layer)
        d.text((px, cy), ln, font=f, fill=color)
        cy += lh + gap
    return layer


def build_card(name, detail, verdict, vcolor, seed):
    paper, pad = torn_paper(980, 200, (252, 244, 224), seed=seed, edge=8, pad=16, shadow_alpha=0.45)
    d = ImageDraw.Draw(paper)
    lx = pad + 62
    d.text((lx, pad + 44), name, font=font('type', 54), fill=INK, anchor='lm')
    d.text((lx, pad + 102), detail, font=font('type', 34), fill=(96, 76, 54), anchor='lm')
    d.line([(pad + 62, pad + 132), (paper.width - pad - 62, pad + 132)], fill=(120, 100, 80), width=3)
    vsize = 42 if len(verdict) <= 24 else (36 if len(verdict) <= 30 else 31)
    d.text((lx, pad + 162), verdict, font=font('marker', vsize), fill=vcolor, anchor='lm')
    return paper


def doodle_door(w=250, h=330, seed=0):
    """Hand-drawn door with a strip of light under it and a hand-drawn knock mark."""
    pad = 30
    layer = Image.new('RGBA', (w + pad * 2, h + pad * 2 + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x0, y0 = pad, pad
    # door slab
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=10, fill=(122, 78, 50), outline=CREAM, width=8)
    # panels
    d.rectangle([x0 + w * 0.16, y0 + h * 0.1, x0 + w * 0.84, y0 + h * 0.42], outline=CREAM, width=6)
    d.rectangle([x0 + w * 0.16, y0 + h * 0.52, x0 + w * 0.84, y0 + h * 0.88], outline=CREAM, width=6)
    # knob
    d.ellipse([x0 + w * 0.78, y0 + h * 0.47, x0 + w * 0.90, y0 + h * 0.55], fill=YELLOW, outline=INK, width=4)
    # light under the door
    d.rectangle([x0, y0 + h, x0 + w, y0 + h + 16], fill=(255, 214, 110))
    # knock lines
    for i, r in enumerate((38, 62, 86)):
        d.arc([x0 - r, y0 + h * 0.42 - r, x0 + r, y0 + h * 0.42 + r], 130, 230, fill=(229, 91, 43), width=7)
    return layer


def build_assets():
    A = {}
    A['bg'] = make_bg_store()
    A['bg_reveal'] = make_bg_reveal()

    # header
    hdr = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(330, 62, color=(20, 18, 16), alpha=235, seed=23).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp, 34, 22)
    d = ImageDraw.Draw(hdr)
    d.text((34 + 165, 22 + 31), "BLITZ ARCADE", font=font('archivo', 30), fill=CREAM, anchor='mm')
    tp2 = tape(330, 62, color=(244, 234, 210), alpha=240, seed=24).rotate(2.0, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp2, 712, 22)
    d = ImageDraw.Draw(hdr)
    d.text((712 + 165, 22 + 31), "THE LAST CUSTOMER", font=font('type', 28), fill=INK, anchor='mm')
    d.text((540, 54), "NIGHT LOG · 02", font=font('type', 26), fill=(190, 170, 140), anchor='mm')
    A['header'] = hdr

    # footer
    strip, sp = torn_paper(1040, 96, (18, 16, 14), seed=141, edge=6, pad=14, shadow_alpha=0.55)
    d = ImageDraw.Draw(strip)
    d.text((strip.width / 2, sp + 28), "THE LAST CUSTOMER  ·  PLAY FREE AT ARCADE VAULT", font=font('marker', 34), fill=CREAM, anchor='mm')
    d.text((strip.width / 2, sp + 68), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 30), fill=YELLOW, anchor='mm')
    A['footer'] = strip
    A['footer_pos'] = (20, 1782)

    for bi, b in enumerate(BEATS):
        rot = (-1.1, 1.0, -0.8, 1.1, -1.0, 0.9, -1.1, 1.0, -0.9, 1.1, -1.0, 0.8)[bi % 12]
        head, hpad = text_card(b['head'], 'marker', b.get('head_size', 78), INK, 1000, CREAM, seed=500 + bi,
                               hl_lines=b['hl'], hl_color=YELLOW, pad_x=44, pad_y=26, rot=rot, edge=10, gap=2)
        b['head_layer'] = head
        b['head_pos'] = (540 - head.width / 2, 100 - hpad)
        b['card_layers'] = []
        for ci, (ct, name, detail, verdict, vcol) in enumerate(b['cards']):
            lay = build_card(name, detail, verdict, vcol, seed=600 + bi * 7 + ci)
            b['card_layers'].append((ct, lay))
        if b['stamp']:
            st_txt, st_col, st_t = b['stamp']
            st_size = 76 if len(st_txt) <= 5 else (56 if len(st_txt) <= 8 else 42)
            st = stamp_layer(st_txt, st_col, st_size, 'archivo', seed=700 + bi, angle=(-9 if bi % 2 else 8))
            b['stamp_layer'] = st
            b['stamp_t'] = st_t
        else:
            b['stamp_layer'] = None
        b['punch_layer'] = marker_line(b['punch'], 54, INK, hl_color=YELLOW, maxw=960, seed=800 + bi)
        b['punch_pos'] = (540 - b['punch_layer'].width / 2, 1470 - b['punch_layer'].height / 2)

    # night tally strip
    strip, sp = torn_paper(1000, 200, (242, 232, 210), seed=151, edge=6, pad=14, shadow_alpha=0.5)
    A['tally_strip'] = strip
    A['tally_pos'] = (40 - 14, 962 - 14)
    boxes = []
    for i in range(6):
        bx, bxp = torn_paper(140, 104, (250, 243, 226), seed=160 + i, edge=5, pad=7, shadow_alpha=0.3)
        boxes.append((bx, bxp))
    A['boxes'] = boxes
    A['box_x'] = [68 + i * 153 for i in range(6)]
    A['box_y'] = [1032] * 6
    A['tag_cache'] = {}

    # ---------------- reveal
    rh = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(560, 62, color=(20, 18, 16), alpha=235, seed=113).rotate(-1.5, resample=Image.BICUBIC, expand=True)
    blit(rh, tp, 260, 24)
    d = ImageDraw.Draw(rh)
    d.text((540, 24 + 31), "BLITZ ARCADE  ·  ONE MORE THING", font=font('archivo', 28), fill=CREAM, anchor='mm')
    A['rev_header'] = rh

    A['door'] = doodle_door(240, 310)
    A['compact'] = marker_line("ONE DOOR  ·  ONE KNOCK  ·  ONE HANDLE", 46, CREAM, hl_color=(96, 80, 56), maxw=1000, seed=171)
    A['r1a'] = marker_line("SHE WAITED AT THE GLASS ALL WEEK.", 46, CREAM, hl_color=(96, 80, 56), maxw=980, seed=172)
    A['r1b'] = marker_line("SOMEBODY IS KNOCKING AT YOURS.", 52, CREAM, hl_color=(96, 80, 56), maxw=980, seed=173)
    A['r1c'] = marker_line("SOUND FAMILIAR?", 80, YELLOW, maxw=980, seed=174, hl_all=False)

    verse, vp = text_card("“Here I am! I stand at the door and knock.\nIf anyone hears my voice and opens the door,\nI will come in and eat with that person,\nand they with me.”", 'lora', 40, INK, 980, CREAM, seed=181,
                          hl_lines=(), pad_x=42, pad_y=28, rot=-0.6, edge=10, gap=4, line_spacing=60)
    A['verse_card'] = verse
    A['verse_pos'] = (540 - verse.width / 2, 214 - vp)
    A['verse_ref'] = stamp_layer("REVELATION 3:20", RED, 44, 'archivo', seed=182, angle=-3)
    A['verse_ref_pos'] = (540 - A['verse_ref'].width / 2, 200 - A['verse_ref'].height / 2)

    gospel_lines = ["Jesus doesn't force the lock.", "He knocks. He waits for you to open.", "He gave his life on the cross", "and rose again, so you can open the door."]
    f = font('marker', 38)
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lh = sum(f.getmetrics()) + 8
    gw = 1000
    gh = int(lh * len(gospel_lines) + 64)
    gcard, gp = torn_paper(gw, gh, (238, 226, 200), seed=183, edge=10, pad=16, shadow_alpha=0.45)
    A['gospel_card'] = gcard
    A['gospel_pos'] = (540 - gcard.width / 2, 566 - gp)
    A['gospel_lines'] = []
    for i, ln in enumerate(gospel_lines):
        lw = d0.textlength(ln, font=f)
        lay = Image.new('RGBA', (int(lw) + 60, int(lh) + 20), (0, 0, 0, 0))
        dd = ImageDraw.Draw(lay)
        if i in (0, 2):
            hl = highlight(int(lw + 24), int(lh * 0.62), color=YELLOW, seed=190 + i)
            lay.alpha_composite(hl, (10, 14))
            dd = ImageDraw.Draw(lay)
        dd.text((30, 8), ln, font=f, fill=INK)
        A['gospel_lines'].append((lay, 540 - lay.width / 2, 566 + 30 + i * lh - 8))

    q, qp = text_card("WHAT DOOR ARE YOU KEEPING LOCKED?", 'marker', 66, INK, 980, YELLOW, seed=185,
                      hl_lines=(), pad_x=44, pad_y=30, rot=1.2, edge=10, gap=2)
    A['q_card'] = q
    A['q_pos'] = (540 - q.width / 2, 1110 - qp)
    A['q_comment'] = stamp_layer("COMMENT BELOW", RED, 44, 'archivo', seed=186, angle=-4)
    A['q_arrow'] = doodle_arrow(120, color=RED, width=9, seed=8, curve=0.2).rotate(-90, expand=True)

    ec, ep = torn_paper(1000, 290, (16, 14, 12), seed=187, edge=8, pad=16, shadow_alpha=0.6)
    d = ImageDraw.Draw(ec)
    d.text((ec.width / 2, ep + 62), "THE LAST CUSTOMER", font=font('anton', 76), fill=YELLOW, anchor='mm')
    d.text((ec.width / 2, ep + 150), "Play free at Arcade Vault", font=font('marker', 52), fill=CREAM, anchor='mm')
    d.text((ec.width / 2, ep + 222), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 34), fill=CREAM, anchor='mm')
    A['end_card'] = ec
    A['end_pos'] = (540 - ec.width / 2, 1556 - ep)
    return A


# ------------------------------------------------------------------ dynamic drawing
def draw_tally(canvas, A, t, score, done_n, done_pop_t):
    blit(canvas, A['tally_strip'], *A['tally_pos'])
    d = ImageDraw.Draw(canvas)
    d.text((70, 990), "NIGHTS", font=font('marker', 34), fill=INK, anchor='lm')
    d.text((712, 990), f"SERVED 10  ·  TIPS ${score:,}", font=font('marker', 34), fill=RED, anchor='rm')
    current = done_n if done_n < 6 else None
    for i in range(6):
        bx, bxp = A['boxes'][i]
        x, y = A['box_x'][i], A['box_y'][i]
        state = 'done' if i < done_n else ('cur' if i == current else 'future')
        if state == 'future':
            lay = bx.copy()
            lay.putalpha(lay.getchannel('A').point(lambda v: int(v * 0.5)))
            blit(canvas, lay, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.text((x + 70, y + 34), f"NIGHT {i+1}", font=font('type', 28), fill=(70, 50, 34, 160), anchor='mm')
            d.text((x + 70, y + 74), f"{i+1} / 6", font=font('anton', 34), fill=(70, 50, 34, 160), anchor='mm')
        elif state == 'cur':
            blit(canvas, bx, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 4, y + 4, x + 136, y + 100], radius=9, fill=(255, 211, 61, 200), outline=INK, width=4)
            d.text((x + 70, y + 34), f"NIGHT {i+1}", font=font('type', 28), fill=INK, anchor='mm')
            d.text((x + 70, y + 74), "TONIGHT", font=font('anton', 30), fill=INK, anchor='mm')
        else:
            blit(canvas, bx, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 4, y + 4, x + 136, y + 100], radius=9, fill=(24, 122, 112, 230))
            d.text((x + 70, y + 34), f"NIGHT {i+1}", font=font('type', 28), fill=CREAM, anchor='mm')
            d.text((x + 70, y + 74), f"{i+1} / 6", font=font('anton', 34), fill=CREAM, anchor='mm')
            pop = 1.0
            if done_pop_t is not None and i == done_n - 1:
                u = clamp((t - done_pop_t) / 0.28)
                pop = 0.6 + 0.4 * ease_out_back(u)
            pts = [(x + 96, y + 12), (x + 108, y + 26), (x + 126, y + 2)]
            pts = [(x + 70 + (px - (x + 70)) * pop, y + 52 + (py - (y + 52)) * pop) for px, py in pts]
            d.line(pts, fill=(255, 235, 120), width=8, joint='curve')


def draw_log_ticker(canvas, A, t):
    items = [(et, n, v) for (et, n, v) in LOG_EVENTS if et <= t][-6:]
    for k, (et, name, val) in enumerate(items):
        key = (name, val)
        if key not in A['tag_cache']:
            tag, tp = torn_paper(310, 80, (250, 243, 226), seed=sum(ord(ch) for ch in name + val) % 9999, edge=5, pad=8, shadow_alpha=0.35)
            dd = ImageDraw.Draw(tag)
            dd.text((tp + 16, tp + 40), name, font=font('type', 27), fill=INK, anchor='lm')
            dd.text((tp + 310 - 16, tp + 40), val, font=font('anton', 30), fill=RED, anchor='rm')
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


def score_at(b, t):
    ev = b['score']
    idx = BEATS.index(b)
    prev = BEATS[idx - 1]['score'][-1][1] if idx > 0 else 0
    val = prev
    for (dt, v) in ev:
        if t >= b['t0'] + dt:
            u = clamp((t - (b['t0'] + dt)) / 0.35)
            val = prev + (v - prev) * ease_out(u)
            prev = v
        else:
            break
    return int(round(val))


def done_at(b, t):
    idx = BEATS.index(b)
    n = 0
    for j in range(idx - 1, -1, -1):
        if BEATS[j]['done']:
            n = BEATS[j]['done'][-1][1]
            break
    pop_t = None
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


def draw_rain(canvas, t):
    rng = random.Random(91)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for i in range(44):
        x0 = rng.uniform(-100, W + 100)
        y0 = rng.uniform(-100, H + 100)
        sp = rng.uniform(900, 1500)
        ln = rng.uniform(26, 54)
        x = (x0 - t * sp * 0.22) % (W + 200) - 100
        y = (y0 + t * sp) % (H + 200) - 100
        a = rng.randint(14, 38)
        d.line([(x, y), (x - ln * 0.22, y + ln)], fill=(170, 190, 220, a), width=2)
    canvas.alpha_composite(ov)


def flicker_tube(canvas, t):
    # fluorescent buzz: tiny brightness dip pulses in the store
    k = (t * 7.3) % 1.0
    if k < 0.05:
        ov = Image.new('RGBA', (W, H), (8, 12, 18, 26))
        canvas.alpha_composite(ov)


def compose_gameplay(A, t):
    b = current_beat(t)
    canvas = A['bg'].copy()
    draw_rain(canvas, t)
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
    panel = make_panel(src, crop, 1000, 562, angle=0.7, seed=13, grade=(1.04, 1.02))
    blit(canvas, panel, 540 - panel.width / 2 + shake_x, 632 - panel.height / 2 + shake_y)
    flicker_tube(canvas, t)
    blit(canvas, A['header'], 0, 0)

    if b is BEATS[0]:
        sc, al = 1.0, 1.0
    else:
        u = clamp(lt / 0.16)
        sc = 1.14 - 0.14 * ease_out(u)
        al = clamp(u * 2.5)
    blit_scaled(canvas, b['head_layer'], 540 + shake_x, 100 + b['head_layer'].height / 2 + shake_y, scale=sc, alpha=al)

    cur_card = None
    card_t = 0.0
    for (ct, lay) in b['card_layers']:
        if lt >= ct:
            cur_card, card_t = lay, ct
    if cur_card is not None:
        cu = 1.0 if b is BEATS[0] and card_t == 0.0 else clamp((lt - card_t) / 0.16)
        if cu > 0:
            sc = 1.14 - 0.14 * ease_out(cu)
            blit_scaled(canvas, cur_card, 540 + shake_x, 1290 + shake_y, scale=sc, alpha=clamp(cu * 2.5))

    if b['stamp_layer'] is not None:
        su = clamp((lt - b['stamp_t']) / 0.11)
        if su > 0:
            sc = 1.9 - 0.9 * ease_out(su)
            blit_scaled(canvas, b['stamp_layer'], 862 + shake_x, 1374 + shake_y, scale=sc, alpha=clamp(su * 3))

    pu = 1.0 if b is BEATS[0] else clamp((lt - 0.22) / 0.16)
    if pu > 0:
        sc = 1.12 - 0.12 * ease_out(pu)
        blit_scaled(canvas, b['punch_layer'], 540 + shake_x, 1470 + shake_y, scale=sc, alpha=clamp(pu * 2.5))

    sc_val = score_at(b, t)
    dn, pop_t = done_at(b, t)
    draw_tally(canvas, A, t, sc_val, dn, pop_t)
    draw_log_ticker(canvas, A, t)
    blit(canvas, A['footer'], *A['footer_pos'])
    return canvas


def compose_reveal(A, t):
    canvas = A['bg_reveal'].copy()
    blit(canvas, A['rev_header'], 0, 0)

    if t < R2_T + 0.25:
        fade = 1.0 if t < R2_T else clamp(1 - (t - R2_T) / 0.25)
        u = clamp((t - (R1_T + 0.10)) / 0.3)
        if u > 0:
            blit_scaled(canvas, A['door'], 540, 350, scale=0.7 + 0.3 * ease_out_back(u), alpha=clamp(u * 2.5) * fade)
        for (key, tt, yy) in [('r1a', R1_T + 0.35, 660), ('r1b', R1_T + 0.95, 770), ('r1c', R1_T + 1.20, 930)]:
            u = clamp((t - tt) / 0.2)
            if u > 0:
                lay = A[key]
                blit_scaled(canvas, lay, 540, yy, scale=1.1 - 0.1 * ease_out(u), alpha=clamp(u * 2.5) * fade)
    else:
        u = clamp((t - (R2_T + 0.15)) / 0.2)
        blit_scaled(canvas, A['compact'], 540, 120, scale=1.06 - 0.06 * ease_out(u), alpha=clamp(u * 2.5))

    if t >= R2_T:
        u = clamp((t - R2_T) / 0.18)
        sc = 1.12 - 0.12 * ease_out(u)
        blit_scaled(canvas, A['verse_card'], 540, 214 + A['verse_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        blit_scaled(canvas, A['verse_ref'], 540, 200, scale=sc, alpha=clamp(u * 2.5))
        gu = clamp((t - (R2_T + 0.35)) / 0.2)
        if gu > 0:
            blit_scaled(canvas, A['gospel_card'], 540, 560 + A['gospel_card'].height / 2, scale=1.08 - 0.08 * ease_out(gu), alpha=clamp(gu * 2.5))
            times = [0.15, 1.35, 2.75, 3.85]
            for i, (lay, lx, ly) in enumerate(A['gospel_lines']):
                lu = clamp((t - (R2_T + times[i])) / 0.18)
                if lu > 0:
                    blit_scaled(canvas, lay, lx + lay.width / 2, ly + lay.height / 2, scale=1.1 - 0.1 * ease_out(lu), alpha=clamp(lu * 2.5))

    if t >= R3_T:
        u = clamp((t - R3_T) / 0.16)
        sc = 1.16 - 0.16 * ease_out(u)
        blit_scaled(canvas, A['q_card'], 540, 1120 + A['q_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        cu = clamp((t - (R3_T + 0.30)) / 0.18)
        if cu > 0:
            blit_scaled(canvas, A['q_comment'], 540, 1120 + A['q_card'].height + 52, scale=1.2 - 0.2 * ease_out(cu), alpha=clamp(cu * 2.5))
            blit_scaled(canvas, A['q_arrow'], 540, 1120 + A['q_card'].height + 142, scale=1.0, alpha=clamp(cu * 2.5))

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

    # ---------------- noir gameplay bed (80 BPM) with rain + clock ticks
    bpm = 80.0
    beat = 60.0 / bpm
    mus = Track(dur)
    end_groove = R1_T + 0.2
    rn = int(end_groove * SR)
    rain_l = fft_filter(noise(end_groove, 301), lo=650, hi=5400, order=2)
    rain_r = fft_filter(noise(end_groove, 302), lo=650, hi=5400, order=2)
    tt = np.arange(rn, dtype=np.float32) / SR
    mod = 0.74 + 0.26 * np.sin(2 * np.pi * 0.13 * tt) * np.sin(2 * np.pi * 0.041 * tt + 1)
    mus.buf[:rn, 0] += rain_l * mod * 0.09
    mus.buf[:rn, 1] += rain_r * mod * 0.09
    dr = (osc(49.0, end_groove, 'sine') + 0.5 * osc(73.4, end_groove, 'sine') + 0.25 * osc(98.0, end_groove, 'tri'))
    dr *= (0.8 + 0.2 * np.sin(2 * np.pi * 0.075 * np.arange(len(dr)) / SR))
    mus.add(dr, 0.0, 0.12, 0.0)
    # chords: Dm, Bb, Gm, A
    prog = [(38, [50, 53, 57, 60]), (46, [53, 58, 62, 65]), (43, [55, 58, 62, 65]), (45, [57, 61, 64, 67])]
    nbars = int(end_groove / (4 * beat)) + 1
    for bar in range(nbars):
        t_bar = bar * 4 * beat
        if t_bar >= end_groove:
            break
        root, chord = prog[bar % 4]
        # clock tick-tock
        for k in range(8):
            tk = t_bar + k * beat * 0.5
            n = int(0.05 * SR)
            t = np.arange(n, dtype=np.float32) / SR
            tick = fft_filter(noise(0.05, 400 + bar * 11 + k), lo=1800, hi=5200, order=2) * np.exp(-t * 95)
            tick += np.sin(2 * np.pi * (1450 if k % 2 == 0 else 1110) * t) * np.exp(-t * 125) * 0.5
            mus.add(tick.astype(np.float32), tk, 0.09 if k % 2 == 0 else 0.06, -0.3 if k % 2 == 0 else 0.3)
        # upright bass
        bass_pat = [(0.0, 0, 1.1), (1.5, 7, 0.45), (2.0, 0, 0.9), (3.5, 5, 0.45)]
        for (bt, semi, d) in bass_pat:
            f0 = midi(root - 12 + semi)
            s = (osc(f0, d * beat, 'tri') + 0.4 * osc(f0, d * beat, 'sine')) * adsr(int(d * beat * SR), 0.008, 0.12, 0.45, 0.08)
            s = fft_filter(s, hi=520, order=2)
            mus.add(s, t_bar + bt * beat, 0.42, 0.0)
        # electric piano stabs
        for bt, d in [(0.0, 1.6), (2.5, 1.2)]:
            for j, m in enumerate(chord):
                s = osc(midi(m), d * beat, 'soft') * adsr(int(d * beat * SR), 0.02, 0.25, 0.35, 0.25)
                tt2 = np.arange(len(s), dtype=np.float32) / SR
                s *= 0.85 + 0.15 * np.sin(2 * np.pi * 4.2 * tt2)
                mus.add(s, t_bar + bt * beat, 0.085, (j - 1.5) * 0.22)
        if bar % 2 == 1:
            m = [74, 70, 73, 69][(bar // 2) % 4]
            s = osc(midi(m), 2.2 * beat, 'sine', vibrato=0.006, vib_rate=4.0) * adsr(int(2.2 * beat * SR), 0.4, 0.3, 0.5, 0.6)
            mus.add(s, t_bar + 2.0 * beat, 0.05, 0.35)
    tt = np.arange(mus.n, dtype=np.float32) / SR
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
    rv = reverb(rev.buf[:, 0], decay=1.4, mix=0.3, seed=6)
    rev.buf = np.stack([rv, np.roll(rv, 240)], axis=1)

    # ---------------- SFX
    sfx = Track(dur)

    def whoosh(t, g=0.2):
        sfx.add(sfx_whoosh(0.26, int(t * 100) % 999), t - 0.06, g, 0.0)

    for b in BEATS:
        whoosh(b['t0'])
        sfx.add(sfx_pop(470), b['t0'] + 0.02, 0.2, -0.2)
        for (dt, v) in b['done']:
            sfx.add(sfx_click(int(b['t0'] * 31) % 999), b['t0'] + dt, 0.3, 0.1)
        if b['stamp_layer'] is not None:
            sfx.add(sfx_thud(), b['t0'] + b['stamp_t'], 0.5, 0.0)
        if b['stamp'] is not None:
            txt, col, st_t = b['stamp']
            if txt in ('PAID!', '$500!'):
                sfx.add(sfx_cash(), b['t0'] + st_t, 0.34, 0.05)
            elif txt == "IT'S OPEN.":
                sfx.add(sfx_bell(880.0, 0.9), b['t0'] + st_t, 0.24, 0.0)
            elif txt == 'AFRAID.':
                sfx.add(sfx_heartbeat(), b['t0'] + st_t - 0.1, 0.42, 0.0)
    # key moments
    sfx.add(sfx_heartbeat(), BEATS[8]['t0'] + 0.1, 0.38, 0.0)   # night six glass
    sfx.add(sfx_heartbeat(), BEATS[9]['t0'] + 0.4, 0.36, 0.0)
    sfx.add(sfx_bell(659.3, 1.2), BEATS[10]['t0'] + 1.9, 0.2, 0.0)  # keep the light on
    sfx.add(sfx_paper(0.3, 44), BEATS[6]['t0'] + 0.3, 0.2, 0.0)
    # threes at 3:17 reveal chimes
    for (t, f0) in [(R1_T, 1046.5), (R2_T, 1318.5), (R3_T, 1568.0)]:
        sfx.add(sfx_chime(f0, 1.2), t, 0.16, 0.0)
        whoosh(t, 0.15)

    music = mus.buf + rev.buf * 0.95
    rv2 = reverb(music[:, 0], decay=0.9, mix=0.12, seed=10)
    music = np.stack([rv2, rv2], axis=1)
    music = duck(music, vo_tr.buf, depth=0.5)
    mix = vo_tr.buf * 1.0 + music * 0.62 + sfx.buf * 0.9
    mix = master(mix, peak=0.93)
    out_wav = os.path.join(AUDIO_DIR, 'mix.wav')
    write_wav(out_wav, mix)
    return out_wav


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'render'
    A = build_assets()
    if mode == 'stills':
        os.makedirs(STILLS_DIR, exist_ok=True)
        for i, ts in enumerate(sys.argv[2:]):
            t = float(ts)
            f = int(round(t * FPS))
            img = compose(A, f)
            p = os.path.join(STILLS_DIR, f'cus_{i:02d}_{t:05.2f}.png')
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
