// Blitz Labs — "Can a Free Tap Turn Water Into the Best Drink Ever?" (John 2:10). Mint-and-graphite lab, Bolt the lab bot, TapTonic tap.
import {makeBolt, revealCard, dust, textPlane} from '../../three/storykit.js';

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

function toolSign(ctx, text, x = 0, y = 2.7, z = -6.6) {
  const t = textPlane(ctx, text, {w: 760, h: 180, bg: '#0c1312', fg: MINT2, font: 'bold 120px sans-serif', pw: 3.2, ph: 0.76});
  t.position.set(x, y, z);
  return t;
}

function jug(ctx, x, z, c = '#bfe8f5') {
  const {add, G, mat} = ctx;
  const g = new ctx.THREE.Group();
  const glass = mat(c, {rough: 0.15, metal: 0.2, alpha: 0.72});
  g.add(G.cyl(0.36, 0.44, 0.8, glass, [0, 0.42, 0], 14), G.cyl(0.2, 0.26, 0.3, glass, [0, 0.95, 0], 12));
  const liquid = G.cyl(0.33, 0.4, 0.5, mat('#4a9ac8', {rough: 0.2, metal: 0.3, emit: 0.05, alpha: 0.8}), [0, 0.3, 0], 12);
  g.add(liquid);
  g.userData.liquid = liquid;
  g.position.set(x, 0, z); add(g); return g;
}

function cup(ctx, x, y, z, c = '#c22f44') {
  const {add, G, mat} = ctx;
  const g = new ctx.THREE.Group();
  g.add(G.cyl(0.16, 0.12, 0.28, mat(c, {rough: 0.3, emit: 0.12}), [0, 0.14, 0], 12));
  g.position.set(x, y, z); add(g); return g;
}

export const scenes = {
  hook(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    toolSign(ctx, 'TAPTONIC', 0, 2.8, -6.4);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.2})); table.position.set(0, 0.0, -0.4);
    const j = jug(ctx, 0.2, -0.35);
    const tap = add(G.cyl(0.12, 0.14, 1.4, mat(MINT, {rough: 0.35, metal: 0.4, emit: 0.5}), [1.5, 0.7, -0.6], 12));
    add(G.box(0.5, 0.14, 0.16, mat('#c8d4d0', {metal: 0.7, rough: 0.3}), [1.2, 1.35, -0.6]));
    const bot = makeBolt(ctx, {x: -1.9, z: 0.7, s: 0.95, ry: 0.5});
    const dm = dust(ctx, '#b7ffe6', 34);
    return (t, p) => {
      j.position.y = Math.sin(t * 1.5) * 0.015;
      bot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
      dm(t);
      cam.move(p, [0.8, 1.8, 6.8], [-0.6, 1.55, 5.6], [0.2, 1.25, -0.5], [0.2, 1.2, -0.5]);
    };
  },
  lab(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    toolSign(ctx, 'TAPTONIC  ·  FREE', 0, 2.9, -6.4);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.4})); table.position.set(0, 0.0, -0.3);
    const j = jug(ctx, -0.7, -0.25);
    const tap = add(G.cyl(0.1, 0.12, 1.1, mat(MINT, {rough: 0.35, metal: 0.4, emit: 0.5}), [0.7, 0.55, -0.4], 12));
    add(G.box(0.46, 0.12, 0.14, mat('#c8d4d0', {metal: 0.7, rough: 0.3}), [0.44, 1.06, -0.4]));
    const bot = makeBolt(ctx, {x: 1.9, z: 0.8, s: 0.95, ry: -0.5});
    const dm = dust(ctx, '#b7ffe6', 32);
    return (t, p) => {
      bot.position.y = Math.abs(Math.sin(t * 2.4)) * 0.05;
      tap.scale.y = 1 + Math.sin(t * 2.6) * 0.02;
      dm(t);
      cam.move(p, [-1.2, 1.7, 6.4], [0.8, 1.5, 5.4], [0, 1.2, -0.4], [0, 1.15, -0.4]);
    };
  },
  setup(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    const table = add(ctx.P.desk({c: '#2a3532', w: 2.8})); table.position.set(0, 0.0, -0.2);
    const j = jug(ctx, 0.0, -0.15);
    // big red button on the bench
    add(G.cyl(0.3, 0.34, 0.12, mat('#e8e4d8', {rough: 0.5}), [0.95, 0.84, -0.1], 16));
    add(G.cyl(0.24, 0.26, 0.12, mat('#ff4a6a', {rough: 0.4, emit: 0.5}), [0.95, 0.94, -0.1], 16));
    const bot = makeBolt(ctx, {x: -1.5, z: 0.8, s: 0.9, ry: 0.4});
    const lock = textPlane(ctx, 'NO FILTERS', {w: 620, h: 140, bg: '#0c1312', fg: '#f3efe6', font: 'bold 90px sans-serif', pw: 2.4, ph: 0.54}); lock.position.set(-0.2, 2.3, -6.55);
    const dm = dust(ctx, '#b7ffe6', 30);
    return (t, p) => {
      bot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.045;
      j.position.y = Math.sin(t * 1.6) * 0.012;
      dm(t);
      cam.move(p, [0.4, 1.55, 5.8], [-0.3, 1.35, 4.8], [0.3, 1.15, -0.2], [0.3, 1.1, -0.2]);
    };
  },
  test(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    ctx.post.bloom = 0.26;
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.0})); table.position.set(0, 0.0, -0.2);
    const j = jug(ctx, -0.4, -0.15, '#e8c8c8');
    const c = cup(ctx, 0.9, 0.78, -0.1);
    const glow = add(G.ball(0.5, mat('#ff4a6a', {emit: 1.6, rough: 0.4}), [0.1, 1.6, -2.8], 12));
    const bot = makeBolt(ctx, {x: -1.9, z: 0.7, s: 0.92, ry: 0.6});
    const dm = dust(ctx, '#ffd0d8', 34);
    const gold = ctx.particles({count: 40, area: [4, 2.6, 2], center: [0, 1.4, -0.2], velocity: [0.06, 0.3, 0], color: '#ffd0a0', size: 0.03, opacity: 0.6, additive: true});
    return (t, p) => {
      const k = ctx.smooth(0.1, 0.65, p);
      const liq = j.userData.liquid.material;
      liq.color.set('#4a9ac8').lerp(new ctx.THREE.Color('#a3203a'), k);
      j.rotation.z = Math.sin(t * 6) * 0.04 * (1 - k);
      glow.scale.setScalar(1 + k * 0.6 + Math.sin(t * 3) * 0.05);
      bot.position.y = Math.abs(Math.sin(t * 2.4)) * 0.05;
      dm(t); gold(t);
      cam.move(p, [1.0, 1.65, 5.8], [-0.3, 1.4, 4.6], [0.2, 1.2, -0.2], [0.2, 1.15, -0.2]);
    };
  },
  taste(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    ctx.post.bloom = 0.22;
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.0})); table.position.set(0, 0.0, -0.2);
    jug(ctx, -0.7, -0.2, '#e8c8c8');
    cup(ctx, 0.2, 0.78, -0.1);
    const host = ctx.add(ctx.person({skin: '#d9aa80', hair: '#2c1d12', jacket: '#3a4a6a', shirt: '#e8e2d0', pants: '#2e3646', shoes: '#1a1a1e'}));
    host.position.set(0.9, 0, 0.7); host.rotation.y = Math.PI + 0.25;
    const bot = makeBolt(ctx, {x: -1.9, z: 0.8, s: 0.92, ry: 0.5});
    const dm = dust(ctx, '#b7ffe6', 30);
    return (t, p) => {
      host.pose({breathe: t, lookY: -0.25, lookX: 0.15, armR: [-2.2 + Math.sin(t * 2) * 0.08, 0, -0.35, -1.3], armL: [-0.4, 0, 0.2, -0.8]});
      bot.position.y = Math.abs(Math.sin(t * 2.6)) * 0.05;
      dm(t);
      cam.move(p, [-0.8, 1.65, 5.6], [0.6, 1.45, 4.6], [0.4, 1.35, 0.3], [0.4, 1.3, 0.3]);
    };
  },
  money(ctx) {
    const {cam, add, G, mat} = ctx;
    labSet(ctx);
    toolSign(ctx, 'TAPTONIC  ·  $0', 0, 2.9, -6.4);
    const table = add(ctx.P.desk({c: '#2a3532', w: 3.0})); table.position.set(0, 0.0, -0.2);
    jug(ctx, 0.0, -0.2, '#e8c8c8');
    const tag = textPlane(ctx, 'FREE', {w: 520, h: 170, bg: '#0c1312', fg: MINT2, font: 'bold 120px sans-serif', pw: 1.8, ph: 0.6}); tag.position.set(-1.3, 1.75, 0.2); tag.rotation.z = -0.12;
    const bot = makeBolt(ctx, {x: 1.6, z: 0.6, s: 0.95, ry: -0.4});
    const gold = ctx.particles({count: 40, area: [5, 2.6, 2], center: [0, 1.5, 0], velocity: [0.06, 0.3, 0], color: '#b7ffe6', size: 0.03, opacity: 0.55, additive: true});
    const dm = dust(ctx, '#b7ffe6', 30);
    return (t, p) => {
      bot.position.y = Math.abs(Math.sin(t * 2.3)) * 0.05;
      tag.position.y = 1.75 + Math.sin(t * 1.8) * 0.06;
      gold(t); dm(t);
      cam.move(p, [-0.6, 1.7, 6.0], [0.5, 1.45, 4.8], [0, 1.35, 0], [0, 1.3, 0]);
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
      story: 'THE WEDDING AT CANA', ref: 'JOHN 2:10',
      verse: ['"Everyone brings out the choice wine first...', 'but you have saved the best till now."'],
      gospel: ['Jesus turned water into wine at a wedding, and it was better than the first.', 'He still takes small, ordinary things and makes them more than enough.'],
      question: ['Would you have tasted it?', 'Was it a trick, or a sign?'],
    });
  },
};
