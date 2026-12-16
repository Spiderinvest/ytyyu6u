// Headless segment renderer. Usage:
//   node renders/mindbattles/render_segments.mjs <startFrame> <endFrame> <out.mp4>
//   node renders/mindbattles/render_segments.mjs audio <out.wav>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const SITE = path.join(ROOT, 'renders/three-engines/mindbattles/engine');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/render.html';
  const file = path.join(SITE, rel);
  if (!file.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(buf);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await puppeteer.launch({
  headless: true,
  userDataDir: path.join(ROOT, '.chrome-profile-mb-render'),
  protocolTimeout: 1500000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[pageerror]', e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.error('[page]', m.text()); });
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/render.html`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.MB && (window.MB.ready || window.MB.failed), { timeout: 120000 });
const failed = await page.evaluate(() => window.MB.failed || null);
if (failed) { console.error('FAILED', failed); await browser.close(); server.close(); process.exit(1); }

const mode = process.argv[2];
const t0 = Date.now();
if (mode === 'audio') {
  const out = process.argv[3];
  const b64 = await page.evaluate(async () => {
    await window.MB.renderAudio();
    const buf = new Uint8Array(await window.MB.audioBlob.arrayBuffer());
    let s = '';
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return btoa(s);
  });
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('audio', out, fs.statSync(out).size, `${((Date.now() - t0) / 1000).toFixed(1)}s`);
} else {
  const start = Number(mode), end = Number(process.argv[3]), out = process.argv[4];
  const b64 = await page.evaluate(async (a, b) => {
    await window.MB.renderSegment(a, b, false);
    const buf = new Uint8Array(await window.MB.blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return btoa(s);
  }, start, end);
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('segment', start, end, out, fs.statSync(out).size, `${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
await browser.close();
server.close();
