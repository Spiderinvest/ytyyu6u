// render.mjs — Zero Shot's 4K landscape renderer.
//   node engines/zeroshot/render.mjs check  --channel channels/zeroshot/episodes/<ep>
//   node engines/zeroshot/render.mjs stills --channel channels/zeroshot/episodes/<ep> --at 5,40,95 [--glw 960] [--ow 1920] [--sheet]
//   node engines/zeroshot/render.mjs video  --channel channels/zeroshot/episodes/<ep> --from 0 --until 300 --out part0.mp4
//        [--glw 960] [--ow 1920] [--outw 3840] [--outh 2160] [--fps 24] [--crf 20] [--preset veryfast]
// The 3D set is drawn at glw x (glw*9/16), the text overlay at ow x (ow*9/16); the composite goes to ffmpeg,
// which scales it to 3840x2160 and encodes H.264.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const require = createRequire(path.join(ROOT, 'engines/flat/package.json'));
const puppeteer = require('puppeteer');
const FF = require('ffmpeg-static');

const argv = process.argv.slice(2);
const cmd = argv[0] ?? 'help';
const opt = (name, dflt = null) => { const i = argv.indexOf(name); return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : dflt; };
const flag = (name) => argv.includes(name);
const CH = opt('--channel');
if (cmd === 'help' || !CH) { console.log('usage: node engines/zeroshot/render.mjs check|stills|video --channel channels/zeroshot/episodes/<ep> [...]'); process.exit(cmd === 'help' ? 0 : 1); }
const CHDIR = path.resolve(ROOT, CH); const STORY = opt('--story', 'story.json');
const script = JSON.parse(fs.readFileSync(path.join(CHDIR, STORY), 'utf8').replace(/^\uFEFF/, ''));
const timing = (() => { try { return JSON.parse(fs.readFileSync(path.join(CHDIR, 'voice/timing.json'), 'utf8')); } catch { return null; } })();
const FPS = Number(opt('--fps', script.fps ?? 24));

// ---------------------------------------------------------------- beat plan (same rules as player.js)
function plan() {
  const lines = timing?.lines ?? null;
  const beats = (script.beats ?? []).map((b, i) => {
    const L = lines?.[i] ?? null; const start = L?.start ?? i * 2.5, end = L?.end ?? start + 2.0;
    return { i, raw: b, line: b.line, start, end };
  });
  beats.forEach((b, i) => { b.stop = i + 1 < beats.length ? beats[i + 1].start : b.end + (script.tail ?? 2.0); });
  const dur = beats.length ? beats[beats.length - 1].stop : 4;
  return { beats, dur };
}
if (cmd === 'check') {
  const P = plan(); if (!timing) { console.log('no voice/timing.json yet'); process.exit(1); }
  let prevCh = null;
  for (const b of P.beats) {
    if (b.raw.chapter !== prevCh) { console.log(`\n== CHAPTER ${script.chapters[b.raw.chapter].n}: ${script.chapters[b.raw.chapter].title}`); prevCh = b.raw.chapter; }
    console.log(`${String(b.i + 1).padStart(3)} ${b.start.toFixed(2).padStart(7)} +${(b.end - b.start).toFixed(2).padStart(5)}  ${String(b.raw.art).padEnd(12)} ${b.raw.mode ?? b.raw.stage ?? b.raw.idx ?? ''}  ${b.line.slice(0, 52)}`);
  }
  const m = Math.floor(P.dur / 60), s = (P.dur % 60).toFixed(1);
  console.log(`\ntotal ${P.dur.toFixed(2)}s = ${m}:${String(s).padStart(4, '0')} at ${FPS} fps, ${P.beats.length} beats, ${(P.dur * FPS).toFixed(0)} frames`);
  process.exit(0);
}

// ---------------------------------------------------------------- browser + local server
const GLW = Number(opt('--glw', 960)); const GLH = Math.round(GLW * 9 / 16);
const OW = Number(opt('--ow', 1920)); const OH = Math.round(OW * 9 / 16);
const browser = await puppeteer.launch({
  headless: true, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined, protocolTimeout: 600000, timeout: 60000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--force-color-profile=srgb', '--disable-lcd-text', '--allow-file-access-from-files', '--enable-unsafe-swiftshader', '--js-flags=--max-old-space-size=2048'],
});
let onFrame = null; // async (buffer) => void
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/frame') {
    const chunks = []; req.on('data', (c) => chunks.push(c));
    req.on('end', async () => { try { const buf = Buffer.from(Buffer.concat(chunks).toString('ascii'), 'base64'); await onFrame(buf); res.writeHead(200); res.end('ok'); } catch (e) { res.writeHead(500); res.end(String(e.message)); } });
    return;
  }
  const url = new URL(req.url, 'http://x'); const file = path.join(ROOT, decodeURIComponent(url.pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.error('[page]', m.text()); });
page.on('pageerror', (e) => console.error('[page]', e.message));
await page.setViewport({ width: OW, height: OH, deviceScaleFactor: 1 });
const url = `http://127.0.0.1:${port}/engines/zeroshot/player.html?channel=${encodeURIComponent(CH)}&story=${encodeURIComponent(STORY)}&glw=${GLW}&ow=${OW}`;
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.READY || window.FAILED, { timeout: 120000 });
const failed = await page.evaluate(() => window.FAILED); if (failed) { console.error(failed); await browser.close(); server.close(); process.exit(1); }
const DUR = await page.evaluate(() => window.DUR);
const close = async () => { try { await browser.close(); } catch {} server.close(); };

if (cmd === 'stills') {
  const P = plan();
  const atArg = opt('--at'); let times;
  if (atArg) times = atArg.split(',').map(Number).filter(Number.isFinite);
  else times = P.beats.map((b) => b.start + (b.end - b.start) * 0.62);
  const dir = path.resolve(ROOT, opt('--outdir', 'ap/zs/stills')); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const made = [];
  for (const t of times) {
    const tt = Math.max(0, Math.min(DUR - 0.05, t));
    const b64 = await page.evaluate((v, bare) => (bare && window.grabBare ? window.grabBare : window.grab)(v, 0.9), tt, flag('--bare'));
    const name = `t${tt.toFixed(2).padStart(7, '0')}.jpg`; fs.writeFileSync(path.join(dir, name), Buffer.from(b64, 'base64')); made.push(name);
  }
  console.log(`still(s): ${made.length} in ${path.relative(ROOT, dir)}`);
  if (flag('--sheet')) {
    const cols = Math.min(Number(opt('--cols', 4)), made.length), rows = Math.ceil(made.length / cols);
    const r = spawnSync(FF, ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', `${dir}/t*.jpg`, '-vf', `scale=480:-1,tile=${cols}x${rows}:padding=6:color=0x111111`, '-frames:v', '1', path.join(dir, 'sheet.jpg')], { encoding: 'utf8' });
    if (r.status) console.error('sheet failed', r.stderr.slice(0, 200)); else console.log(`sheet: ${path.relative(ROOT, path.join(dir, 'sheet.jpg'))}`);
  }
  await close(); process.exit(0);
}

if (cmd !== 'video') { await close(); process.exit(0); }
const until = Math.min(DUR, Number(opt('--until', DUR))), from = Math.max(0, Number(opt('--from', 0)));
const OUTW = Number(opt('--outw', 3840)), OUTH = Number(opt('--outh', 2160));
const CRF = Number(opt('--crf', 20)), PRESET = opt('--preset', 'veryfast'), Q = Number(opt('--q', 0.88));
const outFile = path.resolve(ROOT, opt('--out', 'ap/zs/video.mp4')); fs.mkdirSync(path.dirname(outFile), { recursive: true });
const ff = spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
  '-vf', `scale=${OUTW}:${OUTH}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', PRESET, '-crf', String(CRF), '-pix_fmt', 'yuv420p',
  '-profile:v', 'high', '-level', '5.1', '-g', String(FPS * 2), '-keyint_min', String(FPS), '-sc_threshold', '40', '-x264-params', 'aq-mode=3',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
let ffErr = null; ff.on('error', (e) => { ffErr = e; }); ff.stdin.on('error', (e) => { ffErr = e; });
onFrame = async (buf) => { if (ffErr) throw ffErr; if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain'); };
const nStart = Math.round(from * FPS), nEnd = Math.round(until * FPS), N = nEnd - nStart; const t0 = Date.now();
for (let n = nStart; n < nEnd; n++) {
  await page.evaluate((t, q) => window.push(t, q), n / FPS, Q);
  if ((n - nStart) % 48 === 0) { const el = (Date.now() - t0) / 1000; process.stdout.write(`\rframe ${n - nStart}/${N} (${el.toFixed(0)}s, ${((n - nStart) / Math.max(0.1, el)).toFixed(1)} fps)   `); }
}
ff.stdin.end(); await once(ff, 'close'); process.stdout.write('\n');
if (ffErr) { console.error('ffmpeg error:', ffErr.message); process.exit(1); }
console.log(`${path.relative(ROOT, outFile)}  ${(until - from).toFixed(2)}s  ${OUTW}x${OUTH} ${FPS}fps  ${(fs.statSync(outFile).size / 1e6).toFixed(1)} MB  in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
await close(); process.exit(0);
