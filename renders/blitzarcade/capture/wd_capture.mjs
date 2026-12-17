// Capture a real full 15-room winning run of WRONG DIMENSION from the live Arcade Vault game.
// Usage:
//   node renders/blitzarcade/capture/wd_capture.mjs dry [from] [to]      (bot check, no frames)
//   node renders/blitzarcade/capture/wd_capture.mjs capture [from] [to]  (real run + 1920x1080 JPEG frames)
// The bot plays with real input: pointer drags on the HUD to look, W to walk, clicks on the results buttons.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../../../showcase/3d/node_modules/puppeteer/lib/puppeteer/puppeteer.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'capture-dimension');
const FRAMES = path.join(OUT, 'frames');
const MODE = process.argv[2] || 'dry';
const FROM = Number(process.argv[3] ?? 0);
const TO = Number(process.argv[4] ?? 14);
const URL = 'https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/?test';
const DT_MS = 1000 / 30;
const W = 1920, H = 1080;

// how each room is solved: walk to an eye mark, look at its painted twin, then walk to the exit
const ROOMS = [
  [{ t: 'align', id: 'bridge', spot: [0, 0, 2.6], look: [0, 1.7, -6.55] }, { t: 'goal', pos: [0, 0, -6.2] }],
  [{ t: 'align', id: 'bridge', spot: [-2.7, 0, 2.8], look: [4.5, 1.8, -2.4] }, { t: 'goal', pos: [0, 0, -7.2] }],
  [{ t: 'align', id: 'stairs', spot: [1.8, 0, 1.9], look: [0, 3.5, -6.55] }, { t: 'goal', pos: [0, 1.8, -6.2] }],
  [{ t: 'align', id: 'small-giant', spot: [0, 0, 3.3], look: [0, 1.9, -8.55] }, { t: 'goal', pos: [0, 0, -8.2] }],
  [{ t: 'align', id: 'bridge-a', spot: [1.9, 0, 3.1], look: [2, 2, -10.55] }, { t: 'align', id: 'bridge-b', spot: [-2.2, 0, -1.3], look: [4.05, 2, 0.9] }, { t: 'goal', pos: [0, 0, -10.2] }],
  [{ t: 'align', id: 'door', spot: [0, 0, 2.8], look: [0, 1.3, 0.4] }, { t: 'goal', pos: [0, 0, -6.2] }],
  [{ t: 'align', id: 'smalldoor', spot: [0, 0, 4.7], look: [0, 0.55, 0.5] }, { t: 'goal', pos: [0, 0, -6.2] }],
  [{ t: 'align', id: 'trapdoor', spot: [0, 0, 2.6], look: [0, 0.08, -0.9] }, { t: 'goal', pos: [0, -4, -3.2] }],
  [{ t: 'align', id: 'corner', spot: [1.8, 0, -1.8], look: [3.75, 1.3, -3.75] }, { t: 'goal', pos: [4, 0, -5.2] }],
  [{ t: 'align', id: 'door1', spot: [-2.4, 0, 2.6], look: [0, 1.3, 0.4] }, { t: 'align', id: 'door2', spot: [1.8, 0, -3.6], look: [3.6, 1.3, -1.3] }, { t: 'goal', pos: [6.3, 0, -1.3] }],
  [{ t: 'grav', dir: 'north', spot: [-1.6, 0, 1.4], look: [2.4, 2.2, -4.55] }, { t: 'goal', pos: [-0.4, 2.2, -5] }],
  [{ t: 'grav', dir: 'east', spot: [0, 0, 2.2], look: [3.55, 2.4, 0.6] }, { t: 'grav', dir: 'ceiling', spot: [4, 2, 1], look: [0.4, 4.55, 0.2] }, { t: 'goal', pos: [0, 5, 0] }],
  [{ t: 'grav', dir: 'east', spot: [1.6, 0, 2.2], look: [3.55, 2.4, 0.2] }, { t: 'grav', dir: 'ceiling', spot: [4, 2, 0.4], look: [0.6, 4.55, 0.8] }, { t: 'grav', dir: 'south', spot: [0.2, 5, 0.8], look: [2.4, 2.4, 4.55] }, { t: 'goal', pos: [-0.4, 2.2, 5] }],
  [{ t: 'grav', dir: 'ceiling', spot: [-1.2, 0, 1.2], look: [0.6, 4.55, -0.6] }, { t: 'align', id: 'door', spot: [0.8, 5, -1.6], look: [3.6, 3.75, -1.6] }, { t: 'goal', pos: [6.2, 5, -1.6] }],
  [{ t: 'grav', dir: 'east', spot: [0, 0, 2.2], look: [3.55, 2.4, -0.6] }, { t: 'grav', dir: 'ceiling', spot: [4, 2, 0.4], look: [0.4, 4.55, -0.4] }, { t: 'grav', dir: 'north', align: 'exitdoor', spot: [-0.6, 5, -1], look: [0, 2.05, -4.6] }, { t: 'goal', pos: [0, 2.05, -5.5] }],
];

const GRAV = {
  down: { X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1] },
  ceiling: { X: [1, 0, 0], Y: [0, -1, 0], Z: [0, 0, -1] },
  east: { X: [0, 0, 1], Y: [-1, 0, 0], Z: [0, -1, 0] },
  west: { X: [0, 0, 1], Y: [1, 0, 0], Z: [0, 1, 0] },
  north: { X: [1, 0, 0], Y: [0, 0, 1], Z: [0, -1, 0] },
  south: { X: [1, 0, 0], Y: [0, 0, -1], Z: [0, 1, 0] },
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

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
await page.waitForFunction(() => window.__WD && document.fonts.status === 'loaded', { timeout: 60000 });
await new Promise((r) => setTimeout(r, 900));

async function snap() {
  if (MODE !== 'capture') return;
  await page.screenshot({ type: 'jpeg', quality: 88, path: path.join(FRAMES, `f_${String(frame).padStart(5, '0')}.jpg`) });
}
async function state() {
  return page.evaluate(() => {
    const s = window.__WD.state;
    return {
      mode: s.mode, overlay: s.overlay, index: s.index, levelId: s.levelId, name: s.name,
      time: s.time, tries: s.tries, gravity: s.gravity, pos: s.pos, grounded: s.grounded,
      yaw: s.yaw, pitch: s.pitch, align: s.align, armed: s.armed, hint: s.hint,
      saveDone: s.save.done, unlocked: s.save.unlocked,
    };
  });
}
function ev(what, extra = {}) {
  const e = { frame, t: +gameTime.toFixed(2), what, ...extra };
  events.push(e);
  console.log(`[${String(frame).padStart(5)} ${gameTime.toFixed(2)}s] ${what}`, JSON.stringify(extra));
}
async function tick(n = 1) {
  let st = null;
  for (let i = 0; i < n; i++) {
    await page.evaluate((ms) => window.__step(ms), DT_MS);
    gameTime += DT_MS / 1000;
    st = await state();
    if (process.env.TRACE) console.log('TRACE', frame, st.pos.map(v=>+v.toFixed(2)).join(','), 'yaw', +st.yaw.toFixed(2), 'pitch', +st.pitch.toFixed(2), 'g', st.gravity, 'armed', JSON.stringify(st.armed), 'mode', st.mode);
    log.push({ f: frame, t: +gameTime.toFixed(2), ...st });
    await snap();
    frame++;
  }
  return st;
}
async function tickWhile(cond, maxFrames) {
  let st = await state();
  for (let i = 0; i < maxFrames && cond(st); i++) st = await tick();
  return st;
}

// real pointer drag on the HUD canvas (look)
async function drag(dx, dy) {
  await page.evaluate(({ dx, dy }) => {
    const c = document.getElementById('hud');
    const x0 = 960, y0 = 540;
    const opt = (x, y) => ({ clientX: x, clientY: y, pointerId: 77, pointerType: 'mouse', bubbles: true, button: 0, buttons: 1 });
    c.dispatchEvent(new PointerEvent('pointerdown', opt(x0, y0)));
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 240));
    for (let i = 1; i <= n; i++) {
      c.dispatchEvent(new PointerEvent('pointermove', opt(x0 + (dx * i) / n, y0 + (dy * i) / n)));
    }
    c.dispatchEvent(new PointerEvent('pointerup', { clientX: x0 + dx, clientY: y0 + dy, pointerId: 77, pointerType: 'mouse', bubbles: true, button: 0 }));
  }, { dx, dy });
}
async function key(code, down) {
  await page.evaluate(({ code, down }) => {
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code === 'KeyW' ? 'w' : code, bubbles: true }));
  }, { code, down });
}
async function clickAct(act) {
  return page.evaluate((a) => {
    const b = document.querySelector(`[data-act="${a}"]`);
    if (b) { b.click(); return true; }
    return false;
  }, act);
}

async function aimAt(target, st) {
  const g = GRAV[st.gravity];
  const eye = [st.pos[0] + g.Y[0] * 1.45, st.pos[1] + g.Y[1] * 1.45, st.pos[2] + g.Y[2] * 1.45];
  const d = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]];
  const dlx = dot(d, g.X), dly = dot(d, g.Y), dlz = dot(d, g.Z);
  const yawD = Math.atan2(-dlx, -dlz);
  const pitchD = Math.max(-1.32, Math.min(1.32, Math.atan2(dly, Math.hypot(dlx, dlz))));
  let dyaw = yawD - st.yaw;
  while (dyaw > Math.PI) dyaw -= 2 * Math.PI;
  while (dyaw < -Math.PI) dyaw += 2 * Math.PI;
  const dx = -dyaw / 0.0034;
  const dy = -(pitchD - st.pitch) / 0.0034;
  if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) {
    await drag(Math.max(-900, Math.min(900, dx)), Math.max(-500, Math.min(500, dy)));
  }
}

let walkHeld = false;
async function setWalk(on) {
  if (on !== walkHeld) { await key('KeyW', on); walkHeld = on; }
}

// walk to a world point with W + steering the view; returns {ok, ended, dist, st}
function stepDone(cur, st) {
  if (!cur) return false;
  if (cur.t === 'grav') return st.gravity === cur.dir;
  if (cur.t === 'align') return Boolean(st.align[cur.id] && st.align[cur.id].latched);
  return false;
}

async function walkTo(target, tol = 0.16, maxFrames = 300, cur = null) {
  let st = await state();
  let best = 1e9;
  for (let i = 0; i < maxFrames; i++) {
    if (st.mode !== 'play') { await setWalk(false); return { ok: false, ended: st.mode, dist: 0, st }; }
    if (stepDone(cur, st)) { await setWalk(false); return { ok: true, ended: null, dist: 0, st }; }
    const dxw = target[0] - st.pos[0], dyw = target[1] - st.pos[1], dzw = target[2] - st.pos[2];
    const dist = Math.hypot(dxw, dyw, dzw);
    if (dist < tol) { await setWalk(false); return { ok: true, ended: null, dist, st }; }
    best = Math.min(best, dist);
    if (dist < 1.3) {
      // ease off the key so we do not run past small pads: steer first, tap W
      await setWalk(false);
      const g = GRAV[st.gravity];
      const dlx = dxw * g.X[0] + dyw * g.X[1] + dzw * g.X[2];
      const dlz = dxw * g.Z[0] + dyw * g.Z[1] + dzw * g.Z[2];
      const yawD = Math.atan2(-dlx, -dlz);
      let dyaw = yawD - st.yaw;
      while (dyaw > Math.PI) dyaw -= 2 * Math.PI;
      while (dyaw < -Math.PI) dyaw += 2 * Math.PI;
      const dx = -dyaw / 0.0034;
      if (Math.abs(dx) > 2) await drag(Math.max(-400, Math.min(400, dx)), 0);
      await setWalk(true);
      st = await tick();
      await setWalk(false);
      if (stepDone(cur, st)) return { ok: true, ended: null, dist: 0, st };
      continue;
    }
    const g = GRAV[st.gravity];
    const dlx = dxw * g.X[0] + dyw * g.X[1] + dzw * g.X[2];
    const dlz = dxw * g.Z[0] + dyw * g.Z[1] + dzw * g.Z[2];
    const yawD = Math.atan2(-dlx, -dlz);
    let dyaw = yawD - st.yaw;
    while (dyaw > Math.PI) dyaw -= 2 * Math.PI;
    while (dyaw < -Math.PI) dyaw += 2 * Math.PI;
    const dx = -dyaw / 0.0034;
    const dy = st.pitch / 0.0034;
    if (Math.abs(dx) > 2.5 || Math.abs(dy) > 2.5) {
      await drag(Math.max(-400, Math.min(400, dx)), Math.max(-160, Math.min(160, dy)));
    }
    await setWalk(true);
    st = await tick();
    if (st.mode !== 'play') { await setWalk(false); return { ok: false, ended: st.mode, dist: 0, st }; }
    if (stepDone(cur, st)) { await setWalk(false); return { ok: true, ended: null, dist: 0, st }; }
  }
  await setWalk(false);
  st = await state();
  return { ok: false, ended: null, dist: best, st };
}

// ---------- intro stills
if (FROM === 0) {
  await tick(22);
  await clickAct('play');
  ev('play');
} else {
  await page.evaluate((n) => window.__WD.startLevel(n), FROM);
  ev('start-level', { level: FROM });
}

const ROOM_RETRIES = {};
let finished = false;
let roomGuard = 0;
while (!finished && frame < 12000 && roomGuard++ < 60) {
  // wait for play mode
  let st = await tickWhile((s) => s.mode !== 'play', 60);
  if (st.mode !== 'play') { ev('not-playing', { mode: st.mode, overlay: st.overlay }); break; }
  const room = st.index;
  if (room > TO) break;
  ev('room-start', { room: room + 1, id: st.levelId, name: st.name, pos: st.pos });
  await tick(12);

  const plan = ROOMS[room];
  let failed = false;
  for (let si = 0; si < plan.length && !failed; si++) {
    const cur = plan[si];
    st = await state();
    if (st.mode !== 'play') break;
    if (cur.t === 'goal') {
      ev('goal-walk', { room: room + 1, pos: cur.pos, from: st.pos });
      const r = await walkTo(cur.pos, 0.2, 260);
      if (r.ok || r.ended === 'results') { ev('goal-reached', { room: room + 1, pos: r.st.pos, mode: (await state()).mode }); }
      else { ev('goal-fail', { room: room + 1, dist: r.dist, pos: r.st.pos, grounded: r.st.grounded }); failed = true; }
      continue;
    }
    const arrive = cur.t === 'grav' ? 0.3 : 0.16;
    ev('walk-to-' + cur.t, { room: room + 1, step: si, spot: cur.spot, from: st.pos });
    let r = await walkTo(cur.spot, arrive, 300, cur);
    if (!r.ok) {
      // sometimes the exact pad sits against a wall or a step: retry with a wider tolerance
      if (r.ended == null) r = await walkTo(cur.spot, arrive + 0.25, 120, cur);
    }
    if (!r.ok) {
      ev('walk-fail', { room: room + 1, step: si, dist: r.dist, pos: r.st.pos, grounded: r.st.grounded, ended: r.ended });
      failed = true;
      break;
    }
    ev('at-mark', { room: room + 1, step: si, pos: r.st.pos, gravity: r.st.gravity, tries: r.st.tries });
    // aim at the painted twin until the view latches / gravity flips
    let ok = cur.t === 'grav' ? r.st.gravity === cur.dir : Boolean(r.st.align[cur.id] && r.st.align[cur.id].latched);
    for (let k = 0; k < 12 && !ok; k++) {
      st = await state();
      if (st.mode !== 'play') break;
      await aimAt(cur.look, st);
      st = await tick(4);
      if (cur.t === 'align') ok = Boolean(st.align[cur.id] && st.align[cur.id].latched);
      else ok = st.gravity === cur.dir;
    }
    if (!ok) {
      st = await state();
      ev('aim-fail', { room: room + 1, step: si, align: st.align, armed: st.armed, pos: st.pos, gravity: st.gravity });
      failed = true;
      break;
    }
    ev('view-latched', { room: room + 1, step: si, kind: cur.t, id: cur.id || null, gravity: st.gravity });
    await tick(10);
  }
  if (failed) {
    ev('room-failed', { room: room + 1 });
    await setWalk(false);
    const retried = await clickAct('retry');
    ev('retry', { ok: retried });
    await tick(6);
    if (!retried) break;
    // restart this room from the top (limited attempts)
    ROOM_RETRIES[room] = (ROOM_RETRIES[room] || 0) + 1;
    if (ROOM_RETRIES[room] > 2) { ev('give-up', { room: room + 1 }); break; }
    continue;
  }
  // results overlay
  st = await tickWhile((s) => s.mode !== 'results' && s.mode === 'play', 40);
  st = await state();
  if (st.mode !== 'results') {
    // walk failed to land on the exit; try another small push
    st = await tickWhile((s) => s.mode !== 'results', 30);
  }
  if (st.mode === 'results' && st.overlay === 'results') {
    ev('room-clear', { room: room + 1, name: st.name, time: +st.time.toFixed(2) });
    await tick(16);
    const nxt = await page.evaluate(() => {
      const b = document.querySelector('[data-act="next"]');
      if (b) { b.click(); return 'next'; }
      return 'none';
    });
    if (nxt === 'next') { ev('next-room'); continue; }
    ev('ending', { done: st.saveDone.length, unlocked: st.unlocked });
    await tick(55);
    finished = true;
  } else if (st.mode === 'results') {
    await tick(10);
  } else {
    ev('stuck-after-goal', { room: room + 1, pos: st.pos, grounded: st.grounded });
    break;
  }
}
await setWalk(false);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify({ mode: MODE, dtMs: DT_MS, frames: frame, from: FROM, to: TO, events }, null, 1));
fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(log));
console.log('DONE', JSON.stringify({ mode: MODE, frames: frame, gameSeconds: +(frame * DT_MS / 1000).toFixed(1), events: events.length }));
await browser.close();
