"""Preview stills + contact sheet for a finished Short web copy.
Usage: python previews.py --video W.mp4 --outdir DIR --slug SLUG --times "0.5,3,7,12,18,24,29" [--cols 4]
"""
import argparse, subprocess, sys, os, glob
sys.path.insert(0, '/workspace/chats/1ff437d6e7d95057e0dcae11/.pydeps')
from PIL import Image
FF = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg'
ap = argparse.ArgumentParser()
ap.add_argument('--video', required=True); ap.add_argument('--outdir', required=True); ap.add_argument('--slug', required=True)
ap.add_argument('--times', required=True); ap.add_argument('--cols', type=int, default=4)
a = ap.parse_args()
pv = os.path.join(a.outdir, 'preview'); os.makedirs(pv, exist_ok=True)
for f in glob.glob(pv + '/*'): os.remove(f)
times = [float(x) for x in a.times.split(',')]
files = []
for t in times:
    fn = os.path.join(pv, 'preview-%s.jpg' % str(t))
    subprocess.run([FF, '-y', '-hide_banner', '-loglevel', 'error', '-ss', str(t), '-i', a.video, '-frames:v', '1', '-vf', 'scale=360:640', '-q:v', '3', fn], check=True)
    files.append(fn)
W, H = 270, 480
cols = a.cols; rows = (len(files) + cols - 1) // cols
sh = Image.new('RGB', (cols * W, rows * H), (0, 0, 0))
for i, fn in enumerate(files):
    sh.paste(Image.open(fn).convert('RGB').resize((W, H)), ((i % cols) * W, (i // cols) * H))
sh.save(os.path.join(pv, 'sheet.jpg'), quality=90)
print('previews', len(files), 'sheet', sh.size)
