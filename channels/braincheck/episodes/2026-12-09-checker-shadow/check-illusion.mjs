// check-illusion.mjs — checks the illusion's claim against the finished video, not against the voice.
//
//   node check-illusion.mjs [out/video.mp4]
//
// The claim is "these two squares are the same grey". This reads the two square centres out of the
// story (the same data the skin draws from), pulls frames out of the rendered video with ffmpeg,
// samples an 8x8 patch at each centre and asserts both patches are the same colour, within JPEG
// and encoder noise. A voice saying "same grey" is not evidence; this is.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = import.meta.dirname;
const story = JSON.parse(fs.readFileSync(path.join(here, 'story.json'), 'utf8'));
const shot = story.beats.flatMap((b) => b.shots ?? []).find((s) => s.art === 'illusion');
if (!shot?.squares?.length) { console.error('FAIL  no illusion shot with squares in the story'); process.exit(1); }
const want = shot.color ?? '#7d7d7d';
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const video = process.argv[2] ?? path.join(here, 'out/video.mp4');
if (!fs.existsSync(video)) { console.error(`FAIL  no video at ${video} - render it first`); process.exit(1); }

let ffmpeg;
try {
  ffmpeg = require(path.resolve(here, '../../../../engines/flat/node_modules/ffmpeg-static'));
} catch {
  console.error('FAIL  ffmpeg-static is not installed (engines/flat/node_modules)');
  process.exit(1);
}

// sample one 8x8 patch, scaled to a single pixel, at a canvas coordinate of the 1080x1920 frame
const sample = (framePath, [x, y]) => {
  const r = spawnSync(ffmpeg, ['-v', 'error', '-i', framePath, '-vf', `crop=8:8:${x - 4}:${y - 4},scale=1:1:flags=area`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 20 });
  if (r.status !== 0 || r.stdout.length < 3) { console.error(`FAIL  could not sample (${x},${y}): ${r.stderr?.toString().slice(0, 200)}`); process.exit(1); }
  return [...r.stdout.subarray(0, 3)];
};

const tmp = path.join(here, 'out', 'check-frame.png');
const frames = [1.5, 3.0, 9.0];
const rows = [];
for (const t of frames) {
  const ex = spawnSync(ffmpeg, ['-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', tmp], {});
  if (ex.status !== 0) { console.error(`FAIL  could not pull a frame at ${t}s`); process.exit(1); }
  const a = sample(tmp, shot.squares[0]);
  const b = sample(tmp, shot.squares[1]);
  rows.push({ t, a, b });
}
fs.rmSync(tmp, { force: true });

const [wr, wg, wb] = rgbOf(want);
const near = (c, v) => Math.abs(c - v) <= 10;
console.log(`painted colour: ${want} (${wr},${wg},${wb})`);
for (const { t, a, b } of rows) console.log(`${t}s  A=${a.join(',')}  B=${b.join(',')}`);
const bad = rows.filter(({ a, b }) => !(near(a[0], wr) && near(a[1], wg) && near(a[2], wb) && near(b[0], wr) && near(b[1], wg) && near(b[2], wb)));
if (bad.length) {
  console.error(`FAIL  ${bad.length} of ${rows.length} frames have a square that is not ${want}`);
  process.exit(1);
}
if (rows.some(({ a, b }) => a[1] < b[1] - 6)) {
  console.error('FAIL  the two squares are painted differently, so there is no illusion to explain');
  process.exit(1);
}
console.log('PASS  both squares sample to the same grey in every frame checked');
