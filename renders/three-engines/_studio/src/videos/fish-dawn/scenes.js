// Sticklabs — "What If You Fished All Night and Caught Nothing?" (Luke 5:6). 3D stick figures, lake at dawn.
import {makeStick, poseStick, revealCard, dust} from '../../three/storykit.js';

const GOLD = '#e3b34a';
const TUNIC = ['#3a4a5a', '#4a3a3a'];

function lake(ctx, {light = 'day', sun = true} = {}) {
  const {LOC, add, G, mat, r} = ctx;
  // still water plane with a far shore
  ctx.setLight ? null : null;
  const loc = LOC.plains({light, hilly: 2, extra: {sky: {horizon: '#ffd9a0', top: '#3f6fb8', clouds: 0.25}}});
  const water = add(G.plane(150, 90, mat('#2a6a8a', {rough: 0.15, metal: 0.35}), [0, -0.08, -38]));
  water.rotation.x = -Math.PI / 2;
  const shore = add(G.box(14, 0.1, 7, mat('#d8c090', {rough: 0.95}), [0, 0.02, 1.5]));
  for (let i = 0; i < 5; i++) {
    const x = -7 + i * 3.4 + r.range(-0.8, 0.8);
    const tr = add(ctx.P.tree({kind: 'oak', h: r.range(2.6, 4.2)})); tr.position.set(x, 0, -4.5 - r() * 3);
  }
  return loc;
}

function boat(ctx, {x = 0, z = 0, c = '#7d4b2a'} = {}) {
  const g = ctx.add(ctx.P.boat({c})); g.position.set(x, 0, z); return g;
}

function net(ctx, x, z, c = '#c8b88a') {
  const {add, G, mat} = ctx;
  const {THREE} = ctx; const n = new THREE.Group();
  n.add(G.box(0.9, 0.05, 0.5, mat(c, {rough: 0.9}), [0, 0.55, 0]));
  add(n); n.position.set(x, 0, z); return n;
}

export const scenes = {
  hook(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = lake(ctx, {light: 'dusk'});
    ctx.post.bloom = 0.18;
    add(G.ball(2.2, mat('#ffb070', {rough: 0.45, emit: 1.15}), [-10, 6, -40], 16));
    const b = boat(ctx, {x: 0, z: 0.4});
    const a = makeStick(ctx, {body: TUNIC[0]}); a.position.set(-0.7, 0.38, 0.9); a.rotation.y = Math.PI - 0.2;
    const c = makeStick(ctx, {body: TUNIC[1]}); c.position.set(1.0, 0.38, 1.0); c.rotation.y = Math.PI + 0.25;
    const empty = net(ctx, 0.1, 0.5);
    const dm = dust(ctx, '#f0e0b0', 30);
    return (t, p) => {
      empty.position.set(-1.6, 0.35 + Math.sin(t * 2) * 0.02, 0.1);
      poseStick(a, t, {lookY: 0.2, lookX: 0.14, armL: 0.9 + Math.sin(t * 1.5) * 0.1, armR: 0.5});
      poseStick(c, t + 1, {lookY: -0.2, lookX: 0.14, armL: 0.5, armR: 0.9 + Math.sin(t * 1.5 + 1) * 0.1});
      a.position.y = 0.38 + Math.sin(t * 1.3) * 0.05; c.position.y = 0.38 + Math.sin(t * 1.3 + 0.8) * 0.05;
      dm(t);
      cam.move(p, [1.4, 2.2, 8.8], [0.4, 1.9, 7.2], [0, 1.5, 0.2], [0, 1.45, 0.2]);
    };
  },

  dawn(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = lake(ctx, {light: 'dusk'});
    ctx.post.bloom = 0.18;
    add(G.ball(2.4, mat('#ffb070', {rough: 0.45, emit: 1.15}), [-13, 5.5, -40], 16));
    const b = boat(ctx, {x: -0.6, z: 0.5});
    const a = makeStick(ctx, {body: TUNIC[0]}); a.position.set(-1.2, 0.38, 1.0); a.rotation.y = Math.PI - 0.25;
    const c = makeStick(ctx, {body: TUNIC[1]}); c.position.set(0.4, 0.38, 1.0); c.rotation.y = Math.PI + 0.2;
    const n = net(ctx, -0.4, 0.4);
    const dm = dust(ctx, '#f0e0b0', 28);
    return (t, p) => {
      n.position.set(-0.4 + Math.sin(t * 1.4) * 0.15, 0.35, 0.3);
      poseStick(a, t, {lookY: 0.1, lookX: 0.16, armL: 1.0 + Math.sin(t * 2.2) * 0.22, armR: 0.8});
      poseStick(c, t + 1, {lookY: -0.1, lookX: 0.16, armL: 0.8, armR: 1.0 + Math.sin(t * 2.2 + 0.6) * 0.22});
      a.position.y = 0.38 + Math.sin(t * 1.3) * 0.04; c.position.y = 0.38 + Math.sin(t * 1.3 + 1) * 0.04;
      dm(t);
      cam.move(p, [-1.5, 2.0, 8.0], [1.0, 1.7, 6.8], [-0.3, 1.4, 0.2], [-0.2, 1.35, 0.2]);
    };
  },

  ask(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = lake(ctx, {light: 'day'});
    ctx.post.bloom = 0.15;
    const b = boat(ctx, {x: 0.4, z: 0.5});
    const teacher = makeStick(ctx, {body: '#e8e2d2', head: '#ffe27a'}); teacher.position.set(0.2, 0.5, 0.6); teacher.rotation.y = Math.PI;
    const crowd = [];
    for (let i = 0; i < 4; i++) {
      const s = makeStick(ctx, {body: ['#4a3a5a', '#3a4a5a', '#5a3a3a', '#3a5a4a'][i]});
      s.position.set(-2.8 + i * 1.9, 0, 2.6 + (i % 2) * 0.5); s.rotation.y = Math.PI;
      crowd.push(s);
    }
    const a = makeStick(ctx, {body: TUNIC[0]}); a.position.set(-1.0, 0.0, 2.2); a.rotation.y = 0.5;
    const dm = dust(ctx, '#f0e0b0', 30);
    return (t, p) => {
      poseStick(teacher, t, {lookY: Math.sin(t * 0.9) * 0.25, armL: 1.7 + Math.sin(t * 2) * 0.15, armR: 1.7 + Math.sin(t * 2 + 1) * 0.15});
      crowd.forEach((s, i) => poseStick(s, t + i, {lookY: Math.sin(t * 0.7 + i) * 0.1, armL: 0.35, armR: 0.35}));
      poseStick(a, t + 1, {lookY: 0.2, armR: 1.4 + Math.sin(t * 1.6) * 0.1});
      dm(t);
      cam.move(p, [-2.4, 2.3, 9.0], [0.4, 2.0, 7.2], [0, 1.3, 0.8], [0, 1.3, 0.7]);
    };
  },

  doubt(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = lake(ctx, {light: 'day'});
    ctx.post.bloom = 0.15;
    const b = boat(ctx, {x: 0, z: 0.4});
    const a = makeStick(ctx, {body: TUNIC[0]}); a.position.set(-0.6, 0.38, 0.9); a.rotation.y = Math.PI - 0.2;
    const c = makeStick(ctx, {body: TUNIC[1]}); c.position.set(0.9, 0.38, 0.9); c.rotation.y = Math.PI + 0.2;
    const n = net(ctx, 0.2, -0.2);
    const dm = dust(ctx, '#f0e0b0', 26);
    return (t, p) => {
      poseStick(a, t, {lookY: 0.25, lookX: 0.05, armL: 1.3 + Math.sin(t * 2.4) * 0.25, armR: 0.4});
      poseStick(c, t + 1, {lookY: -0.15, lookX: 0.08, armR: 1.0 + Math.sin(t * 1.8) * 0.12, armL: 0.4});
      n.position.set(0.1 + ctx.smooth(0, 1, p) * 0.6, 0.3 - ctx.smooth(0, 1, p) * 0.1, -0.3);
      a.position.y = 0.38 + Math.sin(t * 1.3) * 0.04; c.position.y = 0.38 + Math.sin(t * 1.3 + 1) * 0.04;
      dm(t);
      cam.move(p, [1.2, 1.75, 6.4], [0.3, 1.65, 5.6], [0.1, 1.45, 0.2], [0.1, 1.4, 0.2]);
    };
  },

  catch(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = lake(ctx, {light: 'day'});
    ctx.post.bloom = 0.2;
    const b = boat(ctx, {x: -1.0, z: 0.5});
    const b2 = boat(ctx, {x: 2.6, z: -1.6, c: '#6a4526'}); b2.rotation.y = -0.5;
    const a = makeStick(ctx, {body: TUNIC[0]}); a.position.set(-1.6, 0.38, 1.0); a.rotation.y = Math.PI - 0.3;
    const c = makeStick(ctx, {body: TUNIC[1]}); c.position.set(-0.3, 0.38, 1.0); c.rotation.y = Math.PI + 0.2;
    const f = makeStick(ctx, {body: '#5a4a2a'}); f.position.set(2.4, 0.38, -1.2); f.rotation.y = 0.4;
    const fish = [];
    for (let i = 0; i < 12; i++) {
      const m = add(G.ball(0.09, mat(['#9ac8d8', '#d8d0b0', '#e8a060'][i % 3], {rough: 0.35, metal: 0.2, emit: 0.1}), [0, 0, 0], 8));
      m.scale.set(1.5, 0.7, 0.6); fish.push(m);
    }
    const splash = ctx.particles({count: 50, area: [3, 1.6, 2], center: [-1.0, 0.4, 0.2], velocity: [0.2, 0.8, 0], color: '#dff4ff', size: 0.05, opacity: 0.7, additive: true});
    const dm = dust(ctx, '#f0e0b0', 24);
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      a.pose && null;
      poseStick(a, t, {lookY: 0.2, armL: 1.5 + Math.sin(t * 5) * 0.35, armR: 1.5 + Math.sin(t * 5 + 1) * 0.35, legL: 0.2, legR: 0.2});
      poseStick(c, t + 1, {lookY: -0.1, armL: 1.4 + Math.sin(t * 5 + 0.6) * 0.35, armR: 1.4 + Math.sin(t * 5 + 1.4) * 0.35, legL: 0.2, legR: 0.2});
      poseStick(f, t + 2, {lookY: 0.2, armL: 1.9 + Math.sin(t * 4) * 0.3, armR: 1.9 + Math.sin(t * 4 + 1) * 0.3});
      fish.forEach((m, i) => {
        const u = ctx.smooth(i / 14, i / 14 + 0.45, p);
        const ang = i * 1.9 + t * 1.2;
        m.position.set(-1.0 + Math.cos(ang) * (0.5 + (i % 4) * 0.18), 0.42 + Math.abs(Math.sin(ang)) * (0.3 + u * 0.7), 0.15 + Math.sin(ang * 0.8) * 0.35);
        m.visible = p > i * 0.045;
      });
      splash(t); dm(t);
      cam.move(p, [-2.6, 1.9, 6.6], [-0.2, 1.65, 5.4], [-0.7, 1.15, 0.2], [-0.5, 1.15, 0.2]);
    };
  },

  sink(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = lake(ctx, {light: 'day'});
    ctx.post.bloom = 0.18;
    const b = boat(ctx, {x: 0, z: 0.4}); b.position.y = -0.08;
    const b2 = boat(ctx, {x: 2.2, z: -0.8, c: '#6a4526'}); b2.position.y = -0.16; b2.rotation.y = -0.25;
    const a = makeStick(ctx, {body: TUNIC[0]}); a.position.set(-0.5, 0.3, 0.8); a.rotation.y = Math.PI - 0.2;
    const c = makeStick(ctx, {body: TUNIC[1]}); c.position.set(0.6, 0.3, 0.8); c.rotation.y = Math.PI + 0.2;
    const f = makeStick(ctx, {body: '#5a4a2a'}); f.position.set(2.3, 0.22, -0.5); f.rotation.y = Math.PI - 0.3;
    const n1 = net(ctx, 1.0, 0.5); n1.position.y = 0.55;
    const dm = dust(ctx, '#f0e0b0', 26);
    const gold = ctx.particles({count: 40, area: [4, 2.4, 2], center: [0.4, 1.0, 0.3], velocity: [0.08, 0.3, 0], color: '#ffe9a0', size: 0.032, opacity: 0.55, additive: true});
    return (t, p) => {
      const k = ctx.smooth(0.55, 1, p);
      const sinkA = Math.sin(t * 1.4) * 0.015;
      b.position.y = -0.08 - sinkA; b2.position.y = -0.16 - sinkA * 1.4;
      a.position.y = 0.3 + sinkA; c.position.y = 0.3 + sinkA; f.position.y = 0.22 + sinkA;
      poseStick(a, t, {lookY: 0.25, lookX: 0.18, armL: 0.6, armR: 0.6});
      poseStick(c, t + 1, {lookY: -0.2, lookX: 0.18, armL: 0.6, armR: 0.6});
      // the far brother drops to his knees
      poseStick(f, t + 2, {lookX: 0.2, armL: 0.4, armR: 0.4, legL: -0.8 * k, legR: -0.8 * k, lift: -0.1 * k});
      f.rotation.x = 0.35 * k;
      n1.position.y = 0.55 + Math.sin(t * 1.6) * 0.03;
      dm(t); gold(t);
      cam.move(p, [0.6, 2.0, 7.0], [-0.4, 1.65, 5.6], [0.3, 1.2, 0.2], [0.3, 1.1, 0.2]);
    };
  },

  call(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = lake(ctx, {light: 'day'});
    ctx.post.bloom = 0.2;
    add(G.ball(2.1, mat('#fff0b0', {rough: 0.4, emit: 1.05}), [10, 10, -40], 16));
    const b = boat(ctx, {x: -0.4, z: 0.2});
    const teacher = makeStick(ctx, {body: '#e8e2d2', head: '#ffe27a'}); teacher.position.set(-2.0, 0.15, 1.6); teacher.rotation.y = Math.PI - 0.5;
    const a = makeStick(ctx, {body: TUNIC[0]}); a.position.set(-0.2, 0.4, 0.9); a.rotation.y = Math.PI - 0.15;
    const c = makeStick(ctx, {body: TUNIC[1]}); c.position.set(1.1, 0.4, 0.9); c.rotation.y = Math.PI + 0.2;
    const dm = dust(ctx, '#f0e0b0', 30);
    const gold = ctx.particles({count: 42, area: [5, 2.6, 2], center: [0, 1.4, 0.3], velocity: [0.06, 0.3, 0], color: '#ffe9a0', size: 0.032, opacity: 0.55, additive: true});
    return (t, p) => {
      const k = ctx.smooth(0, 1, p);
      poseStick(teacher, t, {lookY: 0.3, armL: 1.6 + Math.sin(t * 1.8) * 0.12, armR: 1.6 + Math.sin(t * 1.8 + 0.8) * 0.12});
      a.position.y = 0.4 + Math.sin(t * 1.3) * 0.04; c.position.y = 0.4 + Math.sin(t * 1.3 + 0.8) * 0.04;
      poseStick(a, t, {lookY: -0.35, lookX: 0.1, armL: 0.4, armR: 0.4, legL: -0.7 * k, legR: -0.7 * k, lift: -0.08 * k});
      poseStick(c, t + 1, {lookY: -0.35, lookX: 0.1, armL: 1.2 + Math.sin(t * 2) * 0.12, armR: 0.4});
      a.rotation.x = 0.3 * k;
      dm(t); gold(t);
      cam.move(p, [1.2, 2.1, 8.2], [-0.4, 1.7, 6.6], [-0.4, 1.35, 0.6], [-0.4, 1.3, 0.5]);
    };
  },

  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE CATCH AT DAWN', ref: 'LUKE 5:6',
      verse: ['They cast their nets and caught such a large number', 'of fish that their nets began to break.'],
      gospel: ['Jesus calls ordinary people to follow him.', 'He still meets people at their lowest, empty morning.'],
      question: ['Would you let the nets down one more time?', 'Or would you call it luck?'],
    });
  },
};
