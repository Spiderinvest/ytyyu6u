// skins3d/parliament3d.js — HistoryCaps' 1834 Parliament fire, told as a hand-lit paper and card
// model: real three.js models of Westminster Hall, the old Palace, tally sticks, furnaces, workmen,
// firemen and a clerk, with one clean text idea at a time in the bottom safe area.
import * as THREE from 'three';
import { txt, fitSize, wrapText, clamp, rng } from '../draw2d.js';
import { artsA, updateA } from './parlArtsA.js';
import { artsB, updateB } from './parlArtsB.js';
import { artsC, updateC } from './parlArtsC.js';

const P = { ink: '#241f19', cream: '#f6efdd', red: '#a8342a', gold: '#ffcf6b', sub: '#7a6c55' };
const ARTS = { ...artsA, ...artsB, ...artsC };
const W = 1080, H = 1920;
// safe margins: 8% sides (86 px), 12% top and bottom (230 px). All type lives inside this slot.
const SLOT = { x: 92, w: 896, y: 1518, h: 112 };

function plate(ctx, x, y, w, h, r = 8) {
  ctx.save(); ctx.fillStyle = 'rgba(16,10,7,0.76)'; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  ctx.fill(); ctx.restore();
}

// the beat tag shows first on its own; captions only start when the tag has gone (one text idea at a time)
function tagWindow(c) {
  const p = c.p; if (!p.beat) return null;
  const last = c.S.beats[c.S.beats.length - 1];
  if (p.beatAt != null) { const t0 = p.beatAt; return [t0, Math.min(c.S.dur - 1.35, t0 + 3.36)]; }
  const t0 = c.shot.t0 + 0.06, t1 = Math.min(c.shot.t1 - 0.02, t0 + 1.25);
  return t1 > t0 + 0.3 ? [t0, t1] : null;
}

function drawTag(ctx, c, a) {
  const str = String(c.p.beat);
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '600 44px Oswald'; ctx.letterSpacing = '2px';
  const tw = ctx.measureText(str).width, h = 80, w = Math.min(SLOT.w, tw + 96), x = 540 - w / 2, y = SLOT.y + (SLOT.h - h) / 2;
  plate(ctx, x, y, w, h, 6);
  ctx.fillStyle = P.red; ctx.fillRect(x + 26, y + 22, 5, h - 44);
  const s = Math.min(44, fitSize(ctx, str, w - 104, 44, 'Oswald', '600'));
  txt(ctx, str, 540 + 6, y + h / 2 + 2, { f: 'Oswald', s, c: P.cream, a: 'center', b: 'middle', weight: '600', track: 2 });
  ctx.restore();
}

function drawKaraoke(ctx, c) {
  const ws = c.b.words; if (!ws.length) return;
  const lastEnd = c.S.beats[c.S.beats.length - 1].end;
  const a = c.t > lastEnd ? clamp(1 - (c.t - lastEnd) / 0.3) : 1;
  if (a <= 0) return;
  let ai = 0; for (let i = 0; i < ws.length; i++) if (c.t >= ws[i].start - 0.02) ai = i;
  const per = c.S.script.captionWords ?? 5, gi = Math.floor(ai / per), from = gi * per, to = Math.min(ws.length, from + per);
  const words = ws.slice(from, to), active = ai - from; if (!words.length) return;
  const str = words.map((w) => w.word).join(' ');
  ctx.save(); ctx.globalAlpha = a;
  const s = fitSize(ctx, str, SLOT.w - 72, 58, 'Oswald', '600');
  ctx.font = `600 ${s}px Oswald`; ctx.letterSpacing = '1px';
  const total = ctx.measureText(str).width, w = Math.min(SLOT.w, total + 76), x = 540 - w / 2, y = SLOT.y;
  plate(ctx, x, y, w, SLOT.h, 8);
  let tx = 540 - total / 2;
  for (const word of words) {
    const on = word === words[active];
    txt(ctx, word.word, tx, SLOT.y + SLOT.h / 2 + 2, { f: 'Oswald', s, c: on ? P.gold : 'rgba(246,239,221,0.62)', weight: '600', track: 1 });
    tx += ctx.measureText(word.word + ' ').width;
  }
  ctx.restore();
}

// the comment line: one small plain text card after the last word, inside the safe area
function drawComment(ctx, c) {
  const p = c.p; if (!p.comment) return;
  const last = c.S.beats[c.S.beats.length - 1];
  const start = last.end + 0.42, dt = c.t - start; if (dt <= 0) return;
  const a = Math.min(clamp(dt / 0.32), clamp((c.S.dur - c.t) / 0.3)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const x = 140, y = 1304, w = 800, h = 170;
  ctx.fillStyle = 'rgba(246,239,221,0.97)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.red; ctx.fillRect(x, y, w, 6);
  ctx.strokeStyle = 'rgba(36,31,25,0.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.75, y + 6.75, w - 1.5, h - 7.5);
  txt(ctx, 'YOUR VIEW', x + 30, y + 42, { f: 'Oswald', s: 26, c: P.red, weight: '600', track: 4 });
  const lines = wrapText(ctx, p.comment, w - 64, 37, 'Oswald', '500');
  lines.forEach((l, i) => txt(ctx, l, x + 30, y + 80 + i * 45, { f: 'Oswald', s: 37, c: P.ink, weight: '500', b: 'top' }));
  ctx.restore();
}

export default {
  name: 'parliament3d',
  init({ THREE: T, scene }) {
    scene.background = new THREE.Color('#160f0c');
    scene.fog = new THREE.Fog(new THREE.Color('#160f0c'), 22, 70);
    const hemi = new THREE.HemisphereLight(new THREE.Color('#ffe4c2'), new THREE.Color('#2a1c14'), 0.55); scene.add(hemi);
    const key = new THREE.DirectionalLight(new THREE.Color('#ffe7c4'), 0.95); key.position.set(-7, 11, 9); scene.add(key);
    const rim = new THREE.DirectionalLight(new THREE.Color('#ffd4a8'), 0.4); rim.position.set(8, 5, -9); scene.add(rim);
    scene.userData.lights = { hemi, key, rim };
  },
  build(c) {
    c.world.userData = {};
    const art = ARTS[c.shot.art];
    if (art) art(c);
    const L = c.scene.userData.lights;
    if (L) {
      const a = c.shot.art === 'tallySticks' ? [0.95, 1.3, 0.45] : c.shot.art === 'housekeeping' ? [0.4, 0.6, 0.2] : [0.52, 0.9, 0.38];
      L.hemi.intensity = a[0]; L.key.intensity = a[1]; L.rim.intensity = a[2];
    }
  },
  update(c) {
    if (!c.world.userData.kind) return;
    updateA(c); updateB(c); updateC(c);
  },
  overlay(ctx, c) {
    ctx.save();
    // a soft dark foot so the one text element always stays readable; no masthead, no footer, no HUD
    const botG = ctx.createLinearGradient(0, 1320, 0, H);
    botG.addColorStop(0, 'rgba(8,5,4,0)'); botG.addColorStop(1, 'rgba(8,5,4,0.55)');
    ctx.fillStyle = botG; ctx.fillRect(0, 1320, W, H - 1320);
    ctx.restore();
    const tw = tagWindow(c);
    if (tw && c.t >= tw[0] && c.t <= tw[1]) {
      const a = Math.min(clamp((c.t - tw[0]) / 0.26), clamp((tw[1] - c.t) / 0.3));
      if (a > 0) drawTag(ctx, c, a);
      return;
    }
    if (c.p.comment) { drawComment(ctx, c); return; }
    drawKaraoke(ctx, c);
  },
  frame(ctx) {
    ctx.save();
    // fine paper grain: static, like the card stock of the model
    const R = rng(3); ctx.globalAlpha = 0.03;
    for (let i = 0; i < 1600; i++) { ctx.fillStyle = R() > 0.5 ? '#000' : '#fff'; ctx.fillRect(R() * W, R() * H, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(W / 2, H * 0.47, H * 0.42, W / 2, H * 0.5, H * 0.86);
    g.addColorStop(0, 'rgba(20,12,8,0)'); g.addColorStop(1, 'rgba(20,12,8,0.22)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
};
