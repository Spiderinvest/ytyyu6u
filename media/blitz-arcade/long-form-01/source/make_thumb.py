#!/usr/bin/env python3
"""make_thumb.py — the 1280x720 thumbnail (drawn at 4K with the video's own cards, then reduced)."""
import os, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import cards as c

def make():
    img = c.snow(c.base('navy'), 9001, 80)
    d = ImageDraw.Draw(img)
    c.pill(d, 'BLITZ ARCADE  ·  LONG-FORM 01', 100, 62, c.F('osw_bd', 36), c.CREAM, c.NAVY2, anchor='l', sp=4)
    # right: real game-page image as a taped photo
    c.paste_photo(img, 't2', 1430, 500, 860, rot=1.8, border=14)
    # icon, small, bottom-right corner of the photo
    ic = c.realimg('icon').resize((270 * c.S, 270 * c.S), Image.LANCZOS)
    mask = Image.new('L', ic.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, ic.width, ic.height], radius=int(38 * c.S), fill=255)
    img.paste(ic, (1630 * c.S, 672 * c.S), mask)
    d = ImageDraw.Draw(img)
    # left: the headline
    lines = ['AI BUILT MY', 'ROBLOX GAME.', "HERE'S WHAT", 'IT MADE.']
    f, sz = c.fit('anton', 156, lines, 900)
    y = 196
    for i, ln in enumerate(lines):
        c.text(d, (100, y), ln, f, c.AMBER if i == 1 else c.CREAM, 'la')
        y += sz * 1.0
    c.marker(d, 100, 100 + f.getlength('IT MADE.') / c.S + 10, y + 4, c.AMBER, 14)
    # amber strip: the honest number
    d.rounded_rectangle([100 * c.S, 818 * c.S, 1010 * c.S, 962 * c.S], radius=int(22 * c.S), fill=c.AMBER)
    c.text(d, (136, 890), '$0.00 MADE SO FAR', c.F('anton', 92), c.NAVY, 'lm')
    c.text(d, (104, 996), '15 YEARS OLD  ·  ONE PHONE  ·  NO COMPUTER  ·  VERSION 147', c.F('osw_bd', 40), c.ICE, 'la', 2)
    return img

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(HERE), 'thumbnail.png')
    im = make().resize((1280, 720), Image.LANCZOS)
    im.save(out, optimize=True)
    print('wrote', out, os.path.getsize(out))
