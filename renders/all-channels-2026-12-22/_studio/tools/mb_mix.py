import numpy as np
from pathlib import Path
from scipy.io import wavfile
from scipy import signal
OUT = Path('out/mb-ep05'); SR = 48000; DUR = 49.6
def rd(p):
    sr, x = wavfile.read(p)
    x = x.astype(np.float32)
    if x.ndim > 1: x = x.mean(axis=1)
    x = x / 32768.0
    if sr != SR: x = signal.resample_poly(x, SR, sr).astype(np.float32)
    return x
sc = rd(OUT / 'score.wav')
n = int(DUR * SR)
mix = np.zeros(n, np.float32); mix[:min(n, len(sc))] += sc[:n] * 0.62
starts = [0.15, 4.30, 8.70, 12.70, 16.70, 20.70, 24.70, 28.70, 32.70, 36.70, 40.05, 43.85, 46.30]
for i, t0 in enumerate(starts):
    y = rd(OUT / f'line_{i:02d}.wav')
    y = y / (np.abs(y).max() + 1e-6) * 0.9
    a = int(t0 * SR); b = min(n, a + len(y))
    mix[a:b] += y[:b - a] * 0.95
mix = np.tanh(mix * 1.05) * 0.93
out = np.stack([mix, mix], axis=1)
wavfile.write(OUT / 'audio.wav', SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
print('mix', len(mix) / SR, 'peak', float(np.abs(mix).max()), 'rms dB', round(float(20*np.log10(np.sqrt((mix**2).mean()))), 2))
