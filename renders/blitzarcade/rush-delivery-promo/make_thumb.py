#!/usr/bin/env python3
"""1280x720 thumbnail for the LAST SECOND: RUSH DELIVERY promo Short (Blitz Arcade style)."""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ARCADE = os.path.dirname(HERE)
sys.path.insert(0, ARCADE)
from shorts_lib import *  # noqa
import make_dimension as D

CAP = os.path.join(HERE, 'capture')
OUT = os.path.join(HERE, 'rush-delivery-promo-thumbnail.png')
TW, TH = 1280, 720

INK = (27, 20, 12)
CREAM = (247, 240, 224)
YELLOW = (255, 211, 61)
RED = (200, 34, 30)
NAVY = (24, 36, 62)
PAPER = (244, 236, 216)


def bg():
    rng = np.random.default_rng(41)
    yy, xx = np.mgrid[0:TH, 0:TW]
    d = np.sqrt(((xx - TW * 0.72) / (TW * 0.62)) ** 2 + ((yy - TH * 0.45) / (TH * 0.7)) ** 2)
    spot = np.clip(1.35 - 0.6 * d ** 2, 0.42, 1.35)
    base = np.zeros((TH, TW, 3), np.float32)
    base[:] = (20, 26, 44)
    base[..., 0] *= spot * 1.0
    base[..., 1] *= spot * 1.02
    base[..., 2] *= spot * 1.08
    base += rng.normal(0, 3.4, (TH, TW, 1))
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    hd = ImageDraw.Draw(img)
    for gy in range(18, TH, 26):
        off = 13 if (gy // 26) % 2 else 0
        for gx in range(18 + off, TW, 26):
            hd.ellipse([gx - 2, gy - 2, gx + 2, gy + 2], fill=(120, 170, 230, 30))
    return img


def load(state, idx):
    p = os.path.join(CAP, state, f'f_{idx:04d}.jpg')
    if not os.path.exists(p):
        p = os.path.join(HERE, 'work', 'scan', state, f's_{idx:04d}.jpg')
    return Image.open(p).convert('RGB')


def panel(src, cx, cy, pw, ph, angle, seed, grade=1.05):
    src = ImageEnhance.Contrast(src).enhance(grade)
    src = ImageEnhance.Color(src).enhance(grade)
    p = make_panel(src, (src.width / 2, src.height / 2, src.width), pw, ph, angle=angle, seed=seed,
                   border=8, paper=PAPER, pad=16, tape_color=(255, 226, 130), tape_alpha=200)
    blit(img, p, cx - p.width / 2, cy - p.height / 2)


img = bg()

# right-hand real gameplay panels (taped snapshots)
panel(load('throw', 300), 966, 188, 470, 264, 3.5, 11)
panel(load('throw', 322), 934, 450, 500, 281, -2.2, 12)

# left column text
tp = tape(330, 62, color=(30, 40, 66), alpha=240, seed=23).rotate(-2.0, resample=Image.BICUBIC, expand=True)
blit(img, tp, 36, 34)
d = ImageDraw.Draw(img)
d.text((36 + 165, 34 + 31), "BLITZ ARCADE", font=font('archivo', 30), fill=CREAM, anchor='mm')

for i, (txt, yy, size, seed) in enumerate([("YOU HAVE", 132, 58, 51), ("40 SECONDS", 206, 62, 52), ("TO DELIVER THIS.", 280, 58, 53)]):
    lay = D.marker_line(txt, size, INK, hl_color=YELLOW, maxw=560, seed=seed, align='left')
    blit(img, lay, 30, yy - lay.height / 2)

d = ImageDraw.Draw(img)
d.text((48, 392), "LAST SECOND:", font=font('anton', 78), fill=YELLOW, anchor='lm')
d.text((48, 470), "RUSH DELIVERY", font=font('anton', 84), fill=CREAM, anchor='lm')
d.text((50, 548), "FREE TO PLAY", font=font('marker', 46), fill=YELLOW, anchor='lm')
d.text((50, 604), "PlayKovo  \u00b7  Arcade Vault", font=font('marker', 38), fill=CREAM, anchor='lm')
d.text((50, 646), "playkovo.com/games/last-second-rush-delivery", font=font('type', 27), fill=CREAM, anchor='lm')
d.text((50, 683), "arcade-vault-rzi4mf.freebuff.site/games/last-second-rush-delivery", font=font('type', 22), fill=(190, 198, 214), anchor='lm')

# stamps
st = stamp_layer("SMASH! +$35", RED, 46, 'archivo', seed=71, angle=-7)
blit(img, st, 668, 468)
st2 = stamp_layer("40 SECONDS", RED, 44, 'archivo', seed=72, angle=-5)
blit(img, st2, 520, 322)

# light grain
arr = np.array(img.convert('RGB')).astype(np.float32)
rng = np.random.default_rng(7)
arr += rng.normal(0, 4.0, (TH, TW, 1))
Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB').save(OUT)
print(OUT)
