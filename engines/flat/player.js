// player.js — the flat engine's drawing core.
//
// One canvas, one clock. render.mjs asks for frame(n) and saves the picture; the same code draws the
// live preview. Everything is a pure function of t, so a frame can be redrawn alone and never drifts.
//
// A channel script (channels/<name>/story.json) is a list of beats:
//   { "line": "<what the voice says>", "art": "<picture>", ...params }
//   or, to cut inside a line: { "line": "...", "shots": [ { "on": "word", "art": "<picture>", ... }, ... ] }
// The skin named at the top of the script owns the pictures (skins/<skin>.js). The engine owns timing,
// captions, camera, transitions, the safe area and the footer.

const W = 1080, H = 1920;
const LY = { top: 120, artTop: 262, artBot: 1462, capTop: 1502, capBot: 1772, foot: 1846 };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = (x) => Math.pow(clamp(x), 3);
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------------------------------------------------------------- text
function txt(ctx, str, x, y, o = {}) {
  const { f = 'Anton', s = 64, c = '#111', a = 'left', b = 'alphabetic', track = 0, weight = '', alpha = 1, maxW = 0 } = o;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${s}px ${f}`.trim();
  if (track) ctx.letterSpacing = `${track}px`;
  ctx.textAlign = a; ctx.textBaseline = b; ctx.fillStyle = c;
  let out = str;
  if (maxW) { let n = s; while (n > 18) { ctx.font = `${weight} ${n}px ${f}`.trim(); if (ctx.measureText(out).width <= maxW) break; n -= 3; } }
  ctx.fillText(out, x, y);
  ctx.restore();
}
function measure(ctx, str, s, f = 'Anton', weight = '') {
  ctx.save(); ctx.font = `${weight} ${s}px ${f}`.trim(); const w = ctx.measureText(str).width; ctx.restore(); return w;
}
// Width including letter spacing: the box a tracked word really needs (a tag narrower than this clips its text).
function measureT(ctx, str, s, f = 'Anton', track = 0, weight = '') {
  return measure(ctx, str, s, f, weight) + Math.max(0, track) * Math.max(0, String(str).length - 1);
}
// Fit a line of type to a width, returning the size it needs.
function fitSize(ctx, str, maxW, s, f = 'Anton', weight = '') {
  let n = s;
  while (n > 14 && measure(ctx, str, n, f, weight) > maxW) n -= 2;
  return n;
}
// Break text into lines that fit maxW at size s.
function wrapText(ctx, str, maxW, s, f = 'Anton', weight = '') {
  const words = String(str).split(/\s+/), lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (measure(ctx, test, s, f, weight) > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
// A paragraph block: returns the y after the last line.
function para(ctx, str, x, y, o) {
  const { s = 40, f = 'Inter', c = '#1c1a17', maxW = 900, lh = 1.3, weight = '', a = 'left' } = o;
  const lines = wrapText(ctx, str, maxW, s, f, weight);
  lines.forEach((l, i) => txt(ctx, l, x, y + i * s * lh, { s, f, c, a, weight, b: 'top' }));
  return y + lines.length * s * lh;
}

// ---------------------------------------------------------------- shapes
function rr(ctx, x, y, w, h, r = 0) { ctx.beginPath(); if (r && ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function poly(ctx, pts, close = true) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close) ctx.closePath(); }
function blob(ctx, x, y, r, n = 9, wob = 0.16, seed = 7) {
  const R = rng(seed); ctx.beginPath();
  const rs = Array.from({ length: n }, () => r * (1 - wob + R() * wob * 2));
  for (let i = 0; i <= n * 24; i++) {
    const a = (i / (n * 24)) * Math.PI * 2, k = (i / 24) % 1, j = Math.floor(i / 24) % n, nx = (j + 1) % n;
    const rad = lerp(rs[j], rs[nx], smooth(k));
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
function star(ctx, x, y, r1, r2, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + (i * Math.PI) / n; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}
function arrow(ctx, x0, y0, x1, y1, w = 8, head = 26) {
  const a = Math.atan2(y1 - y0, x1 - x0), hx = x1 - Math.cos(a) * head, hy = y1 - Math.sin(a) * head;
  ctx.save(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(hx, hy); ctx.stroke();
  poly(ctx, [[x1, y1], [hx + Math.cos(a + 1.9) * head * 0.7, hy + Math.sin(a + 1.9) * head * 0.7], [hx + Math.cos(a - 1.9) * head * 0.7, hy + Math.sin(a - 1.9) * head * 0.7]]);
  ctx.fill(); ctx.restore();
}
// Wobbly ink line (hand-drawn feel), deterministic per seed.
function ink(ctx, pts, w = 7, seed = 3, wob = 1.6) {
  const R = rng(seed); ctx.save(); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = 6;
    for (let k = 0; k <= n; k++) {
      const x = lerp(x0, x1, k / n) + (k && k < n ? (R() - 0.5) * wob * 2 : 0), y = lerp(y0, y1, k / n) + (k && k < n ? (R() - 0.5) * wob * 2 : 0);
      i || k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
  }
  ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- timing
let S = null;   // the loaded state

function buildState(script, timing) {
  const fps = script.fps ?? 30;
  const lines = timing?.lines ?? null;
  const beats = (script.beats ?? []).map((b, i) => {
    const L = lines?.[i] ?? null;
    const line = b.line ?? '';
    // no voice yet: assume a steady read so the pictures can still be checked
    const ws = line.split(/\s+/).filter(Boolean);
    const words = L?.words?.length ? L.words : ws.map((w, k) => ({ word: w, start: (L?.start ?? i * (ws.length / 2.8 + 0.35)) + k / 2.9, end: (L?.start ?? i * (ws.length / 2.8 + 0.35)) + (k + 1) / 2.9 }));
    const start = L?.start ?? (i ? (lines?.[i - 1]?.end ?? 0) + 0.3 : 0);
    const end = L?.end ?? start + Math.max(1.6, ws.length / 2.8);
    return { i, line, start, end, words, said: words.map((w) => w.start - start), raw: b };
  });
  // each line lasts until the next line starts
  beats.forEach((b, i) => { b.stop = i + 1 < beats.length ? beats[i + 1].start : b.end + (script.tail ?? 1.1); });
  // shots: a cut on a word, or the whole line as one picture
  beats.forEach((b) => {
    const raw = Array.isArray(b.raw.shots) && b.raw.shots.length ? b.raw.shots : [{ on: 0 }];
    let last = b.start;
    const shots = raw.map((sh, j) => {
      const { on, ...p } = sh;
      let t0 = b.start;
      if (typeof on === 'number') t0 = b.start + on;
      else if (typeof on === 'string' && on) {
        const want = norm(on), hit = b.words.find((w) => norm(w.word) === want && w.start >= last - 0.001);
        t0 = hit ? hit.start : last + 0.7;
      }
      t0 = Math.max(last, Math.min(t0, b.stop - 0.25));
      last = t0;
      return { t0, art: p.art ?? b.raw.art, p: { ...b.raw, ...p }, j };
    });
    shots.forEach((sh, j) => { sh.t1 = j + 1 < shots.length ? shots[j + 1].t0 : b.stop; });
    b.shots = shots;
  });
  // caption words with absolute times
  const words = [];
  beats.forEach((b) => b.words.forEach((w) => words.push({ ...w, line: b.i })));
  const dur = beats.length ? beats[beats.length - 1].stop : 3;
  return { script, fps, beats, words, dur, skin: script.skin, channel: script.channel ?? '' };
}

function at(t) {
  const B = S.beats; if (!B.length) return null;
  let lo = 0, hi = B.length - 1, i = 0;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (B[m].start <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  const b = B[i];
  let sh = b.shots[0];
  for (const s of b.shots) if (s.t0 <= t + 1e-6) sh = s;
  return { b, sh, i };
}

// ---------------------------------------------------------------- render
function draw(t) {
  const ctx = C.ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const a = at(t);
  const skin = C.skins[S.skin];
  if (!a || !skin) { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H); return; }
  const { b, sh } = a;
  const k = clamp((t - sh.t0) / Math.max(0.001, sh.t1 - sh.t0));
  const local = t - sh.t0;
  const ctx2 = { t, k, local, dur: sh.t1 - sh.t0, beat: b, shot: sh, p: sh.p, S, W, H, LY, said: (n) => t >= b.start + (b.said[n] ?? 0), after: (n) => t - (b.start + (b.said[n] ?? 0)), prog: (n) => clamp((t - (b.start + (b.said[n] ?? 0))) / 0.45) };

  ctx.save();
  // camera: every shot gets the house move (push, drift, settle) from look.js; a shot can still
  // ask for more (p.zoom) or a shake (p.shake)
  if (window.LOOK) window.LOOK.camera(ctx, ctx2, W, H);
  else { const push = sh.p.zoom ?? 1; ctx.translate(W / 2, H * 0.52); ctx.scale(push, push); ctx.translate(-W / 2, -H * 0.52); }
  skin.art(ctx, ctx2);
  ctx.restore();

  skin.over?.(ctx, ctx2);
  drawCaptions(ctx, ctx2);
  skin.frame?.(ctx, ctx2);
  // the finish: grade, vignette and moving grain over everything, so every skin sits in one light
  window.LOOK?.finish(ctx, ctx2);
  // cut flash (arena/verdict ask for it)
  const fl = (S.script.flash ?? 0) && local < 0.09 ? 1 - local / 0.09 : 0;
  if (fl) { ctx.fillStyle = `rgba(255,255,255,${fl * 0.55})`; ctx.fillRect(0, 0, W, H); }
}

function drawCaptions(ctx, c) {
  const mode = S.script.captions ?? 'karaoke';
  if (!mode) return;
  const skin = C.skins[S.skin];
  const b = c.beat;
  const ws = b.words;
  if (!ws.length) return;
  // the group of words on screen: keep ~3-4 words around the one being said
  let ai = 0; for (let i = 0; i < ws.length; i++) if (c.t >= ws[i].start - 0.02) ai = i;
  const per = S.script.captionWords ?? 4;
  const gi = Math.floor(ai / per), from = gi * per, to = Math.min(ws.length, from + per);
  const group = ws.slice(from, to);
  skin.captions ? skin.captions(ctx, { ...c, group, active: ai, from }) : defaultCaptions(ctx, { ...c, group, active: ai, from });
}

function defaultCaptions(ctx, c) {
  const size = 74, lh = 88, y0 = LY.capTop + 40;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = []; let cur = [];
  for (const w of c.group) { cur.push(w); if (cur.length % 3 === 0) { lines.push(cur); cur = []; } }
  if (cur.length) lines.push(cur);
  lines.forEach((ln, li) => {
    const str = ln.map((w) => w.word).join(' ');
    const s = fitSize(ctx, str, W - 140, size, 'Archivo');
    const yy = y0 + li * lh;
    txt(ctx, str, W / 2, yy, { f: 'Archivo', s, c: 'rgba(255,255,255,0.42)', a: 'center', b: 'middle' });
    // the word being spoken, in the accent colour, on the same baseline
    const idx = ln.findIndex((w) => w === c.group[c.active]);
    if (idx >= 0) {
      const before = ln.slice(0, idx).map((w) => w.word).join(' ');
      const word = ln[idx].word;
      const total = ctx.measureText(str).width;
      const x0 = W / 2 - total / 2 + (before ? ctx.measureText(before + ' ').width : 0);
      const sc = 1 + 0.06 * (1 - clamp((c.t - ln[idx].start) / 0.16));
      ctx.save(); ctx.translate(x0, yy); ctx.scale(sc, sc);
      const sk = C.skins[S.skin];
      txt(ctx, word, 0, 0, { f: 'Archivo', s, c: sk?.accent ?? '#ffe14d', a: 'left', b: 'middle' });
      ctx.restore();
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- boot
const C = { ctx: null, skins: {} };
window.FLAT = C;   // the skins register into this as they load

async function boot() {
  const q = new URLSearchParams(location.search);
  const dir = q.get('channel') ?? 'channels/historycaps';
  const cv = document.getElementById('c');
  const scale = Number(q.get('scale') ?? 1);
  cv.width = W; cv.height = H; cv.style.width = `${W * scale}px`; cv.style.height = `${H * scale}px`;
  C.ctx = cv.getContext('2d', { alpha: false });
  const urls = ['Anton', 'Archivo', 'Bebas', 'Oswald', 'Inter'];
  let script, timing = null;
  try {
    script = await (await fetch(`../../${dir}/story.json`)).json();
    timing = await (await fetch(`../../${dir}/voice/timing.json`)).json();
  } catch (e) {
    window.FAILED = `FAIL: could not load ${dir}/story.json or voice/timing.json (${e.message})`;
    return;
  }
  await Promise.all(urls.map((f) => document.fonts.load(`100px ${f}`).catch(() => {})));
  await document.fonts.ready;
  S = buildState(script, timing);
  const skin = C.skins[S.skin];
  if (!skin) { window.FAILED = `FAIL: no skin "${S.skin}" (have: ${Object.keys(C.skins).join(', ')})`; return; }
  skin.init?.(C.ctx, S);
  draw(0);
  window.DUR = S.dur; window.FPS = S.fps;
  window.BEATS = S.beats.map((b) => ({ index: b.i, start: b.start, dur: b.stop - b.start, line: b.line, shots: b.shots.length }));
  window.html = true;
  window.READY = true;
  if (q.has('play')) { const t0 = performance.now(); const loop = () => { const t = ((performance.now() - t0) / 1000) % S.dur; draw(t); requestAnimationFrame(loop); }; loop(); }
}

window.frame = (t) => { draw(t); return true; };
window.info = () => ({ dur: S?.dur, fps: S?.fps, beats: S?.beats.length });
boot();
