// Smoke check for the studio UI: loads index.html, waits for the 3D stage, saves a screenshot.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = path.join(ROOT, 'renders/mindbattles/engine');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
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
  userDataDir: path.join(ROOT, '.chrome-profile-mb-ui'),
  protocolTimeout: 300000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => document.querySelector('#stageWrap canvas') && document.getElementById('status').textContent !== 'Ready' ? true : document.querySelector('#stageWrap canvas'), { timeout: 120000 });
await new Promise((r) => setTimeout(r, 2500));
const info = await page.evaluate(() => ({
  status: document.getElementById('status').textContent,
  beats: document.querySelectorAll('.beat-item').length,
  title: document.getElementById('epTitle').value,
  canvas: !!document.querySelector('#stageWrap canvas'),
  msgHidden: document.getElementById('stageMsg').classList.contains('hidden'),
}));
// click beat 12 (fire) and screenshot
await page.evaluate(() => { document.querySelectorAll('.beat-item')[11]?.click(); });
await new Promise((r) => setTimeout(r, 1200));
const out = path.join(ROOT, 'renders/mindbattles/stills/studio-ui.png');
await page.screenshot({ path: out });
console.log(JSON.stringify({ info, errors, out }, null, 2));
await browser.close();
server.close();
