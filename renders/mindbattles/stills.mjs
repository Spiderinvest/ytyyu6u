// Still frames for review. Serves renders/mindbattles/engine on 127.0.0.1 and drives render.html.
// Usage: node renders/mindbattles/stills.mjs [timesCsv]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = path.join(ROOT, 'renders/mindbattles/engine');
const OUT = path.join(ROOT, 'renders/mindbattles/stills');
fs.mkdirSync(OUT, { recursive: true });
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
  userDataDir: path.join(ROOT, '.chrome-profile-mb-stills'),
  protocolTimeout: 600000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[pageerror]', e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.error('[page]', m.text()); });
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/render.html`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.MB && (window.MB.ready || window.MB.failed), { timeout: 90000 });
const failed = await page.evaluate(() => window.MB.failed || null);
if (failed) { console.error('FAILED', failed); await browser.close(); server.close(); process.exit(1); }
const times = (process.argv[2] || '0.4,2,6,10,14,18,22,26,30,34,38,43,46.6,50,53,57.5').split(',').map(Number);
for (const t of times) {
  const t0 = Date.now();
  const dataUrl = await page.evaluate((tt) => { window.MB.renderFrame(Math.round(tt * 30)); return window.MB.frameDataURL(); }, t);
  const file = path.join(OUT, `still-${String(t).replace('.', '_')}.png`);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log(file, `${Date.now() - t0}ms`);
}
await browser.close();
server.close();
