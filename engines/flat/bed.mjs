// bed.mjs — a quiet music bed, made in code, one per channel mood.
// Nothing is downloaded and nothing is copyrighted: a few detuned sines, a click and a hiss, low-passed.
// It sits ~14 dB under the voice; a channel can raise it with "bedLevel" in script.json.

import { spawnSync } from 'node:child_process';

const MOODS = {
  // history: a low drone, a slow pulse, tape hiss. Dread through the story, not over it.
  paper: (d) => [
    `aevalsrc='0.20*sin(2*PI*55*t)+0.12*sin(2*PI*82.4*t)+0.05*sin(2*PI*110.3*t)':s=48000:d=${d}`,
    `aevalsrc='0.10*sin(2*PI*55*t)*exp(-3*mod(t,2.4))':s=48000:d=${d}`,
    `anoisesrc=c=pink:a=0.035:d=${d}:r=48000`,
  ],
  // stick: a curious little arpeggio, one note every 250 ms, soft and clean
  stick: (d) => [
    `aevalsrc='0.16*sin(2*PI*(220*pow(2,floor(mod(t/0.25,8))*2/12))*t)*exp(-7*mod(t,0.25))':s=48000:d=${d}`,
    `aevalsrc='0.10*sin(2*PI*(110*pow(2,floor(mod(t/0.5,4))*2/12))*t)*exp(-3*mod(t,0.5))':s=48000:d=${d}`,
  ],
  // arena: a driving eighth-note bass and a hat
  arena: (d) => [
    `aevalsrc='0.22*sin(2*PI*(55*pow(2,floor(mod(t/0.1875,6))*1/12))*t)*exp(-9*mod(t,0.1875))':s=48000:d=${d}`,
    `aevalsrc='0.10*sin(2*PI*(55*pow(2,floor(mod(t/0.75,3))*3/12))*t)*exp(-2*mod(t,0.75))':s=48000:d=${d}`,
    `anoisesrc=c=white:a=0.05:d=${d}:r=48000`,
  ],
  // verdict: warm, ticking, a little tense — the sound of an argument in a kitchen
  verdict: (d) => [
    `aevalsrc='0.14*sin(2*PI*(174.6*pow(2,floor(mod(t/0.5,4))*3/12))*t)*exp(-5*mod(t,0.5))':s=48000:d=${d}`,
    `aevalsrc='0.08*sin(2*PI*87.3*t)+0.05*sin(2*PI*131*t)':s=48000:d=${d}`,
    `aevalsrc='0.05*sin(2*PI*1200*t)*exp(-70*mod(t,1))':s=48000:d=${d}`,
  ],
};

export function makeBed(file, mood, dur, ff) {
  const mk = MOODS[mood] ?? MOODS.paper;
  const inputs = mk(Math.ceil(dur));
  const args = ['-v', 'error', '-y'];
  for (const i of inputs) args.push('-f', 'lavfi', '-i', i);
  const n = inputs.length;
  const mix = `${Array.from({ length: n }, (_, k) => `[${k}:a]`).join('')}amix=inputs=${n}:normalize=0,lowpass=f=1800,highpass=f=40,volume=1.0,afade=t=in:d=0.5,afade=t=out:st=${Math.max(0, dur - 1.2)}:d=1.2[a]`;
  args.push('-filter_complex', mix, '-map', '[a]', '-t', String(dur), file);
  const r = spawnSync(ff, args, { encoding: 'utf8' });
  if (r.status) { console.error('bed failed:', (r.stderr || '').slice(0, 200)); return false; }
  return true;
}
