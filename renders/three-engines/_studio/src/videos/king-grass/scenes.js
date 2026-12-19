// HistoryCaps — "The King Who Ate Grass Like an Ox" (Daniel 4:33). Retro low-poly palace roof, field, wild hair king.
import {actor, revealCard, dust} from '../../three/storykit.js';

const GOLD = '#e3b34a';
const KING = {skin: '#d7a67a', hair: '#2a1c10', hairStyle: 'long', jacket: '#8a2f3a', shirt: '#e8d9a8', pants: '#3a2a3a', shoes: '#241a1c'};
const KING_WILD = {skin: '#c9946c', hair: '#5a3a1a', hairStyle: 'long', jacket: '#5a5040', shirt: '#8a7a5a', pants: '#3a3328', shoes: '#241e16'};
const ROBES = [
  {skin: '#d9aa80', hair: '#3a2a1a', jacket: '#3a4a6a', shirt: '#c8c2a8', pants: '#2e3646', shoes: '#1a1a1a'},
  {skin: '#c08660', hair: '#1a120c', jacket: '#5a4a6a', shirt: '#b0a890', pants: '#3a3040', shoes: '#201a20'},
  {skin: '#d7a67a', hair: '#241810', jacket: '#6a5a2a', shirt: '#c0b488', pants: '#403a24', shoes: '#241e14'},
  {skin: '#d9aa80', hair: '#2c1d12', hairStyle: 'long', jacket: '#6a3a4a', shirt: '#d0b8a0', pants: '#3a2a36', shoes: '#221820'},
];

function crown(ctx, x, y, z) {
  const {add, G, mat} = ctx;
  const grp = new ctx.THREE.Group();
  grp.add(G.cyl(0.17, 0.19, 0.14, mat('#ffd24a', {metal: 0.9, rough: 0.25, emit: 0.5}), [0, 0.07, 0], 10));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; grp.add(G.cone(0.05, 0.16, mat('#ffd24a', {metal: 0.9, rough: 0.25, emit: 0.5}), [Math.cos(a) * 0.16, 0.2, Math.sin(a) * 0.16], 6)); }
  grp.position.set(x, y, z); add(grp); return grp;
}

function palace(ctx, {light = 'day'} = {}) {
  const {LOC, add, G, mat} = ctx;
  const loc = LOC.plains({light, hilly: 3});
  const stone = mat('#c8b48a', {rough: 0.9}), dark = mat('#9a8a6a', {rough: 0.9});
  // raised terrace
  add(G.box(8, 0.5, 5.2, stone, [0, 0.25, 0.2]));
  // balustrade at the back edge
  for (let i = -4; i <= 4; i++) add(G.cyl(0.12, 0.14, 0.9, stone, [i * 0.9, 0.95, -2.2], 8));
  add(G.box(8.2, 0.18, 0.34, stone, [0, 1.44, -2.2]));
  // far city towers
  for (let i = 0; i < 9; i++) {
    const x = -11 + (i * 2.7) % 23, z = -16 - (i % 3) * 4, h = 3 + (i % 4) * 1.8;
    add(G.box(2.0, h, 2.0, i % 2 ? dark : stone, [x, h / 2, z]));
    add(G.box(2.4, 0.3, 2.4, dark, [x, h + 0.15, z]));
  }
  // pillars
  for (const x of [-3.4, 3.4]) add(G.cyl(0.34, 0.4, 3.6, stone, [x, 2.3, -1.7], 10));
  return loc;
}

function ox(ctx, x, z, ry = 0) {
  const {add, G, mat, THREE} = ctx;
  const g = new THREE.Group();
  const hide = mat('#6a4a34', {rough: 0.9}), dark = mat('#3a281c', {rough: 0.85});
  g.add(G.box(1.3, 0.8, 0.7, hide, [0, 0.95, 0]), G.box(0.55, 0.5, 0.5, hide, [0.85, 1.15, 0]), G.cyl(0.1, 0.12, 0.36, hide, [-0.72, 1.05, 0], 6));
  for (const sx of [-0.42, 0.42]) for (const sz of [-0.24, 0.24]) g.add(G.cyl(0.1, 0.08, 0.6, dark, [sx, 0.3, sz], 6));
  for (const sz of [-0.2, 0.2]) g.add(G.cone(0.07, 0.28, mat('#e8dcc0', {rough: 0.6}), [1.0, 1.5, sz], 6));
  g.position.set(x, 0, z); g.rotation.y = ry; add(g); return g;
}

export const scenes = {
  hook(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 1});
    ctx.post.bloom = 0.2;
    const wild = actor(ctx, KING_WILD, 0.2, 0.4, Math.PI, 0);
    wild.pose({breathe: 0.4, crouch: 0.55, armL: [-1.2, 0, 0.5, -0.9], armR: [-1.2, 0, -0.5, -0.9], lookX: 0.3});
    for (let i = 0; i < 16; i++) add(G.box(0.07, 0.32, 0.05, mat('#5a9a3a', {rough: 0.85}), [(i % 8) * 0.22 - 0.8, 0.16, 0.8 + (i % 3) * 0.14])).rotation.z = (i % 3 - 1) * 0.2;
    ox(ctx, -2.4, -0.8, 0.5);
    const dm = dust(ctx, '#ffe0a0', 30);
    return (t, pr) => {
      wild.pose({breathe: t * 1.2, crouch: 0.6 + Math.sin(t * 1.5) * 0.05, armL: [-1.1 + Math.sin(t * 2) * 0.15, 0, 0.5, -0.9], armR: [-1.1, 0, -0.5, -0.9], lookX: 0.35, lookY: Math.sin(t * 0.8) * 0.2});
      dm(t);
      cam.move(pr, [1.6, 1.6, 7.6], [0.4, 1.2, 5.8], [0, 0.95, 0.3], [0, 0.9, 0.3]);
    };
  },
  boast(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = palace(ctx, {light: 'day'});
    ctx.post.bloom = 0.16;
    add(G.ball(2.0, mat('#fff0c0', {rough: 0.45, emit: 1.05}), [-12, 12, -42], 16));
    const king = actor(ctx, KING, 0, 0.6, Math.PI, 0);
    const cr = crown(ctx, 0, 2.15, 0.36);
    const a = actor(ctx, ROBES[0], -2.3, 0.2, Math.PI - 0.4, 0);
    const b = actor(ctx, ROBES[1], 2.4, 0.2, Math.PI + 0.4, 0);
    const dm = dust(ctx, '#ffe8b0', 34);
    return (t, pr) => {
      king.pose({breathe: t, lookX: -0.12, lookY: Math.sin(t * 0.8) * 0.25, armL: [-1.6, 0, 0.55, -0.7], armR: [-1.6, 0, -0.55, -0.7]});
      cr.position.set(0, 2.15 + Math.sin(t * 1.6) * 0.01, 0.36);
      a.pose({breathe: t + 1, crouch: 0.5, lookX: 0.2, armL: [-0.4, 0, 0.2, -0.6]});
      b.pose({breathe: t + 2, crouch: 0.5, lookX: 0.2, armL: [-0.4, 0, 0.2, -0.6]});
      dm(t);
      cam.move(pr, [0.6, 2.0, 8.2], [-0.4, 1.6, 6.4], [0, 1.55, 0.2], [0, 1.5, 0.2]);
    };
  },
  voice(ctx) {
    const {cam, add, G, mat, THREE} = ctx;
    const loc = palace(ctx, {light: 'overcast'});
    ctx.post.bloom = 0.22;
    const king = actor(ctx, KING, 0, 0.6, Math.PI, 0);
    crown(ctx, 0, 2.15, 0.36);
    // a bright opening in the clouds above
    const hole = add(G.ball(1.6, mat('#fff6d8', {emit: 2.4, rough: 0.4}), [0, 9.0, -6.0], 16));
    const beam = add(G.cyl(1.2, 2.6, 6.0, mat('#fff2c0', {emit: 0.6, transparent: true, alpha: 0.18}), [0, 5.2, -2.4], 14));
    const L = new THREE.PointLight('#fff2c0', 30, 18, 1.5); L.position.set(0, 6.5, -2.0); add(L);
    const dm = dust(ctx, '#fff0c0', 36);
    return (t, pr) => {
      const k = ctx.smooth(0, 1, pr);
      king.pose({breathe: t, lookX: -0.4 - k * 0.1, lookY: 0, armL: [-0.5, 0, 0.3, -0.8], armR: [-0.5, 0, -0.3, -0.8]});
      hole.scale.setScalar(1 + Math.sin(t * 3) * 0.08 + k * 0.2);
      beam.material.opacity = 0.14 + k * 0.12 + Math.sin(t * 2.4) * 0.02;
      dm(t);
      cam.move(pr, [0.4, 1.9, 8.8], [0, 1.5, 6.8], [0, 2.2, -0.4], [0, 2.6, -0.8]);
    };
  },
  fall(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 2});
    ctx.post.bloom = 0.18;
    add(G.ball(2.2, mat('#ffb070', {rough: 0.45, emit: 1.1}), [11, 4, -40], 16));
    const wild = actor(ctx, KING_WILD, 0.2, 0.4, 0.6);
    ox(ctx, -1.8, -0.8, 0.5);
    ox(ctx, 2.2, -1.4, -0.4);
    const village = actor(ctx, ROBES[2], -3.2, -2.0, 0.8);
    for (let i = 0; i < 14; i++) add(G.box(0.07, 0.3, 0.05, mat('#5a9a3a', {rough: 0.85}), [(i % 7) * 0.24 - 0.7 + 0.2, 0.15, 0.85 + (i % 2) * 0.14]));
    const dm = dust(ctx, '#ffd8a0', 34);
    return (t, pr) => {
      const k = ctx.smooth(0, 1, pr);
      wild.position.x = 0.2 - k * 2.6;
      wild.rotation.y = 0.6 - k * 0.4;
      wild.pose({breathe: t * 1.3, crouch: 0.3 + k * 0.25, lookX: 0.25, lookY: Math.sin(t) * 0.2, armL: [-1.2 + Math.sin(t * 2.4) * 0.25, 0, 0.5, -0.8], armR: [-0.4, 0, -0.4, -0.7]});
      village.pose({breathe: t, lookY: 0.4, armR: [1.2 + Math.sin(t * 2) * 0.1, 0, -0.5, -0.5], armL: [-0.3, 0, 0.14, -0.5]});
      dm(t);
      cam.move(pr, [1.4, 1.8, 8.2], [0.0, 1.4, 6.4], [-0.6, 1.15, 0.2], [-0.6, 1.05, 0.2]);
    };
  },
  years(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'overcast', hilly: 3, extra: {fog: ['#9aa0a8', 20, 140]}});
    ctx.post.bloom = 0.14;
    const wild = actor(ctx, {skin: '#c9946c', hair: '#6a6a68', hairStyle: 'long', jacket: '#5a5040', shirt: '#8a7a5a', pants: '#3a3328', shoes: '#241e16'}, 0, 0.3, Math.PI, 0);
    // long shaggy hair and claw-like hands
    wild.pose({breathe: 0, crouch: 0.35, lookX: 0.35, armL: [-0.8, 0, 0.4, -0.8], armR: [-0.8, 0, -0.4, -0.8]});
    const dm = dust(ctx, '#dfe4ea', 46);
    const rain = ctx.particles({count: 80, area: [10, 8, 4], center: [0, 4, 0], velocity: [0, -3.2, 0], color: '#cfd8e0', size: 0.025, opacity: 0.5});
    return (t, pr) => {
      wild.pose({breathe: t * 0.8, crouch: 0.35 + Math.sin(t * 1.1) * 0.03, lookX: 0.3 + Math.sin(t * 0.6) * 0.1, lookY: Math.sin(t * 0.5) * 0.3, armL: [-0.8 + Math.sin(t * 1.4) * 0.1, 0, 0.4, -0.8], armR: [-0.8, 0, -0.4, -0.8]});
      wild.position.x = Math.sin(t * 0.7) * 0.3;
      dm(t); rain(t);
      cam.move(pr, [1.2, 1.7, 8.0], [-0.6, 1.3, 6.2], [0, 1.25, 0.2], [0, 1.15, 0.2]);
    };
  },
  look(ctx) {
    const {cam, add, G, mat, THREE} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 2});
    ctx.post.bloom = 0.24;
    add(G.ball(2.0, mat('#ffe6b0', {rough: 0.45, emit: 1.2}), [0, 8, -40], 16));
    const wild = actor(ctx, KING_WILD, 0, 0.4, Math.PI);
    const L = new THREE.PointLight('#ffe6b0', 22, 14, 1.6); L.position.set(0, 5, -4); add(L);
    const gold = ctx.particles({count: 50, area: [6, 3.4, 3], center: [0, 1.8, 0.3], velocity: [0.06, 0.32, 0], color: '#ffe9a0', size: 0.034, opacity: 0.6, additive: true});
    const dm = dust(ctx, '#ffe6b0', 26);
    return (t, pr) => {
      const k = ctx.smooth(0.1, 0.75, pr);
      wild.pose({breathe: t * 1.2, crouch: 0.32 * (1 - k), lookX: -0.45 - k * 0.15, lookY: 0, armL: [-1.1 - k * 0.8 + Math.sin(t * 2) * 0.08, 0, 0.4 - k * 0.2, -0.6], armR: [-1.1 - k * 0.8, 0, -0.4 + k * 0.2, -0.6]});
      gold(t); dm(t);
      cam.move(pr, [0.8, 1.4, 7.6], [0, 1.85, 6.2], [0, 0.95, 0.2], [0, 1.55, 0.2]);
    };
  },
  restore(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = palace(ctx, {light: 'day'});
    ctx.post.bloom = 0.18;
    add(G.ball(2.1, mat('#fff0c0', {rough: 0.45, emit: 1.1}), [-11, 12, -42], 16));
    const king = actor(ctx, KING, 0, 0.6, Math.PI, 0);
    crown(ctx, 0, 2.15, 0.36);
    const a = actor(ctx, ROBES[0], -2.4, 0.3, Math.PI - 0.35, 0);
    const b = actor(ctx, ROBES[3], 2.4, 0.3, Math.PI + 0.35, 0);
    const c = actor(ctx, ROBES[2], -1.2, -0.6, Math.PI - 0.2, 0);
    const gold = ctx.particles({count: 44, area: [7, 3.4, 4], center: [0, 2.2, 0], velocity: [0.05, 0.3, 0], color: '#ffe9a0', size: 0.032, opacity: 0.55, additive: true});
    const dm = dust(ctx, '#ffe8b0', 30);
    return (t, pr) => {
      king.pose({breathe: t, lookX: -0.12, lookY: Math.sin(t * 0.7) * 0.2, armL: [-0.5, 0, 0.3, -0.7], armR: [-1.7 - Math.sin(t * 1.6) * 0.08, 0, -0.5, -0.6]});
      a.pose({breathe: t + 1, crouch: 0.45, lookX: 0.18, armL: [-0.8, 0, 0.3, -0.9], armR: [-0.8, 0, -0.3, -0.9]});
      b.pose({breathe: t + 2, crouch: 0.45, lookX: 0.18, armL: [-0.8, 0, 0.3, -0.9], armR: [-0.8, 0, -0.3, -0.9]});
      c.pose({breathe: t + 3, crouch: 0.45, lookX: 0.15, armL: [-0.6, 0, 0.25, -0.8]});
      gold(t); dm(t);
      cam.move(pr, [0, 2.2, 9.2], [0, 1.8, 7.4], [0, 1.55, 0.2], [0, 1.5, 0.2]);
    };
  },
  turn(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'sunset', hilly: 4});
    ctx.post.bloom = 0.18;
    add(G.ball(2.4, mat('#ff9a5a', {rough: 0.45, emit: 1.1}), [13, 5, -40], 16));
    // a stone tablet on a stand
    add(G.box(1.5, 0.65, 0.1, mat('#8a6a4a', {rough: 0.8}), [0, 1.25, -0.6])).rotation.x = -0.25;
    add(G.box(0.16, 1.0, 0.16, mat('#5a4330'), [0, 0.5, -0.55]));
    const wild = actor(ctx, KING_WILD, -1.6, 0.6, 0.5);
    const scribe = actor(ctx, ROBES[1], 1.7, 0.5, Math.PI - 0.4);
    const dm = dust(ctx, '#ffd8a0', 34);
    return (t, pr) => {
      wild.pose({breathe: t, lookY: 0.35, lookX: 0.05, armR: [1.1 + Math.sin(t * 1.5) * 0.1, 0, -0.3, -0.8], armL: [-0.4, 0, 0.2, -0.6]});
      scribe.pose({breathe: t + 1, lookY: -0.3, lookX: 0.1, armR: [1.3 + Math.sin(t * 2.2) * 0.18, 0, -0.25, -1.0], armL: [-0.4, 0, 0.2, -0.6]});
      dm(t);
      cam.move(pr, [1.6, 1.8, 8.2], [-0.8, 1.5, 6.6], [0, 1.25, -0.2], [0, 1.2, -0.2]);
    };
  },
  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE KING ON ALL FOURS', ref: 'DANIEL 4:33',
      verse: ['He was driven away from people and ate grass like an ox...', 'until his hair grew like the feathers of an eagle', 'and his nails like the claws of a bird.'],
      gospel: ['Pride took a king down to the field. Mercy gave him his throne back.', 'Everyone who lifts himself up will be humbled; everyone who humbles himself will be lifted.'],
      question: ['Was the punishment fair?', 'What would it take to make you look up?'],
    });
  },
};
