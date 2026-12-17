// Scenes for "The Sea Opened a Dry Road at Midnight" — retro low-poly night shore, parted water, chariots.
const ROBE = [
  { skin: '#d7a67a', hair: '#2c1d12', jacket: '#cdb68c', shirt: '#b39b74', pants: '#8a7458', shoes: '#5a4732' },
  { skin: '#c9946c', hair: '#241810', jacket: '#8a7a9a', shirt: '#7a6a88', pants: '#5a4a62', shoes: '#3a2e36' },
  { skin: '#d9aa80', hair: '#3a2a1a', jacket: '#6a8aa0', shirt: '#5a7a90', pants: '#4a5a68', shoes: '#2e3a44' },
  { skin: '#c08660', hair: '#1a120c', jacket: '#b09a72', shirt: '#9a8662', pants: '#7a6a50', shoes: '#4e4030' },
];
const LEADER = { skin: '#d7a67a', hair: '#d8d4cc', hairStyle: 'long', jacket: '#e8e2d2', shirt: '#f2ecdc', pants: '#c9bca0', shoes: '#6a5a44' };

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0a0c12', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function parts(ctx, x, y, z, s = 1, ry = 0) {
  const { add, G } = ctx;
  const c = Math.cos(ry), sn = Math.sin(ry);
  const w = (o) => [x + (o[0] * c + o[2] * sn) * s, y + o[1] * s, z + (-o[0] * sn + o[2] * c) * s];
  return {
    box: (bw, bh, bd, m, off) => add(G.box(bw * s, bh * s, bd * s, m, w(off))),
    cyl: (rt, rb, h, m, off, seg = 12) => add(G.cyl(rt * s, rb * s, h * s, m, w(off), seg)),
    ball: (rad, m, off, seg = 12) => add(G.ball(rad * s, m, w(off), seg)),
  };
}

function nightBase(ctx, { light = 'night' } = {}) {
  const loc = ctx.LOC.desert({ light });
  ctx.post.bloom = 0.26;
  return loc;
}

function makeSea(ctx, { x = 0, z = -18 } = {}) {
  const { add, G, mat } = ctx;
  const wm = mat('#1a4f7a', { rough: 0.2, metal: 0.2, emit: 0.08 });
  const flat = add(G.box(40, 0.22, 40, wm, [x, 0.1, z]));
  return flat;
}

function makeWalls(ctx, { h = 0.2 } = {}) {
  const { add, G, mat } = ctx;
  const wm = mat('#1a4f7a', { rough: 0.2, metal: 0.2, emit: 0.08 });
  const wm2 = mat('#14405f', { rough: 0.3, metal: 0.25, emit: 0.05 });
  const foam = mat('#dff2ff', { rough: 0.4, emit: 0.6 });
  const L = add(G.box(3.4, 1, 32, wm, [-4.8, 0, -15]));
  const R = add(G.box(3.4, 1, 32, wm2, [4.8, 0, -15]));
  const fl = add(G.box(3.5, 0.2, 32, foam, [-4.8, 0, -15]));
  const fr = add(G.box(3.5, 0.2, 32, foam, [4.8, 0, -15]));
  const inner = [];
  for (const sx of [-3.06, 3.06]) { const b = add(G.box(0.12, 1, 32, wm2, [sx, 0, -15])); inner.push(b); }
  const set = (h2) => {
    const hh = Math.max(0.12, h2);
    for (const [b, sx] of [[L, -4.8], [R, 4.8]]) { b.scale.y = hh; b.position.y = hh / 2; }
    fl.position.y = hh; fr.position.y = hh;
    inner.forEach((b) => { b.scale.y = hh; b.position.y = hh / 2; });
  };
  set(h);
  return { set };
}

function torch(ctx, x, y, z, s = 1) {
  const { add, G, mat } = ctx;
  add(G.cyl(0.035 * s, 0.035 * s, 1.4 * s, mat('#4a3320'), [x, y, z], 6));
  add(G.ball(0.11 * s, mat('#ffb050', { emit: 2.6 }), [x, y + 0.78 * s, z], 8));
}

function chariot(ctx, x, z, { s = 1, ry = 0, torchOn = true, wobble = 0, broken = false } = {}) {
  const { mat } = ctx;
  const P = parts(ctx, x, 0, z, s, ry);
  const wood = mat('#7a5a36', { rough: 0.7 }), dark = mat('#3a2c1e', { rough: 0.7 }), horse = mat('#5a4632', { rough: 0.8 });
  // cart body (facing -z)
  P.box(1.5, 0.16, 2.0, wood, [0, 0.95, 0]);
  P.box(1.5, 0.7, 0.12, wood, [0, 1.35, -0.95]);
  for (const sx of [-0.72, 0.72]) P.box(0.1, 0.7, 2.0, wood, [sx, 1.35, 0]);
  // wheels
  const wheels = [];
  for (const sx of [-0.86, 0.86]) {
    const wheel = ctx.add(ctx.G.cyl(0.46 * s, 0.46 * s, 0.14 * s, dark, [x + sx * s, 0.48 * s, z + 0.25 * s], 14));
    wheel.rotation.z = Math.PI / 2;
    wheels.push(wheel);
  }
  if (torchOn) { torch(ctx, x + 0.62 * s, 1.75 * s, z + 0.35 * s, 0.8 * s); }
  // driver
  P.box(0.34, 0.62, 0.3, mat('#8a3a2a', { rough: 0.7 }), [0, 1.75, 0.3]);
  P.ball(0.2, mat('#c9946c', { rough: 0.6 }), [0, 2.2, 0.3], 10);
  P.box(0.4, 0.12, 0.4, mat('#2a2018'), [0, 2.4, 0.3]);
  // two horses
  for (const sx of [-0.42, 0.42]) {
    P.box(0.42, 0.62, 1.5, horse, [sx, 1.15, -2.3]);
    P.box(0.34, 0.42, 0.55, horse, [sx, 1.65, -3.0]);
    P.box(0.14, 0.16, 0.3, dark, [sx, 1.72, -3.36]);
    for (const lz of [-1.75, -2.85]) for (const lx of [-0.14, 0.14]) P.box(0.1, 0.85, 0.1, dark, [sx + lx, 0.43, lz]);
  }
  P.box(0.07, 0.07, 1.2, wood, [0, 1.1, -1.3]);
  return { wheels, x, z, s, ry };
}

function crowd(ctx, { count = 9, z0 = 1.2, spread = 5.0, face = Math.PI, x0 = 0 } = {}) {
  const { add, r } = ctx;
  const list = [];
  for (let i = 0; i < count; i++) {
    const robe = ROBE[i % ROBE.length];
    const p = add(ctx.person({ ...robe }));
    const x = x0 + (i - (count - 1) / 2) * (spread / count) * 1.15 + r.range(-0.12, 0.12);
    const z = z0 + r.range(-0.5, 0.6);
    p.position.set(x, 0, z); p.rotation.y = face + r.range(-0.25, 0.25);
    list.push({ p, x, z, phase: i * 1.1, ry: p.rotation.y });
  }
  return list;
}

function dust(ctx, color = '#bfd4e8') {
  return ctx.particles({ count: 60, area: [20, 6, 12], center: [0, 3, -2], velocity: [0.35, 0.12, 0.1], color, size: 0.045, opacity: 0.4 });
}

export const scenes = {
  shore(ctx) {
    const { cam, add } = ctx;
    nightBase(ctx);
    makeSea(ctx);
    const ch = [chariot(ctx, 1.0, 8.6, { s: 0.72 }), chariot(ctx, -1.6, 9.2, { s: 0.72 }), chariot(ctx, 2.9, 9.6, { s: 0.72 })];
    const list = crowd(ctx, { count: 10, z0: 1.6, spread: 5.4 });
    const lead = add(ctx.person(LEADER)); lead.position.set(-0.2, 0, 0.2); lead.rotation.y = Math.PI;
    const dm = dust(ctx);
    return (t, p) => {
      list.forEach((o, i) => o.p.pose({ breathe: t + i, lookY: Math.sin(t * 0.5 + i) * 0.15, lookX: -0.08, armL: [-0.3, 0, 0.1, -0.5], armR: [-0.3, 0, -0.1, -0.5] }));
      lead.pose({ breathe: t, lookY: 0.05, armR: [-0.4, 0, -0.15, -0.6], armL: [-0.4, 0, 0.15, -0.6], lookX: -0.1 });
      dm(t);
      cam.move(p, [1.4, 2.9, 14.6], [0.4, 3.3, 12.6], [0, 2.0, -4], [0, 2.3, -5]);
    };
  },

  camp(ctx) {
    const { cam, add } = ctx;
    nightBase(ctx, { light: 'night' });
    makeSea(ctx, { z: -18 });
    const ch = [chariot(ctx, -2.0, 2.4, { s: 1.05 }), chariot(ctx, 0.4, 3.4, { s: 1.1 }), chariot(ctx, 2.6, 2.6, { s: 1.05 })];
    const list = crowd(ctx, { count: 6, z0: -1.6, spread: 3.8 });
    const dm = dust(ctx);
    return (t, p) => {
      ch.forEach((c, i) => { c.wheels.forEach((w) => { w.rotation.x = t * 1.2 + i; }); });
      list.forEach((o, i) => { o.p.position.z = o.z - ctx.smooth(0, 1, p) * 0.5; o.p.pose({ walk: t * 3.4 + o.phase, lookX: 0.05 }); });
      dm(t);
      cam.move(p, [-1.6, 2.4, 12.4], [1.2, 2.8, 11.2], [0, 2.0, 0.4], [0, 2.2, 0.2]);
    };
  },

  cry(ctx) {
    const { cam, add } = ctx;
    nightBase(ctx, { light: 'night' });
    makeSea(ctx, { z: -20 });
    const lead = add(ctx.person(LEADER)); lead.position.set(0.3, 0, 1.0); lead.rotation.y = Math.PI + 0.1;
    const list = crowd(ctx, { count: 9, z0: 2.0, spread: 5.8 });
    const dm = dust(ctx);
    return (t, p) => {
      lead.pose({ breathe: t, armR: [-2.45 + Math.sin(t * 1.5) * 0.1, 0, -0.25, -0.3], armL: [-0.5, 0, 0.2, -0.8], lookY: Math.sin(t * 0.7) * 0.2, lookX: -0.12 });
      list.forEach((o, i) => {
        const pan = Math.sin(t * 5 + i * 1.7) * 0.35;
        o.p.pose({ breathe: t + i, lookY: 0.25 + pan * 0.3, lookX: -0.05, armL: [i % 2 ? -1.8 - pan : -0.4, 0, 0.35 + pan, -0.5], armR: [i % 3 ? -1.8 + pan : -0.4, 0, -0.35 - pan, -0.5] });
      });
      dm(t);
      cam.move(p, [1.8, 1.9, 8.6], [-1.0, 2.1, 7.4], [0.1, 1.9, 0.8], [0.2, 2.0, 0.4]);
    };
  },

  wind(ctx) {
    const { cam, add, G, mat, THREE } = ctx;
    nightBase(ctx, { light: 'night' });
    const sea = makeSea(ctx, { z: -18 });
    // pillar of fire and cloud on the left
    const pillar = add(G.cyl(0.9, 1.3, 16, mat('#8a8a9a', { rough: 0.9, emit: 0.05 }), [-8.6, 8, -9], 12));
    const fire = add(G.cyl(0.55, 0.8, 9, mat('#ffb050', { emit: 2.4, rough: 0.5 }), [-8.6, 5.0, -8.4], 10));
    const L = new THREE.PointLight('#ffb864', 70, 40, 1.5); L.position.set(-8.0, 5.5, -6); add(L);
    const wind = ctx.particles({ count: 120, area: [26, 7, 18], center: [0, 3, -8], velocity: [7.5, -0.2, 0.4], color: '#dff2ff', size: 0.035, opacity: 0.55, streak: 0.06, additive: true });
    const lone = add(ctx.person(LEADER)); lone.position.set(1.0, 0, 2.0); lone.rotation.y = Math.PI + 0.2;
    const dm = dust(ctx);
    return (t, p) => {
      fire.scale.y = 1 + Math.sin(t * 7) * 0.08; fire.position.y = 5.0 + Math.sin(t * 5) * 0.2;
      L.intensity = 64 + Math.sin(t * 9) * 14;
      sea.position.y = 0.1 + Math.sin(t * 2.4) * 0.05;
      lone.pose({ breathe: t, lookY: 0.35, armL: [-0.7, 0, 0.3, -0.7], armR: [-2.1 + Math.sin(t * 1.4) * 0.1, 0, -0.3, -0.2], lookX: -0.05 });
      wind(t); dm(t);
      cam.orbit(p, [0, 2.6, -4], 12.5, 1.6, -18, 10);
    };
  },

  split(ctx) {
    const { cam, add, G, mat } = ctx;
    nightBase(ctx, { light: 'night' });
    ctx.post.bloom = 0.3;
    const walls = makeWalls(ctx, { h: 0.2 });
    const lead = add(ctx.person(LEADER)); lead.position.set(0, 0, 3.2); lead.rotation.y = Math.PI;
    const list = crowd(ctx, { count: 7, z0: 4.6, spread: 4.6 });
    const ripple = ctx.particles({ count: 70, area: [9, 2, 22], center: [0, 1.0, -8], velocity: [0.0, 0.1, 0], color: '#dff2ff', size: 0.05, opacity: 0.55, additive: true });
    return (t, p) => {
      const k = Math.pow(ctx.smooth(0.08, 0.92, p), 0.7);
      walls.set(0.2 + k * 5.4);
      lead.pose({ breathe: t, armR: [-2.7 + Math.sin(t * 1.5) * 0.06, 0, -0.2, -0.1], armL: [-0.5, 0, 0.2, -0.8], lookX: -0.08 });
      list.forEach((o, i) => o.p.pose({ breathe: t + i, lookX: -0.1, lookY: Math.sin(t * 0.6 + i) * 0.18, armL: [-1.1 + Math.sin(t * 2 + i) * 0.1, 0, 0.3, -0.4], armR: [-0.4, 0, -0.15, -0.6] }));
      ripple(t);
      cam.move(p, [1.2, 3.6, 13.6], [0, 4.4, 11.6], [0, 2.6, -5], [0, 2.8, -6]);
    };
  },

  walk(ctx) {
    const { cam, add } = ctx;
    nightBase(ctx, { light: 'night' });
    const walls = makeWalls(ctx, { h: 5.6 });
    const walkers = [];
    for (let i = 0; i < 10; i++) {
      const robe = ROBE[i % ROBE.length];
      const p = add(ctx.person({ ...robe }));
      const x = -2.2 + (i % 5) * 1.08 + (i >= 5 ? 0.3 : 0) + (i % 2 ? 0.12 : -0.1);
      const z = 2.4 - Math.floor(i / 5) * 1.5 - (i % 3) * 0.3;
      p.position.set(x, 0, z); p.rotation.y = Math.PI;
      walkers.push({ p, x, z, phase: i * 1.2 });
    }
    const lead = add(ctx.person(LEADER)); lead.position.set(0.1, 0, 3.6); lead.rotation.y = Math.PI;
    const ripple = ctx.particles({ count: 80, area: [10, 7, 28], center: [0, 3.4, -10], velocity: [0, 0.25, 0], color: '#dff2ff', size: 0.045, opacity: 0.5, additive: true });
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      lead.position.set(0.1, 0, 3.6 - k * 4.4); lead.pose({ walk: t * 4.2, armR: [-2.3 + Math.sin(t * 1.3) * 0.08, 0, -0.25, -0.2], armL: [-0.5, 0, 0.2, -0.8], lookX: -0.04 });
      walkers.forEach((o, i) => {
        o.p.position.set(o.x, 0, o.z - ctx.smooth(0.05, 1, p) * (4.0 + (i % 3) * 0.4));
        o.p.pose({ walk: t * 4.6 + o.phase, lookX: -0.06, lookY: (i % 2 ? 0.22 : -0.22), armL: [-0.4, 0, 0.1, -0.3], armR: [-0.4, 0, -0.1, -0.3] });
      });
      ripple(t);
      cam.move(p, [2.7, 3.4, 10.2], [-1.7, 3.0, 6.6], [0, 2.4, -2.6], [0, 2.5, -4.0]);
    };
  },

  chase(ctx) {
    const { cam, add, G, mat, THREE } = ctx;
    nightBase(ctx, { light: 'night' });
    const walls = makeWalls(ctx, { h: 5.6 });
    const cars = [chariot(ctx, -1.4, 1.8, { s: 0.86 }), chariot(ctx, 1.5, 0.0, { s: 0.86 }), chariot(ctx, -0.6, -2.2, { s: 0.86 })];
    const L = new THREE.PointLight('#ffb864', 40, 22, 1.6); L.position.set(0, 3.4, 2.6); add(L);
    const spl = ctx.particles({ count: 80, area: [6, 4, 14], center: [0, 1.6, -3], velocity: [0.4, 0.9, 0.2], color: '#bfd4e8', size: 0.05, opacity: 0.5 });
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      cars.forEach((c, i) => {
        const z = c.z - k * (5.2 + i * 0.7);
        c.wheels.forEach((w, j) => {
          w.position.z = z + 0.25 * c.s;
          w.position.x = c.x + (j ? 0.86 : -0.86) * c.s;
          w.position.y = 0.48 * c.s;
          w.rotation.x = t * 8 + i;
          if (p > 0.6 + i * 0.08) { w.rotation.z = 0.7 + Math.sin(t * 9 + j) * 0.4; w.rotation.x = 0.3; w.position.y = 0.2 * c.s; }
        });
      });
      spl(t);
      cam.move(p, [1.2, 2.2, 9.8], [-0.8, 2.6, 8.6], [0, 2.0, 0.2], [0, 2.2, -1.4]);
    };
  },

  close(ctx) {
    const { cam, add, G, mat } = ctx;
    nightBase(ctx, { light: 'night' });
    ctx.post.bloom = 0.28;
    const walls = makeWalls(ctx, { h: 5.6 });
    const flat = makeSea(ctx, { z: -18 });
    flat.scale.y = 0.01; flat.position.y = -5;
    const spray = ctx.particles({ count: 140, area: [12, 8, 24], center: [0, 2.4, -8], velocity: [0.2, 0.8, 0.5], color: '#dff2ff', size: 0.07, opacity: 0.6, additive: true });
    const saved = [];
    for (let i = 0; i < 9; i++) {
      const p = add(ctx.person(ROBE[i % ROBE.length]));
      p.position.set(-3.2 + (i % 5) * 1.5 + (i >= 5 ? 0.5 : 0), 0, -12.5 - Math.floor(i / 5) * 1.6 - (i % 2) * 0.4);
      p.rotation.y = Math.PI + (i % 2 ? 0.2 : -0.2);
      saved.push(p);
    }
    const lead = add(ctx.person(LEADER)); lead.position.set(0, 0, -12.0); lead.rotation.y = Math.PI;
    return (t, p) => {
      const k = ctx.smooth(0.12, 0.8, p);
      walls.set(5.6 * (1 - k) + 0.05);
      if (k > 0.55) { flat.position.y = 0.1; flat.scale.y = 1; }
      if (k > 0.55) { walls.set(0.05); }
      lead.pose({ breathe: t, armR: [-2.5 + Math.sin(t * 2) * 0.12, 0, -0.25, -0.2], armL: [-0.5, 0, 0.2, -0.8], lookX: 0.06 });
      saved.forEach((q, i) => q.pose({ breathe: t + i, lookX: 0.04, armL: [i % 2 ? -2.2 : -0.5, 0, 0.3, -0.4], armR: [i % 3 ? -2.0 : -0.5, 0, -0.3, -0.4] }));
      spray(Math.max(0.5, t));
      cam.move(p, [-2.6, 4.4, 6.4], [1.0, 5.2, 2.2], [0, 1.6, -10], [0, 1.8, -11]);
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
    line('EXODUS 14:21', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"Then Moses stretched out his hand over', 1.85);
    line('the sea, and all that night the Lord drove', 1.25);
    line('the sea back with a strong east wind and', 0.65);
    line('turned it into dry land."', 0.05);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, -0.45, 0.02]));
    line('What would it take for you to', -1.2, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('step into the water?', -1.82, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.6, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
