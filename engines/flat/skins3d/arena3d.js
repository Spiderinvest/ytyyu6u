// skins3d/arena3d.js — Blitzstudios in 3D: a dark prototype set with real depth — a lift shaft you look
// down, a mine cut through the ground, a board you can orbit. HUD and captions stay on the overlay.

import * as THREE from 'three';
import { txt, measureT, fitSize, rr, clamp, smooth, easeOut, rng } from '../draw2d.js';
import { C, flat, box, cyl, sphere, plane, shadow, stick, poseStick, stickFace, gridFloor, frameSubject, windUp } from './kit3d.js';

const A = { bg: C.night, ink: '#e9eef8', dim: C.dim, lime: C.lime, mag: C.mag, cyan: C.cyan, red: '#ff4d4d' };

function figure(world, x, z, o = {}) {
  const f = stick({ h: o.h ?? 2.9, color: '#f2f6ff', lw: 0.1 });
  f.position.set(x, o.y ?? 0, z); f.rotation.y = o.turn ?? 0; world.add(f);
  stickFace(f, o.face ?? 'smug', '#0a0c11');
  poseStick(f, { armL: 0.2, armR: 0.2 });
  return f;
}
function neon(w, h, d, color, x, y, z, world, intensity = 1.1) {
  const b = box(w, h, d, color, { emissive: color, emissiveIntensity: intensity });
  b.position.set(x, y, z); world.add(b); return b;
}

const arts = {
  // the lift: a shaft seen from inside, floor numbers sliding past
  elevator({ world, p, THREE }) {
    const floorN = p.counter ?? 1;
    const group = new THREE.Group(); world.add(group);
    // four walls, very dark, with the shaft falling away below the camera
    for (const [x, z, w, d] of [[-4, 0, 0.3, 22], [4, 0, 0.3, 22], [0, -4, 8, 0.3]]) {
      const wall = box(w, 26, d, '#10151d'); wall.position.set(x, 8, z); group.add(wall);
    }
    // the car we are standing in
    const car = new THREE.Group(); car.position.y = 0; group.add(car);
    const rail = neon(8, 0.12, 0.12, A.lime, 0, 3.6, 3.4, car, 1.4);
    const rail2 = neon(8, 0.12, 0.12, A.lime, 0, 0.05, 3.4, car, 1.4);
    // floor markers, scrolling as the lift moves
    const lines = [];
    for (let i = 0; i < 14; i++) {
      const l = box(7.6, 0.06, 0.06, i % 10 === 0 ? A.lime : '#2a3444', { emissive: i % 10 === 0 ? A.lime : '#000000', emissiveIntensity: i % 10 === 0 ? 0.9 : 0 });
      l.position.set(0, 20 - i * 1.55, -3.8); group.add(l); lines.push(l);
      // the number, as a small emissive card the overlay labels
      if (i % 5 === 0) {
        const n = box(0.9, 0.5, 0.02, '#0f141c'); n.position.set(-3.4, 20 - i * 1.55, -3.7); group.add(n);
        n.userData.num = floorN + 5 - i;
      }
    }
    world.userData.lines = lines;
    world.userData.shaft = group;
    figure(car, 0.2, 1.2, { h: 2.7, face: 'flat', turn: 0.1, y: 0.06 });
    // the button panel
    const panel = box(1.4, 3.4, 0.16, '#1a2130'); panel.position.set(3.35, 2.0, 0.6); panel.rotation.y = -0.6; world.add(panel);
    for (let i = 0; i < 8; i++) {
      const on = i === 5;
      const b = cyl(0.13, 0.13, 0.05, 12, on ? A.lime : '#2c3644', { emissive: on ? A.lime : '#000', emissiveIntensity: on ? 1.4 : 0 });
      b.rotation.x = Math.PI / 2; b.position.set(3.3, 3.2 - i * 0.36, 0.7); b.rotation.z = 0; world.add(b);
    }
  },
  // a cut through the ground, and a drill going down it
  mine({ world, p }) {
    for (let i = 0; i < 6; i++) {
      const b = box(30, 2.4, 30, i % 2 ? '#202b3a' : '#27364a'); b.position.y = -1.2 - i * 2.4; world.add(b);
      const edge = box(30.1, 0.05, 30.1, A.cyan, { emissive: A.cyan, emissiveIntensity: 0.35 }); edge.position.y = -2.4 - i * 2.4; world.add(edge);
    }
    const drill = new THREE.Group(); world.add(drill);
    const shaft = box(1.5, 6, 1.5, '#1c2431'); shaft.position.y = 3.2; drill.add(shaft);
    const bit = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 4), flat(A.lime, { emissive: A.lime, emissiveIntensity: 1.1 }));
    bit.rotation.x = Math.PI; bit.position.y = -0.5; drill.add(bit);
    world.userData.drill = drill;
    // gems in the rock
    const r = rng(7);
    for (let i = 0; i < 26; i++) {
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + r() * 0.1), flat(i % 5 === 0 ? A.cyan : A.lime, { emissive: i % 5 === 0 ? A.cyan : A.lime, emissiveIntensity: 0.9 }));
      g.position.set((r() - 0.5) * 9, -0.6 - r() * 9, (r() - 0.5) * 5); world.add(g);
    }
  },
  // the puzzle board, on a table you look across
  board({ world, p }) {
    gridFloor(world, '#20303f', 40, 1);
    const plat = box(9, 0.3, 9, '#141c27'); plat.position.y = -0.15; world.add(plat);
    const rim = neon(9.2, 0.06, 9.2, A.cyan, 0, 0.02, 0, world, 0.7);
    // the bug
    const bug = new THREE.Group(); bug.position.set(p.bugX ? (p.bugX - 540) / 70 : 1.4, 0.55, 0.6); world.add(bug);
    const body = sphere(0.62, A.mag, { emissive: A.mag, emissiveIntensity: 1.0 }); body.scale.set(1, 0.72, 1); bug.add(body);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const leg = cyl(0.045, 0.045, 0.8, 6, A.mag, { emissive: A.mag, emissiveIntensity: 0.8 });
      leg.position.set(s * 0.5, 0.1, -0.3 + i * 0.32); leg.rotation.z = s * 0.9; bug.add(leg);
    }
    world.userData.bug = bug;
    // towers
    const towers = p.towers ?? [[150, 1180, 120], [300, 1120, 150]];
    towers.forEach(([x, y, s]) => {
      const t = neon(s / 110, s / 110, s / 110, A.cyan, (x - 540) / 70, s / 220, (y - 1180) / 70 + 1.2, world, 0.9);
      t.userData.tower = 1;
    });
    // the path: a dashed line of little neon blocks from the first tower to the bug
    const path = new THREE.Group(); world.add(path);
    for (let i = 0; i < 12; i++) {
      const d = neon(0.16, 0.06, 0.16, A.lime, -3.2 + i * 0.42, 0.1, 2.2 - i * 0.12, path, 1.2);
      d.userData.path = i;
    }
    world.userData.path = path;
  },
  combo({ world, p }) {
    gridFloor(world, '#1d2735', 40, 1);
    const pegs = p.pegs ?? [[200, 520], [420, 640], [660, 540], [840, 700]];
    pegs.forEach(([x, y]) => {
      const c = cyl(0.16, 0.16, 1.2, 10, A.cyan, { emissive: A.cyan, emissiveIntensity: 0.9 });
      c.position.set((x - 540) / 110, 0.6, (y - 800) / 110); world.add(c);
    });
    const ball = sphere(0.42, A.lime, { emissive: A.lime, emissiveIntensity: 1.2 });
    world.add(ball); world.userData.ball = ball;
  },
  // floor 50: a street with the lights still on and nobody in it
  city({ world, p }) {
    gridFloor(world, '#121b25', 80, 2);
    // a dull slab of sky far behind the towers, so they are silhouettes and not holes in the frame
    const sky = box(120, 70, 0.4, '#16222f', { emissive: '#0e1822' }); sky.position.set(0, 22, -34); world.add(sky);
    const r = rng(31);
    for (let i = 0; i < 22; i++) {
      const w = 1.6 + r() * 2.2, d = 1.6 + r() * 2.4, h = 3 + r() * 13;
      const z = -4 - Math.floor(i / 6) * 7 - r() * 3;
      const x = -13 + (i % 6) * 5.2 + (r() - 0.5) * 1.4;
      const b = box(w, h, d, '#33465e', { emissive: '#0d1620' }); b.position.set(x, h / 2, z); world.add(b);
      const cap = box(w + 0.06, 0.06, d + 0.06, A.cyan, { emissive: A.cyan, emissiveIntensity: 0.5 }); cap.position.set(x, h + 0.02, z); world.add(cap);
      // a handful of windows still lit, at random heights
      const rows = Math.floor(h / 1.4);
      for (let k = 0; k < rows; k++) if (r() > 0.5) {
        const lit = r() > 0.5 ? A.cyan : A.lime;
        const win = box(0.5, 0.3, 0.04, lit, { emissive: lit, emissiveIntensity: 0.8 });
        win.position.set(x + (r() - 0.5) * (w - 0.8), 0.9 + k * 1.4, z + d / 2 + 0.03);
        world.add(win);
      }
    }
    // the street itself, wet and empty
    const road = box(60, 0.06, 26, '#0b1219'); road.position.set(0, 0.01, 6); world.add(road);
    for (let i = 0; i < 9; i++) { const d = box(1.8, 0.02, 0.16, '#243544'); d.position.set(-16 + i * 4, 0.04, 1.2); world.add(d); }
    // one lamp, on
    const post = cyl(0.06, 0.08, 5, 8, '#1b2431'); post.position.set(4.4, 2.5, 2.4); world.add(post);
    const bulb = box(0.5, 0.16, 0.16, '#ffe9a8', { emissive: '#ffd36b', emissiveIntensity: 1.6 }); bulb.position.set(4.4, 5, 2.4); world.add(bulb);
  },
  fail({ world, p }) {
    gridFloor(world, '#2a1a1e', 40, 1.5);
    const g = new THREE.Group(); world.add(g);
    // a big red X, in the air
    for (const s of [-1, 1]) { const b = neon(6, 0.5, 0.2, A.red, 0, 3.4, 0, g, 1.4); b.rotation.z = s * 0.6; }
    world.userData.x = g;
  },
  win({ world, p }) {
    gridFloor(world, '#1b2a1c', 40, 1.5);
    const r = rng(21), conf = [];
    for (let i = 0; i < 70; i++) {
      const c = box(0.14, 0.3, 0.14, [A.lime, A.mag, A.cyan][i % 3], { emissive: [A.lime, A.mag, A.cyan][i % 3], emissiveIntensity: 0.6 });
      c.position.set((r() - 0.5) * 16, r() * 14, (r() - 0.5) * 8); c.userData.spin = r() * 6; world.add(c); conf.push(c);
    }
    world.userData.conf = conf;
  },
  // the RPM prototype: a bike on a road that only exists ahead of it
  bike({ world, p, THREE }) {
    gridFloor(world, '#101821', 90, 2);
    const road = box(70, 0.06, 14, '#0b1219'); road.position.set(0, 0.01, 0); world.add(road);
    neon(70, 0.05, 0.1, A.cyan, 0, 0.03, -6.4, world, 0.5);
    neon(70, 0.05, 0.1, A.cyan, 0, 0.03, 6.4, world, 0.5);
    const dashes = [];
    for (let i = 0; i < 14; i++) {
      const d = box(2.4, 0.02, 0.18, '#2c3d4f'); d.position.set(-22 + i * 3.4, 0.05, 0); world.add(d); dashes.push(d);
    }
    world.userData.dashes = dashes;
    // the bike: two wheels, a frame, a rider — all boxes and rings
    const b = new THREE.Group(); b.position.set(0, 0, 0); world.add(b);
    const wheel = (x) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.15, 10, 24), flat('#141b25')));
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 22), flat(A.lime, { emissive: A.lime, emissiveIntensity: 1.3 })));
      for (let s = 0; s < 3; s++) { const sp = box(0.05, 0.62, 0.05, '#5d6e82'); sp.rotation.z = s * 1.05; g.add(sp); }
      g.position.set(x, 0.6, 0); b.add(g); return g;
    };
    world.userData.wheels = [wheel(-1.15), wheel(1.15)];
    const tank = box(1.0, 0.26, 0.34, A.mag, { emissive: A.mag, emissiveIntensity: 0.28 }); tank.position.set(0.05, 0.96, 0); b.add(tank);
    const seat = box(0.62, 0.14, 0.34, '#1b2431'); seat.position.set(-0.5, 1.12, 0); b.add(seat);
    const fork = box(0.1, 1.0, 0.1, '#8fa3bb'); fork.position.set(0.92, 0.92, 0); fork.rotation.z = -0.34; b.add(fork);
    const bars = box(0.1, 0.1, 0.86, '#8fa3bb'); bars.position.set(0.72, 1.5, 0); b.add(bars);
    const swing = box(0.9, 0.1, 0.1, '#8fa3bb'); swing.position.set(-0.65, 0.62, 0); b.add(swing);
    const pipe = box(0.9, 0.11, 0.11, '#6d7c90'); pipe.position.set(-0.55, 0.5, 0.22); b.add(pipe);
    const lamp = box(0.16, 0.2, 0.3, '#ffe9a8', { emissive: '#ffd36b', emissiveIntensity: 1.7 }); lamp.position.set(1.02, 1.18, 0); b.add(lamp);
    const rider = stick({ h: 1.55, color: '#f2f6ff', lw: 0.075 });
    rider.position.set(0.05, 0.5, 0.02); rider.rotation.y = 0.15; b.add(rider);
    stickFace(rider, 'smug', '#0a0c11');
    poseStick(rider, { armL: 1.0, armR: 1.0 });
    world.userData.bike = b;
    // speed streaks: neon dashes flying past
    const streaks = [];
    for (let i = 0; i < 26; i++) {
      const col = i % 4 ? A.cyan : A.lime;
      const s = box(0.06, 0.06, 1.6 + Math.random() * 2.4, col, { emissive: col, emissiveIntensity: 0.9 });
      s.position.set((Math.random() - 0.5) * 12, 0.3 + Math.random() * 3.4, -8 - Math.random() * 20);
      world.add(s); streaks.push(s);
    }
    world.userData.streaks = streaks;
  },
  hud({ world, p }) {
    gridFloor(world, '#1b2431', 40, 1.5);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 10, 48), flat(A.lime, { emissive: A.lime, emissiveIntensity: 1.2 }));
    ring.position.set(0, 4.4, 0); world.add(ring); world.userData.ring = ring;
  },
};

export default {
  name: 'arena3d',
  cap: { f: 'Inter', s: 58, c: '#e9eef8', on: A.lime, dim: 'rgba(233,238,248,0.5)', band: 'rgba(10,12,17,0.86)', weight: '900' },
  init({ THREE, scene, camera }) {
    scene.background = new THREE.Color(A.bg);
    // a small light that rides the camera, so a dark set is never black
    const camL = new THREE.PointLight(new THREE.Color('#cfe6ff'), 45, 44); camL.position.set(0, 0.5, 2.5); camera.add(camL); scene.add(camera);
    scene.fog = new THREE.Fog(new THREE.Color(A.bg), 16, 46);
    const k = new THREE.DirectionalLight(new THREE.Color('#dfe9ff'), 1.1); k.position.set(4, 9, 6); scene.add(k);
    const rim = new THREE.PointLight(new THREE.Color(A.cyan), 18, 30); rim.position.set(-6, 4, -4); scene.add(rim);
    const l = new THREE.PointLight(new THREE.Color(A.lime), 10, 22); l.position.set(3, 2.5, 4); scene.add(l);
    scene.add(new THREE.HemisphereLight(new THREE.Color('#2a3a52'), new THREE.Color('#070a0f'), 0.8));
  },
  build(c) { (arts[c.shot.art] ?? arts.hud)(c); },
  update(c) {
    const { t, k, camera, world, p } = c;
    const push = 1 + 0.05 * smooth(k);
    const s = { elevator: { h: 4.6, margin: 0.44, screenMid: 900 }, mine: { h: 4.8, margin: 0.5, screenMid: 880 }, board: { h: 4.4, margin: 0.55, screenMid: 900 }, combo: { h: 4.4, margin: 0.5, screenMid: 880 }, city: { h: 13, margin: 0.74, screenMid: 900 }, fail: { h: 6.0, margin: 0.5, screenMid: 880 }, win: { h: 9.0, margin: 0.62, screenMid: 880 }, hud: { h: 7.0, margin: 0.5, screenMid: 880 }, bike: { h: 3.3, margin: 0.46, screenMid: 930 } }[c.shot.art] ?? { h: 4.6, margin: 0.5, screenMid: 880 };
    frameSubject(camera, { h: s.h, margin: s.margin, screenMid: s.screenMid, zoom: p.zoom ?? 1, pushK: 0.06 * smooth(k), yaw: p.yaw ?? 0 });
    if (p.shake) { camera.position.x += Math.sin(t * 60) * 0.06 * (p.shake / 9); camera.position.y += Math.cos(t * 47) * 0.05 * (p.shake / 9); }
    const lines = world.userData.lines ?? [];
    const scroll = (p.speed ?? 1) * 1.1;
    lines.forEach((l, i) => { l.position.y = 20 - i * 1.55 - ((t * scroll * 1.4) % 1.55); });
    if (world.userData.drill) {
      // the drill lifts before it drives: a plunge with no wind-up is a slide, and a slide is not force
      const plunge = windUp((t * 1.15) % 1, { wind: 0.45, back: 0.5, over: 0.12 });
      world.userData.drill.position.y = -0.28 - (p.depth ?? 12) / 26 - 0.4 * plunge + Math.sin(t * 41) * 0.01;
    }
    if (world.userData.ball) {
      const tt = clamp((t - c.shot.t0) / Math.max(0.4, c.dur));
      world.userData.ball.position.set(-4 + tt * 8, 0.5 + Math.abs(Math.sin(tt * Math.PI * 3)) * 2.4, 1.2 - tt * 2.4);
    }
    if (world.userData.bug) world.userData.bug.rotation.y = Math.sin(t * 2) * 0.2;
    if (world.userData.x) {
      // the X lands rather than appearing: it grows into place from the cut
      const bang = clamp(windUp(clamp((t - c.shot.t0) / 0.45), { wind: 0.3, back: 0.4, over: 0.1 }), 0, 2);
      world.userData.x.scale.setScalar(0.55 + 0.45 * bang);
      world.userData.x.rotation.y = Math.sin(t * 3) * 0.1;
    }
    (world.userData.conf ?? []).forEach((c2, i) => { c2.position.y -= 0.012; c2.rotation.x += 0.03; c2.rotation.y += 0.02; if (c2.position.y < 0) c2.position.y = 14; });
    if (world.userData.ring) { world.userData.ring.rotation.z = t * 0.6; world.userData.ring.scale.setScalar(1 + 0.04 * Math.sin(t * 3)); }
    if (world.userData.bike) {
      const sp = p.speed ?? 1;
      (world.userData.wheels ?? []).forEach((w) => { w.rotation.z -= 0.06 * (0.4 + sp); });
      world.userData.bike.rotation.z = (p.lean ?? 0) * 0.12 + Math.sin(t * 2.2) * 0.014 * sp;
      world.userData.bike.position.y = Math.sin(t * 7) * 0.012 * sp;
      (world.userData.dashes ?? []).forEach((d) => { d.position.x = ((((d.position.x - 2 - t * 16 * sp) % 47) + 47) % 47) - 22; });
      (world.userData.streaks ?? []).forEach((s2, i) => {
        s2.position.z += (0.5 + sp) * 0.9;
        if (s2.position.z > 6) { s2.position.z = -28; s2.position.x = (Math.random() - 0.5) * 12; s2.position.y = 0.3 + Math.random() * 3.4; }
      });
    }
    const path = world.userData.path;
    if (path) path.children.forEach((d, i) => { d.visible = (Math.floor(t * 6) % 12) > i; });
  },
  overlay(ctx, c) {
    const p = c.p;
    ctx.save();
    txt(ctx, (c.S.channel || 'BLITZ').toUpperCase(), 62, 118, { f: 'Inter', s: 34, c: A.ink, weight: '900', track: 5 });
    ctx.fillStyle = A.lime; ctx.fillRect(62, 134, 46, 6);
    if (p.counter != null) {
      const w = 300, x = 1080 - 62 - w;
      ctx.fillStyle = 'rgba(20,26,36,0.92)'; rr(ctx, x, 78, w, 96, 48); ctx.fill();
      ctx.strokeStyle = 'rgba(184,255,60,0.35)'; ctx.lineWidth = 3; ctx.stroke();
      txt(ctx, (p.counterLabel ?? 'FLOOR').toUpperCase(), x + w / 2, 100, { f: 'Inter', s: 24, c: A.dim, a: 'center', weight: '800', track: 4 });
      txt(ctx, String(p.counter), x + w / 2, 142, { f: 'Inter', s: 52, c: A.lime, a: 'center', b: 'middle', weight: '900' });
    }
    if (p.objective) {
      const s = 30, w = measureT(ctx, p.objective, s, 'Inter', 0, '800') + 64;
      ctx.fillStyle = 'rgba(184,255,60,0.12)'; rr(ctx, 540 - w / 2, 250, w, 66, 33); ctx.fill();
      ctx.strokeStyle = 'rgba(184,255,60,0.4)'; ctx.lineWidth = 3; ctx.stroke();
      txt(ctx, p.objective, 540, 285, { f: 'Inter', s, c: A.lime, a: 'center', b: 'middle', weight: '800', track: 1 });
    }
    if (p.label && !p.num) txt(ctx, p.label, 540, 392, { f: 'Inter', s: 44, c: A.dim, a: 'center', weight: '800', track: 2 });
    // the big numbers this format lives on
    if (p.num) {
      const s = fitSize(ctx, String(p.num), 900, 240, 'Inter', '900');
      txt(ctx, String(p.num), 540, 880, { f: 'Inter', s, c: A.lime, a: 'center', b: 'middle', weight: '900', track: -8 });
      if (p.label) txt(ctx, p.label, 540, 1290, { f: 'Inter', s: 36, c: A.dim, a: 'center', weight: '800', track: 4 });
    }
    if (p.text && (c.shot.art === 'fail' || c.shot.art === 'win')) {
      const s = fitSize(ctx, p.text, 860, 168, 'Inter', '900'), w = measureT(ctx, p.text, s, 'Inter', -6, '900') + 70;
      ctx.fillStyle = 'rgba(10,12,17,0.88)'; rr(ctx, 540 - w / 2, 820 - s * 0.62, w, s * 1.24, 20); ctx.fill();
      txt(ctx, p.text, 540, 820, { f: 'Inter', s, c: c.shot.art === 'fail' ? A.red : A.lime, a: 'center', b: 'middle', weight: '900', track: -6 });
    }
    if (p.stat) {
      txt(ctx, p.statLabel ?? 'TIME', 540, 1010, { f: 'Inter', s: 34, c: A.dim, a: 'center', weight: '800', track: 6 });
      txt(ctx, p.stat, 540, 1090, { f: 'Inter', s: 96, c: A.ink, a: 'center', b: 'middle', weight: '900' });
    }
    if (p.body) txt(ctx, p.body, 540, 960, { f: 'Inter', s: 34, c: A.dim, a: 'center', weight: '700' });
    if (c.S.script.cta) txt(ctx, c.S.script.cta, 540, c.LY.capTop + 182, { f: 'Inter', s: 28, c: 'rgba(233,238,248,0.45)', a: 'center', weight: '800' });
    txt(ctx, c.S.script.handle ?? '', 62, c.LY.foot, { f: 'Inter', s: 30, c: A.dim, weight: '800', track: 3 });
    txt(ctx, c.S.script.run ?? c.S.script.ep ?? '', 1080 - 62, c.LY.foot, { f: 'Inter', s: 30, c: A.dim, a: 'right', weight: '800', track: 3 });
    ctx.restore();
  },
  frame(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.07; ctx.fillStyle = '#000';
    for (let y = 0; y < 1920; y += 6) ctx.fillRect(0, y, 1080, 3);
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(540, 960, 700, 540, 960, 1500);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.restore();
  },
};
