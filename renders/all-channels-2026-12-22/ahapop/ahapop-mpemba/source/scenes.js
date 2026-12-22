// AhaPop — "Hot Water Froze First, and I Tested It" (Mpemba effect).
// LOW-POLY kitchen lab: two beakers, a freezer, steam, frost and the yellow Pop Star signature.
const HOT = '#e0603a';
const COLD = '#3f95e0';
const ICE = '#dff4ff';

function popStar(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const gold = mat('#ffd23a', {rough: 0.35, emit: 0.75, emitColor: '#ffb300'});
  g.add(G.ball(0.24, gold, [0, 0, 0], 14));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const c = G.cone(0.11, 0.34, gold, [Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0], 6);
    c.rotation.z = a - Math.PI / 2;
    g.add(c);
  }
  for (const sx of [-1, 1]) g.add(G.ball(0.045, mat('#1a1410'), [sx * 0.085, 0.035, 0.22], 8));
  g.add(G.box(0.16, 0.035, 0.03, mat('#1a1410'), [0, -0.09, 0.22]));
  g.position.set(x, y, z); g.scale.setScalar(s); add(g);
  g.userData.baseY = y;
  return g;
}

function beaker(ctx, x, z, color, {s = 0.9, y = 1.11} = {}) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const glass = mat('#e4f5ff', {rough: 0.06, metal: 0.05, alpha: 0.3});
  g.add(G.cyl(0.36 * s, 0.31 * s, 1.02 * s, glass, [0, 0.51 * s, 0], 16));
  g.add(G.cyl(0.37 * s, 0.37 * s, 0.05 * s, mat('#f4fbff', {rough: 0.2, alpha: 0.55}), [0, 1.02 * s, 0], 16));
  const liquid = G.cyl(0.31 * s, 0.28 * s, 0.72 * s, mat(color, {rough: 0.25, emit: 0.22, emitColor: color}), [0, 0.36 * s, 0], 14);
  g.add(liquid);
  const ice = new THREE.Group();
  const im = mat(ICE, {rough: 0.25, emit: 0.22, emitColor: '#bfe9ff'});
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, r = i ? 0.15 : 0;
    const c = G.box(0.2 * s, 0.2 * s, 0.2 * s, im, [Math.cos(a) * r, (0.14 + (i % 4) * 0.15) * s, Math.sin(a) * r]);
    c.rotation.set(a, a * 1.3, a * 0.7); ice.add(c);
  }
  ice.visible = false; g.add(ice);
  g.position.set(x, y, z); add(g);
  g.userData = {liquid, ice, s};
  return g;
}

function starLamp(ctx, x = 1.95, z = -0.5) {
  const {add, G, mat} = ctx;
  const s = popStar(ctx, x, 2.05, z, 0.62);
  add(G.cyl(0.035, 0.035, 0.9, mat('#3a3a40', {metal: 0.6, rough: 0.4}), [x, 1.56, z], 6));
  add(G.cyl(0.16, 0.2, 0.05, mat('#3a3a40', {metal: 0.6, rough: 0.4}), [x, 1.12, z], 10));
  return s;
}

function kitchen(ctx, {cool = false} = {}) {
  const {LOC, add, G, mat} = ctx;
  LOC.room({w: 10, d: 12, h: 3.6, lights: 2, lightColor: cool ? '#cfe8ff' : '#ffe9cf', lightPower: cool ? 8 : 10});
  ctx.post.bloom = 0.2;
  // counter
  add(G.box(7.4, 0.22, 2.2, mat('#e3d2b3', {rough: 0.45}), [0, 1.0, -0.45]));
  add(G.box(7.2, 0.95, 1.9, mat('#5b3a26', {rough: 0.65}), [0, 0.5, -0.45]));
  for (const x of [-2.2, 2.2]) add(G.box(0.06, 0.72, 0.04, mat('#c9a45a', {metal: 0.6, rough: 0.4}), [x, 0.5, 0.52]));
  // tiled backsplash
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
    add(G.box(0.86, 0.42, 0.07, mat((i + j) % 2 ? '#eee7d6' : '#cfe6e0', {rough: 0.6}), [-3.7 + i * 0.93, 1.35 + j * 0.46, -2.32]));
  }
  // shelf with jars
  add(G.box(3.2, 0.08, 0.5, mat('#6b472e', {rough: 0.7}), [1.2, 2.85, -2.1]));
  for (let i = 0; i < 4; i++) add(G.cyl(0.16, 0.16, 0.34, mat(['#d9a13a', '#c85a4a', '#4a8a6a', '#e8dcc0'][i], {rough: 0.5}), [0.1 + i * 0.62, 3.06, -2.1], 10));
  return cool;
}

function steamPuff(ctx, x, y, z, n = 7, color = '#ffffff') {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const m = G.ball(0.065 + (i % 3) * 0.02, mat(color, {rough: 0.9, emit: 0.5, emitColor: color, alpha: 0.22}), [0, 0, 0], 8);
    g.add(m); puffs.push(m);
  }
  g.position.set(x, y, z); add(g);
  return (t) => {
    puffs.forEach((m, i) => {
      const k = ((t * 0.32 + i / n + (i % 2) * 0.13) % 1);
      m.position.set(Math.sin(t * 1.3 + i * 2.1) * 0.1 * (0.3 + k), k * (y > 0 ? 1.0 : 0.8), Math.cos(t * 1.1 + i) * 0.08);
      m.scale.setScalar(0.4 + k * 1.1);
    });
  };
}

export const scenes = {
  hook(ctx) {
    const {cam, add, mat} = ctx;
    kitchen(ctx);
    const hot = beaker(ctx, -0.55, -0.15, HOT);
    const cold = beaker(ctx, 0.55, -0.15, COLD);
    const st = steamPuff(ctx, -0.55, 2.15, -0.15, 34);
    const star = starLamp(ctx);
    const drips = ctx.particles({count: 18, area: [0.5, 0.2, 0.5], center: [0.55, 1.25, -0.15], velocity: [0.01, 0.1, 0], color: '#bfe0ff', size: 0.035, opacity: 0.55});
    return (t, p) => {
      st(t); drips(t);
      hot.rotation.y = Math.sin(t * 0.7) * 0.1; cold.rotation.y = Math.sin(t * 0.7 + 1) * 0.1;
      hot.userData.liquid.position.y = 0.36 + Math.sin(t * 3) * 0.008;
      star.rotation.z = t * 0.5; star.position.y = 2.05 + Math.sin(t * 2) * 0.04;
      cam.move(p, [0.35, 1.72, 4.1], [-0.25, 1.56, 3.3], [0, 1.78, -0.2], [0, 1.74, -0.2]);
    };
  },
  freezer(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx, {cool: true});
    ctx.post.bloom = 0.14;
    // frost shelves of the freezer drawn around the counter
    const frost = mat('#dcecf2', {rough: 0.7, emit: 0.05});
    add(G.box(4.0, 0.08, 2.0, frost, [0, 2.42, -0.45]));
    add(G.box(0.16, 2.4, 1.6, frost, [-2.0, 1.3, -0.45]));
    add(G.box(0.16, 2.4, 1.6, frost, [2.0, 1.3, -0.45]));
    add(G.box(4.0, 2.4, 0.1, frost, [0, 1.3, -2.15]));
    // trays
    add(G.box(1.0, 0.07, 1.0, mat('#c84a3a', {rough: 0.5}), [-0.55, 1.14, -0.15]));
    add(G.box(1.0, 0.07, 1.0, mat('#3a72b8', {rough: 0.5}), [0.55, 1.14, -0.15]));
    const hot = beaker(ctx, -0.55, -0.15, HOT, {y: 1.2});
    const cold = beaker(ctx, 0.55, -0.15, COLD, {y: 1.2});
    const snow = ctx.particles({count: 46, area: [3.4, 2.2, 1.6], center: [0, 2.0, -0.4], velocity: [0.03, -0.22, 0], color: '#eaf8ff', size: 0.032, opacity: 0.7});
    const mist = steamPuff(ctx, -0.55, 2.25, -0.15, 22);
    const st = starLamp(ctx);
    return (t, p) => {
      snow(t); mist(t);
      hot.rotation.y = Math.sin(t * 0.6) * 0.08; cold.rotation.y = Math.sin(t * 0.6 + 1) * 0.08;
      st.rotation.z = t * 0.5;
      cam.move(p, [-0.35, 1.78, 4.1], [0.35, 1.58, 3.4], [0, 1.78, -0.25], [0, 1.76, -0.22]);
    };
  },
  frost(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx, {cool: true});
    ctx.post.bloom = 0.16;
    const hot = beaker(ctx, -0.45, -0.15, HOT);
    const cold = beaker(ctx, 0.8, -0.35, COLD);
    // magnification ring
    const ring = new ctx.THREE.Group();
    const torus = new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.44, 0.035, 8, 24), mat('#d8b25a', {metal: 0.8, rough: 0.3}));
    ring.add(torus);
    const handle = G.cyl(0.035, 0.04, 0.62, mat('#5a3a22', {rough: 0.6}), [0.62, -0.2, 0], 8); handle.rotation.z = Math.PI / 2 - 0.55; ring.add(handle);
    ring.position.set(-0.45, 1.72, 0.5); add(ring);
    const crystals = ctx.particles({count: 26, area: [0.7, 0.9, 0.7], center: [-0.45, 1.6, -0.15], velocity: [0, 0.04, 0], color: '#bff0ff', size: 0.035, opacity: 0.65, additive: true});
    const st = starLamp(ctx);
    return (t, p) => {
      const k = ctx.smooth(0.15, 0.8, p);
      hot.userData.ice.visible = true;
      hot.userData.ice.position.y = 0.02 + k * 0.05;
      hot.userData.ice.children.forEach((c, i) => { c.scale.setScalar(0.4 + k * 0.6 + Math.sin(t * 2 + i) * 0.03); c.rotation.y += 0.004; });
      hot.userData.liquid.scale.y = Math.max(0.25, 1 - k * 0.8);
      hot.userData.liquid.position.y = 0.36;
      hot.userData.liquid.material.opacity = 1;
      crystals(t);
      ring.position.x = -0.45 + Math.sin(t * 1.1) * 0.16; ring.position.y = 1.68 + Math.cos(t * 1.4) * 0.07;
      ring.rotation.z = Math.sin(t * 0.8) * 0.12;
      cold.rotation.y = Math.sin(t * 0.7) * 0.08;
      st.rotation.z = t * 0.5;
      cam.move(p, [-0.1, 1.68, 4.0], [-0.28, 1.55, 3.2], [-0.3, 1.78, -0.15], [-0.4, 1.74, -0.15]);
    };
  },
  steam(ctx) {
    const {cam, add} = ctx;
    kitchen(ctx);
    const hot = beaker(ctx, -0.5, -0.15, HOT);
    const cold = beaker(ctx, 0.72, -0.35, COLD);
    const st1 = ctx.particles({count: 60, area: [0.45, 0.15, 0.4], center: [-0.5, 2.1, -0.15], velocity: [0.06, 0.55, 0.02], color: '#fff4e8', size: 0.05, opacity: 0.24, additive: true});
    const st = starLamp(ctx);
    return (t, p) => {
      const k = ctx.smooth(0.05, 0.95, p);
      st1(t);
      // water level falls as steam leaves
      hot.userData.liquid.scale.y = 1 - k * 0.55;
      hot.userData.liquid.position.y = 0.36 * (1 - k * 0.55);
      hot.rotation.y = Math.sin(t * 0.6) * 0.08;
      cold.rotation.y = Math.sin(t * 0.6 + 1) * 0.08;
      st.rotation.z = t * 0.5;
      cam.move(p, [0.25, 1.72, 4.1], [-0.25, 1.58, 3.3], [-0.1, 1.78, -0.15], [-0.2, 1.8, -0.15]);
    };
  },
  finding(ctx) {
    const {cam, add, G, mat} = ctx;
    kitchen(ctx);
    ctx.post.bloom = 0.24;
    const hot = beaker(ctx, -0.55, -0.15, HOT);
    const cold = beaker(ctx, 0.55, -0.15, COLD);
    for (const b of [hot, cold]) {
      b.userData.ice.visible = true;
      b.userData.liquid.scale.y = 0.001;
    }
    const star = starLamp(ctx, 1.95, -0.5);
    const frost = ctx.particles({count: 30, area: [2.6, 0.5, 1.4], center: [0, 1.25, -0.15], velocity: [0.02, 0.08, 0], color: '#e8f8ff', size: 0.03, opacity: 0.6});
    const confetti = ctx.particles({count: 34, area: [3.0, 2.0, 1.2], center: [0, 2.5, -0.2], velocity: [0.1, 0.25, 0], color: '#ffd23a', size: 0.035, opacity: 0.5, additive: true});
    return (t, p) => {
      frost(t); confetti(t);
      star.position.set(1.95 - p * 1.3, 2.05 + Math.sin(t * 2.2) * 0.07, -0.5 + p * 0.3);
      star.rotation.z = t * 1.2; star.rotation.y = Math.sin(t * 1.1) * 0.5;
      star.scale.setScalar(0.62 + p * 0.55);
      hot.rotation.y = Math.sin(t * 0.8) * 0.1; cold.rotation.y = Math.sin(t * 0.8 + 1) * 0.1;
      for (const b of [hot, cold]) b.userData.ice.children.forEach((c, i) => c.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.04));
      cam.move(p, [0.05, 1.72, 4.2], [-0.3, 1.58, 3.4], [0.05, 1.78, -0.2], [0.05, 1.76, -0.2]);
    };
  },
};
