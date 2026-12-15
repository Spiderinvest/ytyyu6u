// channels-extra.js — the BloxTales and AhaPop worlds for the Renderer.
//
// Both follow the same contract as the worlds in channels.js: build(seed, opts) returns
// { scene, camera, update(t, state) }. update() is a pure function of time. Everything is real
// three.js geometry (blocks, spheres, extruded stars), lit with real lights and cast shadows.

import * as THREE from 'three';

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
    roughness: 0.42,
    metalness: 0.05,
    ...o,
  });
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

function aim(camera, tx, ty, tz, off, fov) {
  camera.fov = fov;
  camera.position.set(tx + off[0], ty + off[1], tz + off[2]);
  camera.lookAt(tx, ty, tz);
  camera.updateProjectionMatrix();
}

// a real extruded 5-point star, centred on its own origin and facing +Z
function starGeometry(outer = 0.3, inner = 0.14, depth = 0.14) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: depth * 0.24,
    bevelThickness: depth * 0.24,
    bevelSegments: 2,
    curveSegments: 2,
  });
  geo.center();
  return geo;
}

// ---------------------------------------------------------------- BloxTales hero
// Classic blocky Roblox-style avatar taken from the channel mascot: tan skin, black biker jacket
// with red shirt, dark trousers, white-soled sneakers and a black moto helmet with gold trim.
// Arms hang along -Y: positive x swings the hand back, negative x swings it forward; positive z
// lifts the right arm out to the side, negative z lifts the left arm out.
function buildBloxAvatar() {
  const skin = std('#e3b489', { roughness: 0.7 });
  const jacket = std('#1b1d24', { roughness: 0.78 });
  const red = std('#e8452c', { roughness: 0.7 });
  const pants = std('#2a2e3a', { roughness: 0.84 });
  const shoe = std('#1b1d24', { roughness: 0.5 });
  const sole = std('#f4f4f2', { roughness: 0.6 });
  const helmet = std('#141416', { roughness: 0.32, metalness: 0.15 });
  const gold = std('#c9a464', { roughness: 0.3, metalness: 0.55 });
  const dark = std('#15151a', { roughness: 0.4 });
  const white = std('#fffaf0', { roughness: 0.5 });

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // legs
  const legGeo = new THREE.BoxGeometry(0.38, 0.78, 0.42);
  legGeo.translate(0, -0.39, 0);
  const mkLeg = (sx) => {
    const g = grp(body, sx * 0.21, 0.82, 0);
    add(g, legGeo, pants, 0, 0, 0);
    add(g, new THREE.BoxGeometry(0.4, 0.16, 0.52), shoe, 0, -0.74, 0.05);
    add(g, new THREE.BoxGeometry(0.41, 0.055, 0.54), sole, 0, -0.805, 0.05);
    return g;
  };
  const legL = mkLeg(-1);
  const legR = mkLeg(1);

  // torso: black jacket, red shirt down the front, red collar
  add(body, new THREE.BoxGeometry(0.86, 0.8, 0.46), jacket, 0, 1.22, 0);
  add(body, new THREE.BoxGeometry(0.34, 0.76, 0.03), red, 0, 1.21, 0.236);
  add(body, new THREE.BoxGeometry(0.6, 0.075, 0.48), red, 0, 1.6, 0);

  // arms
  const armGeo = new THREE.BoxGeometry(0.28, 0.8, 0.32);
  armGeo.translate(0, -0.4, 0);
  const mkArm = (sx) => {
    const g = grp(body, sx * 0.58, 1.58, 0);
    add(g, armGeo, jacket, 0, 0, 0);
    add(g, new THREE.BoxGeometry(0.285, 0.15, 0.325), red, 0, -0.71, 0);
    add(g, new THREE.BoxGeometry(0.26, 0.17, 0.3), skin, 0, -0.88, 0);
    return g;
  };
  const armL = mkArm(-1);
  const armR = mkArm(1);

  // head
  const head = grp(body, 0, 1.63, 0);
  add(head, new THREE.BoxGeometry(0.56, 0.52, 0.52), skin, 0, 0.28, 0);

  // cool face: eyes with a glint, angled brows, a smirk
  for (const sx of [-1, 1]) {
    const eye = add(head, new THREE.BoxGeometry(0.12, 0.13, 0.03), dark, sx * 0.125, 0.31, 0.262);
    eye.castShadow = false;
    const glint = add(head, new THREE.BoxGeometry(0.045, 0.045, 0.032), white, sx * 0.112, 0.345, 0.268);
    glint.castShadow = false;
    const brow = add(head, new THREE.BoxGeometry(0.15, 0.035, 0.03), dark, sx * 0.125, 0.41, 0.264);
    brow.castShadow = false;
    brow.rotation.z = -sx * 0.16;
  }
  const mouth = add(head, new THREE.BoxGeometry(0.17, 0.035, 0.03), dark, 0.03, 0.155, 0.262);
  mouth.castShadow = false;
  const smirk = add(head, new THREE.BoxGeometry(0.07, 0.03, 0.03), dark, 0.13, 0.18, 0.262);
  smirk.castShadow = false;
  smirk.rotation.z = 0.55;

  // moto helmet: dome, back plate, cheek guards, visor peak and gold trim
  const dome = add(head, new THREE.SphereGeometry(0.35, 22, 14, 0, TAU, 0, Math.PI * 0.4), helmet, 0, 0.36, -0.01);
  dome.scale.set(1.03, 0.96, 1.03);
  add(head, new THREE.BoxGeometry(0.5, 0.38, 0.11), helmet, 0, 0.2, -0.245);
  for (const sx of [-1, 1]) {
    const guard = add(head, new THREE.BoxGeometry(0.085, 0.26, 0.2), helmet, sx * 0.25, 0.17, -0.17);
    guard.castShadow = false;
  }
  const brim = add(head, new THREE.BoxGeometry(0.62, 0.07, 0.22), helmet, 0, 0.515, 0.24);
  brim.rotation.x = 0.24;
  const band = add(head, new THREE.TorusGeometry(0.336, 0.022, 8, 28), gold, 0, 0.43, 0);
  band.rotation.x = Math.PI / 2;
  band.castShadow = false;
  const stripeTop = add(head, new THREE.BoxGeometry(0.07, 0.03, 0.42), gold, 0, 0.7, -0.02);
  stripeTop.castShadow = false;
  const stripeBack = add(head, new THREE.BoxGeometry(0.07, 0.3, 0.03), gold, 0, 0.5, -0.285);
  stripeBack.castShadow = false;

  // the face stays flat and clean: no self-shadowing on the head
  head.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });

  return { root, body, legL, legR, armL, armR, head };
}

// ---------------------------------------------------------------- BloxTales: studded world
// A classic studded baseplate with a spawn pad, a blocky house, a tree, spinning gold coins and a
// floating question block. First half: cinematic walk to the house as the door swings open. Second
// half: chaos — the roof bounces, blocks burst out of the house, coins orbit and the roof settles.
function buildBloxTales(seed, opts = {}) {
  const rnd = makeRng(seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#74c7f2');
  scene.fog = new THREE.Fog(new THREE.Color('#9bd9fa'), 14, 36);

  // green studded baseplate (one real slab plus instanced studs)
  const plate = add(scene, new THREE.BoxGeometry(20, 0.5, 18), std('#3f9142', { roughness: 0.84 }), 0, -0.25, -0.5);
  plate.castShadow = false;
  plate.receiveShadow = true;
  const studGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.06, 10);
  const cols = 27;
  const rows = 25;
  const studs = new THREE.InstancedMesh(studGeo, std('#51b156', { roughness: 0.8 }), cols * rows);
  studs.receiveShadow = true;
  studs.castShadow = false;
  const dummy = new THREE.Object3D();
  let si = 0;
  for (let ix = 0; ix < cols; ix++) {
    for (let iz = 0; iz < rows; iz++) {
      dummy.position.set(-6.5 + ix * 0.5, 0.03, -5 + iz * 0.5, 0);
      dummy.updateMatrix();
      studs.setMatrixAt(si++, dummy.matrix);
    }
  }
  studs.instanceMatrix.needsUpdate = true;
  scene.add(studs);

  // far blocky hills and pixel clouds
  const hillM = std('#7fc98a', { roughness: 0.92 });
  for (const [x, w, h, z, c] of [[-5.2, 4.2, 2.6, -7.6, hillM], [-0.6, 5, 3.4, -8.4, hillM], [4.8, 4.6, 2.8, -7.8, hillM]]) {
    const hb = add(scene, new THREE.BoxGeometry(w, h, 2.2), c, x, h / 2 - 0.1, z);
    hb.castShadow = false;
    hb.receiveShadow = false;
  }
  const cloudM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff') });
  for (const [cx, cy, cz, s] of [[-3.2, 5.8, -7.2, 1], [2.6, 6.6, -8.2, 1.25], [5.6, 5.2, -6.4, 0.8]]) {
    const cg = grp(scene, cx, cy, cz);
    cg.scale.setScalar(s);
    for (const [bx, by, bw, bh] of [[0, 0, 1.8, 0.55], [-0.75, 0.28, 0.9, 0.55], [0.7, 0.24, 1.0, 0.5], [0.1, -0.3, 1.1, 0.42]]) {
      const cb = add(cg, new THREE.BoxGeometry(bw, bh, 0.4), cloudM, bx, by, 0);
      cb.castShadow = false;
      cb.receiveShadow = false;
    }
  }

  // spawn pad
  const pad = grp(scene, -1.3, 0, 0.6);
  add(pad, new THREE.CylinderGeometry(0.78, 0.8, 0.07, 30), std('#dfe5e8', { roughness: 0.6 }), 0, 0.075, 0);
  const padRing = add(pad, new THREE.TorusGeometry(0.62, 0.045, 8, 36), std('#8b98a3', { roughness: 0.55 }), 0, 0.115, 0);
  padRing.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const ray = add(pad, new THREE.BoxGeometry(0.09, 0.035, 0.26), std('#8b98a3', { roughness: 0.55 }), Math.cos(a) * 0.34, 0.113, Math.sin(a) * 0.34);
    ray.rotation.y = -a + Math.PI / 2;
    ray.castShadow = false;
  }
  add(pad, new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20), std('#8b98a3', { roughness: 0.55 }), 0, 0.114, 0);

  // stepping stones to the house
  const stoneM = std('#d6dde0', { roughness: 0.82 });
  for (const [x, z, w, d, rot] of [[-0.55, 0.42, 0.62, 0.42, 0.08], [0.22, 0.25, 0.64, 0.44, -0.06], [0.92, 0.1, 0.62, 0.42, 0.05]]) {
    const st = add(scene, new THREE.BoxGeometry(w, 0.09, d), stoneM, x, 0.09, z);
    st.rotation.y = rot;
    st.castShadow = false;
  }

  // blocky house
  const house = grp(scene, 1.85, 0, -1.35);
  add(house, new THREE.BoxGeometry(2.7, 1.9, 2.2), std('#f6c453', { roughness: 0.72 }), 0, 0.95, 0);
  add(house, new THREE.BoxGeometry(2.78, 0.22, 2.28), std('#b9793a', { roughness: 0.8 }), 0, 0.11, 0);
  const roof = add(house, new THREE.ConeGeometry(2.06, 1.15, 4), std('#d9452f', { roughness: 0.68 }), 0, 2.48, 0);
  roof.rotation.y = Math.PI / 4;
  add(house, new THREE.BoxGeometry(0.42, 0.82, 0.42), std('#bd4a32', { roughness: 0.8 }), 0.72, 2.76, -0.45);
  add(house, new THREE.BoxGeometry(0.5, 0.1, 0.5), std('#8f3422', { roughness: 0.8 }), 0.72, 3.18, -0.45);
  // bell tower window on the roof
  add(house, new THREE.BoxGeometry(0.34, 0.4, 0.06), glow('#ffe08a', 0.45), 0.72, 2.82, -0.235);

  // door, doorway glow and door frame on the front wall (z = +1.1)
  add(house, new THREE.BoxGeometry(0.88, 1.3, 0.1), std('#7a4b28', { roughness: 0.76 }), -0.28, 0.73, 1.085);
  const doorway = add(house, new THREE.BoxGeometry(0.68, 1.14, 0.05), glow('#ffd98a', 0.55), -0.28, 0.71, 1.125);
  doorway.castShadow = false;
  const doorHinge = grp(house, -0.62, 0.71, 1.17);
  add(doorHinge, new THREE.BoxGeometry(0.68, 1.14, 0.08), std('#8a5a2c', { roughness: 0.72 }), 0.34, 0, 0);
  add(doorHinge, new THREE.BoxGeometry(0.085, 0.085, 0.07), std('#ffd23f', { roughness: 0.3, metalness: 0.5 }), 0.57, 0, 0.07);
  // front step
  add(house, new THREE.BoxGeometry(1.2, 0.14, 0.58), std('#d7d0c2', { roughness: 0.82 }), -0.25, 0.07, 1.38);

  // windows: one big right of the door, one small left
  const winM = glow('#ffe38a', 0.5);
  const frameM = std('#7a4b28', { roughness: 0.76 });
  const mkWindow = (x, y, w, h) => {
    add(house, new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08), frameM, x, y, 1.1);
    add(house, new THREE.BoxGeometry(w, h, 0.06), winM, x, y, 1.13).castShadow = false;
    add(house, new THREE.BoxGeometry(0.05, h, 0.05), frameM, x, y, 1.155).castShadow = false;
    add(house, new THREE.BoxGeometry(w, 0.05, 0.05), frameM, x, y, 1.155).castShadow = false;
  };
  mkWindow(0.74, 1.18, 0.54, 0.54);
  mkWindow(-1.0, 1.22, 0.34, 0.46);

  // tree with blocky leaves (the crown bounces in the chaos half)
  const tree = grp(scene, -2.25, 0, -1.6);
  add(tree, new THREE.CylinderGeometry(0.22, 0.3, 1.5, 10), std('#7b4b28', { roughness: 0.85 }), 0, 0.75, 0);
  const leafM = std('#2f9a4b', { roughness: 0.8 });
  const leaves = [];
  for (const [x, y, z, s] of [[0, 1.8, 0, 0.86], [0.5, 1.54, 0.16, 0.62], [-0.48, 1.54, -0.08, 0.62], [0, 2.3, 0, 0.58]]) {
    const b = add(tree, new THREE.BoxGeometry(s, s, s), leafM, x, y, z);
    leaves.push({ mesh: b, y, ph: rnd() * TAU });
  }
  // small bush by the house
  add(scene, new THREE.BoxGeometry(0.46, 0.46, 0.46), leafM, 3.35, 0.25, 0.25);
  add(scene, new THREE.SphereGeometry(0.28, 12, 10), leafM, 3.02, 0.25, 0.35);

  // spinning gold coins
  const coinM = std('#ffcf33', { roughness: 0.28, metalness: 0.65, emissive: new THREE.Color('#7a4c00'), emissiveIntensity: 0.18 });
  const coinDark = std('#dba014', { roughness: 0.4, metalness: 0.5 });
  const coins = [];
  const coinDefs = [[-0.78, 1.3, 0.18], [0.08, 1.55, -0.12], [0.84, 1.36, 0.22], [2.0, 1.72, 0.15], [2.72, 1.3, -0.1], [-1.72, 1.65, 0.35], [0.42, 2.2, -0.35]];
  for (const [x, y, z] of coinDefs) {
    const g = grp(scene, x, y, z);
    const disc = add(g, new THREE.CylinderGeometry(0.21, 0.21, 0.06, 22), coinM, 0, 0, 0);
    disc.rotation.x = Math.PI / 2;
    const rim = add(g, new THREE.TorusGeometry(0.21, 0.028, 8, 24), coinM, 0, 0, 0);
    rim.castShadow = false;
    const inner = add(g, new THREE.BoxGeometry(0.075, 0.2, 0.035), coinDark, 0, 0, 0.034);
    inner.castShadow = false;
    coins.push({ g, base: new THREE.Vector3(x, y, z), ph: rnd() * TAU, sp: 1.1 + rnd() * 1.1 });
  }

  // floating question block and its four mini copies for the chaos half
  const qBox = grp(scene, -0.4, 1.85, -0.9);
  const qM = std('#ffd23f', { roughness: 0.4, emissive: new THREE.Color('#ff9d00'), emissiveIntensity: 0.35 });
  add(qBox, new THREE.BoxGeometry(0.58, 0.58, 0.58), qM, 0, 0, 0);
  const qMarkM = std('#2a1f0b', { roughness: 0.5 });
  const qPieces = [
    [0, 0.13, 0.24, 0.07], [0.11, 0.07, 0.07, 0.15], [0.05, 0.0, 0.16, 0.07],
    [-0.015, -0.075, 0.07, 0.12], [-0.015, -0.19, 0.08, 0.08],
  ];
  for (const [x, y, w, h] of qPieces) {
    const p = add(qBox, new THREE.BoxGeometry(w, h, 0.036), qMarkM, x, y, 0.3);
    p.castShadow = false;
  }
  const qLight = new THREE.PointLight(new THREE.Color('#ffcf55'), 4, 6, 2);
  qLight.position.set(-0.4, 2.0, -0.5);
  scene.add(qLight);
  const minis = [];
  for (let i = 0; i < 4; i++) {
    const m = add(scene, new THREE.BoxGeometry(0.2, 0.2, 0.2), glow('#ffd23f', 0.65), -0.4, 1.85, -0.9);
    m.castShadow = false;
    m.visible = false;
    minis.push({ mesh: m, ph: (i / 4) * TAU });
  }

  // blocks that burst out of the house in the chaos half
  const blockCols = ['#e8452c', '#ffd23f', '#2f9bf2', '#ff6fb1', '#7a4bff', '#35d07f', '#ff9d2e', '#f6c453'];
  const blocks = [];
  for (let i = 0; i < 14; i++) {
    const s = 0.24 + rnd() * 0.22;
    const mesh = add(scene, new THREE.BoxGeometry(s, s, s), std(blockCols[i % blockCols.length], { roughness: 0.55 }), 1.85, 1.0, -1.3);
    mesh.visible = false;
    blocks.push({
      mesh, s,
      start: new THREE.Vector3(1.55 + (rnd() - 0.5) * 1.4, 0.7 + rnd() * 1.0, -0.35 - rnd() * 0.7),
      end: new THREE.Vector3((rnd() - 0.5) * 4.6, s * 0.5 + 0.06, -0.1 + rnd() * 1.6),
      height: 0.9 + rnd() * 1.9,
      spin: new THREE.Vector3((rnd() - 0.5) * 9, (rnd() - 0.5) * 9, (rnd() - 0.5) * 9),
      delay: rnd() * 0.05,
    });
  }

  // lights: bright afternoon sky, warm sun key with shadows, cool rim, warm fill
  scene.add(new THREE.HemisphereLight(new THREE.Color('#e6f5ff'), new THREE.Color('#3f6b3a'), 0.72));
  const key = new THREE.SpotLight(new THREE.Color('#fff0cc'), 140, 26, 0.92, 0.5, 1.45);
  key.position.set(-3.2, 6.4, 4.4);
  key.target.position.set(0.4, 1.0, -0.2);
  key.castShadow = true;
  const sm = opts.shadowSize ?? 1024;
  key.shadow.mapSize.set(sm, sm);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.045;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 24;
  scene.add(key, key.target);
  const fill = new THREE.PointLight(new THREE.Color('#ffdca8'), 9, 10, 2);
  fill.position.set(2.6, 2.6, 2.6);
  scene.add(fill);
  const rim = new THREE.PointLight(new THREE.Color('#7fd4ff'), 10, 10, 2);
  rim.position.set(-3.4, 2.8, -1.2);
  scene.add(rim);

  const hero = buildBloxAvatar();
  scene.add(hero.root);
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 90);
  const FLOOR_Y = 0.06;
  const hover = new THREE.Vector3();
  const orbit = new THREE.Vector3();

  function update(t, state) {
    const D = state.duration;
    const u = clamp(t / D, 0, 1);
    const ts = stopT(t);
    const n = Math.floor(ts * 14);

    let ax = -0.55, az = 0.75, ay = 0, ry = 0.16;
    let legL = 0, legR = 0, armLx = 0.08, armRx = 0.08, armLz = 0.16, armRz = 0.16;
    let headPitch = 0, headYaw = 0, headRoll = 0, lean = 0, bob = 0;

    if (u < 0.16) {
      // hook: close-up, the avatar waves at the camera
      const wave = Math.sin(ts * 8.2);
      ax = -0.55; az = 0.75; ry = 0.16;
      bob = Math.abs(Math.sin(ts * 3.4)) * 0.02;
      armRz = 2.35 + wave * 0.3; armRx = 0.1; armLz = 0.22; armLx = 0.1;
      headRoll = Math.sin(ts * 2.6) * 0.05; headYaw = 0.04;
      aim(camera, ax, 1.95 + bob, az, [0.2, 0.04, 3.35], 30);
    } else if (u < 0.4) {
      // cinematic half: walk across the studded plate toward the house
      const k = (u - 0.16) / 0.24;
      const sw = Math.sin(ts * 9.5);
      const run = smooth(0, 0.12, k) * (1 - smooth(0.86, 1, k));
      ax = lerp(-0.55, 1.0, easeInOut(k));
      az = lerp(0.75, 0.6, k);
      ry = k < 0.85 ? lerp(0.16, Math.PI / 2, smooth(0, 0.22, k)) : lerp(Math.PI / 2, 0.3, smooth(0.85, 1, k));
      legL = sw * 0.72 * run; legR = -sw * 0.72 * run;
      armLx = -sw * 0.62 * run; armRx = sw * 0.62 * run;
      armLz = 0.2; armRz = 0.2;
      bob = Math.abs(sw) * 0.06 * run;
      lean = 0.1 * run;
      aim(camera, lerp(-0.2, 0.62, easeInOut(k)), 1.45 + bob, 0.0, [0.22, 0.6, 6.7], 38);
    } else if (u < 0.54) {
      // the house notices him: door swings open, he points at it
      const k = (u - 0.4) / 0.14;
      ax = 1.0; az = 0.6; ry = Math.PI / 2;
      bob = Math.abs(Math.sin(ts * 3)) * 0.02;
      armRx = -1.15; armRz = 0.55; armLx = 0.08; armLz = 0.2;
      headYaw = 0.25; headPitch = -0.06;
      aim(camera, 1.2, 1.55, -0.2, [0.15, 0.58, 6.15], 38);
    } else if (u < 0.7) {
      // chaos half: hop, dance, arms up while the world bursts behind him
      const k = (u - 0.54) / 0.16;
      ax = lerp(1.0, 0.65, easeOut(k)); az = 0.72;
      ry = lerp(0.55, 0.28, k);
      const hop = Math.abs(Math.sin((u - 0.54) * 26)) * 0.3 * (1 - smooth(0.84, 1, k));
      ay = hop;
      armLx = 0.06; armRx = 0.06;
      armLz = 2.2 + Math.sin(ts * 11) * 0.28;
      armRz = 2.2 + Math.sin(ts * 11 + 1.4) * 0.28;
      legL = 0.25 * Math.sin(ts * 10); legR = -legL;
      headPitch = -0.1; headRoll = Math.sin(ts * 8) * 0.08;
      aim(camera, ax * 0.6 + 0.2, 1.35 + ay * 0.45, 0.35, [0.35 + Math.sin((k - 0.5) * 2.6) * 0.8, 0.38, 4.75], 38);
    } else if (u < 0.84) {
      // chaos close-up: blocks fly past, he keeps celebrating
      ax = 0.65; az = 0.72; ry = 0.18;
      ay = Math.abs(Math.sin((u - 0.68) * 34)) * 0.12;
      armLx = 0.06; armRx = 0.06;
      armLz = 2.35 + Math.sin(ts * 12) * 0.22;
      armRz = 2.35 + Math.sin(ts * 12 + 1.1) * 0.22;
      headPitch = -0.14; headRoll = Math.sin(ts * 9) * 0.07;
      aim(camera, ax, 1.82 + ay, az, [0.16, 0.02, 3.2], 30);
    } else {
      // calm end: the world settles, he holds one hand up
      const k = clamp((u - 0.84) / 0.16, 0, 1);
      ax = 0.55; az = 0.82; ry = 0.12;
      bob = Math.abs(Math.sin(t * 3.2)) * 0.025;
      armRx = 0.05; armRz = 2.45 + Math.sin(t * 6.5) * 0.14;
      armLx = 0.08; armLz = 0.3;
      headPitch = -0.08; headRoll = Math.sin(t * 2.8) * 0.04;
      aim(camera, ax - 0.02, lerp(1.5, 1.58, k), az - 0.15, [0.2, 0.42, 4.55], 34);
    }

    // stop-motion jitter
    ax += (hash(n + 1) - 0.5) * 0.008;
    az += (hash(n + 2) - 0.5) * 0.008;
    headRoll += (hash(n + 3) - 0.5) * 0.03;
    armRz += (hash(n + 4) - 0.5) * 0.025;

    hero.root.position.set(ax, FLOOR_Y + ay + bob, az);
    hero.root.rotation.y = ry;
    hero.body.rotation.x = lean;
    hero.legL.rotation.x = legL; hero.legR.rotation.x = legR;
    hero.armL.rotation.x = armLx; hero.armR.rotation.x = armRx;
    hero.armL.rotation.z = -armLz; hero.armR.rotation.z = armRz;
    hero.head.rotation.set(headPitch, headYaw, headRoll);

    // door and doorway
    const doorOpen = smooth(0.42, 0.53, u) * (1 - smooth(0.82, 0.9, u));
    doorHinge.rotation.y = -1.9 * doorOpen;
    doorway.material.emissiveIntensity = 0.55 + doorOpen * 1.0 + 0.1 * Math.sin(t * 4);

    // roof and tree bounce in the chaos half
    const chaosPulse = smooth(0.54, 0.58, u) * (1 - smooth(0.82, 0.9, u));
    roof.position.y = 2.48 + Math.sin(t * 16) * 0.13 * chaosPulse;
    roof.rotation.z = Math.sin(t * 13) * 0.05 * chaosPulse;
    for (const lf of leaves) {
      lf.mesh.position.y = lf.y + Math.sin(t * 14 + lf.ph) * 0.1 * chaosPulse;
      lf.mesh.rotation.z = Math.sin(t * 12 + lf.ph) * 0.16 * chaosPulse;
    }

    // question block and its minis
    const orb = smooth(0.54, 0.6, u) * (1 - smooth(0.84, 0.92, u));
    qBox.position.set(-0.4 + 0.25 * orb * Math.sin(t * 6), 1.85 + Math.sin(ts * 2.2) * 0.1 + orb * (0.3 + 0.22 * Math.sin(t * 9)), -0.9);
    qBox.rotation.y = ts * 0.6 + orb * t * 3.4;
    qBox.rotation.z = orb * 0.25 * Math.sin(t * 11);
    qLight.position.set(qBox.position.x, qBox.position.y + 0.1, -0.45);
    qLight.intensity = 4 + 4 * orb + 1.2 * Math.sin(t * 5);
    for (const m of minis) {
      m.mesh.visible = orb > 0.04;
      if (!m.mesh.visible) continue;
      const a = m.ph + ts * 2.8;
      m.mesh.position.set(qBox.position.x + Math.cos(a) * 0.85, qBox.position.y + Math.sin(a * 1.3 + m.ph) * 0.35, -0.7 + Math.sin(a) * 0.7);
      m.mesh.rotation.set(ts * 3 * m.ph, ts * 2.4, 0);
      m.mesh.scale.setScalar(orb * (0.9 + 0.15 * Math.sin(ts * 8 + m.ph)));
    }

    // coins: hover, then orbit the hero during the chaos half
    for (const c of coins) {
      hover.set(c.base.x, c.base.y + Math.sin(ts * 2.3 + c.ph) * 0.1, c.base.z);
      const a = c.ph + ts * 2.0;
      orbit.set(0.62 + Math.cos(a) * 1.25, 1.55 + Math.sin(ts * 4 + c.ph) * 0.22, -0.15 + Math.sin(a) * 0.55);
      c.g.position.lerpVectors(hover, orbit, orb);
      c.g.rotation.y = ts * c.sp * (1 + orb * 3);
      const s = 1 + 0.1 * orb * Math.sin(ts * 8 + c.ph);
      c.g.scale.setScalar(s);
    }

    // chaos blocks launch out of the house and land around the plate
    for (const b of blocks) {
      const t0 = 0.55 + b.delay;
      const j = clamp((u - t0) / 0.24, 0, 1);
      b.mesh.visible = u >= t0;
      if (!b.mesh.visible) continue;
      const e = easeOut(j);
      const arc = Math.sin(Math.PI * j) * b.height;
      b.mesh.position.set(
        lerp(b.start.x, b.end.x, e),
        lerp(b.start.y, b.end.y, e) + arc,
        lerp(b.start.z, b.end.z, e),
      );
      b.mesh.rotation.set(b.spin.x * (j + 0.2), b.spin.y * (j + 0.2), b.spin.z * (j + 0.2));
      const settle = smooth(0.9, 1, j);
      b.mesh.scale.setScalar(1 + 0.08 * Math.sin((j - 0.9) * 30) * (1 - settle));
    }

    key.intensity = 140 + chaosPulse * 22 + Math.sin(t * 2) * 3;
    fill.intensity = 9 + chaosPulse * 7;
    rim.intensity = 10 + chaosPulse * 8;
  }

  return { scene, camera, update };
}

// ---------------------------------------------------------------- AhaPop hero
// A bright toy host for the pop-fact studio: round head, big eyes, hot-pink and purple hair,
// cyan jacket with a star badge, purple trousers and yellow-trimmed sneakers.
function buildPopHost() {
  const skin = std('#ffd3a8', { roughness: 0.62 });
  const jacket = std('#20c9ff', { roughness: 0.55 });
  const trim = std('#ffe14d', { roughness: 0.6 });
  const shirt = std('#fff7e6', { roughness: 0.7 });
  const pants = std('#4a2bd6', { roughness: 0.78 });
  const hairM = std('#ff3d8b', { roughness: 0.55 });
  const hairM2 = std('#8a2be2', { roughness: 0.55 });
  const shoeM = std('#fff7e6', { roughness: 0.5 });
  const dark = std('#1a1033', { roughness: 0.4 });
  const white = std('#fffaf2', { roughness: 0.45 });
  const blushM = std('#ff8f8f', { roughness: 0.8 });

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // legs and chunky sneakers
  const legGeo = new THREE.CylinderGeometry(0.15, 0.17, 0.64, 14);
  legGeo.translate(0, -0.32, 0);
  const mkLeg = (sx) => {
    const g = grp(body, sx * 0.19, 0.74, 0);
    add(g, legGeo, pants, 0, 0, 0);
    add(g, new THREE.BoxGeometry(0.34, 0.17, 0.5), shoeM, 0, -0.66, 0.06);
    add(g, new THREE.BoxGeometry(0.35, 0.055, 0.52), trim, 0, -0.745, 0.06);
    return g;
  };
  const legL = mkLeg(-1);
  const legR = mkLeg(1);

  // torso: cyan jacket, cream tee, yellow collar and a star badge
  add(body, new THREE.BoxGeometry(0.78, 0.72, 0.44), jacket, 0, 1.12, 0);
  add(body, new THREE.BoxGeometry(0.34, 0.68, 0.03), shirt, 0, 1.11, 0.226);
  add(body, new THREE.BoxGeometry(0.5, 0.1, 0.46), trim, 0, 1.5, 0);
  const badge = add(body, starGeometry(0.15, 0.07, 0.035), trim, -0.21, 1.25, 0.24);
  badge.castShadow = false;
  // jacket pocket stripes
  add(body, new THREE.BoxGeometry(0.2, 0.05, 0.03), trim, 0.24, 0.95, 0.23).castShadow = false;

  // arms with round shoulder caps and mitten hands
  const armGeo = new THREE.CylinderGeometry(0.12, 0.13, 0.6, 12);
  armGeo.translate(0, -0.3, 0);
  const mkArm = (sx) => {
    const g = grp(body, sx * 0.5, 1.4, 0);
    add(g, armGeo, jacket, 0, 0, 0);
    add(g, new THREE.SphereGeometry(0.135, 14, 10), trim, 0, 0, 0);
    add(g, new THREE.BoxGeometry(0.24, 0.1, 0.28), trim, 0, -0.56, 0);
    add(g, new THREE.SphereGeometry(0.16, 16, 12), skin, 0, -0.72, 0);
    return g;
  };
  const armL = mkArm(-1);
  const armR = mkArm(1);

  // head
  const head = grp(body, 0, 1.5, 0);
  const skull = add(head, new THREE.SphereGeometry(0.32, 24, 18), skin, 0, 0.34, 0);
  skull.scale.set(1, 1.02, 0.96);
  for (const sx of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.075, 10, 8), skin, sx * 0.315, 0.32, 0).castShadow = false;
    // big eye, pupil, glint, brow, cheek
    const ew = add(head, new THREE.SphereGeometry(0.105, 16, 12), white, sx * 0.125, 0.38, 0.265);
    ew.scale.set(0.88, 1.05, 0.55);
    ew.castShadow = false;
    const pu = add(head, new THREE.SphereGeometry(0.058, 12, 10), dark, sx * 0.12, 0.372, 0.33);
    pu.scale.set(0.9, 1.05, 0.5);
    pu.castShadow = false;
    const gl = add(head, new THREE.SphereGeometry(0.02, 8, 6), white, sx * 0.105, 0.4, 0.36);
    gl.castShadow = false;
    const brow = add(head, new THREE.BoxGeometry(0.15, 0.038, 0.04), hairM2, sx * 0.125, 0.52, 0.27);
    brow.rotation.z = sx * 0.18;
    brow.castShadow = false;
    const blush = add(head, new THREE.SphereGeometry(0.055, 10, 8), blushM, sx * 0.2, 0.255, 0.255);
    blush.scale.set(1, 0.6, 0.3);
    blush.castShadow = false;
  }
  const nose = add(head, new THREE.SphereGeometry(0.04, 10, 8), skin, 0, 0.3, 0.335);
  nose.castShadow = false;
  const smile = add(head, new THREE.TorusGeometry(0.105, 0.022, 8, 20, Math.PI), dark, 0, 0.29, 0.315);
  smile.rotation.z = Math.PI;
  smile.castShadow = false;
  // hair: bright cap, big quiff, side curls, purple back, star clip
  add(head, new THREE.SphereGeometry(0.34, 22, 14, 0, TAU, 0, Math.PI * 0.36), hairM, 0, 0.41, -0.02);
  const quiff = add(head, new THREE.SphereGeometry(0.2, 18, 12), hairM, 0.1, 0.73, 0.14);
  quiff.scale.set(1.15, 0.85, 0.95);
  const backHair = add(head, new THREE.SphereGeometry(0.27, 16, 12), hairM2, 0, 0.36, -0.15);
  backHair.scale.set(1.05, 0.95, 0.8);
  add(head, new THREE.SphereGeometry(0.15, 14, 10), hairM2, -0.26, 0.62, 0.02);
  add(head, new THREE.SphereGeometry(0.14, 14, 10), hairM, 0.27, 0.6, -0.02);
  const clip = add(head, starGeometry(0.09, 0.042, 0.035), trim, 0.24, 0.69, 0.2);
  clip.rotation.y = -0.2;
  clip.castShadow = false;

  head.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });

  return { root, body, legL, legR, armL, armR, head };
}

// ---------------------------------------------------------------- AhaPop: pop-fact studio
// A bright pop-art set: glossy pink floor, yellow stage disc, sunburst backdrop, a 3D speech
// bubble, a pedestal carrying a giant glowing lightbulb, a 3D exclamation mark, a 3D hashtag,
// extruded stars and falling confetti. The host waves, introduces the bulb, the bulb pops with a
// "!", and the reveal ends on a wide shot with confetti.
function buildAhaPop(seed, opts = {}) {
  const rnd = makeRng(seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#23145e');
  scene.fog = new THREE.Fog(new THREE.Color('#23145e'), 15, 34);

  // floor and stage disc
  const floor = add(scene, new THREE.PlaneGeometry(40, 40), std('#e0338a', { roughness: 0.38, metalness: 0.12 }), 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const STAGE_Y = 0.07;
  const disc = add(scene, new THREE.CylinderGeometry(2.55, 2.65, 0.07, 40), std('#ffd93d', { roughness: 0.42 }), 0.15, 0.035, 0.1);
  disc.castShadow = false;
  const discRim = add(scene, new THREE.TorusGeometry(2.58, 0.07, 10, 48), glow('#ff3d95', 0.85), 0.15, 0.075, 0.1);
  discRim.rotation.x = Math.PI / 2;
  discRim.castShadow = false;
  const discRing = add(scene, new THREE.TorusGeometry(1.55, 0.045, 8, 40), glow('#2fd6ff', 0.9), 0.15, 0.075, 0.1);
  discRing.rotation.x = Math.PI / 2;
  discRing.castShadow = false;

  // sunburst backdrop
  const sun = grp(scene, 0.35, 1.55, -3.0);
  const rayCols = ['#ff5fa2', '#ffd93d', '#2fd6ff', '#ff8a3d'];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const ray = add(sun, new THREE.BoxGeometry(0.42, 1.7, 0.14), std(rayCols[i % 4], { roughness: 0.55 }), Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0);
    ray.rotation.z = a - Math.PI / 2;
    ray.castShadow = false;
    ray.receiveShadow = false;
  }
  const sunDisc = add(sun, new THREE.CylinderGeometry(1.62, 1.62, 0.16, 40), std('#2fd6ff', { roughness: 0.45 }), 0, 0, 0.02);
  sunDisc.rotation.x = Math.PI / 2;
  sunDisc.castShadow = false;
  const sunR1 = add(sun, new THREE.TorusGeometry(1.28, 0.11, 10, 44), std('#ff5fa2', { roughness: 0.45 }), 0, 0, 0.13);
  sunR1.castShadow = false;
  const sunR2 = add(sun, new THREE.TorusGeometry(0.82, 0.09, 10, 36), std('#ffd93d', { roughness: 0.45 }), 0, 0, 0.13);
  sunR2.castShadow = false;
  const sunCore = add(sun, new THREE.CylinderGeometry(0.45, 0.45, 0.1, 28), std('#ff3d95', { roughness: 0.45 }), 0, 0, 0.12);
  sunCore.rotation.x = Math.PI / 2;
  sunCore.castShadow = false;

  // 3D speech bubble, left of the backdrop
  const bubble = grp(scene, -1.72, 2.86, -2.4);
  bubble.rotation.set(0.05, 0.3, -0.08);
  bubble.scale.setScalar(0.92);
  const bubbleM = std('#fff7e6', { roughness: 0.4, emissive: new THREE.Color('#fff7e6'), emissiveIntensity: 0.22 });
  const bMain = add(bubble, new THREE.SphereGeometry(0.55, 24, 16), bubbleM, 0, 0, 0);
  bMain.scale.set(1.5, 0.95, 0.6);
  bMain.castShadow = false;
  const tail = add(bubble, new THREE.ConeGeometry(0.25, 0.52, 16), bubbleM, -0.56, -0.5, -0.02);
  tail.rotation.z = 2.2;
  tail.castShadow = false;
  for (const dx of [-0.34, 0, 0.34]) {
    const dot = add(bubble, new THREE.SphereGeometry(0.085, 12, 8), std('#4a2bd6', { roughness: 0.5 }), dx, 0, 0.32);
    dot.scale.set(1, 1, 0.35);
    dot.castShadow = false;
  }

  // pedestal
  const ped = grp(scene, 1.12, STAGE_Y, -0.45);
  add(ped, new THREE.CylinderGeometry(0.62, 0.74, 0.28, 28), std('#6a3dff', { roughness: 0.42 }), 0, 0.14, 0);
  add(ped, new THREE.CylinderGeometry(0.42, 0.48, 0.62, 24), std('#2fd6ff', { roughness: 0.4 }), 0, 0.59, 0);
  const pedRing = add(ped, new THREE.TorusGeometry(0.43, 0.045, 8, 30), glow('#ffe14d', 0.9), 0, 0.31, 0);
  pedRing.rotation.x = Math.PI / 2;
  add(ped, new THREE.CylinderGeometry(0.55, 0.55, 0.08, 26), std('#ffe14d', { roughness: 0.42 }), 0, 0.94, 0);

  // giant lightbulb (the prop)
  const BULB_HOME = new THREE.Vector3(1.12, 1.92, -0.42);
  const bulbGrp = grp(scene, BULB_HOME.x, BULB_HOME.y, BULB_HOME.z);
  const glassM = glow('#fff27a', 0.72, { roughness: 0.18, transparent: true, opacity: 0.94 });
  const bulbGlass = add(bulbGrp, new THREE.SphereGeometry(0.5, 28, 22), glassM, 0, 0.14, 0);
  bulbGlass.scale.set(1.0, 1.1, 1.0);
  add(bulbGrp, new THREE.CylinderGeometry(0.21, 0.27, 0.34, 20), glassM, 0, -0.44, 0).castShadow = false;
  const screwM = std('#ffc83d', { roughness: 0.3, metalness: 0.65 });
  add(bulbGrp, new THREE.CylinderGeometry(0.2, 0.17, 0.1, 20), screwM, 0, -0.66, 0);
  add(bulbGrp, new THREE.CylinderGeometry(0.18, 0.18, 0.08, 20), screwM, 0, -0.75, 0);
  add(bulbGrp, new THREE.CylinderGeometry(0.15, 0.1, 0.09, 18), screwM, 0, -0.84, 0);
  for (const y of [-0.61, -0.7, -0.78]) {
    const ridge = add(bulbGrp, new THREE.TorusGeometry(0.21, 0.022, 6, 22), std('#e2a52a', { roughness: 0.35, metalness: 0.6 }), 0, y, 0);
    ridge.rotation.x = Math.PI / 2;
    ridge.castShadow = false;
  }
  const glare = add(bulbGrp, new THREE.SphereGeometry(0.1, 12, 8), glow('#ffffff', 1.2), -0.19, 0.4, 0.44);
  glare.scale.set(1.1, 0.7, 0.3);
  glare.castShadow = false;
  const bulbLight = new THREE.PointLight(new THREE.Color('#ffe26a'), 10, 10, 2);
  bulbLight.position.set(1.12, 2.1, -0.05);
  scene.add(bulbLight);

  // 3D exclamation mark that pops above the bulb
  const bangGrp = grp(scene, 1.32, 2.75, -0.3);
  bangGrp.rotation.z = -0.16;
  const bangM = glow('#ffe14d', 0.55, { roughness: 0.38 });
  add(bangGrp, new THREE.CylinderGeometry(0.14, 0.21, 0.68, 18), bangM, 0, 0.2, 0);
  add(bangGrp, new THREE.SphereGeometry(0.16, 16, 12), bangM, 0, -0.42, 0);
  bangGrp.scale.setScalar(0.001);

  // 3D hashtag that rises in the reveal
  const hashGrp = grp(scene, -0.1, 3.15, -1.05);
  const hashM = std('#ff3d95', { roughness: 0.36, emissive: new THREE.Color('#ff3d95'), emissiveIntensity: 0.35 });
  for (const sx of [-0.18, 0.18]) {
    const bar = add(hashGrp, new THREE.BoxGeometry(0.13, 0.7, 0.13), hashM, sx, 0, 0);
    bar.rotation.z = 0.2;
  }
  for (const sy of [-0.17, 0.17]) {
    add(hashGrp, new THREE.BoxGeometry(0.66, 0.13, 0.13), hashM, 0, sy, 0);
  }
  hashGrp.scale.setScalar(0.001);

  // extruded stars orbiting the set
  const starGeoBig = starGeometry(0.3, 0.14, 0.16);
  const starCols = ['#ffd93d', '#ff5fa2', '#2fd6ff', '#fff7e6', '#ff9d2e', '#b16cff'];
  const stars = [];
  for (let i = 0; i < 7; i++) {
    const col = starCols[i % starCols.length];
    const m = add(scene, starGeoBig, std(col, { roughness: 0.35, metalness: 0.12, emissive: new THREE.Color(col), emissiveIntensity: 0.22 }), 0, 2, -1.5);
    m.castShadow = false;
    const sc = 0.8 + rnd() * 0.5;
    stars.push({ mesh: m, sc, r: 1.55 + rnd() * 1.15, y: 1.35 + rnd() * 1.85, ph: rnd() * TAU, sp: 0.5 + rnd() * 0.7, z: -2.2 + rnd() * 1.35 });
  }

  // glossy confetti pieces for the reveal
  const confCols = ['#ffd93d', '#ff5fa2', '#2fd6ff', '#fff7e6', '#b16cff', '#ff9d2e'];
  const confGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.18, 8);
  const confStarGeo = starGeometry(0.12, 0.055, 0.05);
  const confetti = [];
  for (let i = 0; i < 18; i++) {
    const isStar = i % 3 === 0;
    const col = confCols[i % confCols.length];
    const m = add(scene, isStar ? confStarGeo : confGeo, std(col, { roughness: 0.4, emissive: new THREE.Color(col), emissiveIntensity: 0.2 }), 0, -5, 0);
    m.castShadow = false;
    m.visible = false;
    confetti.push({ mesh: m, x: (rnd() - 0.5) * 4.0, z: -1.5 + rnd() * 2.8, y0: 0.8 + rnd() * 1.7, fall: 0.25 + rnd() * 0.32, ph: rnd() * TAU, sp: 3 + rnd() * 5, init: 2.4 + rnd() * 1.7 });
  }

  // lights: bright and colourful, one shadow-casting key
  scene.add(new THREE.HemisphereLight(new THREE.Color('#fff3ff'), new THREE.Color('#3a1760'), 0.8));
  const key = new THREE.SpotLight(new THREE.Color('#fff4dc'), 128, 26, 0.92, 0.55, 1.45);
  key.position.set(-2.4, 5.6, 4.8);
  key.target.position.set(0.3, 1.2, 0);
  key.castShadow = true;
  const sm = opts.shadowSize ?? 1024;
  key.shadow.mapSize.set(sm, sm);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.045;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 24;
  scene.add(key, key.target);
  const pinkL = new THREE.PointLight(new THREE.Color('#ff4fa8'), 16, 11, 2);
  pinkL.position.set(3.0, 2.6, 1.6);
  scene.add(pinkL);
  const cyanL = new THREE.PointLight(new THREE.Color('#35d8ff'), 16, 11, 2);
  cyanL.position.set(-3.0, 2.4, 1.2);
  scene.add(cyanL);

  const host = buildPopHost();
  scene.add(host.root);
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 80);

  function update(t, state) {
    const D = state.duration;
    const u = clamp(t / D, 0, 1);
    const ts = stopT(t);
    const n = Math.floor(ts * 14);

    let hx = -0.6, hz = 0.7, hop = 0, ry = 0.12;
    let legL = 0, legR = 0, armLx = 0.1, armRx = 0.08, armLz = 0.24, armRz = 0.16;
    let headRoll = 0, headYaw = 0, bob = 0;

    if (u < 0.17) {
      // hook: close-up wave
      const wave = Math.sin(ts * 8.5);
      hx = -0.6; hz = 0.7; ry = 0.12;
      bob = Math.abs(Math.sin(ts * 3.6)) * 0.02;
      armRz = 2.3 + wave * 0.28; armRx = 0.08; armLz = 0.24; armLx = 0.12;
      headRoll = Math.sin(ts * 3) * 0.05; headYaw = 0.03;
      aim(camera, hx, 1.93 + bob, hz, [0.18, 0.03, 3.3], 30);
    } else if (u < 0.4) {
      // bounce in and point at the big bulb
      const k = (u - 0.17) / 0.23;
      hx = lerp(-0.6, -0.3, easeInOut(k)); hz = lerp(0.7, 0.62, k);
      ry = lerp(0.12, 0.24, smooth(0, 0.5, k));
      bob = Math.abs(Math.sin(ts * 8)) * 0.055 * (1 - 0.4 * smooth(0.7, 1, k));
      armRz = lerp(0.16, 1.6, smooth(0.25, 0.9, k)) + 0.12 * Math.sin(ts * 8);
      armRx = -0.35 * smooth(0.25, 0.9, k);
      armLz = 0.34; armLx = 0.24;
      headRoll = Math.sin(ts * 4) * 0.06; headYaw = 0.16;
      aim(camera, 0.25, 1.45, 0.1, [0.22, 0.5, 6.7], 38);
    } else if (u < 0.58) {
      // prop beat: close-up on the giant bulb
      aim(camera, 1.12, 2.05, -0.2, [-0.12, 0.2, 3.9], 35);
      hx = -0.3; hz = 0.62; ry = 0.24;
    } else if (u < 0.84) {
      // reveal: wide shot, big hop, confetti and hashtag
      const k = (u - 0.58) / 0.26;
      const hopAmt = Math.abs(Math.sin((u - 0.58) * 24)) * 0.24 * (1 - smooth(0.74, 0.86, u));
      hx = lerp(-0.3, -0.2, k); hz = 0.62; hop = hopAmt;
      ry = lerp(0.24, 0.16, smooth(0, 0.5, k));
      bob = Math.abs(Math.sin(ts * 7.2)) * 0.05;
      armRz = lerp(2.25, 1.75, smooth(0.18, 0.7, k)) + 0.18 * Math.sin(ts * 9);
      armRx = -0.22 * smooth(0.2, 0.8, k);
      armLz = lerp(2.25, 0.55, smooth(0.16, 0.72, k)) + 0.22 * Math.sin(ts * 9 + 1.1);
      armLx = 0.08;
      legL = 0.18 * Math.sin(ts * 9); legR = -legL;
      headRoll = Math.sin(ts * 4.5) * 0.07; headYaw = 0.1;
      aim(camera, 0.28, 1.48, 0.0, [0.18, 0.5, 6.9], 38);
    } else {
      // end card hold: present the bulb
      hx = 0.0; hz = 0.62; ry = 0.16;
      bob = Math.abs(Math.sin(t * 3.6)) * 0.03;
      armRz = 2.15 + Math.sin(t * 6.4) * 0.12; armRx = -0.1;
      armLz = 0.5; armLx = 0.12;
      headRoll = Math.sin(t * 3.2) * 0.05; headYaw = 0.08;
      aim(camera, 0.32, 1.55, 0.0, [0.15, 0.42, 6.0], 36);
    }

    hx += (hash(n + 1) - 0.5) * 0.008;
    hz += (hash(n + 2) - 0.5) * 0.008;
    headRoll += (hash(n + 3) - 0.5) * 0.03;
    armRz += (hash(n + 4) - 0.5) * 0.025;

    host.root.position.set(hx, STAGE_Y + hop + bob, hz);
    host.root.rotation.y = ry;
    host.legL.rotation.x = legL; host.legR.rotation.x = legR;
    host.armL.rotation.x = armLx; host.armR.rotation.x = armRx;
    host.armL.rotation.z = -armLz; host.armR.rotation.z = armRz;
    host.head.rotation.set(0, headYaw, headRoll);

    const beat = smooth(0.58, 0.64, u) * (1 - smooth(0.86, 0.94, u));
    const propBeat = smooth(0.4, 0.46, u) * (1 - smooth(0.6, 0.68, u));

    // bulb: float, tilt toward the camera on its beat, glow
    bulbGrp.position.set(BULB_HOME.x, BULB_HOME.y + Math.sin(ts * 2.6) * 0.06 + propBeat * 0.08, BULB_HOME.z);
    bulbGrp.rotation.set(0, ts * 0.5, 0.08 * Math.sin(ts * 2.2) - propBeat * 0.14 + beat * 0.07 * Math.sin(ts * 5));
    const bs = 1 + 0.04 * Math.sin(ts * 5) + propBeat * 0.09 + beat * 0.05 * Math.sin(ts * 8);
    bulbGrp.scale.setScalar(bs);
    glassM.emissiveIntensity = 0.72 + 0.12 * Math.sin(ts * 4) + propBeat * 0.3 + beat * 0.24;
    bulbLight.intensity = 10 + 4 * Math.sin(ts * 4) + propBeat * 9 + beat * 12;
    bulbLight.position.set(1.12, 2.1 + propBeat * 0.1, -0.05);

    // exclamation mark pops above the bulb
    const bangOn = u >= 0.44;
    const bpop = smooth(0.44, 0.5, u);
    bangGrp.visible = bangOn;
    if (bangOn) {
      bangGrp.scale.setScalar(Math.max(0.001, bpop * (0.82 + 0.2 * Math.sin(bpop * Math.PI)) * (1 + 0.04 * Math.sin(t * 7))));
      bangGrp.position.y = 2.75 + 0.06 * Math.sin(ts * 3.2);
      bangGrp.rotation.z = -0.16 + 0.05 * Math.sin(t * 5);
    }

    // hashtag rises for the reveal
    const hashOn = u >= 0.58;
    const hpop = smooth(0.58, 0.66, u);
    hashGrp.visible = hashOn;
    if (hashOn) {
      hashGrp.scale.setScalar(Math.max(0.001, hpop * (0.9 + 0.1 * Math.sin(t * 4))));
      hashGrp.position.y = 3.15 + 0.1 * Math.sin(ts * 2.8);
      hashGrp.rotation.set(0, ts * 2.2, 0.1 * Math.sin(ts * 3));
    }

    // orbiting stars
    for (const s of stars) {
      const a = s.ph + ts * s.sp;
      s.mesh.position.set(
        0.2 + Math.cos(a) * s.r * 1.08,
        s.y + Math.sin(ts * 2.2 + s.ph) * 0.2 + beat * 0.25 * Math.sin(a * 2),
        -1.2 + Math.sin(a) * s.r * 0.55 + s.z * 0.35,
      );
      s.mesh.rotation.set(Math.sin(ts * 1.4 + s.ph) * 0.5, ts * 1.6 * s.sp, ts * 0.9 * s.sp);
      s.mesh.scale.setScalar(s.sc * (1 + 0.08 * Math.sin(ts * 4 + s.ph) + beat * 0.12));
    }

    // confetti falls from the reveal onward
    const confOn = u >= 0.59;
    const t0 = 0.58 * D;
    const tt = Math.max(0, t - t0);
    for (const c of confetti) {
      c.mesh.visible = confOn;
      if (!confOn) continue;
      c.mesh.position.set(
        c.x + Math.sin(tt * c.sp * 0.7 + c.ph) * 0.22,
        c.y0 + c.init - c.fall * tt * 1.6 + Math.sin(tt * c.sp + c.ph) * 0.12,
        c.z,
      );
      c.mesh.rotation.set(tt * c.sp + c.ph, tt * c.sp * 0.7, c.ph);
    }

    key.intensity = 128 + Math.sin(t * 2.2) * 4 + beat * 12;
    pinkL.intensity = 16 + 4 * Math.sin(t * 3.1) + beat * 8;
    cyanL.intensity = 16 + 4 * Math.sin(t * 2.7 + 1.2) + beat * 8;
    discRim.scale.setScalar(1 + beat * 0.015 * Math.sin(t * 6));
  }

  return { scene, camera, update };
}

export { buildBloxTales, buildAhaPop };
