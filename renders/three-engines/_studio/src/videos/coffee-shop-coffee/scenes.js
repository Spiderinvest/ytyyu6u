import * as THREE from 'three';

function makeCup(ctx, {ceramic = '#f3eee4', coffee = '#3a2118', sleeve = null} = {}) {
  const {G, mat, add} = ctx;
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.34, 0.82, 32), mat(ceramic, {rough: 0.28, coat: 0.35}));
  body.position.y = 0.43;
  group.add(body);
  const surface = new THREE.Mesh(new THREE.CircleGeometry(0.395, 32), mat(coffee, {rough: 0.22}));
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = 0.846;
  group.add(surface);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.075, 12, 28), mat(ceramic, {rough: 0.28, coat: 0.35}));
  handle.position.set(0.42, 0.48, 0);
  group.add(handle);
  if (sleeve) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.36, 0.32, 32, 1, true), mat(sleeve, {rough: 0.9}));
    band.position.y = 0.38;
    group.add(band);
  }
  add(group);
  return group;
}

function table(ctx, {x = 0, z = 0, width = 4.4, depth = 2.2, color = '#795238'} = {}) {
  const {G, mat, add} = ctx;
  const g = new THREE.Group();
  g.add(G.box(width, 0.16, depth, mat(color, {rough: 0.65}), [0, 0.86, 0]));
  for (const dx of [-width * 0.42, width * 0.42]) {
    for (const dz of [-depth * 0.38, depth * 0.38]) g.add(G.box(0.13, 0.82, 0.13, mat('#40332b'), [dx, 0.41, dz]));
  }
  g.position.set(x, 0, z);
  add(g);
  return g;
}

function beanPile(ctx, x, z, count = 24) {
  const {G, mat, add, r} = ctx;
  const group = new THREE.Group();
  const beanMat = mat('#56301d', {rough: 0.58});
  for (let i = 0; i < count; i++) {
    const bean = G.ball(r.range(0.07, 0.12), beanMat, [r.range(-0.65, 0.65), r.range(0.03, 0.18), r.range(-0.48, 0.48)], 9);
    bean.scale.set(1.25, 0.62, 0.78);
    bean.rotation.y = r.range(-Math.PI, Math.PI);
    group.add(bean);
  }
  group.position.set(x, 0.98, z);
  add(group);
  return group;
}

function steam(ctx, center = [0, 1.9, 0]) {
  return ctx.particles({count: 24, area: [0.35, 0.9, 0.35], center, velocity: [0.025, 0.22, 0], color: '#fff7e8', size: 0.018, streak: 0.025, opacity: 0.22});
}

function cafeRoom(ctx) {
  const {LOC, G, mat, tex, add} = ctx;
  LOC.room({w: 12, d: 16, h: 5, lights: 3, lightColor: '#ffdbad', lightPower: 17, floor: tex.planks('#8a6546', '#4c382b'), wall: tex.wallpaper('#d8c8aa', '#c2ae8d')});
  add(G.box(10, 1.45, 1.5, mat('#49352a', {rough: 0.55}), [0, 0.73, -5.2]));
  add(G.box(10.1, 0.12, 1.6, mat('#c69b69', {rough: 0.35}), [0, 1.5, -5.2]));
  for (const x of [-3.6, 0, 3.6]) {
    const sign = add(G.box(2.1, 1.25, 0.12, mat('#28332f'), [x, 3.45, -7.82]));
    sign.rotation.y = Math.PI;
  }
  table(ctx, {x: 0, z: 1.2, width: 4.4, depth: 2.2, color: '#795238'});
}

function homeRoom(ctx) {
  const {LOC, G, mat, tex, add} = ctx;
  LOC.room({w: 12, d: 16, h: 5, lights: 2, lightColor: '#fff0d8', lightPower: 8, floor: tex.tiles('#9a8d7a', '#817461', 4), wall: tex.wallpaper('#b9b7ad', '#a6a397')});
  add(G.box(7, 1.2, 1.5, mat('#8a6546'), [0, 0.6, -4.8]));
  add(G.box(7.1, 0.1, 1.6, mat('#d5c4a7'), [0, 1.25, -4.8]));
  add(G.box(1.4, 1.5, 0.12, mat('#52616a'), [-3.8, 2.8, -7.82]));
  table(ctx, {x: 0, z: 1.0, width: 3.8, depth: 2.0, color: '#8b6b4b'});
}

export const scenes = {
  cafe(ctx) {
    cafeRoom(ctx);
    const cup = makeCup(ctx, {ceramic: '#f4eee2'});
    cup.position.set(0.05, 0.94, 1.1);
    const beans = beanPile(ctx, -1.35, 1.05, 16);
    const rise = steam(ctx, [0.05, 2.15, 1.1]);
    const {cam, G, mat, add} = ctx;
    add(G.box(0.9, 0.06, 0.9, mat('#d7c3a1'), [1.25, 0.99, 1.05]));
    return (t, p) => {
      cup.rotation.y = Math.sin(t * 0.6) * 0.06;
      beans.rotation.y = t * 0.05;
      rise(t);
      cam.move(p, [3.7, 3.6, 8.4], [2.5, 2.6, 6.5], [0, 1.3, 0], [0, 1.1, 0]);
    };
  },

  home(ctx) {
    homeRoom(ctx);
    const cup = makeCup(ctx, {ceramic: '#e5e0d6'});
    cup.position.set(-0.15, 0.94, 0.9);
    const rise = steam(ctx, [-0.15, 2.1, 0.9]);
    const {cam, G, mat, add} = ctx;
    add(G.box(0.5, 0.04, 0.5, mat('#b7a48a'), [1.2, 0.99, 0.95]));
    const phone = add(G.box(0.32, 0.025, 0.62, mat('#242a31', {metal: 0.25}), [1.25, 1.04, 1.05]));
    phone.rotation.y = 0.3;
    return (t, p) => {
      rise(t);
      cup.rotation.z = Math.sin(t * 1.5) * 0.012;
      cam.move(p, [3.3, 3.4, 7.6], [2.3, 2.8, 6.2], [0, 1.2, 0], [0, 1.0, 0]);
    };
  },

  beans(ctx) {
    const {LOC, G, mat, add, cam} = ctx;
    LOC.space();
    ctx.post.bloom = 0.12;
    const platform = add(G.cyl(3.7, 3.7, 0.35, mat('#30251f', {rough: 0.65}), [0, -1.15, 0], 48));
    const pile = beanPile(ctx, 0, 0, 95);
    const cup = makeCup(ctx, {ceramic: '#efe8db'});
    cup.position.set(0, -0.98, 0.15);
    return (t, p) => {
      pile.rotation.y = t * 0.08;
      cup.rotation.y = -0.12 + t * 0.035;
      cam.orbit(p, [0, 0.2, 0], 8.2, 3.2, -12, 16);
    };
  },

  grinder(ctx) {
    const {LOC, G, mat, add, cam, THREE} = ctx;
    LOC.room({w: 10, d: 14, h: 5, lights: 2, lightColor: '#ffe0bd', lightPower: 12});
    const base = add(G.box(2.0, 1.5, 1.7, mat('#27323a', {metal: 0.5, rough: 0.3}), [0, 0.8, -1]));
    const hopper = add(G.cyl(0.72, 0.54, 0.9, mat('#7d8587', {metal: 0.3, rough: 0.22, alpha: 0.8}), [0, 2.0, -1], 32));
    const ring = add(G.torus ? G.torus() : new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 10, 32), mat('#c5a66c', {metal: 0.75})));
    ring.position.set(0, 1.4, -1);
    const grounds = add(G.cyl(0.38, 0.48, 0.5, mat('#4a2a1b'), [0, -0.15, -1], 24));
    beanPile(ctx, 2.2, -1, 28);
    return (t, p) => {
      hopper.rotation.y = t * 0.12;
      grounds.rotation.y = -t * 0.5;
      cam.move(p, [4.2, 3.8, 7.2], [2.6, 2.7, 5.0], [0, 1.1, -1], [0, 1.0, -1]);
    };
  },

  water(ctx) {
    const {LOC, G, mat, add, cam, THREE} = ctx;
    LOC.space();
    const dripper = add(G.cone(1.1, 1.5, mat('#d8d0c3', {rough: 0.4}), [0, 1.5, 0], 32));
    const filter = add(G.cyl(0.72, 0.28, 0.55, mat('#e9e0d0'), [0, 0.55, 0], 32));
    const bed = add(G.cyl(0.55, 0.55, 0.06, mat('#4b2c1e'), [0, 0.86, 0], 32));
    const carafe = add(G.cyl(0.62, 0.48, 0.8, mat('#9bc6d1', {rough: 0.12, alpha: 0.42}), [0, -0.35, 0], 32));
    const stream = add(G.cyl(0.045, 0.07, 0.85, mat('#b8e2ed', {rough: 0.12, alpha: 0.72}), [0, 1.1, 0], 12));
    const drops = [0, 1, 2, 3].map(i => add(G.ball(0.065, mat('#b8e2ed', {rough: 0.12, alpha: 0.8}), [0, 0.9 - i * 0.25, 0], 12)));
    return (t, p) => {
      stream.scale.y = 0.4 + Math.abs(Math.sin(t * 2.2)) * 0.55;
      drops.forEach((d, i) => { d.position.y = 0.45 + ((t * 0.9 + i * 0.22) % 0.9); });
      bed.rotation.y = t * 0.12;
      cam.move(p, [3.8, 3.3, 6.5], [2.2, 2.1, 4.4], [0, 0.9, 0], [0, 0.85, 0]);
    };
  },

  barista(ctx) {
    cafeRoom(ctx);
    const {G, mat, add, cam, person} = ctx;
    const machine = add(G.box(2.7, 1.7, 1.15, mat('#9ba6a8', {metal: 0.72, rough: 0.24}), [0, 2.3, -4.1]));
    add(G.box(2.9, 0.12, 1.25, mat('#343b3d', {metal: 0.55}), [0, 1.45, -4.1]));
    for (const x of [-0.72, 0.72]) {
      const group = add(G.cyl(0.28, 0.28, 0.4, mat('#292c2d', {metal: 0.5}), [x, 1.7, -3.8], 24));
      group.rotation.x = Math.PI / 2;
    }
    const cup = makeCup(ctx, {ceramic: '#f5efe4'});
    cup.scale.setScalar(0.6);
    cup.position.set(0.6, 1.55, -2.5);
    const worker = add(person({chibi: true, jacket: '#315c78', pants: '#343a43', shoes: '#222222', hair: '#3a2416'}));
    worker.position.set(-2.6, 0, -3.7);
    return (t, p) => {
      worker.pose({breathe: t, lookY: Math.sin(t * 1.1) * 0.18, armR: [-0.4, 0, -0.2]});
      cam.move(p, [4.6, 3.8, 4.7], [3.0, 3.1, 3.0], [-0.6, 1.7, -4.0], [-0.6, 1.7, -4.0]);
    };
  },

  experience(ctx) {
    const {LOC, G, mat, add, cam, THREE} = ctx;
    LOC.space();
    const warm = add(G.cyl(1.2, 1.2, 0.12, mat('#d7a86a', {emit: 0.4}), [-1.9, -0.95, 0], 40));
    const cool = add(G.cyl(1.2, 1.2, 0.12, mat('#8da9bd', {emit: 0.18}), [1.9, -0.95, 0], 40));
    const left = makeCup(ctx, {ceramic: '#f6efe2'}); left.position.set(-1.9, -0.88, 0);
    const right = makeCup(ctx, {ceramic: '#e2e5e5'}); right.position.set(1.9, -0.88, 0);
    const leftSteam = steam(ctx, [-1.9, 0.3, 0]);
    const rightSteam = steam(ctx, [1.9, 0.3, 0]);
    const key = new THREE.PointLight('#ffc17e', 2.0, 12, 1.4); key.position.set(-3, 4, 3); ctx.scene.add(key);
    const fill = new THREE.PointLight('#a5c8e2', 1.1, 12, 1.5); fill.position.set(3, 2.8, 2); ctx.scene.add(fill);
    return (t, p) => {
      leftSteam(t); rightSteam(t);
      left.rotation.y = Math.sin(t * 0.7) * 0.08;
      right.rotation.y = -Math.sin(t * 0.7) * 0.08;
      cam.move(p, [0.2, 2.5, 8], [0, 2.0, 6.2], [0, 0.1, 0], [0, 0.2, 0]);
    };
  },

  verdict(ctx) {
    const {LOC, G, mat, add, cam, THREE} = ctx;
    LOC.space();
    const pedestal = add(G.cyl(2.5, 2.5, 0.38, mat('#302821', {rough: 0.42}), [0, -0.65, 0], 48));
    const cup = makeCup(ctx, {ceramic: '#f5eee1'});
    cup.position.set(0, -0.42, 0);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.025, 8, 72), mat('#e7b66f', {emit: 1.1}));
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.5;
    add(halo);
    const rise = steam(ctx, [0, 0.9, 0]);
    return (t, p) => {
      cup.rotation.y = t * 0.15;
      halo.rotation.z = t * 0.12;
      rise(t);
      cam.orbit(p, [0, 0.2, 0], 7.8, 2.7, -18, 18);
    };
  }
};
