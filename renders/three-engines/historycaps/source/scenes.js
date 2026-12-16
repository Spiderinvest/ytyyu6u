// Scenes for "The City Walls Fell Without a Single Ram" — retro low-poly historical reenactment.
const ROBE = { skin: '#d7a67a', hair: '#2c1d12', jacket: '#cdb68c', shirt: '#b39b74', pants: '#8a7458', shoes: '#5a4732' };
const PRIEST = { skin: '#d7a67a', hair: '#3a2a1a', jacket: '#efe8d6', shirt: '#f7f2e4', pants: '#e3dcc8', shoes: '#6a5a44' };
const WATCH = { skin: '#c9946c', hair: '#241810', jacket: '#7a4a3a', shirt: '#6a3a2a', pants: '#4e3a30', shoes: '#2e241e' };

function stoneMats(ctx) {
  const m = ctx.mat.bind(ctx);
  return ['#c9ad7c', '#b99a6a', '#d6bc8c', '#a98c60'].map((c) => m(c, { rough: 0.94 }));
}

function makeCity(ctx, { ruined = false } = {}) {
  const { G, add, r, mat } = ctx;
  const M = stoneMats(ctx);
  const blocks = [];
  const put = (w, h, d, x, y, z, extra = {}) => {
    const b = add(G.box(w, h, d, M[Math.floor(r() * M.length)], [x, y, z]));
    blocks.push({ mesh: b, x, y, z, rx: 0, rz: 0, delay: r.range(0, 0.22), fall: r.range(0.4, 1.0) });
    return b;
  };
  // front wall (z = -6.5), 4 rows x 7 cols
  for (let row = 0; row < 4; row++) for (let col = -3; col <= 3; col++) {
    put(3.9, 1.68, 1.5, col * 4.05, 0.84 + row * 1.7, -6.5 + (row % 2 ? 0.12 : -0.12));
  }
  // battlements
  for (let x = -13.2; x <= 13.3; x += 1.32) put(0.82, 0.72, 0.5, x, 7.15, -6.5 + (Math.round(x) % 2 ? 0.25 : -0.25));
  // towers + gate
  const tw = [[-7.2, -6.3], [7.2, -6.3]];
  tw.forEach(([x, z]) => {
    for (let i = 0; i < 5; i++) put(2.9, 2.05, 3.0, x, 1.02 + i * 2.05, z);
    put(3.4, 0.5, 3.4, x, 10.5, z); put(2.6, 0.45, 2.6, x, 10.95, z);
  });
  // gate door
  const gate = add(G.box(3.6, 4.5, 0.28, mat('#5d3d24', { rough: 0.85 }), [0, 2.25, -5.68]));
  add(G.box(3.9, 0.35, 0.45, mat('#8c8474'), [0, 4.6, -5.6]));
  // side walls
  for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) put(1.5, 6.6, 3.4, sx * 14.1, 3.3, -8.6 - k * 3.5);
  // houses inside
  const hp = ctx.P.house;
  [[-5.2, -11.5, 4.6, 3.6, 2.8], [1.2, -12.8, 4.0, 3.2, 2.4], [6.6, -11.4, 4.4, 3.4, 2.7]].forEach(([x, z, w, d, h]) => {
    const hs = add(hp({ wall: '#d9c49a', roof: '#96714e', w, d, h, door: '#5a3a22' })); hs.position.set(x, 0, z);
  });
  if (ruined) {
    blocks.forEach((b) => {
      const a = r.range(-1.1, 1.1);
      b.mesh.position.set(b.x + r.range(-1.6, 1.6), 0.35 + r.range(0, 0.5), b.z + r.range(1.0, 4.2) + (b.y < 5 ? 0 : 1.5));
      b.mesh.rotation.set(r.range(-0.9, 0.9), r() * 6.28, r.range(-0.9, 0.9));
    });
    gate.position.set(0.6, 0.22, -2.2); gate.rotation.z = 0.08;
  }
  return { blocks, gate };
}

function makeHorn(ctx) {
  const { G, mat } = ctx;
  const g = new THREE_GROUP();
  return g;
}
let THREE_GROUP;
function hornMesh(ctx) {
  const { G, mat, THREE } = ctx;
  const g = new THREE.Group();
  const gold = mat('#d9b04a', { metal: 0.8, rough: 0.3 });
  g.add(G.cyl(0.055, 0.07, 0.7, gold, [0, 0.35, 0], 8));
  g.add(G.cone(0.24, 0.32, gold, [0, 0.86, 0], 10));
  return g;
}

function marchers(ctx, { count = 10, z = -1.4 } = {}) {
  const { add, r } = ctx;
  const list = [];
  for (let i = 0; i < count; i++) {
    const x = -5.6 + i * 1.25;
    if (Math.abs(x) < 1.2) continue;
    const isPriest = Math.abs(x) > 3.0;
    const p = add(ctx.person(isPriest ? PRIEST : ROBE));
    p.position.set(x, 0, z + (i % 2 ? 0.25 : -0.15));
    p.rotation.y = Math.PI / 2;
    let horn = null;
    if (isPriest && i > 6) {
      horn = hornMesh(ctx); horn.position.set(0.12, 1.42, 0.34); horn.rotation.x = 1.35; p.add(horn);
    }
    list.push({ p, baseX: x, phase: i * 1.3, isPriest, horn, hasHorn: !!horn });
  }
  // ark carriers + gold box
  const ark = new THREE_GroupArk(ctx);
  return { list, ark };
}

function THREE_GroupArk(ctx) {
  const { G, add, mat, THREE } = ctx;
  const g = new THREE.Group(); add(g);
  const gold = mat('#e0b648', { metal: 0.85, rough: 0.28 });
  const wood = mat('#6e4a28', { rough: 0.8 });
  g.add(G.box(1.25, 0.78, 0.8, gold, [0, 1.32, 0]));
  g.add(G.box(1.32, 0.13, 0.86, mat('#8a6a2a', { metal: 0.5, rough: 0.4 }), [0, 1.76, 0]));
  for (const sx of [-1, 1]) g.add(G.box(0.26, 0.34, 0.05, mat('#c9a23c', { metal: 0.8, rough: 0.3 }), [sx * 0.05, 2.0, 0.38]));
  for (const sz of [-0.28, 0.28]) {
    const pole = G.cyl(0.055, 0.055, 2.9, wood, [0, 1.14, sz], 8); pole.rotation.z = Math.PI / 2; g.add(pole);
  }
  const carriers = [];
  for (const sx of [-0.95, 0.95]) {
    const p = add(ctx.person(PRIEST)); p.position.set(sx, 0, 0); p.rotation.y = Math.PI / 2;
    p.pose({ armL: [-1.25, 0, 0.1, -0.3], armR: [-1.25, 0, -0.1, -0.3] });
    carriers.push(p);
  }
  g.userData = { carriers };
  return g;
}

function dust(ctx, opts) { return ctx.particles({ color: '#d9bf8c', size: 0.05, opacity: 0.5, ...opts }); }

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0a0c12', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function desertBase(ctx, withCity = true, opts = {}) {
  const { LOC, add, r, P } = ctx;
  const loc = LOC.desert({ light: 'day' });
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28, d = r.range(16, 42), x = Math.cos(a) * d, z = Math.sin(a) * d - 8;
    const rk = add(P.rock({ s: r.range(0.7, 2.0) })); rk.position.set(x, loc.height(x, z) - 0.1, z);
  }
  const city = withCity ? makeCity(ctx, opts) : null;
  return { loc, city };
}

export const scenes = {
  city_wide(ctx) {
    const { cam, add } = ctx;
    const { loc, city } = desertBase(ctx);
    ctx.post.bloom = 0.12;
    const scouts = [];
    [[1.6, 3.4, 0.1], [2.5, 3.0, -0.15]].forEach(([x, z, ry], i) => {
      const p = add(ctx.person(i ? WATCH : ROBE)); p.position.set(x, 0, z); p.rotation.y = Math.PI - 0.25 + ry;
      scouts.push(p);
    });
    const dm = dust(ctx, { count: 60, area: [24, 6, 12], center: [0, 3, 2], velocity: [0.3, 0.15, 0.1] });
    return (t, p) => {
      scouts.forEach((s, i) => s.pose({ lookY: 0.1 - i * 0.15, lookX: -0.18, breathe: t + i }));
      dm(t);
      cam.move(p, [1.0, 2.6, 15.5], [0.2, 3.0, 12.0], [0, 4.4, -6.5], [0, 4.8, -6.5]);
    };
  },

  gates(ctx) {
    const { cam, add } = ctx;
    const { loc, city } = desertBase(ctx);
    ctx.post.bloom = 0.12;
    const guard = add(ctx.person(WATCH)); guard.position.set(-7.2, 11.2, -6.0); guard.rotation.y = 0.15;
    const guard2 = add(ctx.person(WATCH)); guard2.position.set(7.2, 11.2, -6.0); guard2.rotation.y = -0.15;
    const dm = dust(ctx, { count: 50, area: [20, 5, 10], center: [0, 3, 0], velocity: [0.25, 0.12, 0.1] });
    return (t, p) => {
      guard.pose({ armR: [-0.6, 0, -0.2], breathe: t }); guard2.pose({ armR: [-0.6, 0, -0.2], breathe: t + 1 });
      dm(t);
      cam.orbit(p, [0, 4.6, -6.3], 11.5, -1.2, -16, 10);
    };
  },

  march(ctx) {
    const { cam, add, r } = ctx;
    const { loc, city } = desertBase(ctx);
    ctx.post.bloom = 0.12;
    const m = marchers(ctx);
    const dm = dust(ctx, { count: 70, area: [16, 3, 6], center: [0, 1.0, -1.5], velocity: [0.6, 0.25, 0] });
    return (t, p) => {
      const camx = -1.1 + p * 2.2;
      m.list.forEach((o, i) => {
        const x = o.baseX;
        o.p.position.set(x, 0, o.p.position.z);
        if (o.hasHorn) {
          o.p.pose({ walk: t * 4.6 + o.phase, armR: [-1.5, 0, -0.35, -0.5], armL: [-1.1, 0, 0.3, -0.4], lookY: 0.15 });
        } else {
          o.p.pose({ walk: t * 4.6 + o.phase, lookY: 0.05, armL: [-0.4, 0, 0.08, -0.3], armR: [-0.4, 0, -0.08, -0.3] });
        }
      });
      m.ark.position.set(0, 0, -1.15);
      m.ark.userData.carriers.forEach((c, i) => {
        c.position.set((i ? 1 : -1) * 0.95, 0, -1.15);
        c.pose({ walk: t * 4.6 + 0.5 + i, armL: [-1.25, 0, 0.1, -0.3], armR: [-1.25, 0, -0.1, -0.3], lookY: 0.05 });
      });
      dm(t);
      cam.move(p, [-1.1, 1.75, 7.4], [1.1, 1.9, 6.6], [camx * -0.6, 2.3, -2.0], [camx * -0.6, 2.4, -2.0]);
    };
  },

  days(ctx) {
    const { cam, add, G, mat } = ctx;
    const { loc, city } = desertBase(ctx);
    ctx.post.bloom = 0.14;
    const sun = G.ball(2.2, mat('#ffd23a', { rough: 0.4, emit: 1.05 }), [-20, 12, -46], 16); add(sun);
    const m = marchers(ctx, { count: 10 });
    const dm = dust(ctx, { count: 70, area: [22, 4, 10], center: [0, 1.6, -1], velocity: [0.5, 0.2, 0.05] });
    return (t, p) => {
      const k = (t * 0.33) % 1;
      sun.position.set(-22 + k * 44, 4 + Math.sin(k * Math.PI) * 22, -46);
      m.list.forEach((o, i) => {
        o.p.position.set(o.baseX, 0, o.p.position.z);
        if (o.hasHorn) o.p.pose({ walk: t * 4.4 + o.phase, armR: [-1.5, 0, -0.35, -0.5], lookY: 0.1 });
        else o.p.pose({ walk: t * 4.4 + o.phase, armL: [-0.4, 0, 0.08, -0.3], armR: [-0.4, 0, -0.08, -0.3] });
      });
      m.ark.position.set(0, 0, -1.15);
      m.ark.userData.carriers.forEach((c, i) => { c.position.set((i ? 1 : -1) * 0.95, 0, -1.15); c.pose({ walk: t * 4.4 + 0.5 + i, armL: [-1.25, 0, 0.1, -0.3], armR: [-1.25, 0, -0.1, -0.3] }); });
      dm(t);
      cam.move(p, [2.4, 3.2, 15.0], [1.2, 3.6, 13.0], [0, 4.2, -6.5], [0, 4.6, -6.5]);
    };
  },

  shout(ctx) {
    const { cam, add, r } = ctx;
    const { loc, city } = desertBase(ctx);
    ctx.post.bloom = 0.12;
    const crowd = [];
    for (let i = 0; i < 12; i++) {
      const x = -5.0 + (i % 6) * 2.0 + (i >= 6 ? 0.8 : 0);
      const z = i < 6 ? 2.6 + (i % 2) * 0.7 : 1.0 + (i % 2) * 0.5;
      const p = add(ctx.person(i % 5 === 0 ? PRIEST : ROBE)); p.position.set(x, 0, z); p.rotation.y = Math.PI + (i % 2 ? 0.12 : -0.12);
      let horn = null;
      if (i === 0 || i === 3) { horn = hornMesh(ctx); horn.position.set(0.1, 1.45, 0.34); horn.rotation.x = 1.3; p.add(horn); }
      crowd.push({ p, x, z, phase: i * 0.9, horn, shout: i !== 0 && i !== 3 });
    }
    const dm = dust(ctx, { count: 90, area: [16, 5, 8], center: [0, 2.4, 0], velocity: [0.25, 0.5, -0.2] });
    return (t, p) => {
      crowd.forEach((c) => {
        const jump = c.shout ? Math.max(0, Math.sin(t * 6 + c.phase)) * 0.14 : 0;
        c.p.position.set(c.x, jump, c.z);
        if (c.horn) c.p.pose({ lookX: -0.3, armR: [-1.6, 0, -0.3, -0.5], armL: [-0.9, 0, 0.3, -0.4] });
        else c.p.pose({ lookX: -0.15, armL: [-2.3, 0, 0.45 + Math.sin(t * 6 + c.phase) * 0.15, -0.2], armR: [-2.3, 0, -0.45 - Math.sin(t * 6 + c.phase) * 0.15, -0.2] });
      });
      dm(t);
      cam.move(p, [0.8, 1.4, 8.6], [0.2, 1.8, 6.6], [0, 4.6, -6.5], [0, 5.0, -6.5]);
    };
  },

  collapse(ctx) {
    const { cam, add, r } = ctx;
    const { loc, city } = desertBase(ctx);
    ctx.post.bloom = 0.14;
    const dm = dust(ctx, { count: 180, area: [26, 9, 12], center: [0, 3.4, -4], velocity: [0.2, 0.9, 1.2], size: 0.11, opacity: 0.55, streak: 0.02 });
    ["#c9ad7c", "#b99a6a"].forEach((c) => {});
    return (t, p) => {
      city.blocks.forEach((b) => {
        const k = Math.min(1, Math.max(0, (p - 0.26 - b.delay * 0.6) / 0.34));
        const e = k * k;
        const drop = e * (12 + b.fall * 4);
        const gy = Math.max(0.38, b.y - drop);
        const landed = b.y - drop <= 0.38 ? 1 : 0;
        b.mesh.position.set(b.x + landed * (b.x > 0 ? 0.4 : -0.4) + e * b.fall * 0.5, gy, b.z + e * (2.0 + b.fall * 2.2));
        b.mesh.rotation.set(e * b.fall * 2.4, 0, e * (b.x > 0 ? 1 : -1) * b.fall * 1.6);
      });
      if (p > 0.26) city.gate.position.set(0.4 * Math.min(1, (p - 0.26) * 4), 0.2, -5.4 + (p - 0.26) * 12);
      dm(Math.max(0, t - 1.0));
      const sh = p > 0.3 ? Math.max(0, 1 - (p - 0.3) * 2.2) : 0;
      cam.set([0.9 + Math.sin(t * 47) * 0.12 * sh, 2.2 + Math.cos(t * 41) * 0.1 * sh, 11.2 - p * 1.6], [0.2, 4.4, -6.5]);
    };
  },

  taken(ctx) {
    const { cam, add } = ctx;
    const { loc, city } = desertBase(ctx, true, { ruined: true });
    ctx.post.bloom = 0.12;
    const walkers = [];
    [[-2.4, 4.6], [-1.2, 5.0], [0.4, 4.4], [1.6, 5.2], [3.0, 4.8]].forEach(([x, z], i) => {
      const p = add(ctx.person(i === 0 ? WATCH : ROBE)); p.position.set(x, 0, z); p.rotation.y = Math.PI + (i % 2 ? 0.25 : -0.2);
      walkers.push({ p, x, z, phase: i * 1.4, z0: z });
    });
    const dm = dust(ctx, { count: 100, area: [24, 7, 12], center: [0, 2.6, -1], velocity: [0.15, 0.35, 0.3], size: 0.09, opacity: 0.42 });
    return (t, p) => {
      walkers.forEach((o, i) => {
        o.p.position.set(o.x, 0, o.z0 - p * 1.8);
        o.p.pose({ walk: t * 3.2 + o.phase, run: false, lookY: (i % 2 ? 0.3 : -0.2) });
      });
      dm(t);
      cam.move(p, [3.4, 2.6, 11.0], [1.6, 3.2, 9.0], [0, 3.0, -4], [0, 3.6, -5]);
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
    line('JOSHUA 6:20', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"When the people heard the sound of', 1.85);
    line('the trumpet, they raised a great shout,', 1.25);
    line('and the wall fell down flat."', 0.65);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.0, 0.02]));
    line('What wall are you still trying to', -1.0, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('knock down yourself?', -1.62, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.45, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
