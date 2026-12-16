#!/usr/bin/env python3
"""THE VACANCY ad Short: 'I tried to survive 12 guests.'
Usage:
  python3 make_vacancy.py stills 0.4 2.2 ...   -> renders/blitzarcade/stills/vac_XX.png
  python3 make_vacancy.py render               -> renders/blitzarcade/the-vacancy-ad-short.mp4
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
FRAMES_DIR = os.path.join(ROOT, 'capture-vacancy', 'frames')
AUDIO_DIR = os.path.join(ROOT, 'audio', 'vacancy')
OUT_MP4 = os.path.join(ROOT, 'the-vacancy-ad-short.mp4')
STILLS_DIR = os.path.join(ROOT, 'stills')

INK = (27, 20, 12)
CREAM = (247, 240, 224)
YELLOW = (255, 211, 61)
RED = (200, 40, 34)
TEAL = (24, 122, 112)
NAVY = (14, 16, 24)

DUR = json.load(open(os.path.join(AUDIO_DIR, 'durations.json')))['durations']

# ------------------------------------------------------------------ beats
BEATS = [
    dict(vo='v01', gap=0.15,
         head="12 GUESTS. 5 WERE ALREADY DEAD.", hl=(1,), head_size=82,
         cards=[(0.0, "THE REGISTER", "DEAD NAMES IN THIS BUILDING", "5 NAMES THAT DID NOT CHECK OUT", RED)],
         stamp=("DEAD.", RED, 0.95), punch="READ THE BOOK.",
         clips=[dict(src=(5, 49), crop=(640, 250, 700), crop2=(640, 280, 660))],
         score=[(0.0, 0)], done=[], book=[]),
    dict(vo='v02', gap=0.10,
         head="I TOOK THE NIGHT SHIFT AT THE VACANCY.", hl=(1,), head_size=70,
         cards=[(0.0, "THE VACANCY", "NIGHT DESK · 10:40 PM", "TWELVE GUESTS. ONE NIGHT.", INK)],
         stamp=None, punch="ONE NIGHT. TWELVE GUESTS.",
         clips=[dict(src=(52, 96), crop=(640, 360, 900), crop2=(640, 360, 840))],
         score=[(0.0, 0)], done=[], book=[]),
    dict(vo='v03', gap=0.10,
         head="CHECK THE BOOK. IN IT? LIFT THE PHONE.", hl=(1,), head_size=72,
         cards=[(0.0, "THE RULE", "A NAME IN THE BOOK IS NOT A GUEST", "LIFT THE PHONE.", INK)],
         stamp=None, punch="TRUST THE BOOK.",
         clips=[dict(src=(8, 47), crop=(640, 430, 720), crop2=(640, 400, 680))],
         score=[(0.0, 0)], done=[], book=[]),
    dict(vo='v04', gap=0.10,
         head="MIRA HOLT. NORMAL.", hl=(1,), head_size=86,
         cards=[(0.0, "MIRA HOLT", "ROOM 2 · TWO NIGHTS", "IN THE BOOK? NO", TEAL)],
         stamp=("STAY.", TEAL, 0.95), punch="RING THE BELL.",
         clips=[dict(src=(76, 84), dur=1.05, crop=(720, 360, 880)), dict(src=(85, 122), crop=(720, 360, 860))],
         score=[(0.95, 100)], done=[(0.95, 1)], book=[]),
    dict(vo='v05', gap=0.10,
         head="JUNE TALBOT. DIED HERE IN 1996.", hl=(1,), head_size=78,
         cards=[(0.0, "JUNE TALBOT", "IN THE BOOK: 1996", "NOT A GUEST.", RED)],
         stamp=("PHONE.", RED, 1.35), punch="NOT A GUEST.",
         clips=[dict(src=(282, 304), dur=0.72, crop=(640, 300, 720)), dict(src=(305, 313), dur=0.85, crop=(720, 360, 880)), dict(src=(314, 357), crop=(720, 360, 860))],
         score=[(1.35, 300)], done=[(1.35, 2)], book=[(0.55, 'JUNE TALBOT', '1996')]),
    dict(vo='v06', gap=0.10,
         head="IDA MERRIN. 1971. NICE TRY, IDA.", hl=(1,), head_size=76,
         cards=[(0.0, "IDA MERRIN", "IN THE BOOK: 1971", "NOT A GUEST.", RED)],
         stamp=("PHONE.", RED, 0.95), punch="NICE TRY, IDA.",
         clips=[dict(src=(422, 430), dur=1.10, crop=(720, 360, 880)), dict(src=(431, 478), crop=(720, 360, 860))],
         score=[(0.95, 600)], done=[(0.95, 3)], book=[(0.45, 'IDA MERRIN', '1971')]),
    dict(vo='v07', gap=0.10,
         head="HARLOW VANCE. 1984. NORA WICK. 2011.", hl=(0,), head_size=68,
         cards=[(0.0, "HARLOW VANCE", "IN THE BOOK: 1984", "NOT A GUEST.", RED),
                (1.90, "NORA WICK", "IN THE BOOK: 2011", "NOT A GUEST.", RED)],
         stamp=("PHONE.", RED, 2.55), punch="PHONE. PHONE.",
         clips=[dict(src=(541, 549), dur=0.90, crop=(720, 360, 860)), dict(src=(550, 576), dur=0.99, crop=(720, 360, 860)),
                dict(src=(660, 668), dur=0.90, crop=(720, 360, 860)), dict(src=(669, 695), dur=1.08, crop=(720, 360, 860))],
         score=[(2.55, 1000)], done=[(2.55, 5)],
         book=[(0.35, 'HARLOW VANCE', '1984'), (2.25, 'NORA WICK', '2011')]),
    dict(vo='v08', gap=0.10,
         head="BEA. COLE. REAL PEOPLE.", hl=(1,), head_size=82,
         cards=[(0.0, "BEA NOLAN", "ROOM 8 · THREE NIGHTS", "IN THE BOOK? NO", TEAL),
                (1.95, "COLE DRAKE", "ROOM 4 · THREE NIGHTS", "IN THE BOOK? NO", TEAL)],
         stamp=("STAY.", TEAL, 1.45), punch="RING, RING.",
         clips=[dict(src=(779, 787), dur=0.85, crop=(720, 360, 860)), dict(src=(788, 816), dur=0.75, crop=(720, 360, 860)),
                dict(src=(979, 987), dur=0.70, crop=(720, 360, 860)), dict(src=(988, 1006), dur=0.58, crop=(720, 360, 860))],
         score=[(1.45, 1800)], done=[(1.45, 7)], book=[]),
    dict(vo='v09', gap=0.10,
         head="ESAU PRICE. 2003. NOPE.", hl=(1,), head_size=82,
         cards=[(0.0, "ESAU PRICE", "IN THE BOOK: 2003", "NOT A GUEST.", RED)],
         stamp=("PHONE.", RED, 0.95), punch="ABSOLUTELY NOT.",
         clips=[dict(src=(1179, 1187), dur=1.05, crop=(720, 360, 860)), dict(src=(1188, 1228), crop=(720, 360, 860))],
         score=[(0.95, 2200)], done=[(0.95, 8)], book=[(0.45, 'ESAU PRICE', '2003')]),
    dict(vo='v10', gap=0.10,
         head="OWEN. WES. DELLA. REAL PEOPLE.", hl=(1,), head_size=76,
         cards=[(0.0, "OWEN RUSK", "ROOM 1 · ONE NIGHT", "IN THE BOOK? NO", TEAL),
                (0.85, "WES HALLAM", "ROOM 3 · ONE NIGHT", "IN THE BOOK? NO", TEAL),
                (1.70, "DELLA CROSS", "ROOM 6 · TWO NIGHTS", "IN THE BOOK? NO", TEAL)],
         stamp=("STAY.", TEAL, 1.65), punch="COME ON IN.",
         clips=[dict(src=(1298, 1306), dur=0.55, crop=(720, 360, 860)), dict(src=(1307, 1321), dur=0.35, crop=(720, 360, 860)),
                dict(src=(1498, 1506), dur=0.55, crop=(720, 360, 860)), dict(src=(1507, 1521), dur=0.35, crop=(720, 360, 860)),
                dict(src=(1698, 1706), dur=0.55, crop=(720, 360, 860)), dict(src=(1707, 1721), dur=0.35, crop=(720, 360, 860))],
         score=[(1.65, 3400)], done=[(1.65, 11)], book=[]),
    dict(vo='v11', gap=0.10,
         head="THEO BRANT. NOT IN THE BOOK...", hl=(1,), head_size=76,
         cards=[(0.0, "THEO BRANT", "NOT IN THE BOOK", "NO REFLECTION.", RED)],
         stamp=("PHONE.", RED, 2.15), punch="TRUST THE GLASS.",
         clips=[dict(src=(1898, 1906), dur=1.95, crop=(720, 360, 880)), dict(src=(1907, 1942), crop=(720, 360, 860))],
         score=[(2.15, 4200)], done=[(2.15, 12)], book=[(1.60, 'THEO BRANT', '???')]),
    dict(vo='v12', gap=0.10,
         head="TWELVE FOR TWELVE. THE NIGHT PASSES.", hl=(1,), head_size=72,
         cards=[(0.0, "A CLEAN NIGHT", "RIGHT 12 / 12 · SCORE 4200", "THE NIGHT PASSES.", TEAL)],
         stamp=("CLEAN NIGHT.", TEAL, 0.55), punch="SHIFT OVER. 6:20 AM.",
         clips=[dict(src=(1944, 1958), crop=(640, 360, 940)), dict(src=(1957, 1958), crop=(640, 360, 940), crop2=(640, 360, 860))],
         score=[(0.0, 4200)], done=[], book=[]),
    dict(vo='v13', gap=0.25,
         head="ONE THING BUGGED ME.", hl=(0,), head_size=88,
         cards=[(0.0, "THE REGISTER", "“Somebody tore the last page out of the book.”", "WHO TORE IT OUT?", RED)],
         stamp=("WAIT.", RED, 1.55), punch="WHO TORE OUT THE LAST PAGE?",
         clips=[dict(src=(10, 47), crop=(640, 400, 720), crop2=(640, 360, 640))],
         score=[(0.0, 4200)], done=[], book=[]),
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
TOTAL = max(44.0, R3_T + DUR['r3'] + 0.95)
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

BOOK_EVENTS = []
for _b in BEATS:
    for (dt, name, year) in _b['book']:
        BOOK_EVENTS.append((_b['t0'] + dt, name, year))
BOOK_EVENTS.sort(key=lambda e: e[0])


# ------------------------------------------------------------------ backgrounds
def make_bg_vac():
    rng = np.random.default_rng(17)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (22, 24, 34)
    yy, xx = np.mgrid[0:H, 0:W]
    # warm lamp glow top-left, cool vignette
    d1 = np.sqrt(((xx - 180) / 700.0) ** 2 + ((yy - 260) / 700.0) ** 2)
    glow = np.clip(1.25 - 0.55 * d1 ** 2, 0.35, 1.25)
    base[..., 0] *= glow * 1.05
    base[..., 1] *= glow * 0.98
    base[..., 2] *= glow * 0.9
    d2 = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
    vig = np.clip(1.05 - 0.35 * d2 ** 2, 0.55, 1.05)
    base *= vig[..., None]
    small = rng.normal(0, 1, (H // 64, W // 64)).astype(np.float32)
    blotch = np.array(Image.fromarray(small).resize((W, H), Image.BICUBIC))
    base += blotch[..., None] * 4.0 + rng.normal(0, 2.5, (H, W, 1))
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    top, _ = torn_paper(W, 24, (70, 58, 44), seed=131, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, _ = torn_paper(W, 24, (70, 58, 44), seed=132, edge=7, pad=0, shadow=False)
    img.alpha_composite(bot, (0, H - 24))
    return img


def make_bg_reveal():
    rng = np.random.default_rng(19)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (18, 17, 22)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H * 0.45) / (H * 0.6)) ** 2)
    glow = np.clip(1.35 - 0.75 * d ** 2, 0.35, 1.35)
    base *= glow[..., None]
    base[..., 0] *= 1.05
    base += rng.normal(0, 3.5, (H, W, 1))
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    top, _ = torn_paper(W, 24, (86, 70, 50), seed=133, edge=7, pad=0, shadow=False)
    img.alpha_composite(top, (0, 0))
    bot, _ = torn_paper(W, 24, (86, 70, 50), seed=134, edge=7, pad=0, shadow=False)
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
    d.text((lx, pad + 44), name, font=font('type', 56), fill=INK, anchor='lm')
    d.text((lx, pad + 102), detail, font=font('type', 36), fill=(96, 76, 54), anchor='lm')
    d.line([(pad + 62, pad + 132), (paper.width - pad - 62, pad + 132)], fill=(120, 100, 80), width=3)
    vsize = 42 if len(verdict) <= 22 else 36
    d.text((lx, pad + 162), verdict, font=font('marker', vsize), fill=vcolor, anchor='lm')
    return paper


def build_assets():
    A = {}
    A['bg'] = make_bg_vac()
    A['bg_reveal'] = make_bg_reveal()

    # header
    hdr = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(330, 62, color=(20, 18, 16), alpha=235, seed=23).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp, 34, 22)
    d = ImageDraw.Draw(hdr)
    d.text((34 + 165, 22 + 31), "BLITZ ARCADE", font=font('archivo', 30), fill=CREAM, anchor='mm')
    tp2 = tape(300, 62, color=(244, 234, 210), alpha=240, seed=24).rotate(2.0, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp2, 742, 22)
    d = ImageDraw.Draw(hdr)
    d.text((742 + 150, 22 + 31), "THE VACANCY", font=font('type', 38), fill=INK, anchor='mm')
    d.text((540, 54), "CASE FILE · 01", font=font('type', 26), fill=(190, 170, 140), anchor='mm')
    A['header'] = hdr

    # footer
    strip, sp = torn_paper(1040, 96, (18, 16, 14), seed=141, edge=6, pad=14, shadow_alpha=0.55)
    d = ImageDraw.Draw(strip)
    d.text((strip.width / 2, sp + 28), "THE VACANCY  ·  PLAY FREE AT ARCADE VAULT", font=font('marker', 36), fill=CREAM, anchor='mm')
    d.text((strip.width / 2, sp + 68), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 30), fill=YELLOW, anchor='mm')
    A['footer'] = strip
    A['footer_pos'] = (20, 1782)

    for bi, b in enumerate(BEATS):
        rot = (-1.1, 1.0, -0.8, 1.1, -1.0, 0.9, -1.1, 1.0, -0.9, 1.1, -1.0, 0.8, -1.0)[bi % 13]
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
            st_size = 76 if len(st_txt) <= 5 else 46
            st = stamp_layer(st_txt, st_col, st_size, 'archivo', seed=700 + bi, angle=(-9 if bi % 2 else 8))
            b['stamp_layer'] = st
            b['stamp_t'] = st_t
        else:
            b['stamp_layer'] = None
        b['punch_layer'] = marker_line(b['punch'], 56, INK, hl_color=YELLOW, maxw=960, seed=800 + bi)
        b['punch_pos'] = (540 - b['punch_layer'].width / 2, 1470 - b['punch_layer'].height / 2)

    # tally strip
    strip, sp = torn_paper(1000, 200, (242, 232, 210), seed=151, edge=6, pad=14, shadow_alpha=0.5)
    A['tally_strip'] = strip
    A['tally_pos'] = (40 - 14, 962 - 14)
    A['tally_sp'] = sp
    boxes = []
    for i in range(12):
        bx, bxp = torn_paper(68, 92, (250, 243, 226), seed=160 + i, edge=4, pad=6, shadow_alpha=0.3)
        boxes.append((bx, bxp))
    A['boxes'] = boxes
    A['box_x'] = [68 + i * 76 for i in range(12)]
    A['box_y'] = 1040

    A['tag_cache'] = {}

    # ---------------- reveal
    rh = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(560, 62, color=(20, 18, 16), alpha=235, seed=113).rotate(-1.5, resample=Image.BICUBIC, expand=True)
    blit(rh, tp, 260, 24)
    d = ImageDraw.Draw(rh)
    d.text((540, 24 + 31), "BLITZ ARCADE  ·  ONE MORE THING", font=font('archivo', 28), fill=CREAM, anchor='mm')
    A['rev_header'] = rh

    A['book'] = doodle_book(460, 320, torn=True)
    A['compact'] = marker_line("THE BOOK OF LIFE  ·  LUKE 10:20", 46, CREAM, hl_color=(96, 80, 56), maxw=1000, seed=171)
    A['r1a'] = marker_line("THERE'S ANOTHER BOOK.", 74, CREAM, hl_color=(96, 80, 56), maxw=980, seed=172)
    A['r1b'] = marker_line("NO PAGE GETS TORN OUT OF THIS ONE.", 58, CREAM, hl_color=(96, 80, 56), maxw=980, seed=173)
    A['r1c'] = marker_line("THE BOOK OF LIFE", 86, YELLOW, maxw=980, seed=174, hl_all=False)

    verse, vp = text_card("“Rejoice that your names\nare written in heaven.”", 'lora', 58, INK, 960, CREAM, seed=181,
                          hl_lines=(), pad_x=50, pad_y=30, rot=-0.6, edge=10, gap=6, line_spacing=82)
    A['verse_card'] = verse
    A['verse_pos'] = (540 - verse.width / 2, 214 - vp)
    A['verse_ref'] = stamp_layer("LUKE 10:20", RED, 46, 'archivo', seed=182, angle=-3)
    A['verse_ref_pos'] = (540 - A['verse_ref'].width / 2, 200 - A['verse_ref'].height / 2)

    gospel_lines = ["We all deserve the list of the dead.", "Jesus took our place on the cross", "and rose again, so everyone", "who trusts him is written in God's book."]
    f = font('marker', 40)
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
        if i in (0, 3):
            hl = highlight(int(lw + 24), int(lh * 0.62), color=YELLOW, seed=190 + i)
            lay.alpha_composite(hl, (10, 14))
            dd = ImageDraw.Draw(lay)
        dd.text((30, 8), ln, font=f, fill=INK)
        A['gospel_lines'].append((lay, 540 - lay.width / 2, 566 + 30 + i * lh - 8))

    q, qp = text_card("IS YOUR NAME IN THE BOOK?", 'marker', 78, INK, 980, YELLOW, seed=185,
                      hl_lines=(), pad_x=44, pad_y=30, rot=1.2, edge=10, gap=2)
    A['q_card'] = q
    A['q_pos'] = (540 - q.width / 2, 1110 - qp)
    A['q_comment'] = stamp_layer("COMMENT BELOW", RED, 44, 'archivo', seed=186, angle=-4)
    A['q_arrow'] = doodle_arrow(120, color=RED, width=9, seed=8, curve=0.2).rotate(-90, expand=True)

    ec, ep = torn_paper(1000, 290, (16, 14, 12), seed=187, edge=8, pad=16, shadow_alpha=0.6)
    d = ImageDraw.Draw(ec)
    d.text((ec.width / 2, ep + 62), "THE VACANCY", font=font('anton', 92), fill=YELLOW, anchor='mm')
    d.text((ec.width / 2, ep + 150), "Play free at Arcade Vault", font=font('marker', 52), fill=CREAM, anchor='mm')
    d.text((ec.width / 2, ep + 222), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 34), fill=CREAM, anchor='mm')
    A['end_card'] = ec
    A['end_pos'] = (540 - ec.width / 2, 1556 - ep)
    return A


# ------------------------------------------------------------------ dynamic drawing
def draw_tally(canvas, A, t, score, done_n, done_pop_t):
    blit(canvas, A['tally_strip'], *A['tally_pos'])
    d = ImageDraw.Draw(canvas)
    d.text((70, 990), "GUESTS", font=font('marker', 34), fill=INK, anchor='lm')
    d.text((690, 990), f"RIGHT {done_n} / 12", font=font('marker', 40), fill=TEAL, anchor='rm')
    d.text((1012, 990), f"${score:,}", font=font('marker', 42), fill=(150, 30, 24), anchor='rm')
    current = done_n if done_n < 12 else None
    for i in range(12):
        bx, bxp = A['boxes'][i]
        x, y = A['box_x'][i], A['box_y']
        state = 'done' if i < done_n else ('cur' if i == current else 'future')
        if state == 'future':
            lay = bx.copy()
            lay.putalpha(lay.getchannel('A').point(lambda v: int(v * 0.5)))
            blit(canvas, lay, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.text((x + 34, y + 46), str(i + 1), font=font('anton', 36), fill=(70, 50, 34, 150), anchor='mm')
        elif state == 'cur':
            blit(canvas, bx, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 3, y + 3, x + 65, y + 89], radius=8, fill=(255, 211, 61, 200), outline=INK, width=4)
            d.text((x + 34, y + 46), str(i + 1), font=font('anton', 36), fill=INK, anchor='mm')
        else:
            blit(canvas, bx, x - bxp, y - bxp)
            d = ImageDraw.Draw(canvas)
            d.rounded_rectangle([x + 3, y + 3, x + 65, y + 89], radius=8, fill=(24, 122, 112, 230))
            d.text((x + 34, y + 46), str(i + 1), font=font('anton', 36), fill=CREAM, anchor='mm')
            pop = 1.0
            if done_pop_t is not None and i == done_n - 1:
                u = clamp((t - done_pop_t) / 0.28)
                pop = 0.6 + 0.4 * ease_out_back(u)
            pts = [(x + 44, y + 14), (x + 54, y + 26), (x + 68, y + 4)]
            pts = [(x + 34 + (px - (x + 34)) * pop, y + 46 + (py - (y + 46)) * pop) for px, py in pts]
            d.line(pts, fill=(255, 235, 120), width=8, joint='curve')


def draw_book_ticker(canvas, A, t):
    items = [(et, n, y) for (et, n, y) in BOOK_EVENTS if et <= t][-6:]
    if items:
        d = ImageDraw.Draw(canvas)
        d.text((62, 1542), "THE BOOK SAYS:", font=font('marker', 34), fill=CREAM, anchor='lm')
    for k, (et, name, year) in enumerate(items):
        key = (name, year)
        if key not in A['tag_cache']:
            tag, tp = torn_paper(300, 80, (250, 243, 226), seed=abs(hash(key)) % 9999, edge=5, pad=8, shadow_alpha=0.35)
            dd = ImageDraw.Draw(tag)
            dd.text((tp + 14, tp + 40), name, font=font('type', 27), fill=INK, anchor='lm')
            dd.text((tp + 300 - 14, tp + 40), year, font=font('anton', 32), fill=(150, 30, 24), anchor='rm')
            A['tag_cache'][key] = (tag, tp)
        tag, tp = A['tag_cache'][key]
        col, row = k % 3, k // 3
        cx = 60 + 150 + col * 330
        cy = 1612 + row * 92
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
    idx = max(0, min(1957, int(idx)))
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
    rng = random.Random(77)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for i in range(46):
        x0 = rng.uniform(-100, W + 100)
        y0 = rng.uniform(-100, H + 100)
        sp = rng.uniform(900, 1500)
        ln = rng.uniform(26, 54)
        x = (x0 - t * sp * 0.22) % (W + 200) - 100
        y = (y0 + t * sp) % (H + 200) - 100
        a = rng.randint(18, 46)
        d.line([(x, y), (x - ln * 0.22, y + ln)], fill=(170, 190, 220, a), width=2)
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
    blit(canvas, A['header'], 0, 0)

    # head card
    if b is BEATS[0]:
        sc, al = 1.0, 1.0
    else:
        u = clamp(lt / 0.16)
        sc = 1.14 - 0.14 * ease_out(u)
        al = clamp(u * 2.5)
    blit_scaled(canvas, b['head_layer'], 540 + shake_x, 100 + b['head_layer'].height / 2 + shake_y, scale=sc, alpha=al)

    # guest card (latest card at lt)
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

    # stamp
    if b['stamp_layer'] is not None:
        su = clamp((lt - b['stamp_t']) / 0.11)
        if su > 0:
            sc = 1.9 - 0.9 * ease_out(su)
            blit_scaled(canvas, b['stamp_layer'], 862 + shake_x, 1374 + shake_y, scale=sc, alpha=clamp(su * 3))

    # punch
    pu = 1.0 if b is BEATS[0] else clamp((lt - 0.22) / 0.16)
    if pu > 0:
        sc = 1.12 - 0.12 * ease_out(pu)
        blit_scaled(canvas, b['punch_layer'], 540 + shake_x, 1470 + shake_y, scale=sc, alpha=clamp(pu * 2.5))

    sc_val = score_at(b, t)
    dn, pop_t = done_at(b, t)
    draw_tally(canvas, A, t, sc_val, dn, pop_t)
    draw_book_ticker(canvas, A, t)
    blit(canvas, A['footer'], *A['footer_pos'])
    return canvas


def compose_reveal(A, t):
    canvas = A['bg_reveal'].copy()
    blit(canvas, A['rev_header'], 0, 0)

    if t < R2_T + 0.25:
        fade = 1.0 if t < R2_T else clamp(1 - (t - R2_T) / 0.25)
        # book doodle
        u = clamp((t - (R1_T + 0.10)) / 0.3)
        if u > 0:
            blit_scaled(canvas, A['book'], 540, 380, scale=0.7 + 0.3 * ease_out_back(u), alpha=clamp(u * 2.5) * fade)
        for (key, tt, yy) in [('r1a', R1_T + 0.35, 650), ('r1b', R1_T + 1.15, 770), ('r1c', R1_T + 1.75, 930)]:
            u = clamp((t - tt) / 0.2)
            if u > 0:
                lay = A[key]
                blit_scaled(canvas, lay, 540, yy, scale=1.1 - 0.1 * ease_out(u), alpha=clamp(u * 2.5) * fade)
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
            blit_scaled(canvas, A['gospel_card'], 540, 566 + A['gospel_card'].height / 2, scale=1.08 - 0.08 * ease_out(gu), alpha=clamp(gu * 2.5))
            times = [0.15, 2.05, 3.35, 4.25]
            for i, (lay, lx, ly) in enumerate(A['gospel_lines']):
                lu = clamp((t - (R2_T + times[i])) / 0.18)
                if lu > 0:
                    blit_scaled(canvas, lay, lx + lay.width / 2, ly + lay.height / 2, scale=1.1 - 0.1 * ease_out(lu), alpha=clamp(lu * 2.5))

    if t >= R3_T:
        u = clamp((t - R3_T) / 0.16)
        sc = 1.16 - 0.16 * ease_out(u)
        blit_scaled(canvas, A['q_card'], 540, 1110 + A['q_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        cu = clamp((t - (R3_T + 0.30)) / 0.18)
        if cu > 0:
            blit_scaled(canvas, A['q_comment'], 540, 1110 + A['q_card'].height + 34, scale=1.2 - 0.2 * ease_out(cu), alpha=clamp(cu * 2.5))
            blit_scaled(canvas, A['q_arrow'], 540, 1110 + A['q_card'].height + 130, scale=1.0, alpha=clamp(cu * 2.5))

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

    # ---------------- noir gameplay bed (76 BPM)
    bpm = 76.0
    beat = 60.0 / bpm
    mus = Track(dur)
    end_groove = R1_T + 0.2
    # rain
    rn = int(end_groove * SR)
    rain_l = fft_filter(noise(end_groove, 201), lo=700, hi=5200, order=2)
    rain_r = fft_filter(noise(end_groove, 202), lo=700, hi=5200, order=2)
    tt = np.arange(rn, dtype=np.float32) / SR
    mod = 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * tt) * np.sin(2 * np.pi * 0.037 * tt + 1)
    mus.buf[:rn, 0] += rain_l * mod * 0.085
    mus.buf[:rn, 1] += rain_r * mod * 0.085
    # low drone
    dr = (osc(55.0, end_groove, 'sine') + 0.5 * osc(82.4, end_groove, 'sine') + 0.25 * osc(110.0, end_groove, 'tri'))
    dr *= (0.8 + 0.2 * np.sin(2 * np.pi * 0.08 * np.arange(len(dr)) / SR))
    mus.add(dr, 0.0, 0.11, 0.0)
    # chords: Am, F, Dm, E (roots midi 45, 41, 38, 40 -> bass octave below)
    prog = [(45, [57, 60, 64, 67]), (41, [53, 57, 60, 64]), (38, [50, 53, 57, 60]), (40, [52, 56, 59, 62])]
    nbars = int(end_groove / (4 * beat)) + 1
    for bar in range(nbars):
        t_bar = bar * 4 * beat
        if t_bar >= end_groove:
            break
        root, chord = prog[bar % 4]
        # ticking clock (8ths)
        for k in range(8):
            tk = t_bar + k * beat * 0.5
            n = int(0.05 * SR)
            t = np.arange(n, dtype=np.float32) / SR
            tick = fft_filter(noise(0.05, 300 + bar * 11 + k), lo=1800, hi=5200, order=2) * np.exp(-t * 90)
            tick += np.sin(2 * np.pi * (1500 if k % 2 == 0 else 1150) * t) * np.exp(-t * 120) * 0.5
            mus.add(tick.astype(np.float32), tk, 0.085 if k % 2 == 0 else 0.055, -0.3 if k % 2 == 0 else 0.3)
        # upright bass
        bass_pat = [(0.0, 0, 1.1), (1.5, 7, 0.5), (2.0, 0, 0.9), (3.5, -2, 0.4)]
        for (bt, semi, d) in bass_pat:
            f0 = midi(root - 12 + semi)
            s = (osc(f0, d * beat, 'tri') + 0.4 * osc(f0, d * beat, 'sine')) * adsr(int(d * beat * SR), 0.008, 0.12, 0.45, 0.08)
            s = fft_filter(s, hi=520, order=2)
            mus.add(s, t_bar + bt * beat, 0.42, 0.0)
        # electric piano chords
        for bt, d in [(0.0, 1.6), (2.5, 1.2)]:
            for j, m in enumerate(chord):
                s = osc(midi(m), d * beat, 'soft') * adsr(int(d * beat * SR), 0.02, 0.25, 0.35, 0.25)
                tt2 = np.arange(len(s), dtype=np.float32) / SR
                s *= 0.85 + 0.15 * np.sin(2 * np.pi * 4.5 * tt2)
                mus.add(s, t_bar + bt * beat, 0.085, (j - 1.5) * 0.22)
        # eerie high note every 2 bars
        if bar % 2 == 1:
            m = [76, 72, 74, 71][(bar // 2) % 4]
            s = osc(midi(m), 2.2 * beat, 'sine', vibrato=0.006, vib_rate=4.2) * adsr(int(2.2 * beat * SR), 0.4, 0.3, 0.5, 0.6)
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
        sfx.add(sfx_pop(480), b['t0'] + 0.02, 0.2, -0.2)
        for (dt, v) in b['score']:
            if v > 0:
                sfx.add(sfx_bell(880.0, 0.5), b['t0'] + dt, 0.14, 0.2)
        if b['stamp_layer'] is not None:
            sfx.add(sfx_thud(), b['t0'] + b['stamp_t'], 0.5, 0.0)
        # phone / bell by stamp text
        if b['stamp'] is not None:
            txt, col, st_t = b['stamp']
            if txt == 'PHONE.':
                sfx.add(sfx_phone_ring(0.75), b['t0'] + st_t, 0.3, 0.0)
            elif txt == 'STAY.':
                sfx.add(sfx_bell(1318.5, 0.9), b['t0'] + st_t, 0.22, 0.0)
    # paper flips on register clips
    for (bi, dt) in [(0, 0.05), (2, 0.05), (4, 0.02), (12, 0.05)]:
        sfx.add(sfx_paper(0.32, 40 + bi), BEATS[bi]['t0'] + dt, 0.22, 0.0)
    # heartbeat on Theo
    sfx.add(sfx_heartbeat(), BEATS[10]['t0'] + 0.1, 0.4, 0.0)
    sfx.add(sfx_heartbeat(), BEATS[10]['t0'] + 1.1, 0.34, 0.0)
    # reveal chimes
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
            p = os.path.join(STILLS_DIR, f'vac_{i:02d}_{t:05.2f}.png')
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
