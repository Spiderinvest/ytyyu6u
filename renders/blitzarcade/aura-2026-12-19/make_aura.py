#!/usr/bin/env python3
"""Build / render the Blitz Arcade aura Shorts.

  python3 make_aura.py <key> stills t1 t2 ...     -> work/stills/<key>_<t>.png (1080x1920) + sheet
  python3 make_aura.py <key> audio                 -> audio/<key>/<key>-mix.wav
  python3 make_aura.py <key> render [--preview]    -> <key>-short.mp4 (+ <key>-upload.mp4, probe, sheet)
"""
import io
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import aura_lib as L
from aura_lib import Assets, compose, build_audio, encode, make_small, probe, measure_lufs, measure_peak, FPS, W, H
import videos as V
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))


def make_assets(cfg):
    A = Assets.__new__(Assets)
    A.cfg = cfg
    A.src = L.Src(cfg['src']['dir'], prefix=cfg['src'].get('prefix', 'f_'), digits=cfg['src'].get('digits', 4),
                  ext=cfg['src'].get('ext', 'jpg'), offset=cfg['src'].get('offset', 0))
    Assets.__init__(A, cfg)
    return A


def stills(key, times):
    cfg = V.VIDEOS[key]
    A = make_assets(cfg)
    d = os.path.join(HERE, 'work', 'stills')
    os.makedirs(d, exist_ok=True)
    outs = []
    for t in times:
        f = int(round(float(t) * FPS))
        t0 = time.time()
        img = compose(A, f)
        dt = time.time() - t0
        p = os.path.join(d, f'{key}_{float(t):05.2f}.png')
        img.resize((1080, 1920), Image.BILINEAR).save(p)
        print(f'{p}  ({dt:.2f}s/frame)')
        outs.append(p)
    # sheet of the stills
    if outs:
        cols = min(4, len(outs))
        rows = (len(outs) + cols - 1) // cols
        tw, th = 540, 960
        sh = Image.new('RGB', (cols * tw, rows * th), (10, 10, 10))
        for i, p in enumerate(outs):
            im = Image.open(p).resize((tw, th), Image.BILINEAR)
            sh.paste(im, ((i % cols) * tw, (i // cols) * th))
        sp = os.path.join(d, f'{key}_sheet.png')
        sh.save(sp)
        print(sp)


def render(key, crf=22, preset='veryfast', maxrate='26M', small_crf=31, small_maxrate='4.5M'):
    cfg = V.VIDEOS[key]
    A = make_assets(cfg)
    wav = build_audio(cfg, os.path.join(HERE, 'audio', key))
    print('audio', wav, 'LUFS', measure_lufs(wav), 'peak', measure_peak(wav), flush=True)
    total = cfg['total']
    n = int(round(total * FPS))
    out = os.path.join(HERE, f'{key}-short.mp4')

    def gen():
        t_start = time.time()
        for f in range(n):
            yield compose(A, f)
            if f % 60 == 0:
                el = time.time() - t_start
                print(f'  {key} frame {f}/{n}  {el:.0f}s  ({el / max(1, f):.2f}s/f)', flush=True)

    t0 = time.time()
    nf = encode(gen(), wav, out, n, crf=crf, preset=preset, maxrate=maxrate, bufsize=str(int(maxrate.rstrip("M")) * 2) + 'M')
    print('encoded', nf, 'frames in', round(time.time() - t0), 's ->', out, os.path.getsize(out), flush=True)
    small = os.path.join(HERE, f'{key}-upload.mp4')
    make_small(out, small, crf=small_crf, maxrate=small_maxrate, bufsize=str(int(float(small_maxrate.rstrip("M")) * 2)) + 'M')
    print('small', small, os.path.getsize(small), flush=True)
    info = {'key': key, 'frames': n, 'duration': total, 'lufs': measure_lufs(wav), 'peak_dbfs': measure_peak(wav),
            'main_bytes': os.path.getsize(out), 'upload_bytes': os.path.getsize(small),
            'main_probe': probe(out), 'upload_probe': probe(small)}
    json.dump(info, open(os.path.join(HERE, 'work', key + '-info.json'), 'w'), indent=1)
    print(json.dumps(info, indent=1))


def sheet_from_mp4(key, times=None):
    """Contact sheet cut from the final mp4 (verifies what actually shipped)."""
    cfg = V.VIDEOS[key]
    total = cfg['total']
    times = times or [0.1, 1.3, 3.0, 4.0, 6.2, 8.0, 10.5, 12.5, 14.9, 17.5, 19.5, cfg['end_t'] + 0.4, cfg['end_t'] + 1.3, total - 0.3]
    mp4 = os.path.join(HERE, f'{key}-short.mp4')
    d = os.path.join(HERE, 'work', 'frames')
    os.makedirs(d, exist_ok=True)
    imgs = []
    for t in times:
        p = os.path.join(d, f'{key}_{t:05.2f}.jpg')
        L.subprocess.run([L.FF, '-y', '-hide_banner', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', mp4, '-frames:v', '1', '-q:v', '2', p], check=True)
        imgs.append(p)
    cols = 5
    rows = (len(imgs) + cols - 1) // cols
    tw, th = 432, 768
    sh = Image.new('RGB', (cols * tw, rows * th), (10, 10, 10))
    for i, p in enumerate(imgs):
        sh.paste(Image.open(p).convert('RGB').resize((tw, th), Image.BILINEAR), ((i % cols) * tw, (i // cols) * th))
    out = os.path.join(HERE, 'preview', f'{key}-sheet.png')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sh.save(out)
    print(out)


if __name__ == '__main__':
    key = sys.argv[1]
    mode = sys.argv[2]
    if mode == 'stills':
        stills(key, sys.argv[3:])
    elif mode == 'audio':
        cfg = V.VIDEOS[key]
        wav = build_audio(cfg, os.path.join(HERE, 'audio', key))
        print(wav, 'LUFS', measure_lufs(wav), 'peak', measure_peak(wav))
    elif mode == 'sheet':
        sheet_from_mp4(key)
    elif mode == 'render':
        render(key)
    else:
        raise SystemExit('unknown mode')
