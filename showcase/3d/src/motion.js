// motion.js — what Sticky does, as numbers over time.
//
// Two things live here:
//   CLIP    the 41-second test cut: a keyframe list for the body, plus the small procedural layers a
//           stop-motion animator would add by hand (a walk cycle, a jump arc, a wobble, a wave).
//   ACTIONS the four buttons on the playable page, one short phrase each.
//
// A pose is the plain object from stickman.js. Everything is a function of time only, so the same
// second of the film is the same picture whether it is drawn first or last.

import { REST } from './stickman.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const ramp = (t, t0, t1) => smooth((t - t0) / Math.max(0.001, t1 - t0));

// ---------------------------------------------------------------- the cut
export const CLIP = {
  dur: 41.0,
  // one line per window. The voice is placed at exactly these times, so the sound can never drift
  // away from the action.
  lines: [
    { t: 0.35, text: 'This is Sticky. He wants the last biscuit.', win: 3.75 },
    { t: 4.10, text: 'It sits on top of the tallest box.', win: 3.80 },
    { t: 7.90, text: 'Sticky is small. That box is not.', win: 3.50 },
    { t: 11.40, text: 'So he stretches up. Higher. Still nothing.', win: 4.00 },
    { t: 15.40, text: 'The biscuit does not care.', win: 3.20 },
    { t: 18.60, text: 'So Sticky jumps. And jumps. And falls over.', win: 4.00 },
    { t: 22.60, text: 'Ouch. That floor is hard.', win: 3.50 },
    { t: 26.10, text: 'Okay. New plan. Find a little box.', win: 3.70 },
    { t: 29.80, text: 'Push. Climb. Almost. Got it!', win: 3.90 },
    { t: 33.70, text: 'The biscuit is safe. And Sticky shares it.', win: 3.70 },
    { t: 37.40, text: 'That is the rule of Marker World.', win: 3.20 },
  ],
  // three camera shots, cut on the action, never on the clock
  shots: [
    { t: 0.0, shot: 'close' },
    { t: 2.9, shot: 'wide' },
    { t: 7.6, shot: 'medium' },
    { t: 11.2, shot: 'wide' },
    { t: 15.2, shot: 'close' },
    { t: 18.2, shot: 'wide' },
    { t: 22.2, shot: 'medium' },
    { t: 25.9, shot: 'wide' },
    { t: 29.4, shot: 'medium' },
    { t: 32.4, shot: 'wide' },
    { t: 33.9, shot: 'close' },
    { t: 37.2, shot: 'medium' },
  ],
};

// Body keyframes. Every key is a full pose; a missing value falls back to REST. The list is short on
// purpose: the walk, the jump and the wobble are added on top by the layers below.
const K = (t, p) => ({ t, ...p });
const KEYS = [
  K(0.00, { x: 0.35, z: 0.55, ry: 0.12, headPitch: -0.52, headYaw: 0.10, armR: 2.55, armRz: 0.22, elbowR: 0.12, armL: 0.02, lean: -0.04, eyes: 'up', mouth: 'smile', tailYaw: 0.25 }),
  K(1.60, { x: 0.35, z: 0.55, ry: 0.10, headPitch: -0.60, headYaw: 0.16, armR: 2.62, armRz: 0.18, elbowR: 0.05, lean: -0.05, eyes: 'up', mouth: 'smile', tailYaw: 0.10 }),
  K(3.40, { x: 0.35, z: 0.55, ry: 0.10, headPitch: -0.50, headYaw: 0.34, armR: 2.10, armRz: 0.24, armL: 0.05, lean: 0, eyes: 'up', mouth: 'flat', tailYaw: 0.30 }),
  K(4.30, { x: 0.35, z: 0.55, ry: 1.91, armR: 0.20, armL: 0.20, eyes: 'normal', mouth: 'flat', headPitch: -0.18, headYaw: 0, tailPitch: 0.1 }),
  K(7.60, { x: 1.05, z: 0.30, ry: 2.62, headPitch: -0.55, armR: 0.30, armL: 0.28, mouth: 'flat', eyes: 'up', tailYaw: -0.2 }),
  K(9.40, { x: 1.05, z: 0.30, ry: 2.62, headPitch: -0.58, armR: 0.26, armL: 0.24, mouth: 'flat', eyes: 'up', tailYaw: 0.15 }),
  K(11.20, { x: 1.05, z: 0.30, ry: 2.62, headPitch: -0.62, armR: 2.60, armRz: 0.26, armL: 2.45, armLz: 0.26, elbowL: -0.1, elbowR: -0.1, y: 0.04, mouth: 'open', eyes: 'up', lean: -0.06 }),
  K(13.20, { x: 1.05, z: 0.30, ry: 2.62, headPitch: -0.70, armR: 2.50, armRz: 0.30, armL: 2.45, armLz: 0.30, y: 0.04, mouth: 'open', eyes: 'up', lean: -0.05 }),
  K(15.10, { x: 1.05, z: 0.30, ry: 1.15, headPitch: -0.46, armR: 2.60, armRz: 0.30, armL: 2.55, armLz: 0.30, y: 0.02, mouth: 'open', eyes: 'up' }),
  K(17.10, { x: 1.05, z: 0.30, ry: 1.15, headPitch: -0.50, armR: 2.35, armRz: 0.34, armL: 2.30, armLz: 0.34, mouth: 'flat', eyes: 'up', blink: 0.05 }),
  K(18.55, { x: 1.05, z: 0.30, ry: 2.30, headPitch: -0.30, armR: 0.6, armRz: 0.5, armL: 0.6, armLz: 0.5, kneeL: 0.55, kneeR: 0.55, legL: -0.2, legR: -0.2, squash: 0.10, mouth: 'open', eyes: 'wide', lean: 0.05 }),
  K(19.60, { x: 1.05, z: 0.32, ry: 2.62, headPitch: -0.45, armR: 2.7, armRz: 0.4, armL: 2.7, armLz: 0.4, kneeL: 0.3, kneeR: 0.3, mouth: 'open', eyes: 'wide' }),
  K(20.40, { x: 1.05, z: 0.30, ry: 2.62, headPitch: -0.35, armR: 0.7, armRz: 0.5, armL: 0.7, armLz: 0.5, kneeL: 0.6, kneeR: 0.6, legL: -0.22, legR: -0.22, squash: 0.11, mouth: 'open', eyes: 'wide' }),
  K(21.15, { x: 1.05, z: 0.32, ry: 2.62, headPitch: -0.5, armR: 2.8, armRz: 0.35, armL: 2.8, armLz: 0.35, kneeL: 0.35, kneeR: 0.35, mouth: 'open', eyes: 'wide' }),
  K(21.90, { x: 1.05, z: 0.45, ry: 2.62, fall: -0.10, headPitch: 0.15, armR: 1.9, armRz: 0.7, armL: 1.9, armLz: 0.7, kneeL: 0.15, kneeR: 0.15, mouth: 'open', eyes: 'wide' }),
  K(22.35, { x: 1.05, z: 0.50, ry: 2.62, fall: 1.48, tilt: 0.06, headPitch: 0.25, armR: 1.2, armRz: 1.1, armL: 1.2, armLz: 1.1, legL: 0.25, legR: -0.2, kneeL: 0.5, kneeR: 0.35, mouth: 'open', eyes: 'wide', tailPitch: 1.2 }),
  K(23.60, { x: 1.05, z: 0.50, ry: 2.62, fall: 1.52, tilt: -0.04, headPitch: 0.05, armR: 0.5, armRz: 1.2, armL: 0.5, armLz: 1.2, legL: 0.1, legR: -0.1, kneeL: 0.25, kneeR: 0.2, mouth: 'sad', eyes: 'normal', tailPitch: 1.2 }),
  K(25.30, { x: 1.05, z: 0.50, ry: 2.62, fall: 1.50, tilt: 0, headPitch: -0.05, armR: 0.4, armRz: 0.8, armL: 0.4, armLz: 0.8, kneeL: 0.3, kneeR: 0.25, mouth: 'open', eyes: 'normal' }),
  K(26.30, { x: 1.05, z: 0.50, ry: 1.10, fall: 0, headPitch: -0.1, armR: 0.3, armL: 0.3, mouth: 'flat', eyes: 'normal', kneeL: 0.1, kneeR: 0.1 }),
  K(26.75, { x: 1.05, z: 0.50, ry: -1.46, armR: 0.2, armL: 0.2, mouth: 'flat', eyes: 'normal' }),
  K(29.30, { x: -1.65, z: 0.80, ry: -1.10, armR: 0.3, armL: 0.3, mouth: 'flat', eyes: 'normal', headPitch: -0.15 }),
  K(29.80, { x: -1.65, z: 0.80, ry: 1.57, armR: 1.25, armL: 1.15, elbowR: 0.25, elbowL: 0.25, lean: 0.32, kneeL: 0.35, kneeR: 0.3, mouth: 'flat', eyes: 'normal', headPitch: -0.2 }),
  K(32.10, { x: 0.80, z: 0.30, ry: 1.57, armR: 1.30, armL: 1.20, lean: 0.30, kneeL: 0.3, kneeR: 0.3, mouth: 'flat', eyes: 'normal' }),
  K(32.55, { x: 0.95, z: 0.30, ry: 2.30, armR: 0.4, armL: 0.4, lean: 0, headPitch: -0.6, kneeL: 0.5, kneeR: 0.5, legL: -0.2, legR: -0.2, squash: 0.06, mouth: 'open', eyes: 'up' }),
  K(33.00, { x: 1.42, z: 0.28, ry: 2.55, y: 0.76, armR: 1.75, armRz: 0.16, armL: 1.0, armLz: 0.55, lean: 0.20, headPitch: -0.42, mouth: 'open', eyes: 'up', kneeL: 0.15, kneeR: 0.15 }),
  K(33.30, { x: 1.42, z: 0.28, ry: 2.55, y: 0.76, armR: 1.80, armRz: 0.10, armL: 1.1, armLz: 0.55, lean: 0.18, headPitch: -0.44, mouth: 'smile', eyes: 'up' }),
  K(33.75, { x: 1.30, z: 0.72, ry: 1.2, y: 0.02, armR: 1.55, armRz: 0.4, armL: 0.25, headPitch: -0.1, mouth: 'smile', eyes: 'normal', squash: 0.08 }),
  K(34.40, { x: 0.95, z: 0.85, ry: 0.35, armR: 1.35, armRz: 0.45, armL: 0.2, headPitch: -0.02, mouth: 'smile', eyes: 'normal' }),
  K(37.30, { x: 0.95, z: 0.85, ry: 0.30, armR: 1.30, armRz: 0.6, armL: 0.22, headPitch: -0.05, mouth: 'smile', eyes: 'normal', tailYaw: 0.35 }),
  K(38.20, { x: 0.95, z: 0.85, ry: 0.12, armR: 1.95, armRz: 0.30, armL: 1.95, armLz: 0.30, headPitch: -0.12, mouth: 'smile', eyes: 'normal', tailYaw: -0.3 }),
  K(41.00, { x: 0.95, z: 0.85, ry: 0.12, armR: 1.95, armRz: 0.30, armL: 1.95, armLz: 0.30, headPitch: -0.12, mouth: 'smile', eyes: 'normal', tailYaw: 0.3 }),
];

function keyAt(t) {
  let a = KEYS[0], b = KEYS[KEYS.length - 1];
  for (let i = 0; i < KEYS.length - 1; i++) if (KEYS[i].t <= t && KEYS[i + 1].t > t) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  if (t >= KEYS[KEYS.length - 1].t) { a = b = KEYS[KEYS.length - 1]; }
  const span = Math.max(0.001, b.t - a.t);
  const k = smooth((t - a.t) / span);
  const out = { ...REST };
  for (const key of new Set([...Object.keys(REST), ...Object.keys(a), ...Object.keys(b)])) {
    if (key === 't') continue;
    const va = a[key] ?? REST[key], vb = b[key] ?? REST[key];
    if (typeof va === 'number' && typeof vb === 'number') out[key] = lerp(va, vb, k);
    else out[key] = k < 0.5 ? va : vb;
  }
  return out;
}

// a walk cycle: legs and arms in opposition, a small rise on each step, the whole body leaning in
function walk(p, t, t0, t1, a, b, o = {}) {
  if (t < t0 || t > t1) return false;
  const u = clamp01((t - t0) / Math.max(0.001, t1 - t0));
  const ease = o.linear ? u : smooth(u);
  p.x = lerp(a.x, b.x, ease);
  p.z = lerp(a.z, b.z, ease);
  const cy = (t - t0) * (o.cycles ?? 8.0);
  const s = Math.sin(cy);
  const on = Math.min(1, Math.min(u, 1 - u) * 6);   // fade the cycle in and out at the ends
  p.legL = s * 0.55 * on;
  p.legR = -s * 0.55 * on;
  p.kneeL = 0.12 + 0.62 * Math.max(0, -s) * on;
  p.kneeR = 0.12 + 0.62 * Math.max(0, s) * on;
  p.armL = -s * 0.42 * on + (o.armL ?? 0);
  p.armR = s * 0.42 * on + (o.armR ?? 0);
  p.elbowL = 0.2 + 0.25 * Math.max(0, -s) * on + (o.elbow ?? 0);
  p.elbowR = 0.2 + 0.25 * Math.max(0, s) * on + (o.elbow ?? 0);
  p.y = Math.abs(s) * 0.045 * on + (o.y ?? 0);
  p.lean = (o.lean ?? 0.05) * on + (o.leanAdd ?? 0);
  if (o.ry !== undefined) p.ry = o.ry;
  return true;
}

// a jump: a real arc, with a crouch before it and a squash on the landing
function jump(p, t, t0, h = 0.34, air = 0.46) {
  const t1 = t0 + air;
  if (t < t0 - 0.18 || t > t1 + 0.22) return false;
  if (t < t0) { const k = ramp(t, t0 - 0.18, t0); p.squash = 0.12 * k; p.kneeL = 0.15 + 0.5 * k; p.kneeR = 0.15 + 0.5 * k; p.armL = 0.2; p.armR = 0.2; return true; }
  if (t > t1) { const k = 1 - ramp(t, t1, t1 + 0.22); p.squash = 0.10 * k; p.kneeL = 0.15 + 0.45 * k; p.kneeR = 0.15 + 0.45 * k; return true; }
  const u = (t - t0) / air;
  p.y += 4 * h * u * (1 - u);
  p.legL = -0.45 + 0.5 * u;
  p.legR = -0.30 + 0.4 * u;
  p.kneeL = 0.75 - 0.5 * u;
  p.kneeR = 0.55 - 0.35 * u;
  p.armR = 2.6 - 1.6 * u;
  p.armL = 2.6 - 1.6 * u;
  p.armRz = 0.35; p.armLz = 0.35;
  p.headPitch = -0.4;
  return true;
}

// the fall: a fast topple with two bounces, so it reads as an accident and not as a rotation
function topple(p, t) {
  if (t < 21.90 || t > 23.9) return false;
  const k = clamp01((t - 21.90) / 0.42);
  const e = k * k * (3 - 2 * k);
  let angle = 1.50 * e;   // backwards, onto his back, with his feet where he stood
  if (t > 22.32) angle -= 0.10 * Math.max(0, Math.sin((t - 22.32) * 22)) * Math.exp(-(t - 22.32) * 7);
  p.fall = angle;
  p.tilt = 0.05 * Math.sin((t - 21.9) * 9) * (1 - k) + (t > 22.4 ? 0.04 * Math.sin((t - 22.4) * 4) * Math.exp(-(t - 22.4)) : 0);
  p.headPitch = 0.2 - 0.4 * e;
  p.armR = 2.0 - 1.4 * e; p.armL = 2.0 - 1.4 * e;
  p.armRz = 0.5 + 0.6 * e; p.armLz = 0.5 + 0.6 * e;
  p.legL = -0.1 + 0.6 * e; p.legR = -0.25 + 0.2 * e;
  p.kneeL = 0.4 - 0.1 * e; p.kneeR = 0.3 + 0.1 * e;
  return true;
}

// a small wobble while he stretches, hand-made: never the same rate twice
function wobble(p, t, t0, t1, amount = 1) {
  if (t < t0 || t > t1) return 0;
  const on = Math.sin(((t - t0) / (t1 - t0)) * Math.PI);
  const w = (Math.sin(t * 5.3) * 0.6 + Math.sin(t * 11.7 + 1.3) * 0.4) * 0.045 * amount * on;
  p.tilt += w;
  p.headRoll += w * 1.6;
  p.armRz += Math.sin(t * 6.1) * 0.04 * amount * on;
  p.armLz += Math.sin(t * 6.7 + 0.8) * 0.04 * amount * on;
  return on;
}

function wave(p, t, t0, t1, side = 'R', speed = 9.0) {
  if (t < t0 || t > t1) return false;
  const on = Math.min(1, (t - t0) / 0.18) * Math.min(1, (t1 - t) / 0.18);
  const a = 2.35 + Math.sin((t - t0) * speed) * 0.30;
  const sw = 0.55 + Math.cos((t - t0) * speed) * 0.18;
  if (side === 'R' || side === 'both') { p.armR = lerp(p.armR, a, on); p.armRz = lerp(p.armRz, sw, on); p.elbowR = lerp(p.elbowR, 0.25, on); }
  if (side === 'L' || side === 'both') { p.armL = lerp(p.armL, a, on); p.armLz = lerp(p.armLz, sw, on); p.elbowL = lerp(p.elbowL, 0.25, on); }
  return true;
}

// idle life: breathing, a slow tail, a blink. Every pose gets a little of this, so nothing is a statue.
function life(p, t, seed = 0) {
  const b = Math.sin(t * 1.55 + seed) * 0.006;
  p.squash = (p.squash ?? 0) + Math.max(0, b);
  p.headRoll += Math.sin(t * 0.9 + seed) * 0.02;
  p.tailYaw += Math.sin(t * 1.3 + seed) * 0.10;
  p.armLz += Math.sin(t * 1.7 + seed) * 0.012;
  p.armRz += Math.sin(t * 1.7 + seed + 0.7) * 0.012;
  const blink = (tt) => {
    const ph = (t + seed) % 3.4;
    return ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
  };
  const bl = blink(t);
  if (bl > (p.blink ?? 0)) p.blink = bl;
  return p;
}

export function clipPose(t) {
  const p = keyAt(t);
  // travel: to the box, back to the crate, pushing the crate, then up onto it
  walk(p, t, 4.45, 7.30, { x: 0.35, z: 0.55 }, { x: 1.05, z: 0.30 }, { cycles: 6.6, ry: 1.91 });
  walk(p, t, 26.85, 29.20, { x: 1.05, z: 0.50 }, { x: -1.65, z: 0.80 }, { cycles: 9.0, ry: -1.46 });
  walk(p, t, 29.95, 32.10, { x: -1.65, z: 0.80 }, { x: 0.80, z: 0.30 }, { cycles: 8.2, ry: 1.57, armR: 1.25, armL: 1.15, lean: 0.30, elbow: 0.15 });
  // the two jumps, then the fall over
  jump(p, t, 18.95, 0.30, 0.46);
  jump(p, t, 20.50, 0.36, 0.46);
  topple(p, t);
  // a hop up onto the crate, and a hop down with the tin
  if (t >= 32.55 && t <= 33.0) {
    const u = clamp01((t - 32.62) / 0.34);
    p.y = lerp(0, 0.76, u * u);
    p.kneeL = 0.55; p.kneeR = 0.55; p.legL = -0.3; p.legR = -0.3;
  }
  if (t >= 33.45 && t <= 33.9) {
    const u = clamp01((t - 33.48) / 0.34);
    p.y = lerp(0.76, 0.0, u * u);
    p.x = lerp(1.42, 1.30, u);
    p.z = lerp(0.28, 0.72, u);
    p.kneeL = 0.5; p.kneeR = 0.5;
    p.armR = 1.9; p.armL = 1.5;
  }
  wobble(p, t, 11.6, 15.0, 1.0);
  wobble(p, t, 17.0, 18.4, 0.6);
  wave(p, t, 34.55, 37.20, 'R', 8.4);
  wave(p, t, 38.30, 41.20, 'both', 7.6);
  life(p, t);
  return p;
}

// which shot is on screen at t
export function shotAt(t) {
  let s = CLIP.shots[0].shot;
  for (const x of CLIP.shots) if (x.t <= t) s = x.shot;
  return s;
}

// where the tin is at t. It sits on the box, then it is in his right hand from the grab onwards.
export function tinHeld(t) {
  return t >= 33.22;
}

// the crate is pushed from its chalk mark to the foot of the big box
export function crateAt(t) {
  const a = { x: -1.35, z: 0.75 };
  const b = { x: 1.55, z: 0.30 };
  const u = ramp(t, 29.95, 32.10);
  return { x: lerp(a.x, b.x, u), z: lerp(a.z, b.z, u), moving: t > 29.95 && t < 32.10 };
}

// ---------------------------------------------------------------- the playable buttons
// each action is a short phrase of motion. u is 0..1 through the action.
export const ACTIONS = {
  idle: { dur: 4.0, at: (u, p, t) => { p.armL = 0.12 + Math.sin(t * 1.4) * 0.02; p.armR = 0.12 + Math.sin(t * 1.4 + 0.5) * 0.02; } },
  walk: {
    dur: 3.2,
    at: (u, p, t) => {
      const x0 = -0.9, x1 = 0.9;
      walk(p, Math.min(u, 1), 0, 1, { x: x0, z: 0.25 }, { x: x1, z: 0.25 }, { cycles: 1, linear: true, ry: 1.57, lean: 0.05 });
      p.x = lerp(x0, x1, u);
      p.z = 0.25;
      const cy = u * Math.PI * 2 * 3.2;
      const s = Math.sin(cy), on = Math.min(1, Math.min(u, 1 - u) * 8);
      p.legL = s * 0.6 * on; p.legR = -s * 0.6 * on;
      p.kneeL = 0.12 + 0.65 * Math.max(0, -s) * on; p.kneeR = 0.12 + 0.65 * Math.max(0, s) * on;
      p.armL = -s * 0.5 * on; p.armR = s * 0.5 * on;
      p.y = Math.abs(s) * 0.05 * on;
      p.ry = 1.57;
      p.headYaw = -0.25;
      p.mouth = 'smile';
    },
  },
  wave: {
    dur: 2.4,
    at: (u, p, t) => {
      p.ry = -0.15;
      p.mouth = 'smile';
      wave(p, u * 2.4, 0.05, 2.4, 'R', 9.2);
      p.headRoll = Math.sin(u * Math.PI) * 0.12;
    },
  },
  jump: {
    dur: 1.5,
    at: (u, p) => {
      p.ry = 0.1;
      p.mouth = 'open';
      p.eyes = 'wide';
      jump(p, u * 1.5, 0.28, 0.42, 0.5);
    },
  },
  fall: {
    dur: 3.0,
    at: (u, p) => {
      p.ry = 0.05;
      const t = u * 3.0;
      topple(p, t + 21.90);
      p.x = 0; p.z = 0.15;
      p.mouth = u > 0.12 ? 'open' : 'smile';
      p.eyes = u > 0.12 ? 'wide' : 'normal';
      if (t < 0.05) { p.mouth = 'smile'; p.eyes = 'normal'; p.fall = 0; }
      if (t > 2.55) { const k = ramp(t, 2.55, 3.0); p.fall = lerp(1.5, 0, k); p.kneeL = lerp(0.3, 0.1, k); p.kneeR = lerp(0.25, 0.1, k); }
    },
  },
  look: {
    dur: 2.6,
    at: (u, p, t) => {
      p.ry = 0.25;
      p.headPitch = -0.66 * Math.min(1, u * 3.2);
      p.headYaw = -0.30;
      p.eyes = 'up';
      p.mouth = 'open';
      p.armR = 2.2 + Math.sin(t * 3) * 0.05;
      p.armRz = 0.3;
      p.lean = -0.06;
      if (u > 0.75) { const k = (u - 0.75) / 0.25; p.headPitch = lerp(-0.66, -0.1, k); p.armR = lerp(2.2, 0.3, k); }
    },
  },
};

export function actionPose(name, u, t) {
  const p = { ...REST };
  life(p, t);
  (ACTIONS[name] ?? ACTIONS.idle).at(clamp01(u), p, t);
  return p;
}

export const ACTION_DUR = Object.fromEntries(Object.entries(ACTIONS).map(([k, v]) => [k, v.dur]));
