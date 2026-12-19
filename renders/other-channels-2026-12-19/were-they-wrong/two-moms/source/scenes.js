// Were They Wrong? — "Two Moms, One Baby. The Judge Said Cut It in Half." (1 Kings 3:27). Low-poly courtyard case.
import {actor, revealCard, dust} from '../../three/storykit.js';

const GOLD = '#e3b34a';
const JUDGE = {skin: '#d9aa80', hair: '#b8b2a2', hairStyle: 'long', jacket: '#3a3a5a', shirt: '#e8e2d0', pants: '#2a2c40', shoes: '#1a1a1e'};
const MOM_A = {skin: '#d7a67a', hair: '#3a2416', hairStyle: 'long', jacket: '#8a4a4a', shirt: '#d8c2a8', pants: '#5a3a3a', shoes: '#30201e'};
const MOM_B = {skin: '#c9946c', hair: '#1e1610', hairStyle: 'long', jacket: '#4a6a5a', shirt: '#c0ccb8', pants: '#3a4a40', shoes: '#242c26'};
const GUARD = {skin: '#c08660', hair: '#1a120c', jacket: '#4a4a52', shirt: '#9a9a90', pants: '#3a3a40', shoes: '#22201e'};
const CROWD = [
  {skin: '#d7a67a', hair: '#3a2a1a', jacket: '#6a5a8a', shirt: '#c8bca8', pants: '#4a4050', shoes: '#2e2630'},
  {skin: '#c9946c', hair: '#241810', jacket: '#6a7a5a', shirt: '#b8c0a8', pants: '#3a463a', shoes: '#242c24'},
  {skin: '#d9aa80', hair: '#4a3a2a', hairStyle: 'long', jacket: '#8a6a4a', shirt: '#d0c0a0', pants: '#4a3a2a', shoes: '#2a221a'},
];

function court(ctx, {light = 'day'} = {}) {
  const {LOC, add, G, mat} = ctx;
  const loc = LOC.plains({light, hilly: 1});
  add(G.box(14, 0.08, 11, mat('#c8b590', {rough: 0.92}), [0, 0.04, 0.4]));
  // low stone wall behind the judge's seat
  add(G.box(9.5, 1.3, 0.5, mat('#a89a80', {rough: 0.95}), [0, 0.65, -3.4]));
  add(G.box(1.4, 0.5, 0.8, mat('#8a6a44', {rough: 0.85}), [0, 0.3, -2.2]));
  return loc;
}

function baby(ctx, x, y, z, c = '#e8dcc0') {
  const {add, G, mat} = ctx;
  const b = new ctx.THREE.Group();
  b.add(G.box(0.62, 0.24, 0.34, mat(c, {rough: 0.85}), [0, 0, 0]), G.ball(0.15, mat('#e8b890', {rough: 0.6}), [0.32, 0.02, 0], 10));
  b.position.set(x, y, z); add(b); return b;
}

function sword(ctx, x, y, z, rz = 0.4, s = 1) {
  const m = ctx.mat('#c8ccd2', {metal: 0.9, rough: 0.25, emit: 0.12});
  const g = new ctx.THREE.Group();
  g.add(ctx.G.box(0.09 * s, 1.05 * s, 0.05 * s, m, [0, 0.52 * s, 0]), ctx.G.box(0.34 * s, 0.08 * s, 0.08 * s, ctx.mat('#c8a25a', {metal: 0.7, rough: 0.3}), [0, 0.06 * s, 0]), ctx.G.box(0.08 * s, 0.26 * s, 0.08 * s, ctx.mat('#3a2a1a'), [0, -0.12 * s, 0]));
  g.position.set(x, y, z); g.rotation.z = rz; ctx.add(g); return g;
}

export const scenes = {
  hook(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = court(ctx);
    ctx.post.bloom = 0.16;
    const judge = actor(ctx, JUDGE, 0, -1.4, 0);
    const a = actor(ctx, MOM_A, -1.6, 0.8, Math.PI - 0.2);
    const b = actor(ctx, MOM_B, 1.6, 0.8, Math.PI + 0.2);
    const babyA = baby(ctx, -1.35, 1.12, 0.62);
    const babyB = baby(ctx, 1.85, 1.12, 0.62);
    const sw = sword(ctx, -2.3, 0.9, 0.4, -0.5);
    const dm = dust(ctx);
    return (t, p) => {
      judge.pose({breathe: t, lookY: 0, armR: [-1.9 + Math.sin(t * 1.8) * 0.05, 0, -0.35, -0.5], armL: [-0.4, 0, 0.2, -0.7]});
      a.pose({breathe: t + 1, lookY: 0.3, lookX: 0.06, armL: [-1.2, 0, 0.3, -1.1], armR: [-1.2, 0, -0.3, -1.1]});
      b.pose({breathe: t + 2, lookY: -0.3, lookX: 0.06, armL: [-1.2, 0, 0.3, -1.1], armR: [-1.2, 0, -0.3, -1.1]});
      babyA.position.y = 1.12 + Math.sin(t * 1.7) * 0.02; babyB.position.y = 1.12 + Math.sin(t * 1.7 + 1) * 0.02;
      sw.rotation.z = -0.5 + Math.sin(t * 2.2) * 0.08;
      dm(t);
      cam.move(p, [0.7, 1.9, 8.8], [-0.4, 1.6, 7.0], [0, 1.5, 0], [0, 1.45, 0]);
    };
  },
  case(ctx) {
    const {cam, add} = ctx;
    const loc = court(ctx);
    ctx.post.bloom = 0.14;
    const judge = actor(ctx, JUDGE, 0, -1.4, 0);
    const a = actor(ctx, MOM_A, -1.3, 0.6, Math.PI - 0.55);
    const b = actor(ctx, MOM_B, 1.3, 0.6, Math.PI + 0.55);
    baby(ctx, -0.85, 1.12, 0.42); baby(ctx, 1.75, 1.12, 0.42);
    // small house behind them
    add(ctx.P.house({wall: '#d8c8a8', roof: '#7a4a36', w: 4.4, d: 3.2, h: 2.6, door: '#3f5f43'})).position.set(4.6, 0, -4.4);
    const dm = dust(ctx);
    return (t, p) => {
      judge.pose({breathe: t, lookY: Math.sin(t * 0.8) * 0.25, armL: [-0.5, 0, 0.2, -0.7], armR: [-0.5, 0, -0.2, -0.7]});
      a.pose({breathe: t + 1, lookY: 0.35, lookX: 0.05, armR: [1.5 + Math.sin(t * 2.2) * 0.12, 0, -0.3, -0.5], armL: [-0.9, 0, 0.25, -1.0]});
      b.pose({breathe: t + 2, lookY: -0.35, lookX: 0.05, armL: [1.5 + Math.sin(t * 2.2 + 1) * 0.12, 0, 0.3, -0.5], armR: [-0.9, 0, -0.25, -1.0]});
      dm(t);
      cam.move(p, [1.6, 1.75, 6.8], [0.5, 1.55, 5.8], [0, 1.35, 0], [0, 1.3, 0]);
    };
  },
  claim(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = court(ctx, {light: 'dusk'});
    ctx.post.bloom = 0.14;
    const judge = actor(ctx, JUDGE, 0, -1.4, 0);
    const a = actor(ctx, MOM_A, -1.2, 0.7, Math.PI - 0.35);
    const b = actor(ctx, MOM_B, 1.2, 0.7, Math.PI + 0.35);
    const live = baby(ctx, 0, 0.92, 0.5, '#f0e4c8');
    // a covered small bed behind each woman
    add(G.box(0.95, 0.35, 0.7, mat('#7a6a5a', {rough: 0.9}), [-2.4, 0.2, -0.5]));
    add(G.box(0.95, 0.35, 0.7, mat('#5a5a6a', {rough: 0.9}), [2.4, 0.2, -0.5]));
    const dm = dust(ctx, '#f0e0c0', 30);
    return (t, p) => {
      judge.pose({breathe: t, lookX: 0.1, lookY: 0, armL: [-0.6, 0, 0.3, -0.9], armR: [-0.6, 0, -0.3, -0.9]});
      a.pose({breathe: t + 1, lookY: 0.3, lookX: 0.05, armL: [-1.3 + Math.sin(t * 1.8) * 0.06, 0, 0.3, -1.0], armR: [-0.7, 0, -0.3, -1.3]});
      b.pose({breathe: t + 2, lookY: -0.3, lookX: 0.05, armR: [-1.3 + Math.sin(t * 1.8 + 1) * 0.06, 0, -0.3, -1.0], armL: [-0.7, 0, 0.3, -1.3]});
      live.position.y = 0.92 + Math.sin(t * 1.6) * 0.15 * ctx.smooth(0.2, 0.7, p);
      dm(t);
      cam.move(p, [-1.4, 1.65, 6.6], [1.2, 1.45, 5.4], [0, 1.2, 0.2], [0, 1.15, 0.2]);
    };
  },
  verdict(ctx) {
    const {cam, add} = ctx;
    const loc = court(ctx);
    ctx.post.bloom = 0.18;
    const judge = actor(ctx, JUDGE, 0, -1.6, 0);
    const guard = actor(ctx, GUARD, 1.9, -0.7, 0.3);
    const a = actor(ctx, MOM_A, -1.7, 1.2, Math.PI - 0.2);
    const b = actor(ctx, MOM_B, 1.6, 1.2, Math.PI + 0.2);
    baby(ctx, -1.4, 1.12, 1.0);
    const sw = sword(ctx, 0.2, 2.2, -1.2, 0.0, 1.25);
    const dm = dust(ctx);
    return (t, p) => {
      const k = ctx.smooth(0, 0.6, p);
      judge.pose({breathe: t, armR: [-2.5 - k * 0.2, 0, -0.2, -0.2], armL: [-0.4, 0, 0.2, -0.7], lookY: 0});
      guard.pose({breathe: t + 1, lookY: -0.2, armR: [-2.2, 0, -0.3, -0.4], armL: [-0.5, 0, 0.2, -0.8]});
      a.pose({breathe: t + 2, lookY: 0.3, lookX: -0.05, armL: [1.8, 0, 0.5, -0.4], armR: [1.8, 0, -0.5, -0.4]});
      b.pose({breathe: t + 3, lookY: -0.2, lookX: -0.05, armL: [-0.4, 0, 0.2, -0.7]});
      sw.rotation.z = Math.sin(t * 2.4) * 0.05;
      sw.position.y = 2.2 + k * 0.15;
      dm(t);
      cam.move(p, [0.4, 2.0, 8.4], [-0.4, 1.7, 6.8], [0, 1.7, -0.2], [0, 1.65, -0.2]);
    };
  },
  real(ctx) {
    const {cam, add} = ctx;
    const loc = court(ctx);
    ctx.post.bloom = 0.16;
    const judge = actor(ctx, JUDGE, 1.2, -1.4, -0.2);
    const a = actor(ctx, MOM_A, -0.6, 0.8, Math.PI + 0.1);
    const b = actor(ctx, MOM_B, 1.9, 0.7, Math.PI + 0.4);
    baby(ctx, -0.2, 0.45, 1.0);
    const dm = dust(ctx, '#ffe8c0', 30);
    const gold = ctx.particles({count: 36, area: [4, 2.4, 2], center: [-0.3, 1.0, 0.8], velocity: [0.06, 0.28, 0], color: '#ffe9a0', size: 0.03, opacity: 0.55, additive: true});
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      a.pose({breathe: t * 1.4, crouch: 0.3 + k * 0.5, lookY: 0.25, lookX: 0.15, armL: [1.7 + Math.sin(t * 2.6) * 0.16, 0, 0.45, -0.4], armR: [1.6, 0, -0.45, -0.4]});
      a.rotation.x = k * 0.3;
      judge.pose({breathe: t, lookY: -0.25, lookX: 0.12, armL: [-0.5, 0, 0.25, -0.8], armR: [-0.5, 0, -0.2, -0.8]});
      b.pose({breathe: t + 1, lookY: -0.3, armL: [-0.4, 0, 0.2, -0.7]});
      dm(t); gold(t);
      cam.move(p, [-1.2, 1.6, 6.8], [0.4, 1.35, 5.6], [-0.2, 1.1, 0.4], [-0.1, 0.9, 0.4]);
    };
  },
  other(ctx) {
    const {cam, add} = ctx;
    const loc = court(ctx, {light: 'overcast'});
    ctx.post.bloom = 0.12;
    const b = actor(ctx, MOM_B, 0.4, 0.5, Math.PI + 0.2);
    const judge = actor(ctx, JUDGE, -1.6, -0.8, 0.3);
    const a = actor(ctx, MOM_A, 2.0, 0.6, Math.PI - 0.4);
    baby(ctx, 0.9, 1.05, 0.3);
    const dm = dust(ctx, '#dfe4ea', 26);
    return (t, p) => {
      b.pose({breathe: t, lookY: -0.2, lookX: -0.05, armL: [-1.0, 0, -0.1, -0.4], armR: [-1.0, 0, 0.1, -0.4]});
      judge.pose({breathe: t + 1, lookY: 0.2, lookX: 0.05});
      a.pose({breathe: t + 2, lookY: -0.3, crouch: 0.2, armL: [-0.9, 0, 0.3, -1.0], armR: [-0.9, 0, -0.3, -1.0]});
      dm(t);
      cam.move(p, [1.4, 1.65, 6.0], [0.3, 1.5, 5.0], [0.5, 1.35, 0.2], [0.5, 1.3, 0.2]);
    };
  },
  ruling(ctx) {
    const {cam, add} = ctx;
    const loc = court(ctx);
    ctx.post.bloom = 0.18;
    const judge = actor(ctx, JUDGE, -0.4, -1.4, 0.1);
    const a = actor(ctx, MOM_A, 0.4, 0.9, Math.PI);
    const b = actor(ctx, MOM_B, 2.2, 0.4, Math.PI + 0.6);
    const bb = baby(ctx, 0.15, 1.12, 0.62);
    const crowd = [-2.6, 2.7, -3.4].map((x, i) => { const s = actor(ctx, CROWD[i], x, i === 2 ? 0.2 : 0.8, Math.PI + (x < 0 ? 0.35 : -0.35)); return s; });
    const dm = dust(ctx, '#ffe8c0', 34);
    const gold = ctx.particles({count: 40, area: [6, 3, 3], center: [0.2, 1.5, 0.4], velocity: [0.06, 0.3, 0], color: '#ffe9a0', size: 0.032, opacity: 0.55, additive: true});
    return (t, p) => {
      a.pose({breathe: t, lookY: 0, lookX: 0.14, armL: [-1.4 + Math.sin(t * 1.8) * 0.05, 0, 0.35, -1.1], armR: [-1.4, 0, -0.35, -1.1]});
      judge.pose({breathe: t + 1, lookY: 0.15, armR: [1.2 + Math.sin(t * 2) * 0.1, 0, -0.4, -0.8]});
      b.pose({breathe: t + 2, lookY: -0.3, argu: 0, armL: [-0.4, 0, 0.2, -0.7]});
      crowd.forEach((s, i) => s.pose({breathe: t + i, lookY: Math.sin(t * 0.8 + i) * 0.15, armL: [1.6 + Math.sin(t * 2.4 + i) * 0.15, 0, 0.4, -0.6], armR: [-0.4, 0, -0.2, -0.6]}));
      bb.position.y = 1.12 + Math.sin(t * 1.8) * 0.025;
      dm(t); gold(t);
      cam.move(p, [-1.2, 1.8, 7.8], [0.8, 1.5, 6.4], [0.2, 1.3, 0.3], [0.2, 1.25, 0.3]);
    };
  },
  turn(ctx) {
    const {cam, add} = ctx;
    const loc = court(ctx, {light: 'dusk'});
    ctx.post.bloom = 0.16;
    const judge = actor(ctx, JUDGE, 0, -0.8, 0);
    const a = actor(ctx, MOM_A, -1.7, 0.8, Math.PI - 0.2);
    const b = actor(ctx, MOM_B, 1.7, 0.8, Math.PI + 0.2);
    const dm = dust(ctx);
    return (t, p) => {
      judge.pose({breathe: t, lookX: 0.08, lookY: Math.sin(t * 0.7) * 0.2, armL: [-0.5, 0, 0.35, -0.9], armR: [-0.5, 0, -0.35, -0.9]});
      a.pose({breathe: t + 1, lookY: 0.3, armL: [1.7 + Math.sin(t * 1.8) * 0.1, 0, 0.5, -0.4], armR: [-0.4, 0, -0.2, -0.6]});
      b.pose({breathe: t + 2, lookY: -0.3, armR: [1.7 + Math.sin(t * 1.8 + 1) * 0.1, 0, -0.5, -0.4], armL: [-0.4, 0, 0.2, -0.6]});
      dm(t);
      cam.move(p, [1.2, 1.7, 8.2], [-0.8, 1.5, 6.6], [0, 1.35, 0], [0, 1.3, 0]);
    };
  },
  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE TWO MOTHERS', ref: '1 KINGS 3:27',
      verse: ['Then the king answered, "Give the living baby to the first woman...', 'she is his mother."'],
      gospel: ['God gives wisdom when we ask, and he cares about every family.', 'Jesus is the true King who lays down his life to bring his children home.'],
      question: ['Was the judge wrong to threaten the baby?', 'What would you have done in his place?'],
    });
  },
};
