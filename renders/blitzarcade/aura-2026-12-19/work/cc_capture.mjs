// Real gameplay capture of CUSTOMER CHAOS (live Godot build): clock in, then play with real input
// (synthetic key events + held W/D) at a fixed 1/30 s step. Saves 1920x1080 frames + state log.
import fs from 'node:fs';
import puppeteer from '../../../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';
const OUT = process.argv[2];
const N = +(process.argv[3] || 900);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 1800000,
  args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle','--force-color-profile=srgb','--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding'] });
const page = await browser.newPage();
const events = [];
let frame = 0;
page.on('console', m => { const t = m.text(); if (/CC_EVENT/.test(t)) { try { events.push({ frame, ...JSON.parse(t.replace(/^CC_EVENT /, '')) }); } catch (e) {} console.log('EV', frame, t.slice(0, 200)); } });
page.on('pageerror', e => console.error('[pageerror]', e.message.slice(0, 200)));
await page.evaluateOnNewDocument(() => {
  window.__rafQ = [];
  window.requestAnimationFrame = (fn) => { window.__rafQ.push(fn); return window.__rafQ.length; };
  window.cancelAnimationFrame = () => {};
  const realNow = performance.now.bind(performance);
  let fake = realNow(); performance.now = () => fake;
  const realDate = Date.now; let fakeDate = realDate(); Date.now = () => fakeDate;
  window.__step = (ms) => { fake += ms; fakeDate += ms; const q = window.__rafQ; window.__rafQ = []; for (const f of q) f(fake); return q.length; };
  window.__key = (type, code, key, kc) => { for (const tgt of [window, document, document.querySelector('canvas')]) tgt.dispatchEvent(new KeyboardEvent(type, { code, key, keyCode: kc, which: kc, bubbles: true, cancelable: true })); };
});
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto('https://arcade-vault-rzi4mf.freebuff.site/games/customer-chaos/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__rafQ.length > 0, { timeout: 120000 });
await new Promise(r => setTimeout(r, 2500));
const step = async (n = 1, ms = 1000 / 30) => { for (let i = 0; i < n; i++) await page.evaluate((m) => window.__step(m), ms); };
const state = () => page.evaluate(() => window.__ccState);
await step(15);
await page.evaluate(() => window.__key('keydown', 'Enter', 'Enter', 13)); await step(3);
await page.evaluate(() => window.__key('keyup', 'Enter', 'Enter', 13));
// run until the shift starts
for (let i = 0; i < 90; i++) { await step(1); const s = await state(); if (s.state === 1) break; }
const log = [];
const keyTap = async (code, key, kc, hold = 4) => {
  await page.evaluate((c, k, n) => window.__key('keydown', c, k, n), code, key, kc);
  await step(hold);
  await page.evaluate((c, k, n) => window.__key('keyup', c, k, n), code, key, kc);
};
let wDown = false, lastE = -99, lastF = -99, lastPrompt = '', press = 0, pause = 0, grabAt = -99, dDown = false;
for (let i = 0; i < N; i++) {
  frame = i;
  const s = await state();
  const moving = (i > 34) && pause <= 0 && s.z > -12.2;
  if (moving !== wDown) { if (moving) await page.keyboard.down('KeyW'); else await page.keyboard.up('KeyW'); wDown = moving; }
  const wantD = (i <= 34);
  if (wantD !== dDown) { if (wantD) await page.keyboard.down('KeyD'); else await page.keyboard.up('KeyD'); dDown = wantD; }
  if (pause > 0) pause--;
  const p = s.prompt || '';
  let acted = '';
  if (p !== lastPrompt) { console.log('PROMPT', i, JSON.stringify(p), 'score', s.score, 'z', s.z?.toFixed?.(2), 'x', s.x?.toFixed?.(2)); lastPrompt = p; }
  if (press > 0) {
    press--;
    if (press === 0) await page.evaluate(() => window.__key('keyup', 'KeyE', 'e', 69));
    await step(1);
  } else if (s.held_cart && i - grabAt >= 7 && i - lastF > 12) {
    await page.evaluate((c, k, n) => window.__key('keydown', c, k, n), 'KeyF', 'f', 70); lastF = i; acted = 'F'; await step(2);
    await page.evaluate(() => window.__key('keyup', 'KeyF', 'f', 70));
    await step(1);
  } else if (p.startsWith('E — ') && !/Operate|Drop/.test(p) && !s.held_cart && i - lastE > 14) {
    pause = 14;
    await page.evaluate((c, k, n) => window.__key('keydown', c, k, n), 'KeyE', 'e', 69); lastE = i; press = 4; acted = 'E';
    if (/Grab/.test(p)) grabAt = i + 12;
    await step(1);
  } else {
    await step(1);
  }
  const s2 = await state();
  if (acted === 'E') console.log('ACT E', i, JSON.stringify(p), '-> score', s2.score, 'cart', s2.held_cart);
  log.push({ i, x: +s2.x?.toFixed?.(2), z: +s2.z?.toFixed?.(2), y: +s2.y?.toFixed?.(2), score: s2.score, prompt: s2.prompt, held_cart: s2.held_cart, stun: s2.stun, damage: s2.damage, health: s2.health, left: s2.left, acted });
  await page.screenshot({ type: 'jpeg', quality: 92, path: `${OUT}/f_${String(i).padStart(4, '0')}.jpg` });
  if (i % 30 === 0) console.log('cap', i, '/', N, 'score', s2.score, 'z', s2.z?.toFixed?.(2), 'prompt', JSON.stringify(s2.prompt));
}
fs.writeFileSync(`${OUT}/events.json`, JSON.stringify({ frames: N, dtMs: 1000 / 30, width: 1920, height: 1080, events, log }, null, 0));
console.log('DONE', N);
await browser.close();
