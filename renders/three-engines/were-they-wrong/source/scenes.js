// Scenes for "I Worked 12 Hours in the Sun. He Worked 1. We Got Paid the Same." — vineyard moral story.
const ME = { skin: '#d7a67a', hair: '#2c1d12', jacket: '#8a5a3a', shirt: '#cfc2a4', pants: '#5a4a38', shoes: '#32261c' };
const BOSS = { skin: '#d9aa80', hair: '#b8b2a2', jacket: '#3a4a6a', shirt: '#e8e2d0', pants: '#2e3646', shoes: '#1e1a16' };
const GUY = { skin: '#c9946c', hair: '#1e1610', jacket: '#5a6a5a', shirt: '#a8b29a', pants: '#4a4a40', shoes: '#2a2420' };
const WORKERS = [
  { skin: '#d7a67a', hair: '#3a2a1a', jacket: '#7a5a8a', shirt: '#c8bca8', pants: '#4a4050', shoes: '#2e2630' },
  { skin: '#c08660', hair: '#1a120c', jacket: '#6a7a8a', shirt: '#b8c0c8', pants: '#3a4650', shoes: '#242c34' },
  { skin: '#d9aa80', hair: '#4a3a2a', jacket: '#a08a5a', shirt: '#d8ccb0', pants: '#5a5040', shoes: '#30281e' },
];

function textPlane(ctx, text, { w = 900, h = 104, bg = '#0a0c12', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

function farm(ctx, { light = 'day', hilly = 2 } = {}) {
  const { LOC, P, add, r, G, mat } = ctx;
  const loc = LOC.plains({ light, hilly });
  // dirt yard strip near the camera
  const yard = add(G.box(9, 0.08, 5.2, mat('#a58a5e', { rough: 0.95 }), [0, 0.05, 1.4]));
  // distant trees
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28, d = r.range(18, 40), x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 8;
    const tr = add(P.tree({ kind: 'oak', h: r.range(4.5, 7) })); tr.position.set(x, loc.height(x, z) - 0.1, z);
  }
  return loc;
}

// a row of grape vines across the back
function vines(ctx, z = -2.2, x0 = -3.6, x1 = 3.6, n = 7) {
  const { add, G, mat, r } = ctx;
  const wood = mat('#6a4a2a', { rough: 0.85 }), leaf = mat('#3e6a2c', { rough: 0.9 }), grape = mat('#6a2f7a', { rough: 0.5, emit: 0.05 });
  for (let i = 0; i < n; i++) {
    const x = x0 + (i * (x1 - x0)) / (n - 1);
    add(G.cyl(0.05, 0.06, 1.75, wood, [x, 0.87, z], 6));
    add(G.box(0.78, 0.62, 0.42, leaf, [x + 0.3, 1.5, z]));
    add(G.box(0.5, 0.34, 0.36, leaf, [x - 0.2, 1.28, z + 0.05]));
    if (i < n - 1) add(G.box(0.95, 0.07, 0.07, wood, [x + 0.62, 1.78, z]));
    for (let k = 0; k < 4; k++) add(G.ball(0.075, grape, [x + 0.22 + (k % 2) * 0.1, 1.14 - Math.floor(k / 2) * 0.12 - (i % 2) * 0.05, z + 0.22], 8));
  }
}

function tablePay(ctx, x = 0, z = 0.6) {
  const { add, P, G, mat } = ctx;
  const t = add(P.desk({ c: '#8a6a42', w: 2.2 })); t.position.set(x, 0, z);
  // coin stacks on the table
  const coins = [];
  for (let s = 0; s < 2; s++) {
    const bx = x - 0.55 + s * 0.55;
    for (let k = 0; k < 4; k++) coins.push(add(G.cyl(0.075, 0.075, 0.035, mat('#ffd23f', { metal: 0.85, rough: 0.25, emit: 0.3 }), [bx, 0.79 + k * 0.038, z + 0.1], 12)));
  }
  return { x, z };
}

function worker(ctx, look, x, z, ry) {
  const p = ctx.add(ctx.person(look)); p.position.set(x, 0, z); p.rotation.y = ry; return p;
}

function dust(ctx) { return ctx.particles({ count: 36, area: [12, 4, 8], center: [0, 2, 0], velocity: [0.1, 0.08, 0], color: '#fff2b0', size: 0.03, opacity: 0.35, additive: true }); }

export const scenes = {
  field_hook(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = farm(ctx, { light: 'day' });
    ctx.post.bloom = 0.13;
    add(G.ball(2.1, mat('#ffd23a', { rough: 0.45, emit: 1.05 }), [-14, 12, -42], 16));
    vines(ctx, -2.4);
    const me = worker(ctx, ME, 0.9, 0.4, Math.PI - 0.25);
    const other = worker(ctx, GUY, -2.4, -0.6, Math.PI + 0.3);
    const basket = add(G.cyl(0.34, 0.26, 0.34, mat('#b08a4a', { rough: 0.85 }), [1.7, 0.18, 0.9], 10));
    for (let i = 0; i < 6; i++) add(G.ball(0.08, mat('#6a2f7a', { rough: 0.5 }), [1.58 + (i % 3) * 0.12, 0.37, 0.84 + Math.floor(i / 3) * 0.1], 8));
    const dm = dust(ctx);
    return (t, p) => {
      me.pose({ breathe: t, lookY: -0.3, armR: [-0.8 + Math.sin(t * 1.4) * 0.06, 0, -0.25, -1.1], armL: [-0.4, 0, 0.15, -0.7] });
      other.pose({ breathe: t + 1, lookY: 0.2, armL: [-1.0 + Math.sin(t * 1.8) * 0.25, 0, 0.3, -0.8], armR: [-0.4, 0, -0.15, -0.6] });
      dm(t);
      cam.move(p, [1.4, 1.7, 8.0], [0.4, 1.6, 6.8], [0, 1.2, -0.4], [0, 1.2, -0.5]);
    };
  },

  hired(ctx) {
    const { cam, add } = ctx;
    const loc = farm(ctx, { light: 'sunset' });
    ctx.post.bloom = 0.14;
    vines(ctx, -2.8, -3.8, 3.8, 8);
    const boss = worker(ctx, BOSS, -1.1, -0.3, 0.35);
    const me = worker(ctx, ME, 0.9, 0.3, Math.PI - 0.4);
    tablePay(ctx, 0.0, 0.9);
    const dm = dust(ctx);
    return (t, p) => {
      boss.pose({ breathe: t, lookY: 0.1, armR: [-1.0 + Math.sin(t * 1.6) * 0.08, 0, -0.25, -0.8], armL: [-0.45, 0, 0.15, -0.7] });
      me.pose({ breathe: t + 1, lookY: -0.1, armR: [-0.55, 0, -0.15, -0.8], armL: [-0.55, 0, 0.15, -0.8] });
      dm(t);
      cam.move(p, [1.8, 1.6, 5.6], [1.0, 1.5, 4.8], [0, 1.25, 0.0], [0, 1.2, 0.0]);
    };
  },

  all_day(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = farm(ctx, { light: 'day' });
    ctx.post.bloom = 0.13;
    const sun = add(G.ball(2.0, mat('#ffd23a', { rough: 0.45, emit: 1.05 }), [-12, 14, -42], 16));
    vines(ctx, -2.2);
    const me = worker(ctx, ME, 0.0, -0.4, Math.PI - 0.1);
    const basket = add(G.cyl(0.36, 0.28, 0.36, mat('#b08a4a', { rough: 0.85 }), [-1.2, 0.2, 0.3], 10));
    for (let i = 0; i < 9; i++) add(G.ball(0.085, mat('#6a2f7a', { rough: 0.5 }), [-1.34 + (i % 3) * 0.14, 0.42 + Math.floor(i / 3) * 0.05, 0.25 + (i % 2) * 0.1], 8));
    const dm = dust(ctx);
    return (t, p) => {
      sun.position.set(-16 + p * 32, 10 + Math.sin(p * Math.PI) * 14, -42);
      me.pose({ breathe: t, lookX: 0.12, lookY: 0.1 + Math.sin(t * 0.8) * 0.15, armR: [-1.5 + Math.sin(t * 3.4) * 0.35, 0, -0.25, -0.7], armL: [-0.7, 0, 0.2, -0.9] });
      dm(t);
      cam.move(p, [-1.5, 1.55, 5.2], [1.3, 1.45, 4.4], [0, 1.25, -0.7], [0, 1.2, -0.7]);
    };
  },

  onehour(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = farm(ctx, { light: 'sunset' });
    ctx.post.bloom = 0.15;
    add(G.ball(2.2, mat('#ff9a5a', { rough: 0.45, emit: 1.1 }), [13, 4.5, -42], 16));
    vines(ctx, -2.6);
    const boss = worker(ctx, BOSS, -1.4, -0.6, 0.3);
    const guy = worker(ctx, GUY, 0.5, 0.1, 0.4);
    const me = worker(ctx, ME, 2.5, 0.7, Math.PI - 0.5);
    const basket = add(G.cyl(0.3, 0.24, 0.3, mat('#b08a4a', { rough: 0.85 }), [0.5, 0.16, 0.9], 10));
    const dm = dust(ctx);
    return (t, p) => {
      boss.pose({ breathe: t, lookY: 0.15, armR: [-1.25 + Math.sin(t * 1.6) * 0.08, 0, -0.3, -0.6], armL: [-0.45, 0, 0.15, -0.7] });
      guy.pose({ breathe: t + 1, lookY: -0.1, armR: [-0.7, 0, -0.2, -0.9], armL: [-0.5, 0, 0.15, -0.8] });
      me.pose({ breathe: t + 2, lookY: -0.25, armL: [-0.35, 0, 0.12, -0.6], armR: [-0.35, 0, -0.12, -0.6] });
      dm(t);
      cam.move(p, [1.6, 1.6, 6.2], [0.8, 1.5, 5.2], [0.2, 1.25, -0.2], [0.2, 1.2, -0.3]);
    };
  },

  pay_line(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = farm(ctx, { light: 'sunset' });
    ctx.post.bloom = 0.16;
    vines(ctx, -3.2, -3.8, 3.8, 8);
    tablePay(ctx, -1.0, 0.0);
    const boss = worker(ctx, BOSS, -1.0, -0.9, 0.0);
    const guy = worker(ctx, GUY, -1.6, 1.4, Math.PI - 0.2);
    const me = worker(ctx, ME, 0.4, 1.8, Math.PI + 0.15);
    const w2 = worker(ctx, WORKERS[0], 1.8, 1.9, Math.PI + 0.2);
    const w3 = worker(ctx, WORKERS[1], 3.0, 1.7, Math.PI + 0.15);
    // coin pouch in the one-hour guy's hand
    const pouch = add(G.ball(0.16, mat('#c8a25a', { rough: 0.8 }), [-1.55, 0.95, 1.2], 10));
    const dm = dust(ctx);
    return (t, p) => {
      boss.pose({ breathe: t, lookY: 0.05, armR: [-1.1 + Math.sin(t * 1.8) * 0.1, 0, -0.25, -0.6], armL: [-1.1, 0, 0.25, -0.6] });
      guy.pose({ breathe: t + 1, lookY: 0.1, armR: [-1.05, 0, -0.3, -0.8], armL: [-1.05, 0, 0.3, -0.8] });
      me.pose({ breathe: t + 2, lookY: -0.25, lookX: 0.08, armL: [-0.3, 0, 0.1, -0.5], armR: [-0.3, 0, -0.1, -0.5] });
      w2.pose({ breathe: t + 3, lookY: -0.2, lookX: 0.06 });
      w3.pose({ breathe: t + 4, lookY: -0.22, lookX: 0.06 });
      pouch.position.y = 0.92 + Math.sin(t * 5) * 0.03;
      dm(t);
      cam.move(p, [1.9, 1.65, 6.6], [0.6, 1.55, 5.6], [-0.4, 1.15, 0.8], [-0.5, 1.1, 0.9]);
    };
  },

  same_pay(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = farm(ctx, { light: 'sunset' });
    ctx.post.bloom = 0.16;
    vines(ctx, -3.2, -3.8, 3.8, 8);
    tablePay(ctx, 0.4, 0.4);
    const boss = worker(ctx, BOSS, 0.4, -0.6, 0.0);
    const me = worker(ctx, ME, 0.4, 1.9, Math.PI);
    // matching stacks: one for the one-hour guy, one for me
    const stackL = add(G.cyl(0.24, 0.24, 0.1, mat('#ffd23f', { metal: 0.85, rough: 0.25, emit: 0.3 }), [-0.55, 0.84, 0.5], 14));
    const stackR = add(G.cyl(0.24, 0.24, 0.1, mat('#ffd23f', { metal: 0.85, rough: 0.25, emit: 0.3 }), [0.95, 0.84, 0.5], 14));
    const dm = dust(ctx);
    return (t, p) => {
      boss.pose({ breathe: t, lookY: -0.05, armR: [-0.9 + Math.sin(t * 1.6) * 0.1, 0, -0.3, -1.2], armL: [-0.7, 0, 0.25, -1.0] });
      me.pose({ breathe: t + 1, lookX: 0.2, lookY: Math.sin(t * 1.2) * 0.1, armL: [-0.9, 0, 0.2, -1.3], armR: [-0.9, 0, -0.2, -1.3] });
      stackL.position.y = 0.84 + Math.sin(t * 2.2) * 0.01; stackR.position.y = 0.84 + Math.sin(t * 2.2 + 1) * 0.01;
      dm(t);
      cam.move(p, [-1.5, 1.5, 4.9], [-0.7, 1.42, 4.0], [0.25, 1.2, 0.4], [0.25, 1.16, 0.4]);
    };
  },

  angry(ctx) {
    const { cam, add } = ctx;
    const loc = farm(ctx, { light: 'sunset' });
    ctx.post.bloom = 0.15;
    vines(ctx, -3.4, -3.8, 3.8, 8);
    const boss = worker(ctx, BOSS, 0.9, -0.4, -0.5);
    const me = worker(ctx, ME, -0.6, 0.4, 0.9);
    const guy = worker(ctx, GUY, 2.5, 1.0, Math.PI - 0.5);
    const w2 = worker(ctx, WORKERS[1], -2.5, 1.1, 0.6);
    const dm = dust(ctx);
    return (t, p) => {
      const swing = Math.sin(t * 7) * 0.25;
      me.pose({ breathe: t * 1.4, lookY: 0.2, lookX: 0.05, armR: [-2.2 + swing, 0, -0.45, -0.5], armL: [-1.6 - swing, 0, 0.4, -0.6] });
      boss.pose({ breathe: t, lookY: -0.15, armR: [-0.9, 0, -0.3, -0.9], armL: [-0.45, 0, 0.15, -0.7] });
      guy.pose({ breathe: t + 1, lookY: -0.3, lookX: 0.04 });
      w2.pose({ breathe: t + 2, lookY: 0.3, lookX: 0.04 });
      dm(t);
      cam.move(p, [-1.7, 1.62, 4.9], [-0.9, 1.52, 4.1], [0.15, 1.25, -0.1], [0.15, 1.2, -0.1]);
    };
  },

  boss(ctx) {
    const { cam, add, G, mat } = ctx;
    const loc = farm(ctx, { light: 'sunset' });
    ctx.post.bloom = 0.16;
    vines(ctx, -3.4, -3.8, 3.8, 8);
    tablePay(ctx, -0.4, -0.2);
    const boss = worker(ctx, BOSS, -0.4, -1.3, 0.0);
    const me = worker(ctx, ME, 1.2, 1.7, Math.PI - 0.5);
    const dm = dust(ctx);
    return (t, p) => {
      boss.pose({ breathe: t, lookY: -0.1, armR: [-1.4 + Math.sin(t * 1.5) * 0.1, 0, -0.35, -0.5], armL: [-1.2, 0, 0.35, -0.8] });
      me.pose({ breathe: t + 1, lookY: 0.15, lookX: -0.08, armL: [-0.3, 0, 0.1, -0.5], armR: [-0.3, 0, -0.1, -0.5] });
      dm(t);
      cam.move(p, [1.8, 1.55, 5.4], [1.0, 1.48, 4.6], [-0.1, 1.3, -0.9], [-0.1, 1.25, -0.9]);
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
    line('MATTHEW 20:15', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.8, ph: 0.52, w: 760, h: 80 });
    line('"Don\'t I have the right to do what I want', 1.9);
    line('with my own money? Or are you envious', 1.3);
    line('because I am generous?"', 0.7);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.1, 0.02]));
    line('Would you have been angry too?', -0.95, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.05, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
