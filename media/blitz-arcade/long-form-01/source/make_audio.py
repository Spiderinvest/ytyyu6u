#!/usr/bin/env python3
"""make_audio.py — the whole soundtrack, made in code: chapter voices placed at their exact start times,
a quiet winter arcade bed (warm pad + soft plucks + air), and a few hand-made accents.
No samples, no downloads. Output: voice/mix_master.wav (48 kHz stereo) and voice/mix_master.m4a (AAC 192k).

  python3 make_audio.py decode   mp3 -> 48k mono wav for every chapter
  python3 make_audio.py build
"""
import array, json, math, os, random, subprocess, sys, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
FF = os.path.join(ROOT, 'engines/flat/node_modules/ffmpeg-static/ffmpeg')
SR = 48000
script = json.load(open(os.path.join(HERE, 'script.json')))
TIM = {ch['n']: json.load(open(os.path.join(HERE, 'chapters', ch['slug'], 'voice', 'timing.json'))) for ch in script['chapters']}
STARTS = {ch['n']: ch['start'] for ch in script['chapters']}
END = 566.0
N = int(round(END * SR))
def norm(w): return ''.join(c for c in w.lower() if c.isalnum())
def wt(n, i, tok, nth=1):
    k = 0
    for w in TIM[n]['lines'][i]['words']:
        if norm(w['word']) == tok:
            k += 1
            if k == nth: return STARTS[n] + w['start']
    raise KeyError((n, i, tok, nth))

def decode():
    for ch in script['chapters']:
        d = os.path.join(HERE, 'chapters', ch['slug'], 'voice')
        subprocess.run([FF, '-v', 'error', '-y', '-i', os.path.join(d, 'voice.mp3'), '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le', os.path.join(d, 'voice48.wav')], check=True)
    print('decoded', len(script['chapters']), 'chapter voices')

def build():
    rng = random.Random(20261224)
    padL = array.array('f', bytes(4 * N)); padR = array.array('f', bytes(4 * N))
    # ---------------- pad: D(add9) -> Bm7 -> Gmaj7, 16 s each, 2.5 s crossfades, quiet
    CHORDS = [
        [73.42, 110.00, 146.83, 164.81, 185.00, 220.00],   # D add9
        [61.74, 92.50, 123.47, 146.83, 185.00, 220.00],    # Bm7
        [49.00, 73.42, 98.00, 123.47, 146.83, 185.00],     # Gmaj7
    ]
    AMP = [0.036, 0.030, 0.024, 0.018, 0.014, 0.010]
    SEG = 16.0; XF = 2.5; TWO_PI = 2 * math.pi
    # precompute per-chord partial sine tables? Reduced cost: iterate sample, two chords at most
    sin = math.sin
    for i in range(N):
        t = i / SR
        k = int(t // SEG); loc = t - k * SEG
        cw = [0.0, 0.0]  # (chord index, weight)
        cur = k % 3; prev = (k - 1) % 3
        if loc < XF and k > 0:
            a = loc / XF; a = 0.5 - 0.5 * math.cos(math.pi * a)
            wcur, wprev = a, 1 - a
        else:
            wcur, wprev = 1.0, 0.0
        l = r = 0.0
        trem = 0.86 + 0.14 * sin(TWO_PI * 0.125 * t)
        for ci, wc in ((cur, wcur), (prev, wprev)):
            if wc <= 0: continue
            fr = CHORDS[ci]
            for j, f in enumerate(fr):
                ph = TWO_PI * f * t
                l += wc * AMP[j] * sin(ph + j * 0.7 + 0.15 * sin(TWO_PI * (0.11 + 0.02 * j) * t))
                r += wc * AMP[j] * sin(ph + j * 0.9 + 0.35 + 0.15 * sin(TWO_PI * (0.13 + 0.02 * j) * t))
        fade = min(1.0, t / 2.0) * min(1.0, (END - t) / 3.0) * trem
        padL[i] += l * fade; padR[i] += r * fade
    print('pad done', flush=True)

    # ---------------- soft air (low-passed noise is slow; use a 12-sample moving average on white noise)
    airL = array.array('f', bytes(4 * N)); airR = array.array('f', bytes(4 * N))
    bL = bR = 0.0
    for i in range(N):
        t = i / SR
        wl = rng.random() * 2 - 1; wr = rng.random() * 2 - 1
        bL = 0.90 * bL + 0.10 * wl; bR = 0.90 * bR + 0.10 * wr
        sw = 0.5 + 0.5 * sin(TWO_PI * 0.07 * t + 1.3)
        fade = min(1.0, t / 2.5) * min(1.0, (END - t) / 3.0)
        airL[i] = bL * 0.020 * (0.6 + 0.4 * sw) * fade
        airR[i] = bR * 0.020 * (0.6 + 0.4 * sw) * fade
    print('air done', flush=True)

    # ---------------- event buffer (plucks, bells, thuds, ticks, voice)
    evL = array.array('f', bytes(4 * N)); evR = array.array('f', bytes(4 * N))
    def put(t0, samples, gain=1.0, pan=0.0):
        i0 = int(round(t0 * SR))
        gl = math.sqrt(0.5 * (1 - pan)); gr = math.sqrt(0.5 * (1 + pan))
        for k, v in enumerate(samples):
            i = i0 + k
            if 0 <= i < N:
                evL[i] += v * gain * gl * 1.4142; evR[i] += v * gain * gr * 1.4142
    def bell(f, dur, decay=5.0, harm=(1.0, 2.76, 5.4), hgain=(1.0, 0.35, 0.18)):
        n = int(dur * SR); out = array.array('f', bytes(4 * n))
        for k in range(n):
            t = k / SR
            env = min(1.0, t / 0.004) * math.exp(-t * decay)
            v = 0.0
            for h, g in zip(harm, hgain): v += g * math.sin(TWO_PI * f * h * t)
            out[k] = v * env
        return out
    def thud(f0, f1, dur, decay=6.0):
        n = int(dur * SR); out = array.array('f', bytes(4 * n)); ph = 0.0
        for k in range(n):
            t = k / SR
            f = f0 + (f1 - f0) * min(1.0, t / dur)
            ph += TWO_PI * f / SR
            out[k] = math.sin(ph) * min(1.0, t / 0.006) * math.exp(-t * decay)
        return out
    def blip(f0, f1, dur, decay=10.0, square=0.5):
        n = int(dur * SR); out = array.array('f', bytes(4 * n)); ph = 0.0
        for k in range(n):
            t = k / SR
            f = f0 + (f1 - f0) * min(1.0, t / dur)
            ph += TWO_PI * f / SR
            v = math.sin(ph) + square * (1 if math.sin(ph) >= 0 else -1)
            out[k] = v * min(1.0, t / 0.004) * math.exp(-t * decay)
        return out
    def tick(g=1.0):
        n = int(0.06 * SR); out = array.array('f', bytes(4 * n))
        for k in range(n):
            t = k / SR
            out[k] = (math.sin(TWO_PI * 1400 * t) * 0.6 + (rng.random() * 2 - 1) * 0.4) * math.exp(-t * 95)
        return out
    def whoosh(dur=0.6):
        n = int(dur * SR); out = array.array('f', bytes(4 * n)); b = 0.0
        for k in range(n):
            t = k / SR
            u = t / dur
            a = 0.02 + 0.25 * (u ** 2)
            b = (1 - a) * b + a * (rng.random() * 2 - 1)
            out[k] = b * math.sin(math.pi * u) ** 1.5
        return out

    # soft plucked melody: one note each second, chord tones an octave up, very quiet
    MOTIF = [0, 2, 4, 3, 1, 2, 5, 4]
    for sec in range(int(END) + 1):
        t = float(sec)
        k = int(t // SEG) % 3
        deg = MOTIF[sec % len(MOTIF)]
        f = CHORDS[k][deg] * 2
        if sec % 2 == 0 or sec % 4 == 2:
            put(t + 0.02, bell(f, 1.0, decay=4.5, harm=(1.0, 2.0), hgain=(1.0, 0.25)), gain=0.030, pan=-0.25 if sec % 2 else 0.25)
    # gentle pulse every 2 s (feels like a level timer, never loud)
    for sec in range(0, int(END), 2):
        put(sec + 0.05, thud(62, 48, 0.28, 11.0), gain=0.085, pan=0.0)
    print('plucks + pulse done', flush=True)

    # ---------------- accents tied to the words
    for chn in (2, 3, 4, 5, 6, 7, 8):
        t = STARTS[chn]
        put(t, bell(659.25, 1.6, 4.0, (1.0, 2.0, 3.0), (1.0, 0.3, 0.15)), gain=0.085, pan=-0.2)
        put(t + 0.09, bell(987.77, 1.6, 4.2, (1.0, 2.0), (1.0, 0.25)), gain=0.065, pan=0.2)
        put(t, thud(70, 46, 0.5, 7.5), gain=0.16)
    # coins + upgrades (CH2)
    for tok, nth, gain in (('coins', 1, 0.11), ('upgrades', 1, 0.10)):
        t = wt(2, 3, 'coins') if tok == 'coins' else wt(2, 4, 'upgrades')
        put(t, bell(1318.5, 0.5, 9.0, (1.0, 2.0), (1.0, 0.3)), gain=gain, pan=0.15)
        put(t + 0.07, bell(1760.0, 0.45, 10.0, (1.0, 2.0), (1.0, 0.3)), gain=gain * 0.8, pan=0.2)
    # the three bugs: low buzz
    for beat in (8, 9, 10):
        put(wt(3, beat, 'another') if beat < 10 else wt(3, 10, 'real'), blip(150, 92, 0.30, 7.0, 0.6), gain=0.075, pan=0.0)
    # fixes: two rising notes
    for t in (wt(3, 10, 'each'), wt(3, 10, 'each', 2)):
        put(t, bell(783.99, 0.5, 7.0, (1.0, 2.0), (1.0, 0.25)), gain=0.07, pan=-0.15)
        put(t + 0.09, bell(1046.5, 0.6, 6.0, (1.0, 2.0), (1.0, 0.25)), gain=0.07, pan=0.15)
    # v3 -> v23 jump
    put(wt(3, 5, 'more'), whoosh(0.55), gain=0.10, pan=0.0)
    # ad numbers
    for t in (wt(5, 11, 'one'), wt(5, 11, 'seventeen'), wt(5, 11, 'five')):
        put(t, tick(), gain=0.16, pan=0.0)
    put(wt(5, 14, 'and'), thud(120, 58, 0.7, 5.0), gain=0.16)
    put(wt(5, 14, 'and'), blip(300, 140, 0.25, 9.0, 0.3), gain=0.05)
    # $0.00 low note
    put(wt(7, 1, 'today'), bell(55.0, 4.0, 1.3, (1.0, 1.5, 2.0), (1.0, 0.5, 0.22)), gain=0.13, pan=0.0)
    # verdict swell and end chord
    put(wt(8, 12, 'so'), bell(220.0, 5.0, 1.1, (1.0, 1.5, 2.0, 3.0), (1.0, 0.5, 0.3, 0.15)), gain=0.07, pan=0.0)
    for f, g, p in ((146.83, 0.09, -0.3), (220.0, 0.075, 0.3), (293.66, 0.06, -0.15), (369.99, 0.05, 0.15), (440.0, 0.045, 0.0)):
        put(at_end := wt(8, 15, 'play'), bell(f, 7.5, 0.55, (1.0, 2.0), (1.0, 0.2)), gain=g, pan=p)
    print('accents done', flush=True)

    # ---------------- voices placed at the chapter starts
    voc = array.array('f', bytes(4 * N))
    for ch in script['chapters']:
        w = wave.open(os.path.join(HERE, 'chapters', ch['slug'], 'voice', 'voice48.wav'), 'rb')
        assert w.getframerate() == SR and w.getnchannels() == 1
        a = array.array('h'); a.frombytes(w.readframes(w.getnframes()))
        i0 = int(round(ch['start'] * SR))
        for k, v in enumerate(a):
            i = i0 + k
            if i < N: voc[i] += v / 32768.0
        print(f"voice ch{ch['n']} at {ch['start']}s ({len(a) / SR:.2f}s)", flush=True)

    # ---------------- mix
    out = array.array('f', bytes(8 * N))
    for i in range(N):
        out[2 * i] = padL[i] + airL[i] + evL[i] + voc[i]
        out[2 * i + 1] = padR[i] + airR[i] + evR[i] + voc[i]
    vdir = os.path.join(HERE, 'voice'); os.makedirs(vdir, exist_ok=True)
    raw = os.path.join(vdir, 'mix_pre.wav')
    w = wave.open(raw, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    # clip-safe write
    chunk = 1 << 20
    for s in range(0, N, chunk):
        seg = out[2 * s:2 * min(N, s + chunk)]
        b = array.array('h', (int(max(-1.0, min(1.0, x)) * 32000) for x in seg))
        w.writeframes(b.tobytes())
    w.close()
    # loudness: -16 LUFS, true peak -2 dBTP, then AAC 192k
    master = os.path.join(vdir, 'mix_master.wav')
    subprocess.run([FF, '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-16:TP=-2.0:LRA=11', '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s16le', master], check=True)
    subprocess.run([FF, '-v', 'error', '-y', '-i', master, '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), '-ac', '2', os.path.join(vdir, 'mix_master.m4a')], check=True)
    print('Done: voice/mix_master.wav + voice/mix_master.m4a', round(END, 2), 's')

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
    if cmd == 'decode': decode()
    else: build()
