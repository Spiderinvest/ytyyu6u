// Blitz Labs — "Can One Free Tool Make a Single Bottle Last All Week?" (2 Kings 4:6). Mint-and-graphite lab test with PourMore and jars.
import {makeBolt, revealCard, dust, textPlane, makeJar} from '../../three/storykit.js';

const MINT = '#3df0c0';
const MINT2 = '#b7ff3a';
const GRAPH = '#1a2220';

function labSet(ctx) {
  const {LOC, add, G, mat} = ctx;
  LOC.room({w: 14, d: 14, h: 3.6, lights: 2, lightPower: 9, lightColor: '#e6fff6'});
  ctx.post.bloom = 0.2;
  const fl = add(G.plane(14, 14, mat(GRAPH, {rough: 0.7, metal: 0.15}), [0, 0.02, 0])); fl.rotation.x = -Math.PI / 2;
  const gm = mat(MINT, {emit: 0.5, rough: 0.5});
  for (let i = -4; i <= 4; i++) { add(G.box(14, 0.012, 0.025, gm, [0, 0.035, i * 1.5])); add(G.box(0.025, 0.012, 14, gm, [i * 1.5, 0.035, 0])); }
  add(G.box(14, 3.6, 0.2, mat('#131a19', {rough: 0.85}), [0, 1.8, -6.9]));
  for (const x of [-4.5, 4.5]) add(G.box(0.08, 3.2, 0.06, mat(MINT, {emit: 1.1}), [x, 1.7, -6.78]));
  add(G.box(9.2, 0.08, 0.06, mat(MINT, {emit: 1.1}), [0, 3.35, -6.78]));
  for (const sx of [-1, 1]) add(G.box(0.2, 3.6, 14, mat('#161e1d', {rough: 0.85}), [sx * 6.9, 1.8, 0]));
}

function toolSign(ctx, text, x = 0, y = 2.8, z = -6.5) {
  const t = textPlane(ctx, text, {w: 800, h: 170, bg: '#0c1312', fg: MINT2, font: 'bold 104px sans-serif', pw: 3.4, ph: 0.72});
  t.position.set(x, y, z); return t;
}

function pourJar(ctx, x, z, level = 1, c = '#d8a83a') {
  const {add, G, mat} = ctx;
  const g = new ctx.THREE.Group();
  g.add(G.cyl(0.02, 0.02, 0.0, mat(c), [0, 0, 0]));
  const jar = makeJar(ctx, [0, 0, 0], 1.0, '#a8784a');
  // move jar out of scene root into our group
  ctx.scene.remove(jar); g.add(jar);
  const oil = G.cyl(0.2, 0.24, 0.5, mat(c, {rough: 0.3, emit: 0.25}), [0, 0.26, 0], 12);
  g.add(oil);
  g.position.set(x, 0, z); add(g);
  g.userData.oil = oil;
  return g;
}

function bottle(ctx, x, z) {
  const {add, G, mat, THREE} = ctx;
  const g = new THREE.Group();
  const glass = mat('#5a8a5a', {rough: 0.2, metal: 0.2, alpha: 0.8});
  g.add(G.cyl(0.2, 0.24, 0.6, glass, [0, 0.3, 0], 12), G.cyl(0.08, 0.14, 0.34, glass, [0, 0.76, 0], 10));
  g.add(G.cyl(0.17, 0.2, 0.34, mat('#e8c23a', {rough: 0.25, emit: 0.3}), [0, 0.2, 0], 12));
  g.position.set(x, 0, z); add(g); return g;
}

export const scenes = {
  hook(ctx) {
    const {cam, add} = ctx;
    labSet(ctx);
    toolSign(ctx, 'POURMORE', 0, 2.85, -6.4);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.4})); table.position.set(0, 0.0, -0.3);
    bottle(ctx, -1.1, -0.2);
    pourJar(ctx, 0.4, -0.2);
    pourJar(ctx, 1.3, -0.2);
    const q = textPlane(ctx, 'FREE', {w: 520, h: 170, bg: '#0c1312', fg: MINT2, font: 'bold 120px sans-serif', pw: 1.7, ph: 0.6}); q.position.set(-1.9, 2.0, 0.2); q.rotation.z = 0.1;
    const bot = makeBolt(ctx, {x: 1.9, z: 0.8, s: 0.94, ry: -0.5});
    const dm = dust(ctx, '#b7ffe6', 34);
    return (t, p) => {
      bot.position.y = Math.abs(Math.sin(t * 2.3)) * 0.05;
      q.position.y = 2.0 + Math.sin(t * 1.8) * 0.06;
      dm(t);
      cam.move(p, [0.8, 1.8, 6.6], [-0.6, 1.55, 5.4], [0, 1.25, -0.4], [0, 1.2, -0.4]);
    };
  },
  setup(ctx) {
    const {cam, add} = ctx;
    labSet(ctx);
    toolSign(ctx, 'POURMORE  ·  FREE', 0, 2.85, -6.4);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.4})); table.position.set(0, 0.0, -0.3);
    bottle(ctx, -1.2, -0.2);
    pourJar(ctx, -0.3, -0.2); pourJar(ctx, 0.5, -0.2);
    const bot = makeBolt(ctx, {x: 2.1, z: 0.7, s: 0.94, ry: -0.5});
    const dm = dust(ctx, '#b7ffe6', 30);
    return (t, p) => {
      bot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
      dm(t);
      cam.move(p, [-1.0, 1.65, 6.0], [0.8, 1.45, 5.0], [0, 1.2, -0.3], [0, 1.15, -0.3]);
    };
  },
  pour(ctx) {
    const {cam, add} = ctx;
    labSet(ctx);
    ctx.post.bloom = 0.26;
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.4})); table.position.set(0, 0.0, -0.3);
    bottle(ctx, -1.4, -0.2);
    const jars = [-0.4, 0.4, 1.2].map((x, i) => pourJar(ctx, x, -0.2, 1, '#e8c23a'));
    // stream of oil from the bottle across the jars
    const stream = add(ctx.G.box(2.6, 0.05, 0.05, ctx.mat('#f0cc40', {rough: 0.25, emit: 0.7}), [-0.4, 1.05, -0.2]));
    const bot = makeBolt(ctx, {x: 2.1, z: 0.8, s: 0.92, ry: -0.6});
    const gold = ctx.particles({count: 44, area: [5, 2.6, 2], center: [0, 1.4, -0.2], velocity: [0.06, 0.3, 0], color: '#ffe9a0', size: 0.03, opacity: 0.6, additive: true});
    const dm = dust(ctx, '#ffe9a0', 28);
    return (t, p) => {
      jars.forEach((j, i) => { const k = ctx.smooth(i * 0.22, i * 0.22 + 0.35, p); j.userData.oil.scale.y = 0.25 + k * 0.9; j.position.y = 0; });
      stream.scale.x = 0.3 + ctx.smooth(0.05, 0.7, p) * 0.7;
      stream.position.x = -1.4 + stream.scale.x * 1.3;
      stream.position.y = 1.05 + Math.sin(t * 5) * 0.015;
      bot.position.y = Math.abs(Math.sin(t * 2.5)) * 0.05;
      gold(t); dm(t);
      cam.move(p, [0.6, 1.7, 6.2], [-0.5, 1.45, 5.0], [0, 1.2, -0.2], [0, 1.15, -0.2]);
    };
  },
  ask(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.4})); table.position.set(0, 0.0, -0.3);
    bottle(ctx, -1.5, -0.2);
    const xs = [-0.8, -0.1, 0.6, 1.3];
    const jars = xs.map((x) => pourJar(ctx, x, -0.2, 1, '#e8c23a'));
    // more jars stacked on the floor
    for (let i = 0; i < 6; i++) makeJar(ctx, [-2.2 + (i % 3) * 0.5, 0, 0.7 + Math.floor(i / 3) * 0.5], 1.1, '#a8784a');
    const kid = ctx.add(ctx.person({skin: '#d7a67a', hair: '#3a2a1a', jacket: '#c85a4a', shirt: '#f0e0c0', pants: '#3a4a6a', shoes: '#2a2622'}));
    kid.position.set(1.9, 0, 0.4); kid.rotation.y = Math.PI + 0.4;
    const bot = makeBolt(ctx, {x: -2.2, z: 0.4, s: 0.9, ry: 0.6});
    const dm = dust(ctx, '#ffe9a0', 32);
    return (t, p) => {
      jars.forEach((j, i) => { const k = ctx.smooth(i * 0.18, i * 0.18 + 0.3, p); j.userData.oil.scale.y = 0.2 + k * 1.0; });
      kid.pose({breathe: t, lookY: -0.25, armL: [-1.1 + Math.sin(t * 2) * 0.1, 0, 0.3, -0.9], armR: [-1.1, 0, -0.3, -0.9], walk: t * 1.4});
      bot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
      dm(t);
      cam.move(p, [-0.8, 1.7, 6.6], [0.6, 1.45, 5.2], [0, 1.1, 0], [0, 1.05, 0]);
    };
  },
  stop(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.4})); table.position.set(0, 0.0, -0.3);
    bottle(ctx, -1.2, -0.2);
    const xs = [-0.5, 0.2, 0.9, 1.6];
    xs.forEach((x) => pourJar(ctx, x, -0.2, 1, '#e8c23a'));
    for (let i = 0; i < 5; i++) makeJar(ctx, [-2.0 + i * 0.55, 0, 0.9], 1.15, '#a8784a');
    const xMark = add(G.box(0.05, 0.5, 0.05, mat('#ff4a6a', {emit: 0.6}), [0.0, 1.9, -6.6])); xMark.rotation.z = 0.7;
    const xMark2 = add(G.box(0.05, 0.5, 0.05, mat('#ff4a6a', {emit: 0.6}), [0.0, 1.9, -6.6])); xMark2.rotation.z = -0.7;
    const bot = makeBolt(ctx, {x: 2.2, z: 0.8, s: 0.92, ry: -0.6});
    const dm = dust(ctx, '#b7ffe6', 28);
    return (t, p) => {
      const k = ctx.smooth(0.1, 0.5, p);
      xMark.scale.setScalar(1); xMark2.scale.setScalar(1);
      xMark.material.opacity = 1; 
      bot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
      bot.rotation.y = Math.sin(t * 1.2) * 0.2;
      dm(t);
      cam.move(p, [1.2, 1.7, 6.2], [-0.6, 1.45, 5.0], [0.1, 1.25, -0.2], [0.1, 1.2, -0.2]);
    };
  },
  money(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    toolSign(ctx, 'POURMORE  ·  $0', 0, 2.9, -6.4);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.4})); table.position.set(0, 0.0, -0.3);
    xsCoins(ctx);
    function xsCoins(c) {
      for (let s = 0; s < 3; s++) for (let k = 0; k < 5; k++) c.add(c.G.cyl(0.1, 0.1, 0.04, c.mat('#ffd23f', {metal: 0.85, rough: 0.25, emit: 0.35}), [-1.3 + s * 0.5, 0.82 + k * 0.042, -0.2 + s * 0.1], 12));
    }
    pourJar(ctx, 0.2, -0.2, 1, '#e8c23a'); pourJar(ctx, 1.0, -0.2, 1, '#e8c23a');
    const bot = makeBolt(ctx, {x: 2.1, z: 0.6, s: 0.95, ry: -0.4});
    const gold = ctx.particles({count: 42, area: [5, 2.6, 2], center: [0, 1.4, -0.2], velocity: [0.06, 0.3, 0], color: '#ffe9a0', size: 0.03, opacity: 0.55, additive: true});
    const dm = dust(ctx, '#ffe9a0', 28);
    return (t, p) => {
      bot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
      gold(t); dm(t);
      cam.move(p, [-0.6, 1.7, 6.0], [0.5, 1.45, 4.8], [0, 1.3, -0.2], [0, 1.25, -0.2]);
    };
  },
  turn(ctx) {
    const {cam, add} = ctx;
    labSet(ctx);
    const bot = makeBolt(ctx, {x: 0.0, z: 0.4, s: 1.15, ry: 0});
    const dm = dust(ctx, '#b7ffe6', 36);
    return (t, p) => {
      bot.position.y = Math.abs(Math.sin(t * 2.4)) * 0.06;
      bot.rotation.y = Math.sin(t * 0.9) * 0.25;
      dm(t);
      cam.move(p, [0.7, 1.7, 5.6], [-0.5, 1.4, 4.4], [0, 1.45, 0], [0, 1.4, 0]);
    };
  },
  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: '#e3b34a', dust: '#b7ffe6',
      story: 'THE WIDOW AND THE OIL', ref: '2 KINGS 4:6',
      verse: ['When the jars were full, she said to her son,', '"Bring me another one."', 'But he replied, "There is not a jar left."'],
      gospel: ['God asked only for what she had: one small bottle.', 'Jesus gives his life once, and it is enough for every debt we owe.'],
      question: ['Would you have borrowed all those jars?', 'Where do you think the oil came from?'],
    });
  },
};
