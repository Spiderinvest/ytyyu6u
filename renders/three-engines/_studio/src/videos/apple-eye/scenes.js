// AhaPop — "Why Do We Say 'The Apple of My Eye'?" (Psalm 17:8). LOW-POLY look: giant eye model, apple, a father and child.
import {actor, revealCard, dust} from '../../three/storykit.js';

const GOLD = '#e3b34a';
const DAD = {skin: '#d7a67a', hair: '#3a2a1a', jacket: '#3a5a7a', shirt: '#d8d0b8', pants: '#3a4048', shoes: '#24201c'};
const CHILD = {skin: '#e0b48c', hair: '#4a3220', jacket: '#c85a4a', shirt: '#f0e0c0', pants: '#3a4a6a', shoes: '#2a2622'};
const MOM = {skin: '#d9aa80', hair: '#3a2416', hairStyle: 'long', jacket: '#6a7a5a', shirt: '#e8dcc8', pants: '#4a4438', shoes: '#2c2620'};

function makeEye(ctx, {x = 0, y = 1.5, z = 0, s = 1} = {}) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const white = mat('#f2efe6', {rough: 0.35, emit: 0.06});
  const ball = G.ball(1.0, white, [0, 0, 0], 28); ball.scale.set(1.25, 1.0, 0.7); g.add(ball);
  for (const sx of [-1, 1]) {
    const lid = G.ball(0.72, mat('#d8a882', {rough: 0.7}), [sx * 0.36, 0.62, 0.1], 18); lid.scale.set(1.1, 0.55, 0.55); g.add(lid);
    const lash = G.box(0.62, 0.06, 0.1, mat('#3a2618'), [sx * 0.36, 0.92, 0.42]); lash.rotation.z = sx * 0.3; g.add(lash);
  }
  // iris and pupil look straight ahead
  const iris = G.cyl(0.44, 0.44, 0.08, mat('#4a8ab8', {rough: 0.3, emit: 0.1}), [0, -0.02, 0.66], 24); iris.rotation.x = Math.PI / 2; g.add(iris);
  const pupil = G.cyl(0.2, 0.2, 0.1, mat('#14161a', {rough: 0.25}), [0, -0.02, 0.7], 20); pupil.rotation.x = Math.PI / 2; g.add(pupil);
  const glint = G.ball(0.07, mat('#ffffff', {emit: 2.0}), [0.13, 0.12, 0.76], 10); g.add(glint);
  g.position.set(x, y, z); g.scale.setScalar(s); add(g); return g;
}

function makeApple(ctx, {x = 0, y = 1.5, z = 0, s = 1} = {}) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const a = G.ball(0.34, mat('#c92f2a', {rough: 0.35, coat: 0.5, emit: 0.08}), [0, 0, 0], 18); a.scale.set(1, 0.92, 1); g.add(a);
  g.add(G.cyl(0.03, 0.035, 0.22, mat('#5a3a1a'), [0, 0.38, 0], 6));
  const leaf = G.ball(0.14, mat('#4aa84a', {rough: 0.6}), [0.12, 0.46, 0], 10); leaf.scale.set(1.4, 0.35, 0.7); leaf.rotation.z = 0.4; g.add(leaf);
  g.position.set(x, y, z); g.scale.setScalar(s); add(g); return g;
}

export const scenes = {
  hook(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'day', hilly: 1});
    ctx.post.bloom = 0.2;
    const eye = makeEye(ctx, {x: 0, y: 1.7, z: 0, s: 1.06});
    const apple = makeApple(ctx, {x: 0, y: 1.72, z: 0.78, s: 0.95});
    const dm = dust(ctx, '#fff0c0', 30);
    return (t, p) => {
      eye.rotation.y = Math.sin(t * 0.8) * 0.08;
      apple.position.y = 1.72 + Math.sin(t * 1.8) * 0.06;
      apple.rotation.y = Math.sin(t * 1.2) * 0.2;
      dm(t);
      cam.move(p, [0.6, 1.8, 6.0], [-0.3, 1.6, 4.8], [0, 1.65, 0.2], [0, 1.6, 0.2]);
    };
  },
  meaning(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'sunset', hilly: 2});
    ctx.post.bloom = 0.16;
    add(ctx.G.ball(2.2, ctx.mat('#ffb070', {rough: 0.45, emit: 1.1}), [12, 5, -40], 16));
    const dad = actor(ctx, DAD, 0.3, 0.4, Math.PI, 0);
    const kid = actor(ctx, CHILD, -1.4, 1.0, Math.PI - 0.2, 0);
    kid.scale.setScalar(0.72);
    // dad's arm shields the child
    const dm = dust(ctx, '#ffe0b0', 30);
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      dad.pose({breathe: t, lookY: 0.3, lookX: 0.04, armL: [-1.4 - k * 0.4, 0, 0.5 + k * 0.2, -0.6], armR: [-0.4, 0, -0.2, -0.7]});
      kid.pose({breathe: t + 1, lookY: 0.25, lookX: -0.05, armL: [-0.5, 0, 0.3, -1.1], armR: [-0.5, 0, -0.3, -1.1]});
      dm(t);
      cam.move(p, [0.8, 1.6, 6.8], [-0.6, 1.45, 5.6], [-0.2, 1.15, 0.4], [-0.2, 1.1, 0.4]);
    };
  },
  origin(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 1});
    ctx.post.bloom = 0.2;
    const eye = makeEye(ctx, {x: 0, y: 1.7, z: 0, s: 1.15});
    const apple = makeApple(ctx, {x: 0, y: 1.72, z: 0.85, s: 0.72});
    const dm = dust(ctx, '#ffe6c0', 30);
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      apple.position.x = 0;
      apple.position.y = 1.72 + Math.sin(t * 1.5) * 0.03;
      apple.rotation.y = t * 0.8;
      // the apple sinks toward the center of the eye
      apple.position.z = 0.85 - k * 0.25;
      apple.scale.setScalar(0.72 - k * 0.16);
      dm(t);
      cam.move(p, [1.6, 1.9, 6.4], [-1.2, 1.7, 5.6], [0, 1.65, 0.2], [0, 1.62, 0.2]);
    };
  },
  keep(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'day', hilly: 2});
    ctx.post.bloom = 0.16;
    add(ctx.G.ball(2.0, ctx.mat('#fff0c0', {rough: 0.45, emit: 1.05}), [-11, 11, -40], 16));
    const mom = actor(ctx, MOM, -0.5, 0.4, Math.PI - 0.15, 0);
    const kid = actor(ctx, CHILD, 0.8, 0.4, Math.PI + 0.15, 0);
    kid.scale.setScalar(0.7);
    // mom holds the child's hand
    const dm = dust(ctx, '#fff0c0', 32);
    const gold = ctx.particles({count: 36, area: [5, 2.6, 2], center: [0.1, 1.2, 0.4], velocity: [0.06, 0.28, 0], color: '#ffe9a0', size: 0.03, opacity: 0.55, additive: true});
    return (t, p) => {
      mom.pose({breathe: t, lookY: 0.35, lookX: 0.08, armR: [-1.2, 0, -0.15, -0.9], armL: [-0.4, 0, 0.25, -0.8]});
      kid.pose({breathe: t + 1, lookY: -0.25, lookX: -0.15, armL: [-1.2, 0, 0.15, -0.9], armR: [-0.5, 0, -0.3, -0.8]});
      const walk = Math.sin(t * 1.6) * 0.02;
      mom.position.x = -0.5 + walk; kid.position.x = 0.8 + walk;
      dm(t); gold(t);
      cam.move(p, [0.6, 1.5, 6.6], [-0.5, 1.35, 5.4], [0.1, 1.15, 0.4], [0.1, 1.1, 0.4]);
    };
  },
  twist(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'day', hilly: 1});
    ctx.post.bloom = 0.22;
    const eye = makeEye(ctx, {x: 0, y: 1.8, z: -0.2, s: 1.25});
    const apple = makeApple(ctx, {x: 0, y: 1.82, z: 0.7, s: 0.8});
    const dad = actor(ctx, DAD, -2.4, 1.0, Math.PI - 0.4, 0);
    const kid = actor(ctx, CHILD, 2.4, 1.0, Math.PI + 0.4, 0);
    kid.scale.setScalar(0.7);
    const gold = ctx.particles({count: 44, area: [6, 3, 3], center: [0, 1.7, 0.4], velocity: [0.06, 0.3, 0], color: '#ffe9a0', size: 0.032, opacity: 0.6, additive: true});
    const dm = dust(ctx, '#fff0c0', 26);
    return (t, p) => {
      apple.rotation.y = t * 1.1 + Math.sin(t * 0.9) * 0.2;
      apple.position.y = 1.82 + Math.sin(t * 1.7) * 0.05;
      eye.rotation.y = Math.sin(t * 0.7) * 0.1;
      dad.pose({breathe: t, lookY: 0.4, lookX: -0.1, armL: [-0.5, 0, 0.35, -0.9], armR: [1.3 + Math.sin(t * 1.6) * 0.1, 0, -0.4, -0.7]});
      kid.pose({breathe: t + 1, lookY: -0.4, lookX: -0.12, armL: [-0.5, 0, 0.3, -0.7]});
      gold(t); dm(t);
      cam.move(p, [0.5, 1.9, 7.8], [-0.4, 1.6, 6.4], [0, 1.65, 0.2], [0, 1.62, 0.2]);
    };
  },
  turn(ctx) {
    const {cam, add} = ctx;
    const loc = ctx.LOC.plains({light: 'sunset', hilly: 2});
    ctx.post.bloom = 0.16;
    add(ctx.G.ball(2.2, ctx.mat('#ff9a5a', {rough: 0.45, emit: 1.1}), [12, 5, -40], 16));
    const dad = actor(ctx, DAD, 0, 0.4, Math.PI, 0);
    const kid = actor(ctx, CHILD, 1.4, 0.7, Math.PI - 0.15, 0);
    kid.scale.setScalar(0.7);
    const apple = makeApple(ctx, {x: -1.6, y: 1.15, z: 0.8, s: 0.5});
    const dm = dust(ctx, '#ffe0b0', 32);
    return (t, p) => {
      dad.pose({breathe: t, lookY: 0.15, lookX: 0.06, armL: [-1.0, 0, 0.3, -0.9], armR: [-0.4, 0, -0.25, -0.8]});
      kid.pose({breathe: t + 1, lookY: -0.3, lookX: -0.08, armL: [-0.5, 0, 0.3, -0.8]});
      apple.position.y = 1.15 + Math.sin(t * 1.8) * 0.05;
      apple.rotation.y = t * 0.9;
      dm(t);
      cam.move(p, [0.7, 1.55, 6.8], [-0.5, 1.35, 5.6], [0.2, 1.15, 0.4], [0.2, 1.1, 0.4]);
    };
  },
  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE APPLE OF THE EYE', ref: 'PSALM 17:8',
      verse: ['Keep me as the apple of your eye;', 'hide me in the shadow of your wings.'],
      gospel: ['God watches over his people like the one thing he cannot lose.', 'In Jesus he came near to guard us, and he never looks away.'],
      question: ['Who is the apple of your eye?', 'What would you risk to keep them safe?'],
    });
  },
};
