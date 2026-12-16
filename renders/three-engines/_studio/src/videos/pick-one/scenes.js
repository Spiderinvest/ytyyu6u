// Scenes for "Can You Pick Just ONE?" — Blitz Labs: mint-and-graphite lab, blocky game sets, Bolt the lab bot.
const MINT = '#3df0c0';
const MINT2 = '#b7ff3a';
const GRAPH = '#1a2220';
const GRAPH2 = '#2a3532';

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0e1514', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function labSet(ctx, { lights = 2, power = 9 } = {}) {
  const { LOC, add, G, mat, THREE } = ctx;
  LOC.room({ w: 14, d: 14, h: 3.6, lights, lightPower: power, lightColor: '#e6fff6' });
  ctx.post.bloom = 0.2;
  // graphite floor + mint grid
  const fl = add(G.plane(14, 14, mat(GRAPH, { rough: 0.7, metal: 0.15 }), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
  const gm = mat(MINT, { emit: 0.55, rough: 0.5 });
  for (let i = -4; i <= 4; i++) {
    add(G.box(14, 0.012, 0.025, gm, [0, 0.035, i * 1.5]));
    add(G.box(0.025, 0.012, 14, gm, [i * 1.5, 0.035, 0]));
  }
  // graphite back wall with mint strips
  add(G.box(14, 3.6, 0.2, mat('#131a19', { rough: 0.85 }), [0, 1.8, -6.9]));
  for (const x of [-4.5, 4.5]) add(G.box(0.08, 3.2, 0.06, mat(MINT, { emit: 1.1 }), [x, 1.7, -6.78]));
  add(G.box(9.2, 0.08, 0.06, mat(MINT, { emit: 1.1 }), [0, 3.35, -6.78]));
  // side wall panels
  for (const sx of [-1, 1]) add(G.box(0.2, 3.6, 14, mat('#161e1d', { rough: 0.85 }), [sx * 6.9, 1.8, 0]));
  return { add, G, mat, THREE };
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
  lab_bench(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.75, -6.7, 0.9);
    const timer = textPlane(ctx, '5:00', { w: 420, h: 150, bg: '#0c1312', fg: MINT, font: 'bold 110px monospace', pw: 2.2, ph: 0.78 }); timer.position.set(0, 2.75, -6.55);
    const bot = makeBot(ctx, { s: 0.72 }); bot.position.set(-1.25, 0, 1.7); bot.rotation.y = 0.5;
    const tiles = [[-1.65, 'grass'], [-0.55, 'arcade'], [0.55, 'portal'], [1.65, 'cube']];
    tiles.forEach(([x, kind]) => {
      const h = pedestal(ctx, x, -1.7, 0.5);
      if (kind === 'grass') grassBlock(ctx, x, h + 0.05, -1.7, 0.62);
      if (kind === 'arcade') { add(G.box(0.62, 0.9, 0.5, mat('#5a3a8a', { rough: 0.6 }), [x, h + 0.5, -1.7])); add(G.box(0.44, 0.3, 0.05, mat('#7ff0ff', { emit: 1.4 }), [x, h + 0.66, -1.43])); add(G.box(0.5, 0.12, 0.3, mat('#2a1f3a'), [x, h + 0.2, -1.4])); }
      if (kind === 'portal') { const t = new THREE_Torus(ctx, 0.34, 0.09, '#ff5ad0'); t.position.set(x, h + 0.55, -1.7); add(t); }
      if (kind === 'cube') { add(G.box(0.56, 0.56, 0.56, mat('#3a6ad0', { rough: 0.5 }), [x, h + 0.33, -1.7])); add(G.box(0.58, 0.14, 0.58, mat('#ffd23f', { emit: 0.5 }), [x, h + 0.33, -1.7])); }
    });
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armR: 0.5 + Math.sin(t * 2) * 0.1, armL: 0.35, lookY: -0.1 });
      dm(t);
      cam.move(p, [0.7, 1.8, 7.2], [0.2, 1.65, 6.2], [0, 1.5, -1.6], [0, 1.45, -1.6]);
    };
  },

  tool_showcase(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.8, -6.7, 0.75);
    const table = add(ctx.P.desk({ c: '#2a3532', w: 3.4 })); table.position.set(0, 0.15, -0.4);
    add(G.box(3.5, 0.08, 1.0, mat('#3a4a45', { rough: 0.5, metal: 0.2 }), [0, 0.95, -0.4]));
    grassBlock(ctx, -1.2, 0.99, -0.4, 0.5);
    add(G.box(0.5, 0.5, 0.5, mat('#8a6a42', { rough: 0.8 }), [-0.4, 1.24, -0.4]));
    coin(ctx, 0.35, 1.35, -0.4);
    const t = new THREE_Torus(ctx, 0.3, 0.08, MINT); t.position.set(1.05, 1.3, -0.4); add(t);
    add(G.box(0.5, 0.34, 0.4, mat('#5a3a8a', { rough: 0.6 }), [1.75, 1.16, -0.4]));
    add(G.box(0.36, 0.22, 0.05, mat('#7ff0ff', { emit: 1.4 }), [1.75, 1.2, -0.18]));
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(-2.7, 0, 1.3); bot.rotation.y = 0.8;
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t2, p) => {
      poseBot(bot, t2, { armR: 1.15 + Math.sin(t2 * 2.4) * 0.12, lookY: 0.25, lookX: 0.12 });
      dm(t2);
      cam.move(p, [1.7, 1.75, 5.6], [0.7, 1.6, 4.7], [0, 1.25, -0.4], [0, 1.2, -0.4]);
    };
  },

  style_choice(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.85, -6.7, 0.7);
    const xs = [-1.75, 0, 1.75];
    xs.forEach((x) => pedestal(ctx, x, -1.5, 0.5));
    // cute: pastel house + heart
    add(G.box(0.7, 0.5, 0.6, mat('#ffc6e0', { rough: 0.7 }), [-1.75, 0.8, -1.5]));
    add(G.cone(0.55, 0.45, mat('#ff8ac2', { rough: 0.7 }), [-1.75, 1.3, -1.5], 4));
    add(G.box(0.2, 0.3, 0.05, mat('#fff0f6'), [-1.75, 0.72, -1.18]));
    // retro: pixel blocks + arcade
    add(G.box(0.6, 0.9, 0.5, mat('#5a3a8a', { rough: 0.6 }), [0, 1.0, -1.5]));
    add(G.box(0.42, 0.28, 0.05, mat('#7ff0ff', { emit: 1.4 }), [0, 1.15, -1.23]));
    add(G.box(0.5, 0.1, 0.28, mat('#2a1f3a'), [0, 0.68, -1.2]));
    // neon: dark tower with mint/pink strips
    add(G.box(0.55, 0.95, 0.55, mat('#141b1a', { rough: 0.5 }), [1.75, 1.02, -1.5]));
    add(G.box(0.58, 0.1, 0.58, mat('#ff5ad0', { emit: 1.6 }), [1.75, 1.3, -1.5]));
    add(G.box(0.58, 0.1, 0.58, mat(MINT, { emit: 1.6 }), [1.75, 0.95, -1.5]));
    add(G.box(0.58, 0.1, 0.58, mat('#ff5ad0', { emit: 1.6 }), [1.75, 0.6, -1.5]));
    const bot = makeBot(ctx, { s: 0.72 }); bot.position.set(-1.5, 0, 1.9); bot.rotation.y = 0.5;
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armL: 1.25 + Math.sin(t * 2.2) * 0.15, armR: 1.25 + Math.sin(t * 2.2 + Math.PI) * 0.15, lookY: Math.sin(t * 1.6) * 0.45 });
      dm(t);
      cam.move(p, [0.5, 2.0, 7.2], [-0.2, 1.85, 6.2], [0, 1.35, -1.4], [0, 1.3, -1.4]);
    };
  },

  sound_choice(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.9, -6.7, 0.65);
    const shelf = add(G.box(6.4, 0.16, 0.9, mat('#2a3532', { rough: 0.6 }), [0, 1.15, -1.6]));
    const bars = [];
    for (let i = 0; i < 5; i++) {
      const x = -2.4 + i * 1.2;
      add(G.box(0.8, 0.62, 0.5, mat('#3a4a45', { rough: 0.55 }), [x, 1.55, -1.6]));
      add(G.cyl(0.2, 0.2, 0.08, mat('#141b1a', { rough: 0.4 }), [x, 1.55, -1.32], 12)).rotation.x = Math.PI / 2;
      add(G.cyl(0.09, 0.09, 0.1, mat(MINT, { emit: 1.2 }), [x, 1.55, -1.28], 10)).rotation.x = Math.PI / 2;
      const b = add(G.box(0.16, 0.6, 0.16, mat(i % 2 ? '#ff5ad0' : MINT, { emit: 1.1 }), [x, 2.15, -1.6]));
      bars.push(b);
    }
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(2.9, 0, 1.2); bot.rotation.y = -0.6;
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      bars.forEach((b, i) => { b.scale.y = 0.5 + Math.abs(Math.sin(t * 5 + i * 1.1)) * 1.4; b.position.y = 1.55 + 0.31 * b.scale.y; });
      poseBot(bot, t, { armR: 1.4 + Math.sin(t * 4) * 0.2, lookY: 0.35 });
      dm(t);
      cam.move(p, [-1.6, 1.85, 5.6], [0.9, 1.7, 4.9], [0, 1.65, -1.4], [0, 1.6, -1.4]);
    };
  },

  build_level(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 2.95, -6.7, 0.6);
    // blocky platformer level
    const plat = [[-2.4, 0.5, -1.0, 2.2], [-0.2, 1.1, -1.6, 1.8], [2.0, 1.7, -2.2, 2.0], [0.4, 2.4, -3.0, 1.6]];
    plat.forEach(([x, y, z, w]) => {
      add(G.box(w, 0.3, 1.0, mat('#7a5a3a', { rough: 0.9 }), [x, y, z]));
      add(G.box(w * 1.02, 0.14, 1.04, mat('#4fd06a', { rough: 0.8 }), [x, y + 0.2, z]));
    });
    const coins = [coin(ctx, -2.0, 1.15, -1.0), coin(ctx, 0.1, 1.75, -1.6), coin(ctx, 2.2, 2.35, -2.2), coin(ctx, 0.6, 3.05, -3.0)];
    for (const [x, z] of [[1.1, -0.9], [1.5, -0.9], [-1.2, -1.5]]) add(G.cone(0.16, 0.34, mat('#d0d6da', { metal: 0.6, rough: 0.3 }), [x, 0.2, z], 6));
    add(G.cyl(0.04, 0.04, 1.5, mat('#d0d6da'), [3.1, 2.45, -2.2], 6));
    add(G.box(0.6, 0.36, 0.05, mat('#ff5ad0', { emit: 0.9 }), [3.4, 3.05, -2.2]));
    const bot = makeBot(ctx); bot.position.set(-1.4, 0.68, -0.6); bot.rotation.y = 0.9;
    const dm = dust(ctx, { count: 60, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.25, 0] });
    return (t, p) => {
      coins.forEach((c, i) => { c.rotation.z = t * 2.4 + i; c.position.y += Math.sin(t * 2 + i) * 0.002; });
      poseBot(bot, t, { jump: Math.max(0, Math.sin(t * 3.2)) * 0.18, armR: 1.5 + Math.sin(t * 3.2) * 0.2, armL: 0.6, lookY: 0.2 });
      dm(t);
      cam.move(p, [2.6, 1.5, 4.6], [0.6, 1.9, 3.8], [0.2, 1.6, -1.6], [0.2, 1.8, -1.8]);
    };
  },

  upgrade(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 3.0, -6.7, 0.55);
    const cards = [['FREE', '#3a4a45', '#f3efe6'], ['PRO', '#1f5a4a', MINT], ['STUDIO', '#5a2a6a', '#ff9ae0']];
    cards.forEach(([label, bg, fg], i) => {
      const x = -1.9 + i * 1.9;
      add(G.box(1.55, 2.1, 0.16, mat(bg, { rough: 0.6 }), [x, 1.75, -2.4]));
      add(G.box(1.6, 0.08, 0.2, mat(fg, { emit: 0.9 }), [x, 2.82, -2.4]));
      const tp = textPlane(ctx, label, { w: 420, h: 130, bg, fg, font: 'bold 86px sans-serif', pw: 1.3, ph: 0.42 }); tp.position.set(x, 2.35, -2.3);
      const price = textPlane(ctx, i === 0 ? '$0' : i === 1 ? '$9' : '$29', { w: 420, h: 150, bg, fg: '#ffffff', font: 'bold 104px sans-serif', pw: 1.3, ph: 0.5 }); price.position.set(x, 1.55, -2.3);
    });
    const btn = add(G.box(2.6, 0.62, 0.5, mat(MINT, { emit: 1.3, rough: 0.4 }), [0, 0.5, 0.2]));
    const bt = textPlane(ctx, 'UPGRADE', { w: 520, h: 120, bg: '#0c1312', fg: MINT, font: 'bold 84px sans-serif', pw: 2.3, ph: 0.5 }); bt.position.set(0, 0.5, 0.47);
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(-2.4, 0, 1.5); bot.rotation.y = 0.6;
    const dm = dust(ctx, { count: 50, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armR: 1.35 + Math.sin(t * 3) * 0.12, armL: 0.3, lookY: Math.sin(t * 1.4) * 0.3 });
      btn.position.y = 0.5 + Math.sin(t * 3.4) * 0.03;
      dm(t);
      cam.move(p, [0.6, 1.8, 6.2], [0.2, 1.7, 5.2], [0, 1.6, -2.0], [0, 1.55, -2.0]);
    };
  },

  unlock(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 3.0, -6.7, 0.55);
    for (let r = 0; r < 2; r++) {
      const y = 1.0 + r * 1.15;
      add(G.box(7.2, 0.14, 0.8, mat('#2a3532', { rough: 0.6 }), [0, y, -2.2]));
      for (let i = 0; i < 6; i++) {
        const x = -3.0 + i * 1.2;
        const c = add(G.box(0.8, 0.66, 0.6, mat(i % 2 ? '#3a4a45' : '#2f3d39', { rough: 0.6 }), [x, y + 0.42, -2.2]));
        add(G.box(0.26, 0.22, 0.08, mat('#ffd23f', { metal: 0.7, rough: 0.3, emit: 0.3 }), [x, y + 0.42, -1.88]));
        add(G.box(0.12, 0.16, 0.06, mat('#141b1a'), [x, y + 0.6, -1.88]));
      }
    }
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(2.5, 0, 1.3); bot.rotation.y = -0.55;
    const dm = dust(ctx, { count: 60, area: [10, 4, 8], center: [0, 2, -2], velocity: [0.1, 0.2, 0] });
    return (t, p) => {
      poseBot(bot, t, { armL: 1.5 + Math.sin(t * 2.6) * 0.18, armR: 1.5 + Math.sin(t * 2.6 + 2) * 0.18, lookY: Math.sin(t * 1.8) * 0.4 });
      dm(t);
      cam.move(p, [1.4, 1.8, 5.8], [-1.2, 1.7, 5.2], [0, 1.5, -2.0], [0, 1.45, -2.0]);
    };
  },

  timer_end(ctx) {
    const { cam, add, G, mat } = ctx;
    labSet(ctx);
    makeFlaskSign(ctx, 0, 3.0, -6.7, 0.55);
    const timer = textPlane(ctx, '0:00', { w: 420, h: 150, bg: '#2a1010', fg: '#ff6b5c', font: 'bold 110px monospace', pw: 2.2, ph: 0.78 }); timer.position.set(0, 2.75, -6.55);
    const bot = makeBot(ctx, { s: 0.85 }); bot.position.set(0, 0, 0.6); bot.rotation.y = 0.05;
    // piles of blocks and options around Bolt
    let sd = 7;
    const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const cols = ['#4fd06a', '#5a3a8a', '#3a6ad0', '#ff5ad0', '#ffd23f', '#3a4a45', '#7a5a3a'];
    for (let i = 0; i < 46; i++) {
      const a = rnd() * Math.PI * 2, d = 1.1 + rnd() * 2.4;
      const s = 0.22 + rnd() * 0.3;
      add(G.box(s, s, s, mat(cols[i % cols.length], { rough: 0.7 }), [Math.cos(a) * d, s / 2 + (i % 5 === 0 ? 0.3 : 0), 0.6 + Math.sin(a) * d * 0.8]));
    }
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
    line('MARK 10:21', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"Go, sell everything you have and', 1.95);
    line('give to the poor, and you will have', 1.38);
    line('treasure in heaven. Then come,', 0.81);
    line('follow me."', 0.24);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, -0.3, 0.02]));
    line('What would you keep if you had', -1.15, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('to pick just one?', -1.77, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.55, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#b7ffe6', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};

// tiny torus helper (THREE is on ctx)
function THREE_Torus(ctx, r, tube, color) {
  const { THREE, mat } = ctx;
  return new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 28), mat(color, { emit: 1.2, rough: 0.4 }));
}
