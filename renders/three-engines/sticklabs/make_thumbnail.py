from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
src = Image.open(os.path.join(ROOT, 'renders/three-engines/sticklabs/frames/f29.2.jpg')).convert('RGB')
W, H = 1280, 720
# crop 1080x608 window around the smiley faces and sun
crop = src.crop((0, 760, 1080, 1368)).resize((W, H), Image.LANCZOS)
# darken top band for title
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for y in range(230):
    d.rectangle([0, y, W, y], fill=(6, 10, 18, int(190 * (1 - y / 230) ** 1.4)))
img = Image.alpha_composite(crop.convert('RGBA'), ov)
d = ImageDraw.Draw(img)
font = ImageFont.truetype(os.path.join(ROOT, 'showcase/3d/fonts/Anton-Regular.ttf'), 118)
def title(text, y, fill, stroke):
    w = d.textlength(text, font=font)
    x = (W - w) / 2
    d.text((x, y), text, font=font, fill=fill, stroke_width=10, stroke_fill=stroke)
title('WHAT IF THE SUN', 18, (255, 216, 61), (12, 14, 20))
title('STOPPED?', 128, (255, 255, 255), (12, 14, 20))
img.convert('RGB').save(os.path.join(ROOT, 'renders/three-engines/sticklabs/sticklabs-sun-stood-still-thumbnail.png'))
print('ok')
