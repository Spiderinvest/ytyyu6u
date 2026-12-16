#!/usr/bin/env python3
"""SCRAP KING ad Short: 'I tried to pay a scrap truck with junk.'
Usage:
  python3 make_scrap.py stills 0.4 2.2 5.0 ...   -> renders/blitzarcade/stills/scrap_XX.png
  python3 make_scrap.py render                   -> renders/blitzarcade/scrap-king-ad-short.mp4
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
FRAMES_DIR = os.path.join(ROOT, 'capture-scrap', 'frames')
AUDIO_DIR = os.path.join(ROOT, 'audio', 'scrap')
OUT_MP4 = os.path.join(ROOT, 'scrap-king-ad-short.mp4')
STILLS_DIR = os.path.join(ROOT, 'stills')

INK = (27, 20, 12)
CREAM = (247, 240, 224)
YELLOW = (255, 211, 61)
RED = (200, 40, 34)
TEAL = (24, 122, 112)
KRAFT = (190, 143, 88)

DUR = json.load(open(os.path.join(AUDIO_DIR, 'durations.json')))['durations']

# ------------------------------------------------------------------ beats
BEATS = [
    dict(vo='s01', gap=0.20,
         head="I TRIED TO PAY A TRUCK WITH JUNK.", hl=(1,), head_size=82,
         deal="MOTOR + BELT = GRINDER", deal2="$90", stamp=None,
         punch="JUNK IN. CASH OUT.",
         clips=[dict(src=(40, 80), crop=(960, 530, 820))],
         score=[(0.0, 0)], done=[], sold=[]),
    dict(vo='s02', gap=0.21,
         head="IT WANTED NINETY BUCKS. LOAD 1 OF 5.", hl=(0,),
         deal="GRINDER SOLD", deal2="$90", stamp=("PAID!", TEAL, 0.95),
         punch="NINETY BUCKS?!",
         clips=[dict(src=(60, 126), crop=(960, 530, 840), crop2=(1180, 560, 900))],
         score=[(0.95, 90)], done=[(1.0, 1)], sold=[(0.95, 'GRINDER', 90)]),
    dict(vo='s03', gap=0.20,
         head="BREAK IT. JOIN TWO PARTS. SELL IT.", hl=(1,),
         deal="PIPE + VALVE = TAP", deal2="$45", stamp=None,
         punch="TWO PARTS. ONE TOOL.",
         clips=[dict(src=(219, 295), crop=(960, 530, 780), crop2=(960, 530, 720))],
         score=[(0.85, 135)], done=[], sold=[(0.85, 'TAP', 45)]),
    dict(vo='s04', gap=0.20,
         head="SIEVE + SPRING? THAT'S JUNK.", hl=(1,),
         deal="SIEVE + SPRING = JUNK", deal2="$3", stamp=("JUNK.", RED, 0.95),
         punch="THREE DOLLARS. WOW.",
         clips=[dict(src=(160, 210), crop=(950, 530, 720), crop2=(1080, 570, 680))],
         score=[(0.95, 138)], done=[], sold=[(0.95, 'JUNK', 3)]),
    dict(vo='s05', gap=0.20,
         head="THANK YOU, TRUCK.", hl=(0,),
         deal="LOOSE COIL = SCRAP", deal2="$3", stamp=None,
         punch="A WHOLE THREE BUCKS.",
         clips=[dict(src=(286, 315), crop=(930, 530, 760))],
         score=[(0.30, 141)], done=[], sold=[(0.30, 'COIL', 3)]),
    dict(vo='s06', gap=0.20,
         head="WINCH. ONE HUNDRED. LOAD 2, PAID.", hl=(1,),
         deal="DRUM + CABLE = WINCH", deal2="$100", stamp=("PAID!", TEAL, 1.05),
         punch="LOAD TWO. DONE.",
         clips=[dict(src=(340, 414), crop=(960, 530, 820), crop2=(1120, 560, 780))],
         score=[(0.95, 241)], done=[(1.1, 2)], sold=[(0.95, 'WINCH', 100)]),
    dict(vo='s07', gap=0.20,
         head="LOAD 3. I'M COOKING NOW.", hl=(1,),
         deal="MOTOR + BLADE = FAN", deal2="$60", stamp=None,
         punch="I'M COOKING NOW.",
         clips=[dict(src=(455, 502), crop=(960, 530, 780))],
         score=[(0.80, 301)], done=[], sold=[(0.80, 'FAN', 60)]),
    dict(vo='s08', gap=0.20,
         head="FAN. STOVE. FAN. BIN.", hl=(0,),
         deal="FAN $60 · STOVE $75 · FAN $60 · BIN $40", deal2="", stamp=("PAID!", TEAL, 2.05),
         punch="FOUR SALES. NO MERCY.",
         clips=[dict(src=(465, 483), crop=(960, 530, 740)), dict(src=(522, 541), crop=(960, 530, 700)),
                dict(src=(587, 606), crop=(960, 530, 740)), dict(src=(640, 660), crop=(960, 530, 700))],
         score=[(0.15, 361), (0.75, 436), (1.35, 496), (1.95, 536)], done=[(2.1, 3)],
         sold=[(0.15, 'FAN', 60), (0.75, 'STOVE', 75), (1.35, 'FAN', 60), (1.95, 'BIN', 40)]),
    dict(vo='s09', gap=0.20,
         head="LOAD 4. $300.\nBEHOLD: FURNACE.", hl=(1,),
         deal="CLOCK $85 · HEATER + PIPE = FURNACE $125", deal2="", stamp=None,
         punch="BEHOLD: FURNACE.",
         clips=[dict(src=(750, 778), crop=(960, 530, 780)), dict(src=(930, 992), crop=(960, 530, 760), crop2=(960, 530, 700))],
         score=[(0.30, 621), (1.60, 661)], done=[], sold=[(0.30, 'CLOCK', 85), (1.60, 'FURNACE', 125)]),
    dict(vo='s10', gap=0.20,
         head="LOAD 5. $400.\nSIX SALES MAX.", hl=(1,),
         deal="GRINDER $90 · BOILER $120", deal2="", stamp=None,
         punch="SIX SALES MAX. WATCH ME.",
         clips=[dict(src=(1094, 1130), crop=(960, 530, 780)), dict(src=(1176, 1232), crop=(960, 530, 760))],
         score=[(0.50, 751), (1.70, 871)], done=[(0.0, 4)], sold=[(0.50, 'GRINDER', 90), (1.70, 'BOILER', 120)]),
    dict(vo='s11', gap=0.20,
         head="FIVE SALES. PAID!", hl=(1,), head_size=86,
         deal="FIVE SALES. LOAD 5 PAID.", deal2="", stamp=("PAID!", TEAL, 2.65),
         punch="FIVE LOADS. PAID.",
         clips=[dict(src=(1118, 1134), crop=(960, 530, 720)), dict(src=(1182, 1198), crop=(960, 530, 720)),
                dict(src=(1286, 1302), crop=(960, 530, 720)), dict(src=(1337, 1353), crop=(960, 530, 720)),
                dict(src=(1401, 1417), crop=(960, 530, 720)), dict(src=(1508, 1527), crop=(960, 540, 1240)),
                dict(src=(1526, 1527), crop=(960, 540, 1240), crop2=(960, 540, 1120))],
         score=[(0.25, 961), (0.80, 1081), (1.35, 1141), (1.90, 1181), (2.45, 1306), (2.65, 1562)],
         done=[(2.65, 5)],
         sold=[(0.25, 'FAN', 60), (0.80, 'BIN', 40), (1.35, 'FURNACE', 125)]),
    dict(vo='s12', gap=0.20,
         head="FIVE LOADS. ONE SHIFT.\nI MADE THE YARD.", hl=(1,), head_size=64,
         deal="FINAL SCORE", deal2="$1,562", stamp=("SCRAP KING", RED, 0.55),
         punch="THE YARD IS MINE.",
         clips=[dict(src=(1520, 1521), crop=(960, 540, 1100), crop2=(960, 540, 1000))],
         score=[(0.0, 1562)], done=[], sold=[]),
    dict(vo='s13', gap=0.30,
         head="5 LOADS. 2 PARTS EACH.\nHUH. SOUNDS FAMILIAR...", hl=(0,), head_size=62,
         deal="5 LOADS × 2 PARTS", deal2="?", stamp=("WAIT.", RED, 1.9),
         punch="WAIT. I'VE HEARD THAT BEFORE.",
         clips=[dict(src=(1520, 1521), crop=(960, 500, 780), crop2=(960, 500, 700))],
         score=[(0.0, 1562)], done=[], sold=[]),
]

# compute beat times
_t = 0.0
for _b in BEATS:
    _b['t0'] = _t
    _b['dur'] = DUR[_b['vo']] + _b['gap']
    _b['t1'] = _t + _b['dur']
    _t = _b['t1']
REVEAL_T = _t
R1_T = REVEAL_T
R2_T = R1_T + DUR['r1']
R3_T = R2_T + DUR['r2']
TOTAL = 44.0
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

# cumulative sold events (absolute time)
SOLD_EVENTS = []
for _b in BEATS:
    for (dt, name, price) in _b['sold']:
        SOLD_EVENTS.append((_b['t0'] + dt, name, price))
SOLD_EVENTS.sort(key=lambda e: e[0])

# ------------------------------------------------------------------ background
def make_bg_scrap():
    rng = np.random.default_rng(7)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = KRAFT
    xs = np.arange(W)
    corr = 0.5 + 0.5 * np.sin(xs * 2 * np.pi / 13.0)
    base *= (0.93 + 0.07 * corr)[None, :, None]
    small = rng.normal(0, 1, (H // 64, W // 64)).astype(np.float32)
    blotch = np.array(Image.fromarray(small).resize((W, H), Image.BICUBIC))
    base += blotch[..., None] * 7.0
    base += rng.normal(0, 3.0, (H, W, 1))
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
    vig = np.clip(1.08 - 0.28 * d ** 2, 0.72, 1.08)
    base *= vig[..., None]
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    d = ImageDraw.Draw(img)
    # coffee ring
    d.ellipse([820, 1240, 1060, 1480], outline=(120, 82, 44, 70), width=10)
    d.ellipse([836, 1256, 1044, 1464], outline=(120, 82, 44, 35), width=4)
    # pencil scribbles
    rnd = random.Random(5)
    for _ in range(7):
        x0, y0 = rnd.randint(40, 1000), rnd.randint(100, 1800)
        pts = [(x0 + i * 14, y0 + math.sin(i * 0.9 + rnd.random()) * 9) for i in range(rnd.randint(4, 9))]
        d.line(pts, fill=(90, 62, 34, 60), width=3)
    # torn kraft strips top and bottom
    top, tp = torn_paper(W, 26, (168, 122, 70), seed=21, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, bp = torn_paper(W, 26, (168, 122, 70), seed=22, edge=7, pad=0, shadow=False)
    img.alpha_composite(bot, (0, H - 26))
    return img


def make_bg_reveal():
    rng = np.random.default_rng(11)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (28, 22, 18)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H * 0.45) / (H * 0.6)) ** 2)
    glow = np.clip(1.35 - 0.75 * d ** 2, 0.35, 1.35)
    base *= glow[..., None]
    base += rng.normal(0, 3.5, (H, W, 1))
    base[..., 0] *= 1.06
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    top, _ = torn_paper(W, 24, (120, 86, 48), seed=31, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, _ = torn_paper(W, 24, (120, 86, 48), seed=32, edge=7, pad=0, shadow=False)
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


def build_assets():
    A = {}
    A['bg'] = make_bg_scrap()
    A['bg_reveal'] = make_bg_reveal()

    # header
    hdr = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(330, 62, color=(26, 21, 17), alpha=235, seed=3).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp, 34, 22)
    d = ImageDraw.Draw(hdr)
    d.text((34 + 165, 22 + 31), "BLITZ ARCADE", font=font('archivo', 30), fill=CREAM, anchor='mm')
    tp2 = tape(300, 62, color=(244, 234, 210), alpha=240, seed=4).rotate(2.0, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp2, 742, 22)
    d = ImageDraw.Draw(hdr)
    d.text((742 + 150, 22 + 31), "SCRAP KING", font=font('marker', 40), fill=INK, anchor='mm')
    d.text((540, 54), "AD BREAK · 01", font=font('type', 26), fill=(70, 46, 24), anchor='mm')
    A['header'] = hdr

    # footer
    strip, sp = torn_paper(1040, 96, (24, 20, 16), seed=41, edge=6, pad=14, shadow_alpha=0.5)
    d = ImageDraw.Draw(strip)
    d.text((strip.width / 2, sp + 28), "SCRAP KING  ·  PLAY FREE AT ARCADE VAULT", font=font('marker', 36), fill=CREAM, anchor='mm')
    d.text((strip.width / 2, sp + 68), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 30), fill=YELLOW, anchor='mm')
    A['footer'] = strip
    A['footer_pos'] = (20, 1782)

    # per-beat layers
    for bi, b in enumerate(BEATS):
        rot = (-1.2, 1.0, -0.8, 1.2, -1.0, 0.9, -1.1, 1.0, -0.9, 1.1, -1.0, 0.8, -1.0)[bi % 13]
        head, hpad = text_card(b['head'], 'marker', b.get('head_size', 78), INK, 1000, CREAM, seed=100 + bi,
                               hl_lines=b['hl'], hl_color=YELLOW, pad_x=44, pad_y=26, rot=rot, edge=10, gap=2)
        b['head_layer'] = head
        b['head_pos'] = (540 - head.width / 2, 100 - hpad)

        deal_txt = b['deal'] + (("\n" + b['deal2']) if b['deal2'] else "")
        deal, dpad = text_card(deal_txt, 'marker', 60, INK, 980, (255, 224, 120), seed=200 + bi,
                               hl_lines=(), pad_x=36, pad_y=20, rot=(-0.8 if bi % 2 else 0.8), edge=9, gap=0)
        b['deal_layer'] = deal
        b['deal_pos'] = (540 - deal.width / 2, 1290 - deal.height / 2)

        if b['stamp']:
            st_txt, st_col, st_t = b['stamp']
            st_size = 84 if len(st_txt) <= 5 else 52
            st = stamp_layer(st_txt, st_col, st_size, 'archivo', seed=300 + bi, angle=(-9 if bi % 2 else 8))
            b['stamp_layer'] = st
            b['stamp_pos'] = (840 - st.width / 2, 1362 - st.height / 2)
            b['stamp_t'] = st_t
        else:
            b['stamp_layer'] = None

        b['punch_layer'] = marker_line(b['punch'], 56, INK, hl_color=YELLOW, maxw=960, seed=400 + bi)
        b['punch_pos'] = (540 - b['punch_layer'].width / 2, 1452 - b['punch_layer'].height / 2)

    # load tracker strip
    strip, sp = torn_paper(1000, 200, (242, 232, 210), seed=51, edge=6, pad=14, shadow_alpha=0.45)
    A['tracker_strip'] = strip
    A['tracker_pos'] = (40 - 14, 962 - 14)
    A['tracker_sp'] = sp
    boxes = []
    for i in range(5):
        bx, bxp = torn_paper(176, 112, (250, 243, 226), seed=60 + i, edge=5, pad=8, shadow_alpha=0.35)
        boxes.append((bx, bxp))
    A['boxes'] = boxes
    A['box_x'] = [68 + i * 192 for i in range(5)]
    A['box_y'] = 1028
    A['load_amts'] = [90, 150, 220, 300, 400]

    # sold tag cache
    A['tag_cache'] = {}

    # ---------------- reveal assets
    A['rev_header'] = None
    rh = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(560, 62, color=(26, 21, 17), alpha=235, seed=13).rotate(-1.5, resample=Image.BICUBIC, expand=True)
    blit(rh, tp, 260, 24)
    d = ImageDraw.Draw(rh)
    d.text((540, 24 + 31), "BLITZ ARCADE  ·  ONE MORE THING", font=font('archivo', 28), fill=CREAM, anchor='mm')
    A['rev_header'] = rh

    # icons
    A['loaf'] = doodle_loaf(104)
    A['fish'] = doodle_fish(140)
    A['basket'] = doodle_basket(80)
    A['star'] = doodle_star(64)
    A['arrow'] = doodle_arrow(150, color=CREAM, width=9, seed=2, curve=0.3)
    A['arrow_red'] = doodle_arrow(140, color=RED, width=9, seed=3, curve=0.25)

    # compact strip for r2/r3
    A['compact'] = marker_line("5 LOAVES  ·  2 FISH  ·  12 BASKETS", 46, CREAM, hl_color=(120, 86, 40), maxw=1000, seed=71)
    A['clue1'] = marker_line("WAIT. WHERE HAVE I SEEN 5 AND 2?", 62, CREAM, hl_color=(120, 86, 40), maxw=960, seed=72)
    A['clue2'] = marker_line("TWELVE BASKETS OF LEFTOVERS.", 62, CREAM, hl_color=(120, 86, 40), maxw=960, seed=73)
    A['clue3'] = marker_line("SOUND FAMILIAR?", 78, YELLOW, maxw=960, seed=74, hl_all=False)

    # verse card
    verse, vp = text_card("“Gather the leftover pieces.\nLet nothing be wasted.”", 'lora', 58, INK, 960, CREAM, seed=81,
                          hl_lines=(), pad_x=50, pad_y=30, rot=-0.6, edge=10, gap=6, line_spacing=82)
    A['verse_card'] = verse
    A['verse_pos'] = (540 - verse.width / 2, 214 - vp)
    A['verse_ref'] = stamp_layer("JOHN 6:12", RED, 46, 'archivo', seed=82, angle=-3)
    A['verse_ref_pos'] = (540 - A['verse_ref'].width / 2, 200 - A['verse_ref'].height / 2)

    # gospel card + lines
    gospel_lines = ["Jesus didn't throw the leftovers away.", "He gave his life on the cross", "and rose again to gather everyone", "who trusts him."]
    f = font('marker', 40)
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lh = sum(f.getmetrics()) + 8
    gw = 1000
    gh = int(lh * len(gospel_lines) + 64)
    gcard, gp = torn_paper(gw, gh, (238, 226, 200), seed=83, edge=10, pad=16, shadow_alpha=0.45)
    A['gospel_card'] = gcard
    A['gospel_pos'] = (540 - gcard.width / 2, 566 - gp)
    A['gospel_lines'] = []
    for i, ln in enumerate(gospel_lines):
        lw = d0.textlength(ln, font=f)
        lay = Image.new('RGBA', (int(lw) + 60, int(lh) + 20), (0, 0, 0, 0))
        dd = ImageDraw.Draw(lay)
        if i in (0, 2):
            hl = highlight(int(lw + 24), int(lh * 0.62), color=YELLOW, seed=90 + i)
            lay.alpha_composite(hl, (10, 14))
            dd = ImageDraw.Draw(lay)
        dd.text((30, 8), ln, font=f, fill=INK)
        A['gospel_lines'].append((lay, 540 - lay.width / 2, 566 + 30 + i * lh - 8))

    # question card
    q, qp = text_card("WHAT WOULD YOU DO WITH TWELVE BASKETS?", 'marker', 68, INK, 980, YELLOW, seed=85,
                      hl_lines=(), pad_x=44, pad_y=30, rot=1.2, edge=10, gap=2)
    A['q_card'] = q
    A['q_pos'] = (540 - q.width / 2, 1110 - qp)
    A['q_comment'] = stamp_layer("COMMENT BELOW", RED, 44, 'archivo', seed=86, angle=-4)
    A['q_arrow'] = doodle_arrow(120, color=RED, width=9, seed=8, curve=0.2).rotate(-90, expand=True)

    # end card
    ec, ep = torn_paper(1000, 290, (22, 18, 14), seed=87, edge=8, pad=16, shadow_alpha=0.55)
    d = ImageDraw.Draw(ec)
    d.text((ec.width / 2, ep + 62), "SCRAP KING", font=font('anton', 92), fill=YELLOW, anchor='mm')
    d.text((ec.width / 2, ep + 150), "Play free at Arcade Vault", font=font('marker', 52), fill=CREAM, anchor='mm')
    d.text((ec.width / 2, ep + 222), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 34), fill=CREAM, anchor='mm')
    A['end_card'] = ec
    A['end_pos'] = (540 - ec.width / 2, 1556 - ep)
    return A


# ------------------------------------------------------------------ dynamic drawing
def draw_tracker(canvas, A, t, score, done_n, done_pop_t):
    blit(canvas, A['tracker_strip'], *A['tracker_pos'])
    d = ImageDraw.Draw(canvas)
    d.text((70, 990), "LOADS", font=font('marker', 34), fill=INK, anchor='lm')
    d.text((1012, 990), f"SCORE ${score:,}", font=font('marker', 44), fill=(150, 30, 24), anchor='rm')
    current = done_n if done_n < 5 else None
    for i in range(5):
        bx, bxp = A['boxes'][i]
        x, y = A['box_x'][i], A['box_y']
        state = 'done' if i < done_n else ('cur' if i == current else 'future')
        if state == 'future':
            lay = bx.copy()
            lay.putalpha(lay.getchannel('A').point(lambda v: int(v * 0.55)))
            blit(canvas, lay, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.text((x + 88, y + 34), f"LOAD {i+1}", font=font('hand', 30), fill=(70, 50, 34, 170), anchor='mm')
            d.text((x + 88, y + 74), f"${A['load_amts'][i]}", font=font('anton', 42), fill=(70, 50, 34, 170), anchor='mm')
        elif state == 'cur':
            blit(canvas, bx, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 4, y + 4, x + 172, y + 108], radius=10, fill=(255, 211, 61, 190), outline=INK, width=5)
            d.text((x + 88, y + 34), f"LOAD {i+1}", font=font('hand', 30), fill=INK, anchor='mm')
            d.text((x + 88, y + 74), f"${A['load_amts'][i]}", font=font('anton', 42), fill=INK, anchor='mm')
        else:
            blit(canvas, bx, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 4, y + 4, x + 172, y + 108], radius=10, fill=(24, 122, 112, 225))
            d.text((x + 88, y + 34), f"LOAD {i+1}", font=font('hand', 30), fill=CREAM, anchor='mm')
            d.text((x + 88, y + 74), f"${A['load_amts'][i]}", font=font('anton', 42), fill=CREAM, anchor='mm')
            # tick
            pop = 1.0
            if done_pop_t is not None and i == done_n - 1:
                u = clamp((t - done_pop_t) / 0.28)
                pop = 0.6 + 0.4 * ease_out_back(u)
            s = pop
            pts = [(x + 128, y + 26), (x + 142, y + 42), (x + 166, y + 10)]
            pts = [(x + 88 + (px - (x + 88)) * s, y + 56 + (py - (y + 56)) * s) for px, py in pts]
            d.line(pts, fill=(255, 235, 120), width=10, joint='curve')


def draw_ticker(canvas, A, t):
    items = [(et, n, p) for (et, n, p) in SOLD_EVENTS if et <= t][-6:]
    for k, (et, name, price) in enumerate(items):
        key = (name, price)
        if key not in A['tag_cache']:
            tag, tp = torn_paper(300, 80, (250, 243, 226), seed=hash(key) % 9999, edge=5, pad=8, shadow_alpha=0.35)
            d = ImageDraw.Draw(tag)
            d.text((tp + 18, tp + 40), name, font=font('marker', 36), fill=INK, anchor='lm')
            d.text((tp + 300 - 18, tp + 40), f"${price}", font=font('anton', 38), fill=(150, 30, 24), anchor='rm')
            A['tag_cache'][key] = (tag, tp)
        tag, tp = A['tag_cache'][key]
        col, row = k % 3, k // 3
        cx = 60 + 150 + col * 330
        cy = 1592 + row * 92
        newest = (k == len(items) - 1)
        if newest:
            u = clamp((t - et) / 0.22)
            sc = 0.7 + 0.3 * ease_out_back(u)
            blit_scaled(canvas, tag, cx, cy, scale=sc, alpha=clamp(u * 2.2))
        else:
            blit(canvas, tag, cx - tag.width / 2, cy - tag.height / 2)


def score_at(b, t):
    ev = b['score']
    val = ev[0][1]
    prev = val
    for (dt, v) in ev:
        if t >= b['t0'] + dt:
            u = clamp((t - (b['t0'] + dt)) / 0.35)
            val = prev + (v - prev) * ease_out(u)
            prev = v
        else:
            break
    # before first event, use previous beat's last score
    if t < b['t0'] + ev[0][0]:
        idx = BEATS.index(b)
        val = BEATS[idx - 1]['score'][-1][1] if idx > 0 else 0
    return int(round(val))


def done_at(b, t):
    n = 0
    pop_t = None
    for (dt, v) in b['done']:
        if t >= b['t0'] + dt:
            n = v
            pop_t = b['t0'] + dt
    if not b['done']:
        idx = BEATS.index(b)
        if idx > 0:
            n = BEATS[idx - 1]['done'][-1][1] if BEATS[idx - 1]['done'] else 0
            # carry forward from earlier beats
            for j in range(idx - 1, -1, -1):
                if BEATS[j]['done']:
                    n = BEATS[j]['done'][-1][1]
                    break
    return n, pop_t


def current_beat(t):
    for b in BEATS:
        if b['t0'] <= t < b['t1']:
            return b
    return BEATS[-1]


_frame_cache = {'idx': -1, 'img': None}


def load_src(idx):
    idx = max(0, min(1526, int(idx)))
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
    # shake on stamp slam
    shake_x = shake_y = 0
    if b['stamp_layer'] is not None:
        dt = t - (b['t0'] + b['stamp_t'])
        if 0 <= dt < 0.22:
            amp = 10 * (1 - dt / 0.22)
            shake_x = amp * math.sin(dt * 90)
            shake_y = amp * math.cos(dt * 70)
    # panel
    idx, crop = clip_for(b, t)
    src = load_src(idx)
    panel = make_panel(src, crop, 1000, 562, angle=-0.7, seed=3, grade=(1.05, 1.05))
    blit(canvas, panel, 540 - panel.width / 2 + shake_x, 632 - panel.height / 2 + shake_y)

    # header
    blit(canvas, A['header'], 0, 0)

    # head card
    lt = t - b['t0']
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
        blit_scaled(canvas, b['deal_layer'], 540 + shake_x, 1290 + shake_y, scale=sc, alpha=clamp(du * 2.5))

    # stamp
    if b['stamp_layer'] is not None:
        su = clamp((lt - b['stamp_t']) / 0.11)
        if su > 0:
            sc = 1.9 - 0.9 * ease_out(su)
            blit_scaled(canvas, b['stamp_layer'], 840 + shake_x, 1362 + shake_y, scale=sc, alpha=clamp(su * 3))

    # punch line
    pu = clamp((lt - 0.22) / 0.16)
    if b is BEATS[0]:
        pu = 1.0
    if pu > 0:
        sc = 1.12 - 0.12 * ease_out(pu)
        blit_scaled(canvas, b['punch_layer'], 540 + shake_x, 1470 + shake_y, scale=sc, alpha=clamp(pu * 2.5))

    # tracker
    sc_val = score_at(b, t)
    dn, pop_t = done_at(b, t)
    draw_tracker(canvas, A, t, sc_val, dn, pop_t)

    # ticker
    draw_ticker(canvas, A, t)

    # footer
    blit(canvas, A['footer'], *A['footer_pos'])
    return canvas


def compose_reveal(A, t):
    canvas = A['bg_reveal'].copy()
    blit(canvas, A['rev_header'], 0, 0)
    d = ImageDraw.Draw(canvas)

    # ---- top group (r1) / compact strip (r2+)
    if t < R2_T + 0.25:
        fade = 1.0 if t < R2_T else clamp(1 - (t - R2_T) / 0.25)
        grp = Image.new('RGBA', (W, 620), (0, 0, 0, 0))
        gd = ImageDraw.Draw(grp)
        # loaves
        u = clamp((t - (R1_T + 0.10)) / 0.35)
        if u > 0:
            gd.text((64, 150), "5 LOAVES", font=font('marker', 62), fill=CREAM, anchor='lm')
            for i in range(5):
                uu = clamp((t - (R1_T + 0.10 + i * 0.07)) / 0.25)
                if uu > 0:
                    blit_scaled(grp, A['loaf'], 470 + i * 112, 150, scale=0.6 + 0.4 * ease_out_back(uu), alpha=clamp(uu * 2.5))
        # fish
        u = clamp((t - (R1_T + 0.95)) / 0.35)
        if u > 0:
            gd.text((64, 300), "2 FISH", font=font('marker', 62), fill=CREAM, anchor='lm')
            for i in range(2):
                uu = clamp((t - (R1_T + 0.95 + i * 0.12)) / 0.25)
                if uu > 0:
                    blit_scaled(grp, A['fish'], 560 + i * 170, 300, scale=0.6 + 0.4 * ease_out_back(uu), alpha=clamp(uu * 2.5))
        # baskets
        u = clamp((t - (R1_T + 1.85)) / 0.35)
        if u > 0:
            gd.text((64, 480), "12 BASKETS", font=font('marker', 62), fill=CREAM, anchor='lm')
            for i in range(12):
                col, row = i % 4, i // 4
                uu = clamp((t - (R1_T + 1.85 + i * 0.055)) / 0.22)
                if uu > 0:
                    blit_scaled(grp, A['basket'], 470 + col * 150, 430 + row * 82, scale=0.5 + 0.5 * ease_out_back(uu), alpha=clamp(uu * 2.5))
        if fade < 1:
            grp.putalpha(grp.getchannel('A').point(lambda v: int(v * fade)))
        blit(canvas, grp, 0, 96)
    else:
        u = clamp((t - (R2_T + 0.15)) / 0.2)
        blit_scaled(canvas, A['compact'], 540, 128, scale=1.06 - 0.06 * ease_out(u), alpha=clamp(u * 2.5))

    # ---- r1 clue lines
    if t < R2_T + 0.25:
        fade = 1.0 if t < R2_T else clamp(1 - (t - R2_T) / 0.25)
        for (key, tt, yy) in [('clue1', R1_T + 0.45, 830), ('clue2', R1_T + 2.05, 960), ('clue3', R1_T + 2.55, 1110)]:
            u = clamp((t - tt) / 0.2)
            if u > 0:
                lay = A[key]
                blit_scaled(canvas, lay, 540, yy, scale=1.1 - 0.1 * ease_out(u), alpha=clamp(u * 2.5) * fade)

    # ---- verse card (r2)
    if t >= R2_T:
        u = clamp((t - R2_T) / 0.18)
        sc = 1.12 - 0.12 * ease_out(u)
        blit_scaled(canvas, A['verse_card'], 540, 214 + A['verse_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        blit_scaled(canvas, A['verse_ref'], 540, 200, scale=sc, alpha=clamp(u * 2.5))
        # gospel card
        gu = clamp((t - (R2_T + 0.35)) / 0.2)
        if gu > 0:
            blit_scaled(canvas, A['gospel_card'], 540, 566 + A['gospel_card'].height / 2, scale=1.08 - 0.08 * ease_out(gu), alpha=clamp(gu * 2.5))
            times = [0.55, 1.75, 3.05, 4.25]
            for i, (lay, lx, ly) in enumerate(A['gospel_lines']):
                lu = clamp((t - (R2_T + times[i])) / 0.18)
                if lu > 0:
                    blit_scaled(canvas, lay, lx + lay.width / 2, ly + lay.height / 2, scale=1.1 - 0.1 * ease_out(lu), alpha=clamp(lu * 2.5))

    # ---- question card (r3)
    if t >= R3_T:
        u = clamp((t - R3_T) / 0.16)
        sc = 1.16 - 0.16 * ease_out(u)
        blit_scaled(canvas, A['q_card'], 540, 1110 + A['q_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        cu = clamp((t - (R3_T + 0.35)) / 0.18)
        if cu > 0:
            blit_scaled(canvas, A['q_comment'], 540, 1110 + A['q_card'].height + 34, scale=1.2 - 0.2 * ease_out(cu), alpha=clamp(cu * 2.5))
            blit_scaled(canvas, A['q_arrow'], 540, 1110 + A['q_card'].height + 130, scale=1.0, alpha=clamp(cu * 2.5))

    # ---- end card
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
    if t < REVEAL_T:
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

    # ---------------- gameplay music (112 BPM junk groove)
    bpm = 112.0
    beat = 60.0 / bpm
    mus = Track(dur)
    rng = np.random.default_rng(42)
    chords = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]  # Am F C G roots + triads
    end_groove = REVEAL_T + 0.2
    nbars = int(end_groove / (4 * beat)) + 1
    for bar in range(nbars):
        t_bar = bar * 4 * beat
        if t_bar >= end_groove:
            break
        root, triad = chords[bar % 4]
        # drums
        for k in range(4):
            tk = t_bar + k * beat
            # kick
            n = int(0.22 * SR); tt = np.arange(n) / SR
            kick = np.sin(2 * np.pi * (48 + 70 * np.exp(-tt * 28)) * tt) * np.exp(-tt * 14)
            mus.add(kick.astype(np.float32), tk, 0.55, 0.0)
            if k in (1, 3):
                sn = fft_filter(noise(0.16, 100 + bar * 7 + k), lo=900, hi=6500, order=2) * np.exp(-np.arange(int(0.16 * SR)) / SR * 26)
                mus.add(sn.astype(np.float32), tk, 0.34, 0.05)
            # hats 8ths
            for h in (0.0, 0.5):
                th = tk + h * beat
                hn = int(0.05 * SR); ht = np.arange(hn) / SR
                hat = fft_filter(noise(0.05, int(th * 1000) % 9999), lo=6000, hi=12000, order=2) * np.exp(-ht * 70)
                mus.add(hat.astype(np.float32), th, 0.11 if h == 0 else 0.07, -0.25 if h == 0 else 0.25)
        # extra syncopated kick
        n = int(0.2 * SR); tt = np.arange(n) / SR
        kick = np.sin(2 * np.pi * (48 + 70 * np.exp(-tt * 28)) * tt) * np.exp(-tt * 14)
        mus.add(kick.astype(np.float32), t_bar + 2.5 * beat, 0.4, 0.0)
        # bass
        bass_pat = [(0.0, 0, 0.42), (0.5, 0, 0.3), (1.5, 7, 0.35), (2.0, 0, 0.4), (2.5, 12, 0.3), (3.5, 7, 0.35)]
        for (bt, semi, d) in bass_pat:
            f0 = midi(root - 12 + semi)
            s = osc(f0, d * beat, 'saw') * adsr(int(d * beat * SR), 0.005, 0.06, 0.55, 0.04)
            s = fft_filter(s, hi=420, order=2)
            mus.add(s, t_bar + bt * beat, 0.42, 0.0)
        # melody riff (A minor pentatonic)
        riff = [(0.0, 69, 0.45), (0.5, 72, 0.45), (1.0, 76, 0.45), (1.5, 74, 0.45), (2.0, 72, 0.45), (2.5, 69, 0.45),
                (3.0, 72, 0.4), (3.5, 74, 0.4)]
        if bar % 2 == 1:
            riff = [(0.0, 76, 0.45), (0.5, 74, 0.45), (1.0, 72, 0.45), (1.5, 69, 0.45), (2.0, 72, 0.45), (2.5, 74, 0.45),
                    (3.0, 76, 0.4), (3.5, 79, 0.4)]
        for (bt, m, d) in riff:
            s = osc(midi(m), d * beat, 'square') * adsr(int(d * beat * SR), 0.004, 0.05, 0.35, 0.05)
            s = fft_filter(s, hi=2200, order=2)
            mus.add(s, t_bar + bt * beat, 0.17, 0.18 if bar % 2 else -0.18)
        # clank
        for bt in (1.0, 3.0):
            cn = int(0.12 * SR); ct = np.arange(cn) / SR
            cl = (np.sin(2 * np.pi * 1650 * ct) + 0.5 * np.sin(2 * np.pi * 2420 * ct)) * np.exp(-ct * 45)
            mus.add(cl.astype(np.float32), t_bar + bt * beat, 0.10, 0.3 if bt == 1.0 else -0.3)
    # fade groove out around reveal
    tt = np.arange(mus.n) / SR
    fade = np.clip((end_groove - tt) / 0.7, 0, 1)
    mus.buf *= fade[:, None]

    # ---------------- reveal bed (warm, 33.0 -> end)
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
        # soft bass
        s = osc(midi(root - 12), seg, 'sine') * adsr(int(seg * SR), 0.05, 0.2, 0.7, 0.3)
        rev.add(s, t_r, 0.22, 0.0)
        # arpeggio 8ths
        for i in range(8):
            m = notes[i % len(notes)] + 12
            s = osc(midi(m), 0.32, 'soft') * adsr(int(0.32 * SR), 0.004, 0.08, 0.3, 0.12)
            rev.add(s, t_r + i * (seg / 8), 0.085, 0.25 if i % 2 else -0.25)
        t_r += seg
        k += 1
    rev.buf = reverb(rev.buf[:, 0], decay=1.4, mix=0.3, seed=5)[:, None] * np.array([[1.0, 1.0]], dtype=np.float32)
    # make stereo reverb: simple width
    rev.buf = np.stack([rev.buf[:, 0], np.roll(rev.buf[:, 0], 240)], axis=1)

    # ---------------- SFX
    sfx = Track(dur)

    def whoosh(t, g=0.22):
        sfx.add(sfx_whoosh(0.26, int(t * 100) % 999), t - 0.06, g, 0.0)

    for b in BEATS:
        whoosh(b['t0'])
        sfx.add(sfx_pop(560), b['t0'] + 0.02, 0.22, -0.2)
        sfx.add(sfx_pop(420), b['t0'] + 0.10, 0.18, 0.2)
        for (dt, v) in b['score']:
            sfx.add(sfx_cash(), b['t0'] + dt, 0.26, 0.15)
        if b['stamp_layer'] is not None:
            sfx.add(sfx_thud(), b['t0'] + b['stamp_t'], 0.5, 0.0)
    # junk sad trombone + thank you truck
    sfx.add(sfx_trombone([(233, 0.0, 0.2), (207, 0.22, 0.2), (185, 0.44, 0.42)]), BEATS[3]['t0'] + 1.0, 0.22, 0.0)
    sfx.add(sfx_trombone([(196, 0.0, 0.16), (175, 0.18, 0.3)]), BEATS[4]['t0'] + 0.05, 0.2, 0.0)
    # win fanfare
    sfx.add(sfx_fanfare(), BEATS[10]['t0'] + 2.6, 0.34, 0.0)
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
            p = os.path.join(STILLS_DIR, f'scrap_{i:02d}_{t:05.2f}.png')
            img.save(p)
            print(p)
        return
    print(f'timeline: reveal at {REVEAL_T:.2f}s, r2 {R2_T:.2f}s, r3 {R3_T:.2f}s, total {TOTAL:.2f}s, frames {NFRAMES}')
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
