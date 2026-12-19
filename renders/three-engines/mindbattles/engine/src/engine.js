// engine.js — wires the 3D arena, fighters, crowd, camera moves and overlay into one stage.
import * as THREE from 'three';
import { buildArena } from './arena.js';
import { createFighter, createCrowd, poseFighter } from './characters.js';
import { drawOverlay } from './overlay.js';

export const OUT_W = 1080;
export const OUT_H = 1920;
const GL_W = 384;
const GL_H = 683;

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const ease = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

export function beatAt(project, t) {
  return project.beats.find((b) => t >= b.start && t < b.end) || project.beats[project.beats.length - 1];
}

export function createShow(project, { canvas = null } = {}) {
  const outCanvas = canvas || document.createElement('canvas');
  outCanvas.width = OUT_W;
  outCanvas.height = OUT_H;
  const outCtx = outCanvas.getContext('2d', { alpha: false });
  const glCanvas = document.createElement('canvas');
  glCanvas.width = GL_W;
  glCanvas.height = GL_H;

  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(GL_W, GL_H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, GL_W / GL_H, 0.1, 120);
  const arena = buildArena(scene);

  const hero = createFighter('hero');
  const rival = createFighter('rival');
  scene.add(hero.root, rival.root);
  const crowd = createCrowd(260);
  scene.add(crowd.root);

  function setCamera(t, beat, p, reveal) {
    let dist = 9.6, height = 3.7, angle = 0.0, targetX = 0.0, targetY = 1.75, targetZ = 0.15, fov = 46;
    let shake = 0.0;
    const fx = beat?.fx || '';
    if (reveal) {
      dist = 10.8 + Math.sin(t * 0.22) * 0.5;
      height = 4.2 + Math.sin(t * 0.18) * 0.4;
      angle = Math.sin(t * 0.25) * 0.55;
      targetY = 2.0;
    } else {
      const c = beat.camera || {};
      dist = Number(c.dist ?? 9.6);
      height = Number(c.height ?? 3.7);
      angle = Number(c.angle ?? 0);
      targetX = Number(c.targetX ?? 0.0);
      targetY = Number(c.targetY ?? 1.75);
      targetZ = Number(c.targetZ ?? 0.15);
      fov = Number(c.fov ?? 46);
      const move = c.move || 'push';
      const e = ease(p);
      if (move === 'push') dist -= 1.5 * e;
      else if (move === 'pull') dist += 1.3 * e;
      else if (move === 'orbit') { angle += lerp(-0.55, 0.55, e); dist -= 0.4 * Math.sin(Math.PI * p); }
      else if (move === 'orbitR') { angle += lerp(0.55, -0.45, e); dist -= 0.3 * Math.sin(Math.PI * p); }
      else if (move === 'sweep') { angle += lerp(-0.55, 0.65, e); dist = lerp(dist + 1.0, dist - 0.9, e); }
      else if (move === 'crane') { height = lerp(height + 2.7, height - 0.6, e); dist = lerp(dist + 1.5, dist - 0.5, e); angle += lerp(-0.30, 0.24, e); }
      else if (move === 'crash') { dist = lerp(dist + 1.6, dist - 1.7, easeOut(clamp(p / 0.42, 0, 1))); height = lerp(height + 0.5, height - 0.6, easeOut(clamp(p / 0.42, 0, 1))); }
      else if (move === 'low') { height = Math.min(height, 1.55); dist = lerp(dist + 0.9, dist - 1.0, e); angle += lerp(0.34, -0.22, e); targetY = lerp(targetY + 0.15, targetY + 0.55, e); }
      else if (move === 'wide') { dist = lerp(dist + 1.4, dist + 0.5, e); angle += lerp(-0.28, 0.30, e); targetY += 0.25 * e; }
      else if (move === 'track') { dist = lerp(dist, dist - 0.9, e); angle += lerp(-0.20, 0.22, e); }
      // camera shake on impact beats
      if (fx === 'fire') {
        const hit = Math.exp(-Math.pow((p - 0.24) / 0.085, 2));
        shake = 0.42 * hit + 0.035 * clamp(p, 0, 1) * Math.sin(t * 31);
      } else if (fx === 'clash' || beat.leftAction === 'block') {
        const hit = Math.exp(-Math.pow((p - 0.44) / 0.08, 2));
        shake = 0.16 * hit;
      } else if (fx === 'spark') {
        shake = 0.02 * Math.sin(t * 22);
      }
    }
    // handheld drift
    const hx = Math.sin(t * 1.31 + 0.4) * 0.11 + Math.sin(t * 2.7) * 0.035;
    const hy = Math.sin(t * 1.73 + 1.2) * 0.075 + Math.sin(t * 3.1 + 0.5) * 0.022;
    const sx = shake * Math.sin(t * 57 + 1.1);
    const sy = shake * Math.cos(t * 63 + 0.3);
    const cx = targetX + Math.sin(angle) * dist + hx + sx;
    const cz = targetZ + Math.cos(angle) * dist;
    const cy = height + hy + sy;
    camera.position.set(cx, cy, cz);
    camera.lookAt(targetX + sx * 0.3, targetY + sy * 0.4, targetZ);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  function draw(t) {
    const rvStart = Number(project.reveal?.start ?? 1e9);
    const reveal = t >= rvStart;
    const beat = reveal
      ? { leftAction: 'victory', rightAction: 'fall', fx: '', camera: {} }
      : beatAt(project, t);
    const p = reveal ? 1 : clamp((t - beat.start) / Math.max(0.001, beat.end - beat.start), 0, 1);
    const idx = project.beats.indexOf(beat);

    // actors + crowd
    poseFighter(hero, beat.leftAction || 'idle', p, t, -1);
    poseFighter(rival, beat.rightAction || 'idle', p, t, 1);
    crowd.update(t, beat.rightAction || 'idle', p, 1);
    arena.update(t, beat, p, reveal);
    setCamera(t, beat, p, reveal);

    renderer.toneMappingExposure = reveal ? 1.0 : 1.16;
    renderer.render(scene, camera);

    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(glCanvas, 0, 0, OUT_W, OUT_H);
    drawOverlay(outCtx, project, t);
    return outCanvas;
  }

  function dispose() {
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
    renderer.dispose();
  }

  return { outCanvas, outCtx, renderer, scene, camera, draw, dispose, hero, rival, crowd, arena };
}
