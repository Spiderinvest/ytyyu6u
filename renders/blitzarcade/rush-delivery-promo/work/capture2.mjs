// Capture real gameplay frames from the live LAST SECOND: RUSH DELIVERY page.
// Steps the page clock at a fixed dt (33.333 ms = 30 fps, 16.667 ms = 60 fps), skips srcStart steps, then saves count frames.
// node capture2.mjs <state> <srcStart> <count> <outdir> [width] [dtMs]
import fs from 'node:fs';
import puppeteer from '../../../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';
const st = process.argv[2];
const START = +(process.argv[3] || 0);
const COUNT = +(process.argv[4] || 120);
const OUT = process.argv[5];
const W = +(process.argv[6] || 960), H = Math.round(W * 9 / 16);
const DT = +(process.argv[7] || (1000 / 30));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://arcade-vault-rzi4mf.freebuff.site/games/last-second-rush-delivery/';
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 1800000,
  args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle','--force-color-profile=srgb','--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding'] });
const page = await browser.newPage();
page.on('pageerror', e => console.error('[pageerror]', st, e.message));
await page.evaluateOnNewDocument(() => {
  window.__rafQ = [];
  window.requestAnimationFrame = (fn) => { window.__rafQ.push(fn); return window.__rafQ.length; };
  window.cancelAnimationFrame = () => {};
  const realNow = performance.now.bind(performance);
  let fake = realNow(); performance.now = () => fake;
  const realDate = Date.now; let fakeDate = realDate(); Date.now = () => fakeDate;
  window.__step = (ms) => { fake += ms; fakeDate += ms; const q = window.__rafQ; window.__rafQ = []; for (const f of q) f(fake); return q.length; };
});
const SKIPW = +(process.env.SKIPW || W), SKIPH = Math.round(SKIPW * 9 / 16);
await page.setViewport({ width: SKIPW, height: SKIPH, deviceScaleFactor: 1 });
await page.goto(BASE + '?demo=' + st, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__rafQ.length > 0 && document.getElementById('canvas'), { timeout: 120000 });
await new Promise(r => setTimeout(r, 2500));
const t0 = Date.now();
for (let i = 0; i < START; i++) {
  await page.evaluate((dt) => window.__step(dt), DT);
  if (i % 100 === 0) console.log(st, 'skip', i, '/', START, ((Date.now()-t0)/1000).toFixed(1)+'s');
}
if (SKIPW !== W) { await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 }); await new Promise(r => setTimeout(r, 600)); }
for (let i = 0; i < COUNT; i++) {
  await page.evaluate((dt) => window.__step(dt), DT);
  await page.screenshot({ type: 'jpeg', quality: 94, path: `${OUT}/f_${String(i).padStart(4,'0')}.jpg` });
  if (i % 30 === 0) console.log(st, 'cap', i, '/', COUNT, ((Date.now()-t0)/1000).toFixed(1)+'s');
}
fs.writeFileSync(`${OUT}/manifest.json`, JSON.stringify({
  state: st, srcStart: START, frames: COUNT, dtMs: DT, width: W, height: H,
  url: BASE + '?demo=' + st, live: true, captured: new Date().toISOString(),
}, null, 1));
console.log(st, 'DONE', COUNT, 'frames from', START, 'in', ((Date.now()-t0)/1000).toFixed(1), 's');
await browser.close();
