// Were They Wrong? — "My Brothers Sold Me. Then They Asked Me for Food." (Genesis 50:20). Low-poly grain store and field.
import {actor, revealCard, dust, makeBasket} from '../../three/storykit.js';

const GOLD = '#e3b34a';
const JOSEPH = {skin: '#d7a67a', hair: '#2c1d12', jacket: '#c8a24a', shirt: '#f0e6c0', pants: '#e8dcc0', shoes: '#4a3a2a'};
const JOSEPH_YOUNG = {skin: '#d7a67a', hair: '#2c1d12', jacket: '#8a4a6a', shirt: '#e0d0b0', pants: '#5a4a3a', shoes: '#30261c'};
const BROTHERS = [
  {skin: '#c9946c', hair: '#1e1610', jacket: '#6a5a3a', shirt: '#c8b894', pants: '#4a4030', shoes: '#2a221a'},
  {skin: '#d9aa80', hair: '#3a2a1a', jacket: '#7a5a5a', shirt: '#d0c0a8', pants: '#4a3a3a', shoes: '#2e2422'},
  {skin: '#c08660', hair: '#241810', jacket: '#5a6a7a', shirt: '#b8c0c0', pants: '#3a444e', shoes: '#242c32'},
  {skin: '#d7a67a', hair: '#4a3a2a', jacket: '#6a7a5a', shirt: '#c0c8a8', pants: '#3e4636', shoes: '#262c20'},
];
const OFFICIAL = {skin: '#d0b08a', hair: '#1a120c', jacket: '#3a4a6a', shirt: '#e8e2d0', pants: '#2a3040', shoes: '#1a1a1e'};

function storeFront(ctx, {light = 'day'} = {}) {
  const {LOC, P, add, G, mat} = ctx;
  const loc = LOC.plains({light, hilly: 2});
  add(G.box(12, 0.08, 9, mat('#c8b28a', {rough: 0.93}), [0, 0.04, 0.6]));
  // storehouse with an awning
  const house = add(P.house({wall: '#cdb68c', roof: '#7a4a30', w: 7, d: 4.4, h: 3.4, door: '#4a3a28'})); house.position.set(0, 0, -4.4);
  add(G.box(6.4, 0.12, 2.2, mat('#b85a3a', {rough: 0.8}), [0, 3.0, -1.4]));
  for (const x of [-3.0, 3.0]) add(G.cyl(0.08, 0.08, 2.8, mat('#6a4a2a'), [x, 1.4, -0.5], 8));
  // grain sacks in front
  const sackM = mat('#c8b07a', {rough: 0.95});
  for (let i = 0; i < 5; i++) add(G.ball(0.3, sackM, [-2.4 + i * 0.62, 0.28, -1.9 + (i % 2) * 0.3], 10)).scale.set(1, 1.1, 0.85);
  return loc;
}

function sack(ctx, x, z, c = '#c8b07a') {
  const {add, G, mat} = ctx;
  const s = add(G.ball(0.32, mat(c, {rough: 0.95}), [x, 0.32, z], 10)); s.scale.set(0.9, 1.15, 0.85); return s;
}

function tableGrain(ctx, x, z) {
  const {add, P, G, mat} = ctx;
  const t = add(P.desk({c: '#8a6a42', w: 2.4})); t.position.set(x, 0, z);
  add(G.cyl(0.5, 0.35, 0.22, mat('#d8b860', {rough: 0.9}), [x - 0.5, 0.88, z], 12));
  add(G.cyl(0.5, 0.35, 0.22, mat('#c8a850', {rough: 0.9}), [x + 0.5, 0.88, z], 12));
}

export const scenes = {
  hook(ctx) {
    const {cam, add} = ctx;
    const loc = storeFront(ctx);
    ctx.post.bloom = 0.15;
    const jo = actor(ctx, JOSEPH, 0, -1.0, 0);
    const b1 = actor(ctx, BROTHERS[0], -1.2, 1.2, Math.PI - 0.1);
    const b2 = actor(ctx, BROTHERS[1], 0.3, 1.3, Math.PI);
    const b3 = actor(ctx, BROTHERS[2], 1.7, 1.1, Math.PI + 0.15);
    sack(ctx, -2.1, 1.0); sack(ctx, 2.4, 0.9);
    const dm = dust(ctx);
    return (t, p) => {
      jo.pose({breathe: t, lookY: Math.sin(t * 0.8) * 0.15, armL: [-0.5, 0, 0.3, -0.8], armR: [-0.5, 0, -0.3, -0.8]});
      [b1, b2, b3].forEach((b, i) => b.pose({breathe: t + i, crouch: 0.55 + Math.sin(t * 1.3 + i) * 0.03, lookX: 0.25, armL: [-1.3 + Math.sin(t * 1.7 + i) * 0.08, 0, 0.35, -0.7], armR: [-1.3, 0, -0.35, -0.7]}));
      dm(t);
      cam.move(p, [0.6, 1.9, 8.2], [-0.5, 1.55, 6.6], [0, 1.2, 0.2], [0, 1.15, 0.2]);
    };
  },
  pit(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 2});
    ctx.post.bloom = 0.14;
    add(G.ball(2.2, mat('#ffb070', {rough: 0.45, emit: 1.1}), [12, 4.5, -40], 16));
    // dark pit in the ground with the young brother inside
    add(G.box(2.2, 0.5, 2.2, mat('#3a2a20', {rough: 0.95}), [0, -0.25, 0.2]));
    add(G.box(2.5, 0.18, 0.4, mat('#6a4a30'), [0, 0.08, -0.85]), G.box(2.5, 0.18, 0.4, mat('#6a4a30'), [0, 0.08, 1.25]));
    const jo = actor(ctx, JOSEPH_YOUNG, 0, 0.2, Math.PI);
    jo.position.y = -0.5; jo.scale.setScalar(0.92);
    const b1 = actor(ctx, BROTHERS[0], -2.3, 0.8, 0.9);
    const b2 = actor(ctx, BROTHERS[1], 2.4, 0.7, Math.PI - 0.9);
    const b3 = actor(ctx, BROTHERS[3], 0.2, -0.9, 0.1);
    const dm = dust(ctx, '#ffd8a0', 30);
    return (t, p) => {
      jo.pose({breathe: t * 1.4, lookX: -0.45, armL: [2.3 + Math.sin(t * 2.6) * 0.2, 0, 0.35, -0.4], armR: [2.3 + Math.sin(t * 2.6 + 1) * 0.2, 0, -0.35, -0.4]});
      b1.pose({breathe: t, lookY: 0.35, armL: [1.4 + Math.sin(t * 2) * 0.12, 0, 0.4, -0.5], armR: [-0.4, 0, -0.2, -0.6]});
      b2.pose({breathe: t + 1, lookY: -0.35, armR: [1.4 + Math.sin(t * 2 + 1) * 0.12, 0, -0.4, -0.5], armL: [-0.4, 0, 0.2, -0.6]});
      b3.pose({breathe: t + 2, lookX: 0.25, armL: [-0.4, 0, 0.25, -0.9], armR: [-0.4, 0, -0.25, -0.9]});
      dm(t);
      cam.move(p, [1.8, 1.6, 7.2], [-1.2, 1.1, 5.8], [0, 0.6, 0.2], [0, 0.5, 0.2]);
    };
  },
  rise(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = storeFront(ctx, {light: 'sunset'});
    ctx.post.bloom = 0.16;
    add(G.ball(2.4, mat('#ff9a5a', {rough: 0.45, emit: 1.1}), [13, 5, -40], 16));
    const jo = actor(ctx, JOSEPH, 0, -0.8, 0);
    tableGrain(ctx, 0.2, -0.3);
    const off = actor(ctx, OFFICIAL, -2.0, 0.6, Math.PI - 0.45);
    const off2 = actor(ctx, OFFICIAL, 2.2, 0.5, Math.PI + 0.45);
    // tall grain baskets stacked
    for (let i = 0; i < 4; i++) makeBasket(ctx, [-2.8 + i * 0.5, 0, -2.0], 1.2);
    const dm = dust(ctx, '#ffd8a0', 32);
    return (t, p) => {
      jo.pose({breathe: t, lookY: Math.sin(t * 0.8) * 0.2, armL: [-1.0, 0, 0.35, -0.8], armR: [-1.0 + Math.sin(t * 1.8) * 0.1, 0, -0.35, -0.8]});
      off.pose({breathe: t + 1, crouch: 0.45, lookX: 0.2, armL: [-0.9, 0, 0.3, -0.8]});
      off2.pose({breathe: t + 2, crouch: 0.45, lookX: 0.2, armR: [-0.9, 0, -0.3, -0.8]});
      dm(t);
      cam.move(p, [1.4, 1.9, 7.6], [-0.4, 1.55, 6.2], [0, 1.35, 0], [0, 1.3, 0]);
    };
  },
  arrive(ctx) {
    const {cam, add} = ctx;
    const loc = storeFront(ctx);
    ctx.post.bloom = 0.15;
    const jo = actor(ctx, JOSEPH, 0, -1.1, 0);
    const off = actor(ctx, OFFICIAL, 2.0, -0.8, 0.2);
    const bs = [-1.8, -0.4, 0.9, 2.2].map((x, i) => actor(ctx, BROTHERS[i], x, 1.2, Math.PI));
    sack(ctx, -2.9, 0.8); sack(ctx, 3.0, 0.9);
    const dm = dust(ctx);
    return (t, p) => {
      jo.pose({breathe: t, lookY: Math.sin(t * 0.7) * 0.12, armL: [-0.5, 0, 0.3, -0.8], armR: [-0.5, 0, -0.3, -0.8]});
      bs.forEach((b, i) => b.pose({breathe: t + i, crouch: 0.6, lookX: 0.28, armL: [-1.2 + Math.sin(t * 1.8 + i) * 0.06, 0, 0.3, -0.6], armR: [-1.2, 0, -0.3, -0.6]}));
      off.pose({breathe: t + 1, lookY: 0.1, armL: [-0.4, 0, 0.2, -0.7]});
      dm(t);
      cam.move(p, [-1.5, 1.7, 7.4], [1.2, 1.45, 6.0], [0.1, 1.05, 0.4], [0.1, 1.0, 0.4]);
    };
  },
  test(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 1});
    ctx.post.bloom = 0.16;
    // private room: stone walls and a chair
    add(G.box(7, 3.4, 0.4, mat('#8a7a64', {rough: 0.95}), [0, 1.7, -3.0]));
    add(G.box(0.4, 3.4, 6, mat('#7a6a56', {rough: 0.95}), [-3.6, 1.7, -0.4]));
    add(G.box(2.6, 0.12, 8, mat('#a89070', {rough: 0.9}), [0, 0.05, 0]));
    const jo = actor(ctx, JOSEPH, 0.2, 0.2, Math.PI);
    jo.position.y = 0.35;
    const chair = add(G.box(1.1, 0.34, 0.9, mat('#7a3a3a', {rough: 0.8}), [0.2, 0.18, 0.2]));
    const off = actor(ctx, OFFICIAL, 1.9, -1.4, 0.3);
    const gold = ctx.particles({count: 36, area: [4, 2.6, 2], center: [0.2, 1.6, 0.4], velocity: [0.06, 0.28, 0], color: '#ffe9a0', size: 0.03, opacity: 0.5, additive: true});
    const dm = dust(ctx, '#ffe0b0', 24);
    return (t, p) => {
      const k = ctx.smooth(0.25, 0.9, p);
      jo.pose({breathe: t * 1.5, crouch: 0.75, lookX: 0.2 + k * 0.12, lookY: Math.sin(t * 1.1) * 0.1, armL: [-1.2 - k * 0.7 + Math.sin(t * 3) * 0.06, 0, 0.3, -1.2], armR: [-1.2 - k * 0.7, 0, -0.3, -1.2]});
      off.pose({breathe: t, lookY: -0.2, armL: [-0.4, 0, 0.2, -0.6]});
      off.position.x = 1.9 + k * 2.4;
      gold(t); dm(t);
      cam.move(p, [1.2, 1.6, 6.0], [-0.2, 1.35, 4.6], [0.2, 1.25, 0.2], [0.2, 1.2, 0.2]);
    };
  },
  reveal2(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'day', hilly: 2});
    ctx.post.bloom = 0.2;
    add(ctx.G.ball(2.0, ctx.mat('#fff0b0', {rough: 0.4, emit: 1.0}), [-11, 11, -40], 16));
    const jo = actor(ctx, JOSEPH, 0, 0.2, Math.PI);
    const b1 = actor(ctx, BROTHERS[0], -1.3, 0.4, Math.PI + 0.3);
    const b2 = actor(ctx, BROTHERS[1], 1.3, 0.4, Math.PI - 0.3);
    const b3 = actor(ctx, BROTHERS[2], -2.6, -0.5, Math.PI + 0.5);
    const b4 = actor(ctx, BROTHERS[3], 2.6, -0.5, Math.PI - 0.5);
    const gold = ctx.particles({count: 48, area: [6, 3, 3], center: [0, 1.5, 0.3], velocity: [0.06, 0.3, 0], color: '#ffe9a0', size: 0.034, opacity: 0.6, additive: true});
    const dm = dust(ctx, '#ffe8c0', 28);
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      jo.pose({breathe: t * 1.3, lookY: Math.sin(t * 0.8) * 0.2, armL: [1.5 + k * 0.4 + Math.sin(t * 2) * 0.08, 0, 0.4, -0.6], armR: [1.5 + k * 0.4, 0, -0.4, -0.6]});
      [b1, b2].forEach((b, i) => b.pose({breathe: t + i, crouch: 0.4, lookX: 0.12, armL: [1.3 + Math.sin(t * 1.8 + i) * 0.08, 0, 0.3, -0.9], armR: [1.3, 0, -0.3, -0.9]}));
      [b3, b4].forEach((b, i) => b.pose({breathe: t + i, lookY: (i ? -0.35 : 0.35), armL: [-0.4, 0, 0.2, -0.6]}));
      gold(t); dm(t);
      cam.move(p, [0, 2.0, 8.6], [0, 1.6, 6.8], [0, 1.35, 0.2], [0, 1.3, 0.2]);
    };
  },
  turn(ctx) {
    const {cam, add} = ctx;
    const loc = storeFront(ctx, {light: 'dusk'});
    ctx.post.bloom = 0.16;
    const jo = actor(ctx, JOSEPH, -0.6, 0.6, Math.PI + 0.25);
    const b1 = actor(ctx, BROTHERS[0], 0.9, 0.6, Math.PI - 0.3);
    const b2 = actor(ctx, BROTHERS[3], 2.2, 0.5, Math.PI - 0.5);
    tableGrain(ctx, 0.2, -0.6);
    const dm = dust(ctx, '#ffe0b0', 28);
    return (t, p) => {
      jo.pose({breathe: t, lookY: 0.3, lookX: 0.06, armL: [-0.6, 0, 0.3, -0.9], armR: [-1.2 + Math.sin(t * 1.8) * 0.1, 0, -0.3, -0.7]});
      b1.pose({breathe: t + 1, lookY: -0.3, lookX: 0.06, armL: [-0.4, 0, 0.25, -0.9], armR: [-0.4, 0, -0.25, -0.9]});
      b2.pose({breathe: t + 2, lookY: -0.3, armL: [-0.4, 0, 0.2, -0.7]});
      dm(t);
      cam.move(p, [1.2, 1.65, 6.6], [-0.6, 1.45, 5.4], [0.4, 1.3, 0.2], [0.4, 1.25, 0.2]);
    };
  },
  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE BROTHERS AND THE GRAIN', ref: 'GENESIS 50:20',
      verse: ['You intended to harm me, but God intended it for good...', 'to save many lives.'],
      gospel: ['Forgiveness does not pretend the harm was small.', 'Jesus forgave the people who hurt him most, and he offers that mercy to us.'],
      question: ['Were the brothers wrong to sell him?', 'Was he wrong to forgive them so fast?'],
    });
  },
};
