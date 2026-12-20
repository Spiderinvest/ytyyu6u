import sys, os
from PIL import Image, ImageDraw, ImageFont
# usage: sheet.py out.png cols dir idx1 idx2 ...
out, cols, d = sys.argv[1], int(sys.argv[2]), sys.argv[3]
idx = [int(x) for x in sys.argv[4:]]
tw, th = 480, 270
rows = (len(idx) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * (th + 24)), (20, 20, 20))
dr = ImageDraw.Draw(sheet)
try: f = ImageFont.truetype('renders/blitzarcade/fonts/ArchivoBlack-Regular.ttf', 18)
except Exception: f = None
for k, i in enumerate(idx):
    p = None
    for pat in ('f_%04d.jpg', 'f_%05d.jpg'):
        q = os.path.join(d, pat % i)
        if os.path.exists(q): p = q
    x, y = (k % cols) * tw, (k // cols) * (th + 24)
    if p:
        im = Image.open(p).convert('RGB').resize((tw, th), Image.BILINEAR)
        sheet.paste(im, (x, y))
    dr.text((x + 6, y + th + 2), str(i), font=f, fill=(255, 220, 80))
sheet.save(out)
print(out, sheet.size)
