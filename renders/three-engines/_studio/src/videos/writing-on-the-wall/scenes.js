// Scenes for "Why Do We Say 'The Writing on the Wall'?" — low-poly palace, hand, scales, city wall, plain-text reveal.
const GOLD = '#ffcf4a';
const WALL_BG = '#120c18';

function textPlane(ctx, text, { w = 512, h = 128, bg = WALL_BG, fg = '#ffe08a', font = 'bold 84px monospace', pw = 4, ph = 1, emit = 1 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const m = new THREE.MeshBasicMaterial({ map: t });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), m);
  add(mesh);
  return mesh;
}

function goldMat(ctx, emit = 0.25) {
  return ctx.mat(GOLD, { metal: 0.85, rough: 0.28, emit });
}

function makeCup(ctx, s = 1) {
  const { G, add } = ctx;
  const g = G.group();
  g.add(G.cyl(0.17 * s, 0.11 * s, 0.34 * s, goldMat(ctx, 0.3), [0, 0.17 * s, 0], 10));
  g.add(G.cyl(0.05 * s, 0.07 * s, 0.12 * s, goldMat(ctx, 0.3), [0, 0.02 * s, 0], 8));
  g.add(G.cyl(0.2 * s, 0.2 * s, 0.04 * s, goldMat(ctx, 0.4), [0, 0.35 * s, 0], 10));
  add(g);
  return g;
}

function makeCrown(ctx, s = 1) {
  const { G, add } = ctx;
  const g = G.group();
  g.add(G.cyl(0.24 * s, 0.27 * s, 0.18 * s, goldMat(ctx, 0.45), [0, 0.09 * s, 0], 10));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(G.cone(0.07 * s, 0.22 * s, goldMat(ctx, 0.5), [Math.cos(a) * 0.22 * s, 0.29 * s, Math.sin(a) * 0.22 * s], 6));
  }
  add(g);
  return g;
}

function makeKing(ctx, { x = 0, z = -6.2, rot = 0 } = {}) {
  const { add, person } = ctx;
  const k = add(person({ skin: '#c98d5a', hair: '#2a1a12', hairStyle: 'short', jacket: '#7a1f3d', shirt: '#e0b64a', pants: '#33243f', shoes: '#241a1a' }));
  k.position.set(x, 0, z); k.rotation.y = rot;
  const crown = makeCrown(ctx, 1);
  crown.position.set(x, 1.78, z);
  k.userData.crown = crown;
  return k;
}

function makeThrone(ctx, x = 0, z = -7.2) {
  const { G, add, mat } = ctx;
  const g = G.group();
  const wood = mat('#4a2a1e', { rough: 0.6 });
  const gold = goldMat(ctx, 0.2);
  g.add(G.box(2.2, 0.35, 1.8, mat('#3a2030'), [0, 0.18, 0]));
  g.add(G.box(1.5, 0.5, 1.2, wood, [0, 0.6, 0]));
  g.add(G.box(1.5, 2.2, 0.35, wood, [0, 1.9, -0.55]));
  g.add(G.box(1.7, 0.22, 0.42, gold, [0, 3.05, -0.55]));
  g.add(G.box(0.22, 1.5, 0.42, gold, [-0.78, 2.3, -0.55]));
  g.add(G.box(0.22, 1.5, 0.42, gold, [0.78, 2.3, -0.55]));
  g.position.set(x, 0, z);
  add(g);
  return g;
}

function makeTable(ctx, { z = -2.4, w = 10, d = 2.2 } = {}) {
  const { G, add, mat } = ctx;
  const g = G.group();
  g.add(G.box(w, 0.16, d, mat('#e6dcc6', { rough: 0.8 }), [0, 1.02, 0]));
  g.add(G.box(w + 0.1, 0.5, d + 0.1, mat('#8a6a3a', { rough: 0.7 }), [0, 0.72, 0]));
  for (const x of [-w * 0.4, 0, w * 0.4]) g.add(G.box(0.3, 0.5, 0.3, mat('#4a2f1c'), [x, 0.25, 0]));
  g.position.set(0, 0, z);
  add(g);
  return g;
}

function makeWall(ctx, { letters = true, z = -8.9 } = {}) {
  const { G, add, mat, tex, THREE } = ctx;
  const g = G.group();
  // dark palace wall panel behind the room wall
  const brick = tex.bricks('#3a2a3e', '#241a28');
  brick.repeat.set(6, 3);
  g.add(G.box(15, 8.6, 0.3, mat(brick, { rough: 0.9 }), [0, 4.3, z - 0.15]));
  add(g);
  const out = { group: g, words: [] };
  if (letters) {
    const rows = [
      { t: 'MENE   MENE', y: 4.05, x: 0 },
      { t: 'TEKEL   UPHARSIN', y: 2.9, x: 0 },
    ];
    for (const r of rows) {
      const p = textPlane(ctx, r.t, { w: 1024, h: 192, bg: '#1c1222', fg: '#ffd978', font: 'bold 96px monospace', pw: 5.8, ph: 1.09 });
      p.position.set(r.x, r.y, z + 0.02);
      out.words.push(p);
    }
  }
  return out;
}

function palace(ctx, { lights = 3, power = 11, letters = true, table = true } = {}) {
  const { LOC, tex, add, G, mat } = ctx;
  const room = LOC.room({ w: 15, d: 18, h: 8.4, lights, lightColor: '#ffc27a', lightPower: power, floor: tex.tiles('#4a3a3a', '#2e2428', 4), wall: tex.wallpaper('#3a2a3e', '#2c2030') });
  const wall = makeWall(ctx, { letters });
  if (table) makeTable(ctx);
  return { room, wall };
}

function guest(ctx, x, z, colors) {
  const p = ctx.add(ctx.person({ skin: colors.skin || '#d9a06b', hair: colors.hair || '#2a1a12', hairStyle: colors.long ? 'long' : 'short', jacket: colors.jacket, shirt: colors.shirt || '#d8c8a0', pants: colors.pants || '#2a2430' }));
  p.position.set(x, 0, z);
  return p;
}

export const scenes = {
  wall(ctx) {
    const { cam, add, person, G, mat, THREE } = ctx;
    palace(ctx, { lights: 3, power: 10, table: false });
    const king = makeKing(ctx, { x: 0.2, z: -4.4, rot: 0 });
    const guestA = guest(ctx, -2.0, -3.6, { jacket: '#3a2a52', long: true });
    const guestB = guest(ctx, 2.2, -3.8, { jacket: '#2b3a4a' });
    const dust = ctx.particles({ count: 40, area: [7, 4, 3], center: [0, 3.6, -6], velocity: [0.05, 0.12, 0], color: '#ffd978', size: 0.025, opacity: 0.4, additive: true });
    return (t, p) => {
      king.pose({ breathe: t, lookX: -0.25, armR: [-0.5 - Math.sin(t * 1.4) * 0.15, 0, 0.1] });
      guestA.pose({ breathe: t * 0.8, lookX: -0.2 });
      guestB.pose({ breathe: t * 0.9, lookX: -0.3 });
      dust(t);
      cam.move(p, [0.5, 2.2, 6.2], [0.3, 2.4, 4.8], [0, 2.9, -8.9], [0, 3.1, -8.9]);
    };
  },

  feast(ctx) {
    const { cam, add, person, G, mat } = ctx;
    palace(ctx, { lights: 4, power: 12, letters: false });
    makeThrone(ctx, 0, -7.4);
    const king = makeKing(ctx, { x: 0, z: -6.0, rot: 0 });
    const guests = [
      guest(ctx, -3.4, -4.2, { jacket: '#3a2a52', long: true, hair: '#4a2a1a' }),
      guest(ctx, -1.7, -4.4, { jacket: '#2b3a4a' }),
      guest(ctx, 1.8, -4.4, { jacket: '#4a2a3a', long: true }),
      guest(ctx, 3.5, -4.2, { jacket: '#2e4a3a' }),
    ];
    const cups = [];
    for (const x of [-3.8, -2.4, -1.0, 0.5, 1.9, 3.3]) { const c = makeCup(ctx, 1.15); c.position.set(x, 1.1, -2.4 + (x % 2) * 0.2); cups.push(c); }
    for (const x of [-3.1, -1.7, 0.1, 1.4, 2.7]) add(G.ball(0.2, mat('#c98a4b', { rough: 0.8 }), [x, 1.22, -2.0], 8));
    const kingCup = makeCup(ctx, 1.5); kingCup.position.set(0.55, 1.55, -5.7);
    const dust = ctx.particles({ count: 36, area: [9, 4, 4], center: [0, 3.4, -4], velocity: [0.04, 0.1, 0], color: '#ffd978', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => {
      king.pose({ breathe: t, armR: [-1.5 - Math.sin(t * 2.2) * 0.25, 0, 0.15], lookY: Math.sin(t * 0.8) * 0.2 });
      kingCup.position.set(0.55, 1.55 + Math.sin(t * 2.2) * 0.05, -5.7);
      guests.forEach((g, i) => g.pose({ breathe: t + i, armR: [-0.9 - Math.sin(t * 2 + i) * 0.3, 0, 0.2], lookY: Math.sin(t + i) * 0.2 }));
      cups.forEach((c, i) => { c.rotation.y = t * 0.4 + i; });
      dust(t);
      cam.move(p, [2.8, 2.9, 7.4], [2.2, 2.6, 5.8], [0, 2.4, -5.0], [0, 2.5, -5.2]);
    };
  },

  writing(ctx) {
    const { cam, add, G, mat, THREE, tex } = ctx;
    const room = ctx.LOC.room({ w: 15, d: 18, h: 8.4, lights: 1, lightColor: '#ffc27a', lightPower: 5, floor: tex.tiles('#3a2e30', '#241c20', 4), wall: tex.wallpaper('#2a1e30', '#1e1624') });
    const wall = makeWall(ctx, { letters: false });
    const rows = [
      { t: 'MENE   MENE', y: 3.7, x: 0 },
      { t: 'TEKEL   UPHARSIN', y: 2.2, x: 0 },
    ];
    const words = rows.map((r) => {
      const p = textPlane(ctx, r.t, { w: 1024, h: 192, bg: '#1c1222', fg: '#ffd978', font: 'bold 96px monospace', pw: 5.6, ph: 1.05 });
      p.position.set(r.x, r.y, -8.86);
      return p;
    });
    // the writing hand: forearm, palm, pointing finger with a glowing tip
    const skin = mat('#d9a06b', { rough: 0.7 });
    const hand = G.group();
    hand.add(G.box(0.34, 0.34, 2.4, skin, [0, 0, 1.2]));
    hand.add(G.box(0.8, 0.76, 0.6, skin, [0, 0, -0.1]));
    hand.add(G.box(0.24, 0.24, 1.0, skin, [0.1, 0.06, -0.85]));
    const tip = G.ball(0.17, mat('#fff2b0', { emit: 4.0 }), [0.1, 0.06, -1.38], 8);
    hand.add(tip);
    const glow = new THREE.PointLight('#ffd978', 26, 7, 1.8);
    glow.position.set(0.1, 0.06, -1.5); hand.add(glow);
    add(hand);
    const sparks = ctx.particles({ count: 46, area: [2.2, 1.2, 0.4], center: [0, 4.0, -8.4], velocity: [0.1, 0.35, 0], color: '#ffe08a', size: 0.03, opacity: 0.7, additive: true });
    return (t, p) => {
      // words appear one after the other as the hand moves
      words[0].scale.setScalar(ctx.smooth(0.01, 0.07, p));
      words[1].scale.setScalar(ctx.smooth(0.40, 0.46, p));
      words.forEach((w) => { w.material.opacity = 1; });
      const phase = p < 0.5 ? p / 0.5 : (p - 0.5) / 0.5;
      const row = p < 0.5 ? 0 : 1;
      const x = -2.0 + phase * 4.0;
      hand.position.set(x, rows[row].y + 0.1 + Math.sin(t * 9) * 0.08, -8.0);
      hand.rotation.z = Math.sin(t * 7) * 0.12;
      sparks(t);
      cam.move(p, [0, 2.9, 5.4], [0, 2.9, 4.0], [0, 2.9, -8.9], [0, 2.9, -8.9]);
    };
  },

  fear(ctx) {
    const { cam, add, person, G, mat } = ctx;
    palace(ctx, { lights: 2, power: 8, table: false });
    makeThrone(ctx, 0, -7.4);
    const king = makeKing(ctx, { x: 0, z: -5.2, rot: 0 });
    const cups = [];
    for (const x of [-2.2, -1.5, 1.5, 2.2]) { const c = makeCup(ctx, 1.2); c.position.set(x, 0.05, -4.2); c.rotation.z = x > 0 ? 1.2 : -1.2; cups.push(c); }
    for (let i = 0; i < 7; i++) add(G.cyl(0.16, 0.16, 0.05, goldMat(ctx, 0.35), [-1.9 + (i % 4) * 0.28, 0.04 + Math.floor(i / 4) * 0.06, -3.6 + (i % 2) * 0.2], 10));
    const dust = ctx.particles({ count: 30, area: [6, 4, 3], center: [0, 3.2, -5], velocity: [0.04, 0.1, 0], color: '#ffd978', size: 0.025, opacity: 0.3, additive: true });
    return (t, p) => {
      const shake = Math.sin(t * 26) * 0.02;
      king.position.x = shake;
      king.pose({ breathe: t * 1.6, armL: [-2.3, 0, 0.5], armR: [-2.3, 0, -0.5], lookX: -0.3, crouch: 0.15 + Math.sin(t * 5) * 0.05 });
      king.userData.crown.position.set(shake + 0.10, 1.60, -5.2);
      king.userData.crown.rotation.z = 0.35;
      dust(t);
      cam.move(p, [0.7, 1.6, 2.2], [0.4, 1.7, 0.8], [0.1, 2.2, -5.2], [0.1, 2.3, -5.2]);
    };
  },

  wise(ctx) {
    const { cam, add, person } = ctx;
    palace(ctx, { lights: 2, power: 8, table: false });
    const robes = ['#2b2f52', '#3a2a52', '#243a3a'];
    const men = robes.map((c, i) => {
      const m = add(person({ skin: '#d0a070', hair: '#d8d4cc', hairStyle: 'long', jacket: c, shirt: '#b8b09a', pants: '#1e1a24' }));
      m.position.set(-0.95 + i * 0.95, 0, -4.4 - (i === 1 ? 0.4 : 0));
      m.rotation.y = Math.PI;
      return m;
    });
    const dust = ctx.particles({ count: 30, area: [6, 4, 3], center: [0, 3.6, -6], velocity: [0.04, 0.1, 0], color: '#ffd978', size: 0.025, opacity: 0.3, additive: true });
    return (t, p) => {
      men.forEach((m, i) => m.pose({ breathe: t + i * 0.7, lookX: -0.35, armR: [-0.4 + Math.sin(t * 1.2 + i) * 0.15, 0, 0.1] }));
      dust(t);
      cam.move(p, [0.5, 2.2, 3.4], [0.2, 2.4, 2.0], [0, 2.8, -6.0], [0, 3.0, -6.0]);
    };
  },

  captive(ctx) {
    const { cam, add, person, G, mat, THREE } = ctx;
    palace(ctx, { lights: 2, power: 7, table: false });
    makeThrone(ctx, -1.5, -7.2);
    const king = makeKing(ctx, { x: -1.5, z: -5.6, rot: 0.25 });
    const old = add(person({ skin: '#c98d5a', hair: '#e8e4dc', hairStyle: 'long', jacket: '#b8a98a', shirt: '#d8cfb8', pants: '#6a5a48', shoes: '#3a2a1a' }));
    old.position.set(1.2, 0, -3.0);
    const beam = new THREE.PointLight('#ffe2a8', 30, 9, 1.8);
    beam.position.set(1.2, 3.2, -1.6); add(beam);
    const dust = ctx.particles({ count: 34, area: [4, 4, 3], center: [0.6, 2.6, -4], velocity: [0.04, 0.12, 0], color: '#ffe2a8', size: 0.025, opacity: 0.4, additive: true });
    return (t, p) => {
      old.pose({ breathe: t, armR: [-1.9 - Math.sin(t * 1.6) * 0.12, 0, -0.2], lookY: Math.sin(t * 0.7) * 0.15 });
      king.pose({ breathe: t * 0.8, lookX: 0.25, armR: [-0.4, 0, 0.1] });
      dust(t);
      cam.move(p, [0.5, 1.9, 4.8], [0.2, 2.0, 3.2], [-0.1, 1.9, -4.4], [-0.1, 2.0, -4.4]);
    };
  },

  scales(ctx) {
    const { cam, add, G, mat, THREE, smooth } = ctx;
    ctx.LOC.space();
    ctx.post.bloom = 0.32;
    const gold = goldMat(ctx, 0.35);
    const dark = mat('#2a2a34', { metal: 0.6, rough: 0.4 });
    add(G.cyl(2.4, 2.8, 0.4, dark, [0, 0.2, 0], 14));
    add(G.cyl(0.16, 0.22, 5.0, dark, [0, 2.7, 0], 8));
    add(G.ball(0.32, gold, [0, 5.3, 0], 10));
    const beam = G.group();
    beam.position.set(0, 5.15, 0);
    beam.add(G.box(6.4, 0.18, 0.18, gold, [0, 0, 0]));
    add(beam);
    const panL = G.group(); const panR = G.group();
    for (const [pan, sx] of [[panL, -1], [panR, 1]]) {
      pan.add(G.cyl(0.03, 0.03, 1.4, dark, [0, -0.7, 0], 6));
      pan.add(G.cyl(1.0, 0.82, 0.15, gold, [0, -1.46, 0], 14));
      add(pan);
    }
    const crown = makeCrown(ctx, 2.0); crown.position.set(0, 0, 0);
    panL.add(crown); crown.position.set(0, -1.30, 0);
    const feather = G.group();
    feather.add(G.box(0.12, 0.08, 1.5, mat('#f2efe6', { rough: 0.9 }), [0, 0, 0]));
    feather.add(G.box(0.7, 0.07, 1.0, mat('#ffffff', { rough: 0.9 }), [0, 0.03, 0.25]));
    panR.add(feather); feather.position.set(0, -1.28, 0);
    const glow = new THREE.PointLight('#ffd978', 40, 16, 1.8); glow.position.set(0, 5.4, 2.4); add(glow);
    const dust = ctx.particles({ count: 70, area: [12, 10, 6], center: [0, 4, 0], velocity: [0.05, 0.18, 0], color: '#ffe6a8', size: 0.04, opacity: 0.55, additive: true });
    return (t, p) => {
      const tilt = -0.30 * smooth(0.12, 0.82, p);
      beam.rotation.z = tilt;
      const half = 3.1;
      panL.position.set(Math.cos(tilt) * -half, 5.15 + Math.sin(tilt) * -half, 0);
      panR.position.set(Math.cos(tilt) * half, 5.15 + Math.sin(tilt) * half, 0);
      panL.rotation.z = -tilt; panR.rotation.z = -tilt;
      crown.rotation.y = t * 0.5;
      feather.rotation.y = t * 0.4;
      dust(t);
      cam.move(p, [0.8, 6.0, 20.5], [0.5, 6.2, 18.6], [0, 3.6, 0], [0, 3.7, 0]);
    };
  },

  fall(ctx) {
    const { cam, add, person, G, mat, tex, P } = ctx;
    const loc = ctx.LOC.desert({ light: 'night' });
    ctx.post.bloom = 0.24;
    const stone = mat(tex.bricks('#6b5a4a', '#3a2e26'), { rough: 0.9 });
    const wallG = G.group();
    wallG.add(G.box(18, 5.2, 1.6, stone, [0, 2.6, -8]));
    for (let i = -4; i <= 4; i++) wallG.add(G.box(0.9, 0.7, 1.6, stone, [i * 1.9, 5.55, -8]));
    for (const x of [-8.2, 8.2]) {
      wallG.add(G.box(2.8, 7.4, 2.8, stone, [x, 3.7, -8]));
      for (let i = -1; i <= 1; i++) wallG.add(G.box(0.8, 0.7, 2.8, stone, [x + i * 0.9, 7.75, -8]));
    }
    wallG.add(G.box(3.4, 4.2, 2.0, mat('#2a1e18', { rough: 0.9 }), [0, 2.1, -7.8]));
    wallG.add(G.box(3.8, 0.5, 2.2, stone, [0, 4.4, -7.8]));
    add(wallG);
    const fireGlow = new ctx.THREE.PointLight('#ff9a3c', 55, 18, 1.7); fireGlow.position.set(0, 2.4, -6.4); add(fireGlow);
    for (const x of [-5.4, -2.6, 2.6, 5.4]) {
      const l = add(P.lantern({ glow: '#ffb050', s: 1.0 })); l.position.set(x, 4.2, -7.1);
    }
    const soldiers = [];
    for (let i = 0; i < 6; i++) {
      const s = add(person({ skin: '#b98a62', hair: '#1a1410', jacket: '#3a2a2a', shirt: '#5a4a3a', pants: '#2a2020', shoes: '#1a1414' }));
      s.position.set(-2.6 + i * 1.05, 0, 3.2 + (i % 2) * 1.3);
      s.rotation.y = Math.PI;
      const spear = G.group();
      spear.add(G.cyl(0.035, 0.035, 2.6, mat('#5a3a22'), [0, 1.3, 0], 6));
      spear.add(G.cone(0.09, 0.34, mat('#c8ccd2', { metal: 0.7, rough: 0.3 }), [0, 2.75, 0], 6));
      s.add(spear); spear.position.set(0.34, 0.1, 0.1);
      soldiers.push(s);
    }
    const embers = ctx.particles({ count: 80, area: [14, 6, 8], center: [0, 3, -5], velocity: [0.3, 1.6, 0], color: '#ffa040', size: 0.04, opacity: 0.6, additive: true });
    return (t, p) => {
      soldiers.forEach((s, i) => {
        s.position.z = 3.4 + (i % 2) * 1.3 - t * 0.55;
        s.pose({ walk: t * 3.4 + i, armR: [-0.5, 0, 0.1] });
      });
      fireGlow.intensity = 48 + Math.sin(t * 11) * 10;
      embers(t);
      cam.move(p, [0, 1.7, 11.5], [0, 2.0, 9.4], [0, 3.6, -8], [0, 3.8, -8]);
    };
  },

  reveal(ctx) {
    const { cam, add, G, mat, THREE, tex } = ctx;
    ctx.LOC.space();
    ctx.post.bloom = 0.1;
    const BG = '#0a0c12';
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), new THREE.MeshBasicMaterial({ color: BG }));
    bg.position.set(0, 0, -1.2); add(bg);
    const line = (text, y, { fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62, w = 900, h = 104 } = {}) => {
      const p = textPlane(ctx, text, { w, h, bg: BG, fg, font, pw, ph });
      p.position.set(0, y, 0);
      return p;
    };
    line('Daniel 5', 3.85, { fg: '#f3efe6', font: 'bold 92px sans-serif', pw: 5.4, ph: 1.0, w: 700, h: 130 });
    line('DANIEL 5:27', 2.95, { fg: '#e3b34a', font: 'bold 46px sans-serif', pw: 4.4, ph: 0.5, w: 700, h: 80 });
    line('"Tekel: You have been weighed', 2.05, { fg: '#d8d4c8', font: 'bold 42px sans-serif', pw: 5.6, ph: 0.56, w: 1000, h: 100 });
    line('on the scales and found wanting."', 1.45, { fg: '#d8d4c8', font: 'bold 42px sans-serif', pw: 5.6, ph: 0.56, w: 1000, h: 100 });
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.92, 0.02]));
    line('What does your life weigh?', -0.05, { fg: '#f3efe6', font: 'bold 54px sans-serif', pw: 5.6, ph: 0.72, w: 1000, h: 128 });
    line('Y O U R   T U R N   ·   C O M M E N T', -0.92, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dust = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => {
      dust(t);
      cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]);
    };
  },
};
