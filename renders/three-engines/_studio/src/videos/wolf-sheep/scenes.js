// Scenes for "Why Do We Say 'A Wolf in Sheep's Clothing'?" — low-poly flock, hidden wolf, hillside teacher, plain-text reveal.
const GOLD = '#e3b34a';
const BG0 = '#0a0c12';

function textPlane(ctx, text, { w = 900, h = 104, bg = BG0, fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function makeSheep(ctx, { x = 0, z = 0, s = 1, ry = 0, wool = '#f1ead8', face = '#33343a', fake = false } = {}) {
  const { THREE, G, mat, add } = ctx;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); add(g);
  const wm = mat(wool, { rough: 0.92 });
  g.add(G.ball(0.6, wm, [0, 0.95, 0], 12), G.ball(0.44, wm, [-0.48, 0.88, 0.08], 10), G.ball(0.44, wm, [0.48, 0.86, -0.05], 10), G.ball(0.4, wm, [0, 0.92, -0.44], 10));
  const head = new THREE.Group(); head.position.set(0, 1.06, 0.6); g.add(head);
  head.add(G.box(0.36, 0.42, 0.46, mat(face, { rough: 0.7 }), [0, 0, 0.1]));
  const eyeC = fake ? '#ffe14a' : '#ffffff';
  for (const sx of [-0.11, 0.11]) {
    head.add(G.box(0.13, 0.11, 0.05, mat(eyeC, { emit: fake ? 1.8 : 0.1 }), [sx, 0.08, 0.34]));
    head.add(G.box(0.055, 0.075, 0.04, mat('#101014'), [sx, 0.08, 0.37]));
  }
  if (fake) {
    A: for (let i = 0; i < 5; i++) head.add(G.box(0.055, 0.12, 0.04, mat('#ffffff', { rough: 0.4 }), [-0.15 + i * 0.075, -0.1, 0.35]));
    head.add(G.box(0.46, 0.055, 0.04, mat('#5a1414'), [0, -0.03, 0.345]));
  } else {
    head.add(G.box(0.15, 0.075, 0.04, mat('#18181c'), [0, -0.12, 0.34]));
  }
  for (const sx of [-1, 1]) head.add(G.box(0.2, 0.1, 0.12, mat(face), [sx * 0.26, 0.14, 0.02]));
  const legs = [];
  for (const [lx, lz] of [[-0.3, 0.24], [0.3, 0.24], [-0.3, -0.24], [0.3, -0.24]]) {
    const lg = G.cyl(0.075, 0.065, 0.6, mat(fake ? '#3a3a42' : '#2a2a30'), [lx, 0.3, lz], 8); g.add(lg); legs.push(lg);
  }
  g.userData = { g, head, legs, baseY: 0 };
  return g;
}

function makeWolf(ctx, { x = 0, z = 0, s = 1, ry = 0 } = {}) {
  const { THREE, G, mat, add } = ctx;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); add(g);
  const fur = mat('#4a4f5a', { rough: 0.85 }), dark = mat('#2a2d34', { rough: 0.8 });
  g.add(G.box(0.72, 0.62, 1.5, fur, [0, 0.86, 0]));
  g.add(G.box(0.8, 0.2, 0.8, fur, [0, 1.16, 0.2]));
  const head = new THREE.Group(); head.position.set(0, 1.16, 0.84); g.add(head);
  head.add(G.box(0.5, 0.46, 0.5, fur, [0, 0, 0]));
  head.add(G.box(0.34, 0.24, 0.42, dark, [0, -0.1, 0.36]));
  head.add(G.box(0.16, 0.12, 0.1, mat('#141418'), [0, -0.06, 0.58]));
  for (const sx of [-0.13, 0.13]) head.add(G.box(0.12, 0.08, 0.05, mat('#ff3b30', { emit: 2.2 }), [sx, 0.1, 0.26]));
  for (let i = 0; i < 4; i++) head.add(G.box(0.055, 0.11, 0.04, mat('#ffffff'), [-0.11 + i * 0.075, -0.19, 0.5]));
  for (const sx of [-1, 1]) head.add(G.cone(0.12, 0.32, fur, [sx * 0.2, 0.34, -0.02], 6));
  const tail = G.cone(0.16, 0.85, fur, [0, 1.05, -1.0], 7); tail.rotation.x = -1.1; g.add(tail);
  for (const [lx, lz] of [[-0.3, 0.45], [0.3, 0.45], [-0.3, -0.45], [0.3, -0.45]]) g.add(G.cyl(0.09, 0.08, 0.62, dark, [lx, 0.31, lz], 8));
  g.userData = { g, head };
  return g;
}

function meadow(ctx, { light = 'day', hilly = 5, trees = 10 } = {}) {
  const { LOC, P, add, r } = ctx;
  const loc = LOC.plains({ light, hilly });
  for (let i = 0; i < trees; i++) {
    const a = r() * 6.28, d = r.range(16, 46), x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 6;
    const tr = add(P.tree({ kind: i % 2 ? 'pine' : 'oak', h: r.range(5, 8) })); tr.position.set(x, loc.height(x, z) - 0.1, z);
  }
  return loc;
}

function poseSheep(s, t, { walk = 0, lookX = 0, lookY = 0, jump = 0 } = {}) {
  const u = s.userData;
  u.legs.forEach((lg, i) => {
    const ph = walk + (i < 2 ? 0 : Math.PI);
    const dir = i % 2 ? 1 : -1;
    lg.rotation.x = walk ? Math.sin(ph) * 0.5 * dir : 0;
  });
  u.head.rotation.x = lookX + Math.sin(t * 1.1) * 0.04;
  u.head.rotation.y = lookY + Math.sin(t * 0.8 + 1) * 0.08;
  u.g.position.y = (u.baseY ?? 0) + (walk ? Math.abs(Math.sin(walk)) * 0.03 : Math.sin(t * 2.0) * 0.012) + jump;
}

export const scenes = {
  flock(ctx) {
    const { cam, add, r } = ctx;
    const loc = meadow(ctx, { light: 'day', hilly: 4 });
    const herd = [
      makeSheep(ctx, { x: -2.7, z: 0.6, s: 0.95, ry: 0.5, wool: '#e9e2cf' }),
      makeSheep(ctx, { x: 2.5, z: 0.2, s: 0.95, ry: -0.4, wool: '#f4eedd' }),
      makeSheep(ctx, { x: -1.2, z: -1.2, s: 0.85, ry: 0.25, wool: '#ece5d2' }),
      makeSheep(ctx, { x: 1.2, z: -1.4, s: 0.85, ry: -0.2, wool: '#f1ead8' }),
      makeSheep(ctx, { x: 0.08, z: 1.35, s: 1.2, ry: 0.02, fake: true, wool: '#f6f0e0' }),
    ];
    herd.forEach((s, i) => { s.userData.baseY = loc.height(s.position.x, s.position.z); s.position.y = s.userData.baseY; });
    const dust = ctx.particles({ count: 30, area: [12, 4, 8], center: [0, 2, 0], velocity: [0.1, 0.08, 0], color: '#fff2b0', size: 0.03, opacity: 0.35, additive: true });
    return (t, p) => {
      herd.forEach((s, i) => {
        if (i === 4) poseSheep(s, t, { lookX: -0.05, lookY: Math.sin(t * 0.9) * 0.18 });
        else poseSheep(s, t + i, { lookY: Math.sin(t * 0.5 + i) * 0.3 });
      });
      dust(t);
      cam.move(p, [0.9, loc.height(0, 6) + 1.5, 8.2], [0.3, loc.height(0, 6) + 1.35, 6.2], [0, 1.3, 0.4], [0, 1.35, 0.8]);
    };
  },

  wolf_hidden(ctx) {
    const { cam, add } = ctx;
    const loc = meadow(ctx, { light: 'day', hilly: 3 });
    const line = [[-2.0, 0.7, 0.86], [-1.0, 0.5, 0.88], [0, 0.5, 0.86], [1.0, 0.6, 0.9], [2.0, 0.45, 0.96]].map(([x, z, s], i) =>
      makeSheep(ctx, { x, z, s, ry: 1.35, fake: i === 4, wool: i === 4 ? '#f6f0e0' : (i % 2 ? '#f1ead8' : '#ebe4d2') }));
    line.forEach((s) => { s.userData.baseY = loc.height(s.position.x, s.position.z); s.position.y = s.userData.baseY; });
    const dust = ctx.particles({ count: 40, area: [14, 3, 6], center: [0, 1, 0], velocity: [-1.4, 0.05, 0], color: '#e8d9b0', size: 0.04, opacity: 0.35 });
    return (t, p) => {
      line.forEach((s, i) => {
        poseSheep(s, t + i, { walk: t * 5.2 + i * 0.8, lookY: i === 4 ? 0.2 : 0.05 });
        s.position.x = -2.0 + i * 1.0 + ctx.smooth(0, 1, p) * 0.8;
      });
      dust(t);
      cam.move(p, [0.8, loc.height(0, 8) + 1.7, 11.4], [-0.4, loc.height(0, 8) + 1.6, 10.4], [0.3, 1.25, 0.5], [0.5, 1.25, 0.5]);
    };
  },

  trusted(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = meadow(ctx, { light: 'day', hilly: 3 });
    for (let i = 0; i < 5; i++) add(G.box(1.1 + (i % 2) * 0.3, 0.9, 1.0, mat('#2e4a2a', { rough: 0.95 }), [-2.6 + i * 1.25, 0.45, -3.4 - (i % 2) * 0.4]));
    const shepherd = add(ctx.person({ skin: '#d9a67a', hair: '#3a2a1a', jacket: '#6a8a4a', shirt: '#e6dcc0', pants: '#4a4034', shoes: '#2e241c' }));
    const sx0 = -3.4, sz0 = -0.2; shepherd.position.set(sx0, loc.height(sx0, sz0), sz0); shepherd.rotation.y = 1.1;
    const lead = makeSheep(ctx, { x: 0.6, z: 0.3, s: 1.05, ry: 2.2, fake: true, wool: '#f6f0e0' });
    const flock = [[-1.1, 0.1, 0.9], [-0.2, 0.9, 0.86], [-2.2, 0.9, 0.88], [1.9, 0.9, 0.9], [2.6, 0.1, 0.88]].map(([x, z, s], i) =>
      makeSheep(ctx, { x, z, s, ry: 2.0 + i * 0.1, wool: i % 2 ? '#f1ead8' : '#ebe4d2' }));
    [...flock, lead].forEach((s) => { s.userData.baseY = loc.height(s.position.x, s.position.z); s.position.y = s.userData.baseY; });
    const staff = G.cyl(0.035, 0.035, 1.9, mat('#6a4a2a'), [0, 1.0, 0], 6);
    shepherd.add(staff); staff.position.set(0.36, 0.95, 0.1); staff.rotation.x = 0.18;
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      shepherd.position.x = sx0 + k * 2.2; shepherd.position.y = loc.height(shepherd.position.x, sz0);
      shepherd.pose({ walk: t * 4.2, lookY: 0.15, armL: [-0.6, 0, 0.15, -0.4], armR: [-0.9, 0, -0.2, -0.6] });
      poseSheep(lead, t, { walk: t * 5.2, lookX: -0.05, lookY: Math.sin(t * 1.2) * 0.25 });
      lead.position.set(0.6 + k * 1.3, lead.position.y, 0.3 - k * 0.3);
      flock.forEach((s, i) => {
        poseSheep(s, t + i, { walk: t * 5.2 + i, lookY: 0.05 });
        s.position.x += 0.0001; s.position.x = s.userData.bx ?? (s.userData.bx = s.position.x);
        s.position.x = s.userData.bx + k * 1.6;
      });
      cam.move(p, [1.6, loc.height(0, 8) + 1.7, 8.2], [-0.9, loc.height(0, 8) + 1.55, 7.2], [0, 1.2, -0.2], [0.2, 1.2, -0.3]);
    };
  },

  bite(ctx) {
    const { cam, add, G } = ctx;
    const loc = meadow(ctx, { light: 'night', hilly: 4, trees: 7 });
    ctx.post.bloom = 0.3;
    add(G.ball(1.6, ctx.mat('#e8ecf5', { emit: 1.2, rough: 0.5 }), [-8, 12, -34], 14));
    // torn wool on the ground
    for (let i = 0; i < 9; i++) add(G.ball(0.3 + (i % 3) * 0.08, ctx.mat(i % 2 ? '#f1ead8' : '#ddd5c0', { rough: 0.95 }), [-2.2 + i * 0.55, 0.18, 0.9 + (i % 2) * 0.5], 8));
    const wolf = makeWolf(ctx, { x: 0.3, z: -0.4, s: 1.45, ry: 0.12 });
    wolf.position.y = loc.height(0.3, -0.4);
    const sheep = [[-2.6, 0.6, 0.92], [2.5, 0.9, 0.9], [2.0, -1.6, 0.85], [-2.2, -1.8, 0.85]].map(([x, z, s], i) => makeSheep(ctx, { x, z, s, ry: i % 2 ? 2.4 : -2.2 }));
    sheep.forEach((s) => { s.userData.baseY = loc.height(s.position.x, s.position.z); s.position.y = s.userData.baseY; });
    const dust = ctx.particles({ count: 36, area: [10, 4, 6], center: [0, 2, 0], velocity: [0.2, 0.1, 0], color: '#9fb4d8', size: 0.03, opacity: 0.35 });
    return (t, p) => {
      wolf.userData.head.rotation.x = 0.08 + Math.sin(t * 1.5) * 0.05;
      wolf.userData.g.position.y = loc.height(0.3, -0.4) + Math.sin(t * 2.2) * 0.02;
      sheep.forEach((s, i) => poseSheep(s, t + i, { lookY: i % 2 ? 0.45 : -0.45, lookX: 0.15 }));
      dust(t);
      cam.move(p, [1.3, loc.height(0, 7) + 1.25, 7.6], [-0.9, loc.height(0, 7) + 1.1, 6.4], [0, 1.45, -0.3], [0, 1.5, -0.3]);
    };
  },

  warn(ctx) {
    const { cam, add, G, mat } = ctx;
    ctx.LOC.room({ w: 13, d: 12, h: 3.8, lights: 3, lightPower: 10, lightColor: '#fff1d8' });
    ctx.post.bloom = 0.16;
    add(G.box(6.2, 3.4, 0.18, mat('#1c2a3a', { rough: 0.7 }), [0, 2.55, -5.86]));
    add(G.box(6.5, 0.14, 0.26, mat(GOLD, { emit: 0.7 }), [0, 4.3, -5.8]));
    const t1 = textPlane(ctx, 'A WOLF IN', { w: 720, h: 130, bg: '#1c2a3a', fg: '#f3efe6', font: 'bold 104px sans-serif', pw: 4.0, ph: 0.72 }); t1.position.set(0, 3.25, -5.72);
    const t2 = textPlane(ctx, "SHEEP'S CLOTHING", { w: 820, h: 120, bg: '#1c2a3a', fg: GOLD, font: 'bold 88px sans-serif', pw: 4.7, ph: 0.68 }); t2.position.set(0, 2.35, -5.72);
    const people = [
      { x: -2.3, z: 0.2, c: '#3b5a7a', ry: 2.9 },
      { x: -0.6, z: -0.6, c: '#7a4a3a', ry: 2.6 },
      { x: 1.3, z: 0.3, c: '#3a6a4a', ry: -2.8 },
      { x: 2.7, z: -0.4, c: '#5a3a6a', ry: -2.6 },
    ].map((o, i) => {
      const p = add(ctx.person({ jacket: o.c, skin: i % 2 ? '#d9a67a' : '#c9946c', hair: i % 2 ? '#3a2a1a' : '#1e1610', hairStyle: i === 1 ? 'long' : 'short' }));
      p.position.set(o.x, 0, o.z); p.rotation.y = o.ry; return p;
    });
    return (t, p) => {
      people.forEach((q, i) => q.pose({ breathe: t + i, lookX: -0.22, lookY: i < 2 ? 0.25 : -0.25, armR: i === 1 ? [-1.1 + Math.sin(t * 2) * 0.15, 0, -0.25, -0.8] : [-0.45, 0, -0.12, -0.6] }));
      cam.move(p, [0.7, 2.0, 7.8], [-0.4, 2.15, 6.8], [0, 2.55, -5.8], [0, 2.65, -5.8]);
    };
  },

  teacher(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = meadow(ctx, { light: 'day', hilly: 9, trees: 8 });
    ctx.post.bloom = 0.13;
    const gy = loc.height(0, -2);
    add(G.box(3.0, 1.1, 2.2, mat('#8d8070', { rough: 0.95 }), [0, gy + 0.55, -2]));
    const ly = gy + 1.1;
    const teacher = add(ctx.person({ skin: '#d9a67a', hair: '#2c1d12', hairStyle: 'long', jacket: '#e8e0cf', shirt: '#d6cbb4', pants: '#b9ad92', shoes: '#6a5a44' }));
    teacher.position.set(0, ly, -2); teacher.rotation.y = 0.1;
    const crowd = [];
    [[-2.6, 1.6, 0.52, '#3b5a7a'], [-1.2, 2.2, 0.52, '#7a4a3a'], [0.3, 2.4, 0.52, '#3a6a4a'], [1.8, 2.1, 0.52, '#5a3a6a'], [3.0, 1.4, 0.52, '#2f4a5a'], [-3.6, 0.2, 0.5, '#6a5a3a'], [3.7, 0.0, 0.5, '#4a3a5a']].forEach(([x, z, sc, c], i) => {
      const s = add(ctx.person({ scale: 1, jacket: c, skin: i % 2 ? '#d9a67a' : '#c9946c', hair: i % 2 ? '#3a2a1a' : '#20160e' }));
      s.scale.setScalar(sc); s.position.set(x, loc.height(x, z), z); s.rotation.y = Math.PI - (x < 0 ? -0.35 : 0.35);
      crowd.push(s);
    });
    return (t, p) => {
      teacher.pose({ breathe: t, armR: [-2.2 - Math.sin(t * 1.3) * 0.1, 0, -0.3, -0.25], armL: [-0.55, 0, 0.25, -0.9], lookY: Math.sin(t * 0.7) * 0.25, lookX: 0.06 });
      crowd.forEach((q, i) => q.pose({ breathe: t + i, lookX: -0.1, lookY: Math.sin(t * 0.4 + i) * 0.08 }));
      cam.move(p, [-2.6, gy + 2.9, 8.8], [-1.4, gy + 3.1, 7.2], [0.1, ly + 1.1, -2], [0.4, ly + 1.25, -2]);
    };
  },

  watch(ctx) {
    const { cam, add } = ctx;
    const loc = meadow(ctx, { light: 'sunset', hilly: 6, trees: 6 });
    ctx.post.bloom = 0.2;
    makeSunsetGlow(ctx);
    const herd = [[-2.4, 0.4, 0.95, false], [-0.5, -0.4, 0.9, false], [1.5, 0.2, 0.92, false], [3.1, -0.6, 0.88, false], [-1.3, -1.9, 0.86, false], [0.9, -1.8, 0.9, false]].map(([x, z, s]) =>
      makeSheep(ctx, { x, z, s, ry: 2.6 + (x * 0.05), wool: '#f1ead8' }));
    const fake = makeSheep(ctx, { x: 0.25, z: 0.95, s: 1.12, ry: 0.05, fake: true, wool: '#f6f0e0' });
    [...herd, fake].forEach((s) => { s.userData.baseY = loc.height(s.position.x, s.position.z); s.position.y = s.userData.baseY; });
    // shadow wolf looming behind the hill: two glowing eyes and a dark silhouette
    const shadow = add(ctx.G.box(1.5, 1.9, 0.6, ctx.mat('#161a24', { rough: 0.9 }), [1.2, 3.1, -7.4]));
    for (const sx of [-0.45, 0.45]) add(ctx.G.cone(0.22, 0.55, ctx.mat('#161a24', { rough: 0.9 }), [1.2 + sx, 4.25, -7.4], 5));
    add(ctx.G.box(0.8, 0.5, 0.5, ctx.mat('#161a24', { rough: 0.9 }), [1.2, 2.75, -7.1]));
    for (const sx of [-0.33, 0.33]) add(ctx.G.ball(0.15, ctx.mat('#ff4433', { emit: 2.4 }), [1.2 + sx, 3.55, -7.05], 10));
    const dust = ctx.particles({ count: 40, area: [14, 5, 8], center: [0, 2, 0], velocity: [0.12, 0.1, 0], color: '#ffd0a0', size: 0.03, opacity: 0.4, additive: true });
    return (t, p) => {
      herd.forEach((s, i) => poseSheep(s, t + i, { lookY: -0.3 + Math.sin(t * 0.4 + i) * 0.2, lookX: -0.05 }));
      poseSheep(fake, t, { lookX: -0.06, lookY: Math.sin(t * 0.9) * 0.16 });
      shadow.position.y = 3.1 + Math.sin(t * 1.3) * 0.05;
      dust(t);
      cam.move(p, [2.6, loc.height(0, 8) + 1.5, 8.0], [-1.8, loc.height(0, 8) + 1.65, 7.2], [0.4, 1.5, -0.2], [0.4, 1.7, -0.4]);
    };
  },

  reveal(ctx) {
    const { cam, add, G, THREE } = ctx;
    ctx.LOC.space();
    ctx.post.bloom = 0.1;
    const BG = '#0a0c12';
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), new THREE.MeshBasicMaterial({ color: BG }));
    bg.position.set(0, 0, -1.2); add(bg);
    const line = (text, y, { fg = '#e8e4d8', font = 'bold 42px sans-serif', pw = 5.8, ph = 0.56, w = 1040, h = 100 } = {}) => {
      const p = textPlane(ctx, text, { w, h, bg: BG, fg, font, pw, ph }); p.position.set(0, y, 0); return p;
    };
    line('MATTHEW 7:15', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"Watch out for false prophets. They', 1.85);
    line('come to you in sheep\'s clothing, but', 1.25);
    line('inwardly they are ferocious wolves."', 0.65);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.0, 0.02]));
    line('Who have you trusted just because', -1.0, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('they looked safe?', -1.62, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.45, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};

function makeSunsetGlow(ctx) {
  const { G, add, mat } = ctx;
  add(G.ball(2.4, mat('#ffb05a', { emit: 1.1, rough: 0.5 }), [-13, 9, -42], 16));
}
