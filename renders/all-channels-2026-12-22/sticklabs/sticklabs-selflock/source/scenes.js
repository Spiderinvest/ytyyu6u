// Sticklabs — "The Door That Locked Itself From the Inside". Cinematic stickman mystery at night.
// The smiley-head stickman is the channel's own mascot; word captions are the chalk style.
import {makeStick, poseStick} from '../../three/storykit.js';

const STICK = {body: '#243049', head: '#ffd83d', scale: 0.62};
const BRASS = {metal: 0.85, rough: 0.3, emit: 0.35};
const WOOD = '#3a2a1e';
const DOORC = '#2f5a44';

function key(ctx, x, y, z, s = 1) {
  const {G, mat, add, THREE} = ctx;
  const g = new THREE.Group();
  const gold = mat('#e8b84a', BRASS);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.032 * s, 8, 16), gold);
  g.add(ring);
  g.add(G.cyl(0.03 * s, 0.03 * s, 0.5 * s, gold, [0.3 * s, 0, 0], 8)).rotation.z = Math.PI / 2;
  g.add(G.box(0.06 * s, 0.13 * s, 0.05 * s, gold, [0.52 * s, -0.07 * s, 0]));
  g.add(G.box(0.05 * s, 0.09 * s, 0.05 * s, gold, [0.42 * s, -0.05 * s, 0]));
  g.position.set(x, y, z); g.rotation.x = -Math.PI / 2; add(g);
  return g;
}

function study(ctx, {windowOpen = true, boltOut = true, moon = true} = {}) {
  const {LOC, add, G, mat, THREE} = ctx;
  LOC.room({w: 7, d: 12, h: 3.2, lights: 2, lightColor: '#ffd7a8', lightPower: 14});
  ctx.post.bloom = 0.24;
  // wainscot panels on the back wall
  const panel = mat('#2e3a34', {rough: 0.8});
  add(G.box(7, 1.0, 0.08, panel, [0, 0.5, -2.32]));
  add(G.box(7, 0.1, 0.12, mat(WOOD, {rough: 0.7}), [0, 1.05, -2.3]));
  // night window (left of the door)
  const WX = -1.05, WY = 1.82;
  add(G.box(1.16, 1.42, 0.08, mat('#0a1730', {rough: 0.3}), [WX, WY, -2.27]));
  add(G.ball(0.09, mat('#fff4c8', {emit: 2.4}), [WX - 0.18, WY + 0.22, -2.2], 12));
  const frame = mat(WOOD, {rough: 0.7});
  add(G.box(1.3, 0.1, 0.16, frame, [WX, WY + 0.72, -2.24]), G.box(1.3, 0.1, 0.16, frame, [WX, WY - 0.72, -2.24]));
  add(G.box(0.1, 1.54, 0.16, frame, [WX - 0.62, WY, -2.24]), G.box(0.1, 1.54, 0.16, frame, [WX + 0.62, WY, -2.24]));
  add(G.box(0.05, 1.4, 0.1, frame, [WX, WY, -2.24]));
  // open shutters / curtain
  const curtain = G.box(0.34, 1.35, 0.05, mat('#b8443a', {rough: 0.85}), [WX + 0.52, WY, -2.02]);
  add(curtain);
  add(G.cyl(0.025, 0.025, 1.5, mat('#8a7a5a', BRASS), [WX + 0.3, WY + 0.74, -2.02], 6)).rotation.z = Math.PI / 2;
  // the door: frame + hinged panel + bolt
  const DX = 0.35, DZ = -2.24;
  add(G.box(0.16, 2.3, 0.22, frame, [DX - 0.62, 1.15, DZ]), G.box(0.16, 2.3, 0.22, frame, [DX + 0.62, 1.15, DZ]), G.box(1.42, 0.16, 0.22, frame, [DX, 2.32, DZ]));
  const pivot = G.group([DX - 0.54, 0, DZ + 0.03]);
  pivot.add(G.box(1.08, 2.2, 0.09, mat(DOORC, {rough: 0.7}), [0.54, 1.1, 0]));
  for (const yy of [0.5, 1.7]) pivot.add(G.box(0.86, 0.62, 0.035, mat('#3a6e54', {rough: 0.75}), [0.54, yy, 0.06]));
  pivot.add(G.ball(0.07, mat('#e8b84a', BRASS), [0.95, 1.05, 0.1], 10));
  const bolt = pivot.add(G.group([0.98, 1.38, 0.08]));
  bolt.add(G.box(0.26, 0.09, 0.07, mat('#e8b84a', BRASS), [0.04, 0, 0]), G.ball(0.055, mat('#ffe38a', {emit: 1.2}), [0.0, 0.06, 0.04], 8));
  add(pivot);
  // desk on the right with the key and a candle
  const desk = add(ctx.P.desk({c: '#5a3e28', w: 1.5})); desk.position.set(0.98, 0, -1.35); desk.rotation.y = -0.28;
  const k = key(ctx, 0.98, 0.78, -1.3, 0.62);
  add(G.cyl(0.07, 0.08, 0.26, mat('#e8dcc0', {rough: 0.6}), [1.42, 0.9, -1.35], 10));
  const flame = add(G.cone(0.05, 0.16, mat('#ffb040', {emit: 2.2}), [1.42, 1.13, -1.35], 8));
  const fl = new THREE.PointLight('#ffb460', 7, 7, 1.8); fl.position.set(1.25, 1.5, -1.1); add(fl);
  // wind streaks
  const gusts = [];
  const gm = mat('#dfe8ff', {emit: 0.5, alpha: 0.5});
  for (let i = 0; i < 9; i++) { const g = add(G.box(0.55, 0.02, 0.02, gm, [0, 0, 0])); gusts.push(g); }
  const upd = (t) => {
    if (windowOpen) curtain.rotation.x = Math.sin(t * 3.1) * 0.22 - 0.12 + Math.sin(t * 5.3) * 0.06;
    flame.scale.y = 0.8 + Math.sin(t * 9) * 0.2; flame.position.x = 1.42 + Math.sin(t * 6) * 0.012;
    fl.intensity = 6 + Math.sin(t * 8) * 1.2;
    if (windowOpen) gusts.forEach((g, i) => {
      const kk = ((t * 0.9 + i / gusts.length) % 1);
      g.position.set(-1.05 + kk * 1.8, 1.9 + Math.sin(i * 2.3) * 0.35 + Math.sin(t * 2 + i) * 0.06, -1.9 + (i % 3) * 0.3);
      g.scale.x = 0.6 + Math.sin(t * 3 + i) * 0.3;
    });
    bolt.position.x = (boltOut ? 0.86 : 1.02);
  };
  upd(0);
  return {upd, pivot, curtain, bolt, key: k, flame};
}

export const scenes = {
  hook(ctx) {
    const {cam} = ctx;
    const s = study(ctx, {windowOpen: true, boltOut: true});
    const st = makeStick(ctx, STICK); st.position.set(-0.22, 0, 0.2); st.rotation.y = 0.35;
    return (t, p) => {
      s.upd(t);
      poseStick(st, t, {lookY: 0.25, lookX: 0.02, armL: 0.3, armR: 0.55 + Math.sin(t * 1.4) * 0.05, y: Math.abs(Math.sin(t * 2.2)) * 0.01});
      cam.move(p, [0.25, 1.5, 5.0], [0.15, 1.38, 4.1], [0.2, 1.22, -1.7], [0.25, 1.18, -1.7]);
    };
  },
  room(ctx) {
    const {cam, add, G, mat} = ctx;
    const s = study(ctx, {windowOpen: true, boltOut: true});
    const st = makeStick(ctx, STICK); st.position.set(-0.18, 0, 0.15); st.rotation.y = -0.25;
    return (t, p) => {
      s.upd(t);
      poseStick(st, t, {lookY: -0.3, lookX: 0.12, armR: 1.15 + Math.sin(t * 1.8) * 0.1, armL: 0.25});
      s.key.rotation.z = Math.sin(t * 1.2) * 0.12;
      cam.move(p, [0.05, 1.5, 4.7], [-0.05, 1.36, 3.6], [0.45, 1.1, -1.35], [0.35, 1.08, -1.35]);
    };
  },
  clue(ctx) {
    const {cam} = ctx;
    const s = study(ctx, {windowOpen: true, boltOut: true});
    const st = makeStick(ctx, {...STICK, scale: 0.56}); st.position.set(-0.25, 0, 0.3); st.rotation.y = 0.55;
    return (t, p) => {
      s.upd(t);
      poseStick(st, t, {lookY: -0.4, lookX: -0.05, armL: 0.7 + Math.sin(t * 2) * 0.08, armR: 0.3});
      cam.move(p, [-0.55, 1.62, 4.1], [-0.35, 1.5, 3.1], [-0.95, 1.78, -2.0], [-0.8, 1.72, -2.0]);
    };
  },
  test(ctx) {
    const {cam} = ctx;
    const s = study(ctx, {windowOpen: true, boltOut: true});
    const st = makeStick(ctx, STICK); st.position.set(-0.25, 0, 0.1); st.rotation.y = 0.4;
    return (t, p) => {
      s.upd(t);
      const k = ctx.smooth(0.18, 0.72, p);
      s.pivot.rotation.y = -1.05 * (1 - k);
      s.bolt.position.x = 0.86 + ctx.smooth(0.62, 0.82, p) * 0.16;
      poseStick(st, t, {lookY: 0.35, lookX: 0.05, armL: 0.5 + k * 0.4, armR: 0.9 + Math.sin(t * 2.4) * 0.12, lift: k > 0.6 ? Math.sin((k - 0.6) * 9) * 0.05 : 0});
      cam.move(p, [0.05, 1.45, 4.9], [0.35, 1.3, 3.9], [0.1, 1.15, -1.7], [0.35, 1.1, -1.8]);
    };
  },
  finding(ctx) {
    const {cam} = ctx;
    const s = study(ctx, {windowOpen: false, boltOut: false});
    const st = makeStick(ctx, STICK); st.position.set(0.0, 0, 0.05); st.rotation.y = 0.22;
    return (t, p) => {
      s.upd(t);
      poseStick(st, t, {lookY: 0.1, lookX: 0.02, armL: 0.35, armR: 1.25 + Math.sin(t * 2.2) * 0.08, y: 0.02 + Math.abs(Math.sin(t * 3)) * 0.03});
      cam.move(p, [-0.2, 1.48, 4.8], [0.0, 1.36, 3.8], [0.12, 1.15, -1.7], [0.18, 1.1, -1.7]);
    };
  },
};
