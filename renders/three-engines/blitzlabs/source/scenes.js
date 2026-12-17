// Scenes for "Can You Get a Whole Game in ONE Click?" — Blitz Labs: mint-and-graphite lab, Bolt the lab bot, OneClick Quest.
const MINT = '#3df0c0';
const MINT2 = '#b7ff3a';
const GRAPH = '#1a2220';

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0e1514', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function labSet(ctx, { lights = 2, power = 9 } = {}) {
  const { LOC, add, G, mat } = ctx;
  LOC.room({ w: 14, d: 14, h: 3.6, lights, lightPower: power, lightColor: '#e6fff6' });
  ctx.post.bloom = 0.2;
  const fl = add(G.plane(14, 14, mat(GRAPH, { rough: 0.7, metal: 0.15 }), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
  const gm = mat(MINT, { emit: 0.55, rough: 0.5 });
  for (let i = -4; i <= 4; i++) {
    add(G.box(14, 0.012, 0.025, gm, [0, 0.035, i * 1.5]));
    add(G.box(0.025, 0.012, 14, gm, [i * 1.5, 0.035, 0]));
  }
  add(G.box(14, 3.6, 0.2, mat('#131a19', { rough: 0.85 }), [0, 1.8, -6.9]));
  for (const x of [-4.5, 4.5]) add(G.box(0.08, 3.2, 0.06, mat(MINT, { emit: 1.1 }), [x, 1.7, -6.78]));
  add(G.box(9.2, 0.08, 0.06, mat(MINT, { emit: 1.1 }), [0, 3.35, -6.78]));
  for (const sx of [-1, 1]) add(G.box(0.2, 3.6, 14, mat('#161e1d', { rough: 0.85 }), [sx * 6.9, 1.8, 0]));
}

function makeFlaskSign(ctx, x = 0, y = 2.55, z = -6.7, s = 1) {
  const { add, G, mat, THREE } = ctx;
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); add(g);
  g.add(G.box(2.3, 2.3, 0.14, mat('#0c1312', { rough: 0.6 }), [0, 0, 0]));
  const edge = mat(MINT, { emit: 1.2 });
  g.add(G.box(2.3, 0.07, 0.18, edge, [0, 1.15, 0.02]), G.box(2.3, 0.07, 0.18, edge, [0, -1.15, 0.02]), G.box(0.07, 2.3, 0.18, edge, [-1.15, 0, 0.02]), G.box(0.07, 2.3, 0.18, edge, [1.15, 0, 0.02]));
  const glass = mat(MINT, { emit: 0.9, rough: 0.3 });
  g.add(G.cone(0.62, 0.95, glass, [0, -0.35, 0.12], 4));
  g.add(G.cyl(0.17, 0.17, 0.5, glass, [0, 0.35, 0.12], 8));
  g.add(G.box(0.5, 0.1, 0.1, glass, [0, 0.64, 0.12]));
  const bolt = mat('#f6ffb0', { emit: 1.6 });
  g.add(G.box(0.16, 0.34, 0.08, bolt, [0.06, 0.02, 0.3]));
  g.add(G.box(0.16, 0.3, 0.08, bolt, [-0.08, -0.3, 0.3]));
  g.add(G.box(0.3, 0.1, 0.08, bolt, [-0.02, -0.16, 0.3]));
  return g;
}

function makeBot(ctx, { s = 1 } = {}) {
  const { add, G, mat, THREE } = ctx;
  const root = new THREE.Group();
  const body = mat('#3a4a45', { rough: 0.55, metal: 0.25 });
  const dark = mat('#222c29', { rough: 0.6, metal: 0.2 });
  const mint = mat(MINT, { emit: 1.1, rough: 0.4 });
  for (const sx of [-1, 1]) {
    root.add(G.box(0.24, 0.46, 0.28, dark, [sx * 0.22, 0.23, 0]));
    root.add(G.box(0.3, 0.12, 0.4, dark, [sx * 0.22, 0.06, 0.05]));
  }
  root.add(G.box(0.84, 0.86, 0.52, body, [0, 0.9, 0]));
  root.add(G.box(0.44, 0.3, 0.05, mint, [0, 1.0, 0.28]));
  root.add(G.box(0.16, 0.16, 0.06, mat('#0c1312'), [0, 1.0, 0.3]));
  const arms = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * 0.53, 1.24, 0);
    p.add(G.box(0.18, 0.62, 0.2, body, [0, -0.31, 0]));
    p.add(G.box(0.2, 0.16, 0.22, mint, [0, -0.66, 0]));
    root.add(p); arms.push(p);
  }
  const head = new THREE.Group(); head.position.set(0, 1.62, 0);
  head.add(G.box(0.64, 0.5, 0.52, body, [0, 0, 0]));
  head.add(G.box(0.5, 0.2, 0.05, mat('#0c1312'), [0, 0.02, 0.27]));
  for (const sx of [-1, 1]) head.add(G.box(0.11, 0.11, 0.04, mint, [sx * 0.13, 0.02, 0.3]));
  head.add(G.cyl(0.03, 0.03, 0.24, dark, [0, 0.37, 0], 6));
  head.add(G.ball(0.075, mint, [0, 0.52, 0], 10));
  root.add(head);
  root.scale.setScalar(s);
  add(root);
  root.userData = { root, armL: arms[0], armR: arms[1], head };
  return root;
}

function poseBot(b, t, o = {}) {
  const u = b.userData;
  u.armL.rotation.z = -(o.armL ?? 0.15) + Math.sin(t * 1.4) * 0.04;
  u.armR.rotation.z = (o.armR ?? 0.15) + Math.sin(t * 1.4 + 1) * 0.04;
  u.armL.rotation.x = o.armLx ?? 0; u.armR.rotation.x = o.armRx ?? 0;
  u.head.rotation.y = (o.lookY ?? 0) + Math.sin(t * 0.9) * 0.08;
  u.head.rotation.x = (o.lookX ?? 0) + Math.sin(t * 0.7) * 0.03;
  u.root.position.y = (o.y ?? 0) + Math.sin(t * 2.2) * 0.025 + (o.jump ?? 0);
}

function grassBlock(ctx, x, y, z, s = 0.6) {
  const { add, G, mat } = ctx;
  add(G.box(s, s * 0.7, s, mat('#7a5a3a', { rough: 0.9 }), [x, y + s * 0.35, z]));
  add(G.box(s * 1.04, s * 0.3, s * 1.04, mat('#4fd06a', { rough: 0.8 }), [x, y + s * 0.78, z]));
}
function coin(ctx, x, y, z) {
  const { add, G, mat } = ctx;
  const c = G.cyl(0.22, 0.22, 0.07, mat('#ffd23f', { metal: 0.8, rough: 0.3, emit: 0.25 }), [x, y, z], 14);
  c.rotation.x = Math.PI / 2; add(c); return c;
}
function pedestal(ctx, x, z, h = 0.55) {
  const { add, G, mat } = ctx;
  add(G.box(1.2, h, 1.2, mat('#2a3532', { rough: 0.6, metal: 0.2 }), [x, h / 2, z]));
  add(G.box(1.26, 0.06, 1.26, mat(MINT, { emit: 0.9 }), [x, h + 0.02, z]));
  return h;
}
function dust(ctx, opts) { return ctx.particles({ color: '#b7ffe6', size: 0.035, opacity: 0.45, additive: true, ...opts }); }

export const scenes = {
  lab_button(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.8, -6.7, 0.72);
    // giant button on a pedestal
    pedestal(ctx, 0.2, -0.6, 0.8);
    const btn = add(G.cyl(0.72, 0.78, 0.34, mat('#ff4a6a', { rough: 0.4, emit: 0.35 }), [0.2, 1.12, -0.6], 20));
    add(G.cyl(0.8, 0.82, 0.1, mat('#e8e4d8', { rough: 0.5 }), [0.2, 0.92, -0.6], 20));
    add(G.box(1.9, 0.42, 1.4, mat('#2a3532', { rough: 0.6 }), [0.2, 0.25, -0.6]));
    const t = textPlane(ctx, 'CLICK', { w: 420, h: 130, bg: '#0c1312', fg: MINT, font: 'bold 104px sans-serif', pw: 1.6, ph: 0.5 }); t.position.set(0.2, 1.16, -0.2); t.rotation.x = -1.1;
    const one = textPlane(ctx, '1 CLICK', { w: 520, h: 150, bg: '#0c1312', fg: MINT2, font: 'bold 120px monospace', pw: 2.2, ph: 0.62 }); one.position.set(0, 2.4, -6.55);
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(-2.2, 0, 0.8); bot.rotation.y = 0.6;
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (tt, p) => {
      btn.position.y = 1.12 + Math.max(0, Math.sin(tt * 2.6)) * 0.06;
      poseBot(bot, tt, { armR: 1.35 + Math.sin(tt * 2.4) * 0.12, lookY: 0.25, lookX: 0.1 });
      dm(tt);
      cam.move(p, [1.0, 1.8, 6.6], [0.2, 1.6, 5.6], [0, 1.45, -1.0], [0, 1.4, -1.1]);
    };
  },

  tool_showcase(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.85, -6.7, 0.65);
    const table = add(ctx.P.desk({ c: '#2a3532', w: 3.4 })); table.position.set(0, 0.15, -0.4);
    add(G.box(3.5, 0.08, 1.0, mat('#3a4a45', { rough: 0.5, metal: 0.2 }), [0, 0.95, -0.4]));
    add(G.box(0.7, 1.0, 0.1, mat('#222c29', { rough: 0.5 }), [0.1, 1.55, -0.4]));
    const scr = textPlane(ctx, 'ONECLICK QUEST', { w: 600, h: 120, bg: '#0c1312', fg: MINT, font: 'bold 78px sans-serif', pw: 2.1, ph: 0.6 }); scr.position.set(0.1, 1.7, -0.33);
    const prompt = textPlane(ctx, '> make me a game', { w: 560, h: 90, bg: '#101a18', fg: '#f3efe6', font: 'bold 56px monospace', pw: 2.1, ph: 0.36 }); prompt.position.set(0.1, 1.28, -0.33);
    grassBlock(ctx, -1.2, 0.99, -0.4, 0.5);
    add(G.box(0.5, 0.5, 0.5, mat('#8a6a42', { rough: 0.8 }), [-0.4, 1.24, -0.4]));
    coin(ctx, 1.1, 1.35, -0.4);
    const bot = makeBot(ctx, { s: 0.82 }); bot.position.set(-2.6, 0, 1.2); bot.rotation.y = 0.8;
    const free = textPlane(ctx, 'FREE', { w: 320, h: 110, bg: '#2a1010', fg: MINT2, font: 'bold 84px sans-serif', pw: 1.2, ph: 0.42 }); free.position.set(2.3, 1.45, -3.3);
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armR: 1.2 + Math.sin(t * 2.4) * 0.12, lookY: 0.25, lookX: 0.12 });
      dm(t);
      cam.move(p, [1.8, 1.8, 6.0], [0.7, 1.6, 4.8], [0, 1.3, -0.4], [0, 1.25, -0.4]);
    };
  },

  generating(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.9, -6.7, 0.6);
    const gen = textPlane(ctx, 'GENERATING', { w: 640, h: 140, bg: '#0c1312', fg: MINT, font: 'bold 96px sans-serif', pw: 3.0, ph: 0.66 }); gen.position.set(0, 2.55, -6.55);
    // progress blocks
    const segs = [];
    for (let i = 0; i < 10; i++) {
      const b = add(G.box(0.46, 0.46, 0.16, mat('#2a3532', { rough: 0.6 }), [-2.3 + i * 0.51, 1.75, -6.4]));
      segs.push(b);
    }
    // appearing blocky level
    const plat = [[-2.4, 0.5, -1.0, 2.2], [-0.2, 1.1, -1.6, 1.8], [2.0, 1.7, -2.2, 2.0], [0.4, 2.4, -3.0, 1.6]];
    plat.forEach(([x, y, z, w]) => {
      add(G.box(w, 0.3, 1.0, mat('#7a5a3a', { rough: 0.9 }), [x, y, z]));
      add(G.box(w * 1.02, 0.14, 1.04, mat('#4fd06a', { rough: 0.8 }), [x, y + 0.2, z]));
    });
    const coins = [coin(ctx, -2.0, 1.15, -1.0), coin(ctx, 0.1, 1.75, -1.6), coin(ctx, 2.2, 2.35, -2.2), coin(ctx, 0.6, 3.05, -3.0)];
    const bot = makeBot(ctx); bot.position.set(-1.4, 0.68, -0.6); bot.rotation.y = 0.9;
    const dm = dust(ctx, { count: 60, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.25, 0] });
    return (t, p) => {
      segs.forEach((b, i) => { const on = p > i / 10 + 0.02; b.material.color.setHex(on ? 0x3df0c0 : 0x2a3532); b.material.emissive.setHex(on ? 0x3df0c0 : 0x000000); b.material.emissiveIntensity = on ? 1.1 : 0; });
      coins.forEach((c, i) => { c.rotation.z = t * 2.4 + i; });
      poseBot(bot, t, { jump: Math.max(0, Math.sin(t * 3.2)) * 0.18, armR: 1.5 + Math.sin(t * 3.2) * 0.2, armL: 0.6, lookY: 0.2 });
      dm(t);
      cam.move(p, [2.6, 1.6, 4.8], [0.6, 2.0, 4.0], [0.2, 1.7, -2.4], [0.2, 1.9, -2.6]);
    };
  },

  build_level(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.95, -6.7, 0.55);
    const plat = [[-2.4, 0.5, -1.0, 2.2], [-0.2, 1.1, -1.6, 1.8], [2.0, 1.7, -2.2, 2.0], [0.4, 2.4, -3.0, 1.6]];
    plat.forEach(([x, y, z, w]) => {
      add(G.box(w, 0.3, 1.0, mat('#7a5a3a', { rough: 0.9 }), [x, y, z]));
      add(G.box(w * 1.02, 0.14, 1.04, mat('#4fd06a', { rough: 0.8 }), [x, y + 0.2, z]));
    });
    const coins = [coin(ctx, -2.0, 1.15, -1.0), coin(ctx, 0.1, 1.75, -1.6), coin(ctx, 2.2, 2.35, -2.2), coin(ctx, 0.6, 3.05, -3.0)];
    for (const [x, z] of [[1.1, -0.9], [1.5, -0.9], [-1.2, -1.5]]) add(G.cone(0.16, 0.34, mat('#d0d6da', { metal: 0.6, rough: 0.3 }), [x, 0.2, z], 6));
    const sign = textPlane(ctx, '5 MIN', { w: 420, h: 140, bg: '#0c1312', fg: MINT2, font: 'bold 110px monospace', pw: 2.0, ph: 0.62 }); sign.position.set(0, 2.9, -5.0);
    const bot = makeBot(ctx); bot.position.set(-1.4, 0.68, -0.6); bot.rotation.y = 0.9;
    const dm = dust(ctx, { count: 60, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.25, 0] });
    return (t, p) => {
      coins.forEach((c, i) => { c.rotation.z = t * 2.4 + i; });
      poseBot(bot, t, { jump: Math.max(0, Math.sin(t * 3.2)) * 0.18, armR: 1.5 + Math.sin(t * 3.2) * 0.2, armL: 0.6, lookY: 0.2 });
      dm(t);
      cam.move(p, [2.6, 1.5, 4.6], [0.6, 1.9, 3.8], [0.2, 1.6, -1.6], [0.2, 1.8, -1.8]);
    };
  },

  ask(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 3.0, -6.7, 0.5);
    const cards = [['YOU', '#1f5a4a', MINT], ['ONECLICK', '#5a2a6a', '#ff9ae0']];
    cards.forEach(([label, bg, fg], i) => {
      const x = -1.55 + i * 3.1;
      add(G.box(2.3, 2.6, 0.16, mat(bg, { rough: 0.6 }), [x, 1.8, -2.6]));
      add(G.box(2.36, 0.1, 0.2, mat(fg, { emit: 0.9 }), [x, 3.08, -2.6]));
      const tp = textPlane(ctx, label, { w: 560, h: 140, bg, fg, font: 'bold 92px sans-serif', pw: 1.9, ph: 0.48 }); tp.position.set(x, 2.2, -2.5);
    });
    const q = textPlane(ctx, 'WHO GETS CREDIT?', { w: 760, h: 120, bg: '#0c1312', fg: MINT2, font: 'bold 82px sans-serif', pw: 3.4, ph: 0.56 }); q.position.set(0, 3.15, -5.0);
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(0, 0, 1.2); bot.rotation.y = 0.05;
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armL: 1.5 + Math.sin(t * 2.2) * 0.15, armR: 1.5 + Math.sin(t * 2.2 + Math.PI) * 0.15, lookY: Math.sin(t * 1.6) * 0.4 });
      dm(t);
      cam.move(p, [0.5, 1.9, 6.8], [-0.2, 1.8, 5.8], [0, 1.7, -2.2], [0, 1.65, -2.2]);
    };
  },

  fineprint(ctx) {
    const { cam, add, G, mat, THREE } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 3.0, -6.7, 0.5);
    // splash screen + big locked button
    add(G.box(4.4, 2.1, 0.16, mat('#2a1010', { rough: 0.6 }), [0, 2.15, -3.6]));
    const made = textPlane(ctx, 'MADE BY ONECLICK', { w: 760, h: 130, bg: '#2a1010', fg: '#ff9ae0', font: 'bold 88px sans-serif', pw: 3.6, ph: 0.62 }); made.position.set(0, 2.55, -3.5);
    const bow = textPlane(ctx, 'I BOW TO ONECLICK', { w: 760, h: 120, bg: '#0c1312', fg: MINT2, font: 'bold 76px sans-serif', pw: 3.4, ph: 0.54 }); bow.position.set(0, 1.85, -3.5);
    const btn = add(G.box(3.6, 0.62, 0.4, mat('#5a2a6a', { rough: 0.4, emit: 0.3 }), [0, 0.72, -1.6]));
    const btnT = textPlane(ctx, 'CONTINUE', { w: 560, h: 110, bg: '#5a2a6a', fg: '#ffffff', font: 'bold 80px sans-serif', pw: 2.8, ph: 0.5 }); btnT.position.set(0, 0.72, -1.38);
    for (let i = 0; i < 5; i++) {
      const x = -2.4 + i * 1.2;
      add(G.box(0.7, 0.66, 0.6, mat('#2f3d39', { rough: 0.6 }), [x, 0.4, 1.6]));
      add(G.box(0.24, 0.2, 0.08, mat('#ffd23f', { metal: 0.7, rough: 0.3, emit: 0.3 }), [x, 0.45, 1.92]));
    }
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(2.6, 0, 1.2); bot.rotation.y = -0.55;
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armL: 1.4 + Math.sin(t * 2.6) * 0.15, lookY: Math.sin(t * 1.8) * 0.35 });
      btn.position.y = 0.72 + Math.sin(t * 3.4) * 0.025;
      dm(t);
      cam.move(p, [0.9, 1.9, 6.6], [0.2, 1.75, 5.6], [0, 1.75, -2.2], [0, 1.7, -2.2]);
    };
  },

  timer_end(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 3.05, -6.7, 0.5);
    const timer = textPlane(ctx, '0:00', { w: 420, h: 150, bg: '#2a1010', fg: '#ff6b5c', font: 'bold 110px monospace', pw: 2.0, ph: 0.72 }); timer.position.set(0, 2.9, -6.5);
    const line = textPlane(ctx, 'THE GAME WAS FREE', { w: 760, h: 120, bg: '#0c1312', fg: MINT, font: 'bold 78px sans-serif', pw: 3.4, ph: 0.54 }); line.position.set(0, 2.2, -6.5);
    const bot = makeBot(ctx, { s: 0.9 }); bot.position.set(0, 0, 0.6); bot.rotation.y = 0.05;
    let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const cols = ['#4fd06a', '#5a3a8a', '#3a6ad0', '#ff5ad0', '#ffd23f', '#3a4a45', '#7a5a3a'];
    for (let i = 0; i < 46; i++) {
      const a = rnd() * Math.PI * 2, d = 1.1 + rnd() * 2.4, s = 0.22 + rnd() * 0.3;
      add(G.box(s, s, s, mat(cols[i % cols.length], { rough: 0.7 }), [Math.cos(a) * d, s / 2 + (i % 5 === 0 ? 0.3 : 0), 0.6 + Math.sin(a) * d * 0.8]));
    }
    // a small "Made by OneClick" screen hovering by the bot
    add(G.box(1.7, 0.5, 0.1, mat('#5a2a6a', { rough: 0.5, emit: 0.3 }), [-2.4, 1.9, -0.6]));
    const tag = textPlane(ctx, 'MADE BY ONECLICK', { w: 560, h: 100, bg: '#5a2a6a', fg: '#ffd6f4', font: 'bold 68px sans-serif', pw: 1.62, ph: 0.3 }); tag.position.set(-2.4, 1.9, -0.54);
    const dm = dust(ctx, { count: 60, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armL: 0.3, armR: 0.3, lookY: Math.sin(t * 1.2) * 0.5, lookX: 0.1 });
      dm(t);
      cam.move(p, [0.5, 1.7, 5.6], [0.2, 1.85, 6.5], [0, 1.45, 0.2], [0, 1.4, 0.2]);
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
    line('MATTHEW 4:9', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"All this I will give you," he said,', 1.9);
    line('"if you bow down and worship me."', 1.3);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.65, 0.02]));
    line('What is one thing you would', -0.35, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('never trade?', -0.97, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -1.85, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#b7ffe6', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
