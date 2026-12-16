// Local stills check for the chat pipeline. No renderer website is used.
// Run with LD_LIBRARY_PATH pointing at the extracted Chrome libraries.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = path.join(ROOT, 'showcase/3d');
const OUT = path.join(ROOT, 'renders/brainrot-series');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jsx': 'text/javascript' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/renderer/stills.html';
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
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb'],
});
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', (e) => console.error('[page]', e.message));
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
const dur = Number(process.argv[2] || 111);
const times = (process.argv[3] || '1.5,20,40,60,80,95,103,108').split(',').map(Number);
await page.goto(`http://127.0.0.1:${port}/renderer/stills.html?ch=bloxtales&eng=roblox-shorts&d=${dur}`, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__ready || window.__failed, { timeout: 60000 });
const failed = await page.evaluate(() => window.__failed || null);
if (failed) { console.error('FAILED', failed); await browser.close(); server.close(); process.exit(1); }
for (const t of times) {
  const ok = await page.evaluate((tt) => window.__frame(tt), t);
  if (!ok) throw new Error('frame failed at ' + t);
  const dataUrl = await page.evaluate(() => document.getElementById('out').toDataURL('image/png'));
  const file = path.join(OUT, `still-${String(t).replace('.', '_')}.png`);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log(file);
}
await browser.close();
server.close();
