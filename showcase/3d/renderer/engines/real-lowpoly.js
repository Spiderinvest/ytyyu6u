// real-lowpoly.js — the real LOW-POLY-VIDEOS engine adapter for the Renderer page.
// Every frame is built with the pack's own kit (makeContext, G primitives, P props,
// tex textures, person rigs, cam moves) and drawn with the pack's own renderer
// (EffectComposer + GTAO + UnrealBloom + OutputPass + BAYER dither) from
// ./real/lowpoly/renderer.js. Models that the pack does not have come from the model
// library (built from engine primitives, saved, reused).

import * as THREE from 'three';
import { analyzeStory } from '../engine-models/story-plan.js';
import { ensureModels, getModelSpec } from '../engine-models/model-library.js';
import { makeContext } from './real/lowpoly/kit.js';
import { renderFrame } from './real/lowpoly/renderer.js';

const ENGINE_ID = 'lowpoly-videos';
const FPS = 30;
const RW = 540;
const RH = 960;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth01 = (x) => {
  x = clamp01(x);
  return x * x * (3 - 2 * x);
};
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);

// ---------------------------------------------------------------- kit helpers
// Flat terrain + the kit's own sky/fog/sun/environment. A low segment count keeps the
// software WebGL renderer fast enough to paint a full 2-minute story in real time.
function ground(ctx, light = 'day', dirt = false) {
  const sun = ctx.setLight(light, { focus: [0, 0, 0], shadowSpan: 22 });
  if (sun) {
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 140 });
    sun.shadow.camera.updateProjectionMatrix();
  }
  const tex = dirt ? ctx.tex.dirt() : ctx.tex.grass();
  ctx.terrain({ size: 260, seg: 20, height: () => 0, texture: tex, repeat: 55, rough: 0.95 });
  // The pack's post-processing look (bloom + output + BAYER dither); AO is turned off
  // only because this VM has no GPU and AO would slow every frame down.
  ctx.post.ao = 0;
  ctx.post.bloom = 0.34;
  ctx.post.bloomThreshold = 1.0;
  return sun;
}

function put(ctx, obj, x = 0, y = 0, z = 0, ry = 0, s = 1) {
  obj.position.set(x, y, z);
  obj.rotation.y = ry;
  if (s !== 1) obj.scale.setScalar(s);
  ctx.add(obj);
  return obj;
}

function personAt(ctx, x, z, opts = {}, ry = 0) {
  const p = ctx.person(opts);
  p.position.set(x, 0, z);
  p.rotation.y = ry;
  ctx.add(p);
  return p;
}

function scatterTrees(ctx, n, seedShift = 0, kind = 'oak', minR = 5, maxR = 13, hMin = 5, hMax = 8) {
  for (let i = 0; i < n; i++) {
    const a = ((i + seedShift) / n) * Math.PI * 2 + 0.6;
    const rr = lerp(minR, maxR, ((i * 37 + seedShift * 11) % 100) / 100);
    const x = Math.cos(a) * rr;
    const z = Math.sin(a) * rr - 2.5;
    if (Math.abs(x) < 2.2 && z > -3) continue;
    const h = lerp(hMin, hMax, ((i * 53 + 7) % 100) / 100);
    put(ctx, ctx.P.tree({ kind, h }), x, 0, z);
  }
}

function scatterBushes(ctx, n, radius = 6) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + 0.8;
    put(ctx, ctx.P.bush({ s: 0.9 + (i % 3) * 0.25 }), Math.cos(a) * radius, 0, Math.sin(a) * radius - 2);
  }
}

function roadAt(ctx, z = -6, len = 130, w = 8, ry = 0) {
  const r = ctx.P.road({ len, w });
  r.position.set(0, 0.02, z);
  r.rotation.y = ry;
  ctx.add(r);
  return r;
}

function labelTexture(text, w, h, bg, fg, size) {
  const W = 512;
  const H = Math.max(64, Math.round((512 * h) / Math.max(w, 0.1)));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const lines = String(text).split('\n');
  let px = Math.max(16, Math.round((size ? size * 2.6 : Math.min(H * 0.52, W * 0.7))));
  const fits = () => {
    g.font = `900 ${px}px sans-serif`;
    return lines.every((l) => g.measureText(l).width <= W * 0.86) && lines.length * px * 1.12 <= H * 0.88;
  };
  while (!fits() && px > 10) px -= 2;
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 ${px}px sans-serif`;
  lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.12));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Build a saved model spec with the kit's own G primitives (box, cyl, ball, cone, plane).
function buildModel(ctx, spec) {
  const group = new THREE.Group();
  const parts = {};
  for (const p of spec.parts) {
    const matOpts = {};
    if (p.rough !== undefined) matOpts.rough = p.rough;
    if (p.metal !== undefined) matOpts.metal = p.metal;
    if (p.emit !== undefined) {
      matOpts.emit = p.emit;
      matOpts.emitColor = p.emitColor ?? '#ffffff';
    }
    let o = null;
    if (p.shape === 'box') o = ctx.G.box(p.w, p.h, p.d, ctx.mat(p.color, matOpts), null);
    else if (p.shape === 'cyl') o = ctx.G.cyl(p.rt, p.rb, p.h, ctx.mat(p.color, matOpts), null, p.seg || 14);
    else if (p.shape === 'ball') {
      o = ctx.G.ball(p.r, ctx.mat(p.color, matOpts), null, p.seg || 16);
      if (p.scale) o.scale.set(p.scale[0], p.scale[1], p.scale[2]);
    } else if (p.shape === 'cone') o = ctx.G.cone(p.r, p.h, ctx.mat(p.color, matOpts), null, p.seg || 12);
    else if (p.shape === 'sign') {
      const t = labelTexture(p.text, p.w, p.h, p.bg || '#111', p.fg || '#fff', p.size);
      o = ctx.G.plane(p.w, p.h, ctx.mat(t, { rough: 0.5, emit: p.emit ?? 0.22, emitColor: '#ffffff' }), null);
    }
    if (!o) continue;
    o.position.set(...(p.pos || [0, 0, 0]));
    if (p.rot) {
      o.rotation.set(p.rot[0], p.rot[1], p.rot[2]);
      o.userData.baseRot = o.rotation.clone();
    }
    group.add(o);
    if (p.id) parts[p.id] = o;
  }
  group.userData.parts = parts;
  ctx.shadow(group);
  return group;
}

function modelAt(ctx, id, x, z, ry = 0, s = 1, y = 0) {
  const spec = getModelSpec(ENGINE_ID, id);
  const m = buildModel(ctx, spec);
  put(ctx, m, x, y, z, ry, s);
  m.userData.specId = id;
  return m;
}

function makeMayor(ctx, x, z, ry = 0) {
  const m = personAt(
    ctx,
    x,
    z,
    { skin: '#e7b18f', hair: '#c9c9d0', hairStyle: 'short', jacket: '#1f2a48', shirt: '#f4f1e8', pants: '#20242e', shoes: '#141416', hat: null },
    ry
  );
  const J = m.userData.J;
  const hat = new THREE.Group();
  hat.add(ctx.G.cyl(0.25, 0.25, 0.035, ctx.mat('#16161c', { rough: 0.45 }), [0, 0.245, 0], 18));
  hat.add(ctx.G.cyl(0.15, 0.16, 0.24, ctx.mat('#16161c', { rough: 0.45 }), [0, 0.38, 0], 18));
  hat.add(ctx.G.cyl(0.164, 0.164, 0.04, ctx.mat('#f2c230', { metal: 0.5, rough: 0.3 }), [0, 0.29, 0], 18));
  hat.position.set(0, 0.16, 0);
  J.head.add(hat);
  const sash = ctx.G.box(0.1, 0.62, 0.39, ctx.mat('#c43a2f', { rough: 0.55 }), [0, 0.3, 0]);
  sash.rotation.z = 0.62;
  J.spine.add(sash);
  const trim = ctx.G.box(0.425, 0.1, 0.4, ctx.mat('#f2c230', { metal: 0.45, rough: 0.3 }), [0, 0.15, 0]);
  trim.rotation.z = 0.62;
  J.spine.add(trim);
  const tash = ctx.G.box(0.17, 0.03, 0.03, ctx.mat('#e6e6e6', { rough: 0.6 }), [0, 0.075, 0.122]);
  J.head.add(tash);
  m.userData.mayor = { hat, sash, trim, tash };
  return m;
}

function animateToilet(model, t, amp = 0.5) {
  const p = model.userData.parts || {};
  const ph = t * 7;
  model.position.y = Math.abs(Math.sin(ph)) * 0.06;
  if (p.legL) p.legL.rotation.x = Math.sin(ph) * amp;
  if (p.legR) p.legR.rotation.x = -Math.sin(ph) * amp;
  if (p.lid) p.lid.rotation.x = -1.18 + Math.sin(t * 2.6) * 0.16;
  if (p.armL) p.armL.rotation.z = -0.85 + Math.sin(t * 3.0 + 0.4) * 0.42;
  if (p.armR) p.armR.rotation.z = 0.85 - Math.sin(t * 3.0) * 0.5;
  if (p.handL) p.handL.position.x = -1.22 + Math.sin(t * 3.0 + 0.4) * 0.14;
  if (p.handR) p.handR.position.x = 1.22 - Math.sin(t * 3.0) * 0.17;
  const blink = Math.sin(t * 2.7 + 0.8) > 0.96;
  if (p.eyeL) p.eyeL.scale.y = blink ? 0.12 : 1;
  if (p.eyeR) p.eyeR.scale.y = blink ? 0.12 : 1;
  if (p.pupilL) p.pupilL.visible = !blink;
  if (p.pupilR) p.pupilR.visible = !blink;
}

function waveArm(t, side = 'R', speed = 8, raise = 2.55) {
  const s = side === 'R' ? -1 : 1;
  return [-(raise + Math.sin(t * speed) * 0.22), 0, s * (0.38 + Math.sin(t * speed * 0.7) * 0.12), -0.25];
}

function lookAtPoint(camera, pos, look) {
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
}

function mix3(a, b, k) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}

function moveCam(ctx, p, from, to, fromLook, toLook, fov = 42) {
  const k = smooth01(p);
  ctx.cam.set(mix3(from, to, k), mix3(fromLook, toLook, k), fov);
}

const NARRATOR = { skin: '#e0a982', hair: '#2c1c12', hairStyle: 'short', jacket: '#31557a', shirt: '#e9e2d0', pants: '#2d3440', shoes: '#1c1a19' };

// ================================================================ scenes
// Each scene builder builds one shot from scratch with kit primitives and returns
// update(t, p): t = seconds into the shot, p = progress 0..1.

function sceneTown(ctx) {
  ground(ctx, 'day');
  roadAt(ctx, -5.5, 130, 8);
  const houses = [
    [-2.95, -4.6, '#e6dfc9', '#54362a', 3.4, 3.0, 2.7, '#3f5f43', 0.25],
    [3.0, -5.0, '#d9c7b0', '#7b3b34', 3.5, 3.1, 2.9, '#2f5d82', -0.27],
    [-4.3, -9.0, '#cfd9e2', '#4a4f5a', 3.8, 3.2, 4.0, '#7a3f2a', 0.32],
    [4.5, -9.6, '#ead8b8', '#5a3d2a', 3.8, 3.2, 4.2, '#386b46', -0.34],
  ];
  for (const [x, z, wall, roof, w, d, h, door, ry] of houses) put(ctx, ctx.P.house({ wall, roof, w, d, h, door, lit: h > 3.5 }), x, 0, z, ry);
  put(ctx, ctx.P.tree({ kind: 'oak', h: 6.2 }), -3.3, 0, -7.2);
  put(ctx, ctx.P.tree({ kind: 'oak', h: 6.8 }), 3.4, 0, -7.6);
  scatterTrees(ctx, 9, 2, 'oak', 9, 16, 5.5, 8.5);
  scatterBushes(ctx, 4, 5.5);
  put(ctx, ctx.P.sign({ text: 'BRAINROT TOWN', w: 4.2, h: 0.95, bg: '#1a5c34', fg: '#f4f1e4', post: true, height: 3.4 }), 0.5, 0, -2.8, -0.12);
  put(ctx, ctx.P.lampPost({ glow: '#ffcf85', h: 4.2 }), -3.2, 0, -2.4);
  put(ctx, ctx.P.fence({ len: 6, c: '#7a6248' }), -5.6, 0, -2.0, 0.1);
  const hero = personAt(ctx, -1.1, 1.0, NARRATOR, 0.2);
  return (t, p) => {
    hero.position.x = lerp(-1.4, 0.1, smooth01(p));
    hero.rotation.y = 0.18;
    hero.pose({ walk: t * 6, lookY: Math.sin(t * 1.3) * 0.3 });
    moveCam(ctx, p, [0.6, 2.3, 9.8], [-0.3, 2.05, 8.0], [0.25, 2.0, -1.5], [0.15, 1.8, -1.2], 48);
  };
}

function sceneTownNeighbors(ctx) {
  ground(ctx, 'day');
  roadAt(ctx, -5.5, 130, 8);
  put(ctx, ctx.P.house({ wall: '#e6dfc9', roof: '#54362a', w: 3.4, d: 3.0, h: 2.7, door: '#3f5f43' }), -2.85, 0, -5.0, 0.22);
  put(ctx, ctx.P.house({ wall: '#d9c7b0', roof: '#7b3b34', w: 3.5, d: 3.0, h: 2.9, door: '#2f5d82', lit: true }), 2.95, 0, -5.4, -0.25);
  put(ctx, ctx.P.tree({ kind: 'oak', h: 6.2 }), -3.4, 0, -8.0);
  put(ctx, ctx.P.tree({ kind: 'oak', h: 6.6 }), 3.5, 0, -8.4);
  scatterTrees(ctx, 8, 4, 'oak', 9, 16, 5.5, 8.5);
  scatterBushes(ctx, 4, 6.2);
  const outfits = [
    { jacket: '#d8433b', shirt: '#f4f1e4', pants: '#2e3440', hair: '#3a2416', skin: '#e6b596' },
    { jacket: '#2e9c6a', shirt: '#e8dfc6', pants: '#3b3f52', hair: '#161616', skin: '#b97d52', hairStyle: 'long' },
    { jacket: '#e39a2b', shirt: '#f4f1e4', pants: '#4a3f38', hair: '#d9c26a', skin: '#f0c9a6' },
  ];
  const n1 = personAt(ctx, -1.45, -0.3, { ...outfits[0], shoes: '#22201e' }, 0.25);
  const n2 = personAt(ctx, 0.0, -0.55, { ...outfits[1], shoes: '#2a2622' }, 0.05);
  const n3 = personAt(ctx, 1.45, -0.2, { ...outfits[2], shoes: '#1f1d1c' }, -0.3);
  n2.scale.setScalar(0.95);
  const hero = personAt(ctx, 2.0, 0.5, NARRATOR, -0.7);
  put(ctx, ctx.P.lampPost({ glow: '#ffcf85', h: 4.4 }), 3.4, 0, -1.6);
  const neighbours = [n1, n2, n3];
  return (t, p) => {
    neighbours.forEach((nb, i) => {
      nb.position.y = Math.abs(Math.sin(t * 7 + i * 1.2)) * 0.1;
      nb.pose({
        armL: waveArm(t + i * 0.3, 'L', 8 + i),
        armR: waveArm(t + i * 0.2, 'R', 8 + i),
        lookY: Math.sin(t * 2 + i) * 0.2,
        head: [-0.1, Math.sin(t * 2.2 + i) * 0.25, 0],
      });
      nb.rotation.y = 0.1 - i * 0.1 + Math.sin(t * 1.5 + i) * 0.06;
    });
    hero.pose({ armR: waveArm(t, 'R', 6, 2.2), lookY: Math.sin(t * 1.6) * 0.55, head: [0, Math.sin(t * 1.6) * 0.35, 0] });
    moveCam(ctx, p, [-0.5, 2.15, 8.0], [0.5, 2.05, 7.8], [lerp(-0.3, 0.45, p), 1.8, -0.5], [lerp(-0.1, 0.6, p), 1.75, -0.5], 46);
  };
}

function sceneCarLeave(ctx) {
  ground(ctx, 'day');
  roadAt(ctx, -4.0, 140, 8);
  scatterTrees(ctx, 8, 1, 'oak', 9, 16, 5.5, 8.5);
  scatterBushes(ctx, 3, 7);
  put(ctx, ctx.P.sign({ text: 'ROAD TRIP', w: 3.4, h: 0.8, bg: '#2f7de8', fg: '#fff', post: true, height: 3.0 }), -3.4, 0, -2.2, 0.25);
  const car = put(ctx, ctx.P.car({ c: '#b53a2c' }), 0.95, 0, -1.6, 0);
  const bag = modelAt(ctx, 'suitcase', -0.2, 0.4, 0, 0.9);
  const hero = personAt(ctx, -1.3, 0.8, NARRATOR, 1.1);
  return (t, p) => {
    const k = smooth01(p);
    hero.position.x = lerp(-1.5, -0.15, k);
    hero.position.z = lerp(1.0, 0.6, k);
    hero.rotation.y = lerp(1.1, 0.2, k);
    hero.pose({ walk: t * 7, lookY: Math.sin(t * 1.4) * 0.2 });
    const drive = smooth01((p - 0.28) / 0.72);
    car.position.z = lerp(-1.6, -10.5, drive);
    car.position.y = Math.abs(Math.sin(t * 13)) * 0.015;
    car.rotation.z = Math.sin(t * 9) * 0.01;
    if (p < 0.32) {
      bag.position.set(lerp(-0.55, 0.15, smooth01(p / 0.32)), Math.abs(Math.sin(t * 7)) * 0.05, 0.5);
      bag.rotation.z = Math.sin(t * 5) * 0.08;
    } else {
      bag.position.set(car.position.x + 0.1, 1.42, car.position.z - 0.2);
      bag.rotation.z = 0;
    }
    moveCam(ctx, p, [2.8, 2.35, 8.8], [1.5, 2.3, 8.2], [0.3, 1.6, -1.6], [0.7, 1.5, -3.6], 46);
  };
}

function sceneWelcomeSign(ctx) {
  ground(ctx, 'day');
  roadAt(ctx, -4.0, 140, 8);
  scatterTrees(ctx, 8, 6, 'oak', 9, 16, 5.5, 8.5);
  scatterBushes(ctx, 3, 6);
  const signM = modelAt(ctx, 'welcome-sign', -0.8, -2.2, 0.16, 0.75);
  const car = put(ctx, ctx.P.car({ c: '#b53a2c' }), 1.25, 0, 4.6, 0);
  const hero = personAt(ctx, 1.95, 0.9, NARRATOR, -0.5);
  return (t, p) => {
    car.position.z = lerp(4.4, 1.5, smooth01(p / 0.82));
    car.position.y = Math.abs(Math.sin(t * 14)) * 0.016;
    hero.pose({ lookY: -0.35 + Math.sin(t * 1.2) * 0.1, armR: [-0.55 - Math.sin(t * 2.4) * 0.2, 0, -0.2, -0.3], head: [-0.12, -0.2, 0] });
    signM.position.y = Math.sin(t * 1.6) * 0.015;
    moveCam(ctx, p, [0.8, 2.4, 10.6], [-0.5, 3.0, 8.4], [0.4, 2.0, -0.6], [-0.7, 2.9, -1.8], 46);
  };
}

function sceneForest(ctx) {
  ground(ctx, 'day');
  // dirt path
  const path = ctx.G.plane(3.2, 60, ctx.mat(ctx.tex.dirt(), { rough: 0.95 }), [0, 0.02, -10]);
  path.rotation.x = -Math.PI / 2;
  ctx.add(path);
  // lots of pines on both sides
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const z = 2.5 - i * 1.35;
    put(ctx, ctx.P.tree({ kind: 'pine', h: 6.4 + (i % 4) * 0.7 }), side * (3.0 + (i % 3) * 1.2), 0, z);
    put(ctx, ctx.P.tree({ kind: 'pine', h: 7.2 + (i % 3) * 0.8 }), side * (6.2 + (i % 4) * 1.0), 0, z - 0.7);
  }
  scatterBushes(ctx, 5, 3.6);
  put(ctx, ctx.P.rock({ s: 0.7 }), -2.3, 0, -1.0);
  put(ctx, ctx.P.rock({ s: 0.5 }), 2.5, 0, -2.6);
  const hero = personAt(ctx, 0, 1.2, NARRATOR, Math.PI);
  return (t, p) => {
    hero.position.z = lerp(2.3, -2.8, smooth01(p));
    hero.position.x = Math.sin(p * 5) * 0.35;
    hero.pose({ walk: t * 8, run: false, lookY: Math.sin(t * 2) * 0.4, head: [0.05, Math.sin(t * 1.8) * 0.3, 0] });
    moveCam(ctx, p, [2.9, 2.1, 7.2], [1.6, 2.2, 5.6], [0, 1.6, 0.2], [0, 1.5, -2.2], 44);
  };
}

function sceneGasStation(ctx) {
  ground(ctx, 'sunset', true);
  for (let i = 0; i < 7; i++) put(ctx, ctx.P.tree({ kind: 'pine', h: 7 + (i % 3) * 0.8 }), -8 + i * 2.7, 0, -10 - (i % 2) * 2.5);
  scatterBushes(ctx, 4, 7);
  const station = modelAt(ctx, 'gas-station', -1.4, -2.2, 0.12, 0.85);
  const toilet = modelAt(ctx, 'walking-toilet', 1.05, 0.5, 0, 1.0);
  const hero = personAt(ctx, -1.55, 2.2, NARRATOR, 0.35);
  put(ctx, ctx.P.lampPost({ glow: '#ffcf85', h: 4.2 }), 3.6, 0, -1.4);
  return (t, p) => {
    hero.position.z = lerp(2.9, 1.6, smooth01(p));
    hero.position.x = lerp(-1.9, -1.45, smooth01(p));
    hero.pose({ walk: t * 6, lookY: Math.sin(t * 1.5) * 0.2 });
    animateToilet(toilet, t, 0.42);
    toilet.rotation.y = 0.05 + Math.sin(t * 1.1) * 0.05;
    moveCam(ctx, p, [0.5, 2.2, 10.4], [-0.3, 2.45, 8.8], [0, 1.95, -0.4], [0, 2.1, -0.2], 44);
  };
}

function sceneToiletCashier(ctx) {
  ground(ctx, 'sunset', true);
  for (let i = 0; i < 7; i++) put(ctx, ctx.P.tree({ kind: 'pine', h: 7 + (i % 3) * 0.8 }), -9 + i * 3, 0, -11 - (i % 2) * 2.6);
  scatterBushes(ctx, 3, 8);
  modelAt(ctx, 'gas-station', -2.9, -3.1, 0.3, 0.8);
  put(ctx, ctx.P.sign({ text: 'FANUM TAX', w: 2.2, h: 0.55, bg: '#18191f', fg: '#ffd21f', post: true, height: 2.8 }), -1.5, 0, -2.0, 0.35);
  const toilet = modelAt(ctx, 'walking-toilet', 0, 0.3, 0, 1.04);
  const hero = personAt(ctx, 1.9, 1.7, NARRATOR, -0.42);
  put(ctx, ctx.P.lampPost({ glow: '#ffb656', h: 4.4 }), 3.4, 0, -1.4);
  return (t, p) => {
    animateToilet(toilet, t + 0.4, 0.5);
    toilet.rotation.y = Math.sin(t * 0.9) * 0.12;
    hero.pose({
      armR: [-0.95 - Math.sin(t * 4) * 0.25, 0, -0.25, -0.35],
      armL: [-0.45 - Math.sin(t * 3.2) * 0.2, 0, 0.25, -0.3],
      lookY: Math.sin(t * 1.2) * 0.12,
      head: [-0.08, Math.sin(t * 1.2) * 0.1, 0],
    });
    hero.position.y = Math.abs(Math.sin(t * 3.5)) * 0.03;
    // slow orbit around the toilet; keeps its face and the CASHIER tag in view
    const a = lerp(-0.5, 0.34, smooth01(p));
    const rad = lerp(9.4, 8.2, smooth01(p));
    ctx.cam.set([Math.sin(a) * rad, 2.2 + p * 0.3, Math.cos(a) * rad + 0.2], [0.05, 1.95, 0.35], 42);
  };
}

function sceneGateMayor(ctx) {
  ground(ctx, 'sunset');
  roadAt(ctx, -4.5, 130, 9);
  scatterTrees(ctx, 8, 3, 'oak', 11, 17, 5.5, 8);
  scatterBushes(ctx, 3, 8);
  const gate = modelAt(ctx, 'town-gate', 0, -2.1, 0, 0.8);
  const car = put(ctx, ctx.P.car({ c: '#b53a2c' }), -1.75, 0, 2.0, 0.42);
  const mayor = makeMayor(ctx, 0.55, 0.2, -0.08);
  const hero = personAt(ctx, -2.05, 3.0, NARRATOR, 0.5);
  hero.scale.setScalar(0.95);
  const gparts = gate.userData.parts || {};
  return (t, p) => {
    const point = smooth01((p - 0.42) / 0.2);
    mayor.position.y = 0;
    mayor.pose({
      armR: point > 0.05
        ? [-lerp(2.2, 1.35, point), 0, -0.18, -0.08]
        : waveArm(t, 'R', 7, 2.3),
      armL: [-0.3, 0, 0.16, -0.2],
      lookY: lerp(0, -0.35, point),
      head: [-0.03 + Math.sin(t * 2.3) * 0.03, lerp(Math.sin(t * 1.4) * 0.18, -0.25, point), 0],
    });
    hero.pose({ armL: waveArm(t + 0.6, 'L', 9, 2.4), armR: waveArm(t, 'R', 9, 2.4), head: [-0.12, 0.2, 0] });
    hero.position.y = Math.abs(Math.sin(t * 8)) * 0.04;
    if (gparts.gateL) gparts.gateL.rotation.y = -0.1 + Math.sin(t * 1.6) * 0.07;
    if (gparts.gateR) gparts.gateR.rotation.y = 0.1 - Math.sin(t * 1.6) * 0.07;
    if (gparts.gateSign) gparts.gateSign.position.y = Math.sin(t * 2.1) * 0.02;
    car.position.y = Math.abs(Math.sin(t * 11)) * 0.01;
    // wide shot of the gate first, then push in on the mayor
    const k1 = smooth01(p / 0.55);
    const k2 = smooth01((p - 0.48) / 0.3);
    const widePos = mix3([-1.0, 2.6, 11.4], [-0.4, 2.5, 10.4], k1);
    const wideLook = [0.0, 2.45, -1.9];
    ctx.cam.set(mix3(widePos, [1.1, 1.95, 4.9], k2), mix3(wideLook, [0.55, 1.9, 0.1], k2), 46);
  };
}

function sceneCarGps(ctx) {
  ground(ctx, 'dusk');
  roadAt(ctx, -4.5, 120, 8);
  scatterTrees(ctx, 7, 5, 'pine', 10, 16, 6, 8);
  // car body behind a simple dashboard built from kit primitives
  const car = put(ctx, ctx.P.car({ c: '#b53a2c' }), 0, 0, -2.7, 0);
  const dash = put(ctx, ctx.G.group([0, 1.18, 0.35],
    ctx.G.box(3.7, 0.16, 1.45, ctx.mat('#242e39', { rough: 0.75 }), [0, 0, 0]),
    ctx.G.box(3.7, 0.36, 0.07, ctx.mat('#1b222b', { rough: 0.7 }), [0, 0.2, 0.72]),
    ctx.G.cyl(0.25, 0.25, 0.05, ctx.mat('#111418', { rough: 0.5 }), [1.15, 0.22, 0.35], 16)), 0, 0, 0);
  const gps = modelAt(ctx, 'gps', 0, 0.78, 0, 1.25, 1.26);
  const gparts = gps.userData.parts || {};
  const hero = personAt(ctx, -0.95, -0.5, { ...NARRATOR, jacket: '#39424e' }, 0.4);
  return (t, p) => {
    if (gparts.screen) gparts.screen.material.emissiveIntensity = 0.72 + Math.sin(t * 5.2) * 0.3;
    if (gparts.screenFrame) gparts.screenFrame.material.emissiveIntensity = 0.2 + Math.sin(t * 5.2) * 0.15;
    if (gparts.pin) gparts.pin.position.y = 0.92 + Math.sin(t * 4) * 0.06;
    gps.position.x = Math.sin(t * 2.2) * 0.02;
    car.position.y = Math.abs(Math.sin(t * 12)) * 0.012;
    hero.pose({
      armR: [-1.55 - Math.sin(t * 3) * 0.15, 0, 0.15, -0.1],
      armL: [-0.3, 0, 0.18, -0.2],
      lookY: 0.45 + Math.sin(t * 1.6) * 0.1,
      head: [-0.16, 0.35, 0],
    });
    moveCam(ctx, p, [0.55, 2.0, 7.0], [-0.1, 1.9, 4.5], [0, 1.78, 0.8], [0, 1.8, 0.8], 40);
  };
}

function sceneBackSeat(ctx) {
  ground(ctx, 'sunset');
  roadAt(ctx, -5.0, 130, 8);
  scatterTrees(ctx, 8, 7, 'oak', 11, 17, 5.5, 8);
  const car = put(ctx, ctx.P.car({ c: '#b53a2c' }), 0, 0, -0.4, 0);
  const neigh = [
    personAt(ctx, -0.68, -1.95, { jacket: '#d8433b', shirt: '#f4f1e4', pants: '#2e3440', hair: '#3a2416', skin: '#e6b596', shoes: '#22201e' }, 0.06),
    personAt(ctx, 0.02, -2.05, { jacket: '#2e9c6a', shirt: '#e8dfc6', pants: '#3b3f52', hair: '#161616', hairStyle: 'long', skin: '#b97d52', shoes: '#2a2622' }, 0),
    personAt(ctx, 0.72, -1.9, { jacket: '#e39a2b', shirt: '#f4f1e4', pants: '#4a3f38', hair: '#d9c26a', skin: '#f0c9a6', shoes: '#1f1d1c' }, -0.06),
  ];
  const hero = personAt(ctx, -1.0, 0.9, { ...NARRATOR, jacket: '#31557a' }, -0.55);
  return (t, p) => {
    const lean = smooth01((p - 0.35) / 0.4);
    neigh.forEach((nb, i) => {
      nb.position.y = 0.5;
      nb.position.z = -1.95 + i * 0.05 + lean * 0.42;
      nb.pose({
        crouch: 0.7,
        armL: waveArm(t + i * 0.35, 'L', 7.5 + i, 2.35),
        armR: waveArm(t + i * 0.25, 'R', 7.5 + i, 2.35),
        lookY: Math.sin(t * 1.6 + i) * 0.18,
        head: [0.12 - lean * 0.35, Math.sin(t * 1.8 + i) * 0.16, 0],
      });
    });
    car.position.y = Math.abs(Math.sin(t * 12)) * 0.012;
    hero.pose({
      armR: waveArm(t, 'R', 6, 2.0),
      lookY: 0.35 + Math.sin(t * 1.4) * 0.25,
      head: [-0.04, 0.42 + Math.sin(t * 1.4) * 0.2, 0],
      torso: [0, 0.3, 0],
    });
    moveCam(ctx, p, [0.0, 2.5, 7.8], [0.95, 2.2, 6.0], [0, 1.75, -1.3], [0.15, 1.75, -1.3], 42);
  };
}

function sceneDumpster(ctx) {
  ground(ctx, 'dusk', true);
  scatterBushes(ctx, 4, 6.5);
  put(ctx, ctx.P.lampPost({ glow: '#ffcf85', h: 4.2 }), -3.6, 0, -1.4);
  put(ctx, ctx.P.fence({ len: 8, c: '#5b4a3a' }), 0, 0, -3.1);
  const dump = modelAt(ctx, 'dumpster', -0.15, -0.2, 0.06, 0.95);
  const dp = dump.userData.parts || {};
  const hero = personAt(ctx, 1.2, 0.75, NARRATOR, -0.35);
  return (t, p) => {
    if (dp.lid) dp.lid.rotation.x = 0.62 + Math.sin(t * 3.4) * 0.24;
    if (dp.lidHandle) dp.lidHandle.rotation.x = 0.62 + Math.sin(t * 3.4) * 0.24;
    hero.position.y = -0.34;
    hero.pose({
      crouch: 1,
      armL: [-0.9 + Math.sin(t * 2.2) * 0.12, 0, 0.55, -0.7],
      armR: [-0.9 - Math.sin(t * 2.2) * 0.12, 0, -0.55, -0.7],
      lookY: Math.sin(t * 1.5) * 0.35,
      head: [0.05, Math.sin(t * 1.5) * 0.3, 0],
    });
    moveCam(ctx, p, [1.8, 2.2, 9.0], [0.5, 1.85, 6.6], [0.3, 1.4, 0], [0.35, 1.35, -0.2], 42);
  };
}

function sceneFinale(ctx) {
  ground(ctx, 'sunset');
  roadAt(ctx, -5.0, 140, 9);
  const houses = [
    [-2.85, -6.2, '#e6dfc9', '#54362a', 3.2, 2.8, 2.7, '#3f5f43', 0.24],
    [2.9, -6.6, '#d9c7b0', '#7b3b34', 3.2, 2.8, 2.9, '#2f5d82', -0.26, true],
    [-4.1, -10.2, '#cfd9e2', '#4a4f5a', 3.6, 3.0, 4.2, '#7a3f2a', 0.32],
    [4.2, -10.6, '#ead8b8', '#5a3d2a', 3.6, 3.0, 4.6, '#386b46', -0.34, true],
  ];
  for (const [x, z, wall, roof, w, d, h, door, ry, lit] of houses) put(ctx, ctx.P.house({ wall, roof, w, d, h, door, lit: !!lit }), x, 0, z, ry);
  scatterTrees(ctx, 10, 9, 'oak', 10, 17, 5.5, 8.5);
  put(ctx, ctx.P.sign({ text: 'BRAINROT TOWN', w: 4.0, h: 0.9, bg: '#1a5c34', fg: '#f4f1e4', post: true, height: 4.0 }), -0.4, 0, -3.2, -0.08);
  put(ctx, ctx.P.car({ c: '#b53a2c' }), 1.55, 0, -1.2, 0.25);
  const toilet = modelAt(ctx, 'walking-toilet', -3.0, -3.4, 0.3, 0.78);
  const mayor = makeMayor(ctx, 2.25, 0.2, -0.25);
  const hero = personAt(ctx, -0.15, 1.4, NARRATOR, 0);
  const n1 = personAt(ctx, -1.35, 0.55, { jacket: '#d8433b', shirt: '#f4f1e4', pants: '#2e3440', hair: '#3a2416', skin: '#e6b596', shoes: '#22201e' }, 0.12);
  const n2 = personAt(ctx, 0.65, 0.35, { jacket: '#2e9c6a', shirt: '#e8dfc6', pants: '#3b3f52', hair: '#161616', hairStyle: 'long', skin: '#b97d52', shoes: '#2a2622' }, 0);
  return (t, p) => {
    animateToilet(toilet, t, 0.35);
    hero.pose({ armR: waveArm(t, 'R', 6, 2.3), armL: waveArm(t + 0.3, 'L', 6, 2.3), lookY: Math.sin(t * 1.2) * 0.15 });
    mayor.pose({ armR: waveArm(t + 0.5, 'R', 5, 2.2), armL: [-0.35, 0, 0.2, -0.25], lookY: Math.sin(t * 1.1) * 0.2 });
    [n1, n2].forEach((n, i) => n.pose({ armR: waveArm(t + i * 0.4, 'R', 7, 2.3), armL: waveArm(t + i * 0.4, 'L', 7, 2.3), lookY: Math.sin(t * 1.5 + i) * 0.2 }));
    moveCam(ctx, p, [0.0, 2.2, 7.6], [0.0, 3.6, 12.0], [0, 1.8, -1.0], [0, 1.9, -1.4], 46);
  };
}

function sceneHouse(ctx) {
  ground(ctx, 'day');
  roadAt(ctx, -6.0, 130, 8);
  put(ctx, ctx.P.house({ wall: '#e6dfc9', roof: '#54362a', w: 4.4, d: 3.8, h: 2.8, door: '#3f5f43', lit: true }), 0, 0, -1.9, 0);
  put(ctx, ctx.P.fence({ len: 7, c: '#7a6248' }), 0, 0, 0.1);
  put(ctx, ctx.P.tree({ kind: 'oak', h: 7 }), -5.0, 0, -2.8);
  put(ctx, ctx.P.tree({ kind: 'oak', h: 6.2 }), 5.2, 0, -3.0);
  scatterBushes(ctx, 4, 5);
  put(ctx, ctx.P.lampPost({ glow: '#ffcf85', h: 4.2 }), 3.2, 0, -0.4);
  const hero = personAt(ctx, 1.75, 0.8, NARRATOR, -0.4);
  return (t, p) => {
    hero.pose({ armR: waveArm(t, 'R', 7, 2.4), lookY: Math.sin(t * 1.4) * 0.25 });
    hero.position.y = Math.abs(Math.sin(t * 6)) * 0.04;
    moveCam(ctx, p, [2.4, 2.35, 10.8], [0.7, 2.15, 8.4], [0, 1.7, -1.2], [0, 1.6, -1.2], 46);
  };
}

function sceneRoad(ctx) {
  ground(ctx, 'day');
  roadAt(ctx, -2.0, 140, 8);
  scatterTrees(ctx, 10, 8, 'oak', 8, 15, 5.5, 8.5);
  scatterBushes(ctx, 4, 5.5);
  const car = put(ctx, ctx.P.car({ c: '#b53a2c' }), 1.5, 0, -12, 0);
  const hero = personAt(ctx, -3.4, 0.6, NARRATOR, 0.5);
  return (t, p) => {
    car.position.z = lerp(-13, 2.6, smooth01(p));
    car.position.y = Math.abs(Math.sin(t * 14)) * 0.016;
    car.rotation.z = Math.sin(t * 10) * 0.012;
    hero.pose({ lookY: lerp(0.4, -0.2, p), armR: waveArm(t, 'R', 6, 2.2) });
    moveCam(ctx, p, [5.2, 2.1, 3.4], [4.4, 2.0, 4.4], [1.4, 1.0, lerp(-5.0, 0.6, p)], [1.4, 1.0, lerp(-1.5, 1.4, p)], 42);
  };
}

function sceneStage(ctx, params) {
  ground(ctx, 'day');
  scatterTrees(ctx, 7, 11, 'oak', 9, 15, 5.5, 8);
  scatterBushes(ctx, 4, 6);
  put(ctx, ctx.P.lampPost({ glow: '#ffcf85', h: 4.2 }), 3.8, 0, -1.6);
  put(ctx, ctx.P.sign({ text: (params && params.text ? String(params.text).split(/[.!?]/)[0].slice(0, 18) : 'STORY').toUpperCase(), w: 3.4, h: 0.8, bg: '#1a5c34', fg: '#f4f1e4', post: true, height: 3.4 }), -1.3, 0, -2.8, 0.18);
  const hero = personAt(ctx, 0, 1.0, NARRATOR, 0);
  return (t, p) => {
    hero.pose({ walk: Math.sin(t * 3) * 0.35, lookY: Math.sin(t * 1.4) * 0.35, armR: waveArm(t, 'R', 5, 2.1) });
    const a = lerp(-0.35, 0.35, p);
    ctx.cam.set([Math.sin(a) * 7.4, 2.15, Math.cos(a) * 7.4], [0, 1.8, -0.3], 44);
  };
}

function scenePark(ctx) {
  ground(ctx, 'day');
  for (let i = 0; i < 9; i++) {
    const x = -6.5 + i * 1.65;
    put(ctx, ctx.P.tree({ kind: 'oak', h: 5.2 + (i % 3) * 0.7 }), x, 0, -4.5 - (i % 2) * 1.6);
  }
  put(ctx, ctx.P.bench({ c: '#6e5235' }), -2.4, 0, -0.6, 0.3);
  put(ctx, ctx.P.bench({ c: '#6e5235' }), 2.7, 0, -0.9, -0.3);
  put(ctx, ctx.P.lampPost({ glow: '#ffcf85', h: 4.2 }), 0.2, 0, -2.2);
  scatterBushes(ctx, 5, 6);
  const hero = personAt(ctx, 0, 0.9, NARRATOR, 0);
  return (t, p) => {
    hero.pose({ armR: waveArm(t, 'R', 6, 2.2), lookY: Math.sin(t * 1.5) * 0.35 });
    moveCam(ctx, p, [2.8, 2.1, 7.0], [-1.6, 2.05, 6.2], [0, 1.65, 0], [0, 1.65, 0], 42);
  };
}

// Build every place the story needs once, in one real kit scene. Each place keeps its
// own group and its own camera code (ctx.cam offset by the group position); the
// story's camera cuts switch the visible group and call its update. The pack's
// renderer and post chain stay mounted for the whole film.
function setProxy(ctx, group, px, pz, sharedSun) {
  const off = (v) => [v[0] + px, v[1], v[2] + pz];
  const cam = {
    set(pos, look, fov) { ctx.cam.set(off(pos), off(look), fov); },
    move(p, from, to, fromLook, toLook, ease = true) { ctx.cam.move(p, off(from), off(to), off(fromLook), off(toLook), ease); },
    orbit(p, center, radius, height, a0, a1) { ctx.cam.orbit(p, off(center), radius, height, a0, a1); },
  };
  const baseP = ctx.P;
  const P = new Proxy(baseP, {
    get(target, prop) {
      if (prop === 'lampPost') {
        return (...args) => {
          const g = target.lampPost(...args);
          const lights = [];
          g.traverse((o) => { if (o.isLight) lights.push(o); });
          for (const l of lights) l.parent && l.parent.remove(l);
          return g;
        };
      }
      return target[prop];
    },
  });
  return new Proxy(ctx, {
    get(target, prop) {
      if (prop === 'add') return (...objs) => { for (const o of objs) if (o) group.add(o); return objs[0]; };
      if (prop === 'cam') return cam;
      if (prop === 'P') return P;
      if (prop === 'setLight') return () => sharedSun;
      if (prop === 'terrain') return () => null;
      if (prop === 'scene') return group;
      return target[prop];
    },
  });
}

function sceneStory(ctx, params) {
  const plan = (params && Array.isArray(params.plan) && params.plan.length) ? params.plan : [{ scene: 'stage', start: 0, end: 1, text: '' }];
  const names = [];
  for (const s of plan) {
    const n = SCENES[s.scene] ? s.scene : 'stage';
    if (!names.includes(n)) names.push(n);
  }
  const sun = ctx.setLight('day', { focus: [0, 0, 0], shadowSpan: 22 });
  if (sun) {
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 160 });
    sun.shadow.camera.updateProjectionMatrix();
  }
  ctx.post.ao = 0;
  ctx.post.bloom = 0.34;
  ctx.post.bloomThreshold = 1.0;
  const grass = ctx.tex.grass();
  ctx.terrain({ size: 1000, seg: 1, height: () => 0, texture: grass, repeat: 240, rough: 0.95 });
  const sets = {};
  names.forEach((name, i) => {
    const px = (i % 4) * 110 - 165;
    const pz = Math.floor(i / 4) * 110 - 110;
    const group = new THREE.Group();
    group.position.set(px, 0, pz);
    group.visible = false;
    ctx.scene.add(group);
    const proxy = setProxy(ctx, group, px, pz, sun);
    const update = SCENES[name](proxy, { text: (params && params.text) || '', plan });
    sets[name] = { group, px, pz, update };
  });
  const sunBase = sun ? sun.position.clone() : null;
  const sunBaseIntensity = sun ? sun.intensity : 1;
  const lastEnd = Math.max(0.2, plan[plan.length - 1].end || 1);
  function updateStory(t) {
    let s = plan[plan.length - 1];
    for (const it of plan) {
      if (t < (it.end || lastEnd) - 1e-4) { s = it; break; }
    }
    const name = SCENES[s.scene] ? s.scene : 'stage';
    for (const n of names) sets[n].group.visible = n === name;
    const set = sets[name];
    if (!set) return;
    if (sun && sunBase) {
      sun.position.set(sunBase.x + set.px, sunBase.y, sunBase.z + set.pz);
      sun.target.position.set(set.px, 0, set.pz);
      sun.target.updateMatrixWorld();
      sun.updateMatrixWorld();
    }
    const st = s.start || 0;
    const en = s.end || lastEnd;
    const localT = Math.max(0, t - st);
    const localP = clamp01((t - st) / Math.max(0.2, en - st));
    set.update(localT, localP);
    // Living shot: slow camera drift, handheld bob and a soft light shimmer, continuous at any t,
    // so no patch of the picture stays still even when the shot's own camera settles.
    const cam = ctx.camera;
    if (cam) {
      cam.position.x += Math.sin(t * 0.63 + 0.4) * 0.16 + Math.sin(t * 1.9 + 0.5) * 0.05;
      cam.position.y += Math.sin(t * 0.81 + 1.1) * 0.11 + Math.sin(t * 2.7 + 0.2) * 0.04;
      cam.position.z += Math.cos(t * 0.47 + 0.2) * 0.12;
      cam.rotateZ(Math.sin(t * 1.25 + 0.1) * 0.013 + Math.sin(t * 2.9 + 1.3) * 0.004);
      cam.rotateX(Math.sin(t * 1.55 + 0.7) * 0.0075);
      cam.rotateY(Math.sin(t * 0.95 + 0.3) * 0.0085 + localT * 0.022);
      cam.position.x += localT * 0.11;
    }
    if (sun) sun.intensity = sunBaseIntensity * (1 + 0.06 * Math.sin(t * 1.5 + 0.2) + 0.03 * Math.sin(t * 3.1 + 0.4));
  }
  updateStory(0);
  return updateStory;
}

const SCENES = {
  story: sceneStory,
  town: sceneTown,
  'town-neighbors': sceneTownNeighbors,
  'car-leave': sceneCarLeave,
  'welcome-sign': sceneWelcomeSign,
  forest: sceneForest,
  'gas-station': sceneGasStation,
  'toilet-cashier': sceneToiletCashier,
  'gate-mayor': sceneGateMayor,
  'car-gps': sceneCarGps,
  'back-seat': sceneBackSeat,
  dumpster: sceneDumpster,
  finale: sceneFinale,
  house: sceneHouse,
  road: sceneRoad,
  stage: sceneStage,
  park: scenePark,
};

// Some story sentences may be mapped to a scene key not in SCENES (future planner
// additions); fall back to the nearest built scene so render never throws.
function sceneFor(name) {
  return SCENES[name] || SCENES.stage;
}

// ================================================================ adapter
export function createRealLowPolyScene({ engine, seed, opts = {} } = {}) {
  const dummyScene = new THREE.Scene();
  const dummyCamera = new THREE.PerspectiveCamera(40, RW / RH, 0.1, 6000);
  const canvas = document.createElement('canvas');
  canvas.width = RW;
  canvas.height = RH;
  canvas.style.cssText = 'position:fixed;left:-9999px;top:0;pointer-events:none;opacity:0;';

  let latest = { t: 0, story: opts.story || '', duration: opts.duration || 5 };
  let timeline = null;
  let planKey = '';
  let modelsKey = '';
  let disposed = false;
  let warmed = false;

  function buildTimeline(story, duration) {
    const dur = Math.max(0.5, Number(duration) || 5);
    const totalFrames = Math.max(1, Math.round(dur * FPS));
    const plan = analyzeStory(story, dur);
    // build any missing models once for this story (logged by the model library)
    const modelIds = plan.models.filter((m) => m !== 'car');
    const mKey = modelIds.join('|');
    if (mKey !== modelsKey) {
      modelsKey = mKey;
      if (modelIds.length) ensureModels(ENGINE_ID, modelIds);
    }
    // One shot, one real kit scene: every place the story needs is built once at its own
    // spot in that scene, and the story's camera cuts happen inside the scene update.
    // The pack renderer changes its post chain per shot; one shot means it builds it once
    // (before recording starts) and never holds the picture at a cut on software WebGL.
    const sentences = plan.sentences.map((s) => ({ scene: s.scene, start: s.start, end: s.end, text: s.text, index: s.index }));
    const shots = [
      { id: `story-${seed}`, from: 0, to: Math.max(totalFrames, 1), scene: 'story', params: { plan: sentences, text: String(story || '') } },
    ];
    return { width: RW, height: RH, fps: FPS, render_profile: 'retro', shots, totalFrames };
  }

  function ensureTimeline(story, duration) {
    const key = `${seed}|${Math.round((Number(duration) || 5) * 1000)}|${String(story || '')}`;
    if (!timeline || key !== planKey) {
      planKey = key;
      timeline = buildTimeline(story, duration);
    }
    return timeline;
  }

  const sceneObj = {
    engine: engine?.id || ENGINE_ID,
    engineName: engine?.name || 'Low-Poly Videos',
    scene: dummyScene,
    camera: dummyCamera,
    customDraw: true,
    update(t, state = {}) {
      latest = { t: Number(t) || 0, story: state.story ?? latest.story, duration: state.duration ?? latest.duration };
    },
    customDraw({ outCtx, t, duration, story }) {
      if (disposed) return;
      const dur = Math.max(0.5, Number(duration ?? latest.duration) || 5);
      const tl = ensureTimeline(story ?? latest.story, dur);
      const total = tl.totalFrames;
      const frame = Math.min(total - 1, Math.max(0, Math.round((Number(t) || 0) * FPS)));
      // The pack renderer looks scenes up by shot.scene; wrap unknown scene names.
      const scenes = new Proxy(SCENES, {
        get(target, prop) {
          return typeof prop === 'string' ? sceneFor(prop) : target[prop];
        },
      });
      // Keep the pack renderer's compiled shader programs between shots: its dispose() releases
      // every pass material on a cut, which makes the next shot recompile all bloom/output/dither
      // shaders (about 2 s per cut on software WebGL). Geometry and textures still dispose normally.
      const matProto = THREE.Material.prototype, origDispose = matProto.dispose;
      matProto.dispose = function () {};
      try {
        // Prewarm every place once before recording starts: draw one frame of each set
        // so its shaders compile and its textures upload in staging, not at a story cut.
        if (!warmed) {
          warmed = true;
          try {
            const plan = (tl.shots && tl.shots[0] && tl.shots[0].params && tl.shots[0].params.plan) || [];
            const seen = new Set();
            for (const s of plan) {
              if (!s || seen.has(s.scene)) continue;
              seen.add(s.scene);
              const fr = Math.min(total - 1, Math.max(0, Math.round(((Number(s.start) || 0) + 0.25) * FPS)));
              renderFrame(canvas, tl, scenes, fr);
            }
          } catch (err) {
            console.warn('[Renderer] lowpoly prewarm skipped:', err && err.message ? err.message : err);
          }
        }
        renderFrame(canvas, tl, scenes, frame);
      } finally {
        matProto.dispose = origDispose;
      }
      const w = outCtx.canvas.width;
      const h = outCtx.canvas.height;
      outCtx.drawImage(canvas, 0, 0, w, h);
    },
    dispose() {
      disposed = true;
      timeline = null;
      try {
        canvas.width = 1;
        canvas.height = 1;
      } catch {}
    },
  };
  return sceneObj;
}

export default createRealLowPolyScene;
