import sys, os
sys.path.insert(0, '/workspace/chats/1ff437d6e7d95057e0dcae11/.pydeps')
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
FONT_DIR = os.path.join(ROOT, 'showcase/3d/fonts')
ANTON = os.path.join(FONT_DIR, 'Anton-Regular.ttf')
INTER = os.path.join(FONT_DIR, 'Inter.ttf')
W, H = 1920, 1080
CYAN = (53, 224, 255)
GOLD = (255, 210, 63)
WHITE = (246, 251, 255)
SOFT = (200, 216, 230)
PINK = (255, 61, 110)
INK = (4, 9, 14)

def inter(size, weight=400):
    f = ImageFont.truetype(INTER, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        try:
            f.set_variation_by_name('Bold' if weight >= 650 else 'Regular')
        except Exception:
            pass
    return f

def anton(size):
    return ImageFont.truetype(ANTON, size)

def spaced(draw, text, y, font, fill, spacing=6):
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x = (W - total) / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=font, fill=fill)
        x += w + spacing

def wrap(draw, text, font, maxw):
    words = text.split()
    lines, cur = [], ''
    for w in words:
        test = (cur + ' ' + w).strip()
        if draw.textlength(test, font=font) <= maxw or not cur:
            cur = test
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def make(out, story, verse, verse_text, gospel, question, footer):
    img = Image.new('RGB', (W, H), (4, 8, 13))
    # subtle radial glow
    glow = Image.new('RGB', (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for i in range(60, 0, -1):
        r = int(40 + i * 22)
        col = (int(4 + i * 0.45), int(8 + i * 1.15), int(13 + i * 1.5))
        gd.ellipse([W/2 - r, 460 - r*0.62, W/2 + r, 460 + r*0.62], fill=col)
    glow = glow.filter(ImageFilter.GaussianBlur(80))
    img = Image.blend(img, glow, 0.55)
    dr = ImageDraw.Draw(img)
    # rules
    dr.rectangle([110, 58, W-110, 62], fill=CYAN)
    dr.rectangle([110, H-78, W-110, H-74], fill=CYAN)
    # accent light band
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    bd.polygon([(W*0.5-240, 70), (W*0.5+60, 70), (W*0.5-260, H-80), (W*0.5-560, H-80)], fill=(53, 224, 255, 22))
    img = Image.alpha_composite(img.convert('RGBA'), band).convert('RGB')
    dr = ImageDraw.Draw(img)

    spaced(dr, 'THE REVEAL', 122, inter(23, 800), CYAN, 8)

    y = 188
    fstory = anton(114)
    dr.text((W/2, y), story, font=fstory, fill=WHITE, anchor='ma')
    y += 136
    fver = inter(38, 800)
    dr.text((W/2, y), verse, font=fver, fill=GOLD, anchor='ma')
    y += 68

    fvt = inter(33, 600)
    vt_lines = wrap(dr, '\u201C' + verse_text + '\u201D', fvt, 1560)
    for ln in vt_lines:
        dr.text((W/2, y), ln, font=fvt, fill=SOFT, anchor='ma')
        y += 45
    y += 26

    fg = inter(35, 700)
    g_lines = wrap(dr, gospel, fg, 1500)
    for ln in g_lines:
        dr.text((W/2, y), ln, font=fg, fill=WHITE, anchor='ma')
        y += 48
    y += 30

    dr.rectangle([W/2 - 110, y, W/2 + 110, y + 7], fill=PINK)
    y += 36
    spaced(dr, 'YOUR TURN \u00B7 COMMENT BELOW', y, inter(21, 800), CYAN, 6)
    y += 50
    fq = inter(48, 800)
    q_lines = wrap(dr, question, fq, 1560)
    for ln in q_lines:
        dr.text((W/2, y), ln, font=fq, fill=GOLD, anchor='ma')
        y += 60

    spaced(dr, footer, H - 58, inter(20, 800), CYAN, 5)
    img.save(out)
    print('wrote', out, img.size, 'content bottom', y)

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'renders/witness/longform-reveal.png')
    make(
        out,
        'The Good Samaritan',
        'Luke 10:33',
        'But a Samaritan, as he traveled, came where the man was; and when he saw him, he took pity on him.',
        'We were beaten down by sin and could not save ourselves. Jesus came down to us, paid our debt on the cross, rose again, and is coming back for everyone who trusts him.',
        'Was this just a story, or is it for you too?',
        'BLITZSTUDIOS  \u00B7  THE NIGHT FILE',
    )
