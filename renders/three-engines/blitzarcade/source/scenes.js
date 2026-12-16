// Scenes for "I Beat a Game With My Last Two Coins" — Blitz Arcade ad: blocky arcade + SCRAP KING yard.
const GOLD = '#ffd23f';
const PINK = '#ff5ad0';
const CYAN = '#7ff0ff';
const PURPLE = '#5a3a8a';
const DARK = '#141b1a';

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0e1514', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function arcadeRoom(ctx, { lights = 2, power = 9, wall = '#171226' } = {}) {
  const { LOC, add, G, mat } = ctx;
  LOC.room({ w: 16, d: 20, h: 3.6, lights, lightPower: power, lightColor: '#ffe9f6' });
  ctx.post.bloom = 0.24;
  const fl = add(G.plane(20, 20, mat('#1a1428', { rough: 0.55, metal: 0.15 }), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
  // checker floor tiles
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
    if ((i + j) % 2 === 0) add(G.box(1.5, 0.02, 1.5, mat('#241a3a', { rough: 0.6 }), [i * 1.5, 0.03, j * 1.5]));
  }
  add(G.box(16, 3.6, 0.2, mat(wall, { rough: 0.85 }), [0, 1.8, -9.9]));
  for (const x of [-5.2, 5.2]) add(G.box(0.09, 3.3, 0.06, mat(PINK, { emit: 1.2 }), [x, 1.7, -9.78]));
  add(G.box(10.6, 0.09, 0.06, mat(CYAN, { emit: 1.2 }), [0, 3.35, -9.78]));
  for (const sx of [-1, 1]) add(G.box(0.2, 3.6, 20, mat('#1c1530', { rough: 0.85 }), [sx * 7.9, 1.8, 0]));
  return { add, G, mat };
}

function parts(ctx, x, y, z, s = 1, ry = 0) {
  const { add, G } = ctx;
  const c = Math.cos(ry), sn = Math.sin(ry);
  const w = (o) => [x + (o[0] * c + o[2] * sn) * s, y + o[1] * s, z + (-o[0] * sn + o[2] * c) * s];
  return {
    box: (bw, bh, bd, m, off) => add(G.box(bw * s, bh * s, bd * s, m, w(off))),
    cyl: (rt, rb, h, m, off, seg = 12) => add(G.cyl(rt * s, rb * s, h * s, m, w(off), seg)),
  };
}

function cabinet(ctx, x, z, { label = 'SCRAP KING', screen = CYAN, body = PURPLE, s = 1, ry = 0 } = {}) {
  const { mat } = ctx;
  const P = parts(ctx, x, 0, z, s, ry);
  P.box(1.3, 2.1, 0.9, mat(body, { rough: 0.55, metal: 0.15 }), [0, 1.05, 0]);
  P.box(1.36, 0.5, 0.96, mat('#2a1f3a', { rough: 0.6 }), [0, 0.25, 0]);
  P.box(1.1, 0.7, 0.08, mat('#0c1312'), [0, 1.55, 0.47]);
  const scr = P.box(0.94, 0.54, 0.05, mat(screen, { emit: 1.5 }), [0, 1.55, 0.52]);
  P.box(1.34, 0.12, 0.94, mat(GOLD, { emit: 0.9 }), [0, 2.08, 0]);
  P.box(1.0, 0.14, 0.5, mat('#3a2a55', { rough: 0.5 }), [0, 1.05, 0.62]);
  P.cyl(0.035, 0.035, 0.3, mat('#d0d6da', { metal: 0.7, rough: 0.3 }), [-0.28, 1.24, 0.62], 8);
  ctx.add(ctx.G.ball(0.09 * s, mat('#ff4a5a', { emit: 0.5 }), [x - 0.28 * s, 1.42 * s, z + 0.62 * s], 10));
  for (const bx of [0.05, 0.22, 0.39]) P.cyl(0.055, 0.055, 0.05, mat(bx === 0.22 ? GOLD : '#ff4a5a', { emit: 0.8 }), [bx, 1.14, 0.62], 10);
  P.box(0.5, 0.1, 0.04, mat('#0c1312'), [0, 0.7, 0.47]);
  const tp = textPlane(ctx, label, { w: 520, h: 110, bg: '#0c1312', fg: GOLD, font: 'bold 76px sans-serif', pw: 1.2 * s, ph: 0.26 * s });
  tp.position.set(x, 2.32 * s, z + 0.02); tp.rotation.y = ry;
  return { scr };
}

function coin(ctx, x, y, z, s = 1) {
  const { add, G, mat } = ctx;
  const c = G.cyl(0.22 * s, 0.22 * s, 0.07 * s, mat(GOLD, { metal: 0.85, rough: 0.25, emit: 0.35 }), [x, y, z], 16);
  c.rotation.x = Math.PI / 2; add(c); return c;
}

function junk(ctx, kind, x, y, z, s = 1) {
  const { mat } = ctx;
  const P = parts(ctx, x, y, z, s);
  if (kind === 'motor') { P.cyl(0.28, 0.28, 0.5, mat('#8a96a0', { metal: 0.6, rough: 0.35 }), [0, 0.28, 0], 12); P.box(0.16, 0.16, 0.16, mat('#ff4a5a'), [0, 0.6, 0]); }
  if (kind === 'belt') { P.cyl(0.3, 0.3, 0.12, mat('#2a2f36', { rough: 0.8 }), [0, 0.3, 0], 14); P.cyl(0.12, 0.12, 0.14, mat('#c0c8d0', { metal: 0.6 }), [0, 0.3, 0], 10); }
  if (kind === 'fan') { P.cyl(0.3, 0.3, 0.1, mat('#5a6a7a', { metal: 0.5 }), [0, 0.3, 0], 12); P.box(0.5, 0.06, 0.06, mat('#d0d6da', { metal: 0.6 }), [0, 0.3, 0.08]); }
  if (kind === 'stove') { P.box(0.5, 0.5, 0.45, mat('#c8c2b4', { rough: 0.6 }), [0, 0.25, 0]); P.box(0.3, 0.2, 0.04, mat('#2a2f36'), [0, 0.25, 0.24]); }
  if (kind === 'clock') { P.cyl(0.28, 0.28, 0.1, mat('#b07a3a', { rough: 0.6 }), [0, 0.3, 0], 14); P.box(0.04, 0.2, 0.04, mat('#141b1a'), [0, 0.36, 0.07]); }
  if (kind === 'furnace') { P.box(0.55, 0.62, 0.5, mat('#6a4a3a', { rough: 0.7 }), [0, 0.31, 0]); P.box(0.28, 0.2, 0.04, mat('#ff8a3a', { emit: 1.4 }), [0, 0.3, 0.26]); }
  if (kind === 'bin') { P.box(0.5, 0.42, 0.42, mat('#3a6ad0', { rough: 0.6 }), [0, 0.21, 0]); }
  return { P, x, y, z, s };
}

function grinder(ctx, x, y, z, s = 1) {
  const { mat } = ctx;
  const P = parts(ctx, x, y, z, s);
  P.box(1.5, 1.35, 1.1, mat('#3a4a55', { rough: 0.5, metal: 0.35 }), [0, 0.675, 0]);
  P.box(1.56, 0.14, 1.16, mat('#8a96a0', { rough: 0.5, metal: 0.3 }), [0, 1.4, 0]);
  P.box(1.0, 0.55, 0.06, mat('#101418'), [0, 0.85, 0.57]);
  P.box(0.78, 0.32, 0.05, mat('#ffb03a', { emit: 1.3 }), [0, 0.85, 0.61]);
  P.box(0.9, 0.14, 0.06, mat('#ff8a3a', { emit: 1.0 }), [0, 0.3, 0.57]);
  for (const sx of [-0.55, 0.55]) { const w = P.cyl(0.2, 0.2, 0.14, mat('#8a96a0', { metal: 0.7, rough: 0.3 }), [sx, 0.2, 0.56], 12); w.rotation.x = Math.PI / 2; }
  return { P, x, y, z, s };
}

function truck(ctx, x, z, s = 1, ry = 0) {
  const { mat } = ctx;
  const P = parts(ctx, x, 0, z, s, ry);
  P.box(2.4, 1.3, 1.4, mat('#c8a03a', { rough: 0.6 }), [-0.5, 1.05, 0]);
  P.box(1.1, 1.1, 1.3, mat('#3a6ad0', { rough: 0.5 }), [1.1, 0.95, 0]);
  P.box(0.8, 0.4, 0.05, mat(CYAN, { emit: 1.2 }), [1.1, 1.15, 0.66]);
  for (const wx of [-1.1, 0.9]) for (const wz of [-0.7, 0.7]) { const w = P.cyl(0.34, 0.34, 0.24, mat('#1a1a1e', { rough: 0.8 }), [wx, 0.34, wz], 12); w.rotation.x = Math.PI / 2; }
  return P;
}

function dust(ctx, opts) { return ctx.particles({ color: '#ffe9a8', size: 0.035, opacity: 0.45, additive: true, ...opts }); }

export const scenes = {
  arcade_cabinet(ctx) {
    const { cam, add, G, mat } = ctx;
    arcadeRoom(ctx);
    const cab = cabinet(ctx, 0, -3.4, { s: 1.0 });
    const c1 = coin(ctx, -0.85, 1.5, 0.4, 0.6);
    const c2 = coin(ctx, 0.85, 1.5, 0.4, 0.6);
    const sign = textPlane(ctx, '0 CREDITS', { w: 420, h: 110, bg: '#2a1010', fg: '#ff6b5c', font: 'bold 72px monospace', pw: 2.0, ph: 0.52 });
    sign.position.set(0, 3.25, -6.6);
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      c1.rotation.z = t * 3.2; c2.rotation.z = -t * 3.2 + 1;
      c1.position.y = 1.5 + Math.sin(t * 2.4) * 0.08; c2.position.y = 1.5 + Math.sin(t * 2.4 + 1.6) * 0.08;
      cab.scr.material.color.setHex(0x7ff0ff);
      dm(t);
      cam.move(p, [0.5, 1.45, 7.8], [0.2, 1.35, 6.8], [0, 1.5, -2.2], [0, 1.45, -2.2]);
    };
  },

  coin_slot(ctx) {
    const { cam, add, G, mat } = ctx;
    arcadeRoom(ctx);
    const cab = cabinet(ctx, 0, -2.8, { s: 1.0 });
    const c1 = coin(ctx, -0.32, 1.75, 0.0, 0.55);
    const c2 = coin(ctx, 0.32, 1.75, 0.0, 0.55);
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      const k1 = ctx.smooth(0.15, 0.45, p), k2 = ctx.smooth(0.5, 0.8, p);
      c1.position.set(-0.32 + k1 * 0.1, 1.75 - k1 * 1.0, 0.0 - k1 * 2.2); c1.rotation.z = t * 6 * (1 - k1);
      c2.position.set(0.32 - k2 * 0.1, 1.75 - k2 * 1.0, 0.0 - k2 * 2.2); c2.rotation.z = -t * 6 * (1 - k2);
      dm(t);
      cam.move(p, [0.3, 1.5, 5.8], [0.1, 1.42, 5.0], [0, 1.45, -2.0], [0, 1.4, -2.0]);
    };
  },

  scrap_yard(ctx) {
    const { cam, add, G, mat } = ctx;
    ctx.LOC.room({ w: 18, d: 20, h: 4.2, lights: 2, lightPower: 10, lightColor: '#fff0d8' });
    ctx.post.bloom = 0.18;
    const fl = add(G.plane(20, 20, mat('#3a3328', { rough: 0.95 }), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
    add(G.box(18, 4.2, 0.2, mat('#2a2a30', { rough: 0.9 }), [0, 2.1, -8.9]));
    // fence back
    for (let i = -5; i <= 5; i++) add(G.box(0.12, 1.8, 0.12, mat('#5a6a70', { metal: 0.4 }), [i * 1.3, 0.9, -5.6]));
    add(G.box(13.2, 0.1, 0.08, mat('#5a6a70', { metal: 0.4 }), [0, 1.6, -5.6]));
    add(G.box(13.2, 0.1, 0.08, mat('#5a6a70', { metal: 0.4 }), [0, 0.7, -5.6]));
    // junk piles
    let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const cols = ['#8a6a42', '#5a6a7a', '#c8a03a', '#7a4a3a', '#3a6ad0', '#6a7a5a'];
    for (let i = 0; i < 34; i++) {
      const x = -4.4 + rnd() * 8.8, z = -5 + rnd() * 3.2, s = 0.3 + rnd() * 0.45;
      add(G.box(s, s, s, mat(cols[i % cols.length], { rough: 0.8 }), [x, s / 2 + (i % 4 === 0 ? 0.35 : 0), z]));
    }
    grinder(ctx, 0.3, 0, -1.8, 0.85);
    junk(ctx, 'motor', -1.6, 0, -0.6, 0.9);
    junk(ctx, 'belt', -0.7, 0, -0.4, 0.9);
    junk(ctx, 'fan', 1.4, 0, -0.4, 0.9);
    junk(ctx, 'stove', 2.2, 0, -1.0, 0.85);
    const sign = textPlane(ctx, 'SCRAP KING', { w: 620, h: 130, bg: '#1a1428', fg: GOLD, font: 'bold 92px sans-serif', pw: 3.4, ph: 0.72 });
    sign.position.set(0, 3.15, -5.4);
    const dm = dust(ctx, { count: 60, area: [12, 4, 8], center: [0, 2, -2], velocity: [0.12, 0.2, 0] });
    return (t, p) => {
      dm(t);
      cam.move(p, [1.0, 1.45, 8.4], [-0.7, 1.35, 7.6], [0, 1.25, -1.8], [0, 1.2, -1.8]);
    };
  },

  grinder(ctx) {
    const { cam, add, G, mat } = ctx;
    ctx.LOC.room({ w: 18, d: 20, h: 4.2, lights: 2, lightPower: 10, lightColor: '#fff0d8' });
    ctx.post.bloom = 0.2;
    const fl = add(G.plane(20, 20, mat('#3a3328', { rough: 0.95 }), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
    add(G.box(18, 4.2, 0.2, mat('#2a2a30', { rough: 0.9 }), [0, 2.1, -8.9]));
    grinder(ctx, 0, 0, -1.8, 1.0);
    const m = junk(ctx, 'motor', -1.3, 0, 0.2, 0.95);
    const b = junk(ctx, 'belt', 1.3, 0, 0.2, 0.95);
    const cash = textPlane(ctx, '+$90', { w: 420, h: 150, bg: '#0c2a14', fg: '#7dff8a', font: 'bold 110px monospace', pw: 2.3, ph: 0.8 });
    cash.position.set(0, 2.3, -1.2);
    const dm = dust(ctx, { count: 70, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.15, 0.25, 0] });
    return (t, p) => {
      const k = ctx.smooth(0.12, 0.5, p);
      cash.visible = p > 0.45;
      dm(t);
      cam.move(p, [0.8, 1.45, 7.4], [-0.5, 1.35, 6.6], [0, 1.3, -1.6], [0, 1.25, -1.6]);
    };
  },

  combo(ctx) {
    const { cam, add, G, mat } = ctx;
    ctx.LOC.room({ w: 18, d: 20, h: 4.2, lights: 2, lightPower: 10, lightColor: '#fff0d8' });
    ctx.post.bloom = 0.2;
    const fl = add(G.plane(20, 20, mat('#3a3328', { rough: 0.95 }), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
    add(G.box(18, 4.2, 0.2, mat('#2a2a30', { rough: 0.9 }), [0, 2.1, -8.9]));
    // conveyor
    add(G.box(5.4, 0.3, 1.4, mat('#2a2f36', { rough: 0.6, metal: 0.3 }), [0, 0.75, -1.2]));
    for (let i = 0; i < 7; i++) add(G.cyl(0.16, 0.16, 1.5, mat('#8a96a0', { metal: 0.6 }), [-2.4 + i * 0.8, 0.72, -1.2], 10)).rotation.x = Math.PI / 2;
    grinder(ctx, 2.7, 0, -1.2, 0.8);
    const kinds = ['fan', 'stove', 'clock', 'furnace', 'bin', 'fan', 'stove'];
    kinds.forEach((k, i) => junk(ctx, k, -2.0 + i * 0.68, 0.9, -1.2, 0.8));
    const score = textPlane(ctx, '$1,562', { w: 480, h: 150, bg: '#0c2a14', fg: '#7dff8a', font: 'bold 110px monospace', pw: 2.5, ph: 0.8 });
    score.position.set(0, 2.35, -2.4);
    const dm = dust(ctx, { count: 70, area: [12, 4, 8], center: [0, 2, -2], velocity: [0.2, 0.25, 0] });
    return (t, p) => {
      dm(t);
      cam.move(p, [1.0, 1.5, 7.0], [-0.8, 1.4, 6.2], [0, 1.3, -1.4], [0, 1.25, -1.4]);
    };
  },

  last_load(ctx) {
    const { cam, add, G, mat } = ctx;
    ctx.LOC.room({ w: 18, d: 20, h: 4.2, lights: 2, lightPower: 10, lightColor: '#fff0d8' });
    ctx.post.bloom = 0.2;
    const fl = add(G.plane(20, 20, mat('#3a3328', { rough: 0.95 }), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
    add(G.box(18, 4.2, 0.2, mat('#2a2a30', { rough: 0.9 }), [0, 2.1, -8.9]));
    const tr = truck(ctx, 1.15, -4.8, 0.7, 0.15);
    // five load lights
    for (let i = 0; i < 5; i++) {
      const x = -2.0 + i * 1.0;
      add(G.box(0.7, 0.7, 0.16, mat('#2a1f3a', { rough: 0.6 }), [x, 3.0, -4.6]));
      add(G.box(0.5, 0.5, 0.08, mat(i < 4 ? '#7dff8a' : GOLD, { emit: 1.5 }), [x, 3.0, -4.5]));
    }
    const paid = textPlane(ctx, 'FIVE LOADS PAID', { w: 720, h: 130, bg: '#0c2a14', fg: '#7dff8a', font: 'bold 84px sans-serif', pw: 3.8, ph: 0.7 });
    paid.position.set(0, 2.1, -4.4);
    const total = textPlane(ctx, '$1,562', { w: 480, h: 150, bg: '#0c1312', fg: GOLD, font: 'bold 110px monospace', pw: 2.5, ph: 0.8 });
    total.position.set(0, 1.3, -4.4);
    const dm = dust(ctx, { count: 70, area: [12, 4, 8], center: [0, 2, -2], velocity: [0.15, 0.25, 0] });
    return (t, p) => {
      dm(t);
      cam.move(p, [-1.2, 1.5, 7.6], [0.8, 1.4, 6.8], [0, 1.55, -3.0], [0, 1.5, -3.0]);
    };
  },

  win_screen(ctx) {
    const { cam, add, G, mat } = ctx;
    arcadeRoom(ctx);
    const cab = cabinet(ctx, 0, -2.8, { s: 1.0, screen: '#7dff8a' });
    const c1 = coin(ctx, -1.4, 1.2, 0.4, 0.7), c2 = coin(ctx, 1.4, 1.2, 0.4, 0.7);
    // confetti
    let sd = 23; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const cols = [GOLD, PINK, CYAN, '#7dff8a', '#ff8a3a'];
    const conf = [];
    for (let i = 0; i < 40; i++) conf.push({ m: add(G.box(0.14, 0.14, 0.04, mat(cols[i % cols.length], { emit: 0.8 }), [0, 0, 0])), x: -2.6 + rnd() * 5.2, y0: 1 + rnd() * 3.2, sp: 0.5 + rnd() * 0.8, ph: rnd() * 6 });
    const dm = dust(ctx, { count: 60, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      c1.rotation.z = t * 3; c2.rotation.z = -t * 3;
      conf.forEach((c) => { c.m.position.set(c.x + Math.sin(t * 2 + c.ph) * 0.2, ((c.y0 - t * c.sp) % 3.4 + 3.4) % 3.4 + 0.3, 0.6 + Math.sin(c.ph) * 0.6); c.m.rotation.set(t * 3 + c.ph, t * 2, 0); });
      dm(t);
      cam.move(p, [0.5, 1.45, 7.6], [0.2, 1.35, 6.6], [0, 1.55, -2.2], [0, 1.5, -2.2]);
    };
  },

  arcade_row(ctx) {
    const { cam, add, G, mat } = ctx;
    arcadeRoom(ctx);
    cabinet(ctx, -2.5, -3.8, { s: 0.85, label: 'THE VACANCY', body: '#3a2a55', screen: '#ff8a3a', ry: 0.25 });
    cabinet(ctx, 0, -3.5, { s: 0.95, ry: 0 });
    cabinet(ctx, 2.5, -3.8, { s: 0.85, label: 'SCRAP KING', body: '#2a4a5a', screen: CYAN, ry: -0.25 });
    const sign = textPlane(ctx, 'ARCADE VAULT', { w: 760, h: 140, bg: '#0c1312', fg: GOLD, font: 'bold 96px sans-serif', pw: 4.0, ph: 0.74 });
    sign.position.set(0, 2.8, -7.2);
    const c1 = coin(ctx, -1.1, 1.3, 0.6, 0.65), c2 = coin(ctx, 1.1, 1.3, 0.6, 0.65);
    const dm = dust(ctx, { count: 60, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      c1.rotation.z = t * 3; c2.rotation.z = -t * 3;
      c1.position.y = 1.3 + Math.sin(t * 2.2) * 0.08; c2.position.y = 1.3 + Math.sin(t * 2.2 + 1.5) * 0.08;
      dm(t);
      cam.move(p, [0.8, 1.5, 8.6], [-0.6, 1.4, 7.6], [0, 1.55, -2.4], [0, 1.5, -2.4]);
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
    line('MARK 12:43', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"She out of her poverty put in all', 1.95);
    line('she had to live on."', 1.38);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.78, 0.02]));
    line('What would you give your', -0.15, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('last two coins for?', -0.77, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -1.55, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    line('SCRAP KING  ·  PLAY FREE AT ARCADE VAULT', -2.55, { fg: '#9fb0c8', font: 'bold 30px sans-serif', pw: 5.6, ph: 0.36, w: 1040, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe9a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
