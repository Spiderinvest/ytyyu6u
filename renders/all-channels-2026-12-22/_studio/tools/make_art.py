"""Thumbnail (1280x720) + cover (1080x1920) for a finished Short.
Usage: python make_art.py --video W.mp4 --outdir DIR --slug SLUG --thumb-t 5.2 --cover-t 27.0 \
  --title "LINE ONE|LINE TWO|LINE THREE" --tag "A HAPOP FACT" --accent "#ffd23a"
"""
import argparse, subprocess, sys, os
sys.path.insert(0, '/workspace/chats/1ff437d6e7d95057e0dcae11/.pydeps')
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

R = '/workspace/chats/1ff437d6e7d95057e0dcae11'
FF = R + '/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg'
FONTS = R + '/renders/whatiflab/project/public/fonts'
HEAD = FONTS + '/BarlowCondensed-ExtraBold.ttf'
SLAB = FONTS + '/AlfaSlabOne-Regular.ttf'
ap = argparse.ArgumentParser()
ap.add_argument('--video', required=True); ap.add_argument('--outdir', required=True); ap.add_argument('--slug', required=True)
ap.add_argument('--thumb-t', type=float, default=5.0); ap.add_argument('--cover-t', type=float, default=27.0)
ap.add_argument('--title', required=True); ap.add_argument('--tag', required=True); ap.add_argument('--accent', default='#ffd23a')
a = ap.parse_args()
os.makedirs(a.outdir, exist_ok=True)

def grab(t, path):
    subprocess.run([FF, '-y', '-hide_banner', '-loglevel', 'error', '-ss', str(t), '-i', a.video, '-frames:v', '1', path], check=True)
    return Image.open(path).convert('RGB')

def fit_text(draw, lines, font_path, max_w, max_h, stroke=0, gap=0.92):
    size = 40
    while size < 400:
        f = ImageFont.truetype(font_path, size)
        widths = [draw.textlength(l, font=f) for l in lines]
        h = size * gap * len(lines)
        if max(widths) <= max_w and h <= max_h:
            best = (f, size)
            size += 4
        else:
            break
    return best if 'best' in dir() else (ImageFont.truetype(font_path, 40), 40)

def draw_centered(draw, img_w, y, lines, font, fill, line_gap=0.92, stroke_w=0, stroke_fill='#000'):
    size = font.size
    for i, l in enumerate(lines):
        wtxt = draw.textlength(l, font=font)
        x = (img_w - wtxt) / 2
        yy = y + i * size * line_gap
        draw.text((x, yy), l, font=font, fill=fill, stroke_width=stroke_w, stroke_fill=stroke_fill)

def rounded(draw, box, r, fill):
    draw.rounded_rectangle(box, radius=r, fill=fill)

tmp = '/tmp/_art_%s' % a.slug
# ---------- cover 1080x1920
im = grab(a.cover_t, tmp + '_cover.png').resize((1080, 1920), Image.LANCZOS)
im = ImageEnhance.Contrast(im).enhance(1.05)
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for yy in range(1100, 1920):
    k = (yy - 1100) / 820
    d.line([(0, yy), (1080, yy)], fill=(0, 0, 0, int(40 + 190 * k)))
for yy in range(0, 200):
    k = 1 - yy / 200
    d.line([(0, yy), (1080, yy)], fill=(0, 0, 0, int(120 * k)))
im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
d = ImageDraw.Draw(im)
# channel tag
tagf = ImageFont.truetype(HEAD, 54)
tw = d.textlength(a.tag, font=tagf)
rounded(d, (54, 54, 54 + tw + 58, 132), 14, a.accent)
d.text((54 + 29, 64), a.tag, font=tagf, fill='#101010')
# title lines
lines = a.title.split('|')
f, size = fit_text(d, lines, HEAD, 980, 560, gap=0.9)
y0 = 1900 - (size * 0.9 * len(lines)) - 40
for i, l in enumerate(lines):
    wtxt = d.textlength(l, font=f)
    x = (1080 - wtxt) / 2
    yy = y0 + i * size * 0.9
    d.text((x + 5, yy + 6), l, font=f, fill=(0, 0, 0), stroke_width=8, stroke_fill='#000')
    d.text((x, yy), l, font=f, fill=a.accent if i == len(lines) - 1 and len(lines) > 1 else '#ffffff', stroke_width=8, stroke_fill='#000')
cov = a.outdir + '/' + a.slug + '-cover.png'
im.save(cov)

# ---------- thumbnail 1280x720: full portrait frame on the right, dark title panel on the left
im = grab(a.thumb_t, tmp + '_thumb.png')
bg = im.resize((1280, 720), Image.LANCZOS).filter(ImageFilter.GaussianBlur(22))
bg = ImageEnhance.Brightness(bg).enhance(0.32).convert('RGBA')
d = ImageDraw.Draw(bg)
for xx in range(0, 800):
    d.line([(xx, 0), (xx, 720)], fill=(8, 10, 14, int(210 * (1 - xx / 800) + 40)))
fg = im.resize((405, 720), Image.LANCZOS)
bg.paste(fg, (835, 0))
d = ImageDraw.Draw(bg)
tagf = ImageFont.truetype(HEAD, 44)
tw = d.textlength(a.tag, font=tagf)
rounded(d, (44, 40, 44 + tw + 48, 40 + 68), 10, a.accent)
d.text((44 + 24, 47), a.tag, font=tagf, fill='#101010')
lines = a.title.split('|')
f, size = fit_text(d, lines, HEAD, 730, 470, gap=0.9)
f = ImageFont.truetype(HEAD, min(size, 150))
y0 = 360 - (f.size * 0.9 * len(lines)) / 2 + 30
for i, l in enumerate(lines):
    yy = y0 + i * f.size * 0.9
    d.text((48, yy + 6), l, font=f, fill='#000', stroke_width=7, stroke_fill='#000')
    d.text((44, yy), l, font=f, fill=a.accent if i == len(lines) - 1 and len(lines) > 1 else '#ffffff', stroke_width=7, stroke_fill='#000')
th = a.outdir + '/' + a.slug + '-thumbnail.png'
bg.convert('RGB').save(th)
print('thumbnail', th, (1280, 720))
print('cover', cov, im.size if False else (1080, 1920)); print('thumbnail', th, (1280, 720))
