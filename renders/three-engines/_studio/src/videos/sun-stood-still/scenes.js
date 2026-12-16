// Scenes for "What If the Sun Stood Still for a Day?" — 3D stick figures with big round smiley heads.
const STICK_BODY = '#232b3c';

function makeStick(ctx, { body = STICK_BODY, head = '#ffd83d', scale = 0.64, flip = false } = {}) {
  const { G, mat, add, THREE } = ctx;
  const root = new THREE.Group();
  const dark = mat(body, { rough: 0.65 });
  const headMat = mat(head, { rough: 0.5, emit: 0.08 });
  const black = mat('#14151a', { rough: 0.5 });
  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.17, 1.0, 0);
    pivot.add(G.cyl(0.085, 0.075, 0.98, dark, [0, -0.49, 0], 8));
    pivot.add(G.box(0.22, 0.1, 0.34, black, [0, -1.0, 0.08]));
    root.add(pivot); legs.push(pivot);
  }
  // torso
  root.add(G.cyl(0.12, 0.13, 1.0, dark, [0, 1.5, 0], 8));
  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.2, 1.92, 0);
    pivot.add(G.cyl(0.075, 0.07, 0.86, dark, [0, -0.43, 0], 8));
    pivot.add(G.ball(0.11, dark, [0, -0.88, 0], 8));
    root.add(pivot); arms.push(pivot);
  }
  // big round smiley head
  const headGrp = new THREE.Group(); headGrp.position.set(0, 2.62, 0);
  headGrp.add(G.ball(0.58, headMat, [0, 0, 0], 18));
  for (const sx of [-1, 1]) {
    const eye = G.ball(0.082, black, [sx * 0.2, 0.14, 0.5], 10); eye.scale.z = 0.6; headGrp.add(eye);
  }
  for (let i = 0; i < 7; i++) {
    const x = -0.26 + i * (0.52 / 6);
    const y = -0.09 - 0.115 * (1 - Math.pow(x / 0.27, 2));
    const z = Math.sqrt(Math.max(0.05, 0.58 * 0.58 - x * x - y * y));
    headGrp.add(G.box(0.085, 0.055, 0.05, black, [x, y, z], ));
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

function makeSun(ctx, [x, y, z], r = 4.2) {
  const { G, add, THREE } = ctx;
  const sun = G.ball(r, ctx.mat('#ffd23a', { rough: 0.45, emit: 1.05 }), [x, y, z], 20);
  add(sun);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.09, depthWrite: false }));
  halo.position.set(x, y, z); add(halo);
  const L = new THREE.PointLight('#fff0b0', 14, 90, 1.4); L.position.set(x, y, z); add(L);
  return sun;
}

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0a0c12', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function field(ctx, { hilly = 6, lights = true } = {}) {
  const { LOC, P, add, r } = ctx;
  const loc = LOC.plains({ light: 'day', hilly });
  for (let i = 0; i < 10; i++) {
    const a = r() * 6.28, d = r.range(18, 48), x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 6;
    const tr = add(P.tree({ kind: i % 2 ? 'pine' : 'oak', h: r.range(5, 8) })); tr.position.set(x, loc.height(x, z) - 0.1, z);
  }
  return loc;
}

export const scenes = {
  field_dawn(ctx) {
    const { cam, add, r } = ctx;
    const loc = field(ctx, { hilly: 6 });
    const sun = makeSun(ctx, [0, 0, 0], 3.6);
    const me = makeStick(ctx); me.position.set(-0.5, loc.height(-0.5, 0), 0); me.rotation.y = Math.PI;
    const friend = makeStick(ctx, { body: '#3a2b4a' }); friend.position.set(0.9, loc.height(0.9, 0.3), 0.3); friend.rotation.y = Math.PI;
    const pollen = ctx.particles({ count: 40, area: [14, 4, 10], center: [0, 2, -6], velocity: [0.15, 0.1, 0], color: '#fff2b0', size: 0.03, opacity: 0.4, additive: true });
    return (t, p) => {
      sun.position.set(-15 + p * 12, 6 + p * 15, -46);
      poseStick(me, t, { lookX: -0.22, armR: 0.35, armL: 0.3 });
      poseStick(friend, t, { lookX: -0.25, armR: 0.3, lookY: 0.2 });
      pollen(t);
      cam.move(p, [0.6, loc.height(0, 9) + 2.0, 9.0], [0.3, loc.height(0, 9) + 2.2, 7.4], [-2, loc.height(0, 0) + 4.2, -24], [-2, loc.height(0, 0) + 4.8, -24]);
    };
  },

  sun_stop(ctx) {
    const { cam, add, r } = ctx;
    const loc = field(ctx, { hilly: 5 });
    ctx.post.bloom = 0.14;
    const sun = makeSun(ctx, [3, 22, -40], 4.0);
    const a = makeStick(ctx); a.position.set(-1.2, loc.height(-1.2, 0), 0); a.rotation.y = Math.PI + 0.15;
    const b = makeStick(ctx, { body: '#3a2b4a' }); b.position.set(0.2, loc.height(0.2, -0.2), -0.2); b.rotation.y = Math.PI - 0.1;
    const c = makeStick(ctx, { body: '#2b4a3a' }); c.position.set(1.5, loc.height(1.5, 0.2), 0.2); c.rotation.y = Math.PI - 0.2;
    const dust = ctx.particles({ count: 36, area: [12, 5, 8], center: [0, 3, -5], velocity: [0.1, 0.15, 0], color: '#fff2b0', size: 0.03, opacity: 0.4, additive: true });
    return (t, p) => {
      poseStick(a, t, { lookX: -0.55, armR: 2.5, lookY: 0.1 });
      poseStick(b, t, { lookX: -0.6, armL: 2.3, armR: 0.4 });
      poseStick(c, t, { lookX: -0.55, armR: 2.6 });
      dust(t);
      cam.move(p, [-1.6, loc.height(0, 9) + 1.4, 9.5], [0.4, loc.height(0, 9) + 1.7, 8.0], [2.2, 11, -22], [3.0, 13, -24]);
    };
  },

  waiting(ctx) {
    const { cam, add, r, G, mat } = ctx;
    const loc = field(ctx, { hilly: 4 });
    ctx.post.bloom = 0.12;
    makeSun(ctx, [-6, 22, -42], 3.8);
    const crate = add(ctx.P.crate({ s: 1.1 })); crate.position.set(2.4, loc.height(2.4, -1), -1);
    const sitter = makeStick(ctx); sitter.position.set(-1.6, loc.height(-1.6, 0) - 0.02, 0);
    const pacer = makeStick(ctx, { body: '#3a2b4a' }); pacer.position.set(0, loc.height(0, 0.4), 0.4); pacer.rotation.y = Math.PI / 2;
    const watcher = makeStick(ctx, { body: '#2b4a3a' }); watcher.position.set(1.2, loc.height(1.2, 0.2), 0.2); watcher.rotation.y = Math.PI;
    const climber = makeStick(ctx, { body: '#4a3a2a' }); climber.position.set(2.4, loc.height(2.4, -1) + 1.05, -1); climber.rotation.y = Math.PI;
    const dust = ctx.particles({ count: 40, area: [14, 5, 8], center: [0, 3, -4], velocity: [0.12, 0.12, 0], color: '#fff2b0', size: 0.03, opacity: 0.4, additive: true });
    return (t, p) => {
      poseStick(sitter, t, { y: -0.42, legL: 1.45, legR: 1.45, armL: 0.9, armR: 0.9, lookX: -0.5 });
      const px = -0.9 + (Math.sin(t * 0.9) * 0.5 + 0.5) * 1.3;
      pacer.position.x = px; pacer.rotation.y = Math.cos(t * 0.9) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      poseStick(pacer, t, { walk: t * 7.5, lookX: -0.2 });
      poseStick(watcher, t, { lookX: -0.55, armR: 2.4 });
      poseStick(climber, t, { lookX: -0.55, armR: 0.5, armL: 0.4 });
      dust(t);
      cam.orbit(p, [0.6, loc.height(0, 0) + 2.2, -0.2], 9.6, 2.0, -22, 12);
    };
  },

  crowd(ctx) {
    const { cam, add } = ctx;
    const loc = field(ctx, { hilly: 3 });
    ctx.post.bloom = 0.12;
    makeSun(ctx, [8, 22, -42], 3.8);
    const crates = [[0, -0.6], [0, -0.6, 1.1], [1.3, 0], [-1.3, 0.2]];
    [[0.05, -0.6, 2.3], [-0.55, -0.6, 2.3], [0.75, -0.6, 2.3], [1.45, -0.6, 2.3], [-1.45, -0.6, 2.3]].forEach(([x, z], i) => {
      const cr = add(ctx.P.crate({ s: 1.0 + (i % 2) * 0.2 })); cr.position.set(x, loc.height(x, z) + (i === 0 ? 0 : 0), z);
    });
    const top = add(ctx.P.crate({ s: 1.05 })); top.position.set(0.05, loc.height(0.05, -0.6) + 1.02, -0.6);
    const sticks = [];
    const pos = [[0.05, 2.2, -0.6], [1.45, 0.1, 0.2], [-1.45, 0.1, 0.2], [2.6, 0.0, 0.8], [-2.6, 0.0, 0.8], [0.9, 0.0, 1.5]];
    const cols = ['#232b3c', '#3a2b4a', '#2b4a3a', '#4a3a2a', '#2b3a4a', '#3a3a3a'];
    pos.forEach(([x, yy, z], i) => {
      const s = makeStick(ctx, { body: cols[i] }); s.position.set(x, loc.height(x, z) + yy, z); s.rotation.y = Math.PI - 0.25 + i * 0.1;
      s.userData.baseY = loc.height(x, z) + yy; sticks.push(s);
    });
    const dust = ctx.particles({ count: 40, area: [12, 5, 8], center: [0, 3, -2], velocity: [0.1, 0.12, 0], color: '#fff2b0', size: 0.03, opacity: 0.4, additive: true });
    return (t, p) => {
      sticks.forEach((s, i) => {
        const up = i < 3;
        poseStick(s, t + i, { y: up ? 0 : 0, lookX: -0.5, armR: up ? 0.4 + Math.sin(t * 2 + i) * 0.15 : 2.2 + Math.sin(t * 1.8 + i) * 0.2, armL: 0.35 });
        s.position.y = s.userData.baseY;
      });
      dust(t);
      cam.move(p, [0.2, loc.height(0, 8) + 1.8, 10.6], [-0.2, loc.height(0, 8) + 2.1, 8.8], [0.6, loc.height(0, 0) + 4.0, -10], [0.9, loc.height(0, 0) + 4.4, -12]);
    };
  },

  hill(ctx) {
    const { cam, add, r, G, mat } = ctx;
    const loc = field(ctx, { hilly: 12 });
    ctx.post.bloom = 0.12;
    const sun = makeSun(ctx, [13, 19, -38], 3.6);
    const gy = loc.height(0, -2);
    add(G.box(2.4, 1.0, 2.0, mat('#7d7466', { rough: 0.95 }), [0, gy + 0.5, -2]));
    const ly = gy + 1.0;
    const leader = makeStick(ctx, { body: '#1f2a44' });
    leader.position.set(0, ly, -2); leader.rotation.y = -0.25;
    const crowd = [];
    [[-2.9, -0.5, 0.56], [2.9, -0.3, 0.56], [-1.9, -3.4, 0.54], [2.0, -3.6, 0.54]].forEach(([x, z, sc], i) => {
      const s = makeStick(ctx, { body: ['#3a2b4a', '#2b4a3a', '#4a3a2a', '#2b3a4a'][i], scale: sc });
      s.position.set(x, loc.height(x, z), z); s.rotation.y = (x < 0 ? 0.4 : -0.4);
      s.userData.baseY = loc.height(x, z); crowd.push(s);
    });
    const glow = ctx.particles({ count: 46, area: [10, 6, 8], center: [2, ly + 3, -4], velocity: [0.1, 0.25, 0], color: '#ffe9a0', size: 0.035, opacity: 0.5, additive: true });
    return (t, p) => {
      poseStick(leader, t, { y: ly, armR: 2.95 + Math.sin(t * 1.4) * 0.06, armL: 0.35, lookX: -0.3, lookY: -0.25 });
      leader.position.set(0, 0, -2);
      crowd.forEach((s, i) => { poseStick(s, t + i, { y: 0, lookX: -0.35, armR: 2.1 + Math.sin(t * 1.6 + i) * 0.15, armL: 0.4 }); s.position.y = s.userData.baseY; });
      glow(t);
      cam.move(p, [-2.4, gy + 2.7, 8.4], [-1.6, gy + 2.9, 6.8], [0.4, ly + 1.25, -2], [0.8, ly + 1.45, -2]);
    };
  },

  battle(ctx) {
    const { cam, add, G, mat, THREE } = ctx;
    const loc = field(ctx, { hilly: 3 });
    ctx.post.bloom = 0.12;
    makeSun(ctx, [0, 23, -40], 3.8);
    const spear = (ctx, color) => {
      const g = new THREE.Group();
      g.add(G.cyl(0.045, 0.045, 2.0, mat('#6a4a2a'), [0, 1.0, 0], 6));
      g.add(G.cone(0.11, 0.38, mat('#c8ccd2', { metal: 0.7, rough: 0.3 }), [0, 2.2, 0], 6));
      return g;
    };
    const shield = (ctx, color) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 12), mat(color, { rough: 0.6 }));
      m.rotation.x = Math.PI / 2; return m;
    };
    const left = [], right = [];
    for (let i = 0; i < 5; i++) {
      const s = makeStick(ctx, { body: '#23395e', scale: 0.6 });
      s.position.set(-2.3 - (i % 2) * 0.6, loc.height(0, 0), -1.2 + i * 0.6); s.rotation.y = Math.PI / 2;
      const sp = spear(ctx); sp.position.set(0, 0.35, 0.1); sp.rotation.x = 1.1; s.userData.armR.add(sp);
      const sh = shield(ctx, '#c9a23c'); sh.position.set(0.15, -0.55, 0.0); s.userData.armL.add(sh);
      left.push(s);
    }
    for (let i = 0; i < 5; i++) {
      const s = makeStick(ctx, { body: '#5e2323', scale: 0.6 });
      s.position.set(2.3 + (i % 2) * 0.6, loc.height(0, 0), -1.2 + i * 0.6); s.rotation.y = -Math.PI / 2;
      const sp = spear(ctx); sp.position.set(0, 0.35, 0.1); sp.rotation.x = 1.1; s.userData.armR.add(sp);
      const sh = shield(ctx, '#8a3a2a'); sh.position.set(0.15, -0.55, 0.0); s.userData.armL.add(sh);
      right.push(s);
    }
    const dust = ctx.particles({ count: 80, area: [8, 3, 5], center: [0, 1.2, 0], velocity: [0.3, 0.5, 0], color: '#d9c08a', size: 0.05, opacity: 0.45 });
    return (t, p) => {
      const clash = Math.sin(t * 2.2) * 0.2;
      left.forEach((s, i) => { poseStick(s, t + i, { walk: t * 9 + i, armR: 1.95 + clash + Math.sin(t * 5 + i) * 0.25, armL: 1.25, armRx: 0 }); s.position.x = -2.3 - (i % 2) * 0.6 + ctx.smooth(0, 0.55, p) * 1.5 - ctx.smooth(0.7, 1, p) * 0.6; });
      right.forEach((s, i) => { poseStick(s, t + i, { walk: t * 9 + i + 2, armR: 1.9 + clash + Math.sin(t * 5 + i + 1) * 0.25, armL: 1.25, armRx: 0 }); s.position.x = 2.3 + (i % 2) * 0.6 - ctx.smooth(0, 0.55, p) * 1.5 + ctx.smooth(0.7, 1, p) * 0.6; });
      dust(t);
      cam.move(p, [0.5, loc.height(0, 8) + 2.0, 12.4], [-0.3, loc.height(0, 8) + 2.3, 11.0], [0, 2.5, -2], [0, 2.9, -3]);
    };
  },

  victory(ctx) {
    const { cam, add } = ctx;
    const loc = field(ctx, { hilly: 4 });
    ctx.post.bloom = 0.14;
    makeSun(ctx, [-10, 18, -40], 3.6);
    const winners = [], fallen = [];
    for (let i = 0; i < 4; i++) {
      const s = makeStick(ctx, { body: '#23395e', scale: 0.62 });
      s.position.set(-1.8 + i * 1.15, loc.height(0, 0), 0.6 + (i % 2) * 0.5); s.rotation.y = Math.PI - 0.2 + i * 0.12;
      s.userData.baseY = loc.height(0, 0); winners.push(s);
    }
    for (let i = 0; i < 5; i++) {
      const s = makeStick(ctx, { body: '#5e2323', scale: 0.6 });
      s.position.set(-2.0 + i * 1.0, 0.38, -1.4 - (i % 2) * 0.65); s.rotation.set(0, Math.PI / 2, Math.PI / 2 * (i % 2 ? 1 : -1));
      fallen.push(s);
    }
    const glow = ctx.particles({ count: 50, area: [12, 5, 8], center: [0, 3, -3], velocity: [0.12, 0.4, 0], color: '#ffe9a0', size: 0.035, opacity: 0.55, additive: true });
    return (t, p) => {
      winners.forEach((s, i) => {
        const jump = Math.max(0, Math.sin(t * 4.2 + i * 0.9)) * 0.35;
        poseStick(s, t + i, { y: jump, armR: 2.7 + Math.sin(t * 5 + i) * 0.2, armL: 2.5 + Math.sin(t * 5 + i + 1) * 0.2, lookX: -0.2 });
        s.position.y = s.userData.baseY;
      });
      glow(t);
      cam.move(p, [0, loc.height(0, 12) + 2.6, 12.0], [0, loc.height(0, 12) + 3.2, 13.4], [0, 3.6, -2], [0, 4.2, -3]);
    };
  },

  reveal(ctx) {
    const { cam, add, G, THREE, tex } = ctx;
    ctx.LOC.space();
    ctx.post.bloom = 0.1;
    const BG = '#0a0c12';
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), new THREE.MeshBasicMaterial({ color: BG }));
    bg.position.set(0, 0, -1.2); add(bg);
    const line = (text, y, { fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62, w = 900, h = 104 } = {}) => {
      const p = textPlane(ctx, text, { w, h, bg: BG, fg, font, pw, ph }); p.position.set(0, y, 0); return p;
    };
    line('JOSHUA 10:13', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.6, ph: 0.52, w: 700, h: 80 });
    line('"So the sun stood still, and the moon', 1.85, { fg: '#e8e4d8', font: 'bold 42px sans-serif', pw: 5.8, ph: 0.56, w: 1040, h: 100 });
    line('stopped, till the nation avenged', 1.25, { fg: '#e8e4d8', font: 'bold 42px sans-serif', pw: 5.8, ph: 0.56, w: 1040, h: 100 });
    line('itself on its enemies."', 0.65, { fg: '#e8e4d8', font: 'bold 42px sans-serif', pw: 5.8, ph: 0.56, w: 1040, h: 100 });
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.0, 0.02]));
    line('What would you do with a day', -1.0, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('that never ended?', -1.62, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.45, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dust = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dust(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
