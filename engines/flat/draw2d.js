// draw2d.js — the 2D type helpers the 3D skins share. ES module (the 3D player is a module).
// Same names and behaviour as the flat player's helpers, so a caption looks the same in 2D and 3D.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export function txt(ctx, str, x, y, o = {}) {
  const { f = 'Anton', s = 64, c = '#111', a = 'left', b = 'alphabetic', track = 0, weight = '', alpha = 1 } = o;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${s}px ${f}`.trim();
  if (track) ctx.letterSpacing = `${track}px`;
  ctx.textAlign = a; ctx.textBaseline = b; ctx.fillStyle = c;
  ctx.fillText(str, x, y);
  ctx.restore();
}
export function measure(ctx, str, s, f = 'Anton', weight = '') {
  ctx.save(); ctx.font = `${weight} ${s}px ${f}`.trim(); const w = ctx.measureText(str).width; ctx.restore(); return w;
}
export function measureT(ctx, str, s, f = 'Anton', track = 0, weight = '') {
  return measure(ctx, str, s, f, weight) + Math.max(0, track) * Math.max(0, String(str).length - 1);
}
export function fitSize(ctx, str, maxW, s, f = 'Anton', weight = '') {
  let n = s;
  while (n > 14 && measure(ctx, str, n, f, weight) > maxW) n -= 2;
  return n;
}
export function wrapText(ctx, str, maxW, s, f = 'Anton', weight = '') {
  const words = String(str).split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const test = cur ? cur + ' ' + w : w; if (measure(ctx, test, s, f, weight) > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
  if (cur) lines.push(cur);
  return lines;
}
export function para(ctx, str, x, y, o = {}) {
  const { s = 40, f = 'Inter', c = '#111', maxW = 900, lh = 1.3, weight = '', a = 'left' } = o;
  const lines = wrapText(ctx, str, maxW, s, f, weight);
  lines.forEach((l, i) => txt(ctx, l, x, y + i * s * lh, { s, f, c, a, weight, b: 'top' }));
  return y + lines.length * s * lh;
}
export function rr(ctx, x, y, w, h, r = 0) { ctx.beginPath(); if (r && ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
export function poly(ctx, pts, close = true) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close) ctx.closePath(); }
export function blob(ctx, x, y, r, n = 9, wob = 0.16, seed = 7) {
  const R = rng(seed); ctx.beginPath();
  const rs = Array.from({ length: n }, () => r * (1 - wob + R() * wob * 2));
  for (let i = 0; i <= n * 24; i++) {
    const a = (i / (n * 24)) * Math.PI * 2, k = (i / 24) % 1, j = Math.floor(i / 24) % n, nx = (j + 1) % n;
    const rad = lerp(rs[j], rs[nx], smooth(k)), px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
// paper fibre, one canvas per colour, so 3D props read as card rather than as plastic
export function paperTexture(base = '#e9dfc9', seed = 99) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const x = cv.getContext('2d'), R = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    x.fillStyle = R() > 0.5 ? `rgba(120,100,70,${0.02 + R() * 0.04})` : `rgba(255,252,240,${0.02 + R() * 0.05})`;
    x.beginPath(); x.ellipse(R() * 256, R() * 256, 2 + R() * 12, 0.6 + R() * 1.6, R() * 3, 0, 7); x.fill();
  }
  const t = new (window.THREE?.CanvasTexture ?? function () {})();
  return { canvas: cv, tex: t };
}
