// Local clean-short renderer for the chat pipeline (no renderer website).
// Serves showcase/3d on 127.0.0.1, drives the local renderer page with headless Chrome,
// waits for the clean 1080x1920 short, and saves it from IndexedDB.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = path.join(ROOT, 'showcase/3d');
const OUT = path.join(ROOT, 'renders/brainrot-series');
const OUT_NAME = process.argv[2] || 'bloxtales-brainrot-episode-1-short.mp4';
const DURATION = Number(process.argv[3] || 76);
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.css': 'text/css', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/renderer/';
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

const browser = await puppeteer.launch({
  headless: true,
  userDataDir: path.join(ROOT, '.chrome-profile-brainrot'),
  protocolTimeout: 1800000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.error('[page]', m.text()); });
page.on('pageerror', (e) => console.error('[pageerror]', e.message));
await page.setViewport({ width: 1280, height: 1400, deviceScaleFactor: 1 });
const client = await page.createCDPSession();
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT, eventsEnabled: true });

await page.goto(`http://127.0.0.1:${port}/renderer/?shortonly=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('#story', { timeout: 60000 });
await page.waitForFunction(() => document.querySelectorAll('button.channel').length > 0, { timeout: 30000 });
const script = await page.evaluate(async () => (await import('./channel-kit.js')).CHANNEL_KIT.bloxtales.script);
console.log('story chars', script.length);
await page.evaluate((s, dur) => {
  document.querySelector('button.channel[data-id="bloxtales"]').click();
  const el = document.getElementById('story');
  el.value = s;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('button.lenmode[data-mode="manual"]').click();
  const len = document.getElementById('longLength');
  len.value = String(dur);
  len.dispatchEvent(new Event('input', { bubbles: true }));
  len.dispatchEvent(new Event('change', { bubbles: true }));
}, script, DURATION);
await sleep(2500);
const pre = await page.evaluate(() => ({
  ch: document.querySelector('button.channel.on')?.getAttribute('data-id'),
  eng: document.querySelector('button.engine.on')?.getAttribute('data-id'),
  hint: document.getElementById('lenHint')?.textContent,
}));
console.log('draft', JSON.stringify(pre));
await page.evaluate(() => document.getElementById('addJobBtn').click());
await sleep(2000);
const queued = await page.evaluate(() => ({ queue: document.getElementById('queueList')?.innerText.slice(0, 200), startDisabled: document.getElementById('startBtn')?.disabled }));
console.log('queued', JSON.stringify(queued));
if (queued.startDisabled) throw new Error('Start button is disabled after adding the job');
const jobLen = await page.evaluate(() => document.getElementById('queueList')?.innerText || document.body.innerText.match(/\d+ min[^\n]*/)?.[0] || '');
console.log('jobLen', jobLen);

await page.locator('#startBtn').click({ timeout: 15000 }).catch(async () => { await page.evaluate(() => document.getElementById('startBtn').click()); });
const t0 = Date.now();
let last = '';
let finished = false;
while (Date.now() - t0 < 180 * 60 * 1000) {
  await sleep(8000);
  const st = await page.evaluate(() => ({
    status: document.getElementById('statusText')?.textContent || '',
    pct: document.getElementById('pct')?.textContent || '',
    frame: document.getElementById('frameCount')?.textContent || '',
    note: document.getElementById('addNote')?.textContent || '',
    badge: document.getElementById('stageBadge')?.textContent || '',
  }));
  const line = `${Math.round((Date.now() - t0) / 1000)}s ${st.badge} ${st.pct} ${st.frame} ${st.status.slice(0, 60)} | ${st.note.slice(0, 80)}`;
  console.log(line);
  last = line;
  if (/Batch finished/i.test(st.note)) { finished = true; break; }
  if (/failed/i.test(st.note) && !/0 jobs failed/.test(st.note)) { console.log('NOTE', st.note); }
}
if (!finished) { console.log('TIMEOUT or no finish note; checking IndexedDB anyway'); }

const rec = await page.evaluate(async () => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open('renderer-studio-db', 2); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const all = await new Promise((res) => { const tx = db.transaction('renders', 'readonly'); const r = tx.objectStore('renders').getAll(); r.onsuccess = () => res(r.result || []); });
  const list = all.map((x) => ({ id: x.id, ch: x.channelId, dur: x.duration, frames: x.frames, shortSize: x.shortSize, shortOnly: x.shortOnly, created: x.createdAt }));
  return { list, id: all.length ? all[all.length - 1].id : null };
});
console.log('records', JSON.stringify(rec));
const target = rec.id;
const meta = await page.evaluate(async (id) => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open('renderer-studio-db', 2); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const all = await new Promise((res) => { const tx = db.transaction('renders', 'readonly'); const r = tx.objectStore('renders').getAll(); r.onsuccess = () => res(r.result || []); });
  const x = all.find((r) => r.id === id);
  window.__shortBlob = x.shortBlob;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(x.shortBlob);
  a.download = 'download.mp4';
  document.body.appendChild(a);
  a.click();
  return { id: x.id, duration: x.duration, frames: x.frames, shortSize: x.shortSize, createdAt: x.createdAt };
}, target);
console.log('meta', JSON.stringify(meta));
fs.writeFileSync(path.join(OUT, 'render-meta.json'), JSON.stringify(meta, null, 2));

const dl = path.join(OUT, 'download.mp4');
const t1 = Date.now();
let ok = false;
while (Date.now() - t1 < 120000) {
  if (fs.existsSync(dl) && fs.statSync(dl).size === meta.shortSize) { ok = true; break; }
  await sleep(1000);
}
if (!ok) throw new Error('Download did not complete: ' + (fs.existsSync(dl) ? fs.statSync(dl).size : 'missing') + ' vs ' + meta.shortSize);
const finalPath = path.join(OUT, OUT_NAME);
fs.renameSync(dl, finalPath);
console.log('SAVED', finalPath, fs.statSync(finalPath).size);
await browser.close();
server.close();
