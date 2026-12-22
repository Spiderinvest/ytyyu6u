// HistoryCaps — "The War That Started Over a Bucket" (War of the Bucket, 1325).
// Sepia medieval low-poly: a public well, two towns, soldiers, a tower, and a brass hourglass mark.
import {actor, dust} from '../../three/storykit.js';

const STONE = '#b3a486';
const DARK = '#6e6250';
const WOODC = '#7a5230';
const BOLOGNA = '#b43a32';
const MODENA = '#d8b23a';
const A = {skin: '#d7a67a', hair: '#2c1d12', jacket: BOLOGNA, shirt: '#e6d8bc', pants: '#4a3a2a', shoes: '#2a1e16'};
const B = {skin: '#c9946c', hair: '#1a120c', jacket: '#3a4a6a', shirt: '#c8c2a8', pants: '#2e3646', shoes: '#1a1a1a'};
const M1 = {skin: '#c9946c', hair: '#241810', jacket: MODENA, shirt: '#3a4a7a', pants: '#2e3646', shoes: '#1a1a1a'};
const M2 = {skin: '#d9aa80', hair: '#3a2a1a', jacket: '#3a5a8a', shirt: '#e0cc60', pants: '#3a3040', shoes: '#201a20'};

function hourglass(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const brass = mat('#c9a04a', {metal: 0.85, rough: 0.3, emit: 0.3});
  g.add(G.cyl(0.19 * s, 0.19 * s, 0.04 * s, brass, [0, 0.02 * s, 0], 12), G.cyl(0.19 * s, 0.19 * s, 0.04 * s, brass, [0, 0.58 * s, 0], 12));
  g.add(G.cone(0.14 * s, 0.26 * s, mat('#f4e2a8', {rough: 0.15, emit: 0.35, alpha: 0.75}), [0, 0.16 * s, 0], 12));
  g.children[2].rotation.x = Math.PI;
  g.add(G.cone(0.14 * s, 0.26 * s, mat('#f4e2a8', {rough: 0.15, emit: 0.35, alpha: 0.75}), [0, 0.42 * s, 0], 12));
  g.add(G.cyl(0.035 * s, 0.035 * s, 0.24 * s, mat('#e8c25a', {emit: 0.6}), [0, 0.16 * s, 0], 8));
  for (const sx of [-1, 1]) g.add(G.cyl(0.022 * s, 0.022 * s, 0.56 * s, brass, [sx * 0.17 * s, 0.3 * s, 0], 6));
  g.position.set(x, y, z); g.scale.setScalar(1); add(g);
  return g;
}

function bucket(ctx, x, y, z, s = 1, rope = true) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const wood = mat(WOODC, {rough: 0.85});
  g.add(G.cyl(0.27 * s, 0.21 * s, 0.4 * s, wood, [0, 0, 0], 12));
  for (const yy of [-0.13, 0.13]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry((yy < 0 ? 0.225 : 0.26) * s, 0.022 * s, 6, 16), mat('#3a3a40', {metal: 0.7, rough: 0.4}));
    band.rotation.x = Math.PI / 2; band.position.y = yy * s; g.add(band);
  }
  // handle arc
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.27 * s, 0.022 * s, 6, 16, Math.PI), mat('#3a3a40', {metal: 0.7, rough: 0.4}));
  arc.position.y = 0.2 * s; g.add(arc);
  if (rope) g.add(G.cyl(0.018 * s, 0.018 * s, 0.9 * s, mat('#c9b07a', {rough: 0.9}), [0, 0.9 * s, 0], 6));
  g.position.set(x, y, z); add(g);
  return g;
}

function well(ctx, x = -0.25, z = -0.5) {
  const {G, mat, add, THREE} = ctx;
  const st = mat(STONE, {rough: 0.9}), dk = mat(DARK, {rough: 0.9});
  add(G.cyl(0.74, 0.8, 0.9, st, [x, 0.45, z], 12));
  add(G.cyl(0.58, 0.58, 0.06, mat('#1a1c20', {rough: 0.5}), [x, 0.91, z], 12));
  for (const sx of [-0.72, 0.72]) add(G.box(0.13, 2.2, 0.13, mat(WOODC, {rough: 0.85}), [x + sx, 1.1, z]));
  add(G.box(1.72, 0.13, 0.13, mat(WOODC, {rough: 0.85}), [x, 2.16, z]));
  add(G.cyl(0.07, 0.07, 1.35, mat(WOODC, {rough: 0.85}), [x, 2.02, z], 8)).rotation.z = Math.PI / 2;
  const b = bucket(ctx, x, 1.18, z, 0.95, true);
  b.userData = {baseY: 1.18};
  return {bucket: b, x, z};
}

function soldier(ctx, look, x, z, ry, {spear = true, shield = true} = {}) {
  const {G, mat, THREE} = ctx;
  const a = actor(ctx, look, x, z, ry, 0);
  a.add(G.cyl(0.2, 0.23, 0.16, mat('#9aa0a8', {metal: 0.7, rough: 0.4}), [0, 2.22, 0], 10));
  if (shield) {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 14), mat(look.jacket === BOLOGNA ? '#e8dcc0' : '#3a5a8a', {rough: 0.7}));
    sh.rotation.x = Math.PI / 2; sh.position.set(0.34, 1.2, 0.22); a.add(sh);
    a.add(G.ball(0.07, mat('#c9a04a', {metal: 0.8, rough: 0.3}), [0.34, 1.2, 0.28], 8));
  }
  if (spear) {
    const sp = new THREE.Group();
    sp.add(G.cyl(0.028, 0.028, 2.6, mat('#6a4a2c', {rough: 0.8}), [0, 1.3, 0], 6));
    sp.add(G.cone(0.07, 0.24, mat('#c9ced6', {metal: 0.8, rough: 0.3}), [0, 2.72, 0], 6));
    sp.position.set(0.45, 0, 0.12); sp.rotation.z = -0.14; a.add(sp);
  }
  return a;
}

function flag(ctx, x, z, c1, c2, ry = 0) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  g.add(G.cyl(0.035, 0.035, 3.0, mat('#5a432c', {rough: 0.8}), [0, 1.5, 0], 6));
  g.add(G.box(0.9, 0.62, 0.04, mat(c1, {rough: 0.8}), [0.48, 2.55, 0]));
  g.add(G.box(0.32, 0.32, 0.05, mat(c2, {rough: 0.7}), [0.48, 2.55, 0.02])).rotation.z = Math.PI / 4;
  g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  return g;
}

function town(ctx, x0, c, n = 5, z = -6) {
  const {G, mat, add} = ctx;
  for (let i = 0; i < n; i++) {
    const h = (i % 2 ? 3.2 : 2.5);
    const b = add(G.box(2.2, h, 1.6, mat(i % 2 ? STONE : '#9a8a70', {rough: 0.9}), [x0 + i * 2.5, h / 2, z - (i % 2) * 1.2]));
    b.add(G.box(2.5, 0.25, 1.9, mat(c, {rough: 0.8}), [0, h / 2 + 0.1, 0]));
  }
}

function muse(ctx) {
  const {LOC, add, G, mat} = ctx;
  LOC.room({w: 7, d: 12, h: 3.2, lights: 2, lightColor: '#ffe0b0', lightPower: 12});
  ctx.post.bloom = 0.24;
  add(G.box(7, 1.0, 0.1, mat('#3a2c20', {rough: 0.85}), [0, 0.5, -2.3]));
  add(G.box(3.6, 1.2, 0.7, mat('#5a4632', {rough: 0.7}), [0, 0.6, -2.0]));
  add(G.box(2.4, 0.12, 0.9, mat('#6a5440', {rough: 0.6}), [0, 1.24, -2.0]));
  // glass case frame
  const brass = mat('#c9a04a', {metal: 0.8, rough: 0.35, emit: 0.25});
  for (const x of [-1.1, 1.1]) add(G.box(0.06, 1.9, 0.06, brass, [x, 2.15, -1.95]));
  add(G.box(2.26, 0.06, 0.06, brass, [0, 3.1, -1.95]));
  add(G.box(1.5, 0.28, 0.08, mat('#d8b25a', {metal: 0.8, rough: 0.4, emit: 0.3}), [0, 0.82, -1.62]));
  const b = bucket(ctx, 0, 1.72, -2.0, 1.15, false);
  add(G.cyl(0.04, 0.04, 0.5, mat('#3a3a40', {metal: 0.6}), [0, 3.08, -2.0], 6));
  const light = new ctx.THREE.PointLight('#ffe2a8', 9, 7, 1.8); light.position.set(0, 3.0, -1.2); add(light);
  return {b};
}

export const scenes = {
  hook(ctx) {
    const {cam, add} = ctx;
    ctx.LOC.plains({light: 'sunset', hilly: 2});
    ctx.post.bloom = 0.24;
    const w = well(ctx, -0.35, -0.6);
    town(ctx, -6, BOLOGNA, 5, -6.5);
    const s1 = soldier(ctx, A, -1.15, -0.2, Math.PI + 0.3, {spear: false});
    const s2 = soldier(ctx, B, 0.75, -0.3, Math.PI - 0.2, {spear: false, shield: false});
    const hg = hourglass(ctx, 1.25, 0.0, 0.35, 1.0);
    const dm = dust(ctx, '#ffe0a0', 30);
    return (t, p) => {
      w.bucket.rotation.z = Math.sin(t * 1.7) * 0.07; w.bucket.position.y = 1.18 + Math.sin(t * 1.7) * 0.02;
      s1.pose({breathe: t, lookY: 0.2, armL: [-0.4, 0, 0.3, -0.8], armR: [-0.4, 0, -0.3, -0.8]});
      s2.pose({breathe: t + 1, lookY: -0.2, armR: [-0.9 + Math.sin(t * 1.4) * 0.1, 0, -0.3, -0.7]});
      hg.rotation.y = Math.sin(t * 0.8) * 0.3; dm(t);
      cam.move(p, [0.25, 1.55, 5.0], [-0.15, 1.35, 3.9], [-0.25, 1.25, -0.5], [-0.3, 1.3, -0.5]);
    };
  },
  steal(ctx) {
    const {cam, add} = ctx;
    ctx.LOC.plains({light: 'night', hilly: 1});
    ctx.post.bloom = 0.28;
    const w = well(ctx, -0.15, -0.55);
    town(ctx, -7, BOLOGNA, 4, -7);
    const m1 = soldier(ctx, M1, -0.95, -0.15, Math.PI + 0.35, {spear: false, shield: false});
    const m2 = soldier(ctx, M2, 0.95, 0.1, Math.PI - 0.35, {spear: true, shield: false});
    add(ctx.G.ball(1.1, ctx.mat('#fff3c8', {emit: 1.4}), [1.9, 3.4, -6], 16));
    const hg = hourglass(ctx, 1.35, 0.0, 0.4, 0.95);
    const dm = dust(ctx, '#c8d4ff', 24);
    return (t, p) => {
      const k = ctx.smooth(0.2, 0.8, p);
      m1.position.x = -0.95 + k * 0.62;
      m1.pose({breathe: t, lookY: 0.25, lookX: 0.15, armR: [-1.6 - k * 0.5 + Math.sin(t * 2) * 0.12, 0, -0.25, -0.5], armL: [-0.5, 0, 0.3, -0.8]});
      m2.pose({breathe: t + 1, lookY: -0.25, armL: [-0.5, 0, 0.3, -0.8], armR: [-0.4, 0, -0.3, -0.8]});
      w.bucket.rotation.z = k * 0.35; w.bucket.position.y = 1.18 + k * 0.1;
      hg.rotation.y = Math.sin(t * 0.8 + 1) * 0.3; dm(t);
      cam.move(p, [-0.45, 1.45, 4.6], [0.2, 1.35, 3.8], [-0.35, 1.35, -0.5], [-0.05, 1.3, -0.5]);
    };
  },
  war(ctx) {
    const {cam, add} = ctx;
    ctx.LOC.plains({light: 'sunset', hilly: 3});
    ctx.post.bloom = 0.26;
    const dm = dust(ctx, '#ffd8a0', 40);
    const left = [], right = [];
    for (let i = 0; i < 4; i++) left.push(soldier(ctx, i % 2 ? A : B, -1.6 - (i % 2) * 0.55, 0.4 * i - 0.7, Math.PI / 2 + 0.25 * (i % 2)));
    for (let i = 0; i < 4; i++) right.push(soldier(ctx, i % 2 ? M1 : M2, 1.6 + (i % 2) * 0.55, 0.4 * i - 0.7, -Math.PI / 2 - 0.25 * (i % 2)));
    flag(ctx, -1.9, -1.3, BOLOGNA, '#e8dcc0', 0.35);
    flag(ctx, 1.9, -1.3, MODENA, '#3a5a8a', -0.35);
    const hg = hourglass(ctx, 0, 0.0, 0.9, 0.8);
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      left.forEach((s, i) => { s.position.x = -1.65 - (i % 2) * 0.5 + k * 0.95; s.pose({breathe: t + i, walk: t * 5 + i, armR: [-1.3, 0, -0.35, -0.5], armL: [-0.6, 0, 0.3, -0.7], lookY: 0.3}); });
      right.forEach((s, i) => { s.position.x = 1.65 + (i % 2) * 0.5 - k * 0.95; s.pose({breathe: t + i, walk: t * 5 + i + 1, armR: [-1.3, 0, -0.35, -0.5], armL: [-0.6, 0, 0.3, -0.7], lookY: -0.3}); });
      dm(t); hg.rotation.y = t * 1.2;
      cam.move(p, [0.35, 1.7, 5.4], [-0.3, 1.4, 4.4], [0, 1.15, 0.1], [0, 1.1, 0.1]);
    };
  },
  cost(ctx) {
    const {cam, add, G, mat} = ctx;
    ctx.LOC.plains({light: 'overcast', hilly: 2});
    ctx.post.bloom = 0.16;
    const dm = dust(ctx, '#d8d4c8', 36);
    for (let i = 0; i < 7; i++) {
      const x = -1.3 + i * 0.42, z = -0.9 + (i % 3) * 0.5;
      const sp = add(G.cyl(0.03, 0.03, 2.2, mat('#5a432c', {rough: 0.85}), [x, 1.0, z], 6)); sp.rotation.z = (i % 2 ? 0.14 : -0.1);
      add(G.cone(0.07, 0.22, mat('#9aa0a8', {metal: 0.6, rough: 0.45}), [x + (i % 2 ? 0.15 : -0.1), 2.15, z], 6));
      if (i % 2 === 0) add(G.cyl(0.22, 0.25, 0.16, mat('#8a9098', {metal: 0.5, rough: 0.55}), [x + 0.22, 0.12, z + 0.3], 10));
    }
    add(G.box(0.9, 0.55, 0.05, mat(BOLOGNA, {rough: 0.85}), [-0.55, 0.28, 0.15])).rotation.z = 0.5;
    add(G.box(0.9, 0.55, 0.05, mat(MODENA, {rough: 0.85}), [0.65, 0.25, 0.05])).rotation.z = -0.3;
    const hg = hourglass(ctx, 1.25, 0.0, 0.6, 0.9);
    return (t, p) => {
      dm(t); hg.rotation.y = t * 0.5;
      cam.move(p, [0.4, 2.3, 5.2], [-0.3, 1.5, 4.2], [0, 0.9, -0.2], [0, 0.85, -0.2]);
    };
  },
  bucket(ctx) {
    const {cam, add, G, mat} = ctx;
    ctx.LOC.plains({light: 'sunset', hilly: 2});
    ctx.post.bloom = 0.24;
    // tall brick tower with an open arch holding the bucket
    const brick = mat('#a8704a', {rough: 0.9}), brick2 = mat('#8e5c3c', {rough: 0.9});
    add(G.box(2.6, 7.5, 2.6, brick, [0, 3.75, -4.2]));
    for (let i = 0; i < 8; i++) add(G.box(2.75, 0.12, 2.75, brick2, [0, 0.9 + i * 0.9, -4.2]));
    add(G.cone(2.3, 1.7, mat('#7a4a34', {rough: 0.85}), [0, 8.3, -4.2], 4));
    add(G.box(1.5, 1.9, 0.2, mat('#241c18', {rough: 0.9}), [0, 3.4, -2.88]));
    for (const sx of [-0.78, 0.78]) add(G.box(0.12, 2.0, 0.22, mat('#d8c8a8', {rough: 0.8}), [sx, 3.4, -2.85]));
    add(G.box(1.7, 0.12, 0.22, mat('#d8c8a8', {rough: 0.8}), [0, 4.4, -2.85]));
    add(G.cyl(0.04, 0.04, 0.6, mat('#3a3a40', {metal: 0.6}), [0, 4.15, -2.62], 6));
    const b = bucket(ctx, 0, 3.45, -2.62, 0.62, false);
    b.rotation.z = 0.12;
    add(G.cyl(0.03, 0.03, 0.62, mat('#3a3a40', {metal: 0.6}), [0, 3.9, -2.62], 6));
    // small square houses at the foot
    add(ctx.P.house({wall: '#d8c49a', roof: '#7a4a34', w: 2.0, d: 2, h: 1.6, lit: true})).position.set(-2.0, 0, -1.6);
    add(ctx.P.house({wall: '#c8b48a', roof: '#6a4230', w: 1.9, d: 2, h: 1.4, lit: true})).position.set(2.0, 0, -1.5);
    const dm = dust(ctx, '#ffe2b0', 30);
    return (t, p) => {
      dm(t);
      b.rotation.z = 0.12 + Math.sin(t * 1.4) * 0.06;
      cam.move(p, [0.9, 1.2, 4.6], [-0.5, 2.6, 3.2], [0, 3.15, -2.8], [0, 2.95, -2.8]);
    };
  },
  finding(ctx) {
    const {cam} = ctx;
    const m = muse(ctx);
    const hg = hourglass(ctx, 1.0, 1.62, -1.72, 0.7);
    return (t, p) => {
      m.b.rotation.y = 0.35 + Math.sin(t * 0.7) * 0.25;
      m.b.rotation.z = Math.sin(t * 1.1) * 0.05;
      hg.rotation.y = Math.sin(t * 0.7 + 1) * 0.3;
      cam.move(p, [0.35, 1.85, 3.2], [-0.25, 1.65, 2.4], [0, 1.95, -1.95], [0, 1.9, -1.95]);
    };
  },
};
