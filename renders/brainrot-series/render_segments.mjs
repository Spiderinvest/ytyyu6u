// Local segment renderer for the chat pipeline (no renderer website).
// Renders a frame range with the real engine + clean overlay, encodes it to MP4 with the
// repo's own WebCodecs writer, and saves the segment. Segments are joined with ffmpeg later.
// Usage: node render_segments.mjs <startFrame> <endFrame> <outName> [D]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = path.join(ROOT, 'showcase/3d');
const OUT = path.join(ROOT, 'renders/brainrot-series/segments');
fs.mkdirSync(OUT, { recursive: true });
const startFrame = Number(process.argv[2] || 0);
const endFrame = Number(process.argv[3] || 456);
const outName = process.argv[4] || `seg-${startFrame}-${endFrame}.mp4`;
const D = Number(process.argv[5] || 76);
const SEED = 12345;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.css': 'text/css', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/renderer/segment.html';
  if (rel.endsWith('/')) rel += 'index.html';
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

const profile = path.join(ROOT, `.chrome-profile-seg-${startFrame}`);
fs.rmSync(profile, { recursive: true, force: true });
const browser = await puppeteer.launch({
  headless: true,
  userDataDir: profile,
  protocolTimeout: 0,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[pageerror]', e.message));
await page.setViewport({ width: 1280, height: 1400, deviceScaleFactor: 1 });
const client = await page.createCDPSession();
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT, eventsEnabled: true });
await page.goto(`http://127.0.0.1:${port}/renderer/segment.html?ch=bloxtales&eng=roblox-shorts&d=${D}&seed=${SEED}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__ready || window.__failed, { timeout: 90000 });
const failed = await page.evaluate(() => window.__failed || null);
if (failed) throw new Error('init failed: ' + failed);

const outPath = path.join(OUT, outName);
const tmpDl = path.join(OUT, `seg-download-${startFrame}.mp4`);
fs.rmSync(tmpDl, { force: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.crdownload')) fs.rmSync(path.join(OUT, f), { force: true });

await page.evaluate((a, b) => { window.__render(a, b).catch((e) => { window.__err = String(e && e.message ? e.message : e); }); return true; }, startFrame, endFrame);
const t0 = Date.now();
let lastLogged = 0;
while (Date.now() - t0 < 2 * 60 * 60 * 1000) {
  await sleep(4000);
  const st = await page.evaluate(() => ({ p: window.__progress || 0, done: !!window.__done, err: window.__err || null }));
  if (st.err) throw new Error('render failed: ' + st.err);
  if (Date.now() - lastLogged > 20000 || st.done) {
    const el = Math.round((Date.now() - t0) / 1000);
    console.log(`[${outName}] ${st.p}/${endFrame - startFrame} frames in ${el}s${st.done ? ' DONE' : ''}`);
    lastLogged = Date.now();
  }
  if (st.done) break;
}
const size = await page.evaluate(() => window.__blob ? window.__blob.size : 0);
if (!size) throw new Error('no blob produced');
await page.evaluate((nm) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(window.__blob);
  a.download = nm;
  document.body.appendChild(a);
  a.click();
}, `seg-download-${startFrame}.mp4`);
const t1 = Date.now();
let ok = false;
while (Date.now() - t1 < 120000) {
  if (fs.existsSync(tmpDl) && fs.statSync(tmpDl).size === size) { ok = true; break; }
  await sleep(1000);
}
if (!ok) throw new Error('download incomplete: ' + (fs.existsSync(tmpDl) ? fs.statSync(tmpDl).size : 'missing') + ' vs ' + size);
fs.renameSync(tmpDl, outPath);
console.log('SAVED', outPath, fs.statSync(outPath).size);
await browser.close();
server.close();
