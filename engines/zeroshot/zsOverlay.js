// zsOverlay.js — the one clean text idea at a time on top of the 3D picture:
// karaoke captions in the bottom safe area, a chapter card in the gap between chapters,
// the exact on-screen source card, and the end card. No masthead, no handle, no HUD.
import { clamp, smooth, rng } from './zsKit.js';

const ZC = { cyan: '#27d3f2', cyan2: '#8ee9fa', white: '#f2f7fc', dim: '#9db3c8', ink: '#040a14', amber: '#f0a43a' };
const W = 1920, H = 1080;
// safe margins: 8% sides, 6.5% bottom
const SAFE = { x: 154, bottom: H - 72 };

function plate(ctx, x, y, w, h, r = 14, fill = 'rgba(4,10,20,0.66)', stroke = null) {
  ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}
function fit(ctx, str, maxW, size, weight, fam = 'Inter') { let s = size; ctx.font = `${weight} ${s}px ${fam}`; while (ctx.measureText(str).width > maxW && s > 16) { s -= 1; ctx.font = `${weight} ${s}px ${fam}`; } return s; }

function drawCaption(ctx, c) {
  const b = c.b; const ws = b.words; if (!ws.length) return;
  const per = c.S.script.captionWords ?? 6;
  let ai = 0; for (let i = 0; i < ws.length; i++) if (c.t >= ws[i].start - 0.04) ai = i;
  const gi = Math.floor(ai / per), from = gi * per, to = Math.min(ws.length, from + per);
  const words = ws.slice(from, to), active = Math.max(0, Math.min(words.length - 1, ai - from));
  const first = words[0], last = words[words.length - 1];
  const nextBeatStart = b.i + 1 < c.S.beats.length ? c.S.beats[b.i + 1].start : c.S.dur;
  const holdTo = Math.min(nextBeatStart - 0.08, last.end + 0.55);
  if (c.t < first.start - 0.12 || c.t > holdTo + 0.25) return;
  let a = Math.min(clamp((c.t - (first.start - 0.12)) / 0.12), clamp((holdTo + 0.2 - c.t) / 0.2)); if (a <= 0) return;
  const str = words.map((w) => w.word).join(' ');
  const maxW = W - SAFE.x * 2 - 88;
  const size = fit(ctx, str, maxW, 50, 600, 'Inter');
  ctx.save(); ctx.globalAlpha = a; ctx.font = `600 ${size}px Inter`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.letterSpacing = '0.5px';
  const total = ctx.measureText(str).width;
  const padX = 36, h = Math.round(size * 1.72), w = Math.min(W - SAFE.x * 2, total + padX * 2 + 12), x = W / 2 - w / 2, y = SAFE.bottom - h;
  plate(ctx, x, y, w, h, 12, 'rgba(4,10,20,0.68)', 'rgba(120,170,205,0.16)');
  let tx = W / 2 - total / 2;
  for (let i = 0; i < words.length; i++) {
    const on = i === active; ctx.fillStyle = on ? ZC.cyan : 'rgba(242,247,252,0.9)';
    ctx.fillText(words[i].word, tx, y + h / 2 + 2);
    tx += ctx.measureText(words[i].word + ' ').width;
  }
  ctx.restore();
}

function chapterAt(c) {
  const S = c.S, b = c.b, i = b.i; if (i + 1 >= S.beats.length) return null;
  const next = S.beats[i + 1]; if (next.raw.chapter === b.raw.chapter) return null;
  const gap = next.start - b.end; if (gap < 1.2) return null;
  const t0 = b.end + 0.28, t1 = next.start - 0.12;
  if (c.t < t0 || c.t > t1) return null;
  return { ch: S.script.chapters[next.raw.chapter], t0, t1 };
}
function drawChapter(ctx, c, ch) {
  const a = Math.min(smooth(clamp((c.t - ch.t0) / 0.3)), smooth(clamp((ch.t1 - c.t) / 0.28))); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  // soft dark wash so the one text idea is clear on any picture
  const g = ctx.createRadialGradient(W / 2, H * 0.46, 60, W / 2, H * 0.46, 760); g.addColorStop(0, 'rgba(3,8,16,0.86)'); g.addColorStop(0.7, 'rgba(3,8,16,0.6)'); g.addColorStop(1, 'rgba(3,8,16,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const dy = (1 - smooth(clamp((c.t - ch.t0) / 0.45))) * 14;
  ctx.fillStyle = ZC.cyan; ctx.font = '700 46px Oswald'; ctx.letterSpacing = '14px'; ctx.fillText('CHAPTER ' + ch.ch.n, W / 2 + 7, H * 0.42 + dy);
  ctx.fillStyle = ZC.cyan; ctx.fillRect(W / 2 - 60, H * 0.42 + 40 + dy, 120, 4);
  ctx.fillStyle = ZC.white; const size = fit(ctx, ch.ch.title, W - 320, 82, 700, 'Oswald'); ctx.font = `700 ${size}px Oswald`; ctx.letterSpacing = '2px'; ctx.fillText(ch.ch.title, W / 2 + 1, H * 0.42 + 112 + dy);
  ctx.restore();
}

function sourceWindow(c) {
  const src = c.S.script.source; if (!src) return null;
  const b0 = c.S.beats[(src.beats[0] - 1)], b1 = c.S.beats[(src.beats[1] - 1)]; if (!b0 || !b1) return null;
  return [b0.start + 0.05, Math.min(c.S.dur - 0.5, b1.end + 0.4)];
}
function drawSource(ctx, c, tw) {
  if (c.t < tw[0] || c.t > tw[1]) return;
  const a = Math.min(smooth(clamp((c.t - tw[0]) / 0.35)), smooth(clamp((tw[1] - c.t) / 0.3))); if (a <= 0) return;
  const src = c.S.script.source;
  ctx.save(); ctx.globalAlpha = a;
  const w = 1460, h = 196, x = W / 2 - w / 2, y = SAFE.bottom - h - (1 - smooth(clamp((c.t - tw[0]) / 0.45))) * 16;
  plate(ctx, x, y, w, h, 16, 'rgba(4,10,20,0.88)', 'rgba(39,211,242,0.55)');
  ctx.fillStyle = ZC.cyan; ctx.fillRect(x, y + 22, 7, h - 44);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = ZC.cyan; ctx.font = '700 26px Oswald'; ctx.letterSpacing = '5px'; ctx.fillText('SOURCE', x + 44, y + 46);
  ctx.fillStyle = ZC.white; ctx.font = '600 44px Oswald'; ctx.letterSpacing = '0.5px'; ctx.fillText(src.name, x + 44, y + 100);
  ctx.fillStyle = ZC.cyan2; ctx.font = '500 32px Inter'; ctx.letterSpacing = '0px'; ctx.fillText(src.url, x + 44, y + 154);
  ctx.restore();
}

function endWindow(c) { return c.S.beats[c.S.beats.length - 1].end + 0.5; }
function drawEnd(ctx, c) {
  const t0 = endWindow(c); if (c.t < t0) return;
  const a = smooth(clamp((c.t - t0) / 0.55)); const e = c.S.script.endcard;
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(4,9,18,0.9)'); g.addColorStop(0.5, 'rgba(4,9,18,0.82)'); g.addColorStop(1, 'rgba(4,9,18,0.94)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = ZC.dim; ctx.font = '700 34px Oswald'; ctx.letterSpacing = '16px'; ctx.fillText('ZERO SHOT', W / 2 + 8, H * 0.33);
  ctx.fillStyle = ZC.cyan; ctx.font = '700 40px Oswald'; ctx.letterSpacing = '10px'; ctx.fillText(e.kicker, W / 2 + 5, H * 0.42);
  ctx.fillStyle = ZC.cyan; ctx.fillRect(W / 2 - 70, H * 0.42 + 38, 140, 4);
  ctx.fillStyle = ZC.white; ctx.font = '800 108px Oswald'; ctx.letterSpacing = '2px'; ctx.fillText(e.title, W / 2 + 1, H * 0.54);
  ctx.fillStyle = '#c3d4e2'; ctx.font = '500 42px Inter'; ctx.letterSpacing = '0.5px'; ctx.fillText(e.sub, W / 2, H * 0.655);
  ctx.restore();
}

// faint animated film grain + vignette so the picture breathes like a hand-finished film
let grainTiles = null;
function grain(ctx, c) {
  if (!grainTiles) { grainTiles = []; for (let k = 0; k < 3; k++) { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270; const x = cv.getContext('2d'); const im = x.createImageData(480, 270); const R = rng(100 + k * 7); for (let i = 0; i < im.data.length; i += 4) { const v = R() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); grainTiles.push(cv); } }
  const fi = Math.floor(c.t * 24); const tile = grainTiles[fi % 3];
  ctx.save(); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay'; const ox = ((fi * 37) % 23) - 11, oy = ((fi * 53) % 17) - 8;
  ctx.drawImage(tile, ox, oy, W + 24, H + 16); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.42, W / 2, H * 0.5, H * 1.02); v.addColorStop(0, 'rgba(2,5,12,0)'); v.addColorStop(1, 'rgba(2,5,12,0.42)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // top and bottom cinema shade (very light)
  const tg = ctx.createLinearGradient(0, 0, 0, 110); tg.addColorStop(0, 'rgba(2,6,12,0.34)'); tg.addColorStop(1, 'rgba(2,6,12,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 110);
}

export function drawOverlay(ctx, c) {
  ctx.setTransform(c.DPR, 0, 0, c.DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const S = c.S; let textAlpha = 1;
  const tw = sourceWindow(c), ew = endWindow(c);
  const inSource = tw && c.t >= tw[0] - 0.1 && c.t <= tw[1] + 0.1;
  const ch = chapterAt(c);
  grain(ctx, c);
  if (c.t >= ew - 0.35) { drawEnd(ctx, c); }
  else if (ch) { drawChapter(ctx, c, ch); }
  else if (inSource) { drawSource(ctx, c, tw); }
  else { drawCaption(ctx, c); }
}
export const overlayMeta = { W, H };
