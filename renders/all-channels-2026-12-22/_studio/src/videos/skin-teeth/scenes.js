// AhaPop — "Why Do We Say 'By the Skin of My Teeth'?" (Job 19:20). LOW-POLY look: one poor man, ash heap, big tooth model.
import {actor, revealCard, dust} from '../../three/storykit.js';

const GOLD = '#e3b34a';
const MAN = {skin: '#d7a67a', hair: '#4a3a2a', hairStyle: 'long', jacket: '#8a7a62', shirt: '#c0b49a', pants: '#6a5a48', shoes: '#3a3028'};
const FRIENDS = [
  {skin: '#d9aa80', hair: '#b8b2a2', hairStyle: 'long', jacket: '#3a4a6a', shirt: '#d0c8b0', pants: '#2e3646', shoes: '#1e1a16'},
  {skin: '#c9946c', hair: '#1e1610', jacket: '#5a4a6a', shirt: '#b8b0c0', pants: '#3a3244', shoes: '#241e26'},
  {skin: '#c08660', hair: '#241810', jacket: '#4a5a4a', shirt: '#b0c0a8', pants: '#334034', shoes: '#20281e'},
];

function tooth(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const w = mat('#f4f0e2', {rough: 0.4, emit: 0.08});
  g.add(G.box(0.9 * s, 1.1 * s, 0.5 * s, w, [0, 0, 0]), G.box(0.42 * s, 0.7 * s, 0.44 * s, w, [-0.26 * s, -0.85 * s, 0]), G.box(0.42 * s, 0.7 * s, 0.44 * s, w, [0.26 * s, -0.85 * s, 0]));
  g.position.set(x, y, z); add(g); return g;
}

function ashHill(ctx, {light = 'overcast'} = {}) {
  const {LOC, add, G, mat} = ctx;
  const loc = LOC.plains({light, hilly: 2});
  // ash mound
  add(G.ball(2.4, mat('#6a625c', {rough: 0.98}), [0, -0.6, -0.6], 14)).scale.set(1.3, 0.55, 1.0);
  // dead tree
  add(G.cyl(0.16, 0.24, 3.0, mat('#3a2f28', {rough: 0.95}), [-3.2, 1.5, -1.6], 7));
  for (const [dx, dy, rz] of [[-0.5, 2.6, 0.7], [0.5, 2.8, -0.6], [-0.7, 2.2, 1.1]]) add(G.cyl(0.07, 0.1, 1.3, mat('#3a2f28', {rough: 0.95}), [-3.2 + dx, dy - 0.6, -1.6], 6)).rotation.z = rz;
  return loc;
}

export const scenes = {
  hook(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'overcast', hilly: 1});
    ctx.post.bloom = 0.2;
    const man = actor(ctx, MAN, 0.2, 0.4, Math.PI, 0.1);
    const t1 = tooth(ctx, -1.2, 2.1, 0.2, 1.2);
    const t2 = tooth(ctx, 1.5, 2.2, 0.0, 1.1);
    t1.rotation.z = 0.2; t2.rotation.z = -0.25;
    const dm = dust(ctx, '#e0e4ea', 30);
    return (t, p) => {
      man.pose({breathe: t, lookX: -0.2, lookY: Math.sin(t * 0.9) * 0.25, armL: [-1.2, 0, 0.35, -0.7], armR: [-1.2, 0, -0.35, -0.7]});
      t1.position.y = 2.1 + Math.sin(t * 1.8) * 0.08; t2.position.y = 2.2 + Math.sin(t * 1.8 + 1) * 0.08;
      dm(t);
      cam.move(p, [0.8, 1.7, 8.0], [-0.6, 1.4, 6.2], [0, 1.5, 0.2], [0, 1.45, 0.2]);
    };
  },
  meaning(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 2});
    ctx.post.bloom = 0.16;
    // two rock walls with a narrow gap he squeezes through
    add(G.box(2.6, 4.0, 2.0, mat('#7a6a5a', {rough: 0.95}), [-2.3, 2.0, -0.4]));
    add(G.box(2.6, 4.0, 2.0, mat('#6a5a4c', {rough: 0.95}), [2.3, 2.0, -0.4]));
    const man = actor(ctx, MAN, 0, 0.6, Math.PI / 2);
    const dm = dust(ctx, '#ffd8a0', 28);
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      man.position.x = -1.4 + k * 2.8;
      man.scale.set(0.72, 1.0, 1.0);
      man.pose({breathe: t * 1.5, crouch: 0.15, lookY: 0, armL: [0.3 + Math.sin(t * 2) * 0.2, 0, 0.35, -0.7], armR: [-0.3, 0, -0.35, -0.7], walk: t * 2.2});
      dm(t);
      cam.move(p, [0.4, 1.7, 8.4], [-0.4, 1.5, 7.0], [0, 1.25, 0.2], [0, 1.2, 0.2]);
    };
  },
  origin(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ashHill(ctx, {light: 'overcast'});
    ctx.post.bloom = 0.14;
    const man = actor(ctx, MAN, 0, 0.3, Math.PI, 0.45);
    const f1 = actor(ctx, FRIENDS[0], -1.9, 0.6, Math.PI - 0.35, 0);
    const f2 = actor(ctx, FRIENDS[1], 1.9, 0.6, Math.PI + 0.35, 0);
    const f3 = actor(ctx, FRIENDS[2], 0.3, -0.6, Math.PI, 0);
    // a few scattered empty pots and stones
    for (let i = 0; i < 5; i++) add(G.box(0.3, 0.2, 0.28, mat('#7a6f64', {rough: 0.95}), [-3.4 + i * 1.7, 0.1, 0.9 + (i % 2) * 0.4]));
    const dm = dust(ctx, '#dfe4ea', 34);
    return (t, p) => {
      man.pose({breathe: t * 0.8, crouch: 0.25, lookX: 0.3, lookY: 0, armL: [-1.2, 0, 0.35, -0.9], armR: [-1.2, 0, -0.35, -0.9]});
      f1.pose({breathe: t, crouch: 0.5, lookY: 0.25, armL: [-0.6, 0, 0.25, -0.8]});
      f2.pose({breathe: t + 1, crouch: 0.5, lookY: -0.25, armL: [-0.6, 0, 0.25, -0.8]});
      f3.pose({breathe: t + 2, crouch: 0.5, lookY: 0.1, armL: [-0.5, 0, 0.2, -0.7]});
      dm(t);
      cam.move(p, [1.0, 1.8, 8.6], [-0.8, 1.45, 6.8], [0, 1.3, 0.1], [0, 1.25, 0.1]);
    };
  },
  man(ctx) {
    const {cam, add} = ctx;
    const loc = ashHill(ctx, {light: 'overcast'});
    ctx.post.bloom = 0.18;
    const man = actor(ctx, MAN, 0, 0.3, Math.PI, 0.32);
    add(ctx.G.ball(1.6, ctx.mat('#fff4d8', {emit: 1.2, rough: 0.5}), [1.5, 4.2, -7], 14));
    const dm = dust(ctx, '#dfe4ea', 30);
    return (t, p) => {
      man.pose({breathe: t * 1.3, crouch: 0.25, lookX: -0.15, lookY: Math.sin(t * 0.8) * 0.12, armL: [-0.5, 0, 0.3, -0.8], armR: [-0.9 + Math.sin(t * 1.6) * 0.1, 0, -0.3, -0.7]});
      dm(t);
      cam.move(p, [0.6, 1.45, 5.6], [-0.4, 1.2, 4.4], [0, 1.3, 0.2], [0, 1.25, 0.2]);
    };
  },
  twist(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'day', hilly: 1});
    ctx.post.bloom = 0.18;
    const t1 = tooth(ctx, -1.1, 1.9, 0.1, 1.3);
    const t2 = tooth(ctx, 1.1, 1.9, 0.1, 1.3);
    const man = actor(ctx, MAN, 0, 0.5, Math.PI, 0.2);
    const dm = dust(ctx, '#fff0c0', 30);
    const gold = ctx.particles({count: 36, area: [5, 3, 2], center: [0, 1.7, 0.3], velocity: [0.06, 0.3, 0], color: '#ffe9a0', size: 0.03, opacity: 0.55, additive: true});
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      t1.rotation.z = 0.25 + k * 0.25; t2.rotation.z = -0.25 - k * 0.25;
      t1.position.x = -1.1 - k * 0.5; t2.position.x = 1.1 + k * 0.5;
      man.pose({breathe: t, lookX: -0.18, lookY: Math.sin(t * 0.9) * 0.2, armL: [-0.5, 0, 0.35, -0.8], armR: [-1.6 + Math.sin(t * 1.8) * 0.12, 0, -0.4, -0.6]});
      dm(t); gold(t);
      cam.move(p, [0, 1.6, 7.8], [0, 1.3, 6.2], [0, 1.6, 0.1], [0, 1.55, 0.1]);
    };
  },
  turn(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'sunset', hilly: 3});
    ctx.post.bloom = 0.16;
    add(ctx.G.ball(2.3, ctx.mat('#ff9a5a', {rough: 0.45, emit: 1.1}), [12, 5, -40], 16));
    const man = actor(ctx, MAN, 0, 0.4, Math.PI);
    const dm = dust(ctx, '#ffd8a0', 34);
    return (t, p) => {
      man.pose({breathe: t, lookY: Math.sin(t * 0.8) * 0.2, armL: [-0.5, 0, 0.3, -0.8], armR: [-0.5, 0, -0.3, -0.8]});
      dm(t);
      cam.move(p, [0.7, 1.55, 7.6], [-0.5, 1.35, 6.0], [0, 1.35, 0.2], [0, 1.3, 0.2]);
    };
  },
  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE MAN ON THE ASH HEAP', ref: 'JOB 19:20',
      verse: ['I am nothing but skin and bones;', 'I have escaped only by the skin of my teeth.'],
      gospel: ['Job lost everything and still held on to God.', 'Jesus went through worse for us, so that nothing can finally separate us from his love.'],
      question: ['When did you escape by the skin of your teeth?', 'Did it feel like luck, or was someone holding you?'],
    });
  },
};
