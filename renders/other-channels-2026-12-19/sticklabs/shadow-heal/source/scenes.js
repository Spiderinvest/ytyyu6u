// Sticklabs — "What If a Shadow Could Heal You?" (Acts 5:15). 3D stick figures with big round smiley heads.
import {makeStick, poseStick, revealCard, dust} from '../../three/storykit.js';

const PETER = '#e8e2d2';
const GOLD = '#e3b34a';
const ROBES = ['#4a3a5a', '#3a4a5a', '#5a3a3a', '#3a5a4a', '#5a4a2a'];

function field(ctx, {light = 'day', hilly = 2, trees = 6} = {}) {
  const {LOC, P, add, r} = ctx;
  const loc = LOC.plains({light, hilly});
  for (let i = 0; i < trees; i++) {
    const a = r() * 6.28, d = r.range(16, 34), x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 9;
    const tr = add(P.tree({kind: 'oak', h: r.range(4, 6.5)})); tr.position.set(x, loc.height(x, z) - 0.1, z);
  }
  // pale stone street strip
  const street = add(ctx.G.box(9, 0.06, 14, ctx.mat('#c8bda6', {rough: 0.92}), [0, 0.04, 0.5]));
  return loc;
}

function matBed(ctx, x, z, c = '#b9a070') {
  const {add, G, mat} = ctx;
  add(G.box(1.9, 0.06, 0.8, mat('#8a6a44', {rough: 0.9}), [x, 0.12, z]));
  add(G.box(1.55, 0.09, 0.62, mat(c, {rough: 0.85}), [x, 0.17, z]));
}

function lying(ctx, x, z, body = '#4a3a5a', ry = 0) {
  const s = makeStick(ctx, {body});
  s.rotation.x = -1.4; s.rotation.z = ry; s.position.set(x, 0.3, z);
  return s;
}

export const scenes = {
  hook(ctx) {
    const {cam, add, G, mat, THREE} = ctx;
    const loc = field(ctx, {light: 'day'});
    ctx.post.bloom = 0.14;
    const hero = makeStick(ctx, {body: PETER, head: '#ffe27a'}); hero.position.set(0.3, loc.height(0.3, 0.2), 0.2); hero.rotation.y = Math.PI + 0.15;
    const sick = lying(ctx, -0.9, -0.4, '#5a3a3a');
    // long soft shadow cast across the mat
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.2), new THREE.MeshBasicMaterial({color: '#1a1620', transparent: true, opacity: 0.42}));
    sh.rotation.x = -Math.PI / 2; sh.rotation.z = 0.35; sh.position.set(0.35, 0.2, -0.1); add(sh);
    const dm = dust(ctx);
    return (t, p) => {
      poseStick(hero, t, {lookY: 0.15, lookX: 0.08, armR: 1.5 + Math.sin(t * 1.8) * 0.12, armL: 0.35});
      poseStick(sick, t + 1, {lookX: -0.2});
      dm(t);
      cam.move(p, [1.5, 1.7, 8.6], [0.5, 1.5, 7.0], [0, 1.35, -0.3], [0, 1.3, -0.3]);
    };
  },

  street(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = field(ctx, {light: 'dusk', hilly: 1, trees: 4});
    ctx.post.bloom = 0.12;
    const xs = [-2.6, -0.9, 0.8, 2.5];
    const sick = xs.map((x, i) => { matBed(ctx, x, -0.4, ['#b9a070', '#9a8a6a', '#c0a88a', '#a89070'][i]); return lying(ctx, x, -0.4, ROBES[i]); });
    const helper = makeStick(ctx, {body: '#3a4a5a'}); helper.position.set(-3.3, loc.height(-3.3, 1.0), 1.0); helper.rotation.y = 0.9;
    const helper2 = makeStick(ctx, {body: '#5a4a2a'}); helper2.position.set(3.4, loc.height(3.4, 0.9), 0.9); helper2.rotation.y = -0.8;
    const dm = dust(ctx);
    return (t, p) => {
      sick.forEach((s, i) => poseStick(s, t + i, {lookX: -0.12, armL: 0.3 + Math.sin(t * 1.2 + i) * 0.08}));
      poseStick(helper, t, {lookY: 0.3, armLx: Math.sin(t * 2.2) * 0.4});
      poseStick(helper2, t + 1, {lookY: -0.3, armRx: Math.sin(t * 2.2 + 1) * 0.4});
      dm(t);
      cam.move(p, [-3.4, 2.1, 7.2], [3.2, 1.8, 6.4], [0, 0.7, -0.3], [0, 0.7, -0.3]);
    };
  },

  carry(ctx) {
    const {cam, add, G, mat, THREE} = ctx;
    const loc = field(ctx, {light: 'day', hilly: 2});
    ctx.post.bloom = 0.14;
    const pole = mat('#7a5a36', {rough: 0.8});
    const a = makeStick(ctx, {body: '#3a4a5a'}); const b = makeStick(ctx, {body: '#5a3a4a'});
    const bed = new THREE.Group();
    bed.add(G.box(2.2, 0.06, 0.12, pole, [0, 1.0, 0.22]), G.box(2.2, 0.06, 0.12, pole, [0, 1.0, -0.22]), G.box(1.9, 0.08, 0.6, mat('#c0a88a'), [0, 1.02, 0]));
    add(bed);
    const sick = lying(ctx, 0, 0, '#6a4a6a'); sick.position.y = 1.32; sick.rotation.x = 0; sick.scale.setScalar(0.5);
    const far = makeStick(ctx, {body: '#4a5a3a'}); far.position.set(-3.4, loc.height(-3.4, 1.2), 1.2); far.rotation.y = Math.PI - 0.4;
    const dm = dust(ctx);
    return (t, p) => {
      const x = -1.6 + ctx.smooth(0, 1, p) * 3.0;
      const gy = loc.height(x, 0.4);
      a.position.set(x - 1.05, gy, 0.4); a.rotation.y = Math.PI / 2;
      b.position.set(x + 1.05, gy, 0.4); b.rotation.y = -Math.PI / 2;
      bed.position.set(x, gy - 0.18, 0.4);
      sick.position.set(x, gy + 0.42, 0.4);
      poseStick(a, t, {walk: t * 4.2, armL: 1.1, armR: 1.1, lookY: 0.3});
      poseStick(b, t + 0.4, {walk: t * 4.2 + 1, armL: 1.1, armR: 1.1, lookY: -0.3});
      poseStick(sick, t + 1, {lookY: Math.sin(t) * 0.2});
      poseStick(far, t, {lookY: 0.2, armR: 2.0 + Math.sin(t * 2) * 0.15});
      dm(t);
      cam.move(p, [-0.8, 1.8, 6.6], [0.9, 1.7, 6.0], [0, 1.25, 0.3], [0.2, 1.25, 0.3]);
    };
  },

  shadow(ctx) {
    const {cam, add, G, THREE} = ctx;
    const loc = field(ctx, {light: 'day', hilly: 1, trees: 5});
    ctx.post.bloom = 0.2;
    add(G.ball(2.1, ctx.mat('#fff0b0', {rough: 0.4, emit: 1.1}), [11, 9, -40], 16));
    const xs = [-2.0, -0.3, 1.4];
    matBed(ctx, -2.0, -0.2, '#b9a070'); matBed(ctx, -0.3, -0.3, '#c0a88a'); matBed(ctx, 1.4, -0.2, '#9a8a6a');
    const sick = xs.map((x, i) => lying(ctx, x, -0.25, ROBES[i + 1]));
    const hero = makeStick(ctx, {body: PETER, head: '#ffe27a'});
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.4), new THREE.MeshBasicMaterial({color: '#1a1620', transparent: true, opacity: 0.38}));
    sh.rotation.x = -Math.PI / 2; sh.rotation.z = 0.5; add(sh);
    const dm = dust(ctx);
    const gold = ctx.particles({count: 44, area: [5, 2.4, 2], center: [0, 0.8, -0.2], velocity: [0.08, 0.35, 0], color: '#ffe9a0', size: 0.035, opacity: 0.65, additive: true});
    return (t, p) => {
      const x = -4.4 + ctx.smooth(0, 1, p) * 6.0;
      hero.position.set(x, loc.height(x, 0.9), 0.9); hero.rotation.y = Math.PI / 2;
      poseStick(hero, t, {walk: t * 4.0, armLx: Math.sin(t * 4) * 0.3, armRx: -Math.sin(t * 4) * 0.3});
      sh.position.set(x + 1.0 + p * 2.2, 0.19, -0.1);
      const rise = ctx.smooth(0.45, 1, p);
      sick.forEach((s, i) => {
        const k = ctx.smooth(0.35 + i * 0.12, 0.8 + i * 0.08, p);
        s.position.set(xs[i], 0.3 + k * 1.15 + 0.12, -0.25);
        s.rotation.x = -1.4 + k * 1.4;
      });
      dm(t); gold(t);
      cam.move(p, [-0.5, 1.7, 7.4], [0.6, 1.6, 6.0], [0, 1.1, -0.2], [0, 1.35, -0.2]);
    };
  },

  many(ctx) {
    const {cam, add, G} = ctx;
    const loc = field(ctx, {light: 'day', hilly: 2, trees: 5});
    ctx.post.bloom = 0.18;
    add(G.ball(2.0, ctx.mat('#fff0b0', {rough: 0.4, emit: 1.05}), [-12, 10, -40], 16));
    const hero = makeStick(ctx, {body: PETER, head: '#ffe27a'}); hero.position.set(0.2, loc.height(0.2, -0.6), -0.6); hero.rotation.y = Math.PI;
    const people = [];
    const cols = ['#4a3a5a', '#3a4a5a', '#5a3a3a', '#3a5a4a', '#5a4a2a', '#4a4a6a'];
    for (let i = 0; i < 6; i++) {
      const s = makeStick(ctx, {body: cols[i]});
      const side = i < 3 ? -1 : 1;
      s.position.set(side * (1.6 + (i % 3) * 1.1), loc.height(side * 2, 1.2), 1.2 + (i % 2) * 0.5);
      s.rotation.y = Math.PI - side * 0.5;
      people.push(s);
    }
    const dm = dust(ctx);
    const gold = ctx.particles({count: 48, area: [9, 3.4, 5], center: [0, 1.6, 0], velocity: [0.08, 0.3, 0], color: '#ffe9a0', size: 0.035, opacity: 0.5, additive: true});
    return (t, p) => {
      poseStick(hero, t, {armL: 1.7 + Math.sin(t * 2) * 0.15, armR: 1.7 + Math.sin(t * 2 + 1) * 0.15, lookY: Math.sin(t * 0.9) * 0.2});
      people.forEach((s, i) => {
        const side = i < 3 ? -1 : 1;
        s.position.x = side * (2.6 - ctx.smooth(0, 1, p) * 0.7 - (i % 3) * 0.15);
        const j = Math.max(0, Math.sin(t * 3.2 + i)) * 0.18;
        poseStick(s, t + i, {lift: j, armL: 2.1 + Math.sin(t * 4 + i) * 0.2, armR: 2.1 + Math.sin(t * 4 + i + 1) * 0.2, lookY: side * -0.35});
      });
      dm(t); gold(t);
      cam.move(p, [0, 2.0, 9.0], [0, 1.7, 7.6], [0, 1.5, 0], [0, 1.45, 0]);
    };
  },

  whisper(ctx) {
    const {cam, add} = ctx;
    const loc = field(ctx, {light: 'sunset', hilly: 2, trees: 7});
    ctx.post.bloom = 0.16;
    add(ctx.G.ball(2.3, ctx.mat('#ff9a5a', {rough: 0.45, emit: 1.1}), [13, 4.5, -40], 16));
    const a = makeStick(ctx, {body: ROBES[0]}); a.position.set(-1.2, loc.height(-1.2, 0.6), 0.6); a.rotation.y = Math.PI - 0.5;
    const b = makeStick(ctx, {body: ROBES[1]}); b.position.set(1.2, loc.height(1.2, 0.6), 0.6); b.rotation.y = Math.PI + 0.5;
    const far = makeStick(ctx, {body: PETER, head: '#ffe27a'}); far.position.set(-0.2, loc.height(-0.2, -1.8), -1.8); far.rotation.y = 0.05;
    const dm = dust(ctx);
    return (t, p) => {
      poseStick(a, t, {lookY: 0.35, lookX: -0.05, armL: 1.2 + Math.sin(t * 2) * 0.15, armR: 0.4});
      poseStick(b, t + 1, {lookY: -0.35, lookX: -0.05, armR: 1.2 + Math.sin(t * 2 + 1) * 0.15, armL: 0.4});
      poseStick(far, t + 2, {lookY: Math.sin(t * 0.7) * 0.3, armL: 0.35, armR: 0.35});
      dm(t);
      cam.move(p, [0.7, 1.55, 6.4], [-0.4, 1.45, 5.6], [0, 1.55, -0.2], [0, 1.5, -0.3]);
    };
  },

  turn(ctx) {
    const {cam, add, G} = ctx;
    const loc = field(ctx, {light: 'day', hilly: 3, trees: 6});
    ctx.post.bloom = 0.16;
    add(G.ball(2.0, ctx.mat('#fff0b0', {rough: 0.4, emit: 1.05}), [-10, 11, -40], 16));
    const hero = makeStick(ctx, {body: PETER, head: '#ffe27a'}); hero.position.set(0, loc.height(0, 0.3), 0.3); hero.rotation.y = Math.PI;
    const child = makeStick(ctx, {body: '#5a4a2a'}); child.position.set(1.5, loc.height(1.5, 0.6), 0.6); child.rotation.y = Math.PI - 0.5;
    const old = makeStick(ctx, {body: '#3a5a4a'}); old.position.set(-1.5, loc.height(-1.5, 0.6), 0.6); old.rotation.y = Math.PI + 0.5;
    const dm = dust(ctx);
    return (t, p) => {
      poseStick(hero, t, {lookX: -0.05, lookY: Math.sin(t * 0.8) * 0.18, armL: 0.35, armR: 1.4 + Math.sin(t * 1.7) * 0.1});
      poseStick(child, t + 1, {lookY: 0.3, armL: 0.4, armR: 0.4});
      poseStick(old, t + 2, {lookY: -0.3, armL: 1.9 + Math.sin(t * 2.2) * 0.15, armR: 0.4});
      dm(t);
      cam.move(p, [-1.2, 1.8, 8.4], [0.8, 1.55, 6.6], [0, 1.9, -0.2], [0, 1.85, -0.2]);
    };
  },

  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE SHADOW ON THE STREET', ref: 'ACTS 5:15',
      verse: ['People brought the sick into the streets', "so that Peter's shadow might fall on some of them", 'as he passed by.'],
      gospel: ['Jesus still sees the sick, the tired and the left out.', 'He is not far from anyone who calls on him.'],
      question: ['Would you lie down and wait for a shadow?', 'Or would you call it a coincidence?'],
    });
  },
};
