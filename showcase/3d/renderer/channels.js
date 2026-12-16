// channels.js — seven small 3D worlds for the in-browser Renderer.
//
// Each channel is a real three.js scene: real geometry, real lights, real cast shadows, a camera with
// cuts and a stop-motion clock. Sticklabs reuses the same model and studio files as showcase/3d/
// (src/stickman.js, src/studio.js), so the hero on the Renderer page is the same Sticky.
//
// A channel is one plain object: metadata, preset story lines, an overlay theme and build().
// build(seed, opts) returns { scene, camera, update(t, state) }. update() is a pure function of time:
// the same second of the cut always draws the same picture.

import * as THREE from 'three';
import { buildStickman, pose as poseStickman, handWorld } from '../src/stickman.js';
import { buildStudio, STAGE } from '../src/studio.js';
import { buildBloxTales, buildAhaPop } from './channels-extra.js';
import { CHANNEL_KIT } from './channel-kit.js';

const TAU = Math.PI * 2;
const W = 720;
const H = 1280;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
const easeInOut = (x) => {
  x = clamp(x, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function hashString(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// stop-motion clock: sample 14 times a second, hold, blend mostly back to smooth
function stopT(t) {
  const step = 1 / 14;
  const held = Math.floor(t / step) * step;
  return lerp(t, held, 0.56);
}

function std(color, o = {}) {
  const { roughness = 0.76, metalness = 0, ...rest } = o;
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness, metalness, ...rest });
}

function glow(color, intensity = 1, o = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    roughness: 0.45,
    metalness: 0.05,
    ...o,
  });
}

function basic(color, o = {}) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(color), ...o });
}

function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function grp(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// camera helper: target, offset from the target, field of view
function aim(camera, tx, ty, tz, off, fov) {
  camera.fov = fov;
  camera.position.set(tx + off[0], ty + off[1], tz + off[2]);
  camera.lookAt(tx, ty, tz);
  camera.updateProjectionMatrix();
}

// A blocky toy person for the game / lab / verdict worlds. Everything is a box or a sphere with a
// pivot per limb. Faces +Z. Returns the pivots so the choreography can move them.
function buildBlockyPerson(o = {}) {
  const c = {
    skin: '#ffd23f',
    shirt: '#23c9ff',
    pants: '#162146',
    hair: '#2a2f55',
    shoes: '#f6f6ff',
    accent: '#eafcff',
    ...(o.colors || {}),
  };
  const round = o.round ?? false;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const skinM = std(c.skin, { roughness: 0.7 });
  const shirtM = std(c.shirt, { roughness: 0.72 });
  const pantsM = std(c.pants, { roughness: 0.82 });
  const hairM = std(c.hair, { roughness: 0.86 });
  const shoeM = std(c.shoes, { roughness: 0.6 });
  const darkM = std('#16161a', { roughness: 0.4 });

  const legGeo = new THREE.BoxGeometry(0.27, 0.62, 0.3);
  legGeo.translate(0, -0.31, 0);
  const makeLeg = (sx) => {
    const g = grp(body, sx * 0.17, 0.64, 0);
    add(g, legGeo, pantsM, 0, 0, 0);
    add(g, new THREE.BoxGeometry(0.29, 0.12, 0.38), shoeM, 0, -0.6, 0.04);
    return g;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  add(body, new THREE.BoxGeometry(0.74, 0.74, 0.42), shirtM, 0, 1.01, 0);
  const stripe = add(body, new THREE.BoxGeometry(0.76, 0.09, 0.44), glow(c.accent, 0.7), 0, 0.72, 0);
  stripe.castShadow = false;

  const armGeo = new THREE.BoxGeometry(0.22, 0.62, 0.26);
  armGeo.translate(0, -0.31, 0);
  const makeArm = (sx) => {
    const g = grp(body, sx * 0.48, 1.3, 0);
    add(g, armGeo, shirtM, 0, 0, 0);
    add(g, new THREE.BoxGeometry(0.22, 0.18, 0.26), skinM, 0, -0.62, 0);
    return g;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  const head = grp(body, 0, 1.43, 0);
  if (round) {
    const skull = add(head, new THREE.SphereGeometry(0.3, 20, 16), skinM, 0, 0.28, 0);
    skull.scale.set(1, 1.05, 0.95);
  } else {
    add(head, new THREE.BoxGeometry(0.54, 0.5, 0.5), skinM, 0, 0.27, 0);
  }
  const front = round ? 0.275 : 0.256;
  for (const sx of [-1, 1]) {
    if (o.glasses && o.round) {
      const lens = add(head, new THREE.TorusGeometry(0.088, 0.02, 8, 18), glow(o.glasses, 1.15), sx * 0.115, 0.32, front + 0.03);
      lens.castShadow = false;
    } else {
      const eye = add(head, new THREE.BoxGeometry(0.085, 0.11, 0.04), o.eyesGlow ? glow(o.eyesGlow, 1.0) : darkM, sx * 0.12, 0.32, front);
      eye.castShadow = false;
    }
  }
  const mouth = add(head, new THREE.BoxGeometry(0.18, 0.035, 0.04), darkM, 0, 0.16, front);
  mouth.castShadow = false;

  if (round) {
    const cap = add(head, new THREE.SphereGeometry(0.315, 20, 12, 0, TAU, 0, Math.PI * 0.55), hairM, 0, 0.3, -0.01);
    cap.castShadow = true;
  } else {
    add(head, new THREE.BoxGeometry(0.56, 0.16, 0.52), hairM, 0, 0.52, -0.01);
  }
  if (o.hairBun) add(head, new THREE.SphereGeometry(0.14, 12, 10), hairM, 0, 0.62, -0.12);
  if (o.hat) {
    add(head, new THREE.CylinderGeometry(0.45, 0.47, 0.055, 26), std(o.hat, { roughness: 0.85 }), 0, 0.58, 0);
    add(head, new THREE.CylinderGeometry(0.25, 0.3, 0.28, 22), std(o.hat, { roughness: 0.85 }), 0, 0.73, 0);
  }
  if (o.antenna) {
    add(head, new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), std('#aab3b5', { metalness: 0.5, roughness: 0.3 }), 0, 0.98, 0);
    const tip = add(head, new THREE.SphereGeometry(0.075, 12, 10), glow(o.antenna, 1.5), 0, 1.14, 0);
    tip.castShadow = false;
  }
  if (o.glasses && !o.round) {
    for (const sx of [-1, 1]) {
      const lens = add(head, new THREE.TorusGeometry(0.105, 0.024, 8, 18), glow(o.glasses, 1.15), sx * 0.125, 0.32, front + 0.03);
      lens.castShadow = false;
    }
  }
  // the face is lit flat like a toy: no self-shadow stripes across eyes and mouth
  head.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = false;
      obj.receiveShadow = false;
    }
  });
  return { root, body, legL, legR, armL, armR, head };
}

// ---------------------------------------------------------------- Sticklabs: Marker World
//
// Same studio and same Sticky model as showcase/3d. The hero waves in close-up, walks to the tall
// box, jumps for the biscuit tin, lands with it, and waves again while holding it.
function buildSticklabs(seed) {
  const scene = new THREE.Scene();
  const world = buildStudio(scene, { studio: '#fbf9f4', paper: '#fdf7e9', lamp: '#ffb877' });
  const model = buildStickman({ height: 1.8, ink: '#191811', edge: '#3d3a30', paper: '#fdf7e9' });
  scene.add(model.root);
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 80);
  const tinHome = new THREE.Vector3(STAGE.pedestal.x, STAGE.tin.y, STAGE.tin.z);
  const hand = new THREE.Vector3();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  function update(t, state) {
    const D = state.duration;
    const u = clamp(t / D, 0, 1);
    const ts = stopT(t);
    let p;
    let held = false;

    if (u < 0.2) {
      const wave = Math.sin(t * 7.6);
      p = {
        x: 0.12, z: 0.22, y: Math.abs(Math.sin(t * 3.2)) * 0.015, ry: -0.16,
        armR: 0.12, armRz: 2.25 + wave * 0.32, elbowR: 0.22 + wave * 0.18,
        armL: 0.12, armLz: 0.36, elbowL: 0.2,
        headRoll: Math.sin(t * 2.2) * 0.04, headPitch: -0.04,
        tailYaw: Math.sin(t * 4.8) * 0.32, mouth: 'smile', eyes: 'wide',
      };
      aim(camera, p.x, 1.7, p.z, [0.24, 0.02, 2.9], 30);
    } else if (u < 0.44) {
      const k = (u - 0.2) / 0.24;
      const ph = t * 10.5;
      const sw = Math.sin(ph);
      p = {
        x: lerp(0.12, 0.92, easeInOut(k)), z: lerp(0.22, 0.3, k), y: Math.abs(sw) * 0.045,
        ry: lerp(-0.16, 0.14, smooth(0, 0.3, k)),
        legL: sw * 0.62, legR: -sw * 0.62,
        kneeL: 0.08 + Math.max(0, -sw) * 0.72, kneeR: 0.08 + Math.max(0, sw) * 0.72,
        armL: -sw * 0.52, armR: sw * 0.52, armLz: 0.22, armRz: 0.22, elbowL: 0.24, elbowR: 0.24,
        headPitch: lerp(0, -0.28, smooth(0.55, 1, k)), headYaw: 0.08,
        tailYaw: sw * 0.35, mouth: 'flat', eyes: 'normal',
      };
      aim(camera, lerp(0.58, p.x, 0.6), 1.36, 0.06, [0.34, 0.72, 5.6], 36);
    } else if (u < 0.64) {
      const j = (u - 0.44) / 0.2;
      const arc = 4 * j * (1 - j);
      const up = smooth(0, 0.34, j);
      p = {
        x: lerp(0.92, 0.99, smooth(0, 0.3, j)), z: 0.3, y: 1.02 * arc, ry: 0.14,
        legL: 0.1 + 0.55 * arc, legR: -0.35 * arc,
        kneeL: 0.08 + 1.05 * arc, kneeR: 0.08 + 0.85 * arc,
        armR: 0.22, armRz: lerp(0.3, 2.78, up), elbowR: 0.05,
        armL: 0.14, armLz: 0.62, elbowL: 0.35,
        headPitch: -0.38, tailPitch: 0.1, tailYaw: -0.22 * arc, mouth: 'open', eyes: 'wide',
      };
      held = j >= 0.55;
      aim(camera, lerp(0.7, p.x, 0.55), 1.35 + p.y * 0.35, 0.05, [0.38, 0.74, 5.9], 37);
    } else if (u < 0.86) {
      const k = clamp((u - 0.64) / 0.22, 0, 1);
      const land = Math.exp(-(u - 0.64) * 26) * Math.cos((u - 0.64) * 44);
      p = {
        x: 0.99, z: 0.32, y: 0, ry: lerp(0.14, -0.3, smooth(0, 0.4, k)),
        squash: clamp(land * 0.2, -0.05, 0.26),
        legL: 0.05, legR: -0.05, kneeL: 0.12, kneeR: 0.12,
        armR: 0.55, armRz: 0.42, elbowR: 1.05,
        armL: 0.32, armLz: 0.45, elbowL: 0.68,
        headPitch: lerp(-0.28, 0.02, smooth(0.3, 1, k)), headRoll: Math.sin(t * 3) * 0.03,
        tailYaw: Math.sin(t * 5) * 0.34, mouth: k > 0.52 ? 'chew' : 'smile', eyes: 'normal',
      };
      held = true;
      aim(camera, lerp(0.55, p.x, 0.82), 1.3, 0.2, [0.08, 0.28, 3.75], 33);
    } else {
      const wave = Math.sin(t * 7.1);
      p = {
        x: 0.98, z: 0.34, y: Math.abs(Math.sin(t * 3.4)) * 0.025, ry: -0.27,
        legL: 0.03, legR: -0.03, kneeL: 0.08, kneeR: 0.08,
        armR: 0.55, armRz: 0.4, elbowR: 1.05,
        armL: 0.14, armLz: 2.15 + wave * 0.3, elbowL: 0.3 + wave * 0.16,
        headRoll: Math.sin(t * 3.4) * 0.05, headPitch: -0.02,
        tailYaw: Math.sin(t * 5.2) * 0.4, mouth: 'smile', eyes: 'normal',
      };
      held = true;
      aim(camera, lerp(0.4, p.x, 0.85), 1.35, 0.18, [-0.12, 0.44, 4.7], 34);
    }

    const n = Math.floor(ts * 14);
    p.x = (p.x ?? 0) + (hash(n) - 0.5) * 0.006;
    p.z = (p.z ?? 0) + (hash(n + 7) - 0.5) * 0.006;
    p.headRoll = (p.headRoll ?? 0) + (hash(n + 3) - 0.5) * 0.03;
    p.tilt = (p.tilt ?? 0) + (hash(n + 11) - 0.5) * 0.012;
    p.tailYaw = (p.tailYaw ?? 0) + (hash(n + 19) - 0.5) * 0.12;
    p.blink = hash(n + 23) > 0.985 ? 0.9 : 0;

    poseStickman(model, p);
    model.root.updateMatrixWorld(true);

    if (held) {
      handWorld(model, 'R', hand);
      world.tin.position.copy(hand).add(V(0, 0.21, 0.02));
      world.tin.rotation.set(0.05, 0.35, (p.headRoll ?? 0) - 0.15);
    } else {
      world.tin.position.copy(tinHome);
      world.tin.rotation.set(0, 0, 0);
    }
  }

  return { scene, camera, update };
}

// ---------------------------------------------------------------- Blitzstudios: neon prototype
function buildBlitz(seed, opts = {}) {
  const rnd = makeRng(seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#060813');
  scene.fog = new THREE.Fog(new THREE.Color('#060813'), 9, 26);

  const floor = add(scene, new THREE.PlaneGeometry(40, 40), std('#10162e', { roughness: 0.34, metalness: 0.35 }), 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const grid = new THREE.GridHelper(30, 30, 0x3df0ff, 0x2a2560);
  grid.position.y = 0.008;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  scene.add(grid);
  add(scene, new THREE.BoxGeometry(14, 9, 0.4), std('#0b1024', { roughness: 0.8 }), 0, 4.5, -3.4).castShadow = false;
  for (let i = 0; i < 5; i++) {
    const sx = -4 + i * 2;
    const strip = add(scene, new THREE.BoxGeometry(0.06, 5.4, 0.06), glow(i % 2 ? '#3df0ff' : '#ff3c9c', 1.4), sx, 2.9, -3.1);
    strip.castShadow = false;
  }

  const portal = grp(scene, 1.4, 0, -1.05);
  const frameM = glow('#3df0ff', 1.5);
  add(portal, new THREE.BoxGeometry(0.16, 3.4, 0.32), frameM, -0.78, 1.7, 0);
  add(portal, new THREE.BoxGeometry(0.16, 3.4, 0.32), frameM, 0.78, 1.7, 0);
  add(portal, new THREE.BoxGeometry(1.72, 0.16, 0.32), frameM, 0, 3.38, 0);
  const innerMat = basic('#ff2d8a', { transparent: true, opacity: 0.42, side: THREE.DoubleSide });
  const inner = add(portal, new THREE.PlaneGeometry(1.4, 3.2), innerMat, 0, 1.7, 0);
  inner.castShadow = false;
  const ring = add(portal, new THREE.TorusGeometry(1.06, 0.05, 8, 36), glow('#ff4fa8', 1.6), 0, 1.76, 0.06);
  ring.castShadow = false;
  const portalLight = new THREE.PointLight(new THREE.Color('#ff3c9c'), 18, 11, 2);
  portalLight.position.set(1.4, 1.8, -0.4);
  scene.add(portalLight);

  const cubeColors = ['#3df0ff', '#ff4fa8', '#ffd23f'];
  const floaters = [];
  for (let i = 0; i < 10; i++) {
    const s = 0.16 + rnd() * 0.1;
    const c = add(scene, new THREE.BoxGeometry(s, s, s), glow(cubeColors[i % 3], 1.1), (rnd() - 0.5) * 4.4, 1.0 + rnd() * 2.5, -2.0 + rnd() * 1.7);
    c.castShadow = false;
    floaters.push({ mesh: c, y: c.position.y, ph: rnd() * TAU, sp: 0.5 + rnd() * 0.8 });
  }
  const burst = [];
  for (let i = 0; i < 9; i++) {
    const c = add(scene, new THREE.BoxGeometry(0.13, 0.13, 0.13), glow(cubeColors[i % 3], 1.5), 1.4, 1.7, -1.0);
    c.castShadow = false;
    c.visible = false;
    burst.push({ mesh: c, ang: rnd() * TAU, sp: 0.55 + rnd() * 0.75, up: rnd() * 1.1 });
  }

  scene.add(new THREE.HemisphereLight(new THREE.Color('#a8c8ff'), new THREE.Color('#0a0d1a'), 0.6));
  const key = new THREE.SpotLight(new THREE.Color('#d8f4ff'), 80, 22, 0.86, 0.55, 1.5);
  key.position.set(-2.8, 5.2, 4.2);
  key.target.position.set(0.2, 1.0, 0);
  key.castShadow = true;
  const sm = opts.shadowSize ?? 1024;
  key.shadow.mapSize.set(sm, sm);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.045;
  scene.add(key, key.target);
  const rimC = new THREE.PointLight(new THREE.Color('#3df0ff'), 9, 9, 2);
  rimC.position.set(-3.2, 2.6, 0.6);
  scene.add(rimC);
  const rimM = new THREE.PointLight(new THREE.Color('#ff3c9c'), 9, 9, 2);
  rimM.position.set(2.8, 2.2, 1.4);
  scene.add(rimM);

  const hero = buildBlockyPerson({
    colors: { skin: '#ffd23f', shirt: '#1fc9ff', pants: '#18214a', hair: '#2a2f66', shoes: '#f8f8ff', accent: '#eafcff' },
  });
  scene.add(hero.root);
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 80);

  function update(t, state) {
    const D = state.duration;
    const u = clamp(t / D, 0, 1);
    const ts = stopT(t);
    let visible = true;
    let hx = 0, hy = 0, hz = 0.55, ry = 0, scale = 1, lean = 0, bob = 0;
    let legL = 0, legR = 0, armLx = 0.1, armRx = 0.1, armLz = 0.18, armRz = 0.18, headRoll = 0, headYaw = 0;
    let portalPulse = 0;

    if (u < 0.18) {
      hx = -0.9; hy = 0; hz = 0.3; ry = 0.28;
      bob = Math.abs(Math.sin(t * 3.2)) * 0.02;
      headRoll = Math.sin(t * 2.4) * 0.06;
      armLx = 0.12; armLz = 0.35; armRx = 0.15; armRz = 2.25 + Math.sin(t * 7.2) * 0.24;
      aim(camera, hx, 1.36 + bob, hz, [0.16, 0.08, 3.3], 32);
    } else if (u < 0.5) {
      const k = (u - 0.18) / 0.32;
      const ph = t * 13;
      const sw = Math.sin(ph);
      const run = smooth(0, 0.12, k) * (1 - smooth(0.86, 1, k));
      hx = lerp(-0.9, 0.55, easeInOut(k));
      hz = lerp(0.3, 0.2, k);
      ry = Math.PI * 0.5;
      legL = sw * 0.95 * run; legR = -sw * 0.95 * run;
      armLx = -sw * 0.85 * run; armRx = sw * 0.85 * run;
      armLz = 0.24; armRz = 0.24;
      bob = Math.abs(Math.sin(ph)) * 0.09 * run;
      lean = 0.18 * run;
      aim(camera, lerp(hx, 0.6, 0.15), 1.15 + bob, hz, [0.25, 0.55, 4.7], 36);
    } else if (u < 0.68) {
      const j = (u - 0.5) / 0.18;
      hx = lerp(0.55, 1.34, easeInOut(j));
      hz = lerp(0.2, -0.92, easeInOut(j));
      hy = 0.95 * Math.sin(Math.PI * j);
      ry = Math.PI * 0.48;
      armLx = 0.1; armLz = 2.35; armRx = 0.1; armRz = 2.15;
      legL = 0.55; legR = -0.4;
      lean = -0.08;
      portalPulse = Math.sin(Math.PI * clamp((j - 0.15) / 0.85, 0, 1));
      scale = j > 0.86 ? lerp(1, 0.04, (j - 0.86) / 0.14) : 1;
      if (j > 0.99) visible = false;
      aim(camera, lerp(0.35, 0.95, j), 1.35 + hy * 0.25, -0.25, [0.38, 0.7, 5.75], 38);
    } else if (u < 0.72) {
      visible = false;
      aim(camera, 0, 1.25, 0.4, [0.18, 0.4, 4.6], 35);
    } else {
      const k = clamp((u - 0.72) / 0.28, 0, 1);
      hx = 0; hz = 0.55; ry = 0.04;
      scale = k < 0.12 ? lerp(0.2, 1.08, k / 0.12) : k < 0.2 ? lerp(1.08, 1, (k - 0.12) / 0.08) : 1;
      bob = Math.abs(Math.sin(t * 4)) * 0.035;
      armLx = 0.1; armRx = 0.1;
      armLz = 2.3 + Math.sin(t * 7) * 0.24; armRz = 2.3 + Math.sin(t * 7 + 1.6) * 0.24;
      headRoll = Math.sin(t * 3) * 0.05;
      aim(camera, 0, 1.28 + bob, 0.55, [0.16, 0.3, 3.7], 34);
    }

    hero.root.visible = visible;
    hero.root.position.set(hx, hy + bob, hz);
    hero.root.rotation.y = ry;
    hero.root.scale.setScalar(scale);
    hero.body.rotation.x = lean;
    hero.legL.rotation.x = legL;
    hero.legR.rotation.x = legR;
    hero.armL.rotation.x = armLx;
    hero.armR.rotation.x = armRx;
    hero.armL.rotation.z = -armLz;
    hero.armR.rotation.z = armRz;
    hero.head.rotation.set(headRoll * 0.5, headYaw, headRoll);

    for (const f of floaters) {
      f.mesh.position.y = f.y + Math.sin(t * f.sp + f.ph) * 0.12;
      f.mesh.rotation.x = t * 0.5 * f.sp;
      f.mesh.rotation.y = t * 0.7 * f.sp;
    }
    for (const b of burst) {
      const on = u >= 0.52 && u <= 0.9;
      b.mesh.visible = on;
      if (!on) continue;
      const j = clamp((u - 0.52) / 0.32, 0, 1);
      const e = easeOut(j);
      b.mesh.position.set(
        1.4 + Math.cos(b.ang) * e * 1.45,
        1.65 + Math.sin(b.ang * 1.7) * e * 1.05 + b.up * e,
        -0.95 + Math.sin(b.ang) * e * 1.0,
      );
      b.mesh.rotation.set(t * 2.4 * b.sp, t * 3.1 * b.sp, 0);
      b.mesh.scale.setScalar(clamp(1.1 - j * 0.7, 0.25, 1.1));
    }
    ring.rotation.z = t * 1.2;
    ring.scale.setScalar(1 + portalPulse * 0.08);
    inner.material.opacity = 0.36 + 0.2 * Math.sin(t * 5) * 0.5 + portalPulse * 0.28;
    portalLight.intensity = 15 + 14 * portalPulse + Math.sin(t * 4) * 2;
  }

  return { scene, camera, update };
}

// ---------------------------------------------------------------- Blitz Labs: puzzle room
function buildBlitzLabs(seed, opts = {}) {
  const rnd = makeRng(seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#06110c');
  scene.fog = new THREE.Fog(new THREE.Color('#06110c'), 8, 24);

  const floor = add(scene, new THREE.PlaneGeometry(40, 40), std('#0b1914', { roughness: 0.58, metalness: 0.15 }), 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const grid = new THREE.GridHelper(24, 24, 0xb7ff3a, 0x1e3a2c);
  grid.position.y = 0.006;
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  scene.add(grid);
  add(scene, new THREE.BoxGeometry(13, 9, 0.4), std('#081511', { roughness: 0.85 }), 0, 4.5, -3.1).castShadow = false;
  for (const [x, h] of [[-3.2, 4.5], [3.2, 4.5], [-2.5, 3.2], [2.6, 3.6]]) {
    add(scene, new THREE.CylinderGeometry(0.09, 0.09, h, 12), std('#3e5148', { metalness: 0.6, roughness: 0.35 }), x, h / 2, -2.7).castShadow = false;
  }
  const panel = add(scene, new THREE.BoxGeometry(3.2, 2.1, 0.16), std('#0d241c', { roughness: 0.7 }), 0, 2.5, -2.85);
  panel.castShadow = false;
  for (let i = 0; i < 3; i++) {
    const bar = add(scene, new THREE.BoxGeometry(0.7, 0.08, 0.05), glow(i === 1 ? '#ffb347' : '#b7ff3a', 1.2), -0.9 + i * 0.9, 2.2 + i * 0.32, -2.75);
    bar.castShadow = false;
  }

  // overhead industrial lamp
  add(scene, new THREE.CylinderGeometry(0.02, 0.02, 2.2, 8), std('#2c3a33', { metalness: 0.5, roughness: 0.4 }), 0, 5.15, 0.35).castShadow = false;
  const shade = add(scene, new THREE.ConeGeometry(0.46, 0.4, 24, 1, true), std('#d7dfd2', { roughness: 0.6, side: THREE.DoubleSide }), 0, 4.05, 0.35);
  shade.castShadow = false;
  add(scene, new THREE.SphereGeometry(0.12, 14, 10), basic('#ffe2ad'), 0, 3.93, 0.35).castShadow = false;

  // puzzle table
  add(scene, new THREE.CylinderGeometry(0.78, 0.92, 0.62, 22), std('#1d2b26', { roughness: 0.45, metalness: 0.25 }), 0, 0.31, 0);
  const top = add(scene, new THREE.CylinderGeometry(1.06, 1.06, 0.09, 28), std('#33463d', { roughness: 0.38, metalness: 0.3 }), 0, 0.665, 0);
  top.receiveShadow = true;
  const topRing = add(scene, new THREE.TorusGeometry(1.02, 0.022, 8, 48), glow('#b7ff3a', 1.0), 0, 0.716, 0);
  topRing.rotation.x = Math.PI / 2;
  topRing.castShadow = false;

  const buttonColors = ['#b7ff3a', '#ffb347', '#4de3ff'];
  const buttons = [];
  const cubes = [];
  for (let i = 0; i < 3; i++) {
    const bx = -0.62 + i * 0.62;
    const bz = 0.02;
    add(scene, new THREE.CylinderGeometry(0.19, 0.22, 0.12, 20), std('#1b2622', { roughness: 0.5 }), bx, 0.76, bz);
    const dome = add(scene, new THREE.SphereGeometry(0.13, 18, 12), glow(buttonColors[i], 0.35, { emissiveIntensity: 0.35 }), bx, 0.84, bz);
    dome.scale.set(1, 0.72, 1);
    buttons.push({ x: bx, dome });
    const cubeMat = glow(buttonColors[i], 0.35, { emissiveIntensity: 0.3 });
    const cube = add(scene, new THREE.BoxGeometry(0.28, 0.28, 0.28), cubeMat, bx * 2.2, 1.15, -0.25 - rnd() * 0.15);
    cubes.push({ mesh: cube, mat: cubeMat, col: buttonColors[i], ph: rnd() * TAU });
  }
  add(scene, new THREE.BoxGeometry(0.62, 0.08, 0.3), std('#26352e', { roughness: 0.5, metalness: 0.3 }), -0.62, 1.03, 0.1).castShadow = false;
  const beam = add(scene, new THREE.CylinderGeometry(0.06, 0.45, 3.4, 20, 1, true), basic('#b7ff3a', { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), 0, 2.5, 0.0);
  beam.castShadow = false;
  const beamLight = new THREE.PointLight(new THREE.Color('#b7ff3a'), 0, 8, 2);
  beamLight.position.set(0, 1.7, 0.2);
  scene.add(beamLight);

  scene.add(new THREE.HemisphereLight(new THREE.Color('#cfe6ff'), new THREE.Color('#08140f'), 0.42));
  const key = new THREE.SpotLight(new THREE.Color('#fff0d4'), 110, 16, 0.72, 0.55, 1.5);
  key.position.set(0, 3.98, 0.35);
  key.target.position.set(0, 0.7, 0.05);
  key.castShadow = true;
  const sm = opts.shadowSize ?? 1024;
  key.shadow.mapSize.set(sm, sm);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.045;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 12;
  scene.add(key, key.target);
  const rimG = new THREE.PointLight(new THREE.Color('#b7ff3a'), 10, 9, 2);
  rimG.position.set(-2.8, 2.2, 1.2);
  scene.add(rimG);
  const rimA = new THREE.PointLight(new THREE.Color('#ffb347'), 7, 8, 2);
  rimA.position.set(2.7, 1.9, 1.0);
  scene.add(rimA);

  const bot = buildBlockyPerson({
    round: true,
    glasses: '#4de3ff',
    antenna: '#b7ff3a',
    colors: { skin: '#e9ddd0', shirt: '#e8efe8', pants: '#253a34', hair: '#3c4c47', shoes: '#1c2823', accent: '#b7ff3a' },
  });
  scene.add(bot.root);
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 80);

  function update(t, state) {
    const D = state.duration;
    const u = clamp(t / D, 0, 1);
    const ts = stopT(t);
    let bx = -1.18, bz = 0.34, by = 0, ry = 0.35, bob = 0;
    let legL = 0, legR = 0, armLx = 0.1, armRx = 0.1, armLz = 0.18, armRz = 0.18, headRoll = 0, lean = 0;
    const press = (u0, u1) => smooth(u0, u0 + 0.04, u) * (1 - smooth(u1 - 0.04, u1, u));

    if (u < 0.18) {
      // close-up: the scientist pushes his glasses up
      bx = -1.18; bz = 0.34; ry = 0.22;
      bob = Math.abs(Math.sin(t * 3)) * 0.012;
      headRoll = Math.sin(t * 2.3) * 0.05;
      armRx = -2.15 + Math.sin(t * 2.8) * 0.05; armRz = 0.32; armLx = 0.12; armLz = 0.32;
      aim(camera, bx, 1.46 + bob, bz, [0.16, 0.04, 3.35], 32);
    } else if (u < 0.42) {
      const k = (u - 0.18) / 0.24;
      const ph = t * 10.5;
      const sw = Math.sin(ph);
      const on = smooth(0, 0.25, k) * (1 - smooth(0.8, 1, k));
      bx = lerp(-1.18, -0.82, easeInOut(k)); bz = lerp(0.34, 0.42, k); ry = lerp(0.22, 0.8, smooth(0, 0.5, k));
      legL = sw * 0.5 * on; legR = -sw * 0.5 * on;
      bob = Math.abs(sw) * 0.035 * on;
      const p1 = press(0.25, 0.33);
      const p2 = press(0.35, 0.42);
      armLx = 0.15 - p1 * 0.7; armLz = 0.25 + p1 * 0.2;
      armRx = 0.15 - p2 * 0.7; armRz = 0.25 + p2 * 0.2;
      headRoll = Math.sin(t * 2) * 0.03;
      aim(camera, -0.38, 1.22, 0.18, [0.3, 0.55, 4.5], 35);
    } else if (u < 0.62) {
      // the third button and the cubes line up
      bx = -0.82; bz = 0.42; ry = 0.5;
      const p3 = press(0.44, 0.52);
      ry = 0.85;
      armRx = 0.15 - p3 * 0.75; armRz = 0.25 + p3 * 0.2;
      armLx = 0.15; armLz = 0.3;
      bob = Math.abs(Math.sin(t * 2.6)) * 0.02;
      aim(camera, 0, 1.28, 0.06, [0.1, 0.4, 3.36], 34);
    } else if (u < 0.84) {
      // solved: arms up, a little hop
      const k = clamp((u - 0.62) / 0.22, 0, 1);
      bx = lerp(-0.82, -0.55, easeOut(k)); bz = 0.42; ry = lerp(0.5, 0.15, smooth(0, 0.6, k));
      const hop = Math.abs(Math.sin((u - 0.62) * 22)) * 0.11 * (1 - smooth(0.72, 0.92, k));
      by = hop;
      armLx = 0.08; armRx = 0.08; armLz = 2.35 + Math.sin(t * 8) * 0.2; armRz = 2.35 + Math.sin(t * 8 + 1.2) * 0.2;
      headRoll = Math.sin(t * 3.4) * 0.05;
      aim(camera, -0.2, 1.38, 0.1, [0.34, 0.62, 4.9], 36);
    } else {
      const k = clamp((u - 0.84) / 0.16, 0, 1);
      bx = -0.55; bz = 0.42; ry = 0.12;
      bob = Math.abs(Math.sin(t * 3.2)) * 0.025;
      armLx = 0.08; armRx = 0.08; armLz = 2.3 + Math.sin(t * 7) * 0.18; armRz = 2.3 + Math.sin(t * 7 + 1.3) * 0.18;
      headRoll = Math.sin(t * 3) * 0.05;
      aim(camera, bx, 1.36, bz, [0.12, 0.3, 3.85], 34);
    }

    bot.root.position.set(bx, by + bob, bz);
    bot.root.rotation.y = ry;
    bot.legL.rotation.x = legL; bot.legR.rotation.x = legR;
    bot.armL.rotation.x = armLx; bot.armR.rotation.x = armRx;
    bot.armL.rotation.z = -armLz; bot.armR.rotation.z = armRz;
    bot.head.rotation.set(headRoll * 0.4, 0, headRoll * 0.8);
    bot.body.rotation.x = lean;

    // buttons and cubes
    const active = [
      u >= 0.29 ? 1 : 0,
      u >= 0.39 ? 1 : 0,
      u >= 0.5 ? 1 : 0,
    ];
    for (let i = 0; i < 3; i++) {
      const on = active[i];
      buttons[i].dome.position.y = 0.84 - on * 0.03;
      buttons[i].dome.scale.set(1, 0.72 - on * 0.22, 1);
      buttons[i].dome.material.emissiveIntensity = 0.35 + on * (1.5 + 0.25 * Math.sin(t * 8 + i));
      const c = cubes[i];
      const align = smooth(0.5, 0.62, u);
      const y = lerp(1.15 + Math.sin(t * 1.7 + c.ph) * 0.08, 1.62, align);
      const x = lerp(buttons[i].x * 2.0, (i - 1) * 0.46, align);
      const z = lerp(-0.3, 0.0, align);
      c.mesh.position.set(x, y, z);
      c.mesh.rotation.x = t * (align > 0.9 ? 0.9 : 0.5) + c.ph;
      c.mesh.rotation.y = t * (align > 0.9 ? 1.2 : 0.7) + c.ph;
      c.mesh.scale.setScalar(lerp(1, 1.12, align));
      c.mat.emissiveIntensity = lerp(0.3, 1.25 + 0.2 * Math.sin(t * 7 + i), align);
    }
    const solved = smooth(0.52, 0.65, u);
    beam.material.opacity = solved * 0.2;
    beam.position.y = 2.35;
    beam.rotation.y = t * 0.4;
    beamLight.intensity = solved * (11 + Math.sin(t * 6) * 2);
    key.intensity = 110 - solved * 18;
    rimG.intensity = 10 + solved * 8;
  }

  return { scene, camera, update };
}

// ---------------------------------------------------------------- HistoryCaps: sepia archive
function buildHistoryCaps(seed, opts = {}) {
  const rnd = makeRng(seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#17110c');
  scene.fog = new THREE.Fog(new THREE.Color('#17110c'), 9, 28);

  const floor = add(scene, new THREE.PlaneGeometry(40, 40), std('#2a1e14', { roughness: 0.88 }), 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  add(scene, new THREE.BoxGeometry(16, 10, 0.4), std('#1b140e', { roughness: 0.9 }), 0, 5, -3.6).castShadow = false;

  const stoneM = std('#b7a488', { roughness: 0.92 });
  const stoneDark = std('#8d7c64', { roughness: 0.94 });
  for (const [x, z, h] of [[-2.7, -2.2, 4.6], [-1.55, -2.65, 4.2], [1.75, -2.65, 4.2], [2.95, -2.1, 4.6]]) {
    add(scene, new THREE.BoxGeometry(0.62, 0.26, 0.62), stoneDark, x, 0.13, z);
    add(scene, new THREE.CylinderGeometry(0.24, 0.28, h, 18), stoneM, x, 0.26 + h / 2, z);
    add(scene, new THREE.BoxGeometry(0.56, 0.2, 0.56), stoneDark, x, h + 0.36, z);
  }
  // a warm arch across the back columns
  const arch = add(scene, new THREE.TorusGeometry(2.3, 0.13, 10, 40, Math.PI), stoneM, 0.1, 3.4, -2.4);
  arch.rotation.z = 0;
  arch.castShadow = false;

  // pedestal and globe
  add(scene, new THREE.CylinderGeometry(0.42, 0.54, 0.86, 20), std('#4c3623', { roughness: 0.72 }), 0.55, 0.43, -0.25);
  add(scene, new THREE.CylinderGeometry(0.5, 0.5, 0.09, 24), std('#73512f', { roughness: 0.66 }), 0.55, 0.9, -0.25);
  const globePivot = grp(scene, 0.55, 1.98, -0.25);
  const globe = add(globePivot, new THREE.SphereGeometry(0.64, 32, 24), std('#2f6a70', { roughness: 0.58, metalness: 0.08 }), 0, 0, 0);
  const brass = std('#c9974d', { roughness: 0.36, metalness: 0.55 });
  const ringA = add(globePivot, new THREE.TorusGeometry(0.69, 0.025, 8, 48), brass, 0, 0, 0);
  ringA.rotation.x = Math.PI / 2;
  const ringB = add(globePivot, new THREE.TorusGeometry(0.69, 0.025, 8, 48), brass, 0, 0, 0);
  ringB.rotation.y = Math.PI / 2;
  // land: eight little clay blobs on the sphere, no outside texture
  const landM = std('#d6ad74', { roughness: 0.78 });
  const lands = [];
  const landDefs = [
    [0.2, 0.3, 0.75], [-0.7, 0.2, 0.85], [0.55, -0.35, 0.8], [-0.35, -0.55, 0.85],
    [0.9, 0.55, 0.9], [-0.95, -0.2, 0.9], [0.1, -0.9, 0.86], [-0.55, 0.75, 0.8],
  ];
  for (const [lat, lon, s] of landDefs) {
    const r = 0.64 * s;
    const y = Math.sin(lat) * 0.64;
    const rad = Math.cos(lat) * 0.64;
    const blob = add(globe, new THREE.SphereGeometry(0.2 + rnd() * 0.05, 12, 10), landM, Math.cos(lon) * rad * 0.9, y * 0.9, Math.sin(lon) * rad * 0.9);
    blob.scale.set(1.1, 0.72, 1.0);
    blob.rotation.y = lon;
    lands.push(blob);
  }
  const globeGlow = new THREE.PointLight(new THREE.Color('#ffd08a'), 5, 6, 2);
  globeGlow.position.set(0.55, 2.3, 0.4);
  scene.add(globeGlow);
  // stand
  add(scene, new THREE.CylinderGeometry(0.035, 0.045, 1.0, 10), brass, 0.55, 1.42, -0.25);

  // little brass crown that appears as the story's "find"
  const crownPivot = grp(scene, 1.42, 1.42, 0.18);
  const crown = grp(crownPivot);
  const crownM = std('#e2ac4c', { roughness: 0.28, metalness: 0.65, emissive: new THREE.Color('#7a4a14'), emissiveIntensity: 0.25 });
  add(crown, new THREE.CylinderGeometry(0.18, 0.21, 0.16, 18, 1, true), crownM, 0, 0, 0);
  add(crown, new THREE.CylinderGeometry(0.21, 0.21, 0.035, 18), crownM, 0, -0.085, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const spike = add(crown, new THREE.ConeGeometry(0.05, 0.16, 8), crownM, Math.cos(a) * 0.175, 0.15, Math.sin(a) * 0.175);
    spike.castShadow = true;
  }
  const gem = add(crown, new THREE.SphereGeometry(0.04, 10, 8), glow('#ff5a4a', 1.2), 0, 0.05, 0.2);
  gem.castShadow = false;
  crownPivot.scale.setScalar(0.001);

  // stack of books
  const bookDefs = [[-1.55, 0.09, 0.35, 0.92, 0.16, 0.64, '#8c3f2b'], [-1.5, 0.25, 0.33, 0.84, 0.16, 0.6, '#2f5c61'], [-1.46, 0.41, 0.3, 0.8, 0.16, 0.56, '#d9c8a4']];
  for (const [x, y, z, w, h, d, col] of bookDefs) {
    const b = add(scene, new THREE.BoxGeometry(w, h, d), std(col, { roughness: 0.85 }), x, y, z);
    b.rotation.y = (rnd() - 0.5) * 0.35;
  }

  const explorer = buildBlockyPerson({
    round: true,
    hat: '#6f4b2a',
    colors: { skin: '#e7b98b', shirt: '#b98b55', pants: '#4b3a2b', hair: '#4a3523', shoes: '#2c2018', accent: '#e2ac4c' },
  });
  scene.add(explorer.root);

  // dust motes
  const dust = [];
  for (let i = 0; i < 16; i++) {
    const d = add(scene, new THREE.SphereGeometry(0.014, 6, 5), basic('#ffe0ad', { transparent: true, opacity: 0.45 }), (rnd() - 0.5) * 5, 0.6 + rnd() * 2.9, -1.8 + rnd() * 2.4);
    d.castShadow = false;
    dust.push({ mesh: d, y: d.position.y, ph: rnd() * TAU, sp: 0.25 + rnd() * 0.4 });
  }

  scene.add(new THREE.HemisphereLight(new THREE.Color('#ffe8c4'), new THREE.Color('#2a1c10'), 0.64));
  const key = new THREE.SpotLight(new THREE.Color('#ffc47d'), 95, 22, 0.82, 0.6, 1.4);
  key.position.set(-2.6, 4.8, 3.2);
  key.target.position.set(0.3, 1.1, 0);
  key.castShadow = true;
  const sm = opts.shadowSize ?? 1024;
  key.shadow.mapSize.set(sm, sm);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.045;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 18;
  scene.add(key, key.target);
  const fill = new THREE.PointLight(new THREE.Color('#ffdca8'), 8, 9, 2);
  fill.position.set(2.5, 2.4, 2.2);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 80);

  function update(t, state) {
    const D = state.duration;
    const u = clamp(t / D, 0, 1);
    const ts = stopT(t);
    let ex = -0.85, ez = 0.38, ey = 0, ry = 0.2, bob = 0;
    let legL = 0, legR = 0, armLx = 0.1, armRx = 0.1, armLz = 0.2, armRz = 0.2, headRoll = 0;

    if (u < 0.17) {
      // close-up: lift the hat brim in greeting
      bob = Math.abs(Math.sin(t * 2.6)) * 0.012;
      armRx = 0.12; armRz = 2.3 + Math.sin(t * 3.4) * 0.08;
      armLx = 0.12; armLz = 0.3;
      headRoll = Math.sin(t * 2.2) * 0.04;
      aim(camera, ex, 1.5 + bob, ez, [0.2, 0.05, 3.45], 32);
    } else if (u < 0.48) {
      const k = (u - 0.17) / 0.31;
      const ph = t * 8.6;
      const sw = Math.sin(ph);
      const on = smooth(0, 0.2, k) * (1 - smooth(0.8, 1, k));
      ex = lerp(-0.85, -0.2, easeInOut(k)); ez = lerp(0.38, 0.36, k); ry = lerp(0.2, 0.65, smooth(0, 0.4, k));
      legL = sw * 0.45 * on; legR = -sw * 0.45 * on;
      bob = Math.abs(sw) * 0.03 * on;
      armRx = 0.1; armRz = 1.35 + smooth(0.4, 0.8, k) * 0.5;
      armLx = -sw * 0.35 * on; armLz = 0.22;
      headRoll = Math.sin(t * 2) * 0.02;
      aim(camera, 0.15, 1.42, 0.05, [0.28, 0.52, 5.0], 36);
    } else if (u < 0.72) {
      ex = -0.2; ez = 0.36; ry = 0.7;
      armRx = 0.1; armRz = 1.75 + Math.sin(t * 4) * 0.06;
      armLx = 0.12; armLz = 0.26;
      bob = Math.abs(Math.sin(t * 2.4)) * 0.015;
      aim(camera, 0.6, 1.86, -0.15, [-0.12, 0.18, 3.2], 33);
    } else {
      const k = clamp((u - 0.72) / 0.28, 0, 1);
      ex = lerp(-0.2, -0.6, easeOut(k)); ez = 0.38; ry = lerp(0.7, 0.18, smooth(0, 0.45, k));
      bob = Math.abs(Math.sin(t * 2.8)) * 0.02;
      armRx = 0.12; armRz = 2.32 + Math.sin(t * 3.2) * 0.08;
      armLx = 0.12; armLz = 0.3;
      headRoll = Math.sin(t * 2.4) * 0.04;
      aim(camera, 0.12 + ex * 0.35, 1.46, 0.05, [0.3, 0.62, 5.75], 37);
    }

    explorer.root.position.set(ex, ey + bob, ez);
    explorer.root.rotation.y = ry;
    explorer.legL.rotation.x = legL; explorer.legR.rotation.x = legR;
    explorer.armL.rotation.x = armLx; explorer.armR.rotation.x = armRx;
    explorer.armL.rotation.z = -armLz; explorer.armR.rotation.z = armRz;
    explorer.head.rotation.set(headRoll * 0.4, 0, headRoll * 0.8);

    globe.rotation.y = t * 0.55 + 0.4;
    globeGlow.intensity = 4 + 1.5 * Math.sin(t * 3);

    const crownIn = smooth(0.54, 0.66, u);
    crownPivot.scale.setScalar(Math.max(0.001, crownIn * (1 + 0.04 * Math.sin(t * 6))));
    crownPivot.position.y = 1.42 + crownIn * 0.1;
    crownPivot.rotation.y = t * 0.9;

    for (const d of dust) {
      d.mesh.position.y = d.y + Math.sin(t * d.sp + d.ph) * 0.12 + ((t * 0.03) % 0.3);
      d.mesh.material.opacity = 0.32 + 0.2 * Math.sin(t * 0.9 + d.ph);
    }
  }

  return { scene, camera, update };
}

// ---------------------------------------------------------------- Were They Wrong?: verdict chamber
function buildWereTheyWrong(seed, opts = {}) {
  const rnd = makeRng(seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#080d19');
  scene.fog = new THREE.Fog(new THREE.Color('#080d19'), 9, 26);

  // dark wooden floor made of real planks
  const floor = add(scene, new THREE.PlaneGeometry(40, 40), std('#2b1c13', { roughness: 0.82 }), 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  for (let i = 0; i < 9; i++) {
    const shade = ['#332116', '#2b1c13', '#3a2619'][i % 3];
    const plank = add(scene, new THREE.BoxGeometry(0.5, 0.035, 7), std(shade, { roughness: 0.85 }), -2 + i * 0.5, 0.018, 0.4);
    plank.castShadow = false;
  }
  add(scene, new THREE.BoxGeometry(16, 10, 0.4), std('#0f1728', { roughness: 0.86 }), 0, 5, -3.6).castShadow = false;
  for (let i = 0; i < 4; i++) {
    const sx = -3 + i * 2;
    const bar = add(scene, new THREE.BoxGeometry(0.08, 4.2, 0.08), std('#26344f', { roughness: 0.6 }), sx, 2.4, -3.35);
    bar.castShadow = false;
  }

  // the balance scale
  const scale = grp(scene, 0.05, 0, -1.2);
  const brass = std('#c8974c', { roughness: 0.32, metalness: 0.62 });
  const brassDark = std('#7a5a2b', { roughness: 0.45, metalness: 0.5 });
  add(scale, new THREE.CylinderGeometry(0.45, 0.6, 0.18, 24), brassDark, 0, 0.09, 0);
  add(scale, new THREE.CylinderGeometry(0.085, 0.12, 2.75, 14), brass, 0, 1.55, 0);
  add(scale, new THREE.SphereGeometry(0.15, 16, 12), brass, 0, 2.98, 0);
  const beam = grp(scale, 0, 2.95, 0);
  add(beam, new THREE.BoxGeometry(2.3, 0.09, 0.09), brass, 0, 0, 0);
  add(beam, new THREE.SphereGeometry(0.09, 12, 10), brass, 0, 0, 0);
  const pans = [];
  for (const sx of [-1, 1]) {
    const hanger = grp(beam, sx * 1.08, 0, 0);
    for (const [dx, dz] of [[-0.26, 0], [0.26, 0], [0, 0.26]]) {
      const chain = add(hanger, new THREE.CylinderGeometry(0.012, 0.012, 0.82, 6), brassDark, dx, -0.41, dz);
      chain.castShadow = false;
      chain.rotation.z = dx * 0.45;
      chain.rotation.x = -dz * 0.45;
    }
    const pan = grp(hanger, 0, -0.84, 0);
    add(pan, new THREE.CylinderGeometry(0.36, 0.31, 0.06, 24), brass, 0, 0, 0);
    add(pan, new THREE.TorusGeometry(0.35, 0.025, 8, 28), brassDark, 0, 0.035, 0).rotation.x = Math.PI / 2;
    pans.push({ hanger, pan, side: sx });
  }

  // evidence table with a cake
  add(scene, new THREE.BoxGeometry(0.95, 0.09, 0.6), std('#5a3a22', { roughness: 0.7 }), 0, 0.8, 0.72);
  add(scene, new THREE.BoxGeometry(0.1, 0.8, 0.1), std('#3d2716', { roughness: 0.8 }), -0.36, 0.4, 0.72);
  add(scene, new THREE.BoxGeometry(0.1, 0.8, 0.1), std('#3d2716', { roughness: 0.8 }), 0.36, 0.4, 0.72);
  add(scene, new THREE.CylinderGeometry(0.28, 0.28, 0.04, 24), std('#e8e2d6', { roughness: 0.6 }), 0, 0.865, 0.72);
  add(scene, new THREE.CylinderGeometry(0.24, 0.25, 0.22, 24), std('#e7b76a', { roughness: 0.75 }), 0, 0.99, 0.72);
  add(scene, new THREE.CylinderGeometry(0.245, 0.245, 0.07, 24), std('#f6efe2', { roughness: 0.7 }), 0, 1.085, 0.72);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    add(scene, new THREE.SphereGeometry(0.047, 10, 8), std('#c53c35', { roughness: 0.4 }), Math.cos(a) * 0.15, 1.14, 0.72 + Math.sin(a) * 0.15);
  }

  // gavel on a podium, right of the table
  add(scene, new THREE.BoxGeometry(0.46, 0.95, 0.46), std('#3d2a1a', { roughness: 0.76 }), 1.32, 0.475, 0.16);
  add(scene, new THREE.BoxGeometry(0.56, 0.08, 0.56), std('#5a3d25', { roughness: 0.65 }), 1.32, 0.98, 0.16);
  const gavel = grp(scene, 1.32, 1.06, 0.16);
  add(gavel, new THREE.CylinderGeometry(0.035, 0.035, 0.62, 12), std('#8a5c2e', { roughness: 0.55 }), 0, 0.3, 0);
  const gavelHead = grp(gavel, 0, 0.6, 0);
  gavelHead.rotation.z = Math.PI / 2;
  add(gavelHead, new THREE.CylinderGeometry(0.13, 0.13, 0.34, 18), std('#a7743a', { roughness: 0.48 }), 0, 0, 0);
  add(gavelHead, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 18), brass, 0, 0.18, 0);
  add(gavelHead, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 18), brass, 0, -0.18, 0);
  const bang = add(scene, new THREE.TorusGeometry(0.2, 0.022, 8, 32), basic('#ffd27a', { transparent: true, opacity: 0 }), 1.32, 1.05, 0.16);
  bang.rotation.x = Math.PI / 2;
  bang.castShadow = false;

  const left = buildBlockyPerson({ hairBun: true, colors: { skin: '#f0c08e', shirt: '#3b6b8f', pants: '#1f2f45', hair: '#2a1c14', shoes: '#d8d2c6', accent: '#9fd0ff' } });
  const right = buildBlockyPerson({ colors: { skin: '#e9b489', shirt: '#d0492f', pants: '#3b1b18', hair: '#3a2a1e', shoes: '#e8e2d6', accent: '#ffb0a0' } });
  scene.add(left.root, right.root);
  left.root.position.set(-0.72, 0, 0.52);
  right.root.position.set(0.72, 0, 0.52);

  scene.add(new THREE.HemisphereLight(new THREE.Color('#b9c8ff'), new THREE.Color('#100c12'), 0.48));
  const key = new THREE.SpotLight(new THREE.Color('#ffe2b8'), 105, 18, 0.85, 0.6, 1.5);
  key.position.set(0.3, 5.4, 3.6);
  key.target.position.set(0, 1.0, 0.2);
  key.castShadow = true;
  const sm = opts.shadowSize ?? 1024;
  key.shadow.mapSize.set(sm, sm);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.045;
  scene.add(key, key.target);
  const blue = new THREE.PointLight(new THREE.Color('#4aa8ff'), 12, 9, 2);
  blue.position.set(-3.0, 2.5, 1.4);
  scene.add(blue);
  const red = new THREE.PointLight(new THREE.Color('#ff5545'), 12, 9, 2);
  red.position.set(3.0, 2.5, 1.4);
  scene.add(red);

  const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 80);

  function update(t, state) {
    const D = state.duration;
    const u = clamp(t / D, 0, 1);
    const ts = stopT(t);

    // balance tilt: swings, then settles as the verdict lands
    let tilt = 0.2 * Math.sin(t * 2.6 + 0.4);
    if (u > 0.42 && u < 0.62) tilt = lerp(tilt, 0, smooth(0.42, 0.56, u));
    if (u >= 0.62) tilt = 0.04 * Math.sin(t * 3.2 + 1.1);
    beam.rotation.z = tilt;
    for (const p of pans) {
      p.pan.rotation.z = -tilt;
      p.hanger.rotation.z = 0;
    }

    // gavel strike
    let gavelLift = 0.9 + Math.sin(t * 1.4) * 0.08;
    if (u >= 0.44 && u < 0.52) gavelLift = lerp(0.9, 1.75, smooth(0.44, 0.5, u));
    else if (u >= 0.52 && u < 0.56) gavelLift = lerp(1.75, 0, easeInOut((u - 0.52) / 0.04));
    else if (u >= 0.56 && u < 0.6) gavelLift = lerp(0, 0.2, smooth(0.56, 0.6, u));
    else if (u >= 0.6 && u < 0.65) gavelLift = lerp(0.2, 1.7, smooth(0.6, 0.64, u));
    else if (u >= 0.65 && u < 0.68) gavelLift = lerp(1.7, 0, easeInOut((u - 0.65) / 0.03));
    else if (u >= 0.68) gavelLift = 0.15 + Math.sin(t * 1.8) * 0.03;
    gavel.rotation.x = -0.22;
    gavel.position.y = 0.98 + gavelLift * 0.24;
    const bangIn = u >= 0.56 && u < 0.72 ? clamp((u - 0.56) / 0.14, 0, 1) : 0;
    const bang2 = u >= 0.68 && u < 0.82 ? clamp((u - 0.68) / 0.14, 0, 1) : 0;
    const bj = bang2 > 0 ? bang2 : bangIn;
    bang.material.opacity = bj > 0 ? (1 - bj) * 0.85 : 0;
    bang.scale.setScalar(0.4 + bj * 2.3);

    // characters
    const lx = -0.72, lz = 0.52, rx = 0.72, rz = 0.52;
    let lRy = Math.PI / 2, rRy = -Math.PI / 2;
    let lHead = 0, rHead = 0, lLean = 0, rLean = 0, lBob = 0, rBob = 0;
    let lRLeg = 0, rRLeg = 0;
    // all limb rotations are written out per pose: arms hang along -Y, so negative x swings forward,
    // positive z raises the right arm out and negative z raises the left arm out
    left.armL.rotation.set(0.1, 0, -0.2);
    left.armR.rotation.set(0.1, 0, 0.2);
    right.armL.rotation.set(0.1, 0, -0.2);
    right.armR.rotation.set(0.1, 0, 0.2);

    if (u < 0.17) {
      lBob = Math.abs(Math.sin(t * 2.6)) * 0.015;
      rBob = Math.abs(Math.sin(t * 2.6 + 1)) * 0.015;
      aim(camera, 0.05, 1.95, -0.6, [0.25, 0.5, 7.2], 42);
    } else if (u < 0.42) {
      // left points at right; right crosses its arms and shakes its head
      left.armR.rotation.set(-1.35, 0, 0.18); left.armL.rotation.set(-0.15, 0, -0.25);
      right.armL.rotation.set(-0.72, 0, 0.58); right.armR.rotation.set(-0.72, 0, -0.58);
      lHead = Math.sin(t * 3) * 0.07; rHead = Math.sin(t * 5.2) * 0.24;
      lLean = 0.08; rLean = -0.03;
      lBob = Math.abs(Math.sin(t * 2.4)) * 0.015;
      aim(camera, 0, 1.3, 0.3, [0.18, 0.42, 7.1], 36);
    } else if (u < 0.62) {
      left.armR.rotation.set(-1.35, 0, 0.18); left.armL.rotation.set(-0.15, 0, -0.25);
      right.armL.rotation.set(-0.72, 0, 0.58); right.armR.rotation.set(-0.72, 0, -0.58);
      rHead = Math.sin(t * 5.2) * 0.22;
      aim(camera, 1.32, 1.36, 0.16, [0.14, 0.28, 3.05], 32);
    } else if (u < 0.85) {
      // both turn to the camera and shrug: your call
      const k = smooth(0.62, 0.74, u);
      lRy = lerp(Math.PI / 2, 0.26, k); rRy = lerp(-Math.PI / 2, -0.26, k);
      const shrugL = 0.78 + Math.sin(t * 2.8) * 0.06;
      const shrugR = 0.78 + Math.sin(t * 2.8 + 0.8) * 0.06;
      left.armL.rotation.set(-0.25, 0, -shrugL); left.armR.rotation.set(-0.25, 0, shrugR);
      right.armL.rotation.set(-0.25, 0, -shrugR); right.armR.rotation.set(-0.25, 0, shrugL);
      lHead = Math.sin(t * 2.6) * 0.05; rHead = -Math.sin(t * 2.6) * 0.05;
      lBob = Math.abs(Math.sin(t * 2.2)) * 0.014; rBob = Math.abs(Math.sin(t * 2.2 + 0.7)) * 0.014;
      aim(camera, 0, 1.34, 0.3, [0.22, 0.55, 7.4], 37);
    } else {
      lRy = 0.26; rRy = -0.26;
      const shrugL = 0.78 + Math.sin(t * 2.8) * 0.06;
      const shrugR = 0.78 + Math.sin(t * 2.8 + 0.8) * 0.06;
      left.armL.rotation.set(-0.25, 0, -shrugL); left.armR.rotation.set(-0.25, 0, shrugR);
      right.armL.rotation.set(-0.25, 0, -shrugR); right.armR.rotation.set(-0.25, 0, shrugL);
      lHead = Math.sin(t * 2.6) * 0.05; rHead = -Math.sin(t * 2.6) * 0.05;
      lBob = Math.abs(Math.sin(t * 2.2)) * 0.014; rBob = Math.abs(Math.sin(t * 2.2 + 0.7)) * 0.014;
      aim(camera, 0, 1.32, 0.3, [0.16, 0.46, 6.5], 36);
    }

    left.root.position.set(lx, lBob, lz); left.root.rotation.y = lRy;
    right.root.position.set(rx, rBob, rz); right.root.rotation.y = rRy;
    left.legL.rotation.x = lRLeg; left.legR.rotation.x = -lRLeg;
    right.legL.rotation.x = rRLeg; right.legR.rotation.x = -rRLeg;
    left.head.rotation.set(0, lHead, lHead * 0.25);
    right.head.rotation.set(0, rHead, -rHead * 0.25);
    left.body.rotation.x = lLean; right.body.rotation.x = rLean;

    red.intensity = 11 + 5 * Math.sin(t * 2.4) + (u > 0.5 && u < 0.7 ? 6 : 0);
    blue.intensity = 11 + 4 * Math.sin(t * 2.1 + 1.3);
    key.intensity = 100 + Math.sin(t * 2) * 4;
  }

  return { scene, camera, update };
}

// ---------------------------------------------------------------- channel registry
export const CHANNEL_ORDER = ['sticklabs', 'bloxtales', 'blitz', 'blitzlabs', 'historycaps', 'ahapop', 'weretheywrong'];

export const CHANNELS = {
  sticklabs: {
    id: 'sticklabs',
    name: 'Sticklabs',
    sub: 'Marker World',
    desc: 'Sticky in the white room',
    swatch: ['#fdf7e9', '#e79c4b'],
    presets: [
      'This is Sticky. He wants the last biscuit.',
      'Push. Climb. Almost. Got it!',
      'The tall box is too tall. So he made a plan.',
      'One more step. Just one more.',
      'He shares the last biscuit. That is the rule.',
    ],
    exposure: 1.18,
    theme: {
      wordmark: 'STICKLABS', labelText: 'STICKLABS · MARKER WORLD',
      wordmarkColor: '#191811', cardBg: 'rgba(21,19,13,0.93)', cardText: '#fbf7ee',
      cardLine: 'rgba(255,255,255,0.10)', accent: '#e79c4b', label: '#e79c4b',
      endScrim: 'rgba(251,247,238,0.92)', endText: '#191811',
      footer: '3D · MADE IN RENDERER',
    },
    build: buildSticklabs,
  },
  blitz: {
    id: 'blitz',
    name: 'Blitzstudios',
    sub: 'Neon prototypes',
    desc: 'Blocky hero, neon portal',
    swatch: ['#3df0ff', '#ff3c9c'],
    presets: [
      'Floor 50 does not exist. I am pressing it anyway.',
      'My character has a shadow with a different face.',
      'The game sends me a bill for my time.',
      'The mirror in the lobby is one frame late.',
      'A new prototype every day. One rule always breaks.',
    ],
    exposure: 1.12,
    theme: {
      wordmark: 'BLITZSTUDIOS', labelText: 'BLITZSTUDIOS · NEON PROTOTYPE',
      wordmarkColor: '#eef8ff', cardBg: 'rgba(7,9,20,0.92)', cardText: '#f2f7ff',
      cardLine: 'rgba(61,240,255,0.20)', accent: '#3df0ff', label: '#ff5cb0',
      endScrim: 'rgba(5,7,18,0.78)', endText: '#f2f7ff',
      footer: '3D · MADE IN RENDERER',
    },
    build: buildBlitz,
  },
  blitzlabs: {
    id: 'blitzlabs',
    name: 'Blitz Labs',
    sub: 'Puzzle room',
    desc: 'Three switches, one answer',
    swatch: ['#b7ff3a', '#1d3a2b'],
    presets: [
      'One ball. Seven hits. You get one throw.',
      'Three switches. Two bulbs. One is broken.',
      'Two coins. One is fake. Find it in one weigh.',
      'A man buys a bottle for ten and sells it for five.',
      'One puzzle every day. No second try.',
    ],
    exposure: 1.14,
    theme: {
      wordmark: 'BLITZ LABS', labelText: 'BLITZ LABS · ONE PUZZLE',
      wordmarkColor: '#ecffe0', cardBg: 'rgba(5,17,12,0.92)', cardText: '#f1ffe4',
      cardLine: 'rgba(183,255,58,0.20)', accent: '#b7ff3a', label: '#b7ff3a',
      endScrim: 'rgba(4,14,10,0.79)', endText: '#f1ffe4',
      footer: '3D · MADE IN RENDERER',
    },
    build: buildBlitzLabs,
  },
  historycaps: {
    id: 'historycaps',
    name: 'HistoryCaps',
    sub: 'Archive diorama',
    desc: 'A strange true day, in sepia',
    swatch: ['#ffc078', '#6f4b2a'],
    presets: [
      'A tsunami of beer flooded London in 1814.',
      'A man sold a bridge he did not own in 1887.',
      'A town slept for two days in 1959.',
      'A man won a race by walking in 1904.',
      'One weird true thing from history, every day.',
    ],
    exposure: 1.12,
    theme: {
      wordmark: 'HISTORYCAPS', labelText: 'HISTORYCAPS · TODAY IN HISTORY',
      wordmarkColor: '#f8ecd6', cardBg: 'rgba(27,18,11,0.93)', cardText: '#f8ecd6',
      cardLine: 'rgba(255,192,120,0.18)', accent: '#ffc078', label: '#ffc078',
      endScrim: 'rgba(19,13,8,0.80)', endText: '#f8ecd6',
      footer: '3D · MADE IN RENDERER',
    },
    build: buildHistoryCaps,
  },
  weretheywrong: {
    id: 'weretheywrong',
    name: 'Were They Wrong?',
    sub: 'Verdict chamber',
    desc: 'Two sides, one balance scale',
    swatch: ['#ff5a4a', '#4aa8ff'],
    presets: [
      'My brother ate my cake. So I ate his Xbox.',
      'My sister used my charger. So I hid her cable.',
      'My flatmate left the window open. So I turned the heating off.',
      'My friend used my streaming. So I changed the password.',
      'Messy thing done. Handed to the comments as a vote.',
    ],
    exposure: 1.1,
    theme: {
      wordmark: 'WERE THEY WRONG?', labelText: 'WERE THEY WRONG? · YOUR VERDICT',
      wordmarkColor: '#eef4ff', cardBg: 'rgba(7,11,22,0.93)', cardText: '#f3f6ff',
      cardLine: 'rgba(111,183,255,0.20)', accent: '#ff5a4a', label: '#6fb7ff',
      endScrim: 'rgba(5,9,19,0.78)', endText: '#f3f6ff',
      footer: '3D · MADE IN RENDERER',
    },
    build: buildWereTheyWrong,
  },
  bloxtales: {
    id: 'bloxtales',
    name: 'BloxTales',
    sub: 'Roblox story worlds',
    desc: 'In this world… blocky chaos',
    swatch: ['#e8452c', '#c9a464'],
    presets: [
      'In this world, every server already knows your name.',
      'In this world, every ball you throw comes back to you.',
      'In this world, the server list has a player who is not on it.',
      'In this world, my shadow is a person.',
      'In this world, saying I am fine actually works.',
    ],
    exposure: 1.12,
    theme: {
      wordmark: 'BLOX TALES', labelText: 'BLOXTALES · IN THIS WORLD',
      wordmarkColor: '#fff7e6', wordmarkShadow: 'rgba(11,11,14,0.72)',
      cardBg: 'rgba(11,11,14,0.93)', cardText: '#fff3dd',
      cardLine: 'rgba(201,164,100,0.24)', accent: '#e8452c', label: '#c9a464',
      endScrim: 'rgba(11,11,14,0.82)', endText: '#fff3dd',
      footer: '3D · MADE IN RENDERER',
    },
    build: buildBloxTales,
  },
  ahapop: {
    id: 'ahapop',
    name: 'AhaPop',
    sub: 'Pop fact studio',
    desc: 'A daily fact, turned up loud',
    swatch: ['#ff3d95', '#ffd93d'],
    presets: [
      'Octopuses have three hearts. Two of them pump blood to the gills.',
      'Bananas are berries. Strawberries are not.',
      'A day on Venus is longer than its year.',
      'Sharks are older than trees.',
      'Honey never spoils. People have eaten 3,000-year-old honey.',
    ],
    exposure: 1.16,
    theme: {
      wordmark: 'AHAPOP', labelText: 'AHAPOP · DAILY POP FACT',
      wordmarkColor: '#ffffff', wordmarkShadow: 'rgba(22,10,60,0.75)',
      cardBg: 'rgba(255,250,236,0.96)', cardText: '#1a1033',
      cardLine: 'rgba(26,16,51,0.14)', accent: '#ff2f95', label: '#e0167a',
      endScrim: 'rgba(25,12,62,0.86)', endText: '#fff8e8',
      footer: '3D · MADE IN RENDERER',
    },
    build: buildAhaPop,
  },
};

// Upgrade pass: every channel gets its own next-video script, narrator line, signature stamp,
// mascot and rewatch detail. The full script is the first preset so it is the default next video.
for (const [id, ch] of Object.entries(CHANNELS)) {
  const kit = CHANNEL_KIT[id];
  if (!kit) continue;
  ch.kit = kit;
  ch.script = kit.script;
  ch.presets = [kit.script, ...ch.presets.slice(0, 2)];
}

export function createChannelScene(id, seed, opts = {}) {
  const ch = CHANNELS[id];
  if (!ch) throw new Error(`Unknown channel: ${id}`);
  const built = ch.build(seed, opts);
  built.id = id;
  built.theme = ch.theme;
  built.exposure = ch.exposure ?? 1.12;
  return built;
}
