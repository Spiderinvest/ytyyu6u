// Capture a real full winning night of THE VACANCY from the live Arcade Vault game.
// Usage:
//   node renders/blitzarcade/capture/vacancy_capture.mjs dry      (fast bot check, no frames)
//   node renders/blitzarcade/capture/vacancy_capture.mjs capture  (real run + 1920x1080 JPEG frames)
// The game is driven through its own buttons with a fixed step clock.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'capture-vacancy');
const FRAMES = path.join(OUT, 'frames');
const MODE = process.argv[2] || 'dry';
const URL = 'https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/';
const DT_MS = 2000 / 30; // 2x game speed when played back at 30 fps
const W = 1280, H = 720;
const GHOSTS = new Set(['JUNE TALBOT', 'IDA MERRIN', 'THEO BRANT', 'NORA WICK', 'ESAU PRICE', 'HARLOW VANCE']);

if (MODE === 'capture') {
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
}
const log = [];
const events = [];
let frame = 0;
let gameTime = 0;

const browser = await puppeteer.launch({
  headless: true,
  protocolTimeout: 1200000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb', '--font-render-hinting=none',
    '--disable-lcd-text', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[pageerror]', e.message));
await page.evaluateOnNewDocument(() => {
  let cb = null;
  let fake = performance.now();
  window.requestAnimationFrame = (fn) => { cb = fn; return 1; };
  window.cancelAnimationFrame = () => {};
  window.__step = (ms) => { fake += ms; const f = cb; cb = null; if (f) f(fake); return fake; };
});
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => document.getElementById('title') && document.fonts.status === 'loaded', { timeout: 60000 });
await new Promise((r) => setTimeout(r, 800));

async function shot(name) {
  if (MODE !== 'capture') return;
  await page.screenshot({ type: 'jpeg', quality: 88, path: name });
}
async function step() {
  await page.evaluate((ms) => window.__step(ms), DT_MS);
  gameTime += DT_MS / 1000;
}
async function snap() {
  await shot(path.join(FRAMES, `f_${String(frame).padStart(5, '0')}.jpg`));
}
async function state() {
  return page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    return {
      title: !q('#title').hidden,
      end: !q('#end').hidden,
      registry: !q('#registry').hidden,
      guest: !q('[data-guest]').hidden,
      name: (q('[data-guest-name]')?.textContent || '').trim(),
      ask: (q('[data-guest-ask]')?.textContent || '').trim(),
      room: (q('[data-guest-right]')?.textContent || '').trim(),
      clock: (q('[data-clock]')?.textContent || '').trim(),
      rooms: (q('[data-rooms]')?.textContent || '').trim(),
      till: (q('[data-till]')?.textContent || '').trim(),
      right: (q('[data-right]')?.textContent || '').trim(),
      score: (q('[data-score]')?.textContent || '').trim(),
      streak: (q('[data-streak]')?.textContent || '').trim(),
      hint: (q('[data-hint]')?.textContent || '').trim(),
      endTitle: (q('[data-end-title]')?.textContent || '').trim(),
      endBody: (q('[data-end-body]')?.textContent || '').trim(),
      endKicker: (q('[data-end-kicker]')?.textContent || '').trim(),
      endRank: (q('[data-end-rank]')?.textContent || '').trim(),
      endRight: (q('[data-end-right]')?.textContent || '').trim(),
    };
  });
}
function ev(what, extra = {}) {
  const e = { frame, t: +gameTime.toFixed(2), what, ...extra };
  events.push(e);
  console.log(`[${String(frame).padStart(5)} ${gameTime.toFixed(2)}s] ${what}`, JSON.stringify(extra));
}
async function click(sel) { await page.evaluate((q) => { const el = document.querySelector(q); if (el) el.click(); }, sel); }
async function frameStep() {
  const s = await page.evaluate((ms) => {
    window.__step(ms);
    const q = (sel) => document.querySelector(sel);
    return {
      title: !q('#title').hidden,
      end: !q('#end').hidden,
      registry: !q('#registry').hidden,
      guest: !q('[data-guest]').hidden,
      name: (q('[data-guest-name]')?.textContent || '').trim(),
      ask: (q('[data-guest-ask]')?.textContent || '').trim(),
      room: (q('[data-guest-right]')?.textContent || '').trim(),
      clock: (q('[data-clock]')?.textContent || '').trim(),
      rooms: (q('[data-rooms]')?.textContent || '').trim(),
      till: (q('[data-till]')?.textContent || '').trim(),
      right: (q('[data-right]')?.textContent || '').trim(),
      score: (q('[data-score]')?.textContent || '').trim(),
      streak: (q('[data-streak]')?.textContent || '').trim(),
      hint: (q('[data-hint]')?.textContent || '').trim(),
      endTitle: (q('[data-end-title]')?.textContent || '').trim(),
      endBody: (q('[data-end-body]')?.textContent || '').trim(),
      endKicker: (q('[data-end-kicker]')?.textContent || '').trim(),
      endRank: (q('[data-end-rank]')?.textContent || '').trim(),
      endRight: (q('[data-end-right]')?.textContent || '').trim(),
    };
  }, DT_MS);
  gameTime += DT_MS / 1000;
  log.push({ f: frame, t: +(frame * DT_MS / 1000).toFixed(2), ...s });
  await snap();
  frame++;
  return s;
}

// ---------- title, then the live register showcase
await frameStep();
await frameStep();
await click('[data-start]');
ev('play');
await step(); await snap(); frame++;
await click('[data-register]');
ev('register-open', { why: 'intro' });
for (let i = 0; i < 44; i++) { await step(); await snap(); frame++; }
await click('[data-close]');
ev('register-close');

// ---------- bot
let guard = 0;
let guestToken = '';
let readFrames = 0;
let didJuneCheck = false;
let regHold = 0;
let regWhy = '';
let decisionFor = '';
let endFrames = 0;
let decisions = 0;
while (frame < 5000) {
  const s = await frameStep();
  if (s.end) {
    endFrames++;
    ev('end', { title: s.endTitle, kicker: s.endKicker, rank: s.endRank, right: s.endRight, score: s.score });
    if (endFrames >= 16) break;
    continue;
  }
  if (regHold > 0) {
    regHold--;
    if (regHold === 0) {
      await click('[data-close]');
      ev('register-close', { why: regWhy });
      if (regWhy === 'june') didJuneCheck = true;
      readFrames = 0;
      guestToken = '';
    }
    continue;
  }
  if (s.registry) continue;
  if (!s.guest || !s.name) { guestToken = ''; readFrames = 0; continue; }
  const token = s.name + '|' + s.right + '|' + s.clock + '|' + s.score;
  if (token !== guestToken) {
    guestToken = token;
    readFrames = 0;
    decisionFor = '';
    ev('guest', { name: s.name, ask: s.ask, room: s.room, clock: s.clock, right: s.right });
  }
  readFrames++;
  // June Talbot is the second guest: check the book on her before deciding
  if (!didJuneCheck && s.name === 'JUNE TALBOT' && readFrames === 5 && decisionFor !== 'checking') {
    decisionFor = 'checking';
    await click('[data-register]');
    regWhy = 'june';
    regHold = 22;
    ev('register-open', { why: 'june' });
    continue;
  }
  if (decisionFor === 'checking') continue;
  if (decisionFor) continue; // wait for the walk-away / vanish to finish
  if (readFrames >= 8) {
    const ghost = GHOSTS.has(s.name);
    const sel = ghost ? '[data-send]' : '[data-stay]';
    await click(sel);
    decisionFor = ghost ? 'send' : 'stay';
    decisions++;
    ev('decide', { name: s.name, choice: decisionFor, right: s.right, clock: s.clock, score: s.score });
  }
}

fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify({ mode: MODE, dtMs: DT_MS, frames: frame, decisions, events }, null, 1));
fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(log));
console.log('DONE', JSON.stringify({ mode: MODE, frames: frame, gameSeconds: +(frame * DT_MS / 1000).toFixed(1), decisions, events: events.length }));
await browser.close();
