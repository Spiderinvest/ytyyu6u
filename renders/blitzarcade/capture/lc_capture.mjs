// Capture a real full six-night winning run of THE LAST CUSTOMER from the live Arcade Vault game.
// Usage:
//   node renders/blitzarcade/capture/lc_capture.mjs dry          (fast bot check, no frames)
//   node renders/blitzarcade/capture/lc_capture.mjs capture      (real run + 1920x1080 JPEG frames)
// The bot plays with real input: pointerdown taps on the game canvas (scan, pay, change, talk, choices),
// and clicks on the game's own Next / Clock in buttons.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'capture-customer');
const FRAMES = path.join(OUT, 'frames');
const MODE = process.argv[2] || 'dry';
const URL = 'https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/?test';
const DT_MS = 1000 / 30;
const W = 1920, H = 1080;
const SEED = 5;

// choice policy: prompt text -> answer we pick (normalised apostrophes)
const POLICY = [
  ['He nods at the wall clock', 'It’s been like that all week'],
  ['The paper bag is still in his hand', 'I’ve been here a month'],
  ['He is dripping on the mat', 'Who’s your aunt?'],
  ['He counts the coins twice', 'Take the soda. On me.'],
  ['She does not look at the glass', 'Just rain.'],
  ['Her left hand is in her pocket', 'It’s open.'],
  ['He stirs the coffee', 'I was.'],
  ['He puts his cup down', 'A dark pickup. One headlight out.'],
  ['The little screen under the till', 'I know.'],
  ['She is still in her scrubs', 'June Alvi.'],
  ['She picks at the label', 'Did it?'],
  ['She is looking at the counter, not at you', 'Yes.'],
  ['her pickup is idling under the lamp', 'That light’s cracked.'],
  ['He is trying not to look at the drawer', 'Let me look.'],
  ['He is out of breath', 'Show him the ticket.'],
  ['He holds out his hand', 'Let him scratch it.'],
  ['He says it plainly', 'I’m sorry.'],
  ['He folds the paper under his arm', 'So she crossed the road.'],
  ['He drinks it standing', 'Ask the pickup outside.'],
  ['The keys are still on the counter', 'I know.'],
  ['The coffee goes cold in front of her', 'I should have opened the door.'],
  ['Her keys are within reach', 'Let her finish.'],
  ['The phone is under the counter', 'Leave. I won’t call.'],
  ['The door. The lock is under your hand', 'Unlock the door.'],
  ['She stands at the counter. She does not look at the drawer', 'June.'],
  ['She wraps both hands round the cup', 'I didn’t want it to move.'],
  ['The rain is loud on the glass', 'I was afraid.'],
  ['The sign is by the door', 'Keep the light on.'],
  ['She does not ask you for it', 'Give her the ticket.'],
];
const norm = (s) => String(s || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').trim();

if (MODE === 'capture') {
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
} else {
  fs.mkdirSync(OUT, { recursive: true });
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
await page.waitForFunction(() => window.__LC && document.fonts.status === 'loaded', { timeout: 60000 });
await new Promise((r) => setTimeout(r, 900));

async function snap() {
  if (MODE !== 'capture') return;
  await page.screenshot({ type: 'jpeg', quality: 88, path: path.join(FRAMES, `f_${String(frame).padStart(5, '0')}.jpg`) });
}
async function state() {
  return page.evaluate(() => {
    const S = window.__LC.S;
    const panels = {};
    for (const k of ['title', 'howto', 'settings', 'pause', 'card', 'end']) {
      const el = document.getElementById(k);
      panels[k] = Boolean(el && !el.hidden);
    }
    return {
      mode: S.mode, night: S.night, clock: S.clock, t: S.t, panels,
      dialog: S.dialog ? { who: S.dialog.raw, shown: Math.floor(S.dialog.shown || 0), full: Boolean(S.dialog.full), text: S.dialog.text } : null,
      choices: S.choices ? S.choices.map((c) => c.text) : null,
      pending: Boolean(S.pendingChoices),
      order: S.order ? {
        stage: S.order.stage, name: S.order.name, total: S.order.total, change: S.order.change, pay: S.order.pay,
        items: S.order.items.map((it) => ({ id: it.id, scanned: it.scanned })),
      } : null,
      hits: S.hits || {}, choiceHits: S.choiceHits || [], viz: { VW: window.__LC.viz.VW, VH: window.__LC.viz.VH },
      served: S.served, tips: S.tips, flags: { ...S.flags }, ending: S.ending,
      scene: { truck: S.truck, clockGlow: S.clockGlow, juneGlass: S.juneGlass, silhouette: S.silhouette, monitorFigure: S.monitorFigure, power: S.power, doorOpen: S.doorOpen },
      endTitle: document.querySelector('#end canvas[data-word]')?.dataset.word || '',
    };
  });
}
function ev(what, extra = {}) {
  const e = { frame, t: +gameTime.toFixed(2), what, ...extra };
  events.push(e);
  console.log(`[${String(frame).padStart(5)} ${gameTime.toFixed(2)}s] ${what}`, JSON.stringify(extra));
}
const lastLog = { key: '' };
async function tick() {
  await page.evaluate((ms) => window.__step(ms), DT_MS);
  gameTime += DT_MS / 1000;
  const st = await state();
  log.push({ f: frame, t: +gameTime.toFixed(2), ...st });
  await snap();
  frame++;
  return st;
}
async function tapV(vx, vy) {
  await page.evaluate(({ vx, vy }) => {
    const c = document.getElementById('game');
    const r = c.getBoundingClientRect();
    const viz = window.__LC.viz;
    const x = r.left + (vx / viz.VW) * r.width;
    const y = r.top + (vy / viz.VH) * r.height;
    c.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0 }));
  }, { vx, vy });
}
async function key(key) {
  await page.evaluate((k) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), key);
}
async function clickSel(sel) {
  return page.evaluate((s) => { const el = document.querySelector(s); if (el) { el.click(); return true; } return false; }, sel);
}
async function tapChoice(st, idx) {
  const hit = st.choiceHits && st.choiceHits[idx];
  if (hit) await tapV(hit.x + hit.w / 2, hit.y + hit.h / 2);
  else await key(String(idx + 1));
}

// ---------- title panel
for (let i = 0; i < 24; i++) await tick();
await clickSel('[data-start]');
ev('clock-in');
await tick();

let nightStartFrame = frame;
let lastNight = -1;
let lineKey = '';
let lineAge = 0;
let fullAge = 0;
let lineHold = 8;
let cardHold = 0;
let choiceAge = 0;
let choicePending = false;
let orderStep = 0;
let endHold = 0;
let shotOrders = new Set();

let guard = 0;
while (frame < 14000 && guard++ < 200000) {
  const st = await tick();
  const S = st;
  if (S.mode === 'end') {
    ev('ending', { title: S.endTitle, ending: S.ending, flags: S.flags, served: S.served, tips: S.tips });
    for (let i = 0; i < 70; i++) await tick();
    break;
  }
  if (S.mode === 'card') {
    if (cardHold === 0) {
      ev('night-card', { next: S.night, clock: S.clock });
      cardHold = 1;
    }
    if (cardHold < 34) { cardHold++; continue; }
    cardHold = 0;
    await clickSel('[data-next]');
    ev('next-night', { night: S.night });
    await tick();
    continue;
  }
  if (S.mode !== 'play') continue;

  if (S.night !== lastNight) {
    lastNight = S.night;
    ev('night-start', { night: S.night, clock: S.clock });
    nightStartFrame = frame;
    lineKey = ''; lineAge = 0; fullAge = 0; choicePending = false; orderStep = 0;
  }

  if (S.order) {
    const o = S.order;
    choicePending = false;
    if (o.stage === 'scan') {
      const left = o.items.filter((it) => !it.scanned);
      if (left.length && (lineAge % 4 === 3)) {
        const it = left[0];
        const idx = o.items.findIndex((x) => x.id === it.id);
        const hit = (S.hits.items || []).find((h) => h.i === idx) || (S.hits.items || [])[0];
        if (hit) {
          ev('scan', { night: S.night, item: it.id, who: o.name });
          await tapV(hit.x + hit.w / 2, hit.y + hit.h / 2);
        }
      }
      lineAge++;
      continue;
    }
    if (o.stage === 'pay') {
      if (lineAge % 5 === 4 && S.hits.pay) {
        ev('pay', { night: S.night, who: o.name, pay: o.pay, total: o.total });
        const h = S.hits.pay;
        await tapV(h.x + h.w / 2, h.y + h.h / 2);
      }
      lineAge++;
      continue;
    }
    if (o.stage === 'change') {
      if (lineAge % 5 === 4) {
        const h = (S.hits.change || []).find((x) => x.v === o.change);
        if (h) {
          ev('change', { night: S.night, who: o.name, change: o.change });
          await tapV(h.x + h.w / 2, h.y + h.h / 2);
        }
      }
      lineAge++;
      continue;
    }
    if (o.stage === 'done') {
      if (!shotOrders.has(o.name + S.night + S.served)) {
        shotOrders.add(o.name + S.night + S.served);
        ev('order-done', { night: S.night, who: o.name, served: S.served, tips: S.tips });
      }
      lineAge++;
      continue;
    }
    continue;
  }

  if (S.dialog) {
    const keyNow = S.dialog.who + '|' + S.dialog.text.slice(0, 48);
    if (keyNow !== lineKey) {
      lineKey = keyNow;
      lineAge = 0;
      fullAge = 0;
      choicePending = false;
      choiceAge = 0;
      const t = norm(S.dialog.text);
      lineHold = t.length > 90 ? 10 : (t.length > 45 ? 7 : 5);
      ev('line', { night: S.night, who: S.dialog.who, text: S.dialog.text });
    }
    if (S.choices) {
      if (!choicePending) { choicePending = true; choiceAge = 0; ev('ask', { night: S.night, prompt: S.dialog.text, choices: S.choices }); }
      choiceAge++;
      if (choiceAge >= 6) {
        const prompt = norm(S.dialog.text);
        const rule = POLICY.find(([p]) => prompt.includes(p));
        let idx = -1;
        if (rule) idx = S.choices.findIndex((c) => norm(c).includes(norm(rule[1])));
        if (idx < 0) idx = 0;
        ev('choose', { night: S.night, pick: idx, text: S.choices[idx], prompt: S.dialog.text });
        await tapChoice(S, idx);
        choicePending = false;
        lineAge = 0;
      }
      continue;
    }
    if (!S.dialog.full) {
      lineAge++;
      if (lineAge >= 3) {
        await tapV(480, 700); // tap the receipt: completes the typed line
        lineAge = 0;
      }
      continue;
    }
    fullAge++;
    if (fullAge >= lineHold) {
      await tapV(480, 700); // tap again: next line
      fullAge = 0;
      lineAge = 0;
    }
    continue;
  }
  // no dialog, no order: walking / timers / night card transition
  lineAge++;
}

if (MODE === 'capture') {
  fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify({ mode: MODE, dtMs: DT_MS, seed: SEED, frames: frame, events }, null, 1));
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(log));
} else {
  fs.writeFileSync(path.join(OUT, 'events-dry.json'), JSON.stringify({ mode: MODE, dtMs: DT_MS, seed: SEED, frames: frame, events }, null, 1));
}
console.log('DONE', JSON.stringify({ mode: MODE, frames: frame, gameSeconds: +(frame * DT_MS / 1000).toFixed(1), events: events.length }));
await browser.close();
