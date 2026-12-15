// engines.js — the engine picker for the Renderer.
//
// Every channel has three engines. An engine is a director on top of the channel's existing 3D
// world: it chooses which part of the channel's staged action plays (its timing), its own camera
// cut list, its own music tempo / wave (the beat it cuts and pulses to) and an optional real 3D
// effect layer (dust, sparks or confetti). The world itself, the character models, the lights and
// the shadows come from the channel builder, so nothing about the other channels changes.

import * as THREE from 'three';
import { CHANNELS, createChannelScene } from './channels.js';
import { createLowPolyScene } from './engines/lowpoly-engine.js';
import { createRobloxScene, preloadRobloxAssets } from './engines/roblox-engine.js';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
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

// camera helper: target point, offset from the target, field of view
const E = (tx, ty, tz, ox, oy, oz, fov) => ({ tx, ty, tz, ox, oy, oz, fov });
const cut = (from, to, cam) => ({ from, to, cam });

function aim(camera, tx, ty, tz, off, fov) {
  camera.fov = fov;
  camera.position.set(tx + off[0], ty + off[1], tz + off[2]);
  camera.lookAt(tx, ty, tz);
  camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------- actor tracks
// Where the channel's main character is at a point of the base action. The camera cuts use these
// to follow the action without touching the channel builders.
const TRACKS = {
  sticklabs(u) {
    if (u < 0.2) return { x: 0.12, y: 0, z: 0.22 };
    if (u < 0.44) {
      const k = (u - 0.2) / 0.24;
      return { x: lerp(0.12, 0.92, easeInOut(k)), y: 0, z: lerp(0.22, 0.3, k) };
    }
    if (u < 0.64) {
      const j = (u - 0.44) / 0.2;
      return { x: lerp(0.92, 0.99, clamp(j / 0.3, 0, 1)), y: 1.02 * 4 * j * (1 - j), z: 0.3 };
    }
    if (u < 0.86) return { x: 0.99, y: 0, z: 0.32 };
    return { x: 0.98, y: 0, z: 0.34 };
  },
  blitz(u) {
    if (u < 0.18) return { x: -0.9, y: 0, z: 0.3 };
    if (u < 0.5) {
      const k = (u - 0.18) / 0.32;
      return { x: lerp(-0.9, 0.55, easeInOut(k)), y: 0, z: lerp(0.3, 0.2, k) };
    }
    if (u < 0.68) {
      const j = (u - 0.5) / 0.18;
      return { x: lerp(0.55, 1.34, easeInOut(j)), y: 0.95 * Math.sin(Math.PI * j), z: lerp(0.2, -0.92, easeInOut(j)) };
    }
    if (u < 0.72) return { x: 1.4, y: 1.0, z: -1.0 };
    return { x: 0, y: 0, z: 0.55 };
  },
  blitzlabs(u) {
    if (u < 0.18) return { x: -1.18, y: 0, z: 0.34 };
    if (u < 0.42) {
      const k = (u - 0.18) / 0.24;
      return { x: lerp(-1.18, -0.82, easeInOut(k)), y: 0, z: lerp(0.34, 0.42, k) };
    }
    if (u < 0.62) return { x: -0.82, y: 0, z: 0.42 };
    if (u < 0.84) {
      const k = (u - 0.62) / 0.22;
      const hop = Math.abs(Math.sin((u - 0.62) * 22)) * 0.11 * (1 - clamp((k - 0.45) / 0.45, 0, 1));
      return { x: lerp(-0.82, -0.55, easeOut(k)), y: hop, z: 0.42 };
    }
    return { x: -0.55, y: 0, z: 0.42 };
  },
  historycaps(u) {
    if (u < 0.17) return { x: -0.85, y: 0, z: 0.38 };
    if (u < 0.48) {
      const k = (u - 0.17) / 0.31;
      return { x: lerp(-0.85, -0.2, easeInOut(k)), y: 0, z: lerp(0.38, 0.36, k) };
    }
    if (u < 0.72) return { x: -0.2, y: 0, z: 0.36 };
    return { x: lerp(-0.2, -0.6, easeOut((u - 0.72) / 0.28)), y: 0, z: 0.38 };
  },
  weretheywrong() {
    return { x: 0, y: 0, z: 0.3 };
  },
  bloxtales(u) {
    if (u < 0.16) return { x: -0.55, y: 0, z: 0.75 };
    if (u < 0.4) {
      const k = (u - 0.16) / 0.24;
      return { x: lerp(-0.55, 1.0, easeInOut(k)), y: 0, z: lerp(0.75, 0.6, k) };
    }
    if (u < 0.54) return { x: 1.0, y: 0, z: 0.6 };
    if (u < 0.7) {
      const k = (u - 0.54) / 0.16;
      const hop = Math.abs(Math.sin((u - 0.54) * 26)) * 0.3 * (1 - clamp((k - 0.75) / 0.25, 0, 1));
      return { x: lerp(1.0, 0.65, easeOut(k)), y: hop, z: 0.72 };
    }
    if (u < 0.84) return { x: 0.65, y: Math.abs(Math.sin((u - 0.68) * 34)) * 0.12, z: 0.72 };
    return { x: 0.55, y: 0, z: 0.82 };
  },
  ahapop(u) {
    if (u < 0.17) return { x: -0.6, y: 0, z: 0.7 };
    if (u < 0.4) {
      const k = (u - 0.17) / 0.23;
      return { x: lerp(-0.6, -0.3, easeInOut(k)), y: 0, z: lerp(0.7, 0.62, k) };
    }
    if (u < 0.58) return { x: -0.3, y: 0, z: 0.62 };
    if (u < 0.84) {
      const k = (u - 0.58) / 0.26;
      const hop = Math.abs(Math.sin((u - 0.58) * 24)) * 0.24 * (1 - clamp((k - 0.62) / 0.38, 0, 1));
      return { x: lerp(-0.3, -0.2, k), y: hop, z: 0.62 };
    }
    return { x: 0, y: 0, z: 0.62 };
  },
};

// ---------------------------------------------------------------- engine definitions
// window: which slice of the channel action plays across the clip [start, end] in base time.
// music: overrides passed to the music bed for this engine (tempo, root, kick, wave).
export const ENGINE_SETS = {
  sticklabs: [
    {
      id: 'marker-studio',
      name: 'Marker Studio',
      desc: 'Sticky waves, climbs, grabs the tin and lands with it.',
      window: [0, 0.92],
      music: { rootMul: 1, stepMul: 1, kickMul: 1, wave: 'triangle' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.2, (k, u, t, i) => E(i.pos.x, 1.68, i.pos.z, 0.22, 0.03, 3.0, 31)),
        cut(0.2, 0.44, (k, u, t, i) => E(lerp(0.35, i.pos.x, 0.6), 1.36, 0.08, lerp(-0.1, 0.3, k), 0.68, 5.25, 35)),
        cut(0.44, 0.66, (k, u, t, i) => E(i.pos.x, 1.45 + i.pos.y * 0.3, 0.06, lerp(0.18, -0.2, k), 0.7, 5.35, 36)),
        cut(0.66, 0.86, (k, u, t, i) => E(i.pos.x, 1.34, 0.12, 0.1, 0.26, 3.6, 32)),
        cut(0.86, 1, (k, u, t, i) => E(i.pos.x, 1.38, 0.1, -0.12, 0.4, 4.5, 34)),
      ],
    },
    {
      id: 'biscuit-heist',
      name: 'Biscuit Heist',
      desc: 'Fast, tight shots on the jump, the grab and the landing.',
      window: [0.42, 0.93],
      music: { rootMul: 1.19, stepMul: 0.72, kickMul: 0.82, wave: 'triangle' },
      fx: { kind: 'spark', origin: [1.0, 1.85, 0.28], spread: 1.5 },
      cuts: [
        cut(0, 0.28, (k, u, t, i) => E(i.pos.x, 1.4 + i.pos.y * 0.4, 0.06, lerp(0.42, 0.25, k), 0.78, 5.15, 36)),
        cut(0.28, 0.55, (k, u, t, i) => E(i.pos.x, 1.48 + i.pos.y * 0.45, 0.08, -0.3, 0.12, 3.45, 31)),
        cut(0.55, 0.78, (k, u, t, i) => E(i.pos.x, 1.32, 0.2, 0.12, 0.24, 3.3, 31)),
        cut(0.78, 1, (k, u, t, i) => E(i.pos.x, 1.36, 0.18, -0.18, 0.05, 4.1, 33)),
      ],
    },
    {
      id: 'wide-room',
      name: 'Wide Room',
      desc: 'Slow wide studio views with a gentle side-to-side crane.',
      window: [0, 0.88],
      music: { rootMul: 0.5, stepMul: 1.35, kickMul: 1.6, wave: 'sine' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.42, (k, u, t, i) => E(lerp(0.15, 0.55, easeInOut(k)), 1.32, 0.02, lerp(-0.45, 0.5, easeInOut(k)), 0.95, 7.1, 37)),
        cut(0.42, 0.76, (k, u, t, i) => E(0.72, 1.55, -0.05, 0.35, 0.55, 6.6, 37)),
        cut(0.76, 1, (k, u, t, i) => E(0.35, 1.35, 0.05, lerp(-0.3, 0.25, k), 0.72, 7.2, 37)),
      ],
    },
  ],
  blitz: [
    {
      id: 'neon-run',
      name: 'Neon Run',
      desc: 'The hero sprints the neon grid and leaps into the portal.',
      window: [0, 0.76],
      music: { rootMul: 1, stepMul: 1, kickMul: 1, wave: 'sawtooth' },
      fx: { kind: 'spark', origin: [1.4, 1.7, -0.95], spread: 1.9 },
      cuts: [
        cut(0, 0.2, (k, u, t, i) => E(i.pos.x, 1.36, i.pos.z, 0.16, 0.08, 3.2, 31)),
        cut(0.2, 0.52, (k, u, t, i) => E(i.pos.x, 1.16, 0.2, lerp(-0.1, 0.35, k), 0.5, 4.5, 35)),
        cut(0.52, 0.76, (k, u, t, i) => E(i.pos.x, 1.4 + i.pos.y * 0.3, i.pos.z, 0.4, 0.7, 5.1, 37)),
        cut(0.76, 1, (k, u, t, i) => E(1.4, 1.72, -0.95, -0.5, 0.22, 3.4, 33)),
      ],
    },
    {
      id: 'portal-rush',
      name: 'Portal Rush',
      desc: 'A fast cut run straight into the portal and back out.',
      window: [0.44, 0.94],
      music: { rootMul: 1.5, stepMul: 0.7, kickMul: 0.8, wave: 'square' },
      fx: { kind: 'spark', origin: [1.4, 1.7, -1.0], spread: 2.2 },
      cuts: [
        cut(0, 0.25, (k, u, t, i) => E(0.9, 1.35, -0.3, 0.3, 0.55, 5.3, 36)),
        cut(0.25, 0.5, (k, u, t, i) => E(i.pos.x, 1.35 + i.pos.y * 0.35, i.pos.z, 0.45, 0.28, 4.5, 36)),
        cut(0.5, 0.74, (k, u, t, i) => E(1.4, 1.7, -1.0, 0.35, 0.2, 3.1, 31)),
        cut(0.74, 1, (k, u, t, i) => E(i.pos.x, 1.34, i.pos.z, 0.16, 0.1, 3.25, 31)),
      ],
    },
    {
      id: 'neon-wide',
      name: 'Wide Neon',
      desc: 'Wide, slow views of the grid, the portal and the floating cubes.',
      window: [0.05, 0.86],
      music: { rootMul: 0.5, stepMul: 1.3, kickMul: 1.55, wave: 'sawtooth' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.48, (k, u, t, i) => E(0.25, 1.35, -0.1, lerp(-0.6, 0.65, easeInOut(k)), 1.05, 7.6, 39)),
        cut(0.48, 1, (k, u, t, i) => E(0.55, 1.5, -0.45, 0.35, 0.85, 7.8, 39)),
      ],
    },
  ],
  blitzlabs: [
    {
      id: 'puzzle-room',
      name: 'Puzzle Room',
      desc: 'The scientist pushes three buttons and the cubes line up.',
      window: [0, 0.9],
      music: { rootMul: 1, stepMul: 1, kickMul: 1, wave: 'square' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.2, (k, u, t, i) => E(i.pos.x, 1.46, i.pos.z, 0.16, 0.04, 3.25, 31)),
        cut(0.2, 0.44, (k, u, t, i) => E(-0.45, 1.2, 0.15, 0.3, 0.55, 4.4, 35)),
        cut(0.44, 0.64, (k, u, t, i) => E(0, 1.15, 0.02, 0.12, 0.52, 3.0, 33)),
        cut(0.64, 0.84, (k, u, t, i) => E(i.pos.x, 1.32 + i.pos.y, 0.15, 0.3, 0.55, 4.7, 36)),
        cut(0.84, 1, (k, u, t, i) => E(i.pos.x, 1.36, 0.2, 0.15, 0.32, 3.8, 34)),
      ],
    },
    {
      id: 'button-rush',
      name: 'Button Rush',
      desc: 'Close-up rush on the buttons, the cubes and the solved beam.',
      window: [0.2, 0.92],
      music: { rootMul: 1.5, stepMul: 0.68, kickMul: 0.78, wave: 'square' },
      fx: { kind: 'spark', origin: [0, 1.55, 0], spread: 1.7 },
      cuts: [
        cut(0, 0.26, (k, u, t, i) => E(-0.85, 1.12, 0.3, 0.32, 0.38, 3.0, 32)),
        cut(0.26, 0.5, (k, u, t, i) => E(0, 0.98, 0.05, 0.24, 0.42, 2.7, 33)),
        cut(0.5, 0.72, (k, u, t, i) => E(0, 1.5, 0.0, -0.15, 0.32, 3.0, 33)),
        cut(0.72, 1, (k, u, t, i) => E(i.pos.x, 1.45, 0.2, 0.4, 0.6, 4.6, 36)),
      ],
    },
    {
      id: 'lab-wide',
      name: 'Lab Wide',
      desc: 'Slow wide views of the puzzle table, lamp and whole room.',
      window: [0.05, 0.88],
      music: { rootMul: 0.5, stepMul: 1.3, kickMul: 1.55, wave: 'square' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.5, (k, u, t, i) => E(-0.2, 1.25, 0.05, lerp(0.15, 0.5, k), 0.72, 6.6, 39)),
        cut(0.5, 1, (k, u, t, i) => E(-0.1, 1.3, 0.1, lerp(-0.25, -0.5, k), 1.0, 6.9, 39)),
      ],
    },
  ],
  historycaps: [
    {
      id: 'sepia-archive',
      name: 'Sepia Archive',
      desc: 'The explorer lifts his hat, the globe turns and the crown appears.',
      window: [0, 0.9],
      music: { rootMul: 1, stepMul: 1, kickMul: 1, wave: 'sine' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.18, (k, u, t, i) => E(i.pos.x, 1.5, i.pos.z, 0.2, 0.05, 3.35, 31)),
        cut(0.18, 0.48, (k, u, t, i) => E(0.1, 1.42, 0.05, 0.28, 0.52, 4.7, 35)),
        cut(0.48, 0.72, (k, u, t, i) => E(0.75, 1.72, -0.15, -0.12, 0.2, 3.15, 33)),
        cut(0.72, 0.86, (k, u, t, i) => E(0.05 + i.pos.x * 0.4, 1.46, 0.05, 0.3, 0.6, 5.3, 37)),
        cut(0.86, 1, (k, u, t, i) => E(0.02 + i.pos.x * 0.35, 1.46, 0.05, 0.28, 0.6, 5.1, 36)),
      ],
    },
    {
      id: 'globe-close',
      name: 'Globe Close-Up',
      desc: 'Tight cuts on the turning globe, the crown and the dust in the lamp light.',
      window: [0.4, 0.94],
      music: { rootMul: 1.5, stepMul: 1.06, kickMul: 1.3, wave: 'sine' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.32, (k, u, t, i) => E(0.55, 1.95, -0.25, 0.12, 0.15, 2.85, 31)),
        cut(0.32, 0.62, (k, u, t, i) => E(1.08, 1.55, 0.05, -0.25, 0.18, 2.95, 31)),
        cut(0.62, 1, (k, u, t, i) => E(0.45, 1.48, 0.0, 0.3, 0.55, 5.1, 36)),
      ],
    },
    {
      id: 'museum-wide',
      name: 'Wide Museum',
      desc: 'Slow wide views of the archive columns, globe and explorer.',
      window: [0.05, 0.9],
      music: { rootMul: 0.5, stepMul: 1.35, kickMul: 1.6, wave: 'sine' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.4, (k, u, t, i) => E(0.05, 1.75, -0.3, lerp(-0.5, 0.6, easeInOut(k)), 0.85, 7.2, 40)),
        cut(0.4, 0.75, (k, u, t, i) => E(0.4, 1.8, -0.35, 0.25, 0.75, 7.4, 39)),
        cut(0.75, 1, (k, u, t, i) => E(0.05, 1.6, -0.2, 0.2, 0.9, 7.0, 39)),
      ],
    },
  ],
  weretheywrong: [
    {
      id: 'verdict-chamber',
      name: 'Verdict Chamber',
      desc: 'Two sides argue at the table while the balance swings and the gavel falls.',
      window: [0, 0.9],
      music: { rootMul: 1, stepMul: 1, kickMul: 1, wave: 'triangle' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.18, (k, u, t, i) => E(0.05, 1.95, -0.6, 0.25, 0.5, 7.0, 42)),
        cut(0.18, 0.44, (k, u, t, i) => E(0, 1.32, 0.3, 0.18, 0.42, 6.6, 36)),
        cut(0.44, 0.64, (k, u, t, i) => E(1.32, 1.36, 0.16, 0.14, 0.28, 3.05, 32)),
        cut(0.64, 0.86, (k, u, t, i) => E(0, 1.34, 0.3, lerp(0.25, 0.05, k), 0.55, 7.0, 37)),
        cut(0.86, 1, (k, u, t, i) => E(0, 1.32, 0.3, 0.16, 0.46, 6.2, 36)),
      ],
    },
    {
      id: 'gavel-verdict',
      name: 'Gavel Verdict',
      desc: 'Close-up verdict: the gavel bangs twice and the scale settles.',
      window: [0.36, 0.9],
      music: { rootMul: 1.5, stepMul: 0.8, kickMul: 0.75, wave: 'triangle' },
      fx: { kind: 'spark', origin: [1.32, 1.2, 0.16], spread: 1.05 },
      cuts: [
        cut(0, 0.3, (k, u, t, i) => E(0.05, 1.85, -0.55, 0.2, 0.35, 4.9, 36)),
        cut(0.3, 0.62, (k, u, t, i) => E(1.32, 1.34, 0.16, 0.1, 0.22, 2.9, 31)),
        cut(0.62, 1, (k, u, t, i) => E(0, 1.34, 0.3, 0.18, 0.38, 5.4, 35)),
      ],
    },
    {
      id: 'court-wide',
      name: 'Wide Court',
      desc: 'Wide, slow courtroom shots of both sides, the cake and the gavel.',
      window: [0.05, 0.92],
      music: { rootMul: 0.5, stepMul: 1.35, kickMul: 1.55, wave: 'triangle' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.45, (k, u, t, i) => E(0, 1.45, 0.1, lerp(-0.7, 0.75, easeInOut(k)), 0.85, 8.0, 41)),
        cut(0.45, 1, (k, u, t, i) => E(0.1, 1.38, 0.0, 0.25, 0.72, 7.6, 39)),
      ],
    },
  ],
  bloxtales: [
    {
      id: 'walk-in',
      name: 'Cinematic Walk-In',
      desc: 'Close-up wave, a tracking walk to the house and the door opening.',
      window: [0, 0.58],
      music: { rootMul: 1, stepMul: 1.35, kickMul: 1.4, wave: 'triangle' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.28, (k, u, t, i) => E(i.pos.x, 1.95, i.pos.z, 0.2, 0.04, 3.25, 30)),
        cut(0.28, 0.68, (k, u, t, i) => E(lerp(-0.1, i.pos.x, 0.7), 1.45, 0.1, lerp(0.3, -0.25, k), 0.55, 6.1, 38)),
        cut(0.68, 1, (k, u, t, i) => E(1.15, 1.6, -0.25, 0.15, 0.55, 5.8, 37)),
      ],
    },
    {
      id: 'chaos-burst',
      name: 'Chaos Burst',
      desc: 'The roof bounces, blocks burst out of the house and coins orbit.',
      window: [0.55, 0.84],
      music: { rootMul: 1, stepMul: 0.72, kickMul: 0.75, wave: 'square' },
      fx: { kind: 'spark', origin: [1.5, 1.5, -0.4], spread: 2.6 },
      cuts: [
        cut(0, 0.3, (k, u, t, i) => E(0.9, 1.5, 0.0, 0.35, 0.42, 5.6, 38)),
        cut(0.3, 0.58, (k, u, t, i) => E(i.pos.x, 1.55 + i.pos.y * 0.5, i.pos.z, -0.42, 0.32, 4.2, 36)),
        cut(0.58, 0.82, (k, u, t, i) => E(i.pos.x, 1.86 + i.pos.y, i.pos.z, 0.16, 0.04, 3.1, 30)),
        cut(0.82, 1, (k, u, t, i) => E(i.pos.x, 1.55, i.pos.z - 0.1, 0.28, 0.2, 4.2, 34)),
      ],
    },
    {
      id: 'wide-world',
      name: 'Wide Establishing',
      desc: 'Slow wide crane shots of the studded world and the blocky house.',
      window: [0.05, 0.86],
      music: { rootMul: 0.5, stepMul: 1.35, kickMul: 1.6, wave: 'square' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.4, (k, u, t, i) => E(lerp(0.45, 0.7, k), 1.6, -0.35, lerp(-0.6, -0.2, k), 1.15, 8.3, 40)),
        cut(0.4, 0.75, (k, u, t, i) => E(0.9, 1.6, -0.5, lerp(0.5, 0.15, k), 1.0, 8.4, 40)),
        cut(0.75, 1, (k, u, t, i) => E(0.35, 1.5, -0.3, 0.3, 1.15, 8.6, 40)),
      ],
    },
    {
      id: 'roblox-shorts',
      name: 'Roblox Shorts Engine',
      desc: 'The supplied Roblox engine: starter-rig avatars, real HD faces and Roblox outfits.',
      kind: 'roblox',
      mode: 'shorts',
      music: { rootMul: 1, stepMul: 1.15, kickMul: 1.3, wave: 'square' },
    },
    {
      id: 'starter-rigs',
      name: 'Starter Rigs HD',
      desc: 'Starter Rigs v1.2 + HD Faces showcase: three avatars, close-ups and a 10-beat finale.',
      kind: 'roblox',
      mode: 'starter',
      music: { rootMul: 0.75, stepMul: 1.25, kickMul: 1.4, wave: 'triangle' },
    },
  ],
  ahapop: [
    {
      id: 'pop-studio',
      name: 'Pop Studio',
      desc: 'The host waves, points at the bulb and the reveal goes wide.',
      window: [0, 0.92],
      music: { rootMul: 1, stepMul: 1, kickMul: 1, wave: 'triangle' },
      fx: { kind: 'dust' },
      cuts: [
        cut(0, 0.17, (k, u, t, i) => E(i.pos.x, 1.93, i.pos.z, 0.18, 0.03, 3.2, 30)),
        cut(0.17, 0.4, (k, u, t, i) => E(0.25, 1.45, 0.1, 0.22, 0.5, 6.4, 38)),
        cut(0.4, 0.58, (k, u, t, i) => E(1.12, 2.05, -0.2, -0.12, 0.2, 3.8, 35)),
        cut(0.58, 0.84, (k, u, t, i) => E(0.28, 1.55, 0.0, 0.18, 0.55, 7.2, 38)),
        cut(0.84, 1, (k, u, t, i) => E(0.35, 1.55, 0.0, 0.15, 0.42, 5.9, 36)),
      ],
    },
    {
      id: 'bulb-reveal',
      name: 'Bulb Reveal',
      desc: 'The giant bulb pops with a 3D "!", then confetti and hashtag fill the frame.',
      window: [0.44, 0.9],
      music: { rootMul: 1.12, stepMul: 0.7, kickMul: 0.78, wave: 'triangle' },
      fx: { kind: 'spark', origin: [1.12, 2.2, -0.3], spread: 2.0 },
      cuts: [
        cut(0, 0.24, (k, u, t, i) => E(1.12, 2.05, -0.2, -0.12, 0.2, 3.6, 34)),
        cut(0.24, 0.5, (k, u, t, i) => E(1.15, 2.35, -0.2, 0.25, 0.05, 3.9, 34)),
        cut(0.5, 0.78, (k, u, t, i) => E(0.28, 1.58, 0.0, 0.18, 0.52, 7.3, 38)),
        cut(0.78, 1, (k, u, t, i) => E(0.4, 1.6, 0.0, 0.2, 0.4, 6.1, 36)),
      ],
    },
    {
      id: 'host-takeover',
      name: 'Host Takeover',
      desc: 'Tight, bouncy shots on the host with confetti and a quick look at the bulb.',
      window: [0.02, 0.48],
      music: { rootMul: 1.26, stepMul: 0.65, kickMul: 0.75, wave: 'square' },
      fx: { kind: 'confetti' },
      cuts: [
        cut(0, 0.34, (k, u, t, i) => E(i.pos.x, 1.93, i.pos.z, 0.16, 0.02, 3.1, 30)),
        cut(0.34, 0.66, (k, u, t, i) => E(i.pos.x, 1.45, i.pos.z, -0.26, 0.38, 4.0, 34)),
        cut(0.66, 1, (k, u, t, i) => E(0.3, 1.55, 0.05, 0.2, 0.5, 6.8, 38)),
      ],
    },
    {
      id: 'lowpoly-videos',
      name: 'Low-Poly Videos',
      desc: 'The LOW-POLY-VIDEOS look: PS2-era low-poly world, pixel dither and a giant bulb.',
      kind: 'lowpoly',
      music: { rootMul: 1.19, stepMul: 1.1, kickMul: 1.2, wave: 'triangle' },
    },
  ],
};

export function preloadEngineAssets() {
  return preloadRobloxAssets();
}

export function getEngines(channelId) {
  return ENGINE_SETS[channelId] || [];
}

export function getEngine(channelId, engineId) {
  const list = getEngines(channelId);
  return list.find((e) => e.id === engineId) || null;
}

// ---------------------------------------------------------------- real 3D effect layers
function buildFx(kind, colors, scene, seed) {
  const rnd = makeRng(seed ^ 0x9e3779b9);
  const items = [];
  let update = () => {};

  if (kind === 'dust') {
    const geo = new THREE.SphereGeometry(0.022, 6, 5);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colors[0]), transparent: true, opacity: 0.42 });
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = false;
      m.position.set((rnd() - 0.5) * 5.2, 0.5 + rnd() * 3.2, -2.0 + rnd() * 3.2);
      scene.add(m);
      items.push({ m, x: m.position.x, y: m.position.y, z: m.position.z, ph: rnd() * TAU, sp: 0.35 + rnd() * 0.5, amp: 0.08 + rnd() * 0.12 });
    }
    update = (t) => {
      const glow = 0.32 + 0.18 * (0.5 + 0.5 * Math.sin(t * 3.4));
      mat.opacity = glow;
      for (const it of items) {
        it.m.position.set(it.x + Math.sin(t * it.sp * 0.7 + it.ph) * 0.16, it.y + Math.sin(t * it.sp + it.ph) * it.amp, it.z + Math.cos(t * it.sp * 0.6 + it.ph) * 0.12);
      }
    };
  } else if (kind === 'confetti') {
    const geo = new THREE.BoxGeometry(0.085, 0.024, 0.16);
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colors[i % colors.length]),
        emissive: new THREE.Color(colors[i % colors.length]),
        emissiveIntensity: 0.25,
        roughness: 0.42,
      });
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = false;
      m.position.set(0, 0, 0);
      scene.add(m);
      items.push({ m, x: (rnd() - 0.5) * 4.0, z: -1.2 + rnd() * 2.8, ph: rnd() * TAU, sp: 2.4 + rnd() * 3.4, fall: 0.7 + rnd() * 0.6, off: rnd() * 5 });
    }
    update = (t) => {
      for (const it of items) {
        const y = 4.9 - ((t * it.fall + it.off) % 5.2);
        it.m.position.set(it.x + Math.sin(t * it.sp * 0.6 + it.ph) * 0.22, y, it.z);
        it.m.rotation.set(t * it.sp + it.ph, t * it.sp * 0.6, it.ph);
      }
    };
  } else if (kind === 'spark') {
    // placed by the engine wrapper, which knows the origin and spread
    update = null;
  }
  return { update, items, isSpark: kind === 'spark' };
}

function buildSpark(engine, colors, scene, seed) {
  const rnd = makeRng(seed ^ 0x51ed270b);
  const origin = engine.fx.origin || [0, 1.6, 0];
  const spread = engine.fx.spread || 2.0;
  const geo = new THREE.OctahedronGeometry(0.085, 0);
  const items = [];
  for (let i = 0; i < 16; i++) {
    const col = colors[i % colors.length];
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(col),
      emissive: new THREE.Color(col),
      emissiveIntensity: 0.85,
      roughness: 0.35,
      metalness: 0.1,
    });
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = false;
    scene.add(m);
    items.push({
      m, mat,
      ang: (i / 16) * TAU + (rnd() - 0.5) * 0.7,
      reach: spread * (0.55 + rnd() * 0.55),
      lift: 0.7 + rnd() * 1.5,
      sp: 2.0 + rnd() * 3.5,
      sc: 0.65 + rnd() * 0.85,
      delay: rnd() * 0.08,
    });
  }
  return {
    update(t, u, beat) {
      const j = clamp((u - 0.04 - 0) / 0.85, 0, 1);
      const e = easeOut(j);
      for (const it of items) {
        const jj = clamp((u - 0.05 - it.delay) / 0.8, 0, 1);
        const ee = easeOut(jj);
        const r = it.reach * ee;
        it.m.position.set(
          origin[0] + Math.cos(it.ang) * r,
          origin[1] + Math.sin(it.ang * 1.7) * r * 0.42 + it.lift * ee - jj * jj * it.lift * 0.9,
          origin[2] + Math.sin(it.ang) * r * 0.65,
        );
        it.m.rotation.set(t * it.sp + it.ang, t * it.sp * 0.8, it.ang);
        it.m.scale.setScalar(it.sc * (0.25 + 0.75 * Math.min(1, jj * 5)) * (1 - 0.35 * clamp((u - 0.86) / 0.14, 0, 1)));
        it.mat.emissiveIntensity = 0.75 + 0.9 * beat;
      }
    },
  };
}

// ---------------------------------------------------------------- engine wrapper
function pickCut(cuts, u) {
  let c = cuts[cuts.length - 1];
  for (const item of cuts) {
    if (u < item.to) {
      c = item;
      break;
    }
  }
  const from = c.from ?? 0;
  const k = clamp((u - from) / Math.max(1e-4, c.to - from), 0, 1);
  return { c, k };
}

export function createEngineScene(channelId, engineId, seed, opts = {}) {
  const ch = CHANNELS[channelId];
  if (!ch) throw new Error(`Unknown channel: ${channelId}`);
  const engine = getEngine(channelId, engineId);
  if (!engine) throw new Error(`Unknown engine: ${engineId}`);
  if (engine.kind === 'lowpoly' || engine.kind === 'roblox') {
    const built = engine.kind === 'lowpoly'
      ? createLowPolyScene({ engine, seed, opts })
      : createRobloxScene({ engine, seed, opts });
    return {
      ...built,
      engine: engine.id,
      engineName: engine.name,
      engineDesc: engine.desc,
      theme: ch.theme,
      exposure: ch.exposure ?? 1.12,
    };
  }
  const base = createChannelScene(channelId, seed, opts);
  const camera = base.camera;
  const scene = base.scene;
  const track = TRACKS[channelId] || TRACKS.sticklabs;
  const colors = [ch.theme.accent, ch.theme.label || ch.theme.accent, ch.swatch?.[0], ch.swatch?.[1], '#fff7e6'].filter(Boolean);

  let fx;
  if (engine.fx?.kind === 'spark') fx = buildSpark(engine, colors, scene, seed);
  else {
    const built = buildFx(engine.fx?.kind, colors, scene, seed);
    fx = built.update ? { update: (t, u, beat) => built.update(t, u, beat) } : { update() {} };
  }

  const win = engine.window || [0, 1];
  const stepMul = engine.music?.stepMul || 1;
  const beatSpeed = 9.5 * stepMul;
  const shake = engine.shake || 0;

  function update(t, state) {
    const D = state.duration;
    // Long videos loop the staged action in 8 s beats, so the whole 60-90 s is filled with real
    // action and camera cuts instead of one stretched, frozen pose.
    const long = D > 10;
    const cycle = 8;
    const cs = long ? cycle : D;
    const lt = long ? t % cycle : t;
    const u = clamp(lt / cs, 0, 1);
    const baseU = clamp(win[0] + (win[1] - win[0]) * u, 0, 1);
    // 1) the channel's real staged action, sampled at this engine's own slice of its timeline
    base.update(baseU * cs, { duration: cs, story: state.story, seed: state.seed });
    // 2) this engine's own camera cut list, following the actor's track
    const pos = track(baseU);
    const { c, k } = pickCut(engine.cuts, u);
    const cam = c.cam(k, u, t, { D, pos, baseU });
    aim(camera, cam.tx, cam.ty, cam.tz, [cam.ox, cam.oy, cam.oz], cam.fov);
    if (shake) {
      camera.position.x += Math.sin(t * 31) * shake;
      camera.position.y += Math.cos(t * 27) * shake * 0.6;
    }
    // 3) engine effect layer, pulsing with this engine's beat
    const beat = 0.5 + 0.5 * Math.sin(t * beatSpeed * 2.0);
    fx.update(lt, u, beat);
  }

  return {
    ...base,
    scene,
    camera,
    update,
    engine: engine.id,
    engineName: engine.name,
    engineDesc: engine.desc,
    theme: ch.theme,
    exposure: base.exposure ?? ch.exposure ?? 1.12,
  };
}
