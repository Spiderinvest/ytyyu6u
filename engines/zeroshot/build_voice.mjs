// build_voice.mjs — lays the spoken lines on the film's clock.
// The Edge voice is already at its slowest setting (-40%). Each line is eased a little more (ffmpeg atempo 0.80,
// pitch kept), and the gaps between lines are set by the story (pause, and a longer gap before each chapter card).
// Writes voice/voice.mp3 and voice/timing.json (start/end of every line and word) from the cached line takes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'engines/flat/package.json'));
const FF = require('ffmpeg-static');
const EP = path.join(ROOT, 'channels/zeroshot/episodes/2026-12-22-social-media-trap');
const story = JSON.parse(fs.readFileSync(path.join(EP, 'story.json'), 'utf8'));
const vdir = path.join(EP, 'voice');
const orig = JSON.parse(fs.readFileSync(path.join(vdir, 'timing.json'), 'utf8'));
const ATEMPO = Number(process.argv[2] ?? 0.80);
const PAUSE_MUL = Number(process.argv[3] ?? 1.45);
const TMP = path.join(ROOT, 'ap/zs/voice_build'); fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
const ff = (args) => { const r = spawnSync(FF, ['-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status) { console.error(r.stderr.slice(0, 400)); process.exit(1); } };
const wavDur = (f) => { const b = fs.statSync(f).size; return (b - 44) / (48000 * 2); };
const clean = (t) => t.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();

// 1. eased line wavs (48 kHz mono s16)
const lineWav = [];
story.beats.forEach((b, i) => {
  const h = crypto.createHash('sha1').update(['free', '', 'en-US-ChristopherNeural', '0.6', clean(b.line)].join('|')).digest('hex').slice(0, 16);
  const src = path.join(vdir, 'cache', h + '.wav');
  if (!fs.existsSync(src)) { console.error(`missing cached take for line ${i + 1}: ${b.line.slice(0, 50)}`); process.exit(1); }
  const dst = path.join(TMP, `line_${String(i).padStart(3, '0')}.wav`);
  ff(['-i', src, '-af', `atempo=${ATEMPO}`, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', dst]);
  lineWav.push(dst);
});
// 2. silences
const sil = (sec) => { const f = path.join(TMP, `sil_${sec.toFixed(3)}.wav`); if (!fs.existsSync(f)) ff(['-f', 'lavfi', '-t', sec.toFixed(3), '-i', 'anullsrc=r=48000:cl=mono', '-c:a', 'pcm_s16le', f]); return f; };
// 3. lay out the clock
let t = 0; const parts = [], lines = [];
story.beats.forEach((b, i) => {
  const dur = wavDur(lineWav[i]); const o = orig.lines[i];
  const oStart = o.start, oSpan = Math.max(0.01, (o.words[o.words.length - 1]?.end ?? o.end) - oStart);
  const scale = dur / Math.max(0.01, o.end - o.start);
  lines.push({ index: i, text: o.text, start: +t.toFixed(3), end: +(t + dur).toFixed(3), words: o.words.map((w) => ({ word: w.word, start: +(t + (w.start - o.start) * scale).toFixed(3), end: +(t + (w.end - o.start) * scale).toFixed(3) })) });
  parts.push(lineWav[i]); t += dur;
  if (i < story.beats.length - 1) { const pz = b.pause != null ? b.pause * PAUSE_MUL : (story.pause ?? 0.72); if (pz > 0.001) { parts.push(sil(pz)); t += pz; } }
});
parts.push(sil(0.5)); t += 0.5;
const list = path.join(TMP, 'concat.txt'); fs.writeFileSync(list, parts.map((f) => `file '${f.replace(/'/g, "'\\''")}'\n`).join(''));
ff(['-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'libmp3lame', '-q:a', '2', path.join(vdir, 'voice.mp3')]);
const timing = { provider: 'free', voice: 'en-US-ChristopherNeural', speed: 0.6, atempo: ATEMPO, duration: Math.round(t * 1000) / 1000, lines };
fs.writeFileSync(path.join(vdir, 'timing.json'), JSON.stringify(timing, null, 1));
const voiceSum = lines.reduce((a, l) => a + (l.end - l.start), 0);
const total = timing.duration + (story.tail ?? 3.6);
console.log(`voice lines ${voiceSum.toFixed(1)}s, pauses ${(t - voiceSum).toFixed(1)}s, film total ${total.toFixed(1)}s = ${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, '0')} at atempo ${ATEMPO}`);
