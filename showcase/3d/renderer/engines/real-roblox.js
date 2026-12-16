// real-roblox.js — the REAL Roblox Shorts engine adapter.
// Runs the engine files copied unchanged into ./real/roblox/lib/blocky (Roblox Story Channel
// Video Rendering pack + the updated repo classic.js): world(), Classic() rigs, someone(),
// vehicle(), house(), tree()/pine(), sign()/box()/mat(), texturize() and renderShot().
// No look-alike geometry: every picture is drawn by the engine's own code path.

import * as THREE from 'three';
import { analyzeStory } from '../engine-models/story-plan.js';
import { ensureModels, getModelSpec } from '../engine-models/model-library.js';
import {
  setThree, T, Classic, someone, world, vehicle, tree, pine, house, sign, box, mat, texturize, renderShot, shake,
} from './real/roblox/lib/blocky/index.js';

setThree(THREE);
// keep the real look chain (grade + tone mapping) but turn off the two expensive passes for
// software WebGL: the engine reads these globals inside renderShot().
globalThis.FK_AO = false;
globalThis.FK_BLOOM = false;
globalThis.FK_MSAA = 0;
globalThis.FK_AUTOEXP = false;
globalThis.FK_BATCH = true;
globalThis.FK_LOOK = false;

const MODEL_BASE = ['welcome-sign', 'suitcase', 'gas-station', 'walking-toilet', 'town-gate', 'gps', 'dumpster'];
const SCENE_SET = {
  town: 'town', 'town-neighbors': 'town', finale: 'town',
  'welcome-sign': 'welcome',
  'car-leave': 'carLeave',
  forest: 'forest',
  'gas-station': 'gas', 'toilet-cashier': 'gas',
  'gate-mayor': 'gate',
  'car-gps': 'gps',
  'back-seat': 'backseat',
  dumpster: 'dumpster',
  house: 'house',
  road: 'road',
  stage: 'stage',
  'bible-oldtown': 'bible-oldtown',
  'bible-well': 'bible-well',
  'bible-caravan': 'bible-caravan',
  'bible-home': 'bible-home',
  'bible-prodigal-home': 'bible-prodigal-home',
  'bible-prodigal-city': 'bible-prodigal-city',
  'bible-prodigal-pigs': 'bible-prodigal-pigs',
  'bible-valley': 'bible-valley',
  'bible-camp': 'bible-camp',
  'bible-duel': 'bible-duel',
  'brainrot-square': 'brainrot-square',
  'brainrot-mob': 'brainrot-mob',
  'brainrot-ash': 'brainrot-ash',
};

// ---------------------------------------------------------------- spec -> engine parts
function tintMaterial(m, part) {
  if (!m) return;
  if (part.rough !== undefined && 'roughness' in m) m.roughness = part.rough;
  if (part.metal !== undefined && 'metalness' in m) m.metalness = part.metal;
  if (part.emit && 'emissive' in m) {
    m.emissive = new T.Color(part.color || '#ffffff');
    m.emissiveIntensity = part.emit;
  }
}

/** Build a saved model spec with this engine's own primitives (box/mat/sign + Three shapes). */
function buildModelFromSpec(spec) {
  const g = new T.Group();
  g.userData.model = spec.id;
  g.userData.parts = {};
  for (const part of spec.parts) {
    let m;
    if (part.shape === 'box') {
      m = box(g, part.w, part.h, part.d, part.color, part.pos[0], part.pos[1], part.pos[2]);
      tintMaterial(m.material, part);
    } else if (part.shape === 'cyl') {
      m = new T.Mesh(new T.CylinderGeometry(part.rt, part.rb, part.h, part.seg || 12), mat(part.color, part.rough ?? 0.8));
      m.position.set(part.pos[0], part.pos[1], part.pos[2]);
      m.castShadow = true; m.receiveShadow = true;
      tintMaterial(m.material, part);
      g.add(m);
    } else if (part.shape === 'ball') {
      m = new T.Mesh(new T.SphereGeometry(part.r, part.seg || 16, 10), mat(part.color, part.rough ?? 0.8));
      m.position.set(part.pos[0], part.pos[1], part.pos[2]);
      if (part.scale) m.scale.set(part.scale[0], part.scale[1], part.scale[2]);
      m.castShadow = true; m.receiveShadow = true;
      tintMaterial(m.material, part);
      g.add(m);
    } else if (part.shape === 'cone') {
      m = new T.Mesh(new T.ConeGeometry(part.r, part.h, part.seg || 10), mat(part.color, part.rough ?? 0.8));
      m.position.set(part.pos[0], part.pos[1], part.pos[2]);
      m.castShadow = true; m.receiveShadow = true;
      tintMaterial(m.material, part);
      g.add(m);
    } else if (part.shape === 'sign') {
      const px = Math.max(24, Math.min(200, Math.round((part.size || 0.5) * 200)));
      m = sign(part.text, part.w, part.h, part.bg || '#111', part.fg || '#fff', px);
      m.position.set(part.pos[0], part.pos[1], part.pos[2]);
      m.castShadow = false; m.receiveShadow = false;
      g.add(m);
    } else continue;
    if (part.rot) m.rotation.set(part.rot[0], part.rot[1], part.rot[2]);
    if (part.id) {
      g.userData.parts[part.id] = m;
      m.userData.basePos = m.position.clone();
      m.userData.baseRot = m.rotation.clone();
      m.userData.baseScale = m.scale.clone();
    }
  }
  return g;
}

function resetPart(m) {
  if (!m) return;
  if (m.userData.basePos) m.position.copy(m.userData.basePos);
  if (m.userData.baseRot) m.rotation.copy(m.userData.baseRot);
  if (m.userData.baseScale) m.scale.copy(m.userData.baseScale);
}

function modelPart(model, id) {
  return model?.userData?.parts?.[id] || null;
}

// ---------------------------------------------------------------- small build helpers
function addRoad(g, { x = 0, z = 0, len = 56, w = 10, ry = 0 } = {}) {
  const rg = new T.Group();
  rg.position.set(x, 0, z);
  rg.rotation.y = ry;
  box(rg, w + 2.2, 0.08, len, '#8f897d', 0, 0.02, 0);
  box(rg, w, 0.12, len, '#3b3d44', 0, 0.07, 0);
  for (let i = -len / 2 + 2.4; i < len / 2; i += 5.5) box(rg, 0.24, 0.04, 2.3, '#f2efe0', 0, 0.15, i);
  for (const sx of [-1, 1]) box(rg, 0.24, 0.16, len, '#d9d4c4', sx * (w / 2 - 0.12), 0.1, 0);
  g.add(rg);
  return rg;
}

function sphere(g, r, color, x, y, z, emit = 0) {
  const m = new T.Mesh(new T.SphereGeometry(r, 14, 10), mat(color, 0.5));
  m.position.set(x, y, z);
  m.castShadow = true;
  if (emit) { m.material.emissive = new T.Color(color); m.material.emissiveIntensity = emit; }
  g.add(m);
  return m;
}

function lampPost(g, x, z, color = '#ffd98a') {
  box(g, 0.32, 7, 0.32, '#34363d', x, 3.5, z);
  const bulb = sphere(g, 0.42, color, x, 7.1, z, 1.6);
  return bulb;
}

// Real lamp/exposure flicker: a continuous, gentle exposure breathing so flat-colour close-ups
// still change every frame. A triangle wave keeps a steady slope (no still moment at the peak),
// with a faster small sine on top. Exposure 1 matches the old look (LinearToneMapping).
function livingExposure(t) {
  const tri = (2 / Math.PI) * Math.asin(Math.sin(t * Math.PI * 2 * 2.8 + 0.6));
  return 1 + 0.040 * tri + 0.010 * Math.sin(t * 5.4 + 0.9) + 0.006 * Math.sin(t * 1.1 + 0.2);
}

// ---------------------------------------------------------------- adapter
export function createRealRobloxScene({ engine, seed = 7, opts = {} } = {}) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(48, 9 / 16, 0.1, 2200);
  // BloxTales tells its stories through the player's eyes: an eye-height POV camera with a
  // small blocky forearm holding the gold bell in the bottom-right corner. The protagonist
  // rig is hidden in first-person mode, so the viewer is the player.
  const firstPerson = opts.channelId === 'bloxtales' || opts.firstPerson === true;
  if (firstPerson) {
    scene.add(camera);
    const vm = new T.Group();
    const addVm = (geo, color, pos, rot) => {
      const m = new T.Mesh(geo, mat(color, 0.6));
      m.position.set(...pos);
      if (rot) m.rotation.set(...rot);
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
      vm.add(m);
      return m;
    };
    addVm(new T.BoxGeometry(0.15, 0.5, 0.17), '#2f5d9e', [0.27, -0.62, -0.86], [0.3, 0, -0.52]);
    addVm(new T.BoxGeometry(0.115, 0.42, 0.13), '#e7b18f', [0.17, -0.35, -0.93], [0.25, 0, -0.42]);
    const bell = addVm(new T.SphereGeometry(0.06, 12, 10), '#f2c230', [0.09, -0.255, -0.84]);
    bell.scale.set(1, 1.08, 1);
    addVm(new T.BoxGeometry(0.075, 0.024, 0.075), '#d8433b', [0.09, -0.195, -0.84]);
    camera.add(vm);
  }

  const w = world({ kind: 'suburb', theme: 'sunny', seed: 11 });
  scene.add(w.root);
  if (w.fog) scene.fog = w.fog;
  // the sun's shadow box covers every set (the engine's default is around the origin only)
  const sun = w.sun;
  const sunOff = sun ? sun.position.clone() : null;
  const sunBaseIntensity = sun ? sun.intensity : 1;
  if (sun) {
    sun.shadow.mapSize.set(512, 512);
    Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 240 });
    sun.shadow.camera.updateProjectionMatrix();
  }

  const initialPlan = analyzeStory(String(opts.story || ''), Number(opts.duration) || 10);
  const wanted = [...MODEL_BASE];
  for (const id of initialPlan.models) if (id !== 'car' && !wanted.includes(id)) wanted.push(id);
  const ensured = ensureModels('roblox-shorts', wanted);
  const specs = { ...ensured.specs };
  for (const id of wanted) if (!specs[id]) specs[id] = getModelSpec('roblox-shorts', id);

  // The generated suburb has its own homes, trees and parked cars around the origin and at
  // its edges. The story's sets sit at fixed spots far apart, so hide anything the suburb
  // put inside a set's stage area to keep each set clean.
  const SET_CENTERS = [
    [0, 0], [72, 0], [-72, 0], [0, -72], [72, -72], [-72, -72],
    [0, 72], [72, 72], [-72, 72], [144, 0], [-144, 0], [0, 144],
  ];
  // Hide every non-sky, non-light world group. The story sets build their own houses, roads,
  // trees, sky and ground, so the extra suburb behind and around them is never needed and its
  // merged background mesh is drawn on every frame (about a third of the Roblox render time).
  for (const o of [...w.root.children]) {
    if (o.isLight || o.userData?.sky || o.userData?.env) continue;
    if (!firstPerson && !o.isGroup) continue;
    o.visible = false;
  }

  const R = {};
  const sets = {};

  function placeModel(g, id, x = 0, y = 0, z = 0, ry = 0, sc = 1) {
    const spec = specs[id] || (specs[id] = getModelSpec('roblox-shorts', id));
    if (!spec) return null;
    const m = buildModelFromSpec(spec);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.scale.setScalar(sc);
    m.userData.modelId = id;
    g.add(m);
    return m;
  }

  function makeSet(key, cx, cz, staticFn, castFn) {
    const g = new T.Group();
    g.position.set(cx, 0, cz);
    g.visible = false;
    scene.add(g);
    sets[key] = { group: g, cx, cz };
    try { w.clear(cx, cz, 28); } catch {}
    try { w.clearTrees(cx - 27, cx + 27, cz - 27, cz + 27); } catch {}
    staticFn(g);
    texturize(g);
    const cast = castFn ? castFn(g) || {} : {};
    R[key] = { set: g, cx, cz, ...cast };
    return g;
  }

  function makeCar(g, color = '#d8433b') {
    const car = vehicle('hatch', color);
    g.add(car);
    return car;
  }

  // ---------------------------------------------------------------- old-land sets for BloxTales Bible stories
  function bibleGround(g, col = '#d9b373', w = 84, d = 74, z = -6) {
    box(g, w, 0.12, d, col, 0, 0.06, z);
    for (let i = 0; i < 22; i++) {
      const x = ((i * 37) % 61) - 30;
      const zz = ((i * 53) % 50) - 27;
      const m = new T.Mesh(new T.SphereGeometry(0.3 + (i % 3) * 0.2, 8, 6), mat(i % 2 ? '#c49a5e' : '#bda77f', 0.95));
      m.position.set(x, 0.2, zz);
      m.scale.y = 0.45;
      m.castShadow = true;
      g.add(m);
    }
  }
  function bibleFig(g, x, z, ry, top, pants, hair = '#2f2118', scale = 1.0) {
    const c = Classic({ name: 'kin', top: { kind: 'tee', color: top, print: 'none', inner: top }, pants: { kind: 'plain', color: pants }, hair: { style: 'short', color: hair }, face: 'neutral', seed: 21 + Math.round(Math.abs(x * 3 + z * 5)), scale: 1.0 });
    c.root.position.set(x, 0, z);
    c.root.rotation.y = ry;
    c.root.scale.setScalar(scale);
    c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    g.add(c.root);
    return c;
  }
  function bibleTree(g, x, z, s = 1) {
    box(g, 0.7 * s, 7.2 * s, 0.7 * s, '#8a6238', x, 3.6 * s, z);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const leaf = box(g, 4.4 * s, 0.45 * s, 0.9 * s, i % 2 ? '#4c8f45' : '#3f7d3c', x + Math.cos(a) * 2.2 * s, 7.6 * s, z + Math.sin(a) * 2.2 * s);
      leaf.rotation.y = -a;
      leaf.rotation.z = 0.28;
    }
  }
  function stripeCoat(g, x, y, z, ry = 0, scale = 1) {
    const c = new T.Group();
    c.position.set(x, y, z);
    c.rotation.y = ry;
    c.scale.setScalar(scale);
    g.add(c);
    const cols = ['#e8452c', '#f2c230', '#2f7de8', '#f4f1e8', '#7d5bd6', '#e8452c', '#f2c230', '#2f7de8'];
    for (let i = 0; i < cols.length; i++) box(c, 3.4, 0.62, 0.28, cols[i], 0, 2.6 - i * 0.62, 0);
    box(c, 1.1, 2.2, 0.3, '#e8452c', -2.1, 2.0, 0);
    box(c, 1.1, 2.2, 0.3, '#2f7de8', 2.1, 2.0, 0);
    const stain = new T.Mesh(new T.SphereGeometry(0.62, 10, 8), mat('#7d1f1a', 0.85));
    stain.position.set(0.7, 0.7, 0.22);
    stain.scale.set(1.1, 1.4, 0.35);
    c.add(stain);
    box(c, 0.16, 0.9, 0.08, '#d8322c', 0, 2.6, 0.24);
    const bell = new T.Mesh(new T.SphereGeometry(0.22, 12, 8), mat('#f2c230', 0.35));
    bell.position.set(0, 2.05, 0.34);
    c.add(bell);
    return c;
  }
  function camel(g, x, z, ry = 0, s = 1) {
    const c = new T.Group();
    c.position.set(x, 0, z);
    c.rotation.y = ry;
    c.scale.setScalar(s);
    g.add(c);
    const hide = '#b98346';
    const dark = '#8a5f33';
    box(c, 3.8, 1.1, 1.35, hide, 0, 2.5, 0);
    for (const dz of [-0.32, 0.28]) {
      const hump = new T.Mesh(new T.SphereGeometry(0.62, 10, 8), mat(hide, 0.85));
      hump.position.set(0, 3.25, dz);
      hump.scale.set(1.25, 1, 1);
      hump.castShadow = true;
      c.add(hump);
    }
    box(c, 0.62, 2.2, 0.62, hide, 1.95, 3.3, 0);
    box(c, 1.25, 0.62, 0.58, hide, 2.5, 4.35, 0);
    box(c, 0.32, 0.22, 0.72, dark, 2.58, 4.52, 0.22);
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) box(c, 0.34, 2.1, 0.34, dark, sx * 1.35, 1.05, sz * 0.45);
    box(c, 1.7, 0.16, 1.7, '#d8322c', -0.2, 3.02, 0);
    box(c, 1.2, 0.55, 0.5, '#f2c230', -0.2, 2.96, 0.78);
    return c;
  }
  function stoneWell(g, x, z) {
    const wg = new T.Group();
    wg.position.set(x, 0, z);
    g.add(wg);
    const ring = new T.Mesh(new T.CylinderGeometry(2.1, 2.2, 2.2, 18, 1, true), mat('#9d978b', 0.95));
    ring.position.y = 1.1;
    ring.castShadow = true;
    wg.add(ring);
    const inner = new T.Mesh(new T.CylinderGeometry(1.72, 1.72, 0.15, 18), mat('#2a2925', 0.9));
    inner.position.y = 1.95;
    wg.add(inner);
    const water = new T.Mesh(new T.CylinderGeometry(1.45, 1.45, 0.08, 16), mat('#3d6d86', 0.3));
    water.position.y = 0.35;
    wg.add(water);
    for (const sx of [-1.9, 1.9]) box(wg, 0.32, 4.6, 0.32, '#6b4a2c', sx, 4.2, 0);
    box(wg, 4.4, 0.3, 0.34, '#6b4a2c', 0, 6.3, 0);
    const rope = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 3.2, 8), mat('#d9c08a', 0.9));
    rope.position.set(0, 4.7, 0);
    wg.add(rope);
    box(wg, 0.9, 0.8, 0.9, '#7a5431', 0, 3.05, 0);
    const roof = new T.Mesh(new T.ConeGeometry(3.4, 1.7, 4), mat('#8f5a3c', 0.85));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 7.4;
    roof.castShadow = true;
    wg.add(roof);
    for (const sx of [-0.45, 0.45]) {
      const rail = box(wg, 0.16, 4.2, 0.16, '#8a6238', 2.8 + sx, 2.0, 1.1);
      rail.rotation.z = -0.36;
    }
    for (let i = 0; i < 5; i++) {
      const rung = box(wg, 0.95, 0.14, 0.16, '#a57a46', 2.2 + i * 0.26, 0.5 + i * 0.72, 1.15);
      rung.rotation.z = -0.36;
    }
    return wg;
  }
  function tent(g, x, z, ry = 0, col = '#d8c7a4', stripe = '#b45d3c') {
    const t = new T.Group();
    t.position.set(x, 0, z);
    t.rotation.y = ry;
    g.add(t);
    for (const sx of [-2.4, 2.4]) box(t, 0.24, 4.4, 0.24, '#6b4a2c', sx, 2.2, 0);
    box(t, 5.4, 0.2, 0.2, '#6b4a2c', 0, 4.35, 0);
    const canvas1 = box(t, 6.0, 0.14, 5.4, col, 0, 3.9, -2.4);
    canvas1.rotation.x = 0.55;
    box(t, 6.0, 0.14, 1.1, stripe, 0, 3.85, 0.2);
    box(t, 0.22, 3.2, 0.22, '#6b4a2c', 0, 1.6, -4.6);
  }

  // ================================================================ sets (static + cast)
  // TOWN (also used by town-neighbors and finale) at (0, 0)
  makeSet('town', 0, 0, (g) => {
    addRoad(g);
    g.add(house(-14.0, -9.5, { w: 12, h: 7.4, d: 10, wall: '#f3f0c8', roof: '#d97f6c', turn: 0.16 }));
    g.add(house(14.2, -10.2, { w: 12, h: 7.6, d: 10, wall: '#dbe9f7', roof: '#6382ab', turn: -0.14 }));
    g.add(house(-15.0, 10.0, { w: 11, h: 6.8, d: 9.5, wall: '#f7dcc4', roof: '#b56b4a', turn: 2.62 }));
    g.add(house(14.8, 11.0, { w: 11, h: 7.0, d: 9.5, wall: '#e3f0d5', roof: '#5e9a6a', turn: 3.46 }));
    g.add(tree(-9.2, -7.4, 1.15));
    g.add(tree(9.4, -6.8, 1.05));
    g.add(tree(-9.8, 7.6, 1.0));
    g.add(tree(10.2, 12.2, 1.18));
    // the town sign (engine's own sign helper on posts)
    box(g, 0.5, 7.0, 0.5, '#5a4632', -5.0, 3.5, -14.2);
    box(g, 0.5, 7.0, 0.5, '#5a4632', 5.0, 3.5, -14.2);
    const sg = sign('BRAINROT\nTOWN', 9.4, 3.4, '#1a5c34', '#f4f1e4', 160);
    sg.position.set(0, 9.7, -14.0);
    g.add(sg);
    box(g, 10.0, 0.22, 0.35, '#f2c230', 0, 11.55, -14.0);
    box(g, 10.0, 0.22, 0.35, '#f2c230', 0, 7.85, -14.0);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    const neighbors = [
      someone(201, { scale: 0.98 }),
      someone(202, { scale: 0.92 }),
      someone(203, { scale: 1.04 }),
    ];
    g.add(narrator.root);
    for (const n of neighbors) g.add(n.root);
    const car = makeCar(g);
    return { narrator, neighbors, car };
  });

  // WELCOME SIGN at (72, 0)
  makeSet('welcome', 72, 0, (g) => {
    addRoad(g);
    placeModel(g, 'welcome-sign', 0, 0, -5.6, 0, 1);
    g.add(tree(-11.5, -8.5, 1.2));
    g.add(tree(11.8, -8.2, 1.12));
    g.add(tree(-12.5, 7.2, 1.0));
    g.add(tree(12.6, 8.0, 1.05));
    g.add(house(18, -16, { w: 11, h: 7, d: 9, wall: '#f5e6c8', roof: '#c46a4a', turn: -0.3 }));
    lampPost(g, -7.4, 2.6);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    const car = makeCar(g);
    const signModel = g.children.find((o) => o.userData.modelId === 'welcome-sign');
    return { narrator, car, signModel };
  });

  // CAR LEAVE at (-72, 0)
  makeSet('carLeave', -72, 0, (g) => {
    addRoad(g);
    g.add(house(-13.6, -10.5, { w: 12, h: 7.2, d: 10, wall: '#f3f0c8', roof: '#d97f6c', turn: 0.2 }));
    g.add(house(14.4, -11.2, { w: 11.5, h: 7.0, d: 9.5, wall: '#e6eff7', roof: '#6b86ad', turn: -0.2 }));
    g.add(house(15.5, 9.0, { w: 10.5, h: 6.5, d: 9, wall: '#f7dcc4', roof: '#b56b4a', turn: 3.3 }));
    g.add(tree(-10.2, -7.0, 1.1));
    g.add(tree(10.6, -7.4, 1.05));
    g.add(tree(-11.8, 8.2, 1.15));
    lampPost(g, 7.2, 4.2);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    const car = makeCar(g);
    const suitcase = placeModel(g, 'suitcase', -2.8, 0.14, 1.2, 0.25, 1);
    return { narrator, car, suitcase };
  });

  // FOREST at (0, -72)
  makeSet('forest', 0, -72, (g) => {
    box(g, 3.8, 0.08, 48, '#8a6a42', 0, 0.05, 0);
    for (let i = -22; i <= 22; i += 7) box(g, 2.2, 0.03, 1.6, '#6f5232', (i % 2) * 0.4 - 0.2, 0.1, i);
    const pines = [[-5.2, 4], [-9.5, 1], [-5.8, -3.5], [-10.5, -8], [-6.2, -11.5], [5.4, 3.4], [9.6, 0], [6.0, -4.0], [10.8, -8.5], [6.4, -12]];
    pines.forEach(([x, z], i) => g.add(pine(x, z, 0.95 + (i % 3) * 0.16)));
    const oaks = [[-12.5, 8.5], [12.6, 7.6], [-13.2, -13.5], [13.0, -14.5], [-8.2, 10.5], [8.6, 10.0]];
    oaks.forEach(([x, z], i) => g.add(tree(x, z, 1.0 + (i % 2) * 0.2)));
    box(g, 0.7, 0.5, 2.6, '#6b4a2c', -3.2, 0.25, -6.2).rotation.y = 0.4;
    box(g, 0.7, 0.5, 2.6, '#6b4a2c', 3.4, 0.25, 5.6).rotation.y = -0.5;
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    return { narrator };
  });

  // GAS STATION / TOILET CASHIER at (72, -72)
  makeSet('gas', 72, -72, (g) => {
    addRoad(g, { x: -10.5, len: 56 });
    g.add(pine(-15, -9, 1.2));
    g.add(pine(14.5, -8.5, 1.1));
    g.add(pine(-15.2, -14, 1.0));
    g.add(tree(-14.5, 5.5, 1.1));
    g.add(tree(13.8, 2.5, 1.05));
    placeModel(g, 'gas-station', 0, 0, -3.4, 0, 1);
    placeModel(g, 'walking-toilet', 0.9, 0, 1.7, 0, 1);
    box(g, 1.5, 0.7, 0.9, '#6b5a3e', -4.8, 0.35, 2.0);
    box(g, 1.1, 0.55, 0.8, '#5c4d35', -4.4, 0.95, 2.0).rotation.y = 0.3;
    sphere(g, 0.5, '#1c1c22', -6.2, 0.45, 3.2);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    const car = makeCar(g);
    const toilet = g.children.find((o) => o.userData.modelId === 'walking-toilet');
    return { narrator, car, toilet };
  });

  // GATE + MAYOR at (-72, -72)
  makeSet('gate', -72, -72, (g) => {
    addRoad(g);
    placeModel(g, 'town-gate', 0, 0, -5.6, 0, 1);
    g.add(house(-15.5, -15, { w: 11, h: 7.2, d: 9, wall: '#f3f0c8', roof: '#b56b4a', turn: 0.3 }));
    g.add(house(15.5, -15.6, { w: 11, h: 7.5, d: 9, wall: '#dbe9f7', roof: '#6382ab', turn: -0.3 }));
    g.add(tree(-12.6, -9.2, 1.2));
    g.add(tree(12.8, -9.6, 1.15));
    g.add(tree(-12.8, 6.4, 0.95));
    g.add(pine(13.4, 6.8, 0.9));
    lampPost(g, -8.6, 3.2, '#ffd98a');
    lampPost(g, 8.6, 3.2, '#ffd98a');
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    const mayor = Classic({ name: 'mayor', top: { kind: 'suit', color: '#1f2a44', tie: '#d8433b', inner: '#f4f1e8', print: 'none' }, pants: { kind: 'plain', color: '#22242c' }, hair: { style: 'swept', color: '#4a4a52' }, face: 'smile', wear: [['tophat', '#1c1c22'], ['moustache', '#231d1c']], scale: 1.04, seed: 21 });
    g.add(narrator.root);
    g.add(mayor.root);
    const car = makeCar(g);
    const gate = g.children.find((o) => o.userData.modelId === 'town-gate');
    return { narrator, mayor, car, gate };
  });

  // CAR GPS at (0, 72)
  makeSet('gps', 0, 72, (g) => {
    addRoad(g);
    g.add(tree(-11.2, -7.5, 1.1));
    g.add(tree(11.4, -8.0, 1.05));
    g.add(house(-16, -15, { w: 11, h: 7, d: 9, wall: '#f5e6c8', roof: '#c46a4a', turn: 0.25 }));
    box(g, 0.34, 5.2, 0.34, '#33363d', 0, 2.6, 0.78);
    placeModel(g, 'gps', 0, 4.1, 1.08, 0, 0.5);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    const car = makeCar(g);
    const gps = g.children.find((o) => o.userData.modelId === 'gps');
    return { narrator, car, gps, glow: null };
  });

  // BACK SEAT at (72, 72)
  makeSet('backseat', 72, 72, (g) => {
    addRoad(g);
    g.add(house(-15.0, -10.0, { w: 11.5, h: 7.2, d: 9.5, wall: '#f3f0c8', roof: '#d97f6c', turn: 0.2 }));
    g.add(house(15.2, -10.5, { w: 11.5, h: 7.4, d: 9.5, wall: '#dbe9f7', roof: '#6382ab', turn: -0.2 }));
    g.add(tree(-11.6, -6.8, 1.15));
    g.add(tree(11.8, -6.6, 1.1));
    g.add(tree(-12.2, 8.2, 1.0));
    lampPost(g, -7.8, 2.2);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    const neighbors = [
      someone(201, { scale: 0.98 }),
      someone(202, { scale: 0.94 }),
      someone(203, { scale: 1.02 }),
    ];
    g.add(narrator.root);
    for (const n of neighbors) g.add(n.root);
    const car = makeCar(g);
    return { narrator, neighbors, car };
  });

  // DUMPSTER at (-72, 72)
  makeSet('dumpster', -72, 72, (g) => {
    box(g, 24, 0.12, 26, '#55585f', 0, 0.06, -1);
    box(g, 1.3, 11.5, 24, '#7b6f60', -8.2, 5.75, -1.5);
    box(g, 1.3, 11.5, 24, '#65707c', 8.2, 5.75, -1.5);
    box(g, 17, 10.5, 1.2, '#6f6558', 0, 5.25, -11.4);
    for (const [x, z] of [[-5.2, -5], [-5.2, 1.5], [5.2, -5], [5.2, 1.5]]) box(g, 2.2, 2.6, 0.25, '#3a4652', x, 5.0, z - 0.2);
    for (const [x, z] of [[-4.2, 0.6], [-3.4, -2.2], [4.6, 0.2]]) box(g, 1.4, 1.3, 1.4, '#7a5a3a', x, 0.75, z).rotation.y = x * 0.3;
    sphere(g, 0.55, '#1c1c22', -5.8, 0.5, -1.2);
    sphere(g, 0.48, '#23262c', -4.9, 0.42, -1.8);
    sphere(g, 0.5, '#1c1c22', 5.9, 0.45, -1.6);
    placeModel(g, 'dumpster', 0, 0, -0.8, 0, 1);
    lampPost(g, 6.6, 5.2, '#ffe0a0');
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    const dumpster = g.children.find((o) => o.userData.modelId === 'dumpster');
    return { narrator, dumpster };
  });

  // HOUSE at (144, 0)
  makeSet('house', 144, 0, (g) => {
    g.add(house(0, -4.2, { w: 14, h: 8, d: 12, wall: '#f3f0c8', roof: '#d97f6c', turn: 0 }));
    box(g, 3.0, 0.07, 10, '#c9bfa8', 0, 0.04, 6.4);
    g.add(tree(-9.5, -2.6, 1.15));
    g.add(tree(9.8, -3.0, 1.1));
    g.add(tree(-10.5, 8.2, 1.0));
    box(g, 0.35, 6.2, 0.35, '#6f6a62', 5.6, 3.1, 5.0);
    sphere(g, 0.4, '#fff0b8', 5.6, 6.3, 5.0, 1.2);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    return { narrator };
  });

  // ROAD at (-144, 0)
  makeSet('road', -144, 0, (g) => {
    addRoad(g);
    g.add(tree(-11.5, -7.0, 1.15));
    g.add(tree(11.8, -7.4, 1.08));
    g.add(pine(-13.4, 7.6, 1.0));
    g.add(house(16.5, -14.5, { w: 11, h: 7, d: 9, wall: '#e6eff7', roof: '#6b86ad', turn: -0.25 }));
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    const car = makeCar(g);
    return { narrator, car };
  });

  // STAGE at (0, 144)
  makeSet('stage', 0, 144, (g) => {
    box(g, 24, 0.14, 24, '#b9b3a7', 0, 0.07, 0);
    box(g, 0.45, 6.4, 0.45, '#5a4632', -4.6, 3.2, -8.2);
    box(g, 0.45, 6.4, 0.45, '#5a4632', 4.6, 3.2, -8.2);
    const sg = sign('STORY\nSTAGE', 8.2, 3.0, '#243a63', '#f4f1e4', 150);
    sg.position.set(0, 8.6, -8.0);
    g.add(sg);
    g.add(tree(-10.6, -4.0, 1.1));
    g.add(tree(10.8, -4.2, 1.05));
    box(g, 2.2, 1.7, 2.2, '#8a5a2c', 3.4, 0.92, 0.6);
    if (specs['phone']) placeModel(g, 'phone', 3.4, 2.25, 0.6, -0.2, 1.7);
  }, (g) => {
    const narrator = Classic({ name: 'narrator', top: { kind: 'jacket', color: '#2f5d9e', print: 'none', inner: '#f4f1e8' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#3a2620' }, face: 'neutral', seed: 5, scale: 1.0 });
    g.add(narrator.root);
    return { narrator };
  });

  // ================================================================ BloxTales old-land sets
  // OLD TOWN at (216, 0): the boy's home, the striped coat, the well in the square.
  makeSet('bible-oldtown', 216, 0, (g) => {
    bibleGround(g, '#d6ad70', 84, 74, -6);
    g.add(house(-11.5, -8.5, { w: 10.5, h: 5.2, d: 8.5, wall: '#d8b182', roof: '#8d5438', turn: 0.22 }));
    g.add(house(11.5, -9.5, { w: 10, h: 5.0, d: 8.5, wall: '#cf9c6d', roof: '#774331', turn: -0.2 }));
    g.add(house(-12.5, 7.5, { w: 9.5, h: 4.8, d: 8, wall: '#e2c091', roof: '#9a6040', turn: 2.7 }));
    tent(g, 12.5, 6.5, -2.4, '#e8d9ba', '#2f7de8');
    bibleTree(g, -8.2, -4.2, 1.05);
    bibleTree(g, 8.8, -4.5, 1.0);
    bibleTree(g, 10.2, 9.0, 0.95);
    stoneWell(g, 0, -5.2);
    for (let i = 0; i < 4; i++) {
      const jar = new T.Mesh(new T.SphereGeometry(0.55, 12, 8), mat(i % 2 ? '#b56b3c' : '#c98a4e', 0.75));
      jar.position.set(-6.2 + i * 1.15, 0.55, 2.4);
      jar.scale.y = 1.15;
      jar.castShadow = true;
      g.add(jar);
    }
    box(g, 1.7, 0.5, 1.1, '#8a6238', 5.4, 0.35, 1.8);
    bibleFig(g, -4.6, -2.4, 0.35, '#2f7de8', '#5a4030');
    bibleFig(g, 4.8, -2.2, -0.35, '#c96a3b', '#6b4a2f');
    bibleFig(g, -3.9, -4.4, 0.25, '#7d5bd6', '#4f3b2c');
  });

  // THE WELL at (216, 72): the brothers count coins while the boy hangs in the well.
  makeSet('bible-well', 216, 72, (g) => {
    bibleGround(g, '#d2a86a', 84, 74, -6);
    stoneWell(g, 0, -3.6);
    tent(g, -10, -9, 0.3, '#e4d2b0', '#b45d3c');
    tent(g, 10.5, -8.5, -0.3, '#dccaa6', '#2f7de8');
    bibleTree(g, -8.5, -2, 1.0);
    bibleTree(g, 9.0, -1.5, 1.0);
    box(g, 1.6, 0.08, 1.2, '#e8d9ba', 4.2, 0.16, 1.6);
    for (let i = 0; i < 6; i++) {
      const coin = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 10), mat('#f2c230', 0.3));
      coin.position.set(3.6 + (i % 3) * 0.5, 0.24, 1.3 + Math.floor(i / 3) * 0.45);
      g.add(coin);
    }
    bibleFig(g, -4.8, -1.8, 0.5, '#c96a3b', '#6b4a2f');
    bibleFig(g, 4.8, -1.2, -0.45, '#7d5bd6', '#4f3b2c');
    bibleFig(g, 5.6, -2.8, -0.2, '#2f7de8', '#5a4030');
  });

  // THE CARAVAN at (144, 72): traders with camels on the road.
  makeSet('bible-caravan', 144, 72, (g) => {
    bibleGround(g, '#cfa468', 84, 74, -6);
    box(g, 8.4, 0.14, 48, '#c49a61', 0, 0.1, -7);
    for (let i = 0; i < 12; i++) box(g, 0.9, 0.16, 0.6, '#b58a54', -3.6 + (i % 2) * 7.2, 0.18, -28 + i * 3.7);
    camel(g, -2.5, -7.2, 0.18, 1.12);
    camel(g, 2.6, -10.8, -0.14, 1.08);
    camel(g, 0.6, -4.2, 0.05, 1.0);
    box(g, 1.5, 1.1, 1.1, '#e8d9ba', -3.4, 1.25, -6.0);
    box(g, 1.2, 0.9, 1.0, '#b45d3c', -3.2, 2.2, -6.2);
    bibleFig(g, 4.9, -2.6, -0.55, '#c96a3b', '#6b4a2f');
    bibleFig(g, -4.6, -2.0, 0.4, '#2f7de8', '#5a4030');
    tent(g, -11, -12, 0.35, '#e4d2b0', '#b45d3c');
    tent(g, 11.5, -13, -0.35, '#dccaa6', '#7d5bd6');
    bibleTree(g, -9.0, -3.2, 1.0);
    bibleTree(g, 9.4, -2.8, 1.0);
  });

  // HOME at (72, 144): the striped coat with the dark stain hangs on the line.
  makeSet('bible-home', 72, 144, (g) => {
    bibleGround(g, '#d9b373', 84, 74, -6);
    g.add(house(0, -9.5, { w: 11, h: 5.5, d: 8.5, wall: '#d8b182', roof: '#8d5438', turn: 0 }));
    tent(g, -11, -6.5, 0.4, '#e4d2b0', '#b45d3c');
    bibleTree(g, 9.8, -4.2, 1.05);
    bibleTree(g, -9.4, 2.0, 0.9);
    for (const sx of [-3.5, 3.5]) box(g, 0.28, 7.2, 0.28, '#6b4a2c', sx, 3.6, -3.3);
    box(g, 7.4, 0.16, 0.16, '#6b4a2c', 0, 7.2, -3.3);
    stripeCoat(g, 0.7, 5.05, -3.05, 0, 0.75);
    box(g, 1.3, 2.6, 0.22, '#e8d9ba', -2.4, 5.6, -3.1);
    for (let i = 0; i < 3; i++) {
      const jar = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), mat(i % 2 ? '#b56b3c' : '#c98a4e', 0.75));
      jar.position.set(3.6 + i * 1.05, 0.5, 1.2);
      jar.scale.y = 1.15;
      jar.castShadow = true;
      g.add(jar);
    }
    bibleFig(g, -4.2, -1.8, 0.4, '#c96a3b', '#6b4a2f');
    bibleFig(g, 4.3, -2.2, -0.4, '#7d5bd6', '#4f3b2c');
  });

  function lantern(g, x, y, z, col = '#ffd88a') {
    box(g, 0.09, 2.2, 0.09, '#3a2a1c', x, y + 1.1, z);
    const bulb = new T.Mesh(new T.SphereGeometry(0.36, 14, 10), mat(col, 0.4));
    bulb.position.set(x, y, z);
    bulb.material.emissive = new T.Color(col);
    bulb.material.emissiveIntensity = 1.5;
    g.add(bulb);
    const shade = new T.Mesh(new T.ConeGeometry(0.54, 0.42, 10), mat('#3b2b1e', 0.7));
    shade.position.set(x, y + 0.44, z);
    shade.castShadow = true;
    g.add(shade);
  }
  function pig(g, x, z, ry = 0, s = 1) {
    const p = new T.Group();
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    p.scale.setScalar(s);
    g.add(p);
    box(p, 1.7, 0.95, 1.0, '#e59aa0', 0, 0.95, 0);
    box(p, 0.75, 0.68, 0.66, '#eaa6ab', 0.98, 1.0, 0);
    box(p, 0.32, 0.26, 0.42, '#d98088', 1.42, 0.92, 0);
    for (const sx of [-0.55, 0.55]) for (const sz of [-0.3, 0.3]) box(p, 0.26, 0.5, 0.26, '#d98a90', sx, 0.25, sz);
    for (const sz of [-0.24, 0.24]) box(p, 0.2, 0.26, 0.12, '#d47c84', 1.05, 1.38, sz);
    box(p, 0.16, 0.16, 0.16, '#e59aa0', -0.9, 1.05, 0);
    return p;
  }

  // PRODIGAL HOME at (72, 216): the gate, the lit porch lamp and Dad's good coat.
  makeSet('bible-prodigal-home', 72, 216, (g) => {
    bibleGround(g, '#d9b373', 84, 74, -6);
    box(g, 4.4, 0.12, 28, '#c9a46e', 0, 0.14, 3.0);
    g.add(house(0, -10.5, { w: 12, h: 5.8, d: 9, wall: '#dcb585', roof: '#8d5438', turn: 0 }));
    box(g, 5.6, 2.7, 0.28, '#5e3d26', 0, 2.2, -6.2);
    box(g, 6.4, 0.36, 4.0, '#b57a4a', 0, 5.9, -4.6);
    for (const sx of [-3.5, 3.5]) box(g, 0.34, 5.6, 0.34, '#6b4a2c', sx, 2.8, 0.8);
    box(g, 7.6, 0.28, 0.34, '#6b4a2c', 0, 5.55, 0.8);
    box(g, 0.28, 0.28, 2.4, '#6b4a2c', 2.0, 5.2, 1.9);
    lantern(g, 3.5, 6.25, 0.8, '#ffd88a');
    const coat = new T.Group();
    coat.position.set(-2.4, 4.4, 0.35);
    g.add(coat);
    box(coat, 1.5, 2.3, 0.34, '#2f6fb5', 0, 0, 0);
    box(coat, 0.5, 1.9, 0.36, '#2f6fb5', -1.0, -0.15, 0);
    box(coat, 0.5, 1.9, 0.36, '#2f6fb5', 1.0, -0.15, 0);
    box(coat, 1.56, 0.2, 0.38, '#f2c230', 0, 0.25, 0);
    box(coat, 0.5, 0.42, 0.38, '#e9e2d2', 0, 1.2, 0);
    box(g, 1.3, 2.6, 0.22, '#e8d9ba', 6.8, 4.4, -7.5);
    bibleTree(g, -9.4, -4.0, 1.05);
    for (let i = 0; i < 2; i++) {
      const jar = new T.Mesh(new T.SphereGeometry(0.5, 10, 7), mat(i % 2 ? '#b56b3c' : '#c98a4e', 0.75));
      jar.position.set(5.0 + i * 1.05, 0.5, 1.6);
      jar.scale.y = 1.15;
      g.add(jar);
    }
    bibleFig(g, 0.5, -1.4, -0.12, '#e9e2d2', '#5a4030', '#6b6b6b');
    bibleFig(g, 3.2, -5.4, -0.25, '#c96a3b', '#6b4a2f', '#2f2118');
  });

  // PRODIGAL CITY at (144, 216): bright stalls, lanterns and a party that eats the bag.
  makeSet('bible-prodigal-city', 144, 216, (g) => {
    bibleGround(g, '#cfa76d', 84, 74, -6);
    box(g, 6.4, 0.14, 36, '#c49a61', 0, 0.12, 0);
    g.add(house(-12.5, -14.0, { w: 10, h: 5.4, d: 8.5, wall: '#e2b98a', roof: '#8d5438', turn: 0.3 }));
    tent(g, -7.6, -8.8, 0.35, '#f2c230', '#e8452c');
    tent(g, 8.2, -9.2, -0.35, '#f4f1e8', '#2f7de8');
    tent(g, 10.9, -2.2, -0.55, '#7d5bd6', '#f2c230');
    box(g, 3.0, 0.24, 1.6, '#8a5a2c', 0, 1.2, 0.4);
    for (const sx of [-1.2, 1.2]) box(g, 0.2, 0.95, 0.2, '#6b4a2c', sx, 0.5, 0.4);
    for (let i = 0; i < 6; i++) {
      const coin = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.07, 8), mat('#f2c230', 0.3));
      coin.position.set(-0.8 + (i % 3) * 0.62, 1.37 + (i % 2) * 0.05, 0.1 + Math.floor(i / 3) * 0.38);
      g.add(coin);
    }
    lantern(g, -4.8, 7.2, -4.0, '#ffe08a');
    lantern(g, 4.8, 7.2, -4.0, '#ffd0a0');
    bibleFig(g, -2.6, 0.7, 0.25, '#e8452c', '#4f3b2c', '#2f2118');
    bibleFig(g, 2.3, 0.5, -0.25, '#2f7de8', '#5a4030', '#4a2f1e');
    bibleFig(g, 4.5, -1.8, -0.4, '#f2c230', '#4f3b2c', '#2f2118');
    bibleTree(g, -10.4, -6.6, 1.0);
  });

  // PRODIGAL PIGS at (216, 216): the food stall, the mud pen and the dropped bread.
  makeSet('bible-prodigal-pigs', 216, 216, (g) => {
    bibleGround(g, '#b58e5d', 84, 74, -6);
    box(g, 17.5, 0.1, 13, '#8d6c46', 0, 0.14, -2.2);
    for (const x of [-8, 0, 8]) box(g, 0.26, 2.3, 0.26, '#6b4a2c', x, 1.15, -8.4);
    for (const y of [0.9, 1.8]) box(g, 16.4, 0.22, 0.18, '#8a6238', 0, y, -8.4);
    for (const sx of [-8.2, 8.2]) {
      for (const z of [-5.2, 1.6]) box(g, 0.26, 2.2, 0.26, '#6b4a2c', sx, 1.1, z);
      for (const y of [0.9, 1.7]) box(g, 0.18, 0.22, 8.2, '#8a6238', sx, y, -3.4);
    }
    pig(g, -3.6, -3.6, 0.5, 1.0);
    pig(g, -0.4, -5.4, 0.2, 1.12);
    pig(g, 3.6, -4.2, -0.4, 1.0);
    box(g, 3.8, 0.78, 1.3, '#7a5431', 0.8, 0.52, -1.5);
    box(g, 3.3, 0.2, 0.86, '#3b2b1f', 0.8, 0.9, -1.5);
    for (let i = 0; i < 3; i++) box(g, 0.32, 0.16, 0.28, i % 2 ? '#e6c76e' : '#c98a4e', 0.0 + i * 0.55, 1.02, -1.5);
    tent(g, 9.3, -7.6, -0.4, '#f0e2c2', '#b45d3c');
    box(g, 3.4, 0.22, 1.5, '#8a5a2c', 7.6, 1.3, -3.6);
    for (const sx of [-1.25, 1.25]) box(g, 0.18, 1.25, 0.18, '#6b4a2c', 7.6 + sx, 0.66, -3.6);
    for (let i = 0; i < 2; i++) {
      const loaf = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), mat('#d99a4e', 0.8));
      loaf.position.set(6.9 + i * 0.9, 1.58, -3.6);
      loaf.scale.set(1.3, 0.7, 0.9);
      g.add(loaf);
    }
    box(g, 2.8, 0.16, 1.5, '#d8bd7a', -4.9, 0.24, 1.6);
    box(g, 0.8, 0.42, 0.5, '#c9a76a', -5.7, 0.5, 1.6);
    const coin = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.07, 10), mat('#f2c230', 0.3));
    coin.position.set(-1.6, 0.23, 2.1);
    g.add(coin);
    bibleTree(g, -10.4, -5.0, 1.0);
    bibleFig(g, 8.7, -5.6, -0.35, '#c96a3b', '#6b4a2f', '#2f2118');
  });

  // ================================================================ BloxTales valley sets (David and Goliath)
  function giantFig(g, x, z, ry = 0, scale = 2.2) {
    const c = Classic({ name: 'giant', top: { kind: 'jacket', color: '#5a4a3a', print: 'none', inner: '#3a2f28' }, pants: { kind: 'plain', color: '#3a2f28' }, hair: { style: 'short', color: '#2f2118' }, face: 'angry', seed: 44, scale: 1.0 });
    c.root.position.set(x, 0, z);
    c.root.rotation.y = ry;
    c.root.scale.setScalar(scale);
    c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    g.add(c.root);
    return c;
  }
  function fiveStones(g, x, z, count = 5, y = 0.42) {
    box(g, 2.5, 0.3, 1.5, '#9a8f7c', x, y - 0.15, z);
    for (let i = 0; i < count; i++) {
      const st = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), mat(i % 2 ? '#c9c2b4' : '#b3aca0', 0.9));
      st.position.set(x - 0.8 + i * 0.4, y + 0.16, z + (i % 2 ? 0.14 : -0.1));
      st.scale.set(1.15, 0.85, 1.0);
      st.castShadow = true;
      g.add(st);
    }
  }
  function stonePouch(g, x, y, z, count = 5) {
    box(g, 0.9, 0.7, 0.7, '#8a5a2c', x, y + 0.35, z);
    box(g, 0.5, 0.24, 0.5, '#6b4a2c', x, y + 0.78, z);
    for (let i = 0; i < count; i++) {
      const st = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), mat('#c9c2b4', 0.9));
      st.position.set(x - 0.26 + (i % 3) * 0.26, y + 0.86, z + (i > 2 ? 0.18 : -0.12));
      g.add(st);
    }
  }
  function spear(g, x, z, ry = 0, s = 1) {
    const p = new T.Group();
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    p.scale.setScalar(s);
    g.add(p);
    box(p, 0.16, 7.2, 0.16, '#6b4a2c', 0, 3.6, 0);
    const tip = new T.Mesh(new T.ConeGeometry(0.34, 1.1, 8), mat('#b9c2cc', 0.4));
    tip.position.set(0, 7.7, 0);
    tip.castShadow = true;
    p.add(tip);
  }
  function shield(g, x, y, z, ry = 0) {
    const sh = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 0.22, 16), mat('#7a5a3a', 0.7));
    sh.rotation.x = Math.PI / 2;
    sh.rotation.z = ry;
    sh.position.set(x, y, z);
    sh.castShadow = true;
    g.add(sh);
    const boss = new T.Mesh(new T.SphereGeometry(0.34, 12, 8), mat('#d9b25a', 0.4));
    boss.position.set(x, y, z + 0.16);
    g.add(boss);
  }

  // VALLEY at (0, 288): the river, the two camps and the giant shouting across the water.
  makeSet('bible-valley', 0, 288, (g) => {
    bibleGround(g, '#c9a46a', 84, 74, -6);
    box(g, 84, 0.1, 5.2, '#3f8fb5', 0, 0.13, 1.2);
    for (const zz of [-1.5, 3.9]) box(g, 84, 0.16, 0.8, '#d8c79a', 0, 0.16, zz);
    const hillL = new T.Mesh(new T.ConeGeometry(19, 9, 8), mat('#7f9a5a', 0.95));
    hillL.position.set(-25, 4.5, -18); hillL.castShadow = true; g.add(hillL);
    const hillR = new T.Mesh(new T.ConeGeometry(19, 9, 8), mat('#7f9a5a', 0.95));
    hillR.position.set(25, 4.5, -18); hillR.castShadow = true; g.add(hillR);
    tent(g, -11, -6.5, 0.25, '#e4d2b0', '#b45d3c');
    tent(g, -15, -11.5, 0.4, '#dccaa6', '#2f7de8');
    tent(g, 11, -6.5, -0.25, '#e4d2b0', '#7d5bd6');
    tent(g, 15, -11.5, -0.4, '#dccaa6', '#e8452c');
    bibleTree(g, -18, 4.5, 1.0);
    bibleTree(g, 18, 4.5, 1.0);
    giantFig(g, 0.4, -3.4, 0.05, 2.25);
    spear(g, 2.2, -3.0, 0.1, 1.15);
    shield(g, -1.5, 3.6, -2.6, 0.15);
    // five smooth stones on a flat rock near the river bank
    fiveStones(g, 2.6, 4.8, 5, 0.42);
    bibleFig(g, 0.2, 4.4, 0.1, '#e9e2d2', '#6b4a2f', '#4a2f1e', 0.78);
    bibleFig(g, -4.6, 5.2, 0.35, '#2f5d9e', '#4f3b2c', '#2f2118', 1.0);
    bibleFig(g, -7.2, 4.2, 0.5, '#c96a3b', '#5a4030', '#2f2118', 1.0);
    bibleFig(g, 6.8, 4.8, -0.4, '#7d5bd6', '#5a4030', '#2f2118', 1.0);
    for (let i = 0; i < 5; i++) {
      const rock = new T.Mesh(new T.SphereGeometry(0.35 + (i % 2) * 0.16, 8, 6), mat('#a89a80', 0.95));
      rock.position.set(-3.2 + i * 1.6, 0.2, 2.2 + (i % 2) * 0.5);
      rock.scale.y = 0.5;
      g.add(rock);
    }
  });

  // CAMP at (72, 288): Milo arrives with bread and cheese while the team hides.
  makeSet('bible-camp', 72, 288, (g) => {
    bibleGround(g, '#d6ad70', 84, 74, -6);
    tent(g, -10, -8.5, 0.3, '#e4d2b0', '#b45d3c');
    tent(g, 10.5, -9.0, -0.3, '#dccaa6', '#2f7de8');
    tent(g, 0, -13.5, 0, '#e8d9ba', '#7d5bd6');
    bibleTree(g, -14, 2.5, 1.05);
    bibleTree(g, 14, 2.0, 1.0);
    // low table with bread, cheese and the five stones in a pouch
    box(g, 4.4, 0.22, 2.0, '#8a5a2c', 3.4, 1.25, -1.0);
    for (const sx of [-1.7, 1.7]) box(g, 0.2, 1.15, 0.2, '#6b4a2c', 3.4 + sx, 0.6, -1.0);
    for (let i = 0; i < 3; i++) {
      const loaf = new T.Mesh(new T.SphereGeometry(0.36, 10, 7), mat('#d99a4e', 0.8));
      loaf.position.set(2.0 + i * 0.75, 1.62, -1.0);
      loaf.scale.set(1.25, 0.72, 0.95);
      loaf.castShadow = true;
      g.add(loaf);
    }
    for (let i = 0; i < 2; i++) {
      const cheese = new T.Mesh(new T.ConeGeometry(0.34, 0.42, 4), mat('#f2c230', 0.7));
      cheese.position.set(4.4 + i * 0.7, 1.58, -1.0);
      cheese.rotation.y = 0.6;
      g.add(cheese);
    }
    stonePouch(g, 5.6, 1.36, -1.0, 5);
    // Milo with the bread basket
    bibleFig(g, -0.6, 2.6, -0.25, '#e9e2d2', '#6b4a2f', '#4a2f1e', 0.78);
    box(g, 1.0, 0.55, 0.7, '#b57a4a', -1.2, 2.0, 2.2);
    for (let i = 0; i < 2; i++) {
      const loaf = new T.Mesh(new T.SphereGeometry(0.24, 8, 6), mat('#d99a4e', 0.8));
      loaf.position.set(-1.35 + i * 0.34, 2.34, 2.2);
      g.add(loaf);
    }
    // the team hiding around the camp
    bibleFig(g, -4.8, 1.2, 0.45, '#2f5d9e', '#4f3b2c', '#2f2118', 1.0);
    bibleFig(g, -7.0, 0.2, 0.6, '#c96a3b', '#5a4030', '#2f2118', 1.0);
    bibleFig(g, 6.2, 2.8, -0.5, '#7d5bd6', '#5a4030', '#2f2118', 1.0);
    bibleFig(g, 8.4, 1.2, -0.7, '#3f7d3c', '#4f3b2c', '#2f2118', 1.0);
  });

  // DUEL at (144, 288): the giant is down, Milo stands with the sling, the pouch is short one stone.
  makeSet('bible-duel', 144, 288, (g) => {
    bibleGround(g, '#c9a46a', 84, 74, -6);
    box(g, 84, 0.1, 4.2, '#3f8fb5', 0, 0.13, 5.6);
    const hillL = new T.Mesh(new T.ConeGeometry(18, 8, 8), mat('#7f9a5a', 0.95));
    hillL.position.set(-24, 4, -18); g.add(hillL);
    const hillR = new T.Mesh(new T.ConeGeometry(18, 8, 8), mat('#7f9a5a', 0.95));
    hillR.position.set(24, 4, -18); g.add(hillR);
    tent(g, -12, -8, 0.3, '#e4d2b0', '#b45d3c');
    tent(g, 12, -8, -0.3, '#dccaa6', '#2f7de8');
    bibleTree(g, -16, 2.0, 1.0);
    bibleTree(g, 16, 2.0, 1.0);
    // fallen giant
    const fallen = giantFig(g, 0.6, -2.4, 0.2, 2.25);
    fallen.root.rotation.x = -Math.PI / 2;
    fallen.root.position.set(0.6, 0.95, -2.4);
    spear(g, 4.6, -3.6, 1.1, 1.15);
    shield(g, -3.2, 0.35, -2.0, 0.5);
    // Milo with the sling
    const milo = bibleFig(g, -1.4, 1.6, 0.15, '#e9e2d2', '#6b4a2f', '#4a2f1e', 0.82);
    milo.pose({ armL: [30, 12], armR: [150, 18], legL: [0], legR: [0], torso: [-4, 0, 0], head: [-6, 0, 0] });
    // the pouch with four stones, and the one stone that fell
    stonePouch(g, 2.8, 0.3, 2.2, 4);
    const hit = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), mat('#c9c2b4', 0.9));
    hit.position.set(1.8, 0.28, -0.6);
    hit.scale.set(1.15, 0.85, 1.0);
    hit.castShadow = true;
    g.add(hit);
    // narrator with the empty purse
    bibleFig(g, -5.2, 3.2, 0.35, '#2f5d9e', '#4f3b2c', '#2f2118', 1.0);
    box(g, 0.7, 0.5, 0.6, '#8a5a2c', -5.8, 1.2, 2.6);
    // rival crew running for the hills
    bibleFig(g, 8.6, -5.4, 2.6, '#c96a3b', '#5a4030', '#2f2118', 1.0);
    bibleFig(g, 11.2, -6.6, 2.7, '#7d5bd6', '#5a4030', '#2f2118', 1.0);
    bibleFig(g, 13.6, -7.8, 2.8, '#3f7d3c', '#4f3b2c', '#2f2118', 1.0);
    // dust puffs
    for (let i = 0; i < 5; i++) {
      const d = new T.Mesh(new T.SphereGeometry(0.45 + (i % 2) * 0.2, 8, 6), mat('#d8c79a', 0.95));
      d.position.set(-2.4 + i * 1.3, 0.5 + (i % 2) * 0.2, -0.8 + (i % 3) * 0.5);
      d.scale.y = 0.7;
      g.add(d);
    }
  });

  // ================================================================ BloxTales Brainrot sets
  function goldMesh(g, geo, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(geo, mat('#f2c230', 0.28));
    m.material.metalness = 0.35;
    m.material.emissive = new T.Color('#f2c230');
    m.material.emissiveIntensity = 0.28;
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    g.add(m);
    return m;
  }
  function goldBull(g, x, y, z, s = 1) {
    const b = new T.Group();
    b.position.set(x, y, z);
    b.scale.setScalar(s);
    g.add(b);
    goldMesh(b, new T.BoxGeometry(4.4, 2.3, 2.1), 0, 2.6, 0);
    goldMesh(b, new T.BoxGeometry(1.6, 1.7, 1.8), 2.35, 2.9, 0);
    goldMesh(b, new T.BoxGeometry(1.0, 0.85, 1.1), 3.25, 2.45, 0);
    goldMesh(b, new T.BoxGeometry(0.3, 0.3, 1.3), 2.3, 3.85, 0);
    for (const sz of [-0.72, 0.72]) {
      goldMesh(b, new T.ConeGeometry(0.26, 1.1, 8), 2.15, 4.35, sz, 0.5, 0, 0.35);
      goldMesh(b, new T.BoxGeometry(0.3, 0.34, 0.12), 2.75, 3.6, sz * 0.62);
    }
    for (const sx of [-1.5, 1.45]) for (const sz of [-0.7, 0.7]) {
      goldMesh(b, new T.BoxGeometry(0.55, 1.55, 0.6), sx, 0.78, sz);
    }
    goldMesh(b, new T.BoxGeometry(0.24, 1.1, 0.24), -2.35, 2.5, 0, 0, 0, 0.35);
    goldMesh(b, new T.SphereGeometry(0.28, 10, 8), -2.6, 1.95, 0);
    for (const sz of [-0.62, 0.62]) {
      const eye = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), mat('#3b2b1f', 0.7));
      eye.position.set(3.78, 2.85, sz);
      b.add(eye);
    }
    return b;
  }
  function goldEarring(g, x, y, z) {
    goldMesh(g, new T.TorusGeometry(0.26, 0.07, 8, 18), x, y, z, Math.PI / 2, 0, 0);
  }
  function tableEarring(g, x, z, has = true) {
    box(g, 2.2, 0.22, 1.4, '#8a5a2c', x, 1.0, z);
    for (const sx of [-0.9, 0.9]) for (const sz of [-0.5, 0.5]) box(g, 0.16, 0.95, 0.16, '#6b4a2c', x + sx, 0.48, z + sz);
    if (has) goldEarring(g, x + 0.25, 1.18, z + 0.1);
    else goldMesh(g, new T.TorusGeometry(0.26, 0.07, 8, 18), x + 0.25, 1.18, z + 0.1, Math.PI / 2, 0, 0);
  }
  function speakerStack(g, x, z, ry = 0) {
    const p = new T.Group();
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    g.add(p);
    box(p, 2.2, 4.4, 1.8, '#1b1030', 0, 2.2, 0);
    for (const yy of [1.3, 3.1]) {
      const cone = new T.Mesh(new T.ConeGeometry(0.62, 0.34, 14), mat('#ff3c9c', 0.5));
      cone.rotation.x = Math.PI / 2;
      cone.position.set(0, yy, 1.0);
      cone.material.emissive = new T.Color('#ff3c9c');
      cone.material.emissiveIntensity = 0.5;
      p.add(cone);
    }
    box(p, 2.0, 0.2, 1.9, '#3df0ff', 0, 4.52, 0);
  }
  function phone(g, x, y, z, ry = 0) {
    const p = new T.Group();
    p.position.set(x, y, z);
    p.rotation.y = ry;
    g.add(p);
    box(p, 0.44, 0.78, 0.1, '#16161c', 0, 0, 0);
    const sc = box(p, 0.34, 0.6, 0.05, '#7ff3ff', 0, 0, 0.07);
    sc.material.emissive = new T.Color('#7ff3ff');
    sc.material.emissiveIntensity = 1.2;
  }
  function confetti(g, n = 26) {
    const cols = ['#ff3c9c', '#3df0ff', '#f2c230', '#7d5bd6', '#4cd964', '#e8452c'];
    for (let i = 0; i < n; i++) {
      const x = ((i * 29) % 27) - 13;
      const z = 8 - ((i * 17) % 20);
      const m = box(g, 0.34, 0.06, 0.22, cols[i % cols.length], x, 0.19 + (i % 3) * 0.01, z);
      m.rotation.y = i * 0.7;
    }
  }
  function crowdFig(g, x, z, ry, top, pants = '#4f3b2c', phoneAt = null) {
    const c = bibleFig(g, x, z, ry, top, pants, '#2f2118', 0.95);
    c.pose({
      armL: [150 + ((Math.round(x * 10) % 5) * 5), 20],
      armR: [150 - ((Math.round(z * 10) % 5) * 5), -20],
      legL: [0], legR: [0],
      torso: [-6, Math.sin(x + z) * 8, 0],
      head: [-10, Math.sin(z * 2) * 12, 0],
    });
    if (phoneAt) phone(g, x + phoneAt[0], 5.3 + phoneAt[1], z + phoneAt[2], ry);
    return c;
  }
  function brainrotSign(g, x, y, z, ry = 0, col = '#ff3c9c') {
    const sg = sign('BRAINROT', 11, 3.2, '#1b1030', col, 160);
    sg.position.set(x, y, z);
    sg.rotation.y = ry;
    g.add(sg);
    return sg;
  }

  // BRAINROT SQUARE at (0, 360): the town square with the gold bull on its pedestal.
  makeSet('brainrot-square', 0, 360, (g) => {
    bibleGround(g, '#c9a46a', 84, 74, -6);
    g.add(house(-15, -11, { w: 11, h: 6, d: 9, wall: '#f4e3c2', roof: '#e8452c', turn: 0.22 }));
    g.add(house(15, -11, { w: 11, h: 6, d: 9, wall: '#e8d9ba', roof: '#7d5bd6', turn: -0.22 }));
    g.add(house(-18, 4, { w: 9, h: 5.2, d: 8, wall: '#d9b373', roof: '#3f7d3c', turn: 1.2 }));
    for (const sx of [-4.8, 4.8]) box(g, 0.4, 9.2, 0.4, '#3a2a1c', sx, 4.6, -13.2);
    brainrotSign(g, 0, 11.4, -13.0, 0, '#ff3c9c');
    // pedestal + gold bull
    box(g, 7.0, 1.2, 5.0, '#6b4a2c', 0, 0.6, -2.6);
    box(g, 5.8, 0.8, 4.0, '#8a5a2c', 0, 1.6, -2.6);
    goldBull(g, 0, 2.0, -2.6, 1.0);
    speakerStack(g, -9.0, -4.8, 0.25);
    speakerStack(g, 9.0, -4.8, -0.25);
    // neon lamps
    lantern2(g, -11.5, 7.2, 2.0, '#ff3c9c');
    lantern2(g, 11.5, 7.2, 2.0, '#3df0ff');
    // Mia at the pedestal, Dan and Sam up front
    bibleFig(g, -3.0, -0.2, 0.55, '#ff3c9c', '#4f3b2c', '#2f2118', 0.95);
    crowdFig(g, 1.6, 6.2, -0.15, '#3df0ff');
    bibleFig(g, -2.2, 6.8, 0.2, '#2f5d9e', '#4f3b2c', '#2f2118', 1.0);
    crowdFig(g, -7.2, 2.8, 0.5, '#f2c230', '#4f3b2c', [0.2, 0.2, 0.1]);
    crowdFig(g, 7.4, 2.6, -0.5, '#7d5bd6', '#4f3b2c', [-0.2, 0.1, 0.1]);
    crowdFig(g, 4.8, 5.2, -0.2, '#4cd964', '#4f3b2c', [0.1, 0.1, 0.1]);
    crowdFig(g, -4.6, 4.9, 0.25, '#e8452c');
    crowdFig(g, 9.6, 0.4, -0.7, '#ff3c9c');
    crowdFig(g, -9.8, 0.2, 0.7, '#3df0ff');
    // table with the one small gold earring
    tableEarring(g, -3.8, 5.6, true);
    confetti(g, 30);
    bibleTree(g, -19, 9.5, 1.05);
    bibleTree(g, 19, 9.5, 1.0);
  });

  // BRAINROT MOB at (72, 360): the crowd loses it around the bull.
  makeSet('brainrot-mob', 72, 360, (g) => {
    bibleGround(g, '#c9a46a', 84, 74, -6);
    g.add(house(-14, -12, { w: 11, h: 6, d: 9, wall: '#f4e3c2', roof: '#e8452c', turn: 0.2 }));
    g.add(house(14, -12, { w: 11, h: 6, d: 9, wall: '#e8d9ba', roof: '#7d5bd6', turn: -0.2 }));
    brainrotSign(g, 0, 11.0, -14.0, 0, '#3df0ff');
    box(g, 7.4, 1.2, 5.2, '#6b4a2c', 0.4, 0.6, -4.2);
    box(g, 6.2, 0.8, 4.2, '#8a5a2c', 0.4, 1.6, -4.2);
    goldBull(g, 0.4, 2.0, -4.2, 1.12);
    speakerStack(g, -7.6, -3.8, 0.35);
    speakerStack(g, 8.2, -3.8, -0.35);
    speakerStack(g, -11.8, 2.6, 0.7);
    lantern2(g, -9.5, 7.0, 1.0, '#f2c230');
    lantern2(g, 9.8, 7.0, 1.0, '#ff3c9c');
    // ring of dancers and flashing phones
    const ring = [
      [-5.2, 2.4, 0.5, '#ff3c9c'], [5.4, 2.2, -0.5, '#3df0ff'], [-2.6, 4.6, 0.2, '#f2c230'],
      [2.8, 4.7, -0.2, '#7d5bd6'], [6.8, 5.4, -0.4, '#4cd964'], [-6.8, 5.2, 0.4, '#e8452c'],
      [-8.8, 0.4, 0.7, '#f2c230'], [8.9, 0.2, -0.7, '#ff3c9c'], [0.2, 6.8, 0, '#e8452c'],
      [-4.0, 7.0, 0.2, '#3df0ff'], [4.2, 7.0, -0.2, '#f2c230'],
    ];
    ring.forEach((r, i) => crowdFig(g, r[0], r[1], r[2], r[3], '#4f3b2c', i % 3 === 0 ? [0.25, 0.25, 0.15] : (i % 3 === 1 ? [-0.25, 0.15, 0.1] : null)));
    bibleFig(g, -2.4, -1.4, 0.6, '#ff3c9c', '#4f3b2c', '#2f2118', 1.0);
    tableEarring(g, -4.2, 6.2, true);
    confetti(g, 42);
  });

  // BRAINROT ASH at (144, 360): broken gold, two stone slabs, Joe, and the one earring left on the table.
  makeSet('brainrot-ash', 144, 360, (g) => {
    bibleGround(g, '#b99a6a', 84, 74, -6);
    g.add(house(-15, -12, { w: 11, h: 6, d: 9, wall: '#b9a98c', roof: '#7a3f33', turn: 0.22 }));
    g.add(house(15, -12, { w: 11, h: 6, d: 9, wall: '#b0a07f', roof: '#4f3b58', turn: -0.22 }));
    const sg = brainrotSign(g, -2.0, 2.2, -12.4, 0.35, '#8a6a7d');
    sg.rotation.z = -0.16;
    // broken pedestal and scattered gold leftovers
    box(g, 7.0, 1.0, 5.0, '#6b4a2c', 0, 0.5, -3.2);
    box(g, 3.6, 0.7, 2.6, '#8a5a2c', 1.4, 1.25, -2.8, 0.2);
    goldMesh(g, new T.BoxGeometry(1.7, 0.7, 0.9), -1.8, 0.45, 0.6, 0.2, 0.5, 0.15);
    goldMesh(g, new T.BoxGeometry(1.2, 0.55, 0.8), 2.2, 0.4, 1.6, 0.1, -0.4, -0.2);
    goldMesh(g, new T.BoxGeometry(1.0, 0.45, 0.7), 0.4, 0.35, 2.6, 0.3, 0.8, 0.1);
    goldMesh(g, new T.ConeGeometry(0.22, 0.9, 8), -3.0, 0.45, -1.0, 1.2, 0.3, 0.2);
    goldMesh(g, new T.SphereGeometry(0.32, 10, 8), 3.4, 0.4, -0.2);
    // two stone slabs dropped in the dirt
    box(g, 1.9, 0.34, 2.9, '#a9a59a', -3.3, 0.25, -0.6, 0, 0.35, 0.08);
    box(g, 1.9, 0.34, 2.9, '#b3afa2', -5.0, 0.25, 0.2, 0, 0.8, -0.06);
    // ash and dust piles
    for (let i = 0; i < 9; i++) {
      const d = new T.Mesh(new T.SphereGeometry(0.5 + (i % 3) * 0.22, 10, 7), mat(i % 2 ? '#8f8778' : '#7c7568', 0.95));
      d.position.set(-4.0 + i * 1.1, 0.35 + (i % 2) * 0.12, 1.6 + (i % 3) * 0.8);
      d.scale.y = 0.55;
      g.add(d);
    }
    // Joe with the two slabs, Sam running to him, Dan alone at the side
    bibleFig(g, -3.0, -2.4, 0.25, '#e9e2d2', '#5a4030', '#5a4030', 1.08);
    const sam = bibleFig(g, -0.7, 0.6, 0.55, '#3df0ff', '#4f3b2c', '#2f2118', 0.95);
    sam.pose({ armL: [140, 20], armR: [140, -20], legL: [0], legR: [0], torso: [-6, 0, 0], head: [-8, 0, 0] });
    bibleFig(g, 5.2, 5.0, 2.5, '#2f5d9e', '#4f3b2c', '#2f2118', 1.0);
    // the one small gold earring left on the table
    tableEarring(g, -3.8, 5.4, true);
    bibleTree(g, -18, 3.0, 1.05);
    bibleTree(g, 18, 2.0, 1.0);
  });

  function lantern2(g, x, y, z, col = '#ffd88a') {
    box(g, 0.12, y, 0.12, '#3a2a1c', x, y / 2, z);
    const bulb = new T.Mesh(new T.SphereGeometry(0.4, 14, 10), mat(col, 0.4));
    bulb.position.set(x, y, z);
    bulb.material.emissive = new T.Color(col);
    bulb.material.emissiveIntensity = 1.6;
    g.add(bulb);
  }
  // ================================================================ animation helpers
  function rigShow(C, x, y, z, ry) {
    C.root.visible = true;
    C.root.position.set(x, y, z);
    C.root.rotation.set(0, ry, 0);
  }
  function rigHide(...list) {
    for (const C of list) if (C) C.root.visible = false;
  }
  function poseIdle(C, t, { ph = 0, headX = 0, headY = null, armL = null, armR = null, torso = null } = {}) {
    const b = Math.sin(t * 1.9 + ph) * 2.2;
    C.pose({
      armL: armL || [b, 8],
      armR: armR || [-b, 8],
      legL: [0], legR: [0],
      torso: torso || [0, Math.sin(t * 1.2 + ph) * 2, 0],
      head: [headX, headY === null ? Math.sin(t * 1.1 + ph) * 6 : headY, Math.sin(t * 0.8 + ph) * 1.5],
    });
  }
  function poseWave(C, t, side = 'R', hi = 150) {
    const s = Math.sin(t * 8.2) * 15;
    const up = [hi + s, 16];
    const down = [Math.sin(t * 1.8) * 4, 8];
    C.pose({
      armL: side === 'L' ? up : down,
      armR: side === 'R' ? up : down,
      legL: [0], legR: [0],
      torso: [0, Math.sin(t * 3) * 4, 0],
      head: [-4, Math.sin(t * 2) * 7, 0],
    });
  }
  function poseArmsUp(C, t, amt = 1, ph = 0) {
    const s = Math.sin(t * 7 + ph) * 16;
    C.pose({
      armL: [150 + s, 20 * amt],
      armR: [150 - s, 20 * amt],
      legL: [0], legR: [0],
      torso: [-6 * amt, Math.sin(t * 5 + ph) * 5, 0],
      head: [-10 * amt, Math.sin(t * 2.4 + ph) * 12, 0],
    });
  }
  function spinWheels(car, t, speed = 9) {
    const wheels = car?.userData?.wheels;
    if (wheels) for (const wh of wheels) wh.rotation.x = -(t * speed) % (Math.PI * 2);
    const body = car?.userData?.body;
    if (body) body.rotation.x = Math.sin(t * 12) * 0.007;
  }
  function buzz(car, t, amt = 0.04) {
    if (car) car.position.y = (car.userData.baseY ?? 0.12) + Math.abs(Math.sin(t * 18)) * amt;
  }
  function animToilet(toilet, t, excited) {
    if (!toilet) return;
    const p = toilet.userData.parts || {};
    toilet.position.y = Math.abs(Math.sin(t * 3.2)) * 0.14;
    const legs = [['legL', 1], ['legR', -1]];
    for (const [id, s] of legs) {
      const m = p[id];
      if (!m) continue;
      resetPart(m);
      const ph = t * 4.2 + (s > 0 ? 0 : Math.PI);
      m.rotation.x = Math.sin(ph) * 0.55;
      m.position.y = m.userData.basePos.y + Math.max(0, Math.cos(ph)) * 0.2;
    }
    for (const [id, s] of [['armL', -1], ['armR', 1]]) {
      const m = p[id];
      if (!m) continue;
      resetPart(m);
      m.rotation.z += s * (Math.sin(t * 2.7 + (s > 0 ? 0 : 1.3)) * 0.32 + (excited ? 0.45 : 0.05));
      m.rotation.x = Math.sin(t * 3.3 + s) * 0.28;
    }
    if (p.lid) {
      resetPart(p.lid);
      p.lid.rotation.x += Math.sin(t * (excited ? 8.5 : 2.4)) * (excited ? 0.2 : 0.07) - (excited ? 0.14 : 0);
    }
    for (const id of ['handL', 'handR']) {
      const m = p[id];
      if (!m) continue;
      resetPart(m);
      m.position.y += Math.sin(t * 5.6 + (id === 'handL' ? 0 : 1.4)) * 0.18;
    }
    for (const id of ['cap', 'visor']) {
      const m = p[id];
      if (!m) continue;
      resetPart(m);
      m.rotation.z = Math.sin(t * 2.6) * 0.07;
    }
    for (const id of ['pupilL', 'pupilR']) {
      const m = p[id];
      if (!m) continue;
      resetPart(m);
      m.position.x += Math.sin(t * 1.6) * 0.13;
    }
  }
  function animGps(gps, t, glow) {
    if (!gps) return;
    const p = gps.userData.parts || {};
    gps.position.y = (gps.userData.basePosY ?? (gps.userData.basePosY = gps.position.y)) + Math.sin(t * 2.2) * 0.05;
    if (p.pin) {
      resetPart(p.pin);
      const k = 1 + Math.sin(t * 6.5) * 0.22;
      p.pin.scale.set(k, k, k);
      p.pin.position.y += Math.abs(Math.sin(t * 3.2)) * 0.12;
    }
    if (p.screen) {
      const glowK = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(t * 6.5));
      p.screen.material.color.setRGB(glowK, 1, glowK * 0.95);
    }
    if (glow) glow.intensity = 45 + (0.5 + 0.5 * Math.sin(t * 6.5)) * 70;
  }
  function setCam(cx, cz, pos, look, fov) {
    camera.position.set(cx + pos[0], pos[1], cz + pos[2]);
    camera.lookAt(cx + look[0], look[1], cz + look[2]);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  const mix = (a, b, k) => a + (b - a) * k;
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const lp = (a, b, p) => [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2], b[2], p)];

  // ================================================================ per-shot staging
  function stage(sceneName, t, st, p, sentence) {
    const text = sentence?.text || '';
    switch (sceneName) {
      // ---------------- TOWN opening
      case 'town': {
        const r = R.town, { cx, cz } = r;
        rigHide(r.neighbors[0], r.neighbors[1], r.neighbors[2]);
        rigShow(r.narrator, 0, 0, 1.2, Math.sin(t * 0.7) * 0.22);
        r.narrator.setFace('smile');
        poseWave(r.narrator, t, 'R', 142);
        r.car.visible = true;
        r.car.position.set(5.2, 0.12, 6.2);
        r.car.rotation.set(0, -0.55, 0);
        r.narrator.root.position.y = Math.abs(Math.sin(t * 1.6)) * 0.04;
        const k = ease(p);
        setCam(cx, cz, [mix(0.8, -0.3, k) + Math.sin(t * 0.4) * 0.5, mix(5.0, 4.5, k), mix(13.5, 8.8, k)], [0, mix(5.6, 4.7, k), 0.4], 46);
        shake(camera, t, 0.15);
        break;
      }
      // ---------------- TOWN NEIGHBORS shouting
      case 'town-neighbors': {
        const r = R.town, { cx, cz } = r;
        const pos = [[-3.5, 0, 0.3], [0, 0, -0.7], [3.5, 0, 0.3]];
        r.neighbors.forEach((n, i) => {
          rigShow(n, pos[i][0], 0, pos[i][2], -pos[i][0] * 0.12);
          n.setFace(['happy', 'laugh', 'grin'][i % 3]);
          poseArmsUp(n, t, 1, i * 1.3);
          n.root.position.y = Math.abs(Math.sin(t * 5.2 + i * 1.4)) * 0.55;
        });
        rigShow(r.narrator, 0.7, 0, 4.0, 2.55);
        r.narrator.setFace(p < 0.55 ? 'angry' : 'mad');
        poseIdle(r.narrator, t, { headX: -6, headY: Math.sin(t * 6) * 14, armL: [10, 10], armR: [10, 10], torso: [4, Math.sin(t * 4) * 4, 0] });
        r.car.visible = false;
        if (p < 0.55) {
          const k = ease(p / 0.55);
          setCam(cx, cz, [mix(-7.4, 6.6, k), 5.4, 10.4], [mix(-1.4, 1.4, k), 4.2, 0.1], 44);
        } else {
          const k = ease((p - 0.55) / 0.45);
          setCam(cx, cz, [mix(2.9, 2.4, k), 4.9, mix(8.6, 7.4, k)], [0.7, 4.55, 4.0], 38);
        }
        break;
      }
      // ---------------- CAR LEAVE: packs bags, car drives off
      case 'car-leave': {
        const r = R.carLeave, { cx, cz } = r;
        const k = ease(p);
        rigShow(r.narrator, -4.1, 0, 2.4, -0.35);
        r.narrator.setFace(p < 0.6 ? 'sad' : 'frown');
        if (p < 0.55) poseWave(r.narrator, t, 'R', 145);
        else poseIdle(r.narrator, t, { headX: -4, headY: -0.4, armL: [4, 8], armR: [4, 8] });
        r.car.visible = true;
        r.car.rotation.set(0, Math.PI, 0);
        const carZ = mix(1.2, -15, Math.pow(p, 1.25));
        r.car.position.set(0, 0.12, carZ);
        spinWheels(r.car, t, 10 + p * 8);
        buzz(r.car, t, 0.025);
        if (r.suitcase) {
          r.suitcase.position.y = 0.14 + Math.abs(Math.sin(t * 2.4)) * 0.04;
          r.suitcase.rotation.z = Math.sin(t * 1.8) * 0.03;
        }
        setCam(cx, cz, [mix(4.6, 2.4, k), 4.9, mix(11.4, 7.8, k)], [0, 3.7, mix(0.6, carZ * 0.55, k)], 46);
        shake(camera, t, 0.2);
        break;
      }
      // ---------------- WELCOME TO OHIO sign
      case 'welcome-sign': {
        const r = R.welcome, { cx, cz } = r;
        const k = ease(p);
        rigShow(r.narrator, 3.4, 0, 2.6, -0.4);
        r.narrator.setFace(p < 0.42 ? 'oh' : 'frown');
        poseIdle(r.narrator, t, { headX: -8 + Math.sin(t * 2) * 3, headY: -0.35 + Math.sin(t * 1.4) * 0.1, armL: [8, 8], armR: [152 + Math.sin(t * 4) * 10, 14] });
        r.car.visible = true;
        r.car.rotation.set(0, Math.PI, 0);
        const carZ = mix(6.6, 2.2, k);
        r.car.position.set(0, 0.12, carZ);
        spinWheels(r.car, t, 8);
        const sb = modelPart(r.signModel, 'board');
        if (sb) { resetPart(sb); sb.rotation.z = Math.sin(t * 1.2) * 0.006; }
        const look = lp([0.4, 7.8, -5.2], [1.4, 5.2, -0.6], Math.sin(k * Math.PI) * 0.5 + k * 0.3);
        setCam(cx, cz, [mix(6.6, 2.2, k), mix(4.4, 5.5, k), mix(12.6, 11.4, k)], look, 46);
        break;
      }
      // ---------------- FOREST shortcut
      case 'forest': {
        const r = R.forest, { cx, cz } = r;
        const z = 3.4 - p * 6.8;
        const x = Math.sin(t * 0.9) * 0.5;
        r.narrator.root.visible = true;
        r.narrator.root.position.set(x, 0, z);
        r.narrator.root.rotation.set(0, Math.PI + Math.sin(t * 0.8) * 0.25, 0);
        r.narrator.walk(t * 10.5, 34, 0);
        r.narrator.setFace(p < 0.5 ? 'worried' : 'scared');
        r.narrator.pose({ head: [-4, Math.sin(t * 1.6) * 26, 0] });
        r.narrator.root.position.y += Math.abs(Math.sin(t * 1.4)) * 0.03;
        setCam(cx, cz, [mix(-2.6, -0.9, p), 4.8, mix(11.2, 9.0, p)], [x, 4.1, z - 0.6], 48);
        shake(camera, t, 0.3);
        break;
      }
      // ---------------- GAS STATION establishing
      case 'gas-station': {
        const r = R.gas, { cx, cz } = r;
        const k = ease(p);
        rigShow(r.narrator, -3.9, 0, 5.0, 0.65);
        r.narrator.setFace('oh');
        poseIdle(r.narrator, t, { headX: -6, headY: 0.5, armL: [22 + Math.sin(t * 2.2) * 5, 14], armR: [22 - Math.sin(t * 2.2) * 5, 14] });
        r.car.visible = true;
        r.car.position.set(-5.0, 0.12, 9.2);
        r.car.rotation.set(0, 0.35, 0);
        animToilet(r.toilet, t, false);
        setCam(cx, cz, [mix(7.8, 4.6, k), mix(6.4, 5.4, k), mix(16.5, 13.0, k)], [0.4, 5.2, 1.2], 46);
        break;
      }
      // ---------------- TOILET CASHIER dialogue
      case 'toilet-cashier': {
        const r = R.gas, { cx, cz } = r;
        const excited = /fanum|escape|whisper/i.test(text);
        rigShow(r.narrator, -3.9, 0, 4.4, 0.8);
        r.narrator.setFace(/fanum|escape/i.test(text) ? 'scared' : 'worried');
        poseIdle(r.narrator, t, { headX: -10, headY: 0.55 + Math.sin(t * 1.6) * 0.08, armL: [55 + Math.sin(t * 2.3) * 8, 12], armR: [55 - Math.sin(t * 2.3) * 8, 12], torso: [-4, Math.sin(t * 1.4) * 3, 0] });
        r.narrator.root.position.y = Math.abs(Math.sin(t * 11)) * 0.02;
        r.car.visible = false;
        animToilet(r.toilet, t, excited);
        if (p < 0.42) {
          const k = ease(p / 0.42);
          setCam(cx, cz, [mix(-3.4, -1.0, k), 5.8, mix(16.5, 13.5, k)], [-0.6, 5.3, 1.4], 46);
        } else {
          const k = ease((p - 0.42) / 0.58);
          setCam(cx, cz, [mix(4.4, 2.6, k), mix(6.6, 6.2, k), mix(14.5, 11.5, k)], [0.5, 5.4, 1.4], mix(46, 42, k));
        }
        shake(camera, t, excited ? 0.45 : 0.15);
        break;
      }
      // ---------------- GATE + MAYOR
      case 'gate-mayor': {
        const r = R.gate, { cx, cz } = r;
        const ask = /how did you get here/i.test(text);
        const smug = /smile|no exit|hero|before me/i.test(text);
        rigShow(r.narrator, -4.4, 0, 4.0, 2.45);
        r.narrator.setFace(ask ? 'shout' : /floored|border/i.test(text) ? 'determined' : 'scared');
        if (ask) poseArmsUp(r.narrator, t, 0.9, 0.4);
        else if (smug) poseIdle(r.narrator, t, { headX: -6, headY: 0.25, armL: [8, 10], armR: [8, 10] });
        else poseIdle(r.narrator, t, { headX: -8, headY: 0.3, armL: [20, 12], armR: [20, 12] });
        rigShow(r.mayor, 1.3, 0, -1.9, 0);
        r.mayor.setFace(smug ? 'smirk' : ask ? 'grin' : 'smile');
        if (/no exit|pointed|gps/i.test(text)) {
          r.mayor.pose({ armL: [Math.sin(t * 2) * 5, 8], armR: [72 + Math.sin(t * 3) * 6, 24], legL: [0], legR: [0], torso: [0, 6, 0], head: [-4, -10, 0] });
        } else if (ask) {
          r.mayor.pose({ armL: [30, 35], armR: [30, 35], legL: [0], legR: [0], torso: [-2, Math.sin(t * 2.5) * 5, 0], head: [-6, Math.sin(t * 2) * 8, 0] });
        } else {
          r.mayor.pose({ armL: [Math.sin(t * 1.8) * 5, 8], armR: [92 + Math.sin(t * 6) * 14, 22], legL: [0], legR: [0], torso: [0, Math.sin(t * 2) * 4, 0], head: [-4, Math.sin(t * 1.6) * 8, 0] });
        }
        r.car.visible = true;
        r.car.rotation.set(0, Math.PI, 0);
        if (/floored|border/i.test(text)) {
          r.car.position.set(0, 0.12, mix(7.4, 2.8, ease(p)));
          spinWheels(r.car, t, 11);
          buzz(r.car, t, 0.028);
        } else {
          r.car.position.set(0, 0.12, 2.8);
        }
        const gp = modelPart(r.gate, 'gateSign');
        if (gp) { resetPart(gp); gp.position.z += Math.sin(t * 2.2) * 0.03; }
        if (ask) {
          const k = ease(p);
          setCam(cx, cz, [mix(-1.4, -2.8, k), mix(5.8, 5.4, k), mix(12.6, 10.6, k)], [-3.8, 4.8, 4.0], 42);
          shake(camera, t, 1.0 * (1 - p * 0.6));
        } else if (/smile|no exit/i.test(text)) {
          const k = ease(p);
          setCam(cx, cz, [mix(3.6, 2.2, k), 5.9, mix(11.5, 9.2, k)], [1.0, 5.2, -1.9], 38);
        } else {
          const k = ease(p);
          setCam(cx, cz, [mix(6.2, 3.8, k), mix(7.8, 7.0, k), mix(23, 18.5, k)], [0, 5.8, -4.0], 46);
        }
        break;
      }
      // ---------------- CAR GPS
      case 'car-gps': {
        const r = R.gps, { cx, cz } = r;
        const k = ease(p);
        rigShow(r.narrator, 3.8, 0, 3.4, -0.78);
        r.narrator.setFace(/gps|destination/i.test(text) ? 'scared' : 'shock');
        poseIdle(r.narrator, t, { headX: -8, headY: -0.55, armL: [8, 8], armR: [88 + Math.sin(t * 3.2) * 8, 6], torso: [2, -6, 0] });
        r.car.visible = true;
        r.car.position.set(0, 0.12, -3.4);
        r.car.rotation.set(0, 0, 0);
        animGps(r.gps, t, r.glow);
        const fov = mix(42, 36, k);
        setCam(cx, cz, [mix(1.6, 0.5, k), mix(5.9, 5.4, k), mix(11.5, 8.8, k)], [0, 4.95, 1.1], fov);
        shake(camera, t, 0.35);
        break;
      }
      // ---------------- BACK SEAT neighbors
      case 'back-seat': {
        const r = R.backseat, { cx, cz } = r;
        const late = p >= 0.5;
        const k = late ? ease((p - 0.5) / 0.5) : ease(p / 0.5);
        r.car.visible = true;
        r.car.position.set(0, 0.12, -2.4);
        r.car.rotation.set(0, Math.PI, 0);
        r.car.userData.body && (r.car.userData.body.rotation.x = Math.sin(t * 9) * 0.004);
        const base = [[-2.6, 0, 3.2], [0, 0, 4.1], [2.6, 0, 3.2]];
        r.neighbors.forEach((n, i) => {
          const lean = late && i === 1 ? k * 1.0 : Math.sin(t * 2 + i) * 0.12;
          rigShow(n, base[i][0], 0, base[i][2] + lean, -base[i][0] * 0.1);
          n.setFace(late && i === 1 ? 'smirk' : ['grin', 'happy', 'laugh'][i % 3]);
          if (late && i === 1) {
            n.pose({ armL: [40, 10], armR: [118 + Math.sin(t * 4) * 8, 8], legL: [0], legR: [0], torso: [10, 0, 0], head: [-10, 0, 0] });
          } else {
            poseArmsUp(n, t, i === 0 ? 0.45 : 0.8, i * 1.1);
            n.root.position.y = Math.abs(Math.sin(t * 4.6 + i * 1.3)) * 0.28;
          }
        });
        rigShow(r.narrator, 3.9, 0, 6.8, 2.35);
        r.narrator.setFace(late ? 'worried' : 'scared');
        poseIdle(r.narrator, t, { headX: -6, headY: -0.5 + Math.sin(t * 1.2) * 0.1, armL: [20, 10], armR: [20, 10], torso: [3, Math.sin(t * 1.3) * 4, 0] });
        if (!late) {
          setCam(cx, cz, [mix(-1.2, 1.0, k), 6.0, mix(16.0, 14.2, k)], [0.2, 4.3, 3.0], 46);
        } else {
          setCam(cx, cz, [mix(3.0, 1.0, k), 5.9, mix(13.2, 11.2, k)], [0.4, 4.35, 3.4], 42);
        }
        break;
      }
      // ---------------- DUMPSTER hiding
      case 'dumpster': {
        const r = R.dumpster, { cx, cz } = r;
        const k = ease(p);
        rigShow(r.narrator, 4.3, -0.85, 0.3, -0.45);
        r.narrator.setFace('worried');
        poseIdle(r.narrator, t, { headX: -10 + Math.sin(t * 2.4) * 3, headY: -0.3 + Math.sin(t * 2.8) * 0.25, armL: [56 + Math.sin(t * 6) * 8, 28], armR: [132 - Math.sin(t * 6) * 10, 26], torso: [4, Math.sin(t * 2) * 3, 0] });
        r.narrator.root.position.y = -0.85 + Math.sin(t * 13) * 0.025;
        const lid = modelPart(r.dumpster, 'lid');
        if (lid) {
          resetPart(lid);
          lid.rotation.x += Math.sin(t * 3.4) * 0.12;
          lid.position.y += Math.sin(t * 3.4) * 0.1;
        }
        const handle = modelPart(r.dumpster, 'lidHandle');
        if (handle) { resetPart(handle); handle.rotation.x += Math.sin(t * 3.4) * 0.12; handle.position.y += Math.sin(t * 3.4) * 0.1; }
        setCam(cx, cz, [mix(5.2, 2.6, k), mix(5.6, 5.0, k), mix(15.5, 12.8, k)], [1.0, mix(3.3, 3.6, k), -0.6], 44);
        break;
      }
      // ---------------- FINALE wide town
      case 'finale': {
        const r = R.town, { cx, cz } = r;
        rigShow(r.narrator, 0, 0, 1.2, 0);
        r.narrator.setFace('smile');
        poseWave(r.narrator, t, 'R', 140);
        r.neighbors.forEach((n, i) => {
          rigShow(n, [-4.6, -2.4, 2.4][i], 0, [0.3, -0.9, -0.9][i], 0);
          n.setFace(['happy', 'grin', 'laugh'][i]);
          poseWave(n, t, i % 2 ? 'L' : 'R', 145);
        });
        r.car.visible = true;
        r.car.position.set(5.4, 0.12, 6.2);
        r.car.rotation.set(0, -0.6, 0);
        const k = ease(p);
        setCam(cx, cz, [mix(0.6, -0.4, k), mix(5.0, 8.4, k), mix(10.4, 18.2, k)], [0, 4.4, 0.2], 48);
        break;
      }
      // ---------------- HOUSE
      case 'house': {
        const r = R.house, { cx, cz } = r;
        const k = ease(p);
        rigShow(r.narrator, 0, 0, 6.2, 0);
        r.narrator.setFace('happy');
        poseWave(r.narrator, t, 'R', 146);
        setCam(cx, cz, [mix(0.9, 0.1, k), 4.9, mix(16.6, 12.2, k)], [0, 4.7, 2.4], 46);
        break;
      }
      // ---------------- ROAD
      case 'road': {
        const r = R.road, { cx, cz } = r;
        const k = ease(p);
        rigShow(r.narrator, 4.3, 0, 3.0, -0.2);
        r.narrator.setFace('smile');
        poseWave(r.narrator, t, 'R', 140);
        r.car.visible = true;
        r.car.position.set(0, 0.12, 0.6);
        r.car.rotation.set(0, Math.PI, 0);
        spinWheels(r.car, t, 6);
        setCam(cx, cz, [mix(-3.4, 3.8, k), 4.5, mix(10.4, 9.4, k)], [0, 3.7, 0.6], 46);
        break;
      }
      // ---------------- STAGE (generic fallback)
      case 'stage':
      default: {
        const r = R.stage, { cx, cz } = r;
        rigShow(r.narrator, 0, 0, 1.4, 0);
        r.narrator.setFace('smile');
        poseWave(r.narrator, t, 'R', 142);
        const a = -0.38 + p * 0.76;
        setCam(cx, cz, [Math.sin(a) * 11.5, 4.9, 1.2 + Math.cos(a) * 11.5], [0, 4.5, 0.8], 46);
        break;
      }
    }
  }

  // First-person POV for BloxTales: eye-height camera on the active set, looking toward the
  // action, with a handheld bob. The protagonist rig is hidden by update() in this mode.
  function stageFirstPerson(sceneName, t, p, setKey, sentence) {
    const r = R[setKey];
    if (!r) return;
    const text = sentence?.text || '';
    const bob = Math.sin(t * 2.3) * 0.055 + Math.sin(t * 4.9 + 0.4) * 0.024;
    const sway = Math.sin(t * 1.7 + 0.3) * 0.09;
    let eye = [0, 4.9, 9.0];
    let look = [0, 4.5, 0.4];
    let fov = 52;
    switch (sceneName) {
      case 'town':
        eye = [0.4 + Math.sin(t * 0.6) * 0.35, 4.9, 8.4];
        look = [0, 4.7, -3.0];
        break;
      case 'bible-oldtown':
        eye = [0.6 + Math.sin(t * 0.6) * 0.32, 4.8, 9.2];
        look = [0, 4.2, -3.0];
        fov = 52;
        break;
      case 'bible-well':
        eye = [0.4 + Math.sin(t * 0.5) * 0.28, 4.8, 8.8];
        look = [0, 2.8, -3.6];
        fov = 52;
        break;
      case 'bible-caravan':
        eye = [2.2 + Math.sin(t * 0.6) * 0.35, 4.8, 9.6];
        look = [0, 3.4, -4.4];
        fov = 54;
        break;
      case 'bible-home':
        eye = [0.8 + Math.sin(t * 0.6) * 0.3, 4.7, 10.2];
        look = [0.3, 4.7, -3.0];
        fov = 48;
        break;
      case 'bible-prodigal-home':
        eye = [0.7 + Math.sin(t * 0.6) * 0.32, 4.8, 10.6];
        look = [0.4, 4.7, -3.2];
        fov = 50;
        break;
      case 'bible-prodigal-city':
        eye = [1.0 + Math.sin(t * 0.55) * 0.36, 4.9, 10.0];
        look = [0, 4.3, -3.4];
        fov = 54;
        break;
      case 'bible-prodigal-pigs':
        eye = [-1.2 + Math.sin(t * 0.55) * 0.32, 4.5, 10.2];
        look = [0.3, 2.5, -2.8];
        fov = 54;
        break;
      case 'bible-valley':
        eye = [0.5 + Math.sin(t * 0.6) * 0.45, 6.4, 19.5];
        look = [0.2, 4.8, -2.0];
        fov = 56;
        break;
      case 'bible-camp':
        eye = [0.8 + Math.sin(t * 0.55) * 0.35, 5.0, 14.0];
        look = [0.2, 3.9, -1.8];
        fov = 52;
        break;
      case 'bible-duel':
        eye = [-1.2 + Math.sin(t * 0.55) * 0.4, 5.6, 15.0];
        look = [0.2, 2.8, -2.2];
        fov = 56;
        break;
      case 'brainrot-square':
        eye = [0.5 + Math.sin(t * 0.6) * 0.45, 6.6, 20.5];
        look = [0.2, 5.0, -2.2];
        fov = 56;
        break;
      case 'brainrot-mob':
        eye = [0.9 + Math.sin(t * 0.6) * 0.42, 7.6, 21.5];
        look = [0.2, 3.6, -2.8];
        fov = 56;
        break;
      case 'brainrot-ash':
        eye = [-0.8 + Math.sin(t * 0.55) * 0.38, 6.0, 21.0];
        look = [0.2, 2.8, -2.2];
        fov = 56;
        break;
      case 'town-neighbors':
        eye = [0.2, 4.9, 7.5];
        look = [0, 4.2, 0.2];
        break;
      case 'welcome-sign':
        eye = [1.2, 4.9, 5.8];
        look = [0, 5.4, -5.6];
        break;
      case 'car-leave':
        eye = [2.2, 4.9, 8.2];
        look = [0, 3.8, r.car ? r.car.position.z * 0.7 : 0];
        break;
      case 'forest':
        eye = [Math.sin(t * 0.9) * 0.3, 4.9, 4.2 - p * 5.2];
        look = [0, 4.5, -9];
        fov = 56;
        break;
      case 'gas-station':
      case 'toilet-cashier':
        eye = [-1.5, 4.9, 8.8];
        look = [0.6, 4.8, 1.4];
        break;
      case 'gate-mayor':
        eye = [-0.4, 4.9, 8.2];
        look = /mayor|bell|how did you get here|exit/i.test(text) ? [1.2, 5.0, -1.9] : [0.4, 5.2, -4.8];
        break;
      case 'car-gps':
        eye = [2.4, 4.9, 8.2];
        look = [0, 5.0, 1.1];
        break;
      case 'back-seat':
        eye = [-1.8, 5.0, 10.6];
        look = [0.2, 4.2, 3.4];
        break;
      case 'dumpster':
        eye = [1.4, 4.7, 7.6];
        look = [0.6, 3.6, -0.6];
        break;
      case 'house':
        eye = [0.8, 4.9, 7.4];
        look = [0, 4.5, -2.0];
        break;
      case 'road':
        eye = [-2.8, 4.9, 8.0];
        look = [0, 3.7, 0.5];
        break;
      case 'finale':
        eye = [0.2, 4.9, 12.0];
        look = [0, 4.6, 0];
        break;
      case 'stage':
      default:
        eye = [0, 4.9, 9.0];
        look = [0, 4.5, 0.4];
        break;
    }
    camera.position.set(r.cx + eye[0] + sway, eye[1] + bob, r.cz + eye[2]);
    camera.lookAt(r.cx + look[0], look[1] + bob * 0.18, r.cz + look[2]);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.rotateZ(Math.sin(t * 1.9 + 0.2) * 0.011 + Math.sin(t * 3.7) * 0.004);
    camera.rotateX(Math.sin(t * 2.4 + 0.7) * 0.006);
    camera.rotateY(Math.sin(t * 1.45) * 0.009 + (p - 0.5) * 0.06);
  }

  // ================================================================ plan cache + update
  let planKey = '';
  let plan = null;
  function getPlan(story, duration) {
    const key = `${duration}|${story}`;
    if (key !== planKey) { planKey = key; plan = analyzeStory(story, Math.max(1, Number(duration) || 10)); }
    return plan;
  }

  let lastSetKey = '';
  let lastBibleScene = '';
  // BloxTales Bible stories use the old-land sets above, chosen from the story line itself.
  function firstPersonScene(text, prev) {
    const t = String(text || '');
    if (/stone slabs|dropped them|smashed the bull|burned it to powder|who is on my side|Sam ran to him|stayed with the crowd|Sam left with Joe|never saw my brother|earring was still|dust moved|must be the wind/i.test(t)) return 'brainrot-ash';
    if (/danced to the same beat|brainrot|passed the bag|cheered the loudest|earring stayed|give it later|music got louder|phones flashed|nobody looked at the hill/i.test(t)) return 'brainrot-mob';
    if (/follow the crowd|small voice that tells me|town got quiet|Joe went up the hill|square was loud|shouted for a statue|Mia took our gold|built a bull/i.test(t)) return 'brainrot-square';
    if (/stone hit|forehead|fell face|dropped their spears|ran after|empty purse|bet everything|one was gone|five stones that morning/i.test(t)) return 'bible-duel';
    if (/bread and cheese|walked in with|asked why nobody|laughed at him|kid with a sling|five smooth stones in a pouch|tent flap|must be the wind/i.test(t)) return 'bible-camp';
    if (/giant stood|valley|champion|forty mornings|twice my height|spear|shield|whole team hid|put my money|walked down to the river|picked up five|come closer|put one stone|ran toward/i.test(t)) return 'bible-valley';
    if (/city was|paid for every|party|stranger|money ran out|doors closed/i.test(t)) return 'bible-prodigal-city';
    if (/walked home|porch light|dad saw me|good coat|wrapped|brother Sam|doorway|my son|lost|found|must be the wind|gate|left him standing|share of everything|house, then at me|watched from the porch|practiced a speech/i.test(t)) return 'bible-prodigal-home';
    if (/pigs|food stall|dropped|piece of bread|one coin/i.test(t)) return 'bible-prodigal-pigs';
    return prev || 'bible-valley';
  }
  function update(t, state = {}) {
    const story = state.story ?? opts.story ?? '';
    const duration = state.duration ?? opts.duration ?? 10;
    const p = getPlan(story, duration);
    const list = p.sentences;
    let s = list[list.length - 1];
    for (let i = 0; i < list.length; i++) if (t < list[i].end - 1e-6) { s = list[i]; break; }
    let sceneName = SCENE_SET[s.scene] ? s.scene : 'stage';
    if (firstPerson) {
      sceneName = firstPersonScene(s.text, lastBibleScene);
      lastBibleScene = sceneName;
    }
    const setKey = SCENE_SET[sceneName];
    // Tell the engine's own renderShot() that this is a new shot (it holds hidden objects out
    // for the whole shot; without a new shot id it would keep every hidden set hidden).
    const shotKey = `${s.index}:${sceneName}`;
    globalThis.FK_CUT = globalThis.FK_SHOT !== shotKey;
    globalThis.FK_SHOT = shotKey;
    globalThis.FK_T = t;
    globalThis.FK_SHOTU = Math.max(0, t - s.start);
    for (const key of Object.keys(sets)) sets[key].group.visible = key === setKey;
    lastSetKey = setKey;
    // keep the sun's shadow box on the set being filmed
    if (sun && sunOff) {
      const rr = R[setKey];
      if (rr) {
        sun.target.position.set(rr.cx, 0, rr.cz);
        sun.position.set(rr.cx + sunOff.x, sunOff.y, rr.cz + sunOff.z);
        sun.target.updateMatrixWorld();
        sun.updateMatrixWorld();
      }
    }
    const local = Math.min(1, Math.max(0, (t - s.start) / Math.max(1e-4, s.duration)));
    const localT = Math.max(0, t - s.start);
    stage(sceneName, t, localT, local, s);
    if (firstPerson) {
      const rr = R[setKey];
      if (rr && rr.narrator) rr.narrator.root.visible = false;
      stageFirstPerson(sceneName, t, local, setKey, s);
    }
    // Living shot: slow camera drift, handheld bob and a soft light shimmer, continuous at any t,
    // so the picture keeps moving even when the shot's own camera settles.
    camera.position.x += Math.sin(t * 0.63 + 0.3) * 0.18 + Math.sin(t * 2.1 + 0.4) * 0.06;
    camera.position.y += Math.sin(t * 0.83 + 1.2) * 0.13 + Math.sin(t * 2.9 + 0.4) * 0.045;
    camera.position.z += Math.cos(t * 0.47 + 0.2) * 0.14;
    camera.rotateZ(Math.sin(t * 1.25 + 0.2) * 0.013 + Math.sin(t * 2.9 + 0.5) * 0.004);
    camera.rotateX(Math.sin(t * 1.55 + 0.5) * 0.0075);
    camera.rotateY(Math.sin(t * 0.95 + 0.9) * 0.0085 + localT * 0.020);
    camera.position.x += localT * 0.10;
    if (sun) sun.intensity = sunBaseIntensity * (1 + 0.06 * Math.sin(t * 1.5 + 0.2) + 0.03 * Math.sin(t * 3.1 + 0.4));
  }

  let fastShadowsOff = false;
  function customDraw({ outCtx, t }) {
    const renderer = opts.renderer;
    const glCanvas = opts.glCanvas;
    if (!renderer || !glCanvas) return;
    if (!fastShadowsOff) {
      fastShadowsOff = true;
      renderer.shadowMap.enabled = false;
      scene.traverse((o) => { if (o.isLight && o.castShadow) o.castShadow = false; });
    }
    renderer.toneMapping = T.LinearToneMapping;
    renderer.toneMappingExposure = livingExposure(Number(t) || 0);
    // render the engine frame at 540x960 and let the 2D canvas scale it to 720x1280 (sharp text,
    // keeps full-length rendering practical on this machine).
    const dw = renderer.getSize(new T.Vector2());
    if (dw.x !== 540 || dw.y !== 960) {
      renderer.setPixelRatio(1);
      renderer.setSize(540, 960, false);
    }
    renderShot(renderer, scene, camera, { dof: null });
    const cw = outCtx.canvas.width || 720;
    const ch = outCtx.canvas.height || 1280;
    outCtx.drawImage(glCanvas, 0, 0, cw, ch);
  }

  function dispose() {
    try {
      scene.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry?.dispose?.();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          for (const key of ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'roughnessMap']) m[key]?.dispose?.();
          m.dispose?.();
        }
      });
      scene.environment?.dispose?.();
      if (scene.background?.isTexture) scene.background.dispose();
    } catch {}
  }

  // show the opening scene immediately so preview frame 0 is valid even before update()
  update(0, { duration: Number(opts.duration) || 10, story: opts.story || '' });

  return {
    scene,
    camera,
    update,
    customDraw,
    dispose,
    realEngine: 'roblox-shorts/lib/blocky',
    get plan() { return plan; },
  };
}
