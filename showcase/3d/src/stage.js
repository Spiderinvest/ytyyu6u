// stage.js — one scene, shared by the playable page and the renderer.
//
// The page and the mp4 are the same picture: the renderer asks this file for the frame at 12.4 s and
// gets exactly what a person sees at 12.4 s in the browser. That is the only way the playable model and
// the film can stay one thing.

import * as THREE from 'three';
import { WORLD } from './config.js';
import { handWorld } from './stickman.js';
import { getHero } from './heroes.js';
import { buildStudio, contactShadow, STAGE } from './studio.js';
import { clipPose, shotAt, tinHeld, crateAt, actionPose, ACTION_DUR } from './motion.js';

// The three camera shots. Each one is an offset from an anchor near the middle of the set, plus how
// much the camera follows the figure: a wide shot barely follows, a close shot stays on the head.
export const SHOTS = {
  wide: { anchor: [0.60, 1.30, 0.10], offset: [-0.15, 0.30, 7.0], fov: 36, follow: 0.35, name: 'WIDE' },
  medium: { anchor: [0.70, 1.30, 0.10], offset: [0.0, 0.18, 4.2], fov: 34, follow: 0.70, name: 'MEDIUM' },
  close: { anchor: [0.75, 1.74, 0.10], offset: [-0.18, 0.0, 2.85], fov: 30, follow: 0.92, name: 'CLOSE' },
};
export const SHOT_ORDER = ['wide', 'medium', 'close'];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;

// one stable random number per stop-motion step, so a frame drawn twice is the same picture
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createStage(canvas, opts = {}) {
  const W = opts.width ?? WORLD.width;
  const H = opts.height ?? WORLD.height;
  // no MSAA: this box has no GPU and a 1080x1920 frame has to draw in well under a second. The edges
  // are softened by the lens blur-free look and by the stop-motion hold, so it does not read as jagged.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: opts.antialias ?? false, preserveDrawingBuffer: true, alpha: false });
  renderer.setPixelRatio(opts.pixelRatio ?? 1);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(new THREE.Color(WORLD.studio), 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 80);

  const set = buildStudio(scene, { studio: WORLD.studio, paper: WORLD.paper, lamp: WORLD.lamp });
  const hero = getHero(opts.hero ?? 'sticky');
  const model = hero.build();
  scene.add(model.root);
  const blob = { position: { set() {} }, scale: { setScalar() {} }, material: { opacity: 1 } };   // the lamp's real shadow is the only shadow

  const tinHome = new THREE.Vector3(STAGE.pedestal.x, STAGE.tin.y, STAGE.tin.z);
  const hand = new THREE.Vector3();

  const state = {
    shot: 'wide',
    orbit: { yaw: 0, pitch: 0, zoom: 1 },
    action: null,          // { name, t0, u }
    clipT: 0,
    mode: 'free',          // 'free' (buttons) or 'clip' (the 40 s cut)
    stopMotion: true,
  };

  // ---------------------------------------------------------------- pose
  function applyPose(p, t, mode) {
    // stop motion: sample the motion 14 times a second, hold it, then blend back toward smooth.
    // This is the hand in the picture, and it is the same for the buttons and for the film.
    let tt = t;
    if (state.stopMotion) {
      const step = 1 / WORLD.stopMotionFps;
      const held = Math.floor(t / step) * step;
      tt = lerp(t, held, WORLD.stopMotion);
    }
    const jitter = WORLD.jitter;
    const q = { ...p };
    if (jitter) {
      const n = Math.floor(t * WORLD.stopMotionFps);
      q.x += (hash(n) - 0.5) * 0.006 * jitter;
      q.z += (hash(n + 7) - 0.5) * 0.006 * jitter;
      q.headRoll += (hash(n + 3) - 0.5) * 0.03 * jitter;
      q.tilt += (hash(n + 11) - 0.5) * 0.012 * jitter;
      q.tailYaw += (hash(n + 19) - 0.5) * 0.12 * jitter;
      q.blink = Math.max(q.blink ?? 0, hash(n + 23) > 0.985 ? 0.9 : 0);
    }
    hero.pose(model, q);
    return q;
  }

  function updateTin(q, t) {
    if (!tinHeld(t)) {
      set.tin.position.copy(tinHome);
      set.tin.rotation.set(0, 0, 0);
      return;
    }
    handWorld(model, 'R', hand);
    // exactly on the hand, no easing: the tin must be the same spot at 33.6 s whenever that frame is
    // drawn, not a step of a lerp that depends on which frame came before it
    set.tin.position.copy(hand).add(V(0, 0.24, 0.04));
    set.tin.rotation.z = (q.headRoll ?? 0) - 0.16;
    set.tin.rotation.y = 0.4;
  }

  function updateCrate(t) {
    const c = crateAt(t);
    set.crate.position.set(c.x, 0, c.z);
    set.crate.rotation.y = c.moving ? Math.sin(t * 9) * 0.02 : 0;
  }

  // ---------------------------------------------------------------- camera
  function placeCamera(shot, p, t, dt = 0) {
    const s = SHOTS[shot] ?? SHOTS.wide;
    const fx = lerp(s.anchor[0], p.x, s.follow);
    const fy = s.anchor[1] + Math.max(0, p.y) * s.follow;
    const fz = lerp(s.anchor[2], p.z, s.follow * 0.7);
    const target = V(fx, fy, fz);
    const off = V(s.offset[0], s.offset[1], s.offset[2]);
    const d = off.length() * state.orbit.zoom;
    const yaw0 = Math.atan2(off.x, off.z);
    const pitch0 = Math.asin(off.y / off.length());
    const yaw = yaw0 + state.orbit.yaw;
    const pitch = clamp(pitch0 + state.orbit.pitch, -0.35, 0.75);
    // a hair of handheld drift, so the camera is never on a rail
    const drift = state.mode === 'clip' ? 1 : 0.6;
    const dx = Math.sin(t * 0.53 + 0.7) * 0.012 * drift;
    const dy = Math.cos(t * 0.41) * 0.010 * drift;
    camera.fov = s.fov;
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * d + dx,
      target.y + Math.sin(pitch) * d + dy,
      target.z + Math.cos(yaw) * Math.cos(pitch) * d,
    );
    camera.lookAt(target);
    camera.rotateZ(Math.sin(t * 0.37) * 0.0035 * drift);
    camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- frames
  function frameClip(t) {
    state.mode = 'clip';
    state.clipT = t;
    state.shot = shotAt(t);
    const q = applyPose(clipPose(t), t, 'clip');
    updateTin(q, t);
    updateCrate(t);
    blob.position.set(q.x, 0.006, q.z + 0.02);
    blob.scale.setScalar(1.0 - Math.min(0.5, Math.max(0, q.y) * 0.9));
    blob.material.opacity = 0.85 * (1 - Math.min(0.6, Math.max(0, q.y)));
    placeCamera(state.shot, q, t);
    renderer.render(scene, camera);
    return q;
  }

  function frameFree(t) {
    state.mode = 'free';
    const a = state.action;
    let p;
    if (a) {
      const dur = a.dur;
      const u = clamp((t - a.t0) / dur, 0, 1);
      p = actionPose(a.name, u, t);
      if (u >= 1) state.action = null;
    } else {
      p = actionPose('idle', 0, t);
    }
    const q = applyPose(p, t, 'free');
    set.tin.position.copy(tinHome);          // in the toy the tin stays on the box
    set.tin.rotation.set(0, 0, 0);
    const c = crateAt(0);
    set.crate.position.set(c.x, 0, c.z);
    set.crate.rotation.y = 0;
    blob.position.set(q.x, 0.006, q.z + 0.02);
    blob.scale.setScalar(1.0 - Math.min(0.5, Math.max(0, q.y) * 0.9));
    blob.material.opacity = 0.85 * (1 - Math.min(0.6, Math.max(0, q.y)));
    placeCamera(state.shot, q, t);
    renderer.render(scene, camera);
    return q;
  }

  return {
    renderer, scene, camera, model, set,
    W, H,
    state,
    resize(w, h, pixelRatio = 1) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    get shot() { return state.shot; },
    setShot(name) { if (SHOTS[name]) state.shot = name; return state.shot; },
    nextShot() { const i = SHOT_ORDER.indexOf(state.shot); state.shot = SHOT_ORDER[(i + 1) % 3]; return state.shot; },
    trigger(name, now) { state.action = { name, t0: now, dur: ACTION_DUR[name] ?? 2 }; },
    frame: frameFree,
    frameClip,
    // the renderer's entry point: the frame at t seconds of the cut
    at(t) { return frameClip(Math.max(0, Math.min(t, 41))); },
  };
}
