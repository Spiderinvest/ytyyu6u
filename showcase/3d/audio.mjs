// audio.mjs — the sound of one cut: the voice, a quiet warm bed, and four hand-placed thumps.
//
// Nothing is downloaded except the voice, and that is made from the script by the same Microsoft Edge
// voice tool the rest of the repo uses. Every line is placed at its own time on the timeline, so the
// sound can never drift away from the picture.
//
//   node audio.mjs            build voice + bed into out/audio.wav and print where each line lands
//   node audio.mjs --check    only report the timing against the window each line has

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ffmpegStatic from 'ffmpeg-static';
import { CLIP } from './src/motion.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FF = ffmpegStatic;
const VOICE = { id: 'en-US-AriaNeural', rate: '+34%', pitch: '+12Hz' };   // fast, light, kid-safe, always the same
const CACHE = path.join(HERE, 'voice', 'lines');
const OUT = path.join(HERE, 'out');
const BED_LEVEL = 0.30;

const argv = process.argv.slice(2);
const checkOnly = argv.includes('--check');

const run = (args) => {
  const r = spawnSync(FF, ['-v', 'error', '-y', ...args], { encoding: 'utf8' });
  if (r.status) throw new Error('ffmpeg: ' + (r.stderr || '').slice(0, 400));
  return r;
};

async function synth(text, file) {
  const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');
  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE.id, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, { voiceLocale: 'en-US' });
  const { audioStream } = tts.toStream(text, { rate: VOICE.rate, pitch: VOICE.pitch });
  const chunks = [];
  for await (const c of audioStream) chunks.push(c);
  const buf = Buffer.concat(chunks);
  if (buf.length < 1200) throw new Error('the voice came back empty');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
}

function wavDur(file) {
  const b = fs.readFileSync(file);
  let off = 12;
  while (off + 8 <= b.length) {
    const id = b.toString('ascii', off, off + 4);
    const size = b.readUInt32LE(off + 4);
    if (id === 'data') return { sec: size / (48000 * 2), bytes: size };
    off += 8 + size + (size % 2);
  }
  return { sec: (b.length - 44) / (48000 * 2), bytes: b.length - 44 };
}

export async function buildAudio() {
  fs.mkdirSync(CACHE, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const voiceTrack = path.join(OUT, 'voice.wav');
  const parts = [];
  let report = '';

  for (const [i, line] of CLIP.lines.entries()) {
    const tag = crypto.createHash('sha1').update(`${VOICE.id}|${VOICE.rate}|${VOICE.pitch}|${line.text}`).digest('hex').slice(0, 10);
    const mp3 = path.join(CACHE, `${String(i).padStart(2, '0')}-${tag}.mp3`);
    const wav = mp3.replace(/\.mp3$/, '.wav');
    if (!fs.existsSync(wav)) {
      if (!fs.existsSync(mp3)) {
        process.stdout.write(`voice ${i + 1}/${CLIP.lines.length} ... `);
        await synth(line.text, mp3);
        process.stdout.write('ok\n');
      }
      // the voice engine leaves a breath of silence at both ends; cut it, so a line lands on its frame
      run([
        '-i', mp3, '-af',
        'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,areverse,' +
        'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse',
        '-ar', '48000', '-ac', '1', wav,
      ]);
    }
    const d = wavDur(wav).sec;
    parts.push({ wav, t: line.t, d });
    const over = d > line.win ? `  ! ${(d - line.win).toFixed(2)}s over its window` : '';
    report += `${String(i + 1).padStart(2)}  ${line.t.toFixed(2)}s  ${d.toFixed(2)}s  win ${line.win.toFixed(2)}s${over}  ${line.text}\n`;
  }
  process.stdout.write(report);
  const speechEnd = Math.max(...parts.map((p) => p.t + p.d));
  console.log(`speech ends at ${speechEnd.toFixed(2)}s of a ${CLIP.dur.toFixed(2)}s cut`);
  if (checkOnly) return { parts, voiceTrack };

  // the voice track: every line delayed to its own place on the timeline
  const a = [];
  parts.forEach((p) => a.push('-i', p.wav));
  const delays = parts.map((p, i) => `[${i}:a]adelay=${Math.round(p.t * 1000)}[v${i}]`);
  const mixIn = parts.map((_, i) => `[v${i}]`).join('');
  run([
    ...a,
    '-filter_complex', `${delays.join(';')};${mixIn}amix=inputs=${parts.length}:normalize=0,aresample=48000,volume=1.0[v]`,
    '-map', '[v]', '-t', String(CLIP.dur), '-ar', '48000', '-ac', '1', voiceTrack,
  ]);

  // the bed: a soft warm marimba-ish arpeggio, a low pad and room tone, all made in ffmpeg
  const d = CLIP.dur + 0.5;
  const bedFile = path.join(OUT, 'bed.wav');
  run([
    '-f', 'lavfi', '-i', `aevalsrc='0.11*sin(2*PI*(196*pow(2,floor(mod(t/0.5,8))*3/12))*t)*exp(-5*mod(t,0.5))':s=48000:d=${d}`,
    '-f', 'lavfi', '-i', `aevalsrc='0.07*sin(2*PI*98*t)+0.05*sin(2*PI*147*t)':s=48000:d=${d}`,
    '-f', 'lavfi', '-i', `anoisesrc=c=pink:a=0.012:d=${d}:r=48000`,
    '-filter_complex', `[0:a][1:a][2:a]amix=inputs=3:normalize=0,lowpass=f=2600,highpass=f=60,afade=t=in:d=0.4,afade=t=out:st=${(CLIP.dur - 1.4).toFixed(2)}:d=1.4[b]`,
    '-map', '[b]', '-t', String(CLIP.dur), bedFile,
  ]);

  // four thumps and one ding, on the frames where something lands. hand-placed, not on a grid.
  const hits = [
    { t: 19.42, expr: '0.5*sin(2*PI*72*t)*exp(-26*t)+0.12*sin(2*PI*210*t)*exp(-40*t)' },
    { t: 20.97, expr: '0.5*sin(2*PI*68*t)*exp(-26*t)+0.12*sin(2*PI*200*t)*exp(-40*t)' },
    { t: 22.34, expr: '0.62*sin(2*PI*52*t)*exp(-16*t)+0.16*sin(2*PI*160*t)*exp(-30*t)' },
    { t: 32.06, expr: '0.42*sin(2*PI*88*t)*exp(-22*t)' },
    { t: 33.24, expr: '0.16*sin(2*PI*1318*t)*exp(-6*t)+0.10*sin(2*PI*1976*t)*exp(-9*t)' },
  ];
  const fxFile = path.join(OUT, 'fx.wav');
  const fa = [];
  hits.forEach((h) => {
    fa.push('-f', 'lavfi', '-i', `aevalsrc='${h.expr}':s=48000:d=2`);
  });
  const fxDelays = hits.map((h, i) => `[${i}:a]adelay=${Math.round(h.t * 1000)}[f${i}]`);
  const fxMix = hits.map((_, i) => `[f${i}]`).join('');
  run([
    ...fa,
    '-filter_complex', `${fxDelays.join(';')};${fxMix}amix=inputs=${hits.length}:normalize=0[f]`,
    '-map', '[f]', '-t', String(CLIP.dur), fxFile,
  ]);

  // the mix: voice on top, bed under it, hits on top of the bed but under the voice
  const finalFile = path.join(OUT, 'audio.wav');
  run([
    '-i', voiceTrack, '-i', bedFile, '-i', fxFile,
    '-filter_complex',
    `[0:a]volume=1.0[v];[1:a]volume=${BED_LEVEL}[b];[2:a]volume=0.85[f];` +
    `[v][b][f]amix=inputs=3:normalize=0,alimiter=limit=0.94,aresample=48000[a]`,
    '-map', '[a]', '-t', String(CLIP.dur), '-ar', '48000', '-ac', '1', finalFile,
  ]);
  console.log(`audio: ${path.relative(HERE, finalFile)}  ${CLIP.dur.toFixed(1)}s`);
  return { parts, voiceTrack, finalFile };
}

if (process.argv[1] && process.argv[1].endsWith('audio.mjs')) {
  buildAudio().catch((e) => { console.error(e.message); process.exit(1); });
}
