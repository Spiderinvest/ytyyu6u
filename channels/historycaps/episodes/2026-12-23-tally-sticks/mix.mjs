// mix.mjs — sound for the tally stick Short, made in code only (no samples, no downloads):
// a quiet low bed, three knife cuts into wood, one wood crack at the split, and one low note at 1826.
// Voice comes from voice/voice.mp3 (voice.mjs); times come from voice/timing.json.
//
//   cd channels/historycaps/episodes/2026-12-23-tally-sticks && node mix.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const FF = path.join(ROOT, 'engines/flat/node_modules/ffmpeg-static/ffmpeg');
const story = JSON.parse(fs.readFileSync(path.join(HERE, 'story.json'), 'utf8'));
const timing = JSON.parse(fs.readFileSync(path.join(HERE, 'voice/timing.json'), 'utf8'));
const SR = 48000;
const lines = timing.lines;
const lastEnd = lines[lines.length - 1].end;
const DUR = Math.round((lastEnd + (story.tail ?? 1.1)) * 1000) / 1000;
const wordTime = (li, w) => { const it = lines[li].words.find((x) => x.word.toLowerCase().replace(/[^a-z0-9]/g, '') === w); if (!it) throw new Error(`word not found: ${w}`); return it.start; };

// when things happen, taken from the spoken words so picture and sound stay in step
const cuts = [wordTime(2, 'cut') + 0.10, wordTime(2, 'hazel') + 0.10, wordTime(2, 'bigger') + 0.45];
const crack = wordTime(2, 'then') + 0.18;
const lowNote = wordTime(7, '1826') - 0.02;

const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

function wav(file, L, R) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round((R ? R[i] : L[i]) * 32767))), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}

const N = Math.ceil(DUR * SR);
const bedL = new Float32Array(N), bedR = new Float32Array(N), sfxL = new Float32Array(N), sfxR = new Float32Array(N);

// ---- quiet bed: low warm drone, a slow pulse, soft hiss. Fades in and out.
{
  const R = rng(77); let pink = 0, pink2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const fade = Math.min(1, t / 0.6) * Math.min(1, (DUR - t) / 1.6);
    const pulse = 0.7 + 0.3 * Math.cos(2 * Math.PI * t / 2.6);
    const drone = 0.030 * Math.sin(2 * Math.PI * 55 * t) + 0.019 * Math.sin(2 * Math.PI * 82.4 * t + 0.4) + 0.011 * Math.sin(2 * Math.PI * 110.3 * t + 1.1) * pulse;
    const w = R() * 2 - 1; pink = 0.985 * pink + 0.015 * w; pink2 = 0.97 * pink2 + 0.03 * w;
    const hiss = 0.5 * pink2;
    bedL[i] = fade * (drone + 0.028 * hiss);
    bedR[i] = fade * (0.030 * Math.sin(2 * Math.PI * 55 * t + 0.35) + 0.019 * Math.sin(2 * Math.PI * 82.4 * t + 0.9) + 0.011 * Math.sin(2 * Math.PI * 110.3 * t + 1.6) * pulse + 0.028 * pink);
  }
}

// ---- one- and two-pole filters for the wood sounds
function lowpass(x, fc) { const a = Math.exp(-2 * Math.PI * fc / SR); let y = 0; return x.map((v) => (y = (1 - a) * v + a * y)); }
function bandpass(x, f1, f2) { const lo = lowpass(x, f2); const a = Math.exp(-2 * Math.PI * f1 / SR); let y = 0; return lo.map((v) => (y = a * (y + v - (y - 0)) + 0)); } // keep simple
function addSfx(start, len, fn, pan = 0) {
  const i0 = Math.max(0, Math.round(start * SR)), n = Math.min(Math.round(len * SR), N - i0);
  if (n <= 0) return;
  const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n; i++) { const v = fn(i / SR); sfxL[i0 + i] += v * gl; sfxR[i0 + i] += v * gr; }
}

// knife cutting wood: a short scraped-noise shhh with a soft downward sweep
function knife(start, gain = 0.24, len = 0.32) {
  const R = rng(Math.round(start * 1000)); const raw = new Float32Array(Math.ceil(len * SR));
  for (let i = 0; i < raw.length; i++) raw[i] = R() * 2 - 1;
  const hp = new Float32Array(raw.length); let px = 0, py = 0; const a = Math.exp(-2 * Math.PI * 900 / SR), b = Math.exp(-2 * Math.PI * 3800 / SR);
  for (let i = 0; i < raw.length; i++) { px = a * (px + raw[i] - py); py = raw[i]; hp[i] = px; }
  let y = 0;
  addSfx(start, len, (t) => {
    const i = Math.round(t * SR); y = b * y + (1 - b) * hp[Math.min(hp.length - 1, i)];
    const env = Math.min(1, t / 0.05) * Math.exp(-Math.max(0, t - 0.07) * 13);
    const sweep = 1 - 0.35 * Math.min(1, t / len);
    return gain * env * y * 3.0 * sweep;
  }, -0.1);
}

// wood crack: a sharp snap, a low tock, a second splinter and a short rattle
function crackSound(start, gain = 0.42) {
  const R = rng(4242);
  const len = 0.55, n = Math.ceil(len * SR); const noise = new Float32Array(n);
  for (let i = 0; i < n; i++) noise[i] = R() * 2 - 1;
  const hp = new Float32Array(n); let px = 0, py = 0; const a = Math.exp(-2 * Math.PI * 700 / SR), b = Math.exp(-2 * Math.PI * 5200 / SR);
  for (let i = 0; i < n; i++) { px = a * (px + noise[i] - py); py = noise[i]; hp[i] = px; }
  let lp = 0;
  addSfx(start, len, (t) => {
    const i = Math.min(n - 1, Math.round(t * SR)); lp = b * lp + (1 - b) * hp[i];
    const snap = Math.exp(-t * 180) * (lp * 2.2 + 0.9 * (noise[i]));
    const snap2 = t > 0.045 ? Math.exp(-(t - 0.045) * 220) * (noise[i] * 0.45) : 0;
    const tock = Math.exp(-t * 26) * (0.55 * Math.sin(2 * Math.PI * 168 * t) + 0.32 * Math.sin(2 * Math.PI * 305 * t) + 0.18 * Math.sin(2 * Math.PI * 510 * t));
    const rattle = t > 0.08 ? Math.exp(-(t - 0.08) * 22) * 0.25 * Math.sin(2 * Math.PI * 26 * t) * (R() * 2 - 1) : 0;
    return gain * (snap + snap2 + tock * 0.55 + rattle);
  }, -0.05);
}

// one low note: 55 Hz with a fifth above, slow swell and a long decay
function low(start, dur = 3.8, gain = 0.135) {
  addSfx(start, dur, (t) => {
    const env = Math.min(1, t / 0.38) * Math.exp(-Math.max(0, t - 1.35) / 1.15);
    return gain * env * (Math.sin(2 * Math.PI * 55 * t) + 0.5 * Math.sin(2 * Math.PI * 82.5 * t) + 0.22 * Math.sin(2 * Math.PI * 110.2 * t) + 0.08 * Math.sin(2 * Math.PI * 164.8 * t));
  }, 0);
}

for (const t of cuts) knife(t, 0.17, 0.30);
crackSound(crack);
low(lowNote);

fs.mkdirSync(path.join(HERE, 'voice'), { recursive: true });
const bedF = path.join(HERE, 'voice/bed-tally.wav'), sfxF = path.join(HERE, 'voice/sfx-tally.wav');
wav(bedF, bedL, bedR); wav(sfxF, sfxL, sfxR);
console.log(`cuts at ${cuts.map((x) => x.toFixed(2)).join(', ')} · crack at ${crack.toFixed(2)} · low note at ${lowNote.toFixed(2)} · length ${DUR}s`);

const out = path.join(HERE, 'voice/mix.m4a');
const r = spawnSync(FF, ['-v', 'error', '-y', '-i', path.join(HERE, 'voice/voice.mp3'), '-i', bedF, '-i', sfxF,
  '-filter_complex', `[0:a]aresample=48000,apad,atrim=0:${DUR}[v];[1:a]aresample=48000[b];[2:a]aresample=48000[s];[v][b][s]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-16:TP=-2.0:LRA=11[a]`,
  '-map', '[a]', '-t', String(DUR), '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', out], { encoding: 'utf8' });
if (r.status) { console.error('mix failed:', r.stderr); process.exit(1); }
console.log(`Done: ${path.relative(ROOT, out)} (${DUR}s)`);
