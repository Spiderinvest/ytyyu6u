// Renders the full music bed for the clean short using the repo's synth, and saves a WAV.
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
const D = Number(process.argv[2] || 76);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/renderer/segment.html';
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
const profile = path.join(ROOT, '.chrome-profile-audio');
fs.rmSync(profile, { recursive: true, force: true });
const browser = await puppeteer.launch({
  headless: true, userDataDir: profile, protocolTimeout: 0,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${port}/renderer/segment.html?ch=bloxtales&eng=roblox-shorts&d=${D}&seed=12345`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__ready || window.__failed, { timeout: 90000 });
const client = await page.createCDPSession();
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT, eventsEnabled: true });
const tmp = path.join(OUT, 'audio-download.wav');
fs.rmSync(tmp, { force: true });
const size = await page.evaluate(async () => {
  const a = document.createElement('a');
  const s = await window.__makeAudio();
  a.href = URL.createObjectURL(window.__audioblob);
  a.download = 'audio-download.wav';
  document.body.appendChild(a);
  a.click();
  return s;
});
const t0 = Date.now();
let ok = false;
while (Date.now() - t0 < 60000) {
  if (fs.existsSync(tmp) && fs.statSync(tmp).size === size) { ok = true; break; }
  await sleep(500);
}
if (!ok) throw new Error('audio download incomplete size=' + (fs.existsSync(tmp) ? fs.statSync(tmp).size : 'missing') + ' expected ' + size);
const dest = path.join(OUT, 'audio.wav');
fs.renameSync(tmp, dest);
console.log('SAVED', dest, fs.statSync(dest).size);
await browser.close();
server.close();
