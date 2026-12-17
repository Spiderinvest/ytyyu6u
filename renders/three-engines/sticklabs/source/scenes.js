// Scenes for "What If a Dead Man Walked Out of His Own Tomb?" — 3D stick figures with big round smiley heads.
const STICK_BODY = '#232b3c';
const GOLD = '#e3b34a';

function makeStick(ctx, { body = STICK_BODY, head = '#ffd83d', scale = 0.64, flip = false } = {}) {
  const { G, mat, add, THREE } = ctx;
  const root = new THREE.Group();
  const dark = mat(body, { rough: 0.65 });
  const headMat = mat(head, { rough: 0.5, emit: 0.08 });
  const black = mat('#14151a', { rough: 0.5 });
  const legs = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.17, 1.0, 0);
    pivot.add(G.cyl(0.085, 0.075, 0.98, dark, [0, -0.49, 0], 8));
    pivot.add(G.box(0.22, 0.1, 0.34, black, [0, -1.0, 0.08]));
    root.add(pivot); legs.push(pivot);
  }
  root.add(G.cyl(0.12, 0.13, 1.0, dark, [0, 1.5, 0], 8));
  const arms = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.2, 1.92, 0);
    pivot.add(G.cyl(0.075, 0.07, 0.86, dark, [0, -0.43, 0], 8));
    pivot.add(G.ball(0.11, dark, [0, -0.88, 0], 8));
    root.add(pivot); arms.push(pivot);
  }
  const headGrp = new THREE.Group(); headGrp.position.set(0, 2.62, 0);
  headGrp.add(G.ball(0.58, headMat, [0, 0, 0], 18));
  for (const sx of [-1, 1]) {
    const eye = G.ball(0.082, black, [sx * 0.2, 0.14, 0.5], 10); eye.scale.z = 0.6; headGrp.add(eye);
  }
  for (let i = 0; i < 7; i++) {
    const x = -0.26 + i * (0.52 / 6);
    const y = -0.09 - 0.115 * (1 - Math.pow(x / 0.27, 2));
    const z = Math.sqrt(Math.max(0.05, 0.58 * 0.58 - x * x - y * y));
    headGrp.add(G.box(0.085, 0.055, 0.05, black, [x, y, z]));
  }
  root.add(headGrp);
  root.scale.setScalar(scale);
  if (flip) root.scale.x *= -1;
  add(root);
  root.userData = { root, headGrp, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1] };
  return root;
}

function poseStick(s, t, o = {}) {
  const u = s.userData; const walk = o.walk ?? 0;
  u.legL.rotation.x = (o.legL ?? 0) + Math.sin(walk) * 0.55;
  u.legR.rotation.x = (o.legR ?? 0) - Math.sin(walk) * 0.55;
  u.armL.rotation.z = -(o.armL ?? 0.22);
  u.armR.rotation.z = (o.armR ?? 0.22);
  u.armL.rotation.x = o.armLx ?? Math.sin(walk + Math.PI) * 0.35;
  u.armR.rotation.x = o.armRx ?? Math.sin(walk) * 0.35;
  u.headGrp.rotation.x = (o.lookX ?? 0) + Math.sin(t * 0.8) * 0.03;
  u.headGrp.rotation.y = (o.lookY ?? 0) + Math.sin(t * 0.6 + 1) * 0.05;
  u.root.position.y = (o.y ?? 0) + Math.abs(Math.sin(walk)) * 0.06 + (o.lift ?? 0);
}

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0a0c12', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function field(ctx, { light = 'day', hilly = 5, trees = 8 } = {}) {
  const { LOC, P, add, r } = ctx;
  const loc = LOC.plains({ light, hilly });
  for (let i = 0; i < trees; i++) {
    const a = r() * 6.28, d = r.range(16, 46), x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 8;
    const tr = add(P.tree({ kind: i % 2 ? 'pine' : 'oak', h: r.range(5, 8) })); tr.position.set(x, loc.height(x, z) - 0.1, z);
  }
  return loc;
}

// Rock tomb mound with a dark doorway and a round stone that can roll.
function makeTomb(ctx, { z = -3.0, stone = 0 } = {}) {
  const { G, add, mat, THREE } = ctx;
  const rock = mat('#7a7368', { rough: 0.95 }), rock2 = mat('#655f55', { rough: 0.95 });
  const g = new THREE.Group(); g.position.set(0, 0, z); add(g);
  // mound blocks
  g.add(G.box(6.4, 2.0, 2.6, rock, [0, 1.0, 0]));
  g.add(G.box(4.6, 1.6, 2.4, rock2, [0, 2.6, -0.1]));
  g.add(G.box(2.6, 1.1, 2.0, rock, [0, 3.8, -0.2]));
  // doorway frame + dark mouth
  g.add(G.box(2.0, 2.1, 0.3, mat('#14110e', { rough: 0.9 }), [0, 1.05, 1.32]));
  for (const sx of [-1, 1]) g.add(G.box(0.3, 2.3, 0.5, rock2, [sx * 1.1, 1.15, 1.36]));
  g.add(G.box(2.6, 0.32, 0.5, rock2, [0, 2.36, 1.36]));
  // round stone disc
  const disc = G.cyl(0.95, 0.95, 0.36, mat('#8e877a', { rough: 0.95 }), [0, 0, 0], 18);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  g.userData = { g, disc, z };
  disc.position.set(stone > 0.5 ? 2.6 : 0, 0.95, stone > 0.5 ? 1.9 : 1.55);
  disc.rotation.z = stone > 0.5 ? 0.5 : 0;
  return g;
}

// burial cloth strips on a stick figure
function wrapStick(ctx, s) {
  const { G, mat } = ctx;
  const cloth = mat('#efe9d8', { rough: 0.95 });
  const u = s.userData;
  // strips over torso, head, arms, legs (stored in figure local space, root scale applies)
  for (let i = 0; i < 5; i++) u.root.add(G.box(0.34, 0.1, 0.3, cloth, [0, 1.1 + i * 0.2, 0.02]));
  u.headGrp.add(G.box(1.16, 0.16, 0.12, cloth, [0, 0.36, 0.46]));
  u.headGrp.add(G.box(0.2, 1.0, 0.1, cloth, [0, 0, 0.5]));
  for (const a of [u.armL, u.armR]) { a.add(G.box(0.24, 0.14, 0.24, cloth, [0, -0.25, 0])); a.add(G.box(0.24, 0.14, 0.24, cloth, [0, -0.6, 0])); }
  for (const l of [u.legL, u.legR]) { l.add(G.box(0.26, 0.14, 0.26, cloth, [0, -0.35, 0])); l.add(G.box(0.26, 0.14, 0.26, cloth, [0, -0.75, 0])); }
}

function dust(ctx, color = '#fff2b0') {
  return ctx.particles({ count: 36, area: [12, 5, 8], center: [0, 2.5, -1], velocity: [0.1, 0.12, 0], color, size: 0.03, opacity: 0.4, additive: true });
}

export const scenes = {
  tomb_hill(ctx) {
    const { cam, add } = ctx;
    const loc = field(ctx, { light: 'sunset', hilly: 5 });
    ctx.post.bloom = 0.16;
    add(ctx.G.ball(2.0, ctx.mat('#ffb05a', { emit: 1.1, rough: 0.5 }), [-13, 9, -42], 16));
    const tomb = makeTomb(ctx, { z: -3.2, stone: 0 });
    const me = makeStick(ctx); me.position.set(-1.7, loc.height(-1.7, 0), 0.4); me.rotation.y = Math.PI - 0.25;
    const sis = makeStick(ctx, { body: '#4a3a5a' }); sis.position.set(1.3, loc.height(1.3, 0.2), 0.3); sis.rotation.y = Math.PI + 0.2;
    const dm = dust(ctx, '#ffd0a0');
    return (t, p) => {
      poseStick(me, t, { lookY: 0.1, lookX: -0.12, armL: 0.28, armR: 0.28 });
      poseStick(sis, t + 1, { lookY: -0.15, lookX: -0.16, armL: 0.25, armR: 0.25 });
      dm(t);
      cam.move(p, [1.2, loc.height(0, 9) + 1.8, 9.6], [-0.6, loc.height(0, 9) + 2.0, 8.4], [0, 2.0, -2.6], [0, 2.2, -2.6]);
    };
  },

  mourning(ctx) {
    const { cam, add } = ctx;
    const loc = field(ctx, { light: 'overcast', hilly: 4, trees: 6 });
    makeTomb(ctx, { z: -3.4, stone: 0 });
    const a = makeStick(ctx); a.position.set(-2.4, loc.height(-2.4, 0), 0.8); a.rotation.y = Math.PI - 0.4;
    const b = makeStick(ctx, { body: '#4a3a5a' }); b.position.set(-1.0, loc.height(-1.0, 0.2), 1.0); b.rotation.y = Math.PI - 0.2;
    const c = makeStick(ctx, { body: '#3a4a5a' }); c.position.set(1.4, loc.height(1.4, 0), 0.9); c.rotation.y = Math.PI + 0.3;
    const dm = dust(ctx, '#d9dbe0');
    return (t, p) => {
      poseStick(a, t, { lookX: -0.25, lookY: 0.08, armL: 0.15, armR: 0.15 });
      poseStick(b, t + 1, { lookX: -0.3, lookY: -0.12, armL: 0.15, armR: 0.15 });
      poseStick(c, t + 2, { lookX: -0.22, lookY: 0.2, armL: 0.15, armR: 0.15 });
      dm(t);
      cam.move(p, [-2.2, loc.height(0, 10) + 1.3, 10.6], [1.4, loc.height(0, 10) + 1.5, 9.4], [0, 2.0, -3.0], [0, 2.1, -3.0]);
    };
  },

  arrives(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = field(ctx, { light: 'day', hilly: 4 });
    ctx.post.bloom = 0.14;
    makeTomb(ctx, { z: -3.6, stone: 0 });
    // dirt road
    const road = add(G.plane(2.2, 22, mat('#b99a6a', { rough: 0.95 }), [3.4, 0.03, 2]));
    road.rotation.x = -Math.PI / 2;
    const me = makeStick(ctx); me.position.set(-1.6, loc.height(-1.6, 0.4), 0.4); me.rotation.y = Math.PI - 0.3;
    const sis = makeStick(ctx, { body: '#4a3a5a' }); sis.position.set(-0.2, loc.height(-0.2, 0.2), 0.8); sis.rotation.y = Math.PI + 0.25;
    const lord = makeStick(ctx, { body: '#e8e2d2', head: '#ffe27a' }); lord.position.set(3.4, loc.height(3.4, 4), 4.2); lord.rotation.y = Math.PI + 0.15;
    const dm = dust(ctx);
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      lord.position.set(3.4, loc.height(3.4, 4), 4.2 - k * 3.0);
      poseStick(lord, t, { walk: t * 5.2, lookY: -0.1 });
      poseStick(me, t + 1, { lookY: 0.35, lookX: -0.05, armL: 0.28, armR: 0.28 });
      poseStick(sis, t + 2, { lookY: 0.3, lookX: -0.08, armL: 0.28, armR: 0.28 });
      dm(t);
      cam.move(p, [-2.0, loc.height(0, 10) + 1.8, 10.2], [1.2, loc.height(0, 10) + 1.7, 9.2], [1.0, 2.1, -1.8], [0.6, 2.1, -2.0]);
    };
  },

  doubt(ctx) {
    const { cam, add } = ctx;
    const loc = field(ctx, { light: 'day', hilly: 4, trees: 5 });
    makeTomb(ctx, { z: -3.6, stone: 0.6 });
    const sis = makeStick(ctx, { body: '#4a3a5a' }); sis.position.set(-1.2, loc.height(-1.2, 0.5), 0.6); sis.rotation.y = Math.PI - 0.45;
    const lord = makeStick(ctx, { body: '#e8e2d2', head: '#ffe27a' }); lord.position.set(1.7, loc.height(1.7, 0.3), 0.7); lord.rotation.y = Math.PI + 0.4;
    const me = makeStick(ctx); me.position.set(0.4, loc.height(0.4, 1.4), 1.4); me.rotation.y = Math.PI - 0.1;
    const dm = dust(ctx);
    return (t, p) => {
      const no = Math.sin(t * 7) * 0.12;
      poseStick(sis, t, { lookY: -0.25, lookX: -0.02, armL: 1.25 + no, armR: 1.25 - no });
      poseStick(lord, t + 1, { lookY: 0.2, lookX: 0.02, armR: 2.55 + Math.sin(t * 1.6) * 0.08, armL: 0.35 });
      poseStick(me, t + 2, { lookY: 0.1, lookX: -0.05, armL: 0.3, armR: 0.3 });
      dm(t);
      cam.move(p, [1.6, loc.height(0, 9) + 1.6, 9.4], [-0.8, loc.height(0, 9) + 1.7, 8.4], [0.2, 2.0, -2.2], [0.2, 2.1, -2.2]);
    };
  },

  shout(ctx) {
    const { cam, add, G, mat, THREE } = ctx;
    const loc = field(ctx, { light: 'day', hilly: 4, trees: 5 });
    ctx.post.bloom = 0.26;
    const tomb = makeTomb(ctx, { z: -3.6, stone: 1 });
    // glowing mouth
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.92 }));
    glow.position.set(0, 1.05, -3.6 + 1.5); add(glow);
    const L = new THREE.PointLight('#ffe9a0', 26, 16, 1.6); L.position.set(0, 1.3, -1.8); add(L);
    const lord = makeStick(ctx, { body: '#e8e2d2', head: '#ffe27a' }); lord.position.set(0.9, loc.height(0.9, 0.8), 0.8); lord.rotation.y = Math.PI - 0.35;
    const sis = makeStick(ctx, { body: '#4a3a5a' }); sis.position.set(-2.0, loc.height(-2.0, 0.6), 0.6); sis.rotation.y = Math.PI - 0.2;
    const me = makeStick(ctx); me.position.set(-0.9, loc.height(-0.9, 1.4), 1.4); me.rotation.y = Math.PI - 0.1;
    const sparks = ctx.particles({ count: 54, area: [2.2, 2.2, 1.2], center: [0, 1.4, -1.8], velocity: [0.1, 0.5, 0.5], color: '#fff2b0', size: 0.045, opacity: 0.75, additive: true });
    return (t, p) => {
      poseStick(lord, t, { lookY: -0.1, lookX: -0.1, armR: 2.9 + Math.sin(t * 1.8) * 0.06, armL: 0.4, armLx: -0.5 });
      poseStick(sis, t + 1, { lookY: 0.2, lookX: -0.1, armL: 0.4, armR: 0.4 });
      poseStick(me, t + 2, { lookY: 0.15, lookX: -0.12, armL: 0.4, armR: 0.4 });
      sparks(t);
      cam.move(p, [1.6, loc.height(0, 9) + 1.5, 8.8], [0.4, loc.height(0, 9) + 1.8, 7.2], [-0.2, 2.1, -2.4], [-0.1, 2.2, -2.5]);
    };
  },

  walks_out(ctx) {
    const { cam, add, G, THREE } = ctx;
    const loc = field(ctx, { light: 'day', hilly: 4, trees: 5 });
    ctx.post.bloom = 0.2;
    makeTomb(ctx, { z: -3.8, stone: 1 });
    const L = new THREE.PointLight('#ffe9a0', 14, 14, 1.6); L.position.set(0, 1.5, -2.4); add(L);
    const dead = makeStick(ctx, { body: '#8a8478', head: '#d9d2b8' }); wrapStick(ctx, dead); dead.position.set(0, 0, -1.4);
    dead.rotation.y = 0.02;
    // the head cloth band should not hide the smile: lift it a little
    const a = makeStick(ctx, { body: '#4a3a5a' }); a.position.set(-2.3, loc.height(-2.3, 0.4), 0.6); a.rotation.y = Math.PI - 0.5;
    const b = makeStick(ctx, { body: '#e8e2d2', head: '#ffe27a' }); b.position.set(2.4, loc.height(2.4, 0.2), 0.3); b.rotation.y = Math.PI + 0.45;
    const c = makeStick(ctx); c.position.set(-1.3, loc.height(-1.3, 1.4), 1.5); c.rotation.y = Math.PI - 0.2;
    const sparks = ctx.particles({ count: 46, area: [4, 3, 2], center: [0, 1.6, -1.6], velocity: [0.1, 0.4, 0.3], color: '#fff2b0', size: 0.04, opacity: 0.6, additive: true });
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      dead.position.set(0, 0, -1.6 + k * 2.6);
      dead.position.y = loc.height(0, dead.position.z);
      poseStick(dead, t, { walk: t * 3.6, armL: 0.25, armR: 0.25, legL: -0.15, legR: -0.15, lookY: Math.sin(t * 0.8) * 0.15 });
      poseStick(a, t + 1, { lookY: 0.3, lookX: -0.05, armL: 1.9 + Math.sin(t * 3) * 0.15, armR: 1.9 + Math.sin(t * 3 + 1) * 0.15, legL: 0.5, legR: 0.5 });
      a.position.x = -2.3 - k * 0.6;
      poseStick(b, t + 2, { lookY: -0.3, lookX: -0.05, armL: 2.2, armR: 2.2 });
      poseStick(c, t + 3, { lookY: 0.25, lookX: -0.08, armL: 1.7, armR: 1.7 });
      sparks(t);
      cam.move(p, [1.8, loc.height(0, 10) + 1.6, 9.8], [-0.6, loc.height(0, 10) + 1.8, 8.6], [0, 2.1, -2.2], [0, 2.2, -2.0]);
    };
  },

  life(ctx) {
    const { cam, add, G } = ctx;
    const loc = field(ctx, { light: 'day', hilly: 5, trees: 7 });
    ctx.post.bloom = 0.18;
    makeTomb(ctx, { z: -4.4, stone: 1 });
    const dead = makeStick(ctx, { body: '#8a8478', head: '#d9d2b8' }); wrapStick(ctx, dead);
    dead.position.set(0, loc.height(0, 0.4), 0.4); dead.rotation.y = 0.02;
    const friends = [
      { s: makeStick(ctx), x: -1.9, z: 0.8, c: '#232b3c' },
      { s: makeStick(ctx, { body: '#4a3a5a' }), x: 1.9, z: 0.8, c: '#4a3a5a' },
      { s: makeStick(ctx, { body: '#e8e2d2', head: '#ffe27a' }), x: 0.9, z: -0.6, c: '#e8e2d2' },
      { s: makeStick(ctx, { body: '#3a4a5a' }), x: -0.9, z: -0.7, c: '#3a4a5a' },
    ];
    friends.forEach((o, i) => { o.s.position.set(o.x, loc.height(o.x, o.z), o.z); o.s.rotation.y = i < 2 ? Math.PI - (o.x < 0 ? -0.5 : 0.5) : Math.PI; });
    const glow = ctx.particles({ count: 50, area: [12, 5, 8], center: [0, 3, -2], velocity: [0.12, 0.4, 0], color: '#ffe9a0', size: 0.035, opacity: 0.55, additive: true });
    return (t, p) => {
      const jump = Math.max(0, Math.sin(t * 4.2)) * 0.3;
      poseStick(dead, t, { lift: jump, armL: 2.55 + Math.sin(t * 4.2) * 0.15, armR: 2.55 + Math.sin(t * 4.2 + 1) * 0.15, lookX: -0.05, legL: -0.1, legR: 0.1 });
      dead.position.y = loc.height(0, 0.4);
      friends.forEach((o, i) => { const j = Math.max(0, Math.sin(t * 4.2 + i * 0.8)) * 0.28; poseStick(o.s, t + i, { lift: j, armL: 2.5 + Math.sin(t * 5 + i) * 0.2, armR: 2.5 + Math.sin(t * 5 + i + 1) * 0.2, lookX: -0.1, lookY: (o.x < 0 ? 0.3 : -0.3) }); o.s.position.y = loc.height(o.x, o.z); });
      glow(t);
      cam.move(p, [0, loc.height(0, 12) + 2.4, 12.6], [0, loc.height(0, 12) + 2.9, 11.2], [0, 2.4, -1.0], [0, 2.6, -1.2]);
    };
  },

  reveal(ctx) {
    const { cam, add, G, THREE } = ctx;
    ctx.LOC.space();
    ctx.post.bloom = 0.1;
    const BG = '#0a0c12';
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), new THREE.MeshBasicMaterial({ color: BG }));
    bg.position.set(0, 0, -1.2); add(bg);
    const line = (text, y, { fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62, w = 900, h = 104 } = {}) => {
      const p = textPlane(ctx, text, { w, h, bg: BG, fg, font, pw, ph }); p.position.set(0, y, 0); return p;
    };
    line('JOHN 11:43-44', 2.75, { fg: GOLD, font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"Lazarus, come out!" The dead man came out,', 1.9, { fg: '#e8e4d8', font: 'bold 40px sans-serif', pw: 5.8, ph: 0.54, w: 1060, h: 96 });
    line('his hands and feet wrapped with strips', 1.32, { fg: '#e8e4d8', font: 'bold 40px sans-serif', pw: 5.8, ph: 0.54, w: 1060, h: 96 });
    line('of linen.', 0.74, { fg: '#e8e4d8', font: 'bold 40px sans-serif', pw: 5.8, ph: 0.54, w: 1060, h: 96 });
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: GOLD }), [0, 0.2, 0.02]));
    line('What would you say to a friend who', -0.8, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('has been gone four days?', -1.42, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.3, { fg: GOLD, font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
