// render.mjs — draw the Marker World cut at 1080x1920 and encode the mp4.
//
//   node render.mjs                 the whole 41-second cut -> test-clip.mp4
//   node render.mjs --stills        a handful of stills -> out/stills/ (look before you render)
//   node render.mjs --until 6       the first 6 seconds only (a quick check)
//   node render.mjs --out x.mp4     somewhere else
//
// The picture comes from index.html in a headless browser, the same page a person plays with; the sound
// comes from audio.mjs. Nothing is fetched from the network while rendering except the voice, which is
// cached in voice/lines after the first run.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import ffmpegStatic from 'ffmpeg-static';
import { CLIP } from './src/motion.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FF = ffmpegStatic;
const argv = process.argv.slice(2);
const opt = (n, d = null) => { const i = argv.indexOf(n); return i > 0 ? argv[i + 1] : d; };
const flag = (n) => argv.includes(n);

const W = 1080, H = 1920, FPS = 30;
const DUR = CLIP.dur;
const until = Math.min(DUR, Number(opt('--until', DUR)));
const outFile = path.resolve(HERE, opt('--out', 'test-clip.mp4'));
const OUTDIR = path.join(HERE, 'out');
fs.mkdirSync(OUTDIR, { recursive: true });

// ---------------------------------------------------------------- serve the folder
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png', '.md': 'text/markdown' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const file = path.join(HERE, decodeURIComponent(url.pathname));
  if (!file.startsWith(HERE)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(buf);
  });
});

let puppeteer;
try { puppeteer = (await import('puppeteer')).default; } catch {
  console.error('Missing packages: run npm install in showcase/3d');
  process.exit(1);
}

const browser = await puppeteer.launch({
  headless: true,
  protocolTimeout: 600000,
  timeout: 60000,
  args: [
    '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle',
    '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text',
  ],
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.error('[page]', m.text()); });
page.on('pageerror', (e) => console.error('[page]', e.message));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/index.html?render=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.READY || window.FAILED, { timeout: 120000 });
const failed = await page.evaluate(() => window.FAILED);
if (failed) { console.error(failed); await browser.close(); server.close(); process.exit(1); }

const close = async () => { try { await browser.close(); } catch {} server.close(); };
const shoot = async (t) => {
  await page.evaluate((v) => window.frame(v), t);
  // PNG, not JPEG: the studio is a flat white field and JPEG blocks show on it
  return page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } });
};

// ---------------------------------------------------------------- stills
if (flag('--stills')) {
  const dir = path.join(OUTDIR, 'stills');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const times = (opt('--times') ?? '0.4,2.5,6.0,9.5,13.0,16.5,19.2,22.6,25.2,28.0,31.0,33.2,35.0,39.6')
    .split(',').map(Number).filter((x) => Number.isFinite(x) && x < until);
  for (const t of times) {
    const buf = await shoot(t);
    const name = `t${t.toFixed(2).padStart(5, '0')}.jpg`;
    fs.writeFileSync(path.join(dir, name), buf);
    console.log(`out/stills/${name}`);
  }
  await close();
  process.exit(0);
}

// ---------------------------------------------------------------- sound
const { buildAudio } = await import('./audio.mjs');
let audio = null;
if (!flag('--silent')) {
  try { audio = (await buildAudio()).finalFile; } catch (e) { console.error('audio failed:', e.message); }
}

// ---------------------------------------------------------------- picture
const picFile = path.join(OUTDIR, 'picture.mp4');
const N = Math.round(until * FPS);
const t0 = Date.now();
const ff = spawn(FF, [
  '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-',
  '-vf', 'scale=in_range=pc:out_range=tv:flags=lanczos,format=yuv420p',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-preset', 'medium', '-tune', 'animation',
  '-profile:v', 'high', '-level', '4.2', '-g', String(FPS * 2), '-x264-params', 'aq-mode=3',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-movflags', '+faststart', picFile,
], { stdio: ['pipe', 'inherit', 'inherit'] });

for (let n = 0; n < N; n++) {
  const buf = await shoot(n / FPS);
  if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  if (n % 30 === 0) {
    const s = (Date.now() - t0) / 1000;
    process.stdout.write(`\rframe ${n}/${N}  ${s.toFixed(0)}s  ~${((s / (n + 1)) * (N - n)).toFixed(0)}s left   `);
  }
}
ff.stdin.end();
await once(ff, 'close');
process.stdout.write('\n');

// ---------------------------------------------------------------- mux
if (audio) {
  const r = spawn(FF, ['-v', 'error', '-y', '-i', picFile, '-i', audio, '-map', '0:v', '-map', '1:a',
    '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '128k', '-shortest',
    '-movflags', '+faststart', outFile], { stdio: ['ignore', 'inherit', 'inherit'] });
  await once(r, 'close');
  if (r.exitCode === 0) fs.rmSync(picFile, { force: true });
  else fs.renameSync(picFile, outFile);
} else {
  fs.renameSync(picFile, outFile);
}
const mb = (fs.statSync(outFile).size / 1e6).toFixed(1);
console.log(`${path.basename(outFile)}  ${until.toFixed(2)}s  ${W}x${H}  ${FPS} fps  ${audio ? 'AAC audio' : 'no audio'}  ${mb} MB  drawn in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
await close();
