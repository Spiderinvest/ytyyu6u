// Were They Wrong? — "A Boy Stole One Loaf. Was the Baker Wrong to Call the Police?"
// Cool rainy street and warm amber bakery; the brass scales are the channel's recurring mark.
import {actor, dust} from '../../three/storykit.js';

const BOY = {skin: '#e0b48c', hair: '#4a3220', jacket: '#5a6a7a', shirt: '#c8c0b0', pants: '#3a4048', shoes: '#262220'};
const SIS = {skin: '#e6bd96', hair: '#5a3c26', hairStyle: 'long', jacket: '#b8564a', shirt: '#e8dcc0', pants: '#4a4658', shoes: '#2a2622'};
const BAKER = {skin: '#d9aa80', hair: '#2a1c12', jacket: '#e8dcc0', shirt: '#8a5a3a', pants: '#4a3e32', shoes: '#2a221c'};
const JUDGE = {skin: '#d7a67a', hair: '#c8c4bc', jacket: '#2e2c38', shirt: '#e8e2d2', pants: '#2a2832', shoes: '#1a181e'};

function loaf(ctx, x, y, z, s = 1) {
  const m = ctx.mat('#c98a4b', {rough: 0.8});
  const b = ctx.add(ctx.G.ball(0.2 * s, m, [x, y, z], 10));
  b.scale.set(1.45, 0.72, 0.85);
  ctx.add(ctx.G.box(0.16 * s, 0.02 * s, 0.03 * s, ctx.mat('#e2b070', {rough: 0.8}), [x - 0.06 * s, y + 0.13 * s, z + 0.08 * s]));
  return b;
}

function scales(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const brass = mat('#c9a04a', {metal: 0.85, rough: 0.3, emit: 0.3});
  g.add(G.cyl(0.2 * s, 0.24 * s, 0.07 * s, mat('#4a3a2a', {rough: 0.7}), [0, 0.035 * s, 0], 12));
  g.add(G.cyl(0.028 * s, 0.035 * s, 1.0 * s, brass, [0, 0.55 * s, 0], 8));
  const beam = new THREE.Group(); beam.position.set(0, 1.05 * s, 0); g.add(beam);
  beam.add(G.box(1.1 * s, 0.045 * s, 0.045 * s, brass, [0, 0, 0]));
  beam.add(G.ball(0.07 * s, brass, [0, 0, 0], 8));
  const pans = [];
  for (const sx of [-0.5, 0.5]) {
    const pan = new THREE.Group(); pan.position.set(sx * s, 0, 0); beam.add(pan);
    pan.add(G.cyl(0.004 * s, 0.004 * s, 0.42 * s, mat('#8a8f96', {metal: 0.6, rough: 0.4}), [-0.16 * s, -0.21 * s, 0], 4));
    pan.add(G.cyl(0.004 * s, 0.004 * s, 0.42 * s, mat('#8a8f96', {metal: 0.6, rough: 0.4}), [0.16 * s, -0.21 * s, 0], 4));
    pan.add(G.cyl(0.24 * s, 0.17 * s, 0.07 * s, brass, [0, -0.43 * s, 0], 14));
    pans.push(pan);
  }
  g.position.set(x, y, z); g.scale.setScalar(1); add(g);
  return {g, beam, pans};
}

function rain(ctx, n = 46) {
  return ctx.particles({count: n, area: [3.2, 4.2, 1.6], center: [0, 2.2, 0.7], velocity: [0.4, -3.2, 0.1], color: '#dcecff', size: 0.011, streak: 0.15, opacity: 0.34});
}

function street(ctx) {
  const {LOC, add, G, mat} = ctx;
  LOC.plains({light: 'dusk', hilly: 1});
  ctx.post.bloom = 0.26;
  // bakery front
  const wall = mat('#6a5140', {rough: 0.9}), trim = mat('#c9a04a', {rough: 0.5, emit: 0.15});
  add(G.box(4.6, 3.4, 1.6, wall, [0.2, 1.7, -1.9]));
  add(G.box(4.9, 0.22, 1.9, mat('#3a2c22', {rough: 0.8}), [0.2, 3.5, -1.9]));
  // glowing window with loaves
  add(G.box(1.9, 1.25, 0.1, mat('#e8a94e', {emit: 0.62, rough: 0.5}), [-0.75, 1.75, -1.06]));
  add(G.box(2.05, 0.1, 0.16, trim, [-0.75, 2.42, -1.03]), G.box(2.05, 0.1, 0.16, trim, [-0.75, 1.08, -1.03]));
  add(G.box(0.1, 1.45, 0.16, trim, [-1.78, 1.75, -1.03]), G.box(0.1, 1.45, 0.16, trim, [0.28, 1.75, -1.03]));
  for (let i = 0; i < 4; i++) loaf(ctx, -1.35 + i * 0.4, 1.5, -0.98, 1.0);
  // door with warm light
  add(G.box(1.0, 2.1, 0.12, mat('#3a5a44', {rough: 0.7}), [1.25, 1.1, -1.05]));
  add(G.box(0.6, 0.7, 0.1, mat('#edb45c', {emit: 0.6}), [1.25, 1.65, -0.99]));
  add(G.cyl(0.045, 0.045, 0.14, trim, [1.62, 1.05, -0.96], 8)).rotation.x = Math.PI / 2;
  // striped awning
  for (let i = 0; i < 6; i++) add(G.box(0.62, 0.08, 1.0, mat(i % 2 ? '#b8443a' : '#e8dcc0', {rough: 0.8}), [-1.45 + i * 0.62, 2.62, -0.62])).rotation.x = 0.3;
  // wet pavement + bread sign pole
  add(G.box(7, 0.08, 5, mat('#3a4048', {rough: 0.35, metal: 0.2}), [0, 0.02, 0.4]));
  const warm = new ctx.THREE.PointLight('#ffc878', 6, 8, 1.8); warm.position.set(-0.75, 1.9, 0.1); add(warm);
  return {};
}

function bakery(ctx) {
  const {LOC, add, G, mat} = ctx;
  LOC.room({w: 7, d: 12, h: 3.2, lights: 2, lightColor: '#ffd9a8', lightPower: 12});
  ctx.post.bloom = 0.2;
  // back shelves with loaves
  add(G.box(4.4, 0.1, 0.5, mat('#5a432c', {rough: 0.75}), [0, 2.1, -2.1]));
  add(G.box(4.4, 0.1, 0.5, mat('#5a432c', {rough: 0.75}), [0, 1.5, -2.1]));
  for (let i = 0; i < 8; i++) { loaf(ctx, -1.75 + i * 0.5, 2.22, -2.05, 1.15); if (i < 6) loaf(ctx, -1.5 + i * 0.6, 1.62, -2.05, 1.1); }
  add(G.box(7, 1.0, 0.1, mat('#6a5140', {rough: 0.85}), [0, 0.5, -2.3]));
  // counter
  add(G.box(5.0, 0.16, 1.2, mat('#b98a56', {rough: 0.5}), [0, 1.0, -0.75]));
  add(G.box(4.8, 0.95, 1.05, mat('#7a5230', {rough: 0.7}), [0, 0.5, -0.75]));
  return {};
}

function court(ctx) {
  const {LOC, add, G, mat} = ctx;
  LOC.room({w: 8, d: 12, h: 3.4, lights: 2, lightColor: '#ffe2b8', lightPower: 11});
  ctx.post.bloom = 0.2;
  add(G.box(8, 1.5, 0.12, mat('#4a3526', {rough: 0.8}), [0, 0.75, -2.3]));
  add(G.box(8, 0.1, 0.14, mat('#c9a04a', {metal: 0.6, rough: 0.4, emit: 0.15}), [0, 1.55, -2.3]));
  // judge bench
  add(G.box(3.6, 0.16, 1.1, mat('#5a3e28', {rough: 0.6}), [0, 1.05, -1.35]));
  add(G.box(3.4, 1.0, 0.9, mat('#4a3220', {rough: 0.7}), [0, 0.52, -1.35]));
  add(G.box(3.8, 0.1, 1.25, mat('#6b4a30', {rough: 0.6}), [0, 2.55, -1.35])).rotation.x = 0.12;
  for (const sx of [-1.7, 1.7]) add(G.cyl(0.09, 0.11, 2.4, mat('#4a3220', {rough: 0.7}), [sx, 1.2, -1.3], 8));
  add(G.box(0.34, 0.12, 0.18, mat('#6a4a2c', {rough: 0.6}), [0.9, 1.24, -1.15])).rotation.z = 0.3;
  return {};
}

export const scenes = {
  hook(ctx) {
    const {cam} = ctx;
    street(ctx);
    const rn = rain(ctx, 42);
    const boy = actor(ctx, BOY, -0.35, 0.35, Math.PI - 0.1, 0);
    boy.scale.setScalar(0.72);
    const dm = dust(ctx, '#ffe0b0', 24);
    return (t, p) => {
      rn(t); dm(t);
      boy.pose({breathe: t, lookY: 0.15, lookX: 0.08, armL: [-0.4, 0, 0.3, -0.9], armR: [-1.1 + Math.sin(t * 1.6) * 0.08, 0, -0.25, -0.7]});
      cam.move(p, [0.55, 1.6, 4.4], [-0.25, 1.35, 3.3], [0, 1.5, -1.2], [-0.15, 1.45, -1.2]);
    };
  },
  boy(ctx) {
    const {cam} = ctx;
    bakery(ctx);
    const boy = actor(ctx, BOY, -0.35, -0.1, Math.PI, 0); boy.scale.setScalar(0.78); boy.position.y = 0.0;
    const baker = actor(ctx, BAKER, 0.95, -1.35, Math.PI, 0);
    // two pennies and a small loaf on the counter
    const coin = ctx.mat('#e8b84a', {metal: 0.85, rough: 0.3, emit: 0.3});
    for (const dx of [0, 0.14]) ctx.add(ctx.G.cyl(0.06, 0.06, 0.02, coin, [-0.85 + dx, 1.09, -0.5], 12));
    const lf = loaf(ctx, 0.25, 1.14, -0.55, 1.15);
    return (t, p) => {
      boy.pose({breathe: t, lookY: 0.2, lookX: 0.1, armL: [-0.5, 0, 0.3, -0.9], armR: [-1.0 + Math.sin(t * 1.5) * 0.08, 0, -0.25, -0.7]});
      baker.pose({breathe: t + 1, lookY: -0.15, armL: [-0.6, 0, 0.3, -0.8], armR: [-0.5, 0, -0.3, -0.8]});
      lf.position.y = 1.14 + Math.sin(t * 1.4) * 0.01;
      cam.move(p, [0.6, 1.55, 4.2], [-0.15, 1.38, 3.3], [0.05, 1.38, -0.7], [-0.05, 1.34, -0.7]);
    };
  },
  baker(ctx) {
    const {cam, add, G, mat} = ctx;
    bakery(ctx);
    const boy = actor(ctx, BOY, -0.58, 0.1, Math.PI - 0.2, 0); boy.scale.setScalar(0.72);
    const baker = actor(ctx, BAKER, 0.42, -1.0, Math.PI + 0.15, 0);
    // till box and a closed ledger
    add(G.box(0.5, 0.4, 0.44, mat('#3a4a44', {rough: 0.5, metal: 0.2}), [0.78, 1.28, -0.7]));
    add(G.box(0.42, 0.08, 0.32, mat('#7a2f2f', {rough: 0.7}), [0.78, 1.52, -0.7]));
    add(G.box(1.1, 0.08, 0.7, mat('#e8dcc0', {rough: 0.8}), [-0.25, 1.12, -0.7]));
    add(G.box(1.1, 0.02, 0.1, mat('#b8443a', {rough: 0.8}), [-0.25, 1.17, -0.5]));
    return (t, p) => {
      const k = ctx.smooth(0.1, 0.75, p);
      boy.pose({breathe: t, lookY: 0.25, lookX: 0.05, armL: [-0.5, 0, 0.3, -0.9], armR: [-0.5 + k * 0.1, 0, -0.3, -0.9]});
      baker.pose({breathe: t + 1, lookY: -0.25, lookX: 0.04, armR: [-1.4 - k * 0.25 + Math.sin(t * 2) * 0.06, 0, -0.3, -0.45], armL: [-0.5, 0, 0.3, -0.8]});
      cam.move(p, [-0.35, 1.55, 4.2], [0.3, 1.42, 3.3], [0.02, 1.42, -0.8], [0.1, 1.36, -0.8]);
    };
  },
  court(ctx) {
    const {cam, add} = ctx;
    court(ctx);
    const judge = actor(ctx, JUDGE, 0.0, -1.7, Math.PI, 0.25);
    const boy = actor(ctx, BOY, -0.9, 0.15, Math.PI - 0.25, 0); boy.scale.setScalar(0.72);
    const baker = actor(ctx, BAKER, 0.95, 0.15, Math.PI + 0.25, 0);
    const sc = scales(ctx, 0.0, 1.16, -1.05, 0.9);
    const lf = loaf(ctx, 0.0, 0, 0, 0.7);
    lf.position.set(-0.45, 0.72, -0.98);
    for (let i = 0; i < 3; i++) add(ctx.G.cyl(0.06, 0.06, 0.02, ctx.mat('#e8b84a', {metal: 0.85, rough: 0.3, emit: 0.3}), [0.38 + i * 0.11, 0.64, -0.98], 12));
    const dm = dust(ctx, '#ffe4b4', 26);
    return (t, p) => {
      const k = ctx.smooth(0.1, 0.85, p);
      judge.pose({breathe: t, lookY: 0.1, armL: [-0.6, 0, 0.35, -0.8], armR: [-1.35 - k * 0.2 + Math.sin(t * 2.2) * 0.08, 0, -0.3, -0.5]});
      boy.pose({breathe: t + 1, lookY: 0.2, armL: [-0.5, 0, 0.3, -0.9], armR: [-0.5, 0, -0.3, -0.9]});
      baker.pose({breathe: t + 2, lookY: -0.1, armL: [-1.2, 0, 0.35, -0.6], armR: [-0.5, 0, -0.3, -0.8]});
      sc.beam.rotation.z = Math.sin(t * 1.8) * 0.16 - 0.12 + k * 0.24;
      dm(t);
      cam.move(p, [0.35, 1.55, 4.8], [-0.3, 1.35, 3.8], [0, 1.32, -1.0], [0, 1.28, -1.0]);
    };
  },
  ask(ctx) {
    const {cam, add, G, mat} = ctx;
    ctx.LOC.plains({light: 'dusk', hilly: 1});
    ctx.post.bloom = 0.24;
    const boy = actor(ctx, BOY, -0.55, 0.2, Math.PI - 0.3, 0); boy.scale.setScalar(0.68);
    const sis = actor(ctx, SIS, -0.82, 0.0, Math.PI - 0.1, 0); sis.scale.setScalar(0.52);
    const baker = actor(ctx, BAKER, 0.62, 0.15, Math.PI + 0.3, 0);
    const lf = loaf(ctx, -0.38, 0.52, 0.42, 0.62);
    const sc = scales(ctx, 0.0, 0.02, 0.42, 0.62);
    for (let i = 0; i < 2; i++) add(G.cyl(0.05, 0.05, 0.02, mat('#e8b84a', {metal: 0.85, rough: 0.3, emit: 0.35}), [0.36 + i * 0.01, 0.47, 0.42 - i * 0.12], 12));
    const rn = rain(ctx, 34);
    return (t, p) => {
      rn(t);
      boy.pose({breathe: t, lookY: 0.3, lookX: -0.05, armR: [-0.9 + Math.sin(t * 1.7) * 0.08, 0, -0.3, -0.6], armL: [-0.5, 0, 0.3, -0.9]});
      sis.pose({breathe: t + 1, lookY: 0.35, armL: [-0.6, 0, 0.3, -1.0], armR: [-0.6, 0, -0.3, -1.0]});
      baker.pose({breathe: t + 2, lookY: -0.3, lookX: -0.04, armL: [-1.15, 0, 0.35, -0.55], armR: [-0.5, 0, -0.3, -0.8]});
      sc.beam.rotation.z = Math.sin(t * 1.6) * 0.2;
      cam.move(p, [0.2, 1.55, 4.7], [-0.15, 1.4, 3.9], [0, 1.34, -0.1], [0, 1.3, -0.1]);
    };
  },
};
