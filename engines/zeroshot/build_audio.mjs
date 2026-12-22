// build_audio.mjs — quiet dark bed under the narration, mixed and normalised.
//   node engines/zeroshot/build_audio.mjs --channel channels/zeroshot/episodes/<ep>
// Reads voice/voice.mp3 + voice/timing.json, writes voice/bed.wav and voice/mix.m4a (AAC 48 kHz stereo 192k).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FF = require('../flat/node_modules/ffmpeg-static');
const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const CH = path.resolve(process.cwd(), opt('--channel'));
const VOICE = path.join(CH, 'voice');
const story = JSON.parse(fs.readFileSync(path.join(CH, 'story.json'), 'utf8'));
const timing = JSON.parse(fs.readFileSync(path.join(VOICE, 'timing.json'), 'utf8'));
const TOTAL = (timing.duration + (story.tail ?? 3.6));
const dur = Math.ceil(TOTAL);
const run = (args) => { const r = spawnSync(FF, ['-v', 'info', ...args], { encoding: 'utf8' }); if (r.status) { console.error('ffmpeg failed:', (r.stderr || '').slice(-400)); process.exit(1); } return r.stderr || ''; };

// 1) bed: low detuned drone, slow swell, soft sub pulse, pink hiss. All synthesised here.
const bedFile = path.join(VOICE, 'bed.wav');
const drone = `aevalsrc='0.22*sin(2*PI*55*t)+0.14*sin(2*PI*82.4*t)+0.08*sin(2*PI*110.3*t)+0.05*sin(2*PI*164.8*t)':s=48000:d=${dur}`;
const swell = `aevalsrc='0.10*sin(2*PI*55*t)*(0.6+0.4*sin(2*PI*t/23))':s=48000:d=${dur}`;
const pulse = `aevalsrc='0.09*sin(2*PI*55*t)*exp(-3.2*mod(t,2.6))':s=48000:d=${dur}`;
const hiss = `anoisesrc=c=pink:a=0.03:d=${dur}:r=48000`;
const bedMix = `[0:a][1:a][2:a][3:a]amix=inputs=4:normalize=0,lowpass=f=1400,highpass=f=35,aecho=0.7:0.6:180|340:0.22|0.14,volume=0.8,afade=t=in:d=2.2,afade=t=out:st=${(TOTAL - 3.2).toFixed(2)}:d=3.2[a]`;
run(['-y', '-f', 'lavfi', '-i', drone, '-f', 'lavfi', '-i', swell, '-f', 'lavfi', '-i', pulse, '-f', 'lavfi', '-i', hiss, '-filter_complex', bedMix, '-map', '[a]', '-t', String(TOTAL), '-ar', '48000', '-ac', '2', bedFile]);

// 2) measure both means so the bed sits bedLevel dB under the voice
const meanVol = (f) => { const s = run(['-i', f, '-af', 'volumedetect', '-f', 'null', '-']); const m = /mean_volume: ([-\d.]+) dB/.exec(s); return m ? Number(m[1]) : -30; };
const mv = meanVol(path.join(VOICE, 'voice.mp3')); const mb = meanVol(bedFile);
const under = Number(story.bedLevel ?? 0.14) * 100; // 0.14 -> 14 dB
const gainDb = Math.max(-40, Math.min(6, (mv - under) - mb));
console.log(`voice mean ${mv} dB, bed mean ${mb} dB, bed gain ${gainDb.toFixed(1)} dB (${under.toFixed(0)} dB under voice)`);

// 3) mix + loudness normalise + AAC
const mixFile = path.join(VOICE, 'mix.m4a');
const g = Math.pow(10, gainDb / 20).toFixed(4);
const mix = `[0:a]aresample=48000,volume=1.0[v];[1:a]aresample=48000,volume=${g}[b];[v][b]amix=inputs=2:normalize=0:duration=first,apad=whole_dur=${TOTAL},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,atrim=0:${TOTAL}[a]`;
run(['-y', '-i', path.join(VOICE, 'voice.mp3'), '-i', bedFile, '-filter_complex', mix, '-map', '[a]', '-t', String(TOTAL), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', mixFile]);
console.log(`mix: ${path.relative(process.cwd(), mixFile)}  ${TOTAL.toFixed(2)}s  (${(fs.statSync(mixFile).size / 1e6).toFixed(1)} MB)`);
