// player3d.js — the 3D side of the flat engine.
//
// Same clock, same captions, same ffmpeg path as player.js; the picture is a three.js scene instead of a
// canvas drawing. A skin owns the set: it builds meshes for a shot (`build`) and moves them (`update`),
// and draws its own type on the overlay canvas.
//
//   story.json:  "view": "3d", "skin": "stick3d" | "arena3d" | "diorama3d"

import * as THREE from 'three';
import './look.js';
import { txt, measureT, fitSize, clamp, smooth } from './draw2d.js';
import stick3d from './skins3d/stick3d.js';
import arena3d from './skins3d/arena3d.js';
import diorama3d from './skins3d/diorama3d.js';
import parliament3d from './skins3d/parliament3d.js';
import tally3d from './skins3d/tally3d.js';

const W = 1080, H = 1920;
// physical pixels per logical pixel: 1 for 1080p, 2 for 4K (2160x3840). The scene and the overlay
// stay authored in 1080x1920, so a channel skin draws one set of coordinates at any output size.
const QS = new URLSearchParams(location.search);
const DPR = Math.max(0.25, Math.round(Number(QS.get('scale') || 1) * 1000) / 1000);
// the 3D scene may be drawn at a lower internal resolution than the 4K overlay (software GL is costly)
const GLR = Math.max(0.25, Math.round(DPR * (Number(QS.get('gl') || 1) || 1) * 1000) / 1000);
const LY = { top: 120, artTop: 262, artBot: 1462, capTop: 1502, capBot: 1772, foot: 1846 };
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const SKINS = { stick3d, arena3d, diorama3d, parliament3d, tally3d };

const gl = document.getElementById('gl');
const ui = document.getElementById('ui');
gl.width = Math.round(W * GLR); gl.height = Math.round(H * GLR);
ui.width = Math.round(W * DPR); ui.height = Math.round(H * DPR);
document.getElementById('wrap').style.transform = `scale(${DPR})`;
const uctx = ui.getContext('2d');
// MSAA is cheap at 1080p and very costly at 4K in software GL; 4K pixels hide the stair-steps anyway
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: GLR < 1.5, preserveDrawingBuffer: true, alpha: false });
renderer.setPixelRatio(1);
renderer.setSize(Math.round(W * GLR), Math.round(H * GLR), false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
// the house look, 3D side: a filmic highlight rolloff instead of clipped whites (same in every set)
renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 400);
camera.position.set(0, 1.6, 9);
const world = new THREE.Group();
scene.add(world);
const clock = { t0: 0 };

let S = null, skin = null, curKey = '', shotsBuilt = 0;

// ---------------------------------------------------------------- timing (same rules as player.js)
function buildState(script, timing) {
  const fps = script.fps ?? 30;
  const lines = timing?.lines ?? null;
  const beats = (script.beats ?? []).map((b, i) => {
    const L = lines?.[i] ?? null, line = b.line ?? '', ws = line.split(/\s+/).filter(Boolean);
    const words = L?.words?.length ? L.words : ws.map((w, k) => ({ word: w, start: (L?.start ?? i * (ws.length / 2.8 + 0.35)) + k / 2.9, end: (L?.start ?? i * (ws.length / 2.8 + 0.35)) + (k + 1) / 2.9 }));
    const start = L?.start ?? (i ? (lines?.[i - 1]?.end ?? 0) + 0.3 : 0), end = L?.end ?? start + Math.max(1.6, ws.length / 2.8);
    return { i, line, start, end, words, said: words.map((w) => w.start - start), raw: b };
  });
  beats.forEach((b, i) => { b.stop = i + 1 < beats.length ? beats[i + 1].start : b.end + (script.tail ?? 1.1); });
  beats.forEach((b) => {
    const raw = Array.isArray(b.raw.shots) && b.raw.shots.length ? b.raw.shots : [{ on: 0 }];
    let last = b.start;
    const shots = raw.map((sh) => {
      const { on, ...p } = sh;
      let t0 = b.start;
      if (typeof on === 'number') t0 = b.start + on;
      else if (typeof on === 'string' && on) {
        const want = norm(on), hit = b.words.find((w) => norm(w.word) === want && w.start >= last - 0.001);
        t0 = hit ? hit.start : last + 0.7;
      }
      t0 = Math.max(last, Math.min(t0, b.stop - 0.25)); last = t0;
      return { t0, art: p.art ?? b.raw.art, p: { ...b.raw, ...p } };
    });
    shots.forEach((sh, j) => { sh.t1 = j + 1 < shots.length ? shots[j + 1].t0 : b.stop; sh.j = j; });
    b.shots = shots;
  });
  const words = [];
  beats.forEach((b) => b.words.forEach((w) => words.push({ ...w, line: b.i })));
  return { script, fps, beats, words, dur: beats.length ? beats[beats.length - 1].stop : 3 };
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

// ---------------------------------------------------------------- draw
function clearWorld() {
  for (let i = world.children.length - 1; i >= 0; i--) {
    const o = world.children[i];
    world.remove(o);
    o.traverse?.((n) => { if (n.geometry) n.geometry.dispose?.(); });
  }
}

function draw(t) {
  const a = at(t);
  if (!a) return;
  const key = `${a.b.i}:${a.sh.j}`;
  if (key !== curKey) {
    clearWorld();
    curKey = key;
    shotsBuilt++;
    skin.build(shotArg(a, t));
  }
  const ca = shotArg(a, t);
  skin.update(ca);
  // the look's camera layer goes on after the skin has posed the camera, so every set gets it
  window.LOOK?.lens(camera, ca);
  renderer.render(scene, camera);
  drawOverlay(ca);
}

// one object shape for every skin: shot, beat, local clock, props, and the renderer's own bits
function shotArg(a, t) {
  const k = clamp((t - a.sh.t0) / Math.max(0.001, a.sh.t1 - a.sh.t0));
  return { ...a, shot: a.sh, beat: a.b, t, k, local: t - a.sh.t0, dur: a.sh.t1 - a.sh.t0, p: a.sh.p, S, THREE, world, camera, scene, renderer, W, H, LY };
}

function drawOverlay(c) {
  uctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  uctx.clearRect(0, 0, W, H);
  skin.overlay?.(uctx, c);
  drawCaptions(uctx, c);
  skin.frame?.(uctx, c);
  window.LOOK?.finish(uctx, c);
}

function drawCaptions(ctx, c) {
  const mode = S.script.captions ?? 'karaoke';
  if (!mode) return;
  const ws = c.b.words; if (!ws.length) return;
  let ai = 0; for (let i = 0; i < ws.length; i++) if (c.t >= ws[i].start - 0.02) ai = i;
  const per = S.script.captionWords ?? 4, gi = Math.floor(ai / per), from = gi * per, to = Math.min(ws.length, from + per);
  skin.captions ? skin.captions(ctx, { ...c, group: ws.slice(from, to), active: ai - from }) : defaultCaptions(ctx, { ...c, group: ws.slice(from, to), active: ai - from });
}

function defaultCaptions(ctx, c) {
  const cap = skin.cap ?? { f: 'Archivo', s: 62, c: '#111', on: '#ffd23f', band: 'rgba(255,255,255,0.9)' };
  const y = LY.capTop + 68, words = c.group;
  if (!words.length) return;
  const str = words.map((w) => w.word).join(' ');
  const s = fitSize(ctx, str, W - 170, cap.s, cap.f, cap.weight ?? '900');
  const total = measureT(ctx, str, s, cap.f, 1, cap.weight ?? '900');
  if (cap.band) { ctx.save(); ctx.fillStyle = cap.band; ctx.fillRect(44, y - 52, W - 88, 104); ctx.restore(); }
  ctx.save(); ctx.font = `${cap.weight ?? '900'} ${s}px ${cap.f}`; ctx.letterSpacing = '1px'; ctx.textBaseline = 'middle';
  let x = W / 2 - total / 2;
  for (const w of words) {
    const on = w === words[c.active];
    txt(ctx, w.word, x, y + 1, { f: cap.f, s, c: on ? cap.on : cap.dim ?? 'rgba(20,20,20,0.5)', weight: cap.weight ?? '900', track: 1 });
    x += ctx.measureText(w.word + ' ').width;
  }
  ctx.restore();
}

// ---------------------------------------------------------------- boot
async function boot() {
  const q = new URLSearchParams(location.search);
  const dir = q.get('channel') ?? 'channels/sticklabs';
  const story = q.get('story') ?? 'story.json';
  let script, timing = null;
  try {
    script = await (await fetch(`../../${dir}/${story}`)).json();
    timing = await (await fetch(`../../${dir}/voice/timing.json`)).json();
  } catch (e) { window.FAILED = `FAIL: could not load ${dir}/${story} (${e.message})`; return; }
  await Promise.all(['Anton', 'Archivo', 'Bebas', 'Oswald', 'Inter'].map((f) => document.fonts.load(`100px ${f}`).catch(() => {})));
  await document.fonts.ready;
  S = buildState(script, timing);
  skin = SKINS[script.skin];
  if (!skin) { window.FAILED = `FAIL: no 3d skin "${script.skin}" (have: ${Object.keys(SKINS).join(', ')})`; return; }
  skin.init?.({ THREE, scene, camera, renderer, world, W, H, S, clock });
  draw(0);
  window.DUR = S.dur; window.FPS = S.fps;
  window.BEATS = S.beats.map((b) => ({ index: b.i, start: b.start, dur: b.stop - b.start, line: b.line, shots: b.shots.length }));
  window.FRAME = true;
  window.READY = true;
  if (q.has('play')) { const t0 = performance.now(); const loop = () => { draw(((performance.now() - t0) / 1000) % S.dur); requestAnimationFrame(loop); }; loop(); }
}

window.frame = (t) => { draw(t); return true; };
// fast path for video runs: composite the GL canvas and the overlay in-page and hand back JPEG bytes,
// which avoids a slow 4K browser-compositor screenshot for every frame
let grabCv = null, grabCtx = null;
window.grab = (t, q = 0.95) => {
  const t0 = performance.now(); draw(t); const t1 = performance.now();
  if (!grabCv) { grabCv = document.createElement('canvas'); grabCv.width = ui.width; grabCv.height = ui.height; grabCtx = grabCv.getContext('2d', { alpha: false }); }
  grabCtx.drawImage(gl, 0, 0, grabCv.width, grabCv.height); const t2 = performance.now(); grabCtx.drawImage(ui, 0, 0);
  const out = grabCv.toDataURL('image/jpeg', q).slice(23);
  window.PROF = { draw: Math.round(t1 - t0), comp: Math.round(t2 - t1), enc: Math.round(performance.now() - t2) };
  return out;
};
window.info = () => ({ dur: S?.dur, shotsBuilt, skin: skin?.name });
boot();
