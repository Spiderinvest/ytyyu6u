// HistoryCaps — "The Prison That Broke at Midnight" (Acts 16:26). Retro low-poly night jail, robed figures.
import {actor, revealCard, dust} from '../../three/storykit.js';

const GOLD = '#e3b34a';
const LOOKS = {
  paul: {skin: '#d7a67a', hair: '#2c1d12', hairStyle: 'long', jacket: '#cdb68c', shirt: '#b39b74', pants: '#8a7458', shoes: '#5a4732'},
  silas: {skin: '#c9946c', hair: '#241810', hairStyle: 'long', jacket: '#8a7a9a', shirt: '#7a6a88', pants: '#5a4a62', shoes: '#3a2e36'},
  jailer: {skin: '#d9aa80', hair: '#1a120c', jacket: '#6a3a2a', shirt: '#b09070', pants: '#3a3028', shoes: '#241c16'},
  guard: {skin: '#c08660', hair: '#1a120c', jacket: '#4a4a52', shirt: '#8a8a80', pants: '#3a3a40', shoes: '#22201e'},
  man: {skin: '#d7a67a', hair: '#3a2a1a', jacket: '#6a8aa0', shirt: '#5a7a90', pants: '#4a5a68', shoes: '#2e3a44'},
  woman: {skin: '#d9aa80', hair: '#2a1a10', hairStyle: 'long', jacket: '#8a5a6a', shirt: '#c0a090', pants: '#5a4050', shoes: '#32242c'},
};

function nightJail(ctx, {walls = true, open = 0} = {}) {
  const {LOC, add, G, mat, THREE} = ctx;
  const loc = LOC.plains({light: 'night', hilly: 0, extra: {fog: ['#0c1020', 10, 70]}});
  const stone = mat('#4a4a52', {rough: 0.95});
  if (walls) {
    // back wall with a doorway
    add(G.box(4.2, 4.2, 0.5, stone, [-3.3, 2.1, -2.6]), G.box(4.2, 4.2, 0.5, stone, [3.3, 2.1, -2.6]), G.box(2.4, 1.4, 0.5, stone, [0, 3.5, -2.6]));
    // side walls
    add(G.box(0.5, 4.2, 6.5, stone, [-5.4, 2.1, -0.4]), G.box(0.5, 4.2, 6.5, stone, [5.4, 2.1, -0.4]));
    // floor
    add(G.box(11, 0.12, 9, mat('#3a3836', {rough: 0.9}), [0, 0.03, 0]));
    // open door leaves
    const doorM = mat('#6a4a2a', {rough: 0.8});
    for (const sx of [-1, 1]) {
      const d = new THREE.Group();
      d.add(G.box(0.16, 2.8, 1.9, doorM, [0, 1.5, 0.95]), G.box(0.2, 0.14, 1.9, mat('#2a2622'), [0, 2.2, 0.95]), G.box(0.2, 0.14, 1.9, mat('#2a2622'), [0, 0.8, 0.95]));
      d.position.set(sx * 1.15, 0, -2.5); d.rotation.y = sx * open * 1.15; add(d);
    }
  }
  // two wall torches
  for (const x of [-2.2, 2.2]) {
    add(G.cyl(0.04, 0.05, 1.2, mat('#4a3320'), [x, 1.8, -2.25], 6));
    add(G.ball(0.13, mat('#ffb050', {emit: 2.8}), [x, 2.55, -2.25], 8));
    const L = new THREE.PointLight('#ffb060', 16, 9, 1.7); L.position.set(x, 2.5, -2.1); add(L);
  }
  return loc;
}

function stocks(ctx, x, z, open = 0) {
  const {add, G, mat} = ctx;
  add(G.box(0.9, 0.35, 0.35, mat('#6a4a2a', {rough: 0.85}), [x, 0.2, z]));
  add(G.box(0.9, 0.12, 0.12, mat('#7a5a36', {rough: 0.85}), [x, 0.45 + open * 0.05, z - 0.18]));
}

export const scenes = {
  hook(ctx) {
    const {cam, add, G} = ctx;
    const loc = nightJail(ctx, {open: 0});
    ctx.post.bloom = 0.24;
    const p = actor(ctx, LOOKS.paul, -0.7, 0.4, Math.PI - 0.15);
    const s = actor(ctx, LOOKS.silas, 0.8, 0.4, Math.PI + 0.15);
    stocks(ctx, -1.6, 0.6); stocks(ctx, 1.7, 0.6);
    const dm = dust(ctx, '#9fb0ff', 24);
    return (t, pr) => {
      p.pose({breathe: t * 1.4, lookY: 0.15, lookX: -0.18, armL: [-1.1, 0, 0.25, -1.2], armR: [-1.1, 0, -0.25, -1.2]});
      s.pose({breathe: t * 1.4 + 0.7, lookY: -0.15, lookX: -0.18, armL: [-1.1, 0, 0.25, -1.2], armR: [-1.1, 0, -0.25, -1.2]});
      dm(t);
      cam.move(pr, [-1.4, 1.8, 8.6], [0.6, 1.5, 6.8], [0, 1.35, -0.4], [0, 1.3, -0.4]);
    };
  },
  cell(ctx) {
    const {cam, add} = ctx;
    const loc = nightJail(ctx, {open: 0});
    ctx.post.bloom = 0.22;
    const p = actor(ctx, LOOKS.paul, -1.0, 0.5, Math.PI - 0.3);
    const s = actor(ctx, LOOKS.silas, -1.9, 0.2, Math.PI - 0.5);
    const g = actor(ctx, LOOKS.guard, 3.2, -1.6, 0.4);
    stocks(ctx, -1.4, 0.9); stocks(ctx, -2.2, 0.7);
    const dm = dust(ctx, '#9fb0ff', 24);
    return (t, pr) => {
      p.pose({breathe: t, lookY: 0.2, lookX: 0.14, crouch: 0.16, armL: [-0.4, 0, 0.2, -0.8], armR: [-0.4, 0, -0.2, -0.8]});
      s.pose({breathe: t + 1, lookY: 0.2, lookX: 0.12, crouch: 0.16, armL: [-0.4, 0, 0.2, -0.8], armR: [-0.4, 0, -0.2, -0.8]});
      g.pose({breathe: t * 0.8, lookY: Math.sin(t * 0.7) * 0.3, armL: [-0.3, 0, 0.14, -0.5], armR: [-0.3, 0, -0.14, -0.5]});
      dm(t);
      cam.move(pr, [-0.2, 1.7, 7.4], [0.9, 1.5, 6.0], [-1.2, 0.95, 0.4], [-1.1, 0.9, 0.4]);
    };
  },
  sing(ctx) {
    const {cam, add} = ctx;
    const loc = nightJail(ctx, {open: 0});
    ctx.post.bloom = 0.26;
    const p = actor(ctx, LOOKS.paul, -0.7, 0.3, Math.PI);
    const s = actor(ctx, LOOKS.silas, 0.8, 0.3, Math.PI);
    const other = actor(ctx, LOOKS.man, 2.6, -0.9, Math.PI - 0.7);
    const other2 = actor(ctx, LOOKS.woman, -2.8, -1.0, Math.PI + 0.7);
    stocks(ctx, -1.6, 0.6); stocks(ctx, 1.7, 0.6);
    const dm = dust(ctx, '#ffe0a0', 34);
    const glow = ctx.particles({count: 36, area: [5, 2.4, 2], center: [0, 1.7, 0], velocity: [0.06, 0.28, 0], color: '#ffe2a0', size: 0.03, opacity: 0.6, additive: true});
    return (t, pr) => {
      const sway = Math.sin(t * 2.2);
      p.pose({breathe: t * 1.6, lookY: 0.1, lookX: -0.28, armL: [-1.3 + sway * 0.1, 0, 0.3, -1.1], armR: [-1.3 - sway * 0.1, 0, -0.3, -1.1]});
      s.pose({breathe: t * 1.6 + 0.6, lookY: -0.1, lookX: -0.28, armL: [-1.3 - sway * 0.1, 0, 0.3, -1.1], armR: [-1.3 + sway * 0.1, 0, -0.3, -1.1]});
      other.pose({breathe: t, lookY: 0.3, lookX: -0.05, armL: [-0.3, 0, 0.14, -0.5]});
      other2.pose({breathe: t + 1, lookY: -0.3, lookX: -0.05, armL: [-0.3, 0, 0.14, -0.5]});
      dm(t); glow(t);
      cam.move(pr, [0, 1.9, 8.8], [0, 1.5, 7.2], [0, 1.45, -0.2], [0, 1.4, -0.2]);
    };
  },
  quake(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = nightJail(ctx, {open: 1});
    ctx.post.bloom = 0.3;
    const p = actor(ctx, LOOKS.paul, -0.8, 0.4, Math.PI - 0.1);
    const s = actor(ctx, LOOKS.silas, 0.9, 0.4, Math.PI + 0.1);
    const rocks = [];
    for (let i = 0; i < 9; i++) {
      const r = add(G.box(0.16 + (i % 3) * 0.08, 0.12, 0.14, mat('#5a5a60'), [0, 0, 0]));
      rocks.push(r);
    }
    // loose chains
    const chains = [];
    for (let i = 0; i < 3; i++) {
      const c = add(G.box(0.09, 0.36 + i * 0.06, 0.05, mat('#8a8f96', {metal: 0.8, rough: 0.35}), [0, 0.3, -2.0]));
      chains.push(c);
    }
    const dm = dust(ctx, '#cfd6ff', 40);
    return (t, pr) => {
      const shake = Math.sin(t * 22) * 0.045 * (1 - pr * 0.5);
      p.pose({breathe: t * 1.5, lookX: -0.25, lookY: 0.1, armL: [-1.9 + Math.sin(t * 4) * 0.1, 0, 0.3, -0.5], armR: [-1.9, 0, -0.3, -0.5]});
      s.pose({breathe: t * 1.5 + 0.5, lookX: -0.25, lookY: -0.1, armL: [-1.9, 0, 0.3, -0.5], armR: [-1.9, 0, -0.3, -0.5]});
      rocks.forEach((r, i) => {
        const k = ctx.smooth(0.05 + i * 0.03, 0.7, pr);
        r.position.set(-3.4 + i * 0.82 + shake, 3.4 - k * 3.0 + Math.abs(Math.sin(i)) * 0.2, -1.2 + (i % 2) * 0.4);
        r.rotation.z = k * (i % 3 - 1) * 1.4;
      });
      chains.forEach((c, i) => { c.position.set(-1.6 + i * 0.5, 1.1 - ctx.smooth(0, 1, pr) * 0.8 + Math.sin(t * 9 + i) * 0.05, -1.9 + i * 0.1); c.rotation.z = 0.5 + i * 0.3 + Math.sin(t * 8 + i) * 0.2; });
      cam.move(pr, [0.3 + shake * 2, 1.9, 8.2], [-0.3 + shake * 2, 1.5, 6.6], [0, 1.5, -0.6], [0, 1.4, -0.6]);
      dm(t);
    };
  },
  jailer(ctx) {
    const {cam, add, G} = ctx;
    const loc = nightJail(ctx, {open: 1});
    ctx.post.bloom = 0.24;
    const j = actor(ctx, LOOKS.jailer, 1.4, 0.6, Math.PI + 0.35);
    add(ctx.G.box(0.08, 0.9, 0.05, ctx.mat('#c8ccd2', {metal: 0.9, rough: 0.25, emit: 0.15}), [2.0, 1.25, 0.9])).rotation.z = 0.45;
    const dark = actor(ctx, LOOKS.man, -2.2, -1.4, 0.4);
    const dm = dust(ctx, '#9fb0ff', 26);
    return (t, pr) => {
      const k = ctx.smooth(0, 1, pr);
      j.pose({breathe: t * 1.8, lookY: 0.3, lookX: 0.1, armR: [-1.6 + Math.sin(t * 2) * 0.08, 0, -0.4, -0.7], armL: [-0.5, 0, 0.2, -0.7], crouch: 0.12});
      j.position.x = 1.4 + k * 0.5;
      dark.pose({breathe: t, lookY: 0.2, armL: [-0.3, 0, 0.14, -0.5]});
      dark.position.x = -2.2 - k * 1.6;
      dm(t);
      cam.move(pr, [2.4, 1.8, 7.4], [1.0, 1.55, 6.2], [1.0, 1.35, 0.2], [0.9, 1.3, 0.2]);
    };
  },
  shout(ctx) {
    const {cam, add} = ctx;
    const loc = nightJail(ctx, {open: 1});
    ctx.post.bloom = 0.24;
    const p = actor(ctx, LOOKS.paul, -1.0, 0.1, Math.PI - 0.1);
    const s = actor(ctx, LOOKS.silas, -0.1, 0.1, Math.PI);
    const j = actor(ctx, LOOKS.jailer, 2.1, 0.6, Math.PI + 0.5);
    const dm = dust(ctx, '#9fb0ff', 26);
    return (t, pr) => {
      p.pose({breathe: t * 1.5, lookY: 0.25, lookX: -0.08, armR: [2.3 + Math.sin(t * 3) * 0.14, 0, -0.5, -0.3], armL: [-0.4, 0, 0.2, -0.6]});
      s.pose({breathe: t * 1.5 + 0.5, lookY: 0.2, lookX: -0.08, armL: [-0.4, 0, 0.2, -0.6], armR: [-0.4, 0, -0.2, -0.6]});
      j.pose({breathe: t * 1.7, lookY: -0.3, lookX: 0.05, armR: [-1.7 + Math.sin(t * 2) * 0.08, 0, -0.45, -0.8], armL: [-0.4, 0, 0.2, -0.6]});
      dm(t);
      cam.move(pr, [-1.8, 1.8, 6.4], [-0.4, 1.6, 5.4], [0.4, 1.5, 0.2], [0.4, 1.45, 0.2]);
    };
  },
  ask(ctx) {
    const {cam, add, G, mat, THREE} = ctx;
    const loc = nightJail(ctx, {open: 1});
    ctx.post.bloom = 0.28;
    const j = actor(ctx, LOOKS.jailer, 0.6, 0.2, Math.PI);
    const p = actor(ctx, LOOKS.paul, -1.6, 0.3, Math.PI - 0.55);
    const s = actor(ctx, LOOKS.silas, 1.9, 0.1, Math.PI + 0.5);
    const torch = add(G.cyl(0.05, 0.06, 0.9, mat('#5a4028'), [-0.9, 0.7, 1.0], 6));
    add(G.ball(0.16, mat('#ffcf70', {emit: 3.2}), [-0.9, 1.25, 1.0], 10));
    const L = new THREE.PointLight('#ffc060', 24, 10, 1.6); L.position.set(-0.9, 1.3, 1.0); add(L);
    const dm = dust(ctx, '#ffe0a0', 30);
    return (t, pr) => {
      const kneel = ctx.smooth(0.2, 0.85, pr);
      j.pose({breathe: t * 1.8, lookX: -0.25, lookY: Math.sin(t * 0.9) * 0.15, armL: [-0.9, 0, 0.35, -1.1], armR: [-0.9, 0, -0.35, -1.1], crouch: kneel * 0.75});
      j.position.y = 0;
      j.rotation.x = kneel * 0.35;
      p.pose({breathe: t, lookY: 0.25, lookX: 0.05, armL: [-0.4, 0, 0.2, -0.6], armR: [-0.7, 0, -0.2, -0.9]});
      s.pose({breathe: t + 1, lookY: -0.25, lookX: 0.05, armL: [-0.7, 0, 0.2, -0.9], armR: [-0.4, 0, -0.2, -0.6]});
      dm(t);
      cam.move(pr, [0.4, 1.7, 7.2], [-0.4, 1.35, 5.8], [0.3, 1.15, 0.3], [0.2, 0.95, 0.3]);
    };
  },
  answer(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = LOCnight(ctx);
    ctx.post.bloom = 0.24;
    function LOCnight(c) { return c.LOC.plains({light: 'night', hilly: 0, extra: {fog: ['#0c1020', 10, 70]}}); }
    // wash basin and family
    add(G.cyl(0.5, 0.38, 0.35, mat('#8a7a6a', {rough: 0.8}), [0.2, 0.18, 1.1], 12));
    const w = add(G.plane(0.8, 0.8, mat('#5fa8c8', {rough: 0.2, metal: 0.3}), [0.2, 0.36, 1.1])); w.rotation.x = -Math.PI / 2;
    const p = actor(ctx, LOOKS.paul, -1.2, 0.2, Math.PI - 0.3);
    const s = actor(ctx, LOOKS.silas, 1.9, 0.3, Math.PI + 0.35);
    const j = actor(ctx, LOOKS.jailer, 0.5, 0.1, Math.PI + 0.15);
    const fam1 = actor(ctx, LOOKS.woman, 2.9, 1.3, Math.PI - 0.2);
    const fam2 = actor(ctx, LOOKS.man, -2.9, 1.4, Math.PI + 0.2);
    const glow = ctx.particles({count: 44, area: [6, 3, 3], center: [0, 1.6, 0.4], velocity: [0.06, 0.3, 0], color: '#ffe2a0', size: 0.032, opacity: 0.6, additive: true});
    const dm = dust(ctx, '#ffe0a0', 26);
    return (t, pr) => {
      p.pose({breathe: t, lookY: 0.15, armL: [-0.7, 0, 0.3, -1.0], armR: [-1.0 + Math.sin(t * 1.8) * 0.15, 0, -0.2, -0.8]});
      s.pose({breathe: t + 1, lookY: -0.1, armR: [-0.7, 0, -0.3, -1.0], armL: [-0.4, 0, 0.2, -0.6]});
      j.pose({breathe: t * 1.3, lookY: 0.1, lookX: 0.1, armL: [-0.8, 0, 0.25, -1.0], armR: [-0.8, 0, -0.25, -1.0]});
      fam1.pose({breathe: t + 2, lookY: 0.25, armL: [-0.8, 0, 0.25, -1.1], armR: [-0.8, 0, -0.25, -1.1]});
      fam2.pose({breathe: t + 3, lookY: -0.25, armL: [-0.8, 0, 0.25, -1.1], armR: [-0.8, 0, -0.25, -1.1]});
      glow(t); dm(t);
      cam.move(pr, [0, 2.0, 8.8], [0, 1.6, 7.0], [0, 1.35, 0.4], [0, 1.3, 0.4]);
    };
  },
  turn(ctx) {
    const {cam, add, G, mat} = ctx;
    const loc = ctx.LOC.plains({light: 'dusk', hilly: 2});
    ctx.post.bloom = 0.2;
    add(G.ball(2.2, mat('#ffd0a0', {rough: 0.45, emit: 1.1}), [12, 5, -40], 16));
    // ruined wall behind them
    add(G.box(3.0, 2.2, 0.5, mat('#5a5a60'), [-2.6, 1.1, -2.4]), G.box(2.4, 1.4, 0.5, mat('#5a5a60'), [-2.9, 0.7, -2.4]));
    const p = actor(ctx, LOOKS.paul, -0.6, 0.4, Math.PI - 0.15);
    const s = actor(ctx, LOOKS.silas, 0.7, 0.4, Math.PI + 0.15);
    const j = actor(ctx, LOOKS.jailer, 2.4, 0.2, Math.PI + 0.3);
    const dm = dust(ctx, '#ffe0a0', 34);
    return (t, pr) => {
      const k = ctx.smooth(0, 1, pr);
      p.position.x = -0.6 - k * 0.5; s.position.x = 0.7 + k * 0.4;
      p.pose({breathe: t, lookY: 0.25, armL: [0.4 + Math.sin(t * 1.8) * 0.2, 0, 0.7, -0.6], armR: [-0.3, 0, -0.2, -0.5]});
      s.pose({breathe: t + 1, lookY: -0.25, armR: [0.4 + Math.sin(t * 1.8 + 1) * 0.2, 0, -0.7, -0.6], armL: [-0.3, 0, 0.2, -0.5]});
      j.pose({breathe: t + 2, lookY: -0.3, armL: [1.6 + Math.sin(t * 2) * 0.15, 0, 0.6, -0.5], armR: [-0.4, 0, -0.2, -0.5]});
      dm(t);
      cam.move(pr, [0.8, 1.55, 8.0], [-0.3, 1.35, 6.4], [0.2, 1.25, 0.2], [0.2, 1.2, 0.2]);
    };
  },
  reveal(ctx) {
    return revealCard(ctx, {
      bg: '#0a0c12', accent: GOLD,
      story: 'THE JAIL THAT SHOOK AT MIDNIGHT', ref: 'ACTS 16:26',
      verse: ['Suddenly there was a violent earthquake...', "the prison doors flew open, and everyone's chains came loose."],
      gospel: ['God has not forgotten you. He hears even a song sung in chains.', 'Turn to Jesus: he saves, forgives and sets people free.'],
      question: ['Would you still sing at midnight?', 'What is holding you in chains right now?'],
    });
  },
};
