// skins3d/stick3d.js — Sticklabs in 3D: 3D stick figures in a bright empty studio, one idea per shot.
// The figures are cylinders in real depth, so the camera can orbit them; the type and the speech
// bubbles are drawn on the overlay, anchored to the projected 3D positions.

import * as THREE from 'three';
import { txt, measure, measureT, fitSize, wrapText, rr, clamp, smooth, easeOut, rng } from '../draw2d.js';
import { C, flat, box, cyl, sphere, shadow, stick, poseStick, stickFace, studioLight, cardFloor, frameSubject, windUp } from './kit3d.js';

const K = { bg: C.white, ink: C.black, blue: C.blue, yellow: C.yellow, grey: '#8a8d95', paper: '#ffffff' };
let floor = null;

// the subject each art puts in the middle of the safe area: {h: height, margin: how much of the frame it fills}
const SUBJ = {
  title: { h: 3.6, w: 2.6, margin: 0.26, screenMid: 1158 },
  word: { h: 3.6, w: 2.6, margin: 0.26, screenMid: 1158 },
  stage: { h: 3.6, w: 6.6, margin: 0.46, screenMid: 838 },
  crowd: { h: 3.2, w: 5.4, margin: 0.5, screenMid: 862, cz: 1.0 },
  phone: { h: 4.8, w: 5.4, margin: 0.5, screenMid: 838 },
  chart: { h: 5.6, w: 6.4, margin: 0.52, screenMid: 850 },
  tower: { h: 7.4, w: 7.6, margin: 0.6, screenMid: 850 },
};

function groundLine(world, w = 18, color = K.ink, y = 0.05) {
  const l = box(w, 0.1, 0.1, color); l.position.set(0, y, 0); world.add(l);
  return l;
}
function figure(world, x, z, o = {}) {
  const h = o.h ?? 3.2;
  const f = stick({ h, color: o.color ?? K.ink, lw: 0.115 });
  f.position.set(x, 0, z);
  f.rotation.y = o.turn ?? 0;
  world.add(f);
  stickFace(f, o.face ?? 'flat');
  poseStick(f, { armL: o.armL ?? 0.16, armR: o.armR ?? 0.16, legL: o.legL ?? 0, legR: o.legR ?? 0 });
  const sh = shadow(0.42 * (h / 3.2), 0.22); sh.position.set(x, 0.012, z); world.add(sh);
  if (o.say) f.userData.sayAnchor = new THREE.Vector3(x, h + 0.25, z);
  return f;
}
function phoneBody(world, o = {}) {
  const g = new THREE.Group();
  g.position.set(o.x ?? 0, o.y ?? 2.5, o.z ?? 0); g.rotation.set(o.rx ?? -0.1, o.ry ?? -0.55, o.rz ?? 0.05);
  const body = box(1.9, 3.5, 0.14, K.ink); g.add(body);
  const screen = box(1.72, 3.3, 0.02, K.paper); screen.position.z = 0.085; g.add(screen);
  const notch = box(0.55, 0.1, 0.02, K.ink); notch.position.set(0, 1.56, 0.1); g.add(notch);
  world.add(g);
  return g;
}

const arts = {
  title({ world, p }) {
    groundLine(world, 16, K.ink);
    const f = figure(world, 0, 0, { h: 3.6, face: p.face ?? 'shock', turn: -0.18, armL: 0.5, armR: 0.5 });
    world.userData.fig = f;
    // the highlighter motif, as a strip of yellow on the studio floor
    const m = box(9.5, 0.05, 0.9, K.yellow); m.position.set(0, 0.09, -0.2); world.add(m);
  },
  stage({ world, p }) {
    groundLine(world, 16);
    const ps = p.people ?? [{ face: 'flat' }];
    ps.forEach((who, i) => {
      const n = ps.length, x = n === 1 ? 0 : -2.3 + (i * 4.6) / (n - 1);
      const f = figure(world, x, who.z ?? 0, { h: who.h ?? 3.5, face: who.face ?? 'flat', turn: who.turn ?? (i === 0 ? 0.26 : -0.26), say: who.say });
      f.userData.say = who.say ?? null;
    });
  },
  phone({ world, p, THREE }) {
    groundLine(world, 16);
    const ph = phoneBody(world, { x: 0.7, y: 2.55, ry: -0.5 });
    figure(world, -2.2, 1.0, { h: 3.3, face: 'shock', turn: 0.55 });
    (p.chat ?? []).forEach((m, i) => {
      const mine = i % 2 === 1;
      const cw = Math.min(1.25, 0.5 + m.length * 0.028);
      const b = box(cw, 0.36, 0.03, mine ? K.blue : '#dcd9d0');
      b.position.set(mine ? 0.28 : -0.3, 1.05 - i * 0.44, 0.1);
      b.userData.at = i;
      // the message itself, on a canvas texture across the bubble (the box alone is a blank pill)
      if (THREE) {
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
        const x = cv.getContext('2d');
        x.fillStyle = mine ? '#ffffff' : '#1b1b1b';
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = `600 ${Math.min(50, Math.floor(450 / Math.max(6, m.length * 0.5)))}px Inter, Archivo, sans-serif`;
        x.fillText(m, 256, 66);
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(cw * 0.94, cw * 0.94 * 0.25), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
        plane.position.z = 0.021; b.add(plane);
      }
      ph.add(b);
    });
    world.userData.phone = ph;
  },
  crowd({ world, p }) {
    groundLine(world, 22);
    const r = rng(11), rows = p.rows ?? 2, cols = p.cols ?? 5;
    const moods = ['flat', 'happy', 'shock', 'sad', 'smug'];
    for (let row = 0; row < rows; row++) for (let i = 0; i < cols; i++) {
      const x = -4.2 + (i * 8.4) / (cols - 1) + (row ? 0.8 : 0);
      const z = row * 2.0;
      figure(world, x, z, { h: 3.2 - row * 0.3, face: moods[(i + row) % 5], turn: (r() - 0.5) * 0.6 });
    }
  },
  chart({ world, p }) {
    groundLine(world, 20);
    const bars = p.bars ?? [90, 70, 45, 20, 4];
    bars.forEach((v, i) => {
      const b = box(1.0, 1, 1.0, i === bars.length - 1 ? '#e5484d' : K.blue);
      b.position.set(-3.0 + i * 1.5, 0.5, -1.4);
      b.userData.v = v; world.add(b);
      if (!world.userData.bars) world.userData.bars = [];
      world.userData.bars.push(b);
    });

  },
  tower({ world, p }) {
    groundLine(world, 20);
    const g = new THREE.Group(); g.position.set(0, 0, -1.4); world.add(g);
    for (let i = 0; i < 7; i++) { const b = box(1.7 - i * 0.16, 0.52, 1.0, K.ink); b.position.y = 0.26 + i * 0.64; g.add(b); }
    const mast = cyl(0.045, 0.045, 1.6, 8, K.ink); mast.position.y = 5.2; g.add(mast);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8 + i * 0.5, 0.045, 8, 40), flat(i < 2 ? K.blue : K.grey, { transparent: true, opacity: 0.85 }));
      ring.position.set(0, 5.5 + i * 0.42, 0); ring.rotation.x = Math.PI / 2;
      g.add(ring);
    }
    world.userData.rings = g.children.filter((o) => o.geometry?.type === 'TorusGeometry');
    figure(world, -2.4, 1.2, { h: 3.2, face: 'shock', turn: 0.7 });
  },
  word({ world, p }) {
    groundLine(world, 16);
    figure(world, 0, 0, { h: 3.6, face: 'smug', turn: -0.14, armL: 0.7, armR: 0.12 });
    const m = box(9.5, 0.05, 0.9, K.yellow); m.position.set(0, 0.09, -0.2); world.add(m);
  },
};

export default {
  name: 'stick3d',
  cap: { f: 'Archivo', s: 64, c: K.ink, on: K.ink, dim: 'rgba(27,29,33,0.34)', band: null, weight: '900' },
  init({ scene, world }) {
    studioLight(scene, { bg: K.bg, key: '#ffffff', fill: '#e8eeff', keyPos: [5, 10, 9], intensity: 1.45, fogNear: 30, fogFar: 80 });
    floor = cardFloor(world, K.bg, 120, true);
    floor.position.y = -0.002;
  },
  build(c) {
    (arts[c.shot.art] ?? arts.title)(c);
    c.world.add(floor);   // the studio floor is part of every shot
  },
  update(c) {
    const { t, k, world, camera, p } = c;
    const s = SUBJ[c.shot.art] ?? SUBJ.stage;
    frameSubject(camera, { h: s.h, w: s.w, margin: s.margin, screenMid: s.screenMid, cz: s.cz ?? 0, zoom: p.zoom ?? 1, pushK: 0.06 * smooth(k), yaw: (p.yaw ?? 0) + 0.02 * Math.sin(t * 0.5) });
    // idle life: every figure breathes, and the speaker leans in
    world.traverse((o) => {
      if (!o.userData?.parts) return;
      const ph = o.position.x * 0.6 + o.position.z;
      poseStick(o, { armL: 0.16 + Math.sin(t * 1.7 + ph) * 0.03, armR: 0.16 + Math.sin(t * 1.7 + ph + 0.6) * 0.03, headTilt: Math.sin(t * 1.3 + ph) * 0.035, lean: Math.sin(t * 1.9 + ph) * 0.012 });
      o.position.y = Math.abs(Math.sin(t * 1.7 + ph)) * 0.015;
    });
    if (world.userData.fig && p.face === 'smug') world.userData.fig.rotation.z = Math.sin(t * 0.9) * 0.02;
    const bars = world.userData.bars ?? [];
    bars.forEach((b, i) => {
      // a bar grows into place with a small wind-up and overshoot, so the chart reads as drawn
      const hh = Math.max(0.04, (b.userData.v / 100) * 5.2 * Math.max(0.02, windUp(clamp((t - c.shot.t0 - i * 0.05) / 0.42))));
      b.scale.y = hh; b.position.y = hh / 2;
    });
    if (world.userData.phone) world.userData.phone.rotation.y = -0.5 + Math.sin(t * 0.8) * 0.03;
    (world.userData.rings ?? []).forEach((r, i) => { r.scale.setScalar(1 + 0.07 * Math.sin(t * 2.4 + i * 1.1)); });
  },
  overlay(ctx, c) {
    const p = c.p;
    ctx.save();
    txt(ctx, (c.S.channel || 'STICKLABS').toUpperCase(), 62, 112, { f: 'Inter', s: 34, c: K.ink, weight: '900', track: 5 });
    ctx.fillStyle = K.ink; ctx.fillRect(62, 132, 74, 7);
    if (c.S.script.kicker) txt(ctx, c.S.script.kicker, 1018, 112, { f: 'Inter', s: 30, c: K.grey, a: 'right', weight: '700', track: 3 });
    // the question: big type in the top half, the figure standing under it
    if (p.text && (c.shot.art === 'title' || c.shot.art === 'word')) {
      const size = p.size ?? 110, maxW = 950;
      const lines = []; let cur = [];
      for (const w of p.text.toUpperCase().split(' ')) {
        const test = [...cur, w].join(' ');
        if (measure(ctx, test, size, 'Archivo', '900') > maxW && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w);
      }
      if (cur.length) lines.push(cur);
      const lh = size * 1.04, blockH = lines.length * lh, y0 = 1024 - blockH;
      lines.forEach((ln, i) => {
        const str = ln.join(' ');
        const s = fitSize(ctx, str, maxW, size, 'Archivo', '900');
        txt(ctx, str, 64, y0 + i * lh, { f: 'Archivo', s, c: K.ink, b: 'top', weight: '900', track: -3 });
      });
    }
    if (p.num != null) {
      const s = fitSize(ctx, String(p.num), 860, 260, 'Archivo', '900');
      txt(ctx, String(p.num), 540, 1090, { f: 'Archivo', s, c: K.ink, a: 'center', b: 'middle', weight: '900', track: -8 });
      if (p.label) txt(ctx, p.label, 540, 1270, { f: 'Inter', s: 34, c: K.grey, a: 'center', weight: '800', track: 4 });
    }
    // speech bubbles, anchored on the 3D figure's head
    c.world?.traverse((o) => {
      if (!o.userData?.sayAnchor || !o.userData.say) return;
      if (c.t < c.b.start + (c.b.said[0] ?? 0.2) - 0.05) return;
      const v = o.userData.sayAnchor.clone().project(c.camera);
      const w = 400, lines = wrapText(ctx, o.userData.say, w - 56, 40, 'Inter', '800');
      const sx = clamp((v.x * 0.5 + 0.5) * 1080, w / 2 + 40, 1080 - w / 2 - 40), sy = clamp((-v.y * 0.5 + 0.5) * 1920, 300, 1180);
      const h = lines.length * 50 + 44;
      const pop = clamp((c.t - (c.b.start + (c.b.said[0] ?? 0.2))) / 0.16);
      ctx.save();
      ctx.translate(sx, sy); ctx.scale(pop || 0.001, pop || 0.001);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = K.ink; ctx.lineWidth = 7;
      rr(ctx, -w / 2, -h - 34, w, h, 28); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, -35); ctx.lineTo(0, 4); ctx.lineTo(18, -35); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(-16, -42, 32, 12);
      lines.forEach((l, i) => txt(ctx, l, 0, -h - 34 + 20 + i * 50, { f: 'Inter', s: 40, c: K.ink, a: 'center', b: 'top', weight: '800' }));
      ctx.restore();
    });
    if (c.S.script.cta) txt(ctx, c.S.script.cta, 540, 1424, { f: 'Inter', s: 28, c: 'rgba(27,29,33,0.4)', a: 'center', weight: '800', track: 2 });
    txt(ctx, c.S.script.handle ?? '', 62, c.LY.foot, { f: 'Inter', s: 30, c: K.grey, weight: '800', track: 2 });
    txt(ctx, c.S.script.run ?? c.S.script.ep ?? '', 1018, c.LY.foot, { f: 'Inter', s: 30, c: K.grey, a: 'right', weight: '800', track: 2 });
    ctx.restore();
  },
  frame(ctx) {
    ctx.save();
    // a paper-white vignette, so the studio is not a flat field of white
    const g = ctx.createRadialGradient(540, 820, 520, 540, 900, 1350);
    g.addColorStop(0, 'rgba(247,245,239,0)'); g.addColorStop(1, 'rgba(232,230,223,0.7)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.restore();
  },
};
