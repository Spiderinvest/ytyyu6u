// Blitzstudios — "Who Stole My Sandwich From the Office Fridge". 3D comedy in a teal break room.
// Dan (orange shirt) runs a midnight investigation. The orange film-slate mark sits on the fridge all the way through.
import {actor} from '../../three/storykit.js';

const TEAL = '#1f5f66';
const TEAL2 = '#2b7a80';
const CREAM = '#efe6d0';
const ORANGE = '#ff8a3a';
const DAN = {skin: '#e0ad82', hair: '#3a2416', jacket: ORANGE, shirt: '#f4ead6', pants: '#33404e', shoes: '#22201e'};
const KEV = {skin: '#d6a274', hair: '#1c1612', jacket: '#3c6e7a', shirt: '#c9c2a8', pants: '#2e323c', shoes: '#1a181c', hat: null};

// channel mark: a small orange film clapper board
function slate(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  g.add(G.box(0.34 * s, 0.26 * s, 0.05 * s, mat('#20262c', {rough: 0.5}), [0, 0, 0]));
  const hinge = new THREE.Group(); hinge.position.set(-0.17 * s, 0.13 * s, 0); g.add(hinge);
  for (let i = 0; i < 4; i++) hinge.add(G.box(0.085 * s, 0.06 * s, 0.06 * s, mat(i % 2 ? '#f4ead6' : ORANGE, {rough: 0.5}), [(0.043 + i * 0.085) * s, 0, 0]));
  hinge.rotation.z = 0.26;
  g.position.set(x, y, z); add(g);
  return g;
}

function sandwich(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  g.add(G.box(0.34 * s, 0.055 * s, 0.28 * s, mat('#d99c56', {rough: 0.8}), [0, 0.03 * s, 0]));
  g.add(G.box(0.36 * s, 0.035 * s, 0.3 * s, mat('#66b24e', {rough: 0.7}), [0.01 * s, 0.075 * s, 0.01 * s]));
  g.add(G.box(0.34 * s, 0.03 * s, 0.28 * s, mat('#f2c64a', {rough: 0.6}), [-0.01 * s, 0.105 * s, 0]));
  g.add(G.box(0.33 * s, 0.04 * s, 0.27 * s, mat('#d27a82', {rough: 0.7}), [0.01 * s, 0.135 * s, -0.01 * s]));
  const top = G.box(0.35 * s, 0.06 * s, 0.29 * s, mat('#e0a860', {rough: 0.8}), [0, 0.185 * s, 0]);
  g.add(top);
  g.position.set(x, y, z); add(g);
  return g;
}

function pickle(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  g.add(G.cyl(0.045 * s, 0.04 * s, 0.26 * s, mat('#5d8a3a', {rough: 0.6}), [0, 0, 0], 10)).rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) g.add(G.ball(0.05 * s, mat('#6c9a44', {rough: 0.65}), [-0.09 * s + i * 0.06 * s, 0.012 * s, 0], 8));
  g.position.set(x, y, z); add(g);
  return g;
}

// white fridge with a hinged door. Returns {setOpen(angle)} and the sandwich holder.
function fridge(ctx) {
  const {G, mat, add, THREE} = ctx;
  const FX = -0.42, FZ = -2.0;
  const white = mat('#e9ecea', {rough: 0.45, coat: 0.4}), inner = mat('#cfe0e2', {rough: 0.6});
  add(G.box(1.3, 2.12, 0.72, white, [FX, 1.06, FZ]));
  // dark inner cavity on the front face
  add(G.box(1.12, 1.9, 0.06, mat('#243a40', {rough: 0.7}), [FX, 1.08, FZ + 0.35]));
  for (const yy of [0.72, 1.26, 1.78]) {
    add(G.box(1.06, 0.045, 0.46, inner, [FX, yy, FZ + 0.2]));
  }
  // shelf jars and a bottle in the door pocket of the fridge body
  add(G.cyl(0.09, 0.1, 0.2, mat('#b85a3c', {rough: 0.5}), [FX - 0.38, 0.84, FZ + 0.22], 10));
  add(G.cyl(0.08, 0.09, 0.24, mat('#e8d06a', {rough: 0.5}), [FX - 0.18, 0.86, FZ + 0.2], 10));
  add(G.cyl(0.075, 0.085, 0.22, mat('#4a8ab0', {rough: 0.5}), [FX + 0.02, 0.85, FZ + 0.24], 10));
  // hinged door on the left edge
  const pivot = G.group([FX - 0.62, 0, FZ + 0.38]);
  pivot.add(G.box(1.3, 2.12, 0.09, white, [0.65, 1.06, 0]));
  pivot.add(G.box(0.36, 0.5, 0.07, mat('#dfe4e2', {rough: 0.45}), [0.82, 1.42, 0.06]));
  pivot.add(G.box(0.36, 0.44, 0.07, mat('#dfe4e2', {rough: 0.45}), [0.82, 0.78, 0.06]));
  // handle
  pivot.add(G.cyl(0.03, 0.03, 0.62, mat('#9aa6aa', {metal: 0.8, rough: 0.3}), [1.17, 1.2, 0.1], 8));
  pivot.add(G.box(0.05, 0.05, 0.12, mat('#9aa6aa', {metal: 0.8, rough: 0.3}), [1.17, 1.48, 0.05]));
  pivot.add(G.box(0.05, 0.05, 0.12, mat('#9aa6aa', {metal: 0.8, rough: 0.3}), [1.17, 0.92, 0.05]));
  add(pivot);
  // slate mark on top of the fridge
  const sl = slate(ctx, FX + 0.28, 2.26, FZ + 0.3, 0.95);
  return {pivot, sl, FX, FZ, setOpen(a) { pivot.rotation.y = a; }};
}

function kitchen(ctx) {
  const {LOC, add, G, mat} = ctx;
  LOC.room({w: 7, d: 12, h: 3.2, lights: 2, lightColor: '#ffe4c4', lightPower: 12});
  ctx.post.bloom = 0.2;
  // teal back wall and wainscot stripe
  add(G.box(7, 3.2, 0.06, mat(TEAL, {rough: 0.85}), [0, 1.6, -2.34]));
  add(G.box(7, 0.95, 0.09, mat(TEAL2, {rough: 0.8}), [0, 0.48, -2.32]));
  add(G.box(7, 0.08, 0.12, mat(CREAM, {rough: 0.6}), [0, 0.98, -2.3]));
  // counter on the right with a microwave and a fruit bowl
  add(G.box(1.9, 0.12, 0.8, mat(CREAM, {rough: 0.55}), [1.55, 0.94, -2.0]));
  add(G.box(1.8, 0.9, 0.72, mat('#2c6a6e', {rough: 0.75}), [1.55, 0.48, -2.0]));
  add(G.box(0.78, 0.5, 0.5, mat('#3a4248', {rough: 0.5}), [1.7, 1.28, -2.0]));
  add(G.box(0.5, 0.34, 0.05, mat('#121a1e', {rough: 0.2}), [1.58, 1.3, -1.73]));
  add(G.ball(0.06, mat(ORANGE, {emit: 1.2}), [1.97, 1.3, -1.73], 8));
  add(G.cyl(0.2, 0.14, 0.14, mat('#d8cfb8', {rough: 0.5}), [0.95, 1.07, -1.95], 12));
  add(G.ball(0.07, mat('#d8503a', {rough: 0.5}), [0.9, 1.17, -1.93], 10), G.ball(0.07, mat('#e8c24a', {rough: 0.5}), [1.0, 1.17, -1.96], 10));
  // noticeboard with three colored notes left of the fridge
  add(G.box(0.9, 0.8, 0.05, mat('#c9a878', {rough: 0.8}), [-1.72, 1.75, -2.3]));
  add(G.box(0.19, 0.19, 0.02, mat('#ffe27a', {rough: 0.6}), [-1.9, 1.88, -2.26]), G.box(0.19, 0.19, 0.02, mat('#ffb0a0', {rough: 0.6}), [-1.62, 1.82, -2.26]), G.box(0.19, 0.19, 0.02, mat('#b8e8c0', {rough: 0.6}), [-1.76, 1.58, -2.26]));
  return {};
}

// round robot vacuum with a glowing visor, a bin with the sandwich bag on top, and a mustard smear
function vacuum(ctx, x, z, ry = 0) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  g.add(G.cyl(0.34, 0.36, 0.14, mat('#2c3440', {rough: 0.45}), [0, 0.11, 0], 20));
  g.add(G.cyl(0.34, 0.34, 0.05, mat(ORANGE, {rough: 0.4, emit: 0.25}), [0, 0.2, 0], 20));
  g.add(G.cyl(0.28, 0.3, 0.04, mat('#4a5666', {rough: 0.35}), [0, 0.235, 0], 20));
  // visor and two eyes on the front (+z)
  g.add(G.box(0.34, 0.11, 0.06, mat('#101820', {rough: 0.2}), [0, 0.15, 0.31]));
  for (const sx of [-1, 1]) g.add(G.ball(0.038, mat('#7ef0ff', {emit: 2.4}), [sx * 0.09, 0.15, 0.345], 8));
  // mustard smear on the bumper
  const m = add(G.ball(0.09, mat('#f2c632', {rough: 0.35}), [0, 0, 0], 8)); m.scale.set(1.3, 0.55, 0.5);
  g.add(m); m.position.set(0.17, 0.19, 0.37);
  // bin with the sandwich bag peeking out
  g.add(G.box(0.36, 0.14, 0.32, mat('#9aa8b4', {rough: 0.3, alpha: 0.75}), [0, 0.31, -0.04]));
  g.add(G.box(0.3, 0.1, 0.24, mat('#f4ead6', {alpha: 0.7, rough: 0.4}), [0, 0.39, -0.04]));
  g.add(G.box(0.2, 0.07, 0.16, mat('#e0a860', {rough: 0.8}), [0, 0.43, -0.04]));
  // little side brushes
  for (const sx of [-1, 1]) {
    g.add(G.cyl(0.03, 0.03, 0.04, mat('#111', {}), [sx * 0.3, 0.03, 0.24], 6));
    for (let i = 0; i < 3; i++) { const b = G.box(0.2, 0.015, 0.03, mat('#d8d2c0', {}), [sx * 0.3, 0.02, 0.24]); b.rotation.y = i * 2.1; g.add(b); }
  }
  g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  return g;
}

// flour ring in front of the fridge and a trail of little flour footprints
function flourTrail(ctx) {
  const {G, mat, add} = ctx;
  const ring = add(G.cyl(0.66, 0.66, 0.012, mat('#f6f2e6', {rough: 0.9, alpha: 0.55}), [-0.42, 0.012, -1.08], 28));
  ring.scale.z = 0.52;
  const prints = [];
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    const px = -0.3 + k * 1.25, pz = -1.0 + k * 0.75;
    const a = add(G.box(0.14, 0.012, 0.075, mat('#f6f2e6', {rough: 0.9, alpha: 0.8}), [px, 0.014, pz + 0.05]));
    const b = add(G.box(0.14, 0.012, 0.075, mat('#f6f2e6', {rough: 0.9, alpha: 0.8}), [px + 0.06, 0.014, pz - 0.06]));
    a.rotation.y = 0.5 - k * 0.4; b.rotation.y = 0.5 - k * 0.4;
    prints.push(a, b);
  }
  return {ring, prints};
}

function phoneTrap(ctx) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const legM = mat('#3a4248', {metal: 0.6, rough: 0.4});
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.4;
    const leg = G.cyl(0.018, 0.018, 0.85, legM, [Math.sin(a) * 0.2, 0.42, Math.cos(a) * 0.2], 6);
    leg.rotation.z = -Math.sin(a) * 0.42; leg.rotation.x = Math.cos(a) * 0.42;
    g.add(leg);
  }
  g.add(G.cyl(0.03, 0.03, 0.12, legM, [0, 0.86, 0], 8));
  // phone facing the fridge (-z)
  g.add(G.box(0.26, 0.46, 0.045, mat('#161c22', {rough: 0.3}), [0, 1.12, 0]));
  g.add(G.box(0.21, 0.38, 0.012, mat('#24343c', {rough: 0.2, emit: 0.25}), [0, 1.12, -0.03]));
  const led = g.add(G.ball(0.028, mat('#ff4a3a', {emit: 2.4}), [0.09, 1.32, 0.028], 8));
  g.position.set(0.68, 0, 1.55); g.rotation.y = 0.32; add(g);
  return {g, led};
}

export const scenes = {
  hook(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx);
    const f = fridge(ctx); f.setOpen(-1.75);
    const sand = sandwich(ctx, 0, -3, 0, 1); // hidden for now
    sand.visible = false;
    const dan = actor(ctx, DAN, 0.42, 0.15, -0.35, 0);
    const pk = pickle(ctx, -0.76, 1.32, -1.54, 1.1);
    return (t, p) => {
      f.pivot.rotation.y = -1.75 + Math.sin(t * 1.6) * 0.05;
      dan.pose({breathe: t, lookX: 0.1, lookY: -0.2, armL: [0.5, 0, 0.3, -0.5], armR: [1.15 + Math.sin(t * 2) * 0.06, 0, 0.25, -0.35]});
      pk.rotation.y = Math.sin(t * 1.2) * 0.15;
      cam.move(p, [0.15, 1.42, 4.25], [-0.05, 1.32, 3.55], [-0.28, 1.22, -1.7], [-0.22, 1.2, -1.7]);
    };
  },
  label(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx);
    const f = fridge(ctx); f.setOpen(-1.8);
    const dan = actor(ctx, DAN, 0.36, 0.1, 0.3, 0);
    const holder = G.group([-0.42, 1.28, -1.72]);
    const sand = sandwich(ctx, 0, 0, 0, 1.15); sand.position.set(0, 0, 0);
    const body = sand; // group put at origin; rebuild into holder
    holder.add(sand); add(holder);
    const pk = pickle(ctx, -0.76, 1.32, -1.54, 1.1);
    return (t, p) => {
      f.pivot.rotation.y = -1.8 + Math.sin(t * 1.4) * 0.04;
      const k = ctx.smooth(0.05, 0.55, p);
      holder.position.y = 1.28 + (1 - k) * 0.18;
      sand.rotation.y = Math.sin(t * 1.1) * 0.18;
      holder.rotation.y = -0.35;
      dan.pose({breathe: t, lookX: 0.12, lookY: -0.35, armR: [1.5 - k * 0.55, 0, 0.2, -0.3], armL: [0.45, 0, 0.35, -0.55]});
      pk.rotation.y = Math.sin(t * 1.3) * 0.15;
      cam.move(p, [-0.02, 1.4, 3.8], [-0.25, 1.3, 3.15], [-0.3, 1.26, -1.7], [-0.3, 1.25, -1.7]);
    };
  },
  suspect(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx);
    const f = fridge(ctx); f.setOpen(-0.12);
    const kev = actor(ctx, KEV, -0.38, -0.55, 0.14, 0);
    add(G.cyl(0.46, 0.46, 0.06, mat('#c9a878', {rough: 0.6}), [-0.35, 0.72, -0.05], 16));
    add(G.cyl(0.06, 0.08, 0.68, mat('#3a4a52', {rough: 0.5}), [-0.35, 0.36, -0.05], 8));
    // his lunch on the table: a tuna tin, a fork, a mug
    add(G.cyl(0.15, 0.15, 0.09, mat('#8a9aa6', {metal: 0.7, rough: 0.35}), [-0.52, 0.8, -0.1], 14));
    add(G.cyl(0.125, 0.125, 0.02, mat('#e8b6a0', {rough: 0.6}), [-0.52, 0.85, -0.1], 14));
    add(G.box(0.03, 0.02, 0.3, mat('#c8ccd0', {metal: 0.8, rough: 0.3}), [-0.18, 0.81, -0.02])).rotation.y = -0.5;
    // Dan in the right foreground, watching him
    const dan = actor(ctx, DAN, 0.5, 0.45, -0.35, 0);
    return (t, p) => {
      f.pivot.rotation.y = -0.12 + Math.sin(t * 0.8) * 0.03;
      kev.pose({breathe: t, lookX: 0.2 + Math.sin(t * 0.7) * 0.12, lookY: Math.sin(t * 0.9) * 0.3, armR: [1.25 + Math.sin(t * 2.2) * 0.12, 0, 0.25, -0.4], armL: [0.6, 0, 0.3, -0.5]});
      dan.pose({breathe: t + 1, lookX: 0.05, lookY: 0.25, armL: [0.4, 0, 0.3, -0.55], armR: [0.55, 0, 0.3, -0.55]});
      cam.move(p, [0.08, 1.5, 4.05], [-0.05, 1.42, 3.4], [-0.05, 1.38, -0.45], [-0.12, 1.34, -0.45]);
    };
  },
  trap(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx);
    const f = fridge(ctx); f.setOpen(-0.1);
    const ft = flourTrail(ctx);
    const ph = phoneTrap(ctx);
    const dan = actor(ctx, DAN, -0.86, 0.3, 0.75, 0);
    const sand = sandwich(ctx, -0.42, 1.3, -1.72, 1.1);
    sand.rotation.y = -0.35;
    const pk = pickle(ctx, -0.76, 1.32, -1.54, 1.1);
    return (t, p) => {
      f.pivot.rotation.y = -0.1 + Math.sin(t * 0.7) * 0.02;
      ft.ring.material.opacity = 0.45 + Math.sin(t * 1.5) * 0.06;
      ph.led.scale.setScalar(0.75 + 0.5 * Math.abs(Math.sin(t * 4.2)));
      const k = ctx.smooth(0, 1, p);
      dan.pose({breathe: t, lookX: 0.25 + k * 0.05, lookY: 0.3, armR: [1.05 + Math.sin(t * 1.5) * 0.06, 0, 0.45, -0.5], armL: [0.35, 0, 0.3, -0.6], crouch: 0.25 * (1 - k)});
      pk.rotation.y = Math.sin(t * 1.2) * 0.12;
      cam.move(p, [0.55, 1.8, 4.5], [0.15, 1.3, 3.6], [-0.1, 1.05, -0.9], [-0.25, 1.1, -1.0]);
    };
  },
  evidence(ctx) {
    const {cam, add, G, mat, THREE} = ctx;
    kitchen(ctx);
    const f = fridge(ctx); f.setOpen(-1.9);
    const ft = flourTrail(ctx);
    const ph = phoneTrap(ctx);
    const vac = vacuum(ctx, -1.0, -1.3, 0.75);
    const pk = pickle(ctx, -0.76, 1.32, -1.54, 1.1);
    // blue night light to read as 2 a.m.
    const nl = new THREE.PointLight('#7fb6ff', 7, 7, 1.8); nl.position.set(0.6, 2.4, 1.6); add(nl);
    return (t, p) => {
      const k = ctx.smooth(0.02, 0.9, p);
      vac.position.set(-1.0 + k * 0.62, 0, -1.32 + k * 0.62);
      vac.rotation.y = 0.75 + Math.sin(t * 2.4) * 0.08;
      // little bounce as it rolls over the flour
      vac.position.y = Math.abs(Math.sin(t * 7)) * 0.012;
      f.pivot.rotation.y = -1.9 + Math.sin(t * 1.1) * 0.03;
      ph.led.scale.setScalar(0.75 + 0.5 * Math.abs(Math.sin(t * 4.2)));
      pk.rotation.y = Math.sin(t * 1.2) * 0.12;
      cam.move(p, [0.95, 1.05, 3.55], [0.55, 1.45, 3.1], [-0.35, 0.6, -1.35], [-0.2, 0.66, -1.25]);
    };
  },
  finding(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx);
    const f = fridge(ctx); f.setOpen(-0.1);
    const dan = actor(ctx, DAN, -0.34, 0.1, 0.08, 0); dan.scale.setScalar(0.94);
    const sand = sandwich(ctx, -0.34, 1.08, 0.4, 1.05);
    sand.rotation.y = 0.06;
    const vac = vacuum(ctx, 0.72, -1.1, -0.45);
    const pk = pickle(ctx, 0.72, 0.36, -0.78, 1.3);
    pk.rotation.y = 0.5;
    return (t, p) => {
      f.pivot.rotation.y = -0.1 + Math.sin(t * 1.3) * 0.03;
      const k = ctx.smooth(0, 1, p);
      dan.pose({breathe: t, lookX: 0.12, lookY: -0.12 + Math.sin(t * 1.2) * 0.12, armL: [1.05, 0, 0.3, -0.55], armR: [1.1, 0, 0.3, -0.55]});
      sand.position.y = 1.08 + Math.sin(t * 2.1) * 0.012;
      vac.rotation.y = -0.45 + Math.sin(t * 1.8) * 0.16;
      vac.position.y = Math.abs(Math.sin(t * 6)) * 0.008;
      pk.rotation.y = 0.5 + Math.sin(t * 1.4) * 0.2;
      pk.position.y = 0.36 + Math.abs(Math.sin(t * 3.2)) * 0.01;
      cam.move(p, [0.12, 1.6, 4.25], [-0.02, 1.48, 3.55], [0.02, 1.36, -0.7], [0.05, 1.32, -0.7]);
    };
  },
};
