// lowpoly-engine.js — the LOW-POLY-VIDEOS engine, ported to the browser.
//
// The supplied LOW-POLY-VIDEOS package runs on Remotion and Node, so its video pipeline cannot run
// in this page as-is. Its real Three.js look is ported here: the original kit (lowpoly-kit.js,
// copied unchanged from mini-engine/src/three/kit.js) builds the world, lights, props and person;
// it renders at 270x480 with NoToneMapping, then upscales with nearest neighbour and a 4x4 Bayer
// order dither to 720x1280, exactly as the package's renderer.js and style.md describe.
// Captions and the end card still come from the page overlay and the job's story line.

import * as THREE from 'three';
import { makeContext, rng } from './lowpoly-kit.js';

const OUT_W = 720;
const OUT_H = 1280;
const LP_W = 270;
const LP_H = 480;
const CYCLE = 9.6;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

let lp = null;
function getLP() {
  if (lp) return lp;
  const canvas = document.createElement('canvas');
  canvas.width = LP_W;
  canvas.height = LP_H;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(LP_W, LP_H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const dither = document.createElement('canvas');
  dither.width = LP_W;
  dither.height = LP_H;
  const dctx = dither.getContext('2d', { willReadFrequently: true });
  lp = { canvas, renderer, dither, dctx };
  return lp;
}

// 4x4 ordered dither, 40 levels per channel — the LOW-POLY-VIDEOS renderer.js BAYER shader, done on
// the 270x480 frame before the nearest-neighbour upscale.
function ditherFrame(dctx) {
  const img = dctx.getImageData(0, 0, LP_W, LP_H);
  const d = img.data;
  const L = 39;
  for (let y = 0; y < LP_H; y++) {
    for (let x = 0; x < LP_W; x++) {
      const p = (y * LP_W + x) * 4;
      const b = BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.47;
      for (let c = 0; c < 3; c++) {
        const v = Math.floor((d[p + c] / 255) * L + 0.5 + b) / L;
        d[p + c] = v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255);
      }
      d[p + 3] = 255;
    }
  }
  dctx.putImageData(img, 0, 0);
}

function buildScene(seed) {
  const g = getLP();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, LP_W / LP_H, 0.1, 6000);
  scene.add(camera);
  // makeContext needs the real renderer for PMREM environment lighting. It seeds its textures from
  // the shot id, so each render gets its own sky, grass and wood textures.
  const ctx = makeContext({
    renderer: g.renderer,
    scene,
    camera,
    W: LP_W,
    H: LP_H,
    shot: { id: `aha-pop-lowpoly-${seed & 0xffff}` },
    profile: 'retro',
  });
  const { tex, mat, G, P, cam, person, terrain, tufts, particles, add } = ctx;
  const r = rng((seed & 0xffffff) || 41);

  ctx.setLight('day', { focus: [0, 1.4, 0], shadowSpan: 15, env: 0.72 });

  const height = (x, z) => {
    const d = Math.hypot(x, z);
    return (Math.sin(x * 0.17 + z * 0.11) * 0.9 + Math.sin(x * 0.41 - z * 0.33) * 0.35) * smooth(12, 34, d) * 2.2;
  };

  terrain({ size: 130, seg: 42, height, texture: tex.grass(['#2f6a26', '#4f9134', '#84b94a']), repeat: 26 });
  tufts({
    count: 1300,
    spread: 42,
    height,
    avoid: (x, z) => Math.hypot(x, z) < 5.5,
    colors: ['#4f8a2a', '#7fb13a', '#3b6d22'],
  });

  // low-poly trees around the clearing, kept clear of the camera side
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2;
    const d = r.range(8, 30);
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (z > 3 && Math.abs(x) < 7) continue;
    const t = add(P.tree({ kind: r() > 0.72 ? 'pine' : 'oak', h: r.range(4.5, 8.5) }));
    t.position.set(x, height(x, z) - 0.15, z);
    t.rotation.y = r() * Math.PI * 2;
  }
  for (let i = 0; i < 10; i++) {
    const a = r() * Math.PI * 2;
    const d = r.range(5.5, 12);
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (z > 1 && Math.abs(x) < 3.5) continue;
    const b = add(r() > 0.5 ? P.bush({ s: r.range(0.8, 1.5) }) : P.rock({ s: r.range(0.35, 0.8) }));
    b.position.set(x, height(x, z), z);
  }

  // two low-poly houses on the hills behind
  const h1 = add(P.house({ wall: '#f4e8cd', roof: '#b54535', w: 5.2, d: 4, h: 2.8, door: '#2e6b3c', lit: true }));
  h1.position.set(-8.5, height(-8.5, -14), -14);
  h1.rotation.y = 0.42;
  const h2 = add(P.house({ wall: '#cfe4f2', roof: '#355c8f', w: 4.4, d: 3.6, h: 2.6, door: '#a05a2c' }));
  h2.position.set(9.5, height(9.5, -18), -18);
  h2.rotation.y = -0.5;

  // the AhaPop low-poly stage
  const stage = G.group([0, 0, 0]);
  add(stage);
  add(G.cyl(2.65, 2.85, 0.22, mat(tex.planks('#96613f', '#5f3b25'), { rough: 0.75 }), [0, 0.11, 0], 16));
  add(G.cyl(2.2, 2.2, 0.04, mat('#ff3d95', { rough: 0.6, emit: 0.15 }), [0, 0.23, 0], 16));
  const postM = mat('#ff3d95', { rough: 0.55, emit: 0.12 });
  add(G.box(0.24, 3.4, 0.24, postM, [-2.5, 1.95, -1.65]));
  add(G.box(0.24, 3.4, 0.24, postM, [2.5, 1.95, -1.65]));
  add(G.box(5.3, 0.26, 0.26, mat('#ffd93d', { rough: 0.5, emit: 0.16 }), [0, 3.72, -1.65]));
  const sign = add(P.sign({ text: 'AHA!', w: 3.1, h: 1.05, bg: '#ffd93d', fg: '#261c47', post: false, height: 4.25 }));
  sign.position.set(0, 0, -1.55);

  // giant low-poly light bulb with a real glow light
  const bulb = G.group([0, 0, 0]);
  add(bulb);
  const glassM = mat('#ffe14a', { emit: 0.7, rough: 0.14, coat: 0.9, emitColor: '#ffd21f' });
  const glass = add(G.ball(0.98, glassM, [0, 0, 0], 16));
  glass.position.set(0, 0, 0);
  const bulbBase = add(G.cyl(0.34, 0.48, 0.56, mat(tex.metal(['#5b6169', '#8d949d', '#c5cad0']), { metal: 0.65, rough: 0.32 }), [0, -0.95, 0], 10));
  const bulbBase2 = add(G.cyl(0.3, 0.36, 0.18, mat('#3e434a', { metal: 0.5, rough: 0.4 }), [0, -1.28, 0], 10));
  const filament = add(G.box(0.22, 0.42, 0.08, mat('#fff6c2', { emit: 2.6 }), [0, -0.18, 0.28]));
  bulb.add(glass, bulbBase, bulbBase2, filament);
  bulb.position.set(-0.15, 3.12, -0.85);
  const glow = new THREE.PointLight('#ffe08a', 16, 13, 1.8);
  glow.position.set(-0.15, 3.0, -0.5);
  add(glow);

  // low-poly host and sidekick
  const host = add(
    person({
      jacket: '#ff3d95',
      shirt: '#ffd93d',
      pants: '#2a2f52',
      shoes: '#f5f0df',
      skin: '#e8b58f',
      hair: '#2a1b1b',
      hairStyle: 'short',
    }),
  );
  host.position.set(0.95, 0.22, 0.2);
  host.rotation.y = -0.24;
  const side = add(
    person({
      jacket: '#2f7de8',
      shirt: '#fff3cf',
      pants: '#3a2b55',
      shoes: '#ffd93d',
      skin: '#c98b62',
      hair: '#1c1b22',
      hairStyle: 'long',
      pack: '#ffd93d',
    }),
  );
  side.position.set(-1.15, 0.22, 0.05);
  side.rotation.y = 0.3;

  // low-poly orbiting gems around the bulb
  const gems = [];
  for (let i = 0; i < 7; i++) {
    const col = i % 2 ? '#ffd93d' : '#ff6fb5';
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.17 + r() * 0.07, 0),
      mat(col, { emit: 0.45, rough: 0.25, coat: 0.6, emitColor: col }),
    );
    m.castShadow = true;
    add(m);
    gems.push({ m, rad: 1.5 + r() * 0.9, ph: r() * Math.PI * 2, y: 1.7 + r() * 2.4, sp: 0.5 + r() * 0.6 });
  }

  // drifting low-poly sparkles (real 3D particles from the kit)
  const sparkles = particles({
    count: 64,
    area: [7.5, 4.2, 5.5],
    center: [0, 2.9, -0.5],
    velocity: [0.22, 0.55, 0.08],
    color: '#ffe27a',
    size: 0.03,
    opacity: 0.85,
    additive: true,
  });

  // keep shadows light enough for a phone while still real
  scene.traverse((o) => {
    if (o.isLight && o.castShadow) {
      o.shadow.mapSize.set(1024, 1024);
      o.shadow.map?.dispose?.();
      o.shadow.map = null;
    }
  });

  let lastShot = -1;
  function update(t, state) {
    const D = (state && state.duration) || CYCLE;
    const long = D > 10.5;
    const tau = long ? t % CYCLE : (t / D) * CYCLE;
    const st = Math.floor(t * 12) / 12; // stop-motion pose clock
    const shot = tau < 2.4 ? 0 : tau < 4.8 ? 1 : tau < 7.2 ? 2 : 3;
    const k = clamp((tau - shot * 2.4) / 2.4, 0, 1);
    const p = smooth(0, 1, k);
    lastShot = shot;

    // world idle motion
    sign.position.y = Math.sin(st * 2.4) * 0.03;
    bulb.scale.setScalar(1 + Math.sin(st * 5) * 0.025);
    filament.material.emissiveIntensity = 2.2 + Math.sin(st * 9) * 0.8;
    glow.intensity = 14 + Math.sin(st * 5) * 3;

    // reset common poses
    let hostPose = { breathe: st, lookY: -0.04 };
    let sidePose = { breathe: st * 0.9, lookY: 0.16 };
    let hostY = 0.22;
    let sideY = 0.22;
    let camFrom;
    let camTo;
    let lookFrom;
    let lookTo;
    let fov = 38;

    if (shot === 0) {
      // establishing: host waves at the camera, low-poly world and bulb behind
      hostPose = {
        breathe: st,
        lookY: -0.05,
        armR: [0.02, 0, -2.15 - Math.sin(st * 9.5) * 0.3, -0.12],
        armL: [0.04, 0, 0.12],
      };
      sidePose = { breathe: st * 0.8, lookY: 0.3, armL: [0, 0, 0.5 + Math.sin(st * 2.2) * 0.08] };
      camFrom = [0.75, 1.72, 7.5];
      camTo = [0.45, 1.6, 6.3];
      lookFrom = [0.3, 1.52, -0.4];
      lookTo = [0.38, 1.55, -0.4];
      fov = 38;
    } else if (shot === 1) {
      // host points up at the giant bulb
      hostPose = {
        breathe: st,
        lookY: 0.34,
        armR: [-1.36, 0, -0.32, -0.16],
        armL: [0.08, 0, 0.2],
      };
      sidePose = { breathe: st, lookY: 0.28, armL: [0, 0, 2.1 + Math.sin(st * 7) * 0.14] };
      camFrom = [2.15, 1.28, 5.1];
      camTo = [1.75, 1.36, 4.35];
      lookFrom = [0.55, 1.8, -0.65];
      lookTo = [0.45, 1.95, -0.7];
      fov = 36;
      bulb.scale.setScalar(1.06 + Math.sin(st * 8) * 0.07 + p * 0.08);
      glow.intensity = 18 + p * 10;
    } else if (shot === 2) {
      // close-up on the bulb popping, host cheering
      const hop = Math.abs(Math.sin(st * 7)) * 0.16;
      hostY = 0.22 + hop;
      hostPose = {
        breathe: st,
        lookY: -0.1,
        armL: [0.05, 0, 2.25 + Math.sin(st * 9) * 0.22],
        armR: [0.05, 0, -2.25 - Math.sin(st * 9 + 1.1) * 0.22],
        crouch: 0.18,
      };
      sidePose = { breathe: st, lookY: 0.34, armR: [0, 0, -2.0 - Math.sin(st * 6) * 0.18] };
      camFrom = [-2.0, 2.95, 4.2];
      camTo = [-1.45, 2.6, 3.45];
      lookFrom = [0.05, 2.78, -0.7];
      lookTo = [0.02, 2.68, -0.75];
      fov = 40;
      bulb.scale.setScalar(1.16 + Math.sin(st * 12) * 0.04 + p * 0.12);
      glow.intensity = 26 + Math.sin(st * 12) * 4;
    } else {
      // finale: both cheer, wide crane with gems and sparkles
      hostY = 0.22 + Math.abs(Math.sin(st * 6.5)) * 0.12;
      sideY = 0.22 + Math.abs(Math.sin(st * 6.5 + 1.2)) * 0.12;
      hostPose = {
        breathe: st,
        lookY: 0.06,
        armL: [0.05, 0, 2.3 + Math.sin(st * 10) * 0.24],
        armR: [0.05, 0, -2.3 - Math.sin(st * 10 + 1.2) * 0.24],
        crouch: 0.12,
      };
      sidePose = {
        breathe: st,
        lookY: -0.08,
        armL: [0.05, 0, 2.15 + Math.sin(st * 10 + 0.6) * 0.2],
        armR: [0.05, 0, -2.15 - Math.sin(st * 10 + 1.8) * 0.2],
      };
      camFrom = [-3.4, 2.45, 7.6];
      camTo = [0.2, 1.9, 6.9];
      lookFrom = [0.0, 1.75, -0.5];
      lookTo = [0.0, 1.65, -0.5];
      fov = 40;
      bulb.scale.setScalar(1.08 + Math.sin(st * 7) * 0.05);
    }

    host.position.y = hostY;
    side.position.y = sideY;
    host.pose(hostPose);
    side.pose(sidePose);

    // orbiting low-poly gems
    for (const gm of gems) {
      const a = st * gm.sp + gm.ph;
      gm.m.position.set(Math.cos(a) * gm.rad, gm.y + Math.sin(st * 2.2 + gm.ph) * 0.18, -0.85 + Math.sin(a) * gm.rad * 0.6);
      gm.m.rotation.set(st * 1.3 + gm.ph, st * 1.8, 0);
    }

    // slow camera push per shot, hard cuts between shots
    camera.fov = fov;
    camera.position.set(
      camFrom[0] + (camTo[0] - camFrom[0]) * p,
      camFrom[1] + (camTo[1] - camFrom[1]) * p,
      camFrom[2] + (camTo[2] - camFrom[2]) * p,
    );
    camera.lookAt(
      lookFrom[0] + (lookTo[0] - lookFrom[0]) * p,
      lookFrom[1] + (lookTo[1] - lookFrom[1]) * p,
      lookFrom[2] + (lookTo[2] - lookFrom[2]) * p,
    );
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sparkles(st);
  }

  function customDraw({ outCtx }) {
    g.renderer.render(scene, camera);
    g.dctx.imageSmoothingEnabled = false;
    g.dctx.drawImage(g.canvas, 0, 0, LP_W, LP_H);
    ditherFrame(g.dctx);
    outCtx.save();
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(g.dither, 0, 0, OUT_W, OUT_H);
    outCtx.restore();
  }

  function dispose() {
    scene.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      try {
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          for (const k of ['map', 'alphaMap', 'emissiveMap']) {
            const t = m[k];
            if (t) {
              // shared textures (grass, wood, sky) are per-scene here; dispose them all
              t.dispose?.();
            }
          }
          m.dispose?.();
        }
      } catch {}
    });
    try {
      scene.environment?.dispose?.();
      if (scene.background?.isTexture) scene.background.dispose();
    } catch {}
    ctx.cleanup?.();
  }

  return {
    scene,
    camera,
    update,
    customDraw,
    dispose,
    exposure: 1.15,
    get shot() {
      return lastShot;
    },
  };
}

export function createLowPolyScene({ engine, seed }) {
  return buildScene(seed || 41);
}

export const LOWPOLY_CYCLE = CYCLE;
