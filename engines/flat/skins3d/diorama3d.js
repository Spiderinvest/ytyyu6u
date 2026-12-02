// skins3d/diorama3d.js — HistoryCaps in 3D: the story as a paper diorama. Every building, barrel and
// person is card standing in real depth, lit from one side, filmed with a long lens so it reads as a
// photographed model rather than a game. The newspaper type is printed on the overlay, in front.

import * as THREE from 'three';
import { txt, measure, measureT, fitSize, wrapText, rr, poly, clamp, smooth, easeOut, rng } from '../draw2d.js';
import { C, flat, box, cyl, sphere, plane, shadow, frameSubject, windUp, impact, pulseRing } from './kit3d.js';

const P = { paper: '#e9dfc9', card: '#d9caa8', card2: '#c9b892', ink: '#241f19', red: '#a8342a', cream: '#f6efdd', water: '#9dbcc6', wood: '#8a5a3b', dark: '#3a3128' };

// a person as a paper cut-out: a canvas silhouette on a standing card, so it keeps the drawn look in 3D
let personTex = null;
function personCard(THREE, { coat = P.ink, w = 1.1, h = 2.6 } = {}) {
  if (!personTex) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 300;
    const x = cv.getContext('2d');
    x.fillStyle = '#fff';
    x.beginPath(); x.arc(64, 52, 30, 0, 7); x.fill();                       // head
    x.beginPath(); x.moveTo(40, 84); x.quadraticCurveTo(64, 78, 88, 84);    // shoulders
    x.lineTo(94, 196); x.lineTo(70, 208); x.lineTo(66, 300); x.lineTo(56, 300);
    x.lineTo(52, 214); x.lineTo(22, 300); x.lineTo(12, 292); x.lineTo(34, 196); x.closePath(); x.fill();
    personTex = new THREE.CanvasTexture(cv);
    personTex.colorSpace = THREE.SRGBColorSpace;
  }
  const m = new THREE.MeshBasicMaterial({ map: personTex, color: new THREE.Color(coat), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); face.position.y = h / 2; g.add(face);
  const sh = shadow(w * 0.55, w * 0.3); g.add(sh);
  return g;
}

function building(THREE, { w = 3, h = 5, d = 2.4, color = P.card, roof = true, roofColor = P.red } = {}) {
  const g = new THREE.Group();
  const body = box(w, h, d, color); body.position.y = h / 2; g.add(body);
  // paper windows: small dark cards pressed onto the front face
  const cols = Math.max(1, Math.round(w / 1.1)), rows = Math.max(1, Math.round(h / 1.6));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const win = box(0.34, 0.5, 0.02, '#4a4033'); win.position.set(-w / 2 + (c + 0.5) * (w / cols), 0.9 + r * 1.5, d / 2 + 0.02); g.add(win);
  }
  if (roof) {
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.5, 4), flat(roofColor));
    rf.rotation.y = Math.PI / 4; rf.position.y = h + 0.74; g.add(rf);
  }
  const sh = shadow(w * 0.62, d * 0.62, '#3a2f22', 0.2); sh.position.set(0.12, 0.02, 0.1); g.add(sh);
  return g;
}

const arts = {
  street({ world, p }) {
    const line = p.buildings ?? [{ w: 3.2, h: 5.6, color: P.card }, { w: 2.6, h: 8.2, color: P.card2 }, { w: 3.8, h: 4.4, color: P.card }, { w: 2.8, h: 6.6, color: '#cdbb98' }];
    line.forEach((b, i) => {
      const g = building(THREE, b);
      g.position.set(-5.4 + i * 3.6, 0, -1.6 - (i % 2) * 1.2);
      g.rotation.y = (i % 2 ? 0.1 : -0.08);
      world.add(g);
    });
    world.add(pavement(THREE, p.wet));
    const people = p.people ?? [[-1.2, 1.4], [1.6, 1.0]];
    people.forEach(([x, z], i) => {
      const c = personCard(THREE, { w: 1.0, h: 2.5, coat: i ? P.dark : P.ink });
      c.position.set(x, 0, z); c.rotation.y = i ? -0.2 : 0.24; world.add(c);
    });
    if (p.lamp) world.add(lamp(THREE, 3.4, 1.2));
  },
  // the flood: a slab of water rising through the street
  wave({ world, p }) {
    arts.street({ world, p: { ...p, people: p.people ?? [[2.6, 2.4]] } });
    // water as a volume, not a plate: it fills the street up to the height it has reached
    const sea = box(26, 1, 12, P.water, { transparent: true, opacity: 0.9 });
    sea.position.set(0, 0.5, 0.8); world.add(sea);
    const foam = [];
    for (let i = 0; i < 16; i++) {
      const f = sphere(0.22 + Math.random() * 0.1, P.cream);
      f.position.set(-8 + i * 1.05, 0.5, 0.5 + Math.random() * 3.4); world.add(f); foam.push(f);
    }
    world.userData.sea = sea; world.userData.foam = foam;
  },
  // one barrel, photographed like an object on a museum table
  barrel({ world, p, THREE }) {
    const table = box(7, 0.3, 4.2, P.wood); table.position.set(0, -0.15, 0); world.add(table);
    world.add(shadow(1.5, 1.5, '#2b2118', 0.22));
    const g = new THREE.Group(); world.add(g);
    const body = cyl(1.05, 0.92, 2.5, 26, '#a9744a'); body.position.y = 1.25; g.add(body);
    for (const y of [0.55, 1.25, 1.95]) {
      const band = cyl(1.09, 1.09, 0.12, 26, '#6d6a63'); band.position.y = y; g.add(band);
    }
    const lid = cyl(0.9, 0.9, 0.1, 26, '#8d6040'); lid.position.y = 2.52; g.add(lid);
    // a cut paper label on the front
    const label = box(0.9, 0.7, 0.02, P.cream); label.position.set(0, 1.3, 1.03); label.rotation.x = -0.06; g.add(label);
    world.userData.barrel = g;
    world.userData.table = table;
  },
  // the count, as card counters pushed into rows
  fact({ world, p, THREE }) {
    const table = box(9, 0.3, 4, P.wood); table.position.set(0, -0.15, 0); world.add(table);
    const n = p.count ?? 8;
    const r = rng(5);
    for (let i = 0; i < n; i++) {
      const t = cyl(0.2, 0.2, 0.5, 12, i < (p.mark ?? 0) ? P.red : P.ink);
      const row = Math.floor(i / 4), col = i % 4;
      t.position.set(-3.5 + col * 0.95 + row * 0.2, 0.25, -0.7 + row * 1.3); world.add(t);
      t.userData.at = i;
    }
    if (p.showBarrel) arts.barrel({ world, p: {}, THREE });
  },
  // a Chappe semaphore: a paper tower on a hill, two arms, a line of towers behind it
  tower({ world, p, THREE }) {
    const ground = box(34, 0.2, 14, '#d9caa8'); ground.position.y = -2.7; world.add(ground);
    const hill = new THREE.Mesh(new THREE.ConeGeometry(9, 2.8, 4), flat('#cfbf9d'));
    hill.rotation.y = Math.PI / 4; hill.position.y = -1.4; world.add(hill);
    const g = new THREE.Group(); world.add(g);
    for (const [x, z, rot] of [[-0.9, 0.7, 0.3], [0.9, 0.7, -0.3], [0, -0.9, 0]]) {
      const leg = box(0.22, 6.4, 0.22, P.wood);
      leg.position.set(x, 2.9, z); leg.rotation.z = rot; leg.rotation.x = z < 0 ? -0.22 : 0.16; g.add(leg);
    }
    const deck = box(2.6, 0.2, 2.2, P.wood); deck.position.y = 5.4; g.add(deck);
    const mast = box(0.18, 3.4, 0.18, P.dark); mast.position.set(0, 7.1, 0); g.add(mast);
    // the two arms pivot on the mast, like the real machine
    const pivotL = new THREE.Group(); pivotL.position.set(0, 8.15, 0); g.add(pivotL);
    const armL = box(1.8, 0.26, 0.14, P.ink); armL.position.set(-0.9, 0, 0); pivotL.add(armL);
    const pivotR = new THREE.Group(); pivotR.position.set(0, 8.15, 0); g.add(pivotR);
    const armR = box(1.8, 0.26, 0.14, P.ink); armR.position.set(0.9, 0, 0); pivotR.add(armR);
    world.userData.pivotL = pivotL; world.userData.pivotR = pivotR;
    const op = personCard(THREE, { w: 0.9, h: 2.1, coat: P.dark });
    op.position.set(-0.75, 5.5, 0.55); op.rotation.y = 0.2; g.add(op);
    // the next towers, small, in a line to the horizon
    for (let i = 1; i <= 3; i++) {
      const t2 = new THREE.Group(); t2.position.set(-3.8 - i * 5.6, -0.7 - i * 0.5, -3.2 - i * 1.7); t2.scale.setScalar(1 - i * 0.17);
      const m = box(0.12, 2.3, 0.12, P.ink); m.position.y = 1.15; t2.add(m);
      const a1 = box(1.2, 0.16, 0.08, P.ink); a1.position.set(-0.6, 2.1, 0); t2.add(a1);
      world.add(t2);
    }
  },
  // a rubber stamp coming down on the page
  stamp({ world, p, THREE }) {
    const desk = box(8, 0.3, 5, P.wood); desk.position.set(0, -0.15, 0); world.add(desk);
    const sheet = box(4.6, 0.03, 3.2, P.cream); sheet.position.set(-0.4, 0.02, 0.2); sheet.rotation.y = 0.08; world.add(sheet);
    const g = new THREE.Group(); g.position.set(-0.4, 0, 0.2); world.add(g);
    const head = cyl(0.75, 0.75, 0.55, 18, P.dark); head.position.y = 2.2; g.add(head);
    const stem = cyl(0.32, 0.42, 1.6, 14, '#5b4d3d'); stem.position.y = 1.2; g.add(stem);
    const foot = cyl(0.95, 0.95, 0.16, 18, P.red); foot.position.y = 0.2; g.add(foot);
    world.userData.stamp = g;
    // the wave the stamp leaves: a ring on the desk, invisible until the stamp lands
    const ring = pulseRing(P.red, 1.6);
    ring.rotation.x = -Math.PI / 2; ring.position.set(-0.4, 0.05, 0.2);
    world.add(ring); world.userData.stampRing = ring;
  },
  // the cellar: a dark card box, two heads above the water
  cellar({ world, p, THREE }) {
    const room = new THREE.Group(); world.add(room);
    const back = box(12, 7, 0.3, '#6a5a45'); back.position.set(0, 3.5, -3); room.add(back);
    for (const s of [-1, 1]) { const wall = box(0.3, 7, 6, '#5d4f3d'); wall.position.set(s * 6, 3.5, 0); room.add(wall); }
    const floor = box(12, 0.2, 6, '#4a3d2e'); floor.position.set(0, -0.1, 0); room.add(floor);
    // bricks, as a few darker cards on the back wall
    const br = rng(17);
    for (let i = 0; i < 40; i++) { const b = box(0.5, 0.24, 0.02, '#5a4a37'); b.position.set(-5.6 + (i % 10) * 1.22 + (Math.floor(i / 10) % 2) * 0.6, 0.6 + Math.floor(i / 10) * 1.3, -2.83); room.add(b); }
    const sea = box(11.6, 1, 5.6, P.water, { transparent: true, opacity: 0.88 }); sea.position.set(0, 0.5, 0); room.add(sea);
    world.userData.sea = sea;
    const lamp = new THREE.PointLight(new THREE.Color('#ffd9a0'), 22, 16); lamp.position.set(0, 5.6, 1.6); room.add(lamp);
    [[-2.2, 0.4], [2.4, -0.6]].forEach(([x, z], i) => {
      const c = personCard(THREE, { w: 0.9, h: 2.2, coat: P.ink });
      c.position.set(x, 0.4, z); c.rotation.y = i ? -0.5 : 0.4; room.add(c);
      c.userData.head = true;
    });
    // falling light from a grate
    const beam = box(1.6, 0.04, 4, '#000000', { transparent: true, opacity: 0.12 }); beam.position.set(0, 6.6, 0); room.add(beam);
  },
  // a brick tunnel: one arch repeated into the fog, a channel of water, one lamp. Built for the
  // Great Stink, and the cheapest set in the file: the depth is the repetition, not the detail.
  tunnel({ world, p, THREE }) {
    const g = new THREE.Group(); world.add(g);
    const R = 3.0;
    for (let i = 0; i < 9; i++) {
      const z = -i * 3.4;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(R, 0.36, 6, 22, Math.PI), flat(i % 2 ? '#6a5a45' : '#5d4f3d'));
      arch.position.set(0, 2.6, z); g.add(arch);
      for (const s of [-1, 1]) {
        const wall = box(0.62, 3.2, 0.62, i % 2 ? '#5d4f3d' : '#665643');
        wall.position.set(s * (R + 0.36), 1.5, z); g.add(wall);
      }
      if (i % 2 === 0) { const key = box(0.52, 0.44, 0.52, '#4a3d2e'); key.position.set(0, 2.6 + R, z); g.add(key); }
    }
    const floor = box(9, 0.2, 34, '#3f3428'); floor.position.set(0, -0.1, -13); g.add(floor);
    const water = box(4.6, 0.06, 34, P.water, { transparent: true, opacity: 0.55 });
    water.position.set(0, 0.06, -13); g.add(water);
    world.userData.water = water;
    const lamp = new THREE.PointLight(new THREE.Color('#ffd9a0'), 18, 18); lamp.position.set(0.4, 4.4, 1.2); g.add(lamp);
    const bulb = sphere(0.16, '#ffe9b0', { emissive: '#ffd48a', emissiveIntensity: 1.6 }); bulb.position.set(0.4, 4.9, 1.2); g.add(bulb);
    // one figure at the far arch: the tunnel has to be bigger than a person or it reads as a room
    const man = personCard(THREE, { w: 0.9, h: 2.1, coat: P.ink });
    man.position.set(-1.5, 0.1, -8.6); man.rotation.y = 0.35; g.add(man);
  },
};

function pavement(THREE, wet) {
  const g = new THREE.Group();
  const road = box(26, 0.12, 9, wet ? '#5c5347' : '#bfb195'); road.position.y = -0.06; g.add(road);
  for (let i = 0; i < 12; i++) { const s = box(1.6, 0.02, 0.12, wet ? '#7a6f5d' : '#a99a7c'); s.position.set(-11 + i * 2, 0.01, 2.6); g.add(s); }
  return g;
}
function lamp(THREE, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const post = cyl(0.07, 0.09, 3.6, 8, '#2f2a22'); post.position.y = 1.8; g.add(post);
  const head = box(0.5, 0.6, 0.5, '#2f2a22'); head.position.y = 3.7; g.add(head);
  const bulb = box(0.3, 0.3, 0.3, '#ffd989', { emissive: '#ffcf6b', emissiveIntensity: 1.6 }); bulb.position.y = 3.6; g.add(bulb);
  const l = new THREE.PointLight(new THREE.Color('#ffc46b'), 12, 9); l.position.y = 3.5; g.add(l);
  return g;
}

export default {
  name: 'diorama3d',
  cap: { f: 'Oswald', s: 58, c: P.ink, on: P.red, dim: 'rgba(36,31,25,0.45)', band: 'rgba(246,239,221,0.94)', weight: '600' },
  init({ THREE, scene }) {
    scene.background = new THREE.Color('#efe6d2');
    scene.fog = new THREE.Fog(new THREE.Color('#efe6d2'), 22, 52);
    const k = new THREE.DirectionalLight(new THREE.Color('#fff3d6'), 2.0); k.position.set(-7, 11, 8); scene.add(k);
    scene.add(new THREE.HemisphereLight(new THREE.Color('#ffe9c9'), new THREE.Color('#6b5c45'), 0.85));
  },
  build(c) { (arts[c.shot.art] ?? arts.street)(c); },
  update(c) {
    const { t, k, camera, world, p } = c;
    const push = 1 + 0.06 * smooth(k);
    const s = { street: { h: 8.2, margin: 0.52, screenMid: 1010 }, wave: { h: 8.6, margin: 0.56, screenMid: 1010 }, barrel: { h: 3.4, margin: 0.32, screenMid: 700 }, fact: { h: 2.6, margin: 0.28, screenMid: 690 }, stamp: { h: 3.6, margin: 0.4, screenMid: 760 }, cellar: { h: 6.4, margin: 0.48, screenMid: 940 }, tower: { h: 10.6, margin: 0.5, screenMid: 1010 }, tunnel: { h: 7.6, margin: 0.5, screenMid: 1000 } }[c.shot.art] ?? { h: 8, margin: 0.52, screenMid: 1010 };
    frameSubject(camera, { h: s.h, margin: s.margin, screenMid: s.screenMid, zoom: p.zoom ?? 1, pushK: 0.06 * smooth(k), yaw: p.yaw ?? 0, eye: 1.2 });
    if (world.userData.sea) {
      const rise = Math.max(0.02, 0.2 + (p.rise ?? 2.2) * easeOut(clamp((t - c.shot.t0) / Math.max(0.8, c.dur * 0.85))));
      world.userData.sea.scale.y = rise; world.userData.sea.position.y = rise / 2;
      (world.userData.foam ?? []).forEach((f, i) => { f.position.y = rise + 0.05 + Math.sin(t * 3 + i) * 0.06; });
    }
    if (world.userData.barrel) {
      const snap = p.crack ? Math.sin(t * 42) * 0.012 : 0;
      world.userData.barrel.rotation.y = 0.35 + Math.sin(t * 0.7) * 0.05;
      world.userData.barrel.rotation.z = snap;
      world.userData.barrel.position.y = Math.sin(t * 1.4) * 0.01;
    }
    if (world.userData.pivotL) {
      world.userData.pivotL.rotation.z = (p.armA ?? -0.5) + Math.sin(t * 2.1) * 0.03;
      world.userData.pivotR.rotation.z = (p.armB ?? 0.55) + Math.sin(t * 1.7 + 1) * 0.03;
    }
    if (world.userData.stamp) {
      const d = clamp((t - c.shot.t0) / Math.max(0.4, c.dur * 0.75));
      // a stamp lifts before it lands: without the lift it slides down and reads like a fade
      const land = windUp(d, { wind: 0.4, back: 0.3, over: 0.05 });
      world.userData.stamp.position.y = Math.max(0.14, 3.4 * (1 - land));
      const hit = clamp((d - 0.4) / 0.22);
      world.userData.stamp.scale.y = 1 - 0.12 * Math.sin(Math.PI * hit);
      if (world.userData.stampRing) {
        const imp = impact(clamp((d - 0.4) / 0.55));
        world.userData.stampRing.scale.setScalar(imp.scale);
        world.userData.stampRing.material.opacity = d < 0.4 ? 0 : imp.alpha;
      }
    }
    if (world.userData.water) world.userData.water.position.x = Math.sin(t * 0.7) * 0.05;
    // the counters pop in with a wind-up too, so a count reads as being placed on the table
    world.traverse((o) => { if (o.userData?.at != null) o.scale.setScalar(Math.max(0.02, windUp(clamp((t - c.shot.t0 - o.userData.at * 0.05) / 0.34)))); });
  },
  overlay(ctx, c) {
    const p = c.p, S = c.S;
    ctx.save();
    // masthead: a thin rule, the paper's name, the date
    ctx.fillStyle = P.ink; ctx.fillRect(56, 96, 968, 4);
    txt(ctx, (S.channel || 'HISTORYCAPS').toUpperCase().split(/(?=[A-Z][a-z])/).join(' '), 56, 152, { f: 'Oswald', s: 44, c: P.ink, weight: '600', track: 6 });
    txt(ctx, (S.script.edition ?? 'THE DAILY RECORD'), 1024, 152, { f: 'Oswald', s: 30, c: '#7a6c55', a: 'right', weight: '400', track: 3 });
    ctx.fillRect(56, 176, 968, 1.5);
    if (p.kicker) txt(ctx, p.kicker.toUpperCase(), 56, 226, { f: 'Oswald', s: 30, c: P.red, weight: '600', track: 4 });
    // headline: set tight, on a cream card laid over the top of the diorama
    const head = p.headline ?? p.text;
    if (head) {
      const size = p.size ?? 116;
      const lines = wrapText(ctx, head.toUpperCase(), 900, size, 'Oswald', '600');
      const plateH = lines.length * size * 1.0 + 52;
      ctx.save();
      ctx.fillStyle = 'rgba(246,239,221,0.96)'; ctx.fillRect(40, 276, 1000, plateH);
      ctx.fillStyle = 'rgba(36,31,25,0.12)'; ctx.fillRect(48, 284 + plateH, 984, 8);
      ctx.restore();
      lines.forEach((l, i) => {
        const s = fitSize(ctx, l, 900, size, 'Oswald', '600');
        txt(ctx, l, 64, 302 + i * size * 1.0, { f: 'Oswald', s, c: P.ink, weight: '600', b: 'top', track: -1 });
      });
      worldRule(ctx, 284 + plateH);
    }
    if (p.body) {
      const lines = wrapText(ctx, p.body, 860, 40, 'Oswald', '300');
      const y = p.bodyAt ?? 1120, boxH = lines.length * 52 + 40;
      ctx.save();
      ctx.fillStyle = 'rgba(246,239,221,0.96)'; ctx.fillRect(44, y - 24, 992, boxH);
      ctx.fillStyle = 'rgba(36,31,25,0.1)'; ctx.fillRect(52, y + boxH - 20, 976, 8);
      lines.forEach((l, i) => txt(ctx, l, 64, y + 4 + i * 52, { f: 'Oswald', s: 40, c: P.ink, weight: '300' }));
      ctx.restore();
    }
    if (p.stampText) {
      const s = fitSize(ctx, p.stampText, 620, 92, 'Oswald', '600');
      ctx.save(); ctx.translate(560, 1210); ctx.rotate(-0.12);
      ctx.strokeStyle = P.red; ctx.lineWidth = 8; rr(ctx, -s * (p.stampText.length * 0.31) - 30, -70, s * (p.stampText.length * 0.62) + 60, 140, 8); ctx.stroke();
      txt(ctx, p.stampText, 0, 0, { f: 'Oswald', s, c: P.red, a: 'center', b: 'middle', weight: '600', track: 2 });
      ctx.restore();
    }
    if (p.figure) {
      const s = fitSize(ctx, p.figure, 520, 170, 'Anton');
      txt(ctx, p.figure, 1020, 1150, { f: 'Anton', s, c: P.red, a: 'right', b: 'middle', track: -4 });
    }
    txt(ctx, S.script.handle ?? '', 56, c.LY.foot, { f: 'Oswald', s: 32, c: '#7a6c55', weight: '400', track: 3 });
    // the run number takes the footer's right slot; the CTA moves under the captions, where every
    // other skin already keeps it
    txt(ctx, S.script.run ?? S.script.ep ?? '', 1024, c.LY.foot, { f: 'Oswald', s: 32, c: '#7a6c55', a: 'right', weight: '400', track: 2 });
    if (S.script.cta) txt(ctx, S.script.cta, 540, c.LY.capTop + 168, { f: 'Oswald', s: 30, c: 'rgba(122,108,85,0.62)', a: 'center', weight: '400', track: 2 });
    ctx.restore();
  },
  frame(ctx) {
    ctx.save();
    // newsprint grain
    const R = rng(3);
    ctx.globalAlpha = 0.05;
    for (let i = 0; i < 2600; i++) { ctx.fillStyle = R() > 0.5 ? '#000' : '#fff'; ctx.fillRect(R() * 1080, R() * 1920, 2, 2); }
    ctx.globalAlpha = 1;
    // a soft paper vignette
    const g = ctx.createRadialGradient(540, 960, 760, 540, 960, 1500);
    g.addColorStop(0, 'rgba(60,45,25,0)'); g.addColorStop(1, 'rgba(60,45,25,0.3)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.restore();
  },
};

function worldRule(ctx, y) { ctx.save(); ctx.fillStyle = 'rgba(36,31,25,0.7)'; ctx.fillRect(56, y, 968, 2); ctx.restore(); }
