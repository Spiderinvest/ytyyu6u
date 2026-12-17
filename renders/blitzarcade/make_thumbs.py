#!/usr/bin/env python3
"""Build the 1280x720 thumbnails for the two Blitz Arcade ad Shorts."""
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shorts_lib import *  # noqa

ROOT = os.path.dirname(os.path.abspath(__file__))
TW, TH = 1280, 720
INK = (27, 20, 12)
CREAM = (247, 240, 224)
YELLOW = (255, 211, 61)
RED = (200, 40, 34)
TEAL = (24, 122, 112)


def kraft_bg():
    rng = np.random.default_rng(31)
    base = np.zeros((TH, TW, 3), np.float32)
    base[:] = (190, 143, 88)
    xs = np.arange(TW)
    corr = 0.5 + 0.5 * np.sin(xs * 2 * np.pi / 13.0)
    base *= (0.93 + 0.07 * corr)[None, :, None]
    small = rng.normal(0, 1, (TH // 48, TW // 48)).astype(np.float32)
    blotch = np.array(Image.fromarray(small).resize((TW, TH), Image.BICUBIC))
    base += blotch[..., None] * 7.0 + rng.normal(0, 3.0, (TH, TW, 1))
    yy, xx = np.mgrid[0:TH, 0:TW]
    d = np.sqrt(((xx - TW / 2) / (TW * 0.62)) ** 2 + ((yy - TH / 2) / (TH * 0.62)) ** 2)
    base *= np.clip(1.08 - 0.28 * d ** 2, 0.72, 1.08)[..., None]
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


def dark_bg():
    rng = np.random.default_rng(37)
    base = np.zeros((TH, TW, 3), np.float32)
    base[:] = (20, 22, 32)
    yy, xx = np.mgrid[0:TH, 0:TW]
    d = np.sqrt(((xx - 180) / 700.0) ** 2 + ((yy - 120) / 600.0) ** 2)
    glow = np.clip(1.25 - 0.55 * d ** 2, 0.35, 1.25)
    base[..., 0] *= glow * 1.05
    base[..., 1] *= glow * 0.98
    base[..., 2] *= glow * 0.9
    base += rng.normal(0, 3.0, (TH, TW, 1))
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


def marker_block(text, size, color, hl_color, maxw, seed, hl_all=True):
    f = font('marker', size)
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lines = wrap_lines(d0, text, f, maxw)
    asc, desc = f.getmetrics()
    lh = asc + desc
    gap = 2
    tw = max(d0.textlength(ln, font=f) for ln in lines)
    th = lh * len(lines) + gap * (len(lines) - 1)
    pad = 14
    layer = Image.new('RGBA', (int(tw) + pad * 2 + 16, int(th) + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cy = pad
    for i, ln in enumerate(lines):
        lw = d.textlength(ln, font=f)
        px = pad + 8
        if hl_all:
            hl = highlight(int(lw + 24), int(lh * 0.64), color=hl_color, seed=seed * 5 + i)
            layer.alpha_composite(hl, (int(px - 12 - 6), int(cy + lh * 0.52 - lh * 0.32 - 6)))
            d = ImageDraw.Draw(layer)
        d.text((px, cy), ln, font=f, fill=color)
        cy += lh + gap
    return layer


def make_scrap():
    canvas = kraft_bg()
    # left text column
    tp = tape(300, 54, color=(26, 21, 17), alpha=235, seed=3).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("I PAID A SCRAP TRUCK WITH JUNK.", 62, INK, YELLOW, 560, seed=1)
    blit(canvas, head, 24, 110)
    d = ImageDraw.Draw(canvas)
    d.text((48, 420), "SCRAP KING", font=font('anton', 96), fill=(150, 30, 24), stroke_width=5, stroke_fill=INK)
    d.text((52, 540), "Play free at Arcade Vault", font=font('marker', 40), fill=INK)
    d.text((52, 600), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(70, 46, 24))
    # right panel from the JUNK moment
    src = Image.open(os.path.join(ROOT, 'capture-scrap', 'frames', 'f_00192.jpg')).convert('RGB')
    panel = make_panel(src, (960, 530, 760), 620, 349, angle=-2.0, seed=5, border=12, pad=24, grade=(1.05, 1.05))
    blit_scaled(canvas, panel, 930, 300)
    st = stamp_layer("JUNK.", RED, 84, 'archivo', seed=9, angle=-9)
    blit_scaled(canvas, st, 1010, 500)
    st2 = stamp_layer("$3", TEAL, 70, 'archivo', seed=11, angle=7)
    blit_scaled(canvas, st2, 770, 540)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'scrap-king-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_vacancy():
    canvas = dark_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("12 GUESTS. 5 WERE ALREADY DEAD.", 66, CREAM, YELLOW, 580, seed=2)
    blit(canvas, head, 24, 110)
    d = ImageDraw.Draw(canvas)
    d.text((48, 420), "THE VACANCY", font=font('anton', 100), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 548), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 606), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-vacancy', 'frames', 'f_00020.jpg')).convert('RGB')
    panel = make_panel(src, (640, 260, 700), 620, 349, angle=2.0, seed=15, border=12, pad=24, grade=(1.04, 1.02))
    blit_scaled(canvas, panel, 930, 300)
    st = stamp_layer("DEAD.", RED, 84, 'archivo', seed=19, angle=-8)
    blit_scaled(canvas, st, 1010, 500)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'the-vacancy-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def draft_bg():
    rng = np.random.default_rng(23)
    base = np.zeros((TH, TW, 3), np.float32)
    base[:] = (38, 35, 78)
    yy, xx = np.mgrid[0:TH, 0:TW]
    fine = ((xx % 32 == 0) | (yy % 32 == 0)).astype(np.float32)
    heavy = ((xx % 160 == 0) | (yy % 160 == 0)).astype(np.float32)
    base += fine[..., None] * 9.0 + heavy[..., None] * 9.0
    d = np.sqrt(((xx - TW / 2) / (TW * 0.66)) ** 2 + ((yy - TH / 2) / (TH * 0.62)) ** 2)
    base *= np.clip(1.18 - 0.42 * d ** 2, 0.6, 1.18)[..., None]
    base += rng.normal(0, 3.0, (TH, TW, 1))
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


def store_bg():
    rng = np.random.default_rng(37)
    base = np.zeros((TH, TW, 3), np.float32)
    base[:] = (16, 22, 34)
    yy, xx = np.mgrid[0:TH, 0:TW]
    d1 = np.sqrt(((xx - 200) / 560.0) ** 2 + ((yy - 110) / 520.0) ** 2)
    g1 = np.clip(1.35 - 0.6 * d1 ** 2, 0.35, 1.35)
    base[..., 0] *= g1 * 0.98
    base[..., 1] *= g1 * 1.06
    base[..., 2] *= g1 * 1.00
    d2 = np.sqrt(((xx - 1000) / 420.0) ** 2 + ((yy - 420) / 460.0) ** 2)
    g2 = np.clip(1.22 - 0.6 * d2 ** 2, 0.4, 1.22)
    base[..., 0] *= g2 * 1.05
    base[..., 1] *= g2 * 0.94
    base[..., 2] *= g2 * 0.84
    base += rng.normal(0, 3.0, (TH, TW, 1))
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


def make_dimension():
    canvas = draft_bg()
    tp = tape(300, 54, color=(254, 246, 228), alpha=238, seed=33).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=INK, anchor='mm')
    head = marker_block("I BEAT 15 ROOMS\nBY STARING AT\nWALLS.", 60, CREAM, YELLOW, 600, seed=5)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((44, 408), "WRONG DIMENSION", font=font('anton', 74), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 522), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 588), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(224, 210, 180))
    src = Image.open(os.path.join(ROOT, 'capture-dimension', 'frames', 'f_00600.jpg')).convert('RGB')
    panel = make_panel(src, (960, 540, 1500), 620, 349, angle=-2.0, seed=25, border=12, pad=24, paper=(238, 226, 200), grade=(1.06, 1.08))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("15 / 15", (111, 240, 196), 78, 'archivo', seed=29, angle=-8)
    blit_scaled(canvas, st, 1100, 596)
    st2 = stamp_layer("WALL=FLOOR", (255, 210, 92), 32, 'archivo', seed=31, angle=6)
    blit_scaled(canvas, st2, 840, 566)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'wrong-dimension-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_customer():
    canvas = store_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("SIX NIGHTS.\nONE CLOCK STUCK\nAT 3:17.", 50, CREAM, YELLOW, 600, seed=6)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((44, 412), "THE LAST CUSTOMER", font=font('anton', 70), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 524), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 590), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-customer', 'frames', 'f_02758.jpg')).convert('RGB')
    panel = make_panel(src, (960, 540, 1920), 620, 349, angle=2.0, seed=35, border=12, pad=24, grade=(1.06, 1.04))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("3:17", RED, 84, 'archivo', seed=39, angle=-8)
    blit_scaled(canvas, st, 1085, 590)
    st2 = stamp_layer("OPEN.", TEAL, 56, 'archivo', seed=41, angle=6)
    blit_scaled(canvas, st2, 760, 570)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'the-last-customer-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_clock():
    canvas = store_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("THE CLOCK\nNEVER MOVES.", 60, CREAM, YELLOW, 560, seed=7)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((44, 420), "THE LAST CUSTOMER", font=font('anton', 68), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 528), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 590), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-customer', 'frames', 'f_00050.jpg')).convert('RGB')
    panel = make_panel(src, (960, 420, 1700), 620, 349, angle=2.0, seed=45, border=12, pad=24, grade=(1.06, 1.04))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("3:17", RED, 88, 'archivo', seed=49, angle=-8)
    blit_scaled(canvas, st, 1100, 598)
    st2 = stamp_layer("SIX NIGHTS", TEAL, 38, 'archivo', seed=51, angle=6)
    blit_scaled(canvas, st2, 790, 650)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'clock-never-moves-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_brain():
    canvas = draft_bg()
    tp = tape(300, 54, color=(254, 246, 228), alpha=238, seed=33).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=INK, anchor='mm')
    head = marker_block("TWO INCHES.\nWHOLE ROOM\nCHANGED.", 56, CREAM, YELLOW, 580, seed=8)
    blit(canvas, head, 24, 100)
    d = ImageDraw.Draw(canvas)
    d.text((44, 420), "WRONG DIMENSION", font=font('anton', 70), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 528), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 590), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(224, 210, 180))
    src = Image.open(os.path.join(ROOT, 'capture-dimension', 'frames', 'f_01640.jpg')).convert('RGB')
    panel = make_panel(src, (960, 540, 1500), 620, 349, angle=-2.0, seed=55, border=12, pad=24, paper=(238, 226, 200), grade=(1.06, 1.08))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("2 IN.", (229, 91, 43), 84, 'archivo', seed=59, angle=-8)
    blit_scaled(canvas, st, 1100, 590)
    st2 = stamp_layer("FLIPPED.", (111, 240, 196), 44, 'archivo', seed=61, angle=6)
    blit_scaled(canvas, st2, 800, 566)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'broke-my-brain-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_guest():
    canvas = dark_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("WOULD YOU LET\nHIM IN?", 66, CREAM, YELLOW, 580, seed=3)
    blit(canvas, head, 24, 110)
    d = ImageDraw.Draw(canvas)
    d.text((48, 420), "THE VACANCY", font=font('anton', 96), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 540), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 600), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-vacancy', 'frames', 'f_01902.jpg')).convert('RGB')
    panel = make_panel(src, (450, 300, 980), 620, 349, angle=2.0, seed=65, border=12, pad=24, grade=(1.04, 1.02))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("LET HIM IN?", RED, 42, 'archivo', seed=69, angle=-8)
    blit_scaled(canvas, st, 1068, 578)
    st2 = stamp_layer("GUEST 12", TEAL, 36, 'archivo', seed=71, angle=6)
    blit_scaled(canvas, st2, 770, 652)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'guest-shouldnt-admit-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_inspection():
    canvas = dark_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("FIVE SECONDS.\nINSPECT HIM.", 62, CREAM, YELLOW, 560, seed=4)
    blit(canvas, head, 24, 110)
    d = ImageDraw.Draw(canvas)
    d.text((48, 420), "THE VACANCY", font=font('anton', 96), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 540), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 600), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-vacancy', 'frames', 'f_01902.jpg')).convert('RGB')
    panel = make_panel(src, (590, 310, 760), 620, 349, angle=2.0, seed=75, border=12, pad=24, grade=(1.04, 1.02))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("5 SEC.", RED, 74, 'archivo', seed=77, angle=-8)
    blit_scaled(canvas, st, 1080, 582)
    st2 = stamp_layer("WRONG.", TEAL, 46, 'archivo', seed=79, angle=6)
    blit_scaled(canvas, st2, 792, 650)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, '5-second-inspection-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_store():
    canvas = store_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("ONE STORE.\nSIX NIGHTS.", 64, CREAM, YELLOW, 560, seed=10)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((44, 420), "THE LAST CUSTOMER", font=font('anton', 68), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 528), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 590), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-customer', 'frames', 'f_02790.jpg')).convert('RGB')
    panel = make_panel(src, (940, 560, 1600), 620, 349, angle=2.0, seed=85, border=12, pad=24, grade=(1.06, 1.04))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("3:17", RED, 88, 'archivo', seed=87, angle=-8)
    blit_scaled(canvas, st, 1100, 596)
    st2 = stamp_layer("ONE STORE", TEAL, 40, 'archivo', seed=89, angle=6)
    blit_scaled(canvas, st2, 794, 652)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'one-store-six-nights-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_trailer():
    canvas = dark_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("THREE WORLDS.\nONE STUDIO.", 58, CREAM, YELLOW, 520, seed=12)
    blit(canvas, head, 24, 100)
    d = ImageDraw.Draw(canvas)
    d.text((42, 322), "BLITZ STUDIOS", font=font('anton', 86), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 452), "Play free at Arcade Vault", font=font('marker', 38), fill=CREAM)
    d.text((52, 512), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 24), fill=(190, 170, 140))
    from make_top5 import doodle_bolt
    blit(canvas, doodle_bolt(54, 60), 48, 566)
    d = ImageDraw.Draw(canvas)
    d.text((118, 600), "THREE ORIGINAL GAMES", font=font('marker', 30), fill=CREAM)
    # three-game taped strip on the right
    src = Image.open(os.path.join(ROOT, 'capture-customer', 'frames', 'f_00030.jpg')).convert('RGB')
    p1 = make_panel(src, (960, 500, 1600), 540, 304, angle=-2.0, seed=91, border=12, pad=22, grade=(1.06, 1.04))
    blit_scaled(canvas, p1, 950, 190)
    src = Image.open(os.path.join(ROOT, 'capture-vacancy', 'frames', 'f_01899.jpg')).convert('RGB')
    p2 = make_panel(src, (590, 330, 1080), 292, 164, angle=2.4, seed=93, border=10, pad=18, grade=(1.04, 1.02))
    blit_scaled(canvas, p2, 796, 504)
    src = Image.open(os.path.join(ROOT, 'capture-dimension', 'frames', 'f_01500.jpg')).convert('RGB')
    p3 = make_panel(src, (960, 540, 1200), 292, 164, angle=-2.4, seed=95, border=10, pad=18, paper=(238, 226, 200), grade=(1.06, 1.08))
    blit_scaled(canvas, p3, 1112, 514)
    st = stamp_layer("3 WORLDS", YELLOW, 36, 'archivo', seed=97, angle=-6)
    blit_scaled(canvas, st, 1122, 654)
    st2 = stamp_layer("PLAY", TEAL, 34, 'archivo', seed=99, angle=5)
    blit_scaled(canvas, st2, 716, 656)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'blitz-studios-story-trailer-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_fired():
    canvas = dark_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("I GOT FIRED\nON MY FIRST\nNIGHT.", 64, CREAM, YELLOW, 560, seed=14)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((48, 424), "THE VACANCY", font=font('anton', 96), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 540), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 600), "https://arcade-vault-rzi4mf.freebuff.site/", font=font('type', 26), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-vacancy', 'frames', 'f_01908.jpg')).convert('RGB')
    panel = make_panel(src, (566, 326, 860), 620, 349, angle=2.0, seed=101, border=12, pad=24, grade=(1.04, 1.02))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("FIRED.", RED, 84, 'archivo', seed=103, angle=-8)
    blit_scaled(canvas, st, 1072, 520)
    st2 = stamp_layer("NIGHT 1", TEAL, 44, 'archivo', seed=105, angle=6)
    blit_scaled(canvas, st2, 812, 632)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'fired-on-first-night-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_mirror():
    canvas = dark_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("DON'T TRUST\nTHE MIRROR.", 68, CREAM, YELLOW, 560, seed=16)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((48, 404), "THE VACANCY", font=font('anton', 92), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 520), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 580), "https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/", font=font('type', 22), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-vacancy', 'frames', 'f_01904.jpg')).convert('RGB')
    panel = make_panel(src, (590, 330, 900), 620, 349, angle=2.0, seed=111, border=12, pad=24, grade=(1.04, 1.02))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("DON'T.", RED, 84, 'archivo', seed=113, angle=-8)
    blit_scaled(canvas, st, 1076, 528)
    st2 = stamp_layer("CHECK IN?", TEAL, 42, 'archivo', seed=115, angle=6)
    blit_scaled(canvas, st2, 816, 640)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'dont-trust-the-mirror-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_door():
    canvas = draft_bg()
    tp = tape(300, 54, color=(254, 246, 228), alpha=238, seed=33).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=INK, anchor='mm')
    head = marker_block("THE DOOR\nIS RIGHT THERE.", 60, CREAM, YELLOW, 580, seed=18)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((44, 400), "WRONG DIMENSION", font=font('anton', 74), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 512), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 572), "https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/", font=font('type', 22), fill=(224, 210, 180))
    src = Image.open(os.path.join(ROOT, 'capture-dimension', 'frames', 'f_00036.jpg')).convert('RGB')
    panel = make_panel(src, (960, 540, 1100), 620, 349, angle=-2.0, seed=121, border=12, pad=24, paper=(238, 226, 200), grade=(1.06, 1.08))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("CLICK.", (111, 240, 196), 78, 'archivo', seed=123, angle=-8)
    blit_scaled(canvas, st, 1084, 560)
    st2 = stamp_layer("CAN YOU SOLVE IT?", (255, 210, 92), 30, 'archivo', seed=125, angle=6)
    blit_scaled(canvas, st2, 880, 646)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'the-door-is-right-there-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_judge():
    canvas = dark_bg()
    tp = tape(300, 54, color=(20, 18, 16), alpha=235, seed=13).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=CREAM, anchor='mm')
    head = marker_block("YOUR JOB IS TO\nJUDGE PEOPLE.", 62, CREAM, YELLOW, 560, seed=20)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((48, 404), "THE VACANCY", font=font('anton', 92), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 520), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 580), "https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/", font=font('type', 22), fill=(190, 170, 140))
    src = Image.open(os.path.join(ROOT, 'capture-vacancy', 'frames', 'f_01902.jpg')).convert('RGB')
    panel = make_panel(src, (590, 330, 900), 620, 349, angle=2.0, seed=131, border=12, pad=24, grade=(1.04, 1.02))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("JUDGE HIM", RED, 46, 'archivo', seed=133, angle=-8)
    blit_scaled(canvas, st, 1052, 560)
    st2 = stamp_layer("YOUR JOB", TEAL, 42, 'archivo', seed=135, angle=6)
    blit_scaled(canvas, st2, 800, 642)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'your-job-is-to-judge-people-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


def make_ceiling():
    canvas = draft_bg()
    tp = tape(300, 54, color=(254, 246, 228), alpha=238, seed=33).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(canvas, tp, 36, 30)
    d = ImageDraw.Draw(canvas)
    d.text((36 + 150, 30 + 27), "BLITZ ARCADE", font=font('archivo', 27), fill=INK, anchor='mm')
    head = marker_block("THE FLOOR IS\nTHE CEILING.", 62, CREAM, YELLOW, 560, seed=22)
    blit(canvas, head, 24, 104)
    d = ImageDraw.Draw(canvas)
    d.text((44, 404), "WRONG DIMENSION", font=font('anton', 74), fill=YELLOW, stroke_width=5, stroke_fill=INK)
    d.text((52, 512), "Play free at Arcade Vault", font=font('marker', 40), fill=CREAM)
    d.text((52, 572), "https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/", font=font('type', 22), fill=(224, 210, 180))
    src = Image.open(os.path.join(ROOT, 'capture-dimension', 'frames', 'f_01144.jpg')).convert('RGB')
    panel = make_panel(src, (960, 500, 1100), 620, 349, angle=-2.0, seed=141, border=12, pad=24, paper=(238, 226, 200), grade=(1.06, 1.08))
    blit_scaled(canvas, panel, 930, 290)
    st = stamp_layer("LOOK UP", (111, 240, 196), 64, 'archivo', seed=143, angle=-8)
    blit_scaled(canvas, st, 1064, 566)
    st2 = stamp_layer("IT ALL WORKS", (255, 210, 92), 36, 'archivo', seed=145, angle=6)
    blit_scaled(canvas, st2, 860, 646)
    out = canvas.convert('RGB')
    p = os.path.join(ROOT, 'the-floor-is-the-ceiling-thumbnail.png')
    out.save(p, 'PNG', optimize=True)
    print(p, out.size)


if __name__ == '__main__':
    make_scrap()
    make_vacancy()
    make_dimension()
    make_customer()
    make_clock()
    make_brain()
    make_guest()
    make_inspection()
    make_store()
    make_trailer()
    make_fired()
    make_mirror()
    make_door()
    make_judge()
    make_ceiling()
