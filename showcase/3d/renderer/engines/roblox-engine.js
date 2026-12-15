// roblox-engine.js — the supplied Roblox shorts engine, ported to the browser.
//
// The supplied package renders with Puppeteer + ffmpeg + Node, so its pipeline cannot run in this
// page as-is. Its real look is ported here: Roblox Starter Rig proportions, real Roblox clothing
// templates from the supplied outfits, and the Roblox HD Faces pack (transparent face decals) on
// real 3D avatars. Two staged engines use it:
//   roblox-shorts  — the supplied Roblox shorts engine (the required engine for BloxTales)
//   starter-rigs   — the Starter Rigs v1.2 / HD Faces / kreelux 10-beat showcase engine
// Both are real Three.js scenes at 720x1280, recorded by the same batch pipeline as every engine.

import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../vendor/RoundedBoxGeometry.js';

const CYCLE_SHORTS = 10;
const CYCLE_STARTER = 12.5;
const FACE_KEYS = ['happy', 'joy', 'wink', 'shocked', 'silly', 'suspicious', 'sad', 'epic', 'laugh', 'star', 'stare', 'yum'];
const OUTFIT_IDS = ['2m4pqtf8fr', '2r29tq2tx7', '5jd3rdxgvt', '8sbvxs8fn8', '9fnbpnh4hg', '65xqfxfhvf', '6836r5p5j8', '844ksb22zs', 'c9mtvvzpmw', 'crrhhj7jtz'];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

// Classic Roblox clothing template regions (the 585x559 Shirt / Pants sheets).
const TPL = {
  torso: { front: [231, 74, 128, 128], back: [427, 74, 128, 128], right: [165, 74, 64, 128], left: [361, 74, 64, 128], up: [231, 8, 128, 64] },
  armR: { front: [217, 355, 64, 128], back: [85, 355, 64, 128], left: [151, 355, 64, 128], right: [19, 355, 64, 128], up: [217, 289, 64, 64] },
  armL: { front: [308, 355, 64, 128], back: [440, 355, 64, 128], left: [506, 355, 64, 128], right: [374, 355, 64, 128], up: [308, 289, 64, 64] },
};

const assets = { faces: {}, outfits: {}, promise: null, ready: false };

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function preloadRobloxAssets() {
  if (assets.promise) return assets.promise;
  const base = new URL('../engine-assets/roblox/', import.meta.url);
  assets.promise = (async () => {
    await Promise.all([
      ...FACE_KEYS.map(async (key) => {
        assets.faces[key] = await loadImage(new URL(`faces/${key}.png`, base).href);
      }),
      ...OUTFIT_IDS.map(async (id) => {
        const [shirt, pants] = await Promise.all([
          loadImage(new URL(`outfits/${id}/shirt.webp`, base).href),
          loadImage(new URL(`outfits/${id}/pants.webp`, base).href),
        ]);
        assets.outfits[id] = { shirt, pants };
      }),
    ]);
    assets.ready = true;
  })();
  return assets.promise;
}

function cropTexture(img, rect, w = 256, h = 256) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (img) {
    const sx = img.naturalWidth / 585;
    const sy = img.naturalHeight / 559;
    g.imageSmoothingEnabled = true;
    g.drawImage(img, rect[0] * sx, rect[1] * sy, rect[2] * sx, rect[3] * sy, 0, 0, w, h);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function faceTexture(img) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 384;
  const g = c.getContext('2d');
  if (img) {
    g.imageSmoothingEnabled = true;
    g.drawImage(img, 0, 0, 384, 384);
  } else {
    g.fillStyle = '#1b1b22';
    g.beginPath();
    g.arc(128, 150, 24, 0, Math.PI * 2);
    g.arc(256, 150, 24, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 14;
    g.beginPath();
    g.arc(192, 220, 62, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function textTexture(text, { w = 512, h = 128, bg = '#1a5c34', fg = '#fff7d6', font = '900 64px Arial, sans-serif' } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeMaterials(outfit, skin) {
  const o = assets.outfits[outfit] || {};
  const shirt = o.shirt;
  const pants = o.pants;
  const std = (map, color = '#3a3f4c') =>
    new THREE.MeshPhysicalMaterial({
      map: map || null,
      color: map ? '#ffffff' : color,
      roughness: 0.5,
      metalness: 0,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
    });
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.62, metalness: 0 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#22242c', roughness: 0.7 });
  const torso = [
    std(shirt ? cropTexture(shirt, TPL.torso.right) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.torso.left) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.torso.up) : null, '#3a3f4c'),
    std(null, '#2a2d36'),
    std(shirt ? cropTexture(shirt, TPL.torso.front, 256, 256) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.torso.back, 256, 256) : null, '#3a3f4c'),
  ];
  const armR = [
    std(shirt ? cropTexture(shirt, TPL.armR.right, 128, 256) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.armR.left, 128, 256) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.armR.up, 128, 128) : null, '#3a3f4c'),
    skinMat,
    std(shirt ? cropTexture(shirt, TPL.armR.front, 128, 256) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.armR.back, 128, 256) : null, '#3a3f4c'),
  ];
  const armL = [
    std(shirt ? cropTexture(shirt, TPL.armL.right, 128, 256) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.armL.left, 128, 256) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.armL.up, 128, 128) : null, '#3a3f4c'),
    skinMat,
    std(shirt ? cropTexture(shirt, TPL.armL.front, 128, 256) : null, '#3a3f4c'),
    std(shirt ? cropTexture(shirt, TPL.armL.back, 128, 256) : null, '#3a3f4c'),
  ];
  const leg = [
    std(pants ? cropTexture(pants, TPL.armR.right, 128, 256) : null, '#2f3442'),
    std(pants ? cropTexture(pants, TPL.armR.left, 128, 256) : null, '#2f3442'),
    std(pants ? cropTexture(pants, TPL.armR.up, 128, 128) : null, '#2f3442'),
    shoeMat,
    std(pants ? cropTexture(pants, TPL.armR.front, 128, 256) : null, '#2f3442'),
    std(pants ? cropTexture(pants, TPL.armR.back, 128, 256) : null, '#2f3442'),
  ];
  return { torso, armR, armL, leg, skinMat, shoeMat };
}

function buildHair(style, color, headW, headH, headD) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0 });
  const cap = new THREE.Mesh(new RoundedBoxGeometry(headW * 1.04, headH * 0.3, headD * 1.04, 2, 0.07), m);
  cap.position.y = headH * 0.93;
  cap.castShadow = true;
  g.add(cap);
  if (style === 'bacon') {
    for (let i = 0; i < 5; i++) {
      const strip = new THREE.Mesh(new RoundedBoxGeometry(headW * 0.26, headH * 0.16, headD * 0.9, 2, 0.04), m);
      strip.position.set(-headW * 0.34 + i * headW * 0.17, headH * 1.02, -headD * 0.02);
      strip.rotation.z = -0.28 + i * 0.12;
      strip.rotation.x = -0.15;
      strip.castShadow = true;
      g.add(strip);
    }
  } else if (style === 'spiky') {
    for (let i = 0; i < 7; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(headW * 0.11, headH * 0.32, 5), m);
      spike.position.set((i - 3) * headW * 0.14, headH * 1.12, (i % 2 ? 0.08 : -0.08) * headD);
      spike.rotation.z = (i - 3) * 0.08;
      spike.castShadow = true;
      g.add(spike);
    }
  } else if (style === 'long') {
    const back = new THREE.Mesh(new RoundedBoxGeometry(headW * 1.02, headH * 1.3, headD * 0.34, 2, 0.06), m);
    back.position.set(0, headH * 0.55, -headD * 0.5);
    back.castShadow = true;
    g.add(back);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new RoundedBoxGeometry(headW * 0.2, headH * 0.9, headD * 0.7, 2, 0.05), m);
      side.position.set(sx * headW * 0.5, headH * 0.6, -headD * 0.08);
      side.castShadow = true;
      g.add(side);
    }
  } else if (style === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(headW * 0.27, 12, 10), m);
    bun.position.set(0, headH * 1.18, -headD * 0.18);
    bun.castShadow = true;
    g.add(bun);
  } else if (style === 'cap') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(headW * 0.56, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m);
    dome.position.y = headH * 0.98;
    dome.castShadow = true;
    g.add(dome);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(headW * 0.9, headH * 0.08, headD * 0.6, 2, 0.04), m);
    brim.position.set(0, headH * 0.98, headD * 0.42);
    brim.castShadow = true;
    g.add(brim);
  }
  return g;
}

function makeAvatar({ outfit, face, skin = '#e8bea0', hairStyle = 'bacon', hairColor = '#3a2620', scale = 1, name = '' }) {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  rig.scale.setScalar(scale);
  root.add(rig);

  const legH = 1.02;
  const torsoH = 0.98;
  const torsoW = 0.92;
  const torsoD = 0.46;
  const armH = 0.98;
  const armW = 0.28;
  const armD = 0.3;
  const headW = 0.54;
  const headH = 0.58;
  const headD = 0.54;

  const mats = makeMaterials(outfit, skin);
  const hips = new THREE.Group();
  hips.position.y = legH;
  rig.add(hips);
  const torsoPivot = new THREE.Group();
  hips.add(torsoPivot);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, torsoH, torsoD), mats.torso);
  torso.position.y = torsoH / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  torsoPivot.add(torso);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.12, 12), mats.skinMat);
  neck.position.y = torsoH + 0.03;
  neck.castShadow = true;
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.y = torsoH + 0.08;
  torsoPivot.add(headPivot);
  const head = new THREE.Mesh(new RoundedBoxGeometry(headW, headH, headD, 3, 0.13), mats.skinMat);
  head.position.y = headH / 2;
  head.castShadow = true;
  head.receiveShadow = true;
  headPivot.add(head);

  const faceCache = new Map();
  const texFor = (key) => {
    if (!faceCache.has(key)) faceCache.set(key, faceTexture(assets.faces[key]));
    return faceCache.get(key);
  };
  let currentFace = face;
  const faceTex = texFor(face);
  // Roblox faces are decals: keep them unlit so hair shadows never swallow the eyes.
  const faceMat = new THREE.MeshBasicMaterial({
    map: faceTex,
    transparent: true,
    alphaTest: 0.02,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(headW * 0.84, headH * 0.84), faceMat);
  faceMesh.position.set(0, headH * 0.53, headD / 2 + 0.004);
  faceMesh.renderOrder = 2;
  headPivot.add(faceMesh);

  headPivot.add(buildHair(hairStyle, hairColor, headW, headH, headD));

  const armL = new THREE.Group();
  armL.position.set(torsoW / 2 + armW / 2 + 0.01, torsoH - 0.14, 0);
  torsoPivot.add(armL);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), mats.armL);
  armLMesh.position.y = -armH / 2 + 0.04;
  armLMesh.castShadow = true;
  armLMesh.receiveShadow = true;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(-(torsoW / 2 + armW / 2 + 0.01), torsoH - 0.14, 0);
  torsoPivot.add(armR);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), mats.armR);
  armRMesh.position.y = -armH / 2 + 0.04;
  armRMesh.castShadow = true;
  armRMesh.receiveShadow = true;
  armR.add(armRMesh);

  const legL = new THREE.Group();
  legL.position.set(0.22, 0, 0);
  hips.add(legL);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, legH, 0.36), mats.leg);
  legLMesh.position.y = -legH / 2;
  legLMesh.castShadow = true;
  legLMesh.receiveShadow = true;
  legL.add(legLMesh);

  const legR = new THREE.Group();
  legR.position.set(-0.22, 0, 0);
  hips.add(legR);
  const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, legH, 0.36), mats.leg);
  legRMesh.position.y = -legH / 2;
  legRMesh.castShadow = true;
  legRMesh.receiveShadow = true;
  legR.add(legRMesh);

  if (name) {
    const tag = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textTexture(name, { w: 384, h: 96, bg: 'rgba(0,0,0,0)', fg: '#ffffff', font: '900 54px Arial, sans-serif' }),
        transparent: true,
        depthWrite: false,
      }),
    );
    tag.scale.set(0.9, 0.225, 1);
    tag.position.y = legH + torsoH + headH + 0.32;
    rig.add(tag);
  }

  const joints = { hips, torsoPivot, headPivot, armL, armR, legL, legR };
  root.userData = {
    joints,
    faceMat,
    faceTex,
    setFace(key) {
      if (key === currentFace) return;
      currentFace = key;
      faceMat.map = texFor(key);
      faceMat.needsUpdate = true;
    },
    disposeFaces() {
      for (const t of faceCache.values()) t.dispose();
      faceCache.clear();
    },
    setPose(p = {}) {
      const st = p.stepT ?? 0;
      hips.position.y = legH + (p.jump || 0) + (p.bob || 0) - (p.crouch || 0) * 0.22;
      torsoPivot.rotation.set(p.lean || 0, p.twist || 0, p.roll || 0);
      headPivot.rotation.set(p.lookX || 0, p.lookY || 0, p.headRoll || 0);
      const walk = p.walk || 0;
      const amp = p.run ? 0.95 : 0.55;
      const sw = Math.sin(walk);
      legL.rotation.set(sw * amp, 0, 0);
      legR.rotation.set(-sw * amp, 0, 0);
      armL.rotation.set(-sw * amp * 0.7, 0, 0.08);
      armR.rotation.set(sw * amp * 0.7, 0, -0.08);
      if (p.wave) armR.rotation.set(0.05, 0, -2.2 - Math.sin(st * 10) * 0.32);
      if (p.point) armR.rotation.set(-1.35, 0, -0.28);
      if (p.cheer) {
        armL.rotation.set(0.05, 0, 2.25 + Math.sin(st * 9) * 0.22);
        armR.rotation.set(0.05, 0, -2.25 - Math.sin(st * 9 + 1.1) * 0.22);
      }
      if (p.dance) {
        armL.rotation.set(0.05, 0, 2.1 + Math.sin(st * 11) * 0.35);
        armR.rotation.set(0.05, 0, -2.1 - Math.sin(st * 11 + 1.4) * 0.35);
        torsoPivot.rotation.y += Math.sin(st * 5.5) * 0.22;
        torsoPivot.rotation.z += Math.sin(st * 5.5 + 0.8) * 0.06;
        hips.position.y += Math.abs(Math.sin(st * 10)) * 0.05;
      }
      if (p.sit) {
        legL.rotation.x = -1.4;
        legR.rotation.x = -1.4;
        hips.position.y = legH - 0.42;
      }
    },
  };
  return root;
}

function addBox(parent, w, h, d, color, x, y, z, opts = {}) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.72, metalness: opts.metal ?? 0 }),
  );
  m.position.set(x, y, z);
  m.castShadow = opts.cast !== false;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeSky(scene, top, horizon) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, top);
  grd.addColorStop(0.62, horizon);
  grd.addColorStop(1, '#dff4ff');
  g.fillStyle = grd;
  g.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(70, 24, 12),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }),
  );
  scene.add(dome);
  return dome;
}

function makeStuds(scene, color, w = 20, d = 16, step = 0.55) {
  const geo = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const cols = Math.floor(w / step);
  const rows = Math.floor(d / step);
  const mesh = new THREE.InstancedMesh(geo, mat, cols * rows);
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  let i = 0;
  for (let x = 0; x < cols; x++) {
    for (let z = 0; z < rows; z++) {
      dummy.position.set(-w / 2 + x * step + step / 2, 0.03, -d / 2 + z * step + step / 2);
      dummy.updateMatrix();
      mesh.setMatrixAt(i++, dummy.matrix);
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  return mesh;
}

function makeTree(scene, x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = addBox(g, 0.34 * s, 1.5 * s, 0.34 * s, '#7a4b28', 0, 0.75 * s, 0);
  trunk.castShadow = true;
  const leaf = new THREE.MeshStandardMaterial({ color: '#2f8f3a', roughness: 0.8 });
  for (const [dx, dy, dz, r] of [[0, 2.0, 0, 0.95], [-0.55, 1.7, 0.15, 0.65], [0.55, 1.75, -0.1, 0.7], [0.1, 2.5, 0.1, 0.6]]) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), leaf);
    m.position.set(dx * s, dy * s, dz * s);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}

function makeCloud(scene, x, y, z, s = 1) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
  for (const [dx, dy, dz, w, h] of [[0, 0, 0, 2.2, 0.7], [-0.9, 0.3, 0, 1.2, 0.6], [0.9, 0.25, 0, 1.3, 0.55], [0.1, -0.35, 0, 1.4, 0.5]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), m);
    b.position.set(dx, dy, dz);
    g.add(b);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  scene.add(g);
  return g;
}

function makeHouse(scene) {
  const g = new THREE.Group();
  addBox(g, 5.2, 3.0, 3.4, '#f6c453', 0, 1.5, 0);
  addBox(g, 5.4, 0.22, 3.6, '#b9793a', 0, 0.11, 0);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.0, 1.9, 4), new THREE.MeshStandardMaterial({ color: '#d9452f', roughness: 0.68 }));
  roof.position.y = 3.95;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);
  addBox(g, 0.5, 1.2, 0.5, '#bd4a32', 1.3, 4.35, -0.5);
  addBox(g, 0.62, 0.12, 0.62, '#8f3422', 1.3, 4.98, -0.5);
  for (const x of [-1.55, 1.55]) {
    addBox(g, 0.95, 1.0, 0.08, '#8fd3ff', x, 1.95, 1.72, { rough: 0.2, metal: 0.1 });
    addBox(g, 1.1, 0.1, 0.12, '#f4ead2', x, 1.38, 1.76);
  }
  // door frame and hinge
  addBox(g, 1.25, 2.15, 0.12, '#7a4b28', -0.9, 1.08, 1.72);
  const hinge = new THREE.Group();
  hinge.position.set(-1.45, 1.05, 1.8);
  const door = addBox(hinge, 1.02, 2.0, 0.09, '#8a5a2c', 0.51, 0, 0);
  door.castShadow = true;
  addBox(hinge, 0.1, 0.1, 0.08, '#ffd23f', 0.88, 0, 0.08, { metal: 0.5, rough: 0.3 });
  g.add(hinge);
  addBox(g, 1.5, 0.14, 0.7, '#d7d0c2', -0.9, 0.07, 2.0);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.6),
    new THREE.MeshStandardMaterial({ map: textTexture('BLOX TALES', { w: 512, h: 128, bg: '#2b1d3a', fg: '#ffd93d', font: '900 58px Arial, sans-serif' }), roughness: 0.6 }),
  );
  sign.position.set(0, 3.1, 1.73);
  g.add(sign);
  g.position.set(2.4, 0, -2.0);
  scene.add(g);
  return { group: g, hinge };
}

function makeSpawnPad(scene, x, z) {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.98, 0.08, 28), new THREE.MeshStandardMaterial({ color: '#dfe5e8', roughness: 0.6 }));
  pad.position.y = 0.08;
  pad.receiveShadow = true;
  g.add(pad);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.05, 8, 32), new THREE.MeshStandardMaterial({ color: '#8b98a3', roughness: 0.55 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.13;
  g.add(ring);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ray = addBox(g, 0.1, 0.04, 0.3, '#8b98a3', Math.cos(a) * 0.42, 0.13, Math.sin(a) * 0.42, { cast: false });
    ray.rotation.y = -a + Math.PI / 2;
  }
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}

function makeCoins(scene) {
  const coins = [];
  const geo = new THREE.CylinderGeometry(0.24, 0.24, 0.07, 18);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffd23f', metalness: 0.65, roughness: 0.28, emissive: '#6b4a00', emissiveIntensity: 0.2 });
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = Math.PI / 2;
    m.castShadow = true;
    scene.add(m);
    coins.push({ m, ph: (i / 7) * Math.PI * 2, rad: 1.3 + (i % 3) * 0.55, y: 2.2 + (i % 4) * 0.55, sp: 0.55 + (i % 3) * 0.18 });
  }
  return coins;
}

function makeConfetti(scene) {
  const items = [];
  const colors = ['#ff3d95', '#ffd93d', '#2f7de8', '#7ddc8a', '#ffffff', '#ff8a3d'];
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.025, 0.16),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.45, emissive: colors[i % colors.length], emissiveIntensity: 0.15 }),
    );
    m.castShadow = false;
    scene.add(m);
    items.push({ m, x: (Math.random() - 0.5) * 6, z: -1.5 + Math.random() * 4, off: Math.random() * 6, fall: 0.9 + Math.random() * 0.9, ph: Math.random() * 6.28, sp: 2 + Math.random() * 3 });
  }
  return items;
}

function buildShortsWorld(scene, seed) {
  makeSky(scene, '#2a8fe8', '#bfe9ff');
  scene.fog = new THREE.Fog('#bfe9ff', 18, 46);
  addBox(scene, 22, 0.5, 18, '#3f9142', 0, -0.25, -0.5, { cast: false });
  makeStuds(scene, '#51b156', 21, 17);
  for (const [x, w, h, z] of [[-6.2, 4.5, 2.4, -8.2], [0.2, 5.5, 3.2, -9.0], [6.2, 4.8, 2.6, -8.4]]) {
    addBox(scene, w, h, 2.4, '#7fc98a', x, h / 2 - 0.1, z, { cast: false });
  }
  makeCloud(scene, -3.4, 7.2, -8.5, 1);
  makeCloud(scene, 3.2, 8.4, -9.5, 1.3);
  makeCloud(scene, 7.2, 6.4, -7.2, 0.8);
  makeSpawnPad(scene, -1.4, 1.5);
  const house = makeHouse(scene);
  for (const [x, z, s] of [[-4.4, -2.4, 1.1], [5.6, -3.6, 1.25], [-3.4, -5.8, 0.9], [6.6, 1.0, 0.85], [-5.8, 1.6, 0.75]]) makeTree(scene, x, z, s);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 3.2 + (i % 3) * 0.7;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 0.6;
    const stem = addBox(scene, 0.04, 0.3, 0.04, '#2f6a26', x, 0.15, z, { cast: false });
    const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshStandardMaterial({ color: i % 2 ? '#ffd93d' : '#ff6fb5', roughness: 0.6 }));
    bloom.position.set(x, 0.34, z);
    scene.add(bloom);
  }
  const coins = makeCoins(scene);
  const confetti = makeConfetti(scene);
  return { house, coins, confetti };
}

function buildStarterWorld(scene) {
  makeSky(scene, '#1d2b4a', '#6f8fb8');
  scene.fog = new THREE.Fog('#6f8fb8', 20, 50);
  addBox(scene, 18, 0.5, 14, '#c9d2dc', 0, -0.25, -0.5, { cast: false });
  makeStuds(scene, '#dfe7f0', 17, 13);
  // studio backdrop
  addBox(scene, 14, 6.2, 0.4, '#dfe7f0', 0, 3.1, -3.4, { cast: false });
  addBox(scene, 14.2, 0.18, 0.5, '#ff3d95', 0, 6.2, -3.35, { cast: false });
  addBox(scene, 14.2, 0.18, 0.5, '#ffd93d', 0, 0.1, -3.35, { cast: false });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 1.1),
    new THREE.MeshStandardMaterial({ map: textTexture('STARTER RIGS', { w: 768, h: 160, bg: '#1b2340', fg: '#ffd93d', font: '900 76px Arial, sans-serif' }), roughness: 0.6 }),
  );
  sign.position.set(0, 4.9, -3.18);
  scene.add(sign);
  const podiums = [];
  for (let i = 0; i < 3; i++) {
    const x = -1.9 + i * 1.9;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.4, 24), new THREE.MeshStandardMaterial({ color: i === 0 ? '#ff3d95' : i === 1 ? '#ffd93d' : '#2f7de8', roughness: 0.55 }));
    p.position.set(x, 0.2, 0);
    p.castShadow = true;
    p.receiveShadow = true;
    scene.add(p);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 8, 32), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.4 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.42, 0);
    scene.add(ring);
    podiums.push(p);
  }
  for (const x of [-5.4, 5.4]) {
    addBox(scene, 0.18, 5.6, 0.18, '#2b3348', x, 2.8, -2.8, { cast: false });
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.5, 12), new THREE.MeshStandardMaterial({ color: '#2b3348', roughness: 0.5 }));
    lamp.position.set(x, 5.7, -2.6);
    lamp.rotation.x = 0.5;
    scene.add(lamp);
    const light = new THREE.SpotLight('#fff3d0', 40, 16, 0.5, 0.5, 1.4);
    light.position.set(x, 5.6, -2.4);
    light.target.position.set(x * 0.35, 1.2, 0);
    light.castShadow = false;
    scene.add(light, light.target);
  }
  const confetti = makeConfetti(scene);
  return { podiums, confetti };
}

function buildScene(seed, mode) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 720 / 1280, 0.1, 120);
  scene.add(camera);

  const hemi = new THREE.HemisphereLight('#dff1ff', '#4b5a3a', 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff2d6', 2.4);
  sun.position.set(-5, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 30;
  sun.shadow.bias = -0.0008;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#9fc8ff', 0.55);
  fill.position.set(6, 4, 4);
  scene.add(fill);

  const world = mode === 'starter' ? buildStarterWorld(scene) : buildShortsWorld(scene, seed);

  const hero = makeAvatar({
    outfit: '2m4pqtf8fr',
    face: 'joy',
    skin: '#e8bea0',
    hairStyle: 'bacon',
    hairColor: '#3a2620',
    name: 'HERO',
  });
  const friend = makeAvatar({
    outfit: '65xqfxfhvf',
    face: 'happy',
    skin: '#c98b62',
    hairStyle: 'long',
    hairColor: '#2a1b1b',
    name: 'PAL',
  });
  const third = makeAvatar({
    outfit: '9fnbpnh4hg',
    face: 'silly',
    skin: '#8d5a3b',
    hairStyle: 'spiky',
    hairColor: '#17151a',
    name: 'ACE',
  });
  scene.add(hero, friend, third);

  const cycle = mode === 'starter' ? CYCLE_STARTER : CYCLE_SHORTS;
  const shotCount = mode === 'starter' ? 5 : 4;
  const shotLen = cycle / shotCount;

  function update(t, state) {
    const D = (state && state.duration) || cycle;
    const long = D > cycle + 0.5;
    const tau = long ? t % cycle : (t / D) * cycle;
    const st = Math.floor(t * 12) / 12;
    const shot = Math.min(shotCount - 1, Math.floor(tau / shotLen));
    const k = clamp((tau - shot * shotLen) / shotLen, 0, 1);
    const p = smooth(0, 1, k);

    // reset all avatars each frame
    for (const av of [hero, friend, third]) {
      av.visible = true;
      av.userData.setPose({ stepT: st, breathe: st });
    }

    if (mode === 'shorts') {
      const { house, coins, confetti } = world;
      // world idle
      for (const c of coins) {
        const a = st * c.sp + c.ph;
        c.m.position.set(2.4 + Math.cos(a) * c.rad, c.y + Math.sin(st * 2 + c.ph) * 0.18, -2.0 + Math.sin(a) * c.rad * 0.55);
        c.m.rotation.z = st * 2.2 + c.ph;
      }
      const doorOpen = shot >= 2 ? smooth(0, 0.45, k) * 1.25 : 0;
      house.hinge.rotation.y = -doorOpen;
      for (const f of confetti) {
        const on = shot >= 2;
        f.m.visible = on;
        if (!on) continue;
        const y = 5.4 - ((tau * f.fall + f.off) % 5.6);
        f.m.position.set(f.x + Math.sin(tau * 1.4 + f.ph) * 0.25, y, f.z);
        f.m.rotation.set(tau * f.sp + f.ph, tau * f.sp * 0.7, f.ph);
      }

      // hero / friend / third staging
      if (shot === 0) {
        hero.position.set(-0.7, 0, 1.3);
        hero.rotation.y = 0;
        hero.userData.setPose({ stepT: st, wave: true, lookY: -0.05, bob: Math.abs(Math.sin(st * 3.2)) * 0.015 });
        hero.userData.setFace('joy');
        friend.position.set(0.55, 0, 1.9);
        friend.rotation.y = -0.25;
        friend.userData.setPose({ stepT: st, lookY: 0.2, bob: Math.abs(Math.sin(st * 2.6 + 1)) * 0.012 });
        friend.userData.setFace('happy');
        third.position.set(3.5, 0, 0.8);
        third.rotation.y = Math.PI;
        third.userData.setPose({ stepT: st, lookY: 0.1 });
        third.userData.setFace('silly');
        camera.fov = 34;
        camera.position.set(lerp(-0.7, -0.62, p), lerp(1.65, 1.58, p), lerp(7.4, 6.6, p));
        camera.lookAt(-0.7, 1.4, 1.3);
      } else if (shot === 1) {
        const walkK = smooth(0.05, 0.9, k);
        const hx = lerp(-0.7, 1.25, walkK);
        const hz = lerp(1.3, 0.35, walkK);
        hero.position.set(hx, 0, hz);
        hero.rotation.y = Math.PI;
        hero.userData.setPose({ stepT: st, walk: tau * 9, run: false, bob: Math.abs(Math.sin(tau * 9)) * 0.02 });
        hero.userData.setFace('happy');
        friend.position.set(hx + 0.85, 0, hz + 0.55);
        friend.rotation.y = Math.PI;
        friend.userData.setPose({ stepT: st, walk: tau * 9 + 1.4, bob: Math.abs(Math.sin(tau * 9 + 1.4)) * 0.02 });
        friend.userData.setFace('wink');
        third.position.set(3.5, 0, 0.8);
        third.rotation.y = Math.PI;
        third.userData.setPose({ stepT: st, lookY: 0.2 });
        third.userData.setFace('silly');
        camera.fov = 38;
        camera.position.set(lerp(-3.2, -2.2, p), lerp(1.75, 1.65, p), lerp(7.2, 6.4, p));
        camera.lookAt(lerp(0.1, 0.85, p), 1.3, lerp(0.9, 0.5, p));
      } else if (shot === 2) {
        hero.position.set(1.25, 0, 0.35);
        hero.rotation.y = Math.PI;
        hero.userData.setPose({ stepT: st, point: true, lookY: 0.2, bob: Math.abs(Math.sin(st * 4)) * 0.012 });
        hero.userData.setFace('shocked');
        friend.position.set(2.35, 0, 0.55);
        friend.rotation.y = Math.PI - 0.3;
        friend.userData.setPose({ stepT: st, cheer: true, bob: Math.abs(Math.sin(st * 6)) * 0.03 });
        friend.userData.setFace('joy');
        third.position.set(3.55, 0, 0.8);
        third.rotation.y = Math.PI - 0.4;
        third.userData.setPose({ stepT: st, wave: true, lookY: -0.1 });
        third.userData.setFace('star');
        camera.fov = 36;
        camera.position.set(lerp(2.2, 2.15, p), lerp(1.68, 1.6, p), lerp(7.6, 6.8, p));
        camera.lookAt(2.35, 1.38, -0.1);
      } else {
        hero.position.set(0.75, 0, 1.15);
        hero.rotation.y = 0.1;
        hero.userData.setPose({ stepT: st, dance: true, bob: Math.abs(Math.sin(st * 10)) * 0.04 });
        hero.userData.setFace('epic');
        friend.position.set(1.95, 0, 1.35);
        friend.rotation.y = -0.2;
        friend.userData.setPose({ stepT: st, dance: true, bob: Math.abs(Math.sin(st * 10 + 1.2)) * 0.04 });
        friend.userData.setFace('laugh');
        third.position.set(3.35, 0, 1.0);
        third.rotation.y = -0.35;
        third.userData.setPose({ stepT: st, cheer: true, jump: Math.abs(Math.sin(st * 7)) * 0.22 });
        third.userData.setFace('star');
        camera.fov = 40;
        camera.position.set(lerp(-4.6, -3.2, p), lerp(2.35, 2.0, p), lerp(10.5, 9.2, p));
        camera.lookAt(1.2, 1.3, -0.2);
      }
    } else {
      // starter rigs showcase: three avatars, five shots, HD faces and real clothing
      const { podiums, confetti } = world;
      podiums.forEach((pd, i) => {
        pd.position.y = 0.2 + Math.sin(st * 2 + i) * 0.015;
      });
      for (const f of confetti) {
        const on = shot >= 3;
        f.m.visible = on;
        if (!on) continue;
        const y = 5.4 - ((tau * f.fall + f.off) % 5.6);
        f.m.position.set(f.x + Math.sin(tau * 1.4 + f.ph) * 0.25, y, f.z);
        f.m.rotation.set(tau * f.sp + f.ph, tau * f.sp * 0.7, f.ph);
      }
      hero.position.set(-1.9, 0.4, 0);
      friend.position.set(0, 0.4, 0);
      third.position.set(1.9, 0.4, 0);
      hero.rotation.y = 0;
      friend.rotation.y = 0;
      third.rotation.y = 0;
      hero.userData.setPose({ stepT: st, lookY: 0.05, bob: Math.abs(Math.sin(st * 2.4)) * 0.012 });
      friend.userData.setPose({ stepT: st, lookY: -0.05, bob: Math.abs(Math.sin(st * 2.4 + 1)) * 0.012 });
      third.userData.setPose({ stepT: st, lookY: 0.02, bob: Math.abs(Math.sin(st * 2.4 + 2)) * 0.012 });
      hero.userData.setFace('happy');
      friend.userData.setFace('wink');
      third.userData.setFace('silly');

      if (shot === 0) {
        hero.userData.setPose({ stepT: st, wave: true, lookY: 0.05 });
        hero.userData.setFace('joy');
        camera.fov = 38;
        camera.position.set(lerp(0, 0, p), lerp(1.9, 1.8, p), lerp(12.5, 11.5, p));
        camera.lookAt(0, 1.45, 0);
      } else if (shot === 1) {
        hero.userData.setPose({ stepT: st, point: true, lookY: 0.05 });
        hero.userData.setFace('shocked');
        friend.userData.setPose({ stepT: st, lookY: 0.4 });
        camera.fov = 32;
        camera.position.set(lerp(-1.9, -1.85, p), lerp(1.65, 1.58, p), lerp(6.2, 5.6, p));
        camera.lookAt(-1.9, 1.45, 0);
      } else if (shot === 2) {
        friend.userData.setPose({ stepT: st, dance: true, bob: Math.abs(Math.sin(st * 10)) * 0.04 });
        friend.userData.setFace('star');
        camera.fov = 32;
        camera.position.set(lerp(0, 0, p), lerp(1.65, 1.58, p), lerp(6.2, 5.6, p));
        camera.lookAt(0, 1.45, 0);
      } else if (shot === 3) {
        third.userData.setPose({ stepT: st, cheer: true, jump: Math.abs(Math.sin(st * 7)) * 0.2 });
        third.userData.setFace('epic');
        camera.fov = 32;
        camera.position.set(lerp(1.9, 1.85, p), lerp(1.65, 1.58, p), lerp(6.2, 5.6, p));
        camera.lookAt(1.9, 1.45, 0);
      } else {
        hero.userData.setPose({ stepT: st, dance: true, bob: Math.abs(Math.sin(st * 10)) * 0.04 });
        friend.userData.setPose({ stepT: st, dance: true, bob: Math.abs(Math.sin(st * 10 + 1.2)) * 0.04 });
        third.userData.setPose({ stepT: st, cheer: true, jump: Math.abs(Math.sin(st * 7)) * 0.2 });
        hero.userData.setFace('epic');
        friend.userData.setFace('laugh');
        third.userData.setFace('star');
        camera.fov = 40;
        camera.position.set(lerp(0, 0, p), lerp(2.15, 1.95, p), lerp(12.8, 11.6, p));
        camera.lookAt(0, 1.45, 0);
      }
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function dispose() {
    for (const av of [hero, friend, third]) av.userData.disposeFaces?.();
    scene.traverse((o) => {
      if (o.isSprite && o.material) {
        o.material.map?.dispose?.();
        o.material.dispose?.();
        return;
      }
      if (!o.isMesh || !o.geometry) return;
      try {
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          for (const k of ['map', 'alphaMap', 'emissiveMap']) m[k]?.dispose?.();
          m.dispose?.();
        }
      } catch {}
    });
  }

  return { scene, camera, update, dispose, exposure: 1.12 };
}

export function createRobloxScene({ engine, seed }) {
  const mode = engine.mode === 'starter' ? 'starter' : 'shorts';
  return buildScene(seed || 1, mode);
}
