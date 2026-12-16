from PIL import Image, ImageDraw, ImageFont
import os
ROOT = '/workspace/chats/1ff437d6e7d95057e0dcae11'
src = Image.open(os.path.join(ROOT, 'renders/three-engines/were-they-wrong/frames/thumb_src.jpg')).convert('RGB')
W, H = 1280, 720
crop = src.crop((0, 640, 1080, 1248)).resize((W, H), Image.LANCZOS)
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for y in range(270):
    d.rectangle([0, y, W, y], fill=(6, 10, 18, int(205 * (1 - y / 270) ** 1.4)))
img = Image.alpha_composite(crop.convert('RGBA'), ov); d = ImageDraw.Draw(img)
f1 = ImageFont.truetype(os.path.join(ROOT, 'showcase/3d/fonts/Anton-Regular.ttf'), 108)
f2 = ImageFont.truetype(os.path.join(ROOT, 'showcase/3d/fonts/Anton-Regular.ttf'), 62)
def title(text, y, fill, font):
    w = d.textlength(text, font=font); x = (W - w) / 2
    d.text((x, y), text, font=font, fill=fill, stroke_width=9, stroke_fill=(12, 14, 20))
title('HE FORGAVE ME $10,000', 18, (255, 216, 61), f1)
title('THEN I GOT MY FRIEND FIRED OVER $20', 140, (255, 255, 255), f2)
img.convert('RGB').save(os.path.join(ROOT, 'renders/three-engines/were-they-wrong/were-they-wrong-forgiven-debt-thumbnail.png'))
print('ok')
