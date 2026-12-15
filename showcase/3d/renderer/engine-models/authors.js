// authors.js — builds the part specs for models that are missing from the engine packs.
// Every model is only a list of primitives (box, cylinder, cone, ball, sign). The engine
// adapter turns each part into the engine's own primitive helpers, so the model has the
// same style and scale as the rest of that engine.
//
// Spec coordinates are authored in the LOW-POLY-VIDEOS scale (a person is about 1.8 tall).
// For the Roblox engine the author scales the whole model to Roblox studs (a person is
// about 5.5 tall), so the model fits the Classic rigs and the world sets.

const S_ROBLOX = 2.6;

const box = (w, h, d, pos, color, o = {}) => ({ shape: 'box', w, h, d, pos, color, ...o });
const cyl = (rt, rb, h, pos, color, o = {}) => ({ shape: 'cyl', rt, rb, h, pos, color, ...o });
const ball = (r, pos, color, o = {}) => ({ shape: 'ball', r, pos, color, ...o });
const cone = (r, h, pos, color, o = {}) => ({ shape: 'cone', r, h, pos, color, ...o });
const sign = (text, w, h, pos, bg, fg, o = {}) => ({ shape: 'sign', text, w, h, pos, bg, fg, ...o });

function welcomeSign() {
  const parts = [
    cyl(0.09, 0.12, 2.5, [-1.7, 1.25, 0], '#5a4632', { seg: 10 }),
    cyl(0.09, 0.12, 2.5, [1.7, 1.25, 0], '#5a4632', { seg: 10 }),
    box(0.5, 0.22, 0.5, [-1.7, 0.11, 0], '#3f3226'),
    box(0.5, 0.22, 0.5, [1.7, 0.11, 0], '#3f3226'),
    box(6.3, 2.05, 0.2, [0, 3.25, 0], '#143f25', { id: 'boardFrame', rough: 0.7 }),
    box(6.45, 0.16, 0.28, [0, 4.31, 0], '#f2c230', { metal: 0.2, rough: 0.4 }),
    box(6.45, 0.16, 0.28, [0, 2.19, 0], '#f2c230', { metal: 0.2, rough: 0.4 }),
    sign('WELCOME\nTO OHIO', 5.8, 1.65, [0, 3.25, 0.13], '#1a5c34', '#f4f1e4', { id: 'board', emit: 0.18 }),
    ball(0.18, [-2.75, 3.25, 0.08], '#f2c230', { metal: 0.3 }),
    ball(0.18, [2.75, 3.25, 0.08], '#f2c230', { metal: 0.3 }),
    cyl(0.07, 0.07, 0.5, [-2.75, 3.25, 0.02], '#8d93a3', { rot: [Math.PI / 2, 0, 0] }),
    cyl(0.07, 0.07, 0.5, [2.75, 3.25, 0.02], '#8d93a3', { rot: [Math.PI / 2, 0, 0] }),
  ];
  return { label: 'Welcome sign (WELCOME TO OHIO)', parts };
}

function suitcase() {
  return {
    label: 'Suitcase',
    parts: [
      box(0.85, 1.05, 0.42, [0, 0.62, 0], '#b5733a', { id: 'case', rough: 0.55 }),
      box(0.87, 0.12, 0.44, [0, 0.2, 0], '#7a4a22'),
      box(0.87, 0.12, 0.44, [0, 1.08, 0], '#7a4a22'),
      box(0.12, 1.06, 0.45, [0, 0.62, 0], '#7a4a22'),
      box(0.42, 0.09, 0.1, [0, 1.26, 0], '#2b2b30', { id: 'handle' }),
      box(0.08, 0.22, 0.1, [-0.17, 1.16, 0], '#2b2b30'),
      box(0.08, 0.22, 0.1, [0.17, 1.16, 0], '#2b2b30'),
      cyl(0.07, 0.07, 0.12, [-0.3, 0.07, 0.18], '#22242c', { rot: [0, 0, Math.PI / 2], seg: 8 }),
      cyl(0.07, 0.07, 0.12, [0.3, 0.07, 0.18], '#22242c', { rot: [0, 0, Math.PI / 2], seg: 8 }),
      box(0.22, 0.2, 0.03, [0.24, 0.8, 0.23], '#f2c230'),
    ],
  };
}

function gasStation() {
  const parts = [
    // concrete apron and the old shop
    box(12, 0.16, 9, [0, 0.08, 0], '#9a958c', { id: 'apron', rough: 0.95 }),
    box(4.4, 3.1, 2.8, [-2.6, 1.63, -2.9], '#b8b0a0', { id: 'shop', rough: 0.85 }),
    box(4.8, 0.28, 3.2, [-2.6, 3.32, -2.9], '#6f6a62'),
    box(1.0, 2.1, 0.09, [-2.6, 1.1, -1.48], '#3a3d42', { id: 'door' }),
    box(1.26, 0.5, 0.07, [-2.6, 2.72, -1.46], '#f2c230'),
    sign('GAS', 1.1, 0.38, [-2.6, 2.72, -1.41], '#f2c230', '#22242c', { id: 'shopSign' }),
    box(0.95, 0.95, 0.07, [-1.2, 1.9, -1.48], '#3e6f86', { rough: 0.2, metal: 0.3 }),
    box(0.95, 0.95, 0.07, [-4.0, 1.9, -1.48], '#3e6f86', { rough: 0.2, metal: 0.3 }),
    // canopy: red stripe and faded white roof on four columns
    box(9.4, 0.48, 6.2, [0, 4.35, -0.2], '#d7d3c8', { id: 'canopy', rough: 0.8 }),
    box(9.5, 0.3, 6.3, [0, 4.05, -0.2], '#c43a2f'),
    sign('LAST GAS', 3.8, 0.72, [0, 4.78, -0.2], '#c43a2f', '#f4f1e4', { id: 'canopySign', rot: [-Math.PI / 2, 0, 0] }),
    cyl(0.14, 0.16, 4.0, [-4.0, 2.0, 2.2], '#8d93a3', { metal: 0.3, seg: 10 }),
    cyl(0.14, 0.16, 4.0, [4.0, 2.0, 2.2], '#8d93a3', { metal: 0.3, seg: 10 }),
    cyl(0.14, 0.16, 4.0, [-4.0, 2.0, -2.6], '#8d93a3', { metal: 0.3, seg: 10 }),
    cyl(0.14, 0.16, 4.0, [4.0, 2.0, -2.6], '#8d93a3', { metal: 0.3, seg: 10 }),
    // two old pumps, one leaning a little
    box(0.9, 1.55, 0.6, [1.5, 0.93, 0.8], '#c43a2f', { id: 'pump1', rot: [0, 0, 0.06], rough: 0.55 }),
    box(0.96, 0.25, 0.66, [1.5, 1.78, 0.8], '#d7d3c8', { rot: [0, 0, 0.06] }),
    box(0.5, 0.32, 0.07, [1.5, 1.36, 1.13], '#1d2a30', { rot: [0, 0, 0.06] }),
    cyl(0.045, 0.045, 1.2, [2.02, 1.0, 0.8], '#22242c', { id: 'hose1', seg: 8 }),
    box(0.9, 1.55, 0.6, [-0.7, 0.93, 0.8], '#c43a2f', { id: 'pump2', rot: [0, 0, -0.22], rough: 0.55 }),
    box(0.96, 0.25, 0.66, [-0.7, 1.78, 0.8], '#d7d3c8', { rot: [0, 0, -0.22] }),
    box(0.5, 0.32, 0.07, [-0.7, 1.36, 1.13], '#1d2a30', { rot: [0, 0, -0.22] }),
    // tall price sign
    cyl(0.1, 0.12, 3.3, [3.6, 1.65, -1.2], '#6f6a62', { seg: 8 }),
    box(2.2, 1.5, 0.16, [3.6, 3.75, -1.2], '#22242c', { id: 'priceBoard' }),
    sign('GAS\n$4.99', 1.95, 1.25, [3.6, 3.75, -1.1], '#22242c', '#ffd21f', { id: 'price' }),
  ];
  return { label: 'Abandoned gas station', parts };
}

function walkingToilet() {
  const parts = [
    // legs and shoes: the toilet walks
    cyl(0.1, 0.09, 0.62, [-0.36, 0.38, 0], '#eef1f4', { id: 'legL', seg: 10 }),
    cyl(0.1, 0.09, 0.62, [0.36, 0.38, 0], '#eef1f4', { id: 'legR', seg: 10 }),
    box(0.3, 0.14, 0.46, [-0.36, 0.07, 0.08], '#22242c', { id: 'footL' }),
    box(0.3, 0.14, 0.46, [0.36, 0.07, 0.08], '#22242c', { id: 'footR' }),
    // porcelain body: tank, bowl, seat, open lid, water
    box(1.22, 1.15, 0.82, [0, 1.2, -0.04], '#f4f6f8', { id: 'tank', rough: 0.35 }),
    box(1.3, 0.14, 0.9, [0, 1.82, -0.04], '#dfe6ec', { rough: 0.4 }),
    ball(0.62, [0, 1.82, 0.16], '#f4f6f8', { id: 'bowl', scale: [1.02, 0.62, 1.15], rough: 0.35 }),
    cyl(0.56, 0.56, 0.09, [0, 2.17, 0.16], '#e9eef2', { id: 'seat', seg: 20 }),
    cyl(0.4, 0.36, 0.06, [0, 2.21, 0.16], '#66c2df', { id: 'water', seg: 18, emit: 0.15 }),
    box(1.12, 0.11, 1.02, [0, 2.74, -0.62], '#f4f6f8', { id: 'lid', rot: [-1.18, 0, 0], rough: 0.35 }),
    cyl(0.09, 0.09, 0.75, [-0.6, 2.2, -0.42], '#cfd6dd', { rot: [0, 0, 0.12] }),
    cyl(0.09, 0.09, 0.75, [0.6, 2.2, -0.42], '#cfd6dd', { rot: [0, 0, -0.12] }),
    // face on the tank
    ball(0.17, [-0.28, 2.08, 0.48], '#ffffff', { id: 'eyeL', rough: 0.2 }),
    ball(0.17, [0.28, 2.08, 0.48], '#ffffff', { id: 'eyeR', rough: 0.2 }),
    ball(0.075, [-0.26, 2.06, 0.64], '#1c1c22', { id: 'pupilL' }),
    ball(0.075, [0.26, 2.06, 0.64], '#1c1c22', { id: 'pupilR' }),
    box(0.34, 0.07, 0.06, [-0.28, 2.36, 0.52], '#22242c', { rot: [0, 0, -0.28] }),
    box(0.34, 0.07, 0.06, [0.28, 2.36, 0.52], '#22242c', { rot: [0, 0, 0.28] }),
    box(0.42, 0.1, 0.07, [0, 1.72, 0.55], '#6b3b2a'),
    // arms and hands
    cyl(0.085, 0.075, 0.78, [-0.9, 1.62, 0.22], '#f4f6f8', { id: 'armL', rot: [0, 0, -0.85], rough: 0.4 }),
    cyl(0.085, 0.075, 0.78, [0.9, 1.62, 0.22], '#f4f6f8', { id: 'armR', rot: [0, 0, 0.85], rough: 0.4 }),
    ball(0.15, [-1.22, 1.34, 0.25], '#e0a982', { id: 'handL' }),
    ball(0.15, [1.22, 1.34, 0.25], '#e0a982', { id: 'handR' }),
    // cashier cap and name tag
    box(0.8, 0.13, 0.8, [0, 2.93, 0.05], '#c43a2f', { id: 'cap' }),
    box(0.62, 0.07, 0.4, [0, 2.87, 0.5], '#a82f27', { id: 'visor' }),
    box(0.78, 0.3, 0.05, [0, 1.36, 0.4], '#f2f2f2', { id: 'nameTag' }),
    sign('CASHIER', 0.72, 0.24, [0, 1.36, 0.44], '#f2f2f2', '#22242c', { id: 'nameText', size: 0.16 }),
  ];
  return { label: 'Giant walking toilet cashier', parts };
}

function townGate() {
  const parts = [
    box(0.95, 4.6, 0.95, [-2.9, 2.3, 0], '#8d93a3', { id: 'pillarL', rough: 0.8 }),
    box(0.95, 4.6, 0.95, [2.9, 2.3, 0], '#8d93a3', { id: 'pillarR', rough: 0.8 }),
    box(1.2, 0.35, 1.2, [-2.9, 0.18, 0], '#6f7586'),
    box(1.2, 0.35, 1.2, [2.9, 0.18, 0], '#6f7586'),
    box(1.2, 0.3, 1.2, [-2.9, 4.72, 0], '#6f7586'),
    box(1.2, 0.3, 1.2, [2.9, 4.72, 0], '#6f7586'),
    box(7.8, 1.0, 0.75, [0, 5.25, 0], '#a8563f', { id: 'arch', rough: 0.85 }),
    box(8.0, 0.22, 0.95, [0, 5.85, 0], '#6f6a62'),
    sign('BRAINROT TOWN\nNO EXIT', 6.6, 1.05, [0, 5.25, 0.42], '#18191f', '#ffd21f', { id: 'gateSign' }),
    // two steel gate leaves that meet in the middle
    box(2.55, 3.0, 0.16, [-1.35, 1.62, 0], '#2b2f38', { id: 'gateL', rough: 0.5, metal: 0.4 }),
    box(2.55, 3.0, 0.16, [1.35, 1.62, 0], '#2b2f38', { id: 'gateR', rough: 0.55, metal: 0.4 }),
    box(2.7, 0.18, 0.26, [-1.35, 3.13, 0], '#444a57', { id: 'gateBarL' }),
    box(2.7, 0.18, 0.26, [1.35, 3.13, 0], '#444a57', { id: 'gateBarR' }),
    box(2.6, 0.14, 0.22, [-1.35, 0.5, 0], '#444a57'),
    box(2.6, 0.14, 0.22, [1.35, 0.5, 0], '#444a57'),
    cone(0.13, 0.5, [-2.55, 3.45, 0], '#444a57', { seg: 6 }),
    cone(0.13, 0.5, [-0.15, 3.45, 0], '#444a57', { seg: 6 }),
    cone(0.13, 0.5, [0.15, 3.45, 0], '#444a57', { seg: 6 }),
    cone(0.13, 0.5, [2.55, 3.45, 0], '#444a57', { seg: 6 }),
    ball(0.2, [-2.9, 4.98, 0.52], '#ffd21f', { emit: 1.2 }),
    ball(0.2, [2.9, 4.98, 0.52], '#ffd21f', { emit: 1.2 }),
  ];
  return { label: 'Giant town gate (BRAINROT TOWN, NO EXIT)', parts };
}

function gps() {
  const parts = [
    box(1.05, 0.78, 0.14, [0, 0.45, 0], '#22242c', { id: 'gpsBody', rough: 0.35, metal: 0.3 }),
    box(0.92, 0.62, 0.04, [0, 0.48, 0.09], '#0d3b2e', { id: 'screenFrame', emit: 0.2 }),
    sign('DESTINATION:\nOHIO', 0.84, 0.54, [0, 0.48, 0.12], '#0d3b2e', '#7dffb2', { id: 'screen', emit: 0.9 }),
    box(0.3, 0.5, 0.14, [0, -0.05, -0.04], '#3a3d42', { id: 'mount', rot: [0.25, 0, 0] }),
    ball(0.17, [0, -0.32, -0.12], '#3a3d42', { id: 'cup', scale: [1, 0.6, 1] }),
    cone(0.11, 0.2, [0, 0.92, 0.02], '#ff5a4d', { id: 'pin', emit: 0.8 }),
    box(0.2, 0.2, 0.03, [0.42, 0.18, 0.1], '#8d93a3'),
    box(0.2, 0.2, 0.03, [-0.42, 0.18, 0.1], '#8d93a3'),
  ];
  return { label: 'GPS (DESTINATION: OHIO)', parts };
}

function dumpster() {
  return {
    label: 'Dumpster',
    parts: [
      box(2.5, 1.4, 1.55, [0, 0.92, 0], '#2f6b45', { id: 'body', rough: 0.65, metal: 0.25 }),
      box(2.62, 0.16, 1.67, [0, 1.66, 0], '#245236', { id: 'rim' }),
      box(2.56, 0.14, 1.66, [0, 1.86, -0.38], '#245236', { id: 'lid', rot: [0.62, 0, 0] }),
      box(0.18, 0.09, 0.5, [0, 2.06, 0.48], '#8d93a3', { id: 'lidHandle', rot: [0.62, 0, 0] }),
      box(0.16, 1.3, 0.1, [-0.85, 0.92, 0.8], '#245236'),
      box(0.16, 1.3, 0.1, [0, 0.92, 0.8], '#245236'),
      box(0.16, 1.3, 0.1, [0.85, 0.92, 0.8], '#245236'),
      box(2.6, 0.2, 0.16, [0, 0.38, 0.62], '#1f4430'),
      sign('TRASH', 1.1, 0.42, [0, 1.12, 0.82], '#1f4430', '#f4f1e4', { id: 'label' }),
      box(0.5, 0.35, 0.04, [-0.8, 0.72, 0.81], '#6b3b2a', { id: 'rust1' }),
      box(0.32, 0.22, 0.04, [0.72, 0.52, 0.81], '#6b3b2a', { id: 'rust2' }),
      cyl(0.17, 0.17, 0.12, [-0.9, 0.17, 0.55], '#17171a', { rot: [0, 0, Math.PI / 2], seg: 10 }),
      cyl(0.17, 0.17, 0.12, [0.9, 0.17, 0.55], '#17171a', { rot: [0, 0, Math.PI / 2], seg: 10 }),
      cyl(0.17, 0.17, 0.12, [-0.9, 0.17, -0.55], '#17171a', { rot: [0, 0, Math.PI / 2], seg: 10 }),
      cyl(0.17, 0.17, 0.12, [0.9, 0.17, -0.55], '#17171a', { rot: [0, 0, Math.PI / 2], seg: 10 }),
    ],
  };
}

function phone() {
  return {
    label: 'Phone',
    parts: [
      box(0.52, 1.0, 0.09, [0, 0.6, 0], '#22242c', { id: 'phoneBody', rough: 0.3, metal: 0.3 }),
      box(0.44, 0.8, 0.02, [0, 0.62, 0.055], '#5fb4ff', { id: 'screen', emit: 0.5 }),
      ball(0.045, [0, 0.12, 0.06], '#cfd4dc'),
      box(0.1, 0.08, 0.05, [0.14, 1.06, 0.03], '#cfd4dc'),
    ],
  };
}

// Generic builder for any other prop a story names. The parts come from a seeded choice
// of engine primitives, so it is always a real 3D model in the engine's style.
function generic(name) {
  let h = 7;
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const palette = ['#d8433b', '#2f7de8', '#2e9c6a', '#f2c230', '#8d5bd6', '#19b6a6', '#e39a2b'];
  const a = palette[h % palette.length], b = palette[(h + 3) % palette.length];
  const tall = 1.2 + ((h >> 3) % 5) * 0.18, w = 0.9 + ((h >> 5) % 4) * 0.22;
  return {
    label: `${name} (built model)`,
    parts: [
      box(w, tall, w, [0, tall / 2 + 0.12, 0], a, { id: 'body', rough: 0.6 }),
      box(w * 1.08, 0.14, w * 1.08, [0, tall + 0.16, 0], b, { id: 'top' }),
      ball(0.24, [0, tall + 0.42, 0], b, { id: 'ball' }),
      cyl(0.13, 0.16, 0.3, [-w / 2 + 0.13, 0.15, 0], '#3a3d42', { seg: 8 }),
      cyl(0.13, 0.16, 0.3, [w / 2 - 0.13, 0.15, 0], '#3a3d42', { seg: 8 }),
      sign(String(name).toUpperCase().slice(0, 12), w * 0.85, 0.3, [0, tall * 0.62, w / 2 + 0.02], '#22242c', '#f4f1e4', { id: 'label' }),
    ],
  };
}

const AUTHORS = {
  'welcome-sign': welcomeSign,
  suitcase,
  'gas-station': gasStation,
  'walking-toilet': walkingToilet,
  'town-gate': townGate,
  gps,
  dumpster,
  phone,
};

export function authorSpec(id, engineId) {
  const make = AUTHORS[id] || (() => generic(id));
  const raw = make();
  const S = engineId === 'roblox-shorts' ? S_ROBLOX : 1;
  const parts = raw.parts.map((p) => {
    const q = { ...p, pos: p.pos.map((v) => v * S) };
    if (p.shape === 'box') { q.w = p.w * S; q.h = p.h * S; q.d = p.d * S; }
    if (p.shape === 'cyl') { q.rt = p.rt * S; q.rb = p.rb * S; q.h = p.h * S; }
    if (p.shape === 'ball') { q.r = p.r * S; if (p.scale) q.scale = [...p.scale]; }
    if (p.shape === 'cone') { q.r = p.r * S; q.h = p.h * S; }
    if (p.shape === 'sign') {
      q.w = p.w * S; q.h = p.h * S;
      q.size = (p.size ?? 0.18) * S;
      if (p.rot) q.rot = p.rot;
    }
    return q;
  });
  return {
    id,
    label: raw.label,
    engine: engineId,
    source: 'built',
    parts,
  };
}
