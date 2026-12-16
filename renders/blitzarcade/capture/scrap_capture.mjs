// Capture a real full winning run of SCRAP KING from the live Arcade Vault game.
// Usage:
//   node renders/blitzarcade/capture/scrap_capture.mjs dry      (fast bot check, no frames)
//   node renders/blitzarcade/capture/scrap_capture.mjs capture  (real run + 1920x1080 JPEG frames)
// The game is driven through its own pointer/keyboard handlers with a fixed step clock.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'capture-scrap');
const FRAMES = path.join(OUT, 'frames');
const MODE = process.argv[2] || 'dry';
const SEED = Number(process.argv[3] || 1);
const URL = 'https://arcade-vault-rzi4mf.freebuff.site/games/scrap-king/?test';
const DT_MS = 50; // fixed game step; output plays these frames at 30 fps (1.5x feel)
const W = 1920, H = 1080;

const RECIPES = [
  ['MOTOR', 'BLADE', 'FAN', 60], ['GEAR', 'SPRING', 'CLOCK', 85], ['MOTOR', 'WHEEL', 'KART', 95],
  ['BURNER', 'TANK', 'STOVE', 75], ['PIPE', 'VALVE', 'TAP', 45], ['CASING', 'COIL', 'HEATER', 55],
  ['CASING', 'LAMP', 'LANTERN', 50], ['AXLE', 'WHEEL', 'BARROW', 65], ['BELT', 'MOTOR', 'GRINDER', 90],
  ['PIPE', 'PUMP', 'WATER PUMP', 110], ['PIPE', 'TANK', 'BOILER', 120], ['CHAIN', 'GEAR', 'WINCH', 100],
  ['MOTOR', 'PUMP', 'COMPRESSOR', 130], ['DRUM', 'WHEEL', 'ROLLER', 105], ['BLADE', 'SIEVE', 'SIFTER', 60],
  ['GLASS', 'LAMP', 'SIGNAL LAMP', 70], ['HOSE', 'VALVE', 'SPRAYER', 80], ['CASING', 'DRUM', 'BIN', 40],
  ['COIL', 'MOTOR', 'DYNAMO', 140], ['BURNER', 'GLASS', 'FURNACE', 125],
];
const PAIRS = new Map();
const BY_NAME_PRICE = new Map();
for (const [a, b, name, price] of RECIPES) { PAIRS.set([a, b].sort().join('|'), { name, price }); BY_NAME_PRICE.set(name, price); }

function pairOf(x, y) {
  if (!x || !y || x.kind !== 'part' || y.kind !== 'part') return null;
  const r = PAIRS.get([x.name, y.name].sort().join('|'));
  return r || { name: 'JUNK', price: 3 };
}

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
await page.evaluateOnNewDocument((seed) => {
  let cb = null;
  let fake = performance.now();
  window.requestAnimationFrame = (fn) => { cb = fn; return 1; };
  window.cancelAnimationFrame = () => {};
  window.__step = (ms) => { fake += ms; const f = cb; cb = null; if (f) f(fake); return fake; };
  let st = (seed >>> 0) || 1;
  Math.random = () => {
    st += 0x6D2B79F5;
    let t = st;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}, SEED);
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.SCRAP_DEBUG && document.fonts.status === 'loaded', { timeout: 60000 });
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
  const f = path.join(FRAMES, `f_${String(frame).padStart(5, '0')}.jpg`);
  await shot(f);
}
async function state() {
  return page.evaluate(() => {
    const s = window.SCRAP_DEBUG.state();
    return {
      ...s,
      hint: document.querySelector('[data-hint]')?.textContent || '',
      tag: document.querySelector('[data-tag]') && !document.querySelector('[data-tag]').hidden
        ? { name: document.querySelector('[data-tag-name]')?.textContent, price: document.querySelector('[data-tag-price]')?.textContent } : null,
      held: document.querySelector('[data-held]') && !document.querySelector('[data-held]').hidden ? document.querySelector('[data-held]').textContent : '',
      book: !document.getElementById('book').hidden,
      end: !document.getElementById('end').hidden,
      endTitle: document.querySelector('[data-end-title]')?.textContent || '',
      endKicker: document.querySelector('[data-end-kicker]')?.textContent || '',
      endScore: document.querySelector('[data-end-score]')?.textContent || '',
      endRank: document.querySelector('[data-end-rank]')?.textContent || '',
    };
  });
}
async function tapMachine(i) {
  const ok = await page.evaluate((idx) => {
    const p = window.SCRAP_DEBUG.pileAt()[idx];
    if (!p) return false;
    const s = window.SCRAP_DEBUG.at(p[0], 0.55, p[1]);
    if (!s) return false;
    const c = document.getElementById('game');
    c.dispatchEvent(new PointerEvent('pointerdown', { clientX: s[0], clientY: s[1], bubbles: true, button: 0 }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: s[0], clientY: s[1], bubbles: true, button: 0 }));
    return true;
  }, i);
  return ok;
}
async function tapSlot(i) {
  await page.evaluate((idx) => {
    const p = window.SCRAP_DEBUG.slots[idx];
    const s = window.SCRAP_DEBUG.at(p[0], 1.0, p[1]);
    const c = document.getElementById('game');
    c.dispatchEvent(new PointerEvent('pointerdown', { clientX: s[0], clientY: s[1], bubbles: true, button: 0 }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: s[0], clientY: s[1], bubbles: true, button: 0 }));
  }, i);
}
async function tapScale() {
  await page.evaluate(() => {
    const k = window.SCRAP_DEBUG.scale;
    const s = window.SCRAP_DEBUG.at(k.x, 1.0, k.z);
    const c = document.getElementById('game');
    c.dispatchEvent(new PointerEvent('pointerdown', { clientX: s[0], clientY: s[1], bubbles: true, button: 0 }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: s[0], clientY: s[1], bubbles: true, button: 0 }));
  });
}
function ev(what, extra = {}) {
  const e = { frame, t: +gameTime.toFixed(2), what, ...extra };
  events.push(e);
  console.log(`[${String(frame).padStart(5)} ${gameTime.toFixed(2)}s] ${what}`, JSON.stringify(extra));
}

// ---------- title still + book shot
await step();
await snap(); // frame 0 title
frame++;
await page.click('[data-play]');
ev('play');
// open the parts book for a short tutorial shot
await page.click('[data-book]');
const bookStart = frame;
for (let i = 0; i < 26; i++) { await step(); await snap(); frame++; }
log.push({ frame: bookStart, t: +(bookStart * DT_MS / 1000).toFixed(2), book: true });
await page.click('[data-book-close]');
ev('book-closed');

// ---------- bot state (greedy: best pair, sell finished goods, one junk joke on load 2)
let waitingBreak = 0;
let afterBreak = 0;
let sellPending = false;
let sellStartSold = 0;
let sellStartFrame = 0;
let joinFrame = -99;
let junkDone = false;
let picks = 0, joins = 0, sales = 0;
let lastLoad = -1;

function options(slots) {
  const parts = [];
  slots.forEach((s, i) => { if (s && s.kind === 'part') parts.push({ i, name: s.name }); });
  const out = [];
  for (let a = 0; a < parts.length; a++) for (let b = a + 1; b < parts.length; b++) {
    const r = pairOf(slots[parts[a].i], slots[parts[b].i]);
    if (r) out.push({ a: parts[a].i, b: parts[b].i, ...r });
  }
  return out;
}

let endFrames = 0;
const MAX_FRAMES = 6000;
while (frame < MAX_FRAMES) {
  await step();
  const s = await state();
  log.push({ f: frame, t: +(frame * DT_MS / 1000).toFixed(2), ...s });
  await snap();
  frame++;

  if (s.end) {
    endFrames++;
    if (endFrames === 1) ev('end', { title: s.endTitle, kicker: s.endKicker, score: s.endScore, rank: s.endRank });
    if (endFrames >= 16) break;
    continue;
  }
  if (s.phase !== 'play') continue;
  if (s.load !== lastLoad) {
    ev('load-start', { load: s.load + 1, need: s.need });
    lastLoad = s.load;
    afterBreak = 5;
  }
  if (waitingBreak > 0) { waitingBreak--; if (waitingBreak === 0) afterBreak = 5; continue; }
  if (sellPending) {
    if (s.sold !== sellStartSold || s.truck !== 'here') {
      ev('sale-done', { score: s.score, earned: s.earned, sold: s.sold, load: s.load + 1, truck: s.truck, waited: frame - sellStartFrame });
      sellPending = false;
      afterBreak = 3;
      joinFrame = -99;
    }
    continue;
  }
  if (s.truck !== 'here') continue;

  const free = s.slots.filter((x) => !x).length;
  const items = [];
  s.slots.forEach((x, i) => { if (x && x.kind === 'item') items.push({ i, name: x.name, price: x.name === 'JUNK' ? 3 : (BY_NAME_PRICE.get(x.name) || 3) }); });
  items.sort((a, b) => b.price - a.price);
  const opts = options(s.slots);
  const real = opts.filter((o) => o.name !== 'JUNK').sort((a, b) => b.price - a.price);
  const junkOpt = opts.find((o) => o.name === 'JUNK');
  const itemAge = frame - joinFrame;

  const doSell = async (it, why) => {
    ev('sell', { slot: it.i, name: it.name, price: it.price, soldBefore: s.sold, load: s.load + 1, why });
    await tapSlot(it.i);
    sellPending = true;
    sellStartSold = s.sold;
    sellStartFrame = frame;
    sales++;
  };

  // sell finished goods (highest first) once they have been on the bench a moment
  if (items.length && itemAge >= 8) { await doSell(items[0], 'value'); continue; }
  if (items.length) { if (afterBreak > 0) afterBreak--; continue; }

  // join: best real pair; on load 2 make one deliberate JUNK if the parts allow it
  const wantJunk = s.load === 1 && !junkDone && s.sold === 0 && items.length === 0;
  let pair = real[0] || null;
  if (wantJunk && junkOpt) pair = junkOpt;
  if (pair && afterBreak > 0) { afterBreak--; continue; }
  if (pair) {
    ev('join', { a: pair.a, b: pair.b, made: pair.name, price: pair.price, parts: [s.slots[pair.a].name, s.slots[pair.b].name] });
    await tapSlot(pair.a);
    await tapSlot(pair.b);
    joins++;
    if (pair.name === 'JUNK') junkDone = true;
    joinFrame = frame;
    continue;
  }

  // break a fresh machine when there is room for its three parts
  if (free >= 3 && s.held === '') {
    const pileCount = await page.evaluate(() => window.SCRAP_DEBUG.pileAt().length);
    if (pileCount > 0) {
      ev('pick', { free, pile: pileCount, load: s.load + 1 });
      await tapMachine(0);
      picks++;
      waitingBreak = 10;
      afterBreak = 0;
      continue;
    }
  }
  // bench jam with no pair at all: scrap one unpaired part (loose scrap $3)
  if (free < 3 && s.slots.some((x) => x && x.kind === 'part')) {
    const parts = s.slots.map((x, i) => (x && x.kind === 'part' ? i : -1)).filter((i) => i >= 0);
    let scrapIdx = parts[0];
    for (const i of parts) {
      let useful = false;
      for (const j of parts) if (j !== i && pairOf(s.slots[i], s.slots[j]).name !== 'JUNK') useful = true;
      if (!useful) { scrapIdx = i; break; }
    }
    ev('scrap-part', { slot: scrapIdx, name: s.slots[scrapIdx]?.name, load: s.load + 1 });
    await tapSlot(scrapIdx);
    await tapScale();
    sellPending = true;
    sellStartSold = s.sold;
    sellStartFrame = frame;
    sales++;
    afterBreak = 2;
    continue;
  }
  if (afterBreak > 0) afterBreak--;
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify({ mode: MODE, seed: SEED, dtMs: DT_MS, frames: frame, picks, joins, sales, events }, null, 1));
fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(log));
console.log('DONE', JSON.stringify({ mode: MODE, seed: SEED, frames: frame, gameSeconds: +(frame * DT_MS / 1000).toFixed(1), picks, joins, sales, events: events.length }));
await browser.close();
