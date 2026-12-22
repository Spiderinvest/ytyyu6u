// player.js — Zero Shot's 16:9 three.js player: one beat = one set + camera, timed by voice/timing.json.
// The 3D scene is drawn at the GL size (software GL is costly); captions and cards are drawn at the overlay size.
import * as THREE from 'three';
import { artsA, updateA, drawMonitor } from './zsSetsA.js';
import { artsB, updateB } from './zsSetsB.js';
import { artsC, updateC } from './zsSetsC.js';
import { drawOverlay } from './zsOverlay.js';

const W = 1920, H = 1080;
const QS = new URLSearchParams(location.search);
const GLW = Math.max(320, Number(QS.get('glw') || 960)), GLH = Math.round(GLW * 9 / 16);
const OW = Math.max(640, Number(QS.get('ow') || 1920)), OH = Math.round(OW * 9 / 16);
const DPR = OW / W;
const ARTS = { ...artsA, ...artsB, ...artsC };
const ALIAS = { phoneFeed: ['phone', 'screenKind', 'feed'], phoneVideo: ['phone', 'screenKind', 'video'], phoneProfile: ['phone', 'screenKind', 'profile'], phoneHub: ['phone', 'screenKind', 'hub'], phoneGate: ['phone', 'screenKind', 'gate'], scopeQ: ['scopePath'] };
const UPDATE_ART = { couch: updateA, phone: updateA, desk: updateA, scopeCards: updateA, scopePath: updateA, scopeGate: updateA, evidenceDesk: updateB, chain: updateB, age14: updateB, feedWall: updateB, algo: updateB, funnel: updateB, party: updateC, scale: updateC, parentHome: updateC, finalDesk: updateC, brightRoom: updateC, endRoom: updateC };

const gl = document.getElementById('gl'); gl.width = GLW; gl.height = GLH;
const ui = document.getElementById('ui'); ui.width = OW; ui.height = OH;
document.getElementById('wrap').style.transform = `scale(${OW / W})`;
const uctx = ui.getContext('2d');
const comp = document.createElement('canvas'); comp.width = OW; comp.height = OH; const cctx = comp.getContext('2d', { alpha: false });
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1); renderer.setSize(GLW, GLH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#050a13'); scene.fog = new THREE.Fog(new THREE.Color('#050a13'), 12, 46);
const camera = new THREE.PerspectiveCamera(33, W / H, 0.1, 120); camera.position.set(0, 1.6, 8);
const world = new THREE.Group(); scene.add(world);
let Lhemi, Lkey, Lrim;
let S = null, curKey = '', shotsBuilt = 0;

function norm(w) { return String(w).toLowerCase().replace(/[^a-z0-9']/g, ''); }
function buildState(script, timing) {
  const fps = script.fps ?? 24; const lines = timing?.lines ?? null;
  const beats = (script.beats ?? []).map((b, i) => {
    const L = lines?.[i] ?? null, line = b.line ?? '', ws = line.split(/\s+/).filter(Boolean);
    const words = L?.words?.length ? L.words : ws.map((w, k) => ({ word: w, start: (L?.start ?? i * 2) + k * 0.3, end: (L?.start ?? i * 2) + (k + 1) * 0.3 }));
    const start = L?.start ?? (i ? (lines?.[i - 1]?.end ?? 0) + 0.4 : 0), end = L?.end ?? start + 2.0;
    return { i, line, start, end, words, raw: b };
  });
  beats.forEach((b, i) => { b.stop = i + 1 < beats.length ? beats[i + 1].start : b.end + (script.tail ?? 2.0); });
  beats.forEach((b) => { b.shots = [{ t0: b.start, t1: b.stop, j: 0, art: b.raw.art, p: b.raw }]; });
  const words = []; beats.forEach((b) => b.words.forEach((w) => words.push({ ...w, line: b.i })));
  return { script, fps, beats, words, dur: beats.length ? beats[beats.length - 1].stop : 4 };
}

function clearWorld() {
  for (let i = world.children.length - 1; i >= 0; i--) {
    const o = world.children[i]; world.remove(o);
    o.traverse?.((n) => { if (n.geometry) n.geometry.dispose?.(); });
  }
  world.userData = {};
}
function at(t) { const B = S.beats; let lo = 0, hi = B.length - 1, i = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (B[m].start <= t + 1e-6) { i = m; lo = m + 1; } else hi = m - 1; } const b = B[i]; return { b, sh: b.shots[0], i }; }

function shotArg(a, t, extra = null) {
  const k = Math.max(0, Math.min(1, (t - a.sh.t0) / Math.max(0.001, a.sh.t1 - a.sh.t0)));
  return { ...a, shot: a.sh, beat: a.b, t, k, local: t - a.sh.t0, dur: a.sh.t1 - a.sh.t0, p: extra ? { ...a.sh.p, ...extra } : a.sh.p, S, THREE, world, camera, scene, renderer, W, H, DPR };
}
function draw(t) {
  const a = at(t); if (!a) return null;
  const key = `${a.b.i}`; const al = ALIAS[a.sh.art]; const art = al ? al[0] : a.sh.art; const extra = al && al[1] ? { [al[1]]: al[2] } : null;
  if (key !== curKey) { clearWorld(); curKey = key; shotsBuilt++; Lhemi.intensity = 0.62; Lkey.intensity = 0.95; Lrim.intensity = 0.5; ARTS[art]?.(shotArg(a, t, extra)); }
  const ca = shotArg(a, t, extra);
  UPDATE_ART[art]?.(ca);
  renderer.render(scene, camera);
  drawOverlay(uctx, ca);
  return ca;
}
function composite(q = 0.9) {
  cctx.imageSmoothingEnabled = true; cctx.imageSmoothingQuality = 'high';
  cctx.drawImage(gl, 0, 0, OW, OH); cctx.drawImage(ui, 0, 0);
  return comp.toDataURL('image/jpeg', q).slice(23);
}
window.grab = (t, q = 0.9) => { draw(t); return composite(q); };
window.grabBare = (t, q = 0.9) => { draw(t); uctx.clearRect(0, 0, OW, OH); return composite(q); };
window.frame = (t) => { draw(t); return true; };
// fast video path: push one JPEG frame straight to the local render server, wait for ffmpeg to take it
window.push = async (t, q = 0.88) => { draw(t); const b64 = composite(q); const r = await fetch('/frame', { method: 'POST', body: b64 }); if (!r.ok) throw new Error('frame rejected ' + r.status); return true; };

async function boot() {
  const dir = QS.get('channel'); const story = QS.get('story') || 'story.json';
  let script, timing = null;
  try { script = await (await fetch(`../../${dir}/${story}`)).json(); timing = await (await fetch(`../../${dir}/voice/timing.json`)).json(); }
  catch (e) { window.FAILED = `FAIL: could not load ${dir}/${story} (${e.message})`; return; }
  await Promise.all(['Anton', 'Archivo', 'Bebas', 'Oswald', 'Inter'].map((f) => document.fonts.load(`100px ${f}`).catch(() => {})));
  await document.fonts.ready;
  S = buildState(script, timing);
  Lhemi = new THREE.HemisphereLight(new THREE.Color('#b8dcf0'), new THREE.Color('#0a1524'), 0.62); scene.add(Lhemi);
  Lkey = new THREE.DirectionalLight(new THREE.Color('#e6f2fb'), 0.95); Lkey.position.set(-4.5, 8, 7); scene.add(Lkey);
  Lrim = new THREE.DirectionalLight(new THREE.Color('#27d3f2'), 0.5); Lrim.position.set(6, 4.5, -7); scene.add(Lrim);
  draw(0);
  window.DUR = S.dur; window.FPS = S.fps;
  window.BEATS = S.beats.map((b) => ({ index: b.i, start: b.start, end: b.end, stop: b.stop, art: b.raw.art, line: b.line }));
  window.READY = true;
}
boot();
