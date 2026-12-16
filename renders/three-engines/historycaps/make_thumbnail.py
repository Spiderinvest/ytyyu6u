from PIL import Image, ImageDraw, ImageFont
import os, sys
ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
src = Image.open(os.path.join(ROOT, 'renders/three-engines/historycaps/frames/f1.0.jpg')).convert('RGB')
W, H = 1280, 720
crop = src.crop((0, 470, 1080, 1078)).resize((W, H), Image.LANCZOS)
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for y in range(250):
    d.rectangle([0, y, W, y], fill=(6, 10, 18, int(200 * (1 - y / 250) ** 1.4)))
img = Image.alpha_composite(crop.convert('RGBA'), ov); d = ImageDraw.Draw(img)
font = ImageFont.truetype(os.path.join(ROOT, 'showcase/3d/fonts/Anton-Regular.ttf'), 104)
def title(text, y, fill):
    w = d.textlength(text, font=font); x = (W - w) / 2
    d.text((x, y), text, font=font, fill=fill, stroke_width=10, stroke_fill=(12, 14, 20))
title('THE WALLS FELL', 16, (255, 216, 61))
title('WITHOUT A RAM', 124, (255, 255, 255))
img.convert('RGB').save(os.path.join(ROOT, 'renders/three-engines/historycaps/historycaps-walls-fell-thumbnail.png'))
print('ok')
