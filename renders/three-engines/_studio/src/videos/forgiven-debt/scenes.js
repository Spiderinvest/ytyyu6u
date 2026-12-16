// Scenes for "My Boss Forgave My $10,000 Debt. Then I Got My Friend Fired Over $20." — office moral story.
const ME = { skin: '#e0b088', hair: '#3a2a1a', jacket: '#3b5a7a', shirt: '#d8d2c0', pants: '#2f3742', shoes: '#1c1a18' };
const BOSS = { skin: '#d9a982', hair: '#8a8a8a', jacket: '#3a3d44', shirt: '#e8e4da', pants: '#2a2c32', shoes: '#1a1816' };
const DAN = { skin: '#c9926a', hair: '#2a1c12', jacket: '#7a5a3a', shirt: '#cfc6b0', pants: '#4a4438', shoes: '#2a2420' };

function office(ctx, { w = 12, d = 12, h = 3.1, lights = 2, power = 10, lightColor = '#fff3d8', floor, carpet } = {}) {
  const loc = ctx.LOC.room({ w, d, h, lights, lightPower: power, lightColor, floor });
  ctx.post.bloom = 0.16;
  return loc;
}
function textPlane(ctx, text, { w = 900, h = 104, bg = '#0a0c12', fg = '#f3efe6', font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}
function deskSet(ctx, z = -0.6) {
  const { add, P } = ctx;
  const desk = add(P.desk({ c: '#7a5c3e', w: 2.0 })); desk.position.set(0, 0, z);
  const chairB = add(P.chair({ c: '#2b3440' })); chairB.position.set(0, 0, z - 0.85); chairB.rotation.y = 0;
  const chairF = add(P.chair({ c: '#3a3a40' })); chairF.position.set(0.2, 0, z + 2.0); chairF.rotation.y = Math.PI + 0.15;
  return { desk, z };
}
function plant(ctx, x, z) {
  const { add, P } = ctx;
  const b = add(P.bush({ s: 1.1, leaf: ['#2c5a30', '#3f7a3c', '#264c2a'] })); b.position.set(x, 0.35, z);
  add(ctx.G.cyl(0.26, 0.2, 0.5, ctx.mat('#8a6a4a'), [x, 0.25, z], 10));
  return b;
}

export const scenes = {
  office_desk(ctx) {
    const { cam, add } = ctx;
    office(ctx, { lights: 2 });
    deskSet(ctx);
    add(ctx.P.shelf({ c: '#5a4632', w: 2.2, h: 2.3 })).position.set(-3.4, 0, -4.4);
    add(ctx.P.cubicle({ c: '#858a8f', w: 2.4 })).position.set(3.8, 0, -4.4);
    plant(ctx, -4.6, -2.8); plant(ctx, 4.8, -2.4);
    const boss = add(ctx.person(BOSS)); boss.position.set(0, 0, -1.45); boss.rotation.y = 0.05;
    const me = add(ctx.person(ME)); me.position.set(0.25, 0, -0.05); me.rotation.y = Math.PI - 0.1;
    return (t, p) => {
      boss.pose({ breathe: t, lookY: -0.08, armR: [-0.75 + Math.sin(t * 1.3) * 0.08, 0, -0.25, -0.7], armL: [-0.55, 0, 0.3, -0.9] });
      me.pose({ breathe: t + 1, lookY: 0.05, lookX: 0.12, armL: [-0.25, 0, 0.12, -0.5], armR: [-0.25, 0, -0.12, -0.5] });
      cam.move(p, [1.5, 1.62, 5.6], [1.0, 1.52, 4.8], [0, 1.2, -0.5], [0, 1.18, -0.6]);
    };
  },

  me_desk(ctx) {
    const { cam, add } = ctx;
    office(ctx, { lights: 2 });
    const c1 = add(ctx.P.cubicle({ c: '#7f8a92', w: 2.5 })); c1.position.set(-2.0, 0, -0.2);
    const c2 = add(ctx.P.cubicle({ c: '#8a9098', w: 2.5 })); c2.position.set(1.2, 0, -0.2);
    const sign = add(ctx.P.sign({ text: 'MANAGER', w: 2.2, h: 0.62, bg: '#2a3038', fg: '#f0ede2', height: 2.5, post: false })); sign.position.set(-2.0, 0, -4.85);
    const mon = add(ctx.P.monitor({ screen: '#6fa8c8', text: '-$10,000' })); mon.position.set(1.0, 0.78, -0.55);
    const d = add(ctx.P.desk({ c: '#8a6d4c', w: 1.8 })); d.position.set(1.2, 0, -0.4);
    const me = add(ctx.person(ME)); me.position.set(1.3, 0, 0.75); me.rotation.y = Math.PI + 0.15;
    add(ctx.P.chair({ c: '#2b3440' })).position.set(1.4, 0, 0.55);
    return (t, p) => {
      me.pose({ breathe: t, lookX: 0.18, lookY: -0.1 + Math.sin(t * 0.9) * 0.08, armL: [-0.7, 0, 0.25, -1.4], armR: [-0.7, 0, -0.25, -1.4] });
      cam.move(p, [-0.4, 1.62, 4.6], [0.2, 1.5, 3.6], [0.6, 1.15, -0.2], [0.8, 1.1, -0.2]);
    };
  },

  boss_paper(ctx) {
    const { cam, add, G, mat } = ctx;
    office(ctx, { lights: 2 });
    deskSet(ctx);
    const boss = add(ctx.person(BOSS)); boss.position.set(0, 0, -1.45);
    const me = add(ctx.person(ME)); me.position.set(1.05, 0, 0.3); me.rotation.y = Math.PI - 0.25;
    const paperMat = mat('#f3efe2', { rough: 0.85 });
    const pL = add(G.box(0.3, 0.4, 0.02, paperMat, [-0.08, 1.16, -0.72]));
    const pR = add(G.box(0.3, 0.4, 0.02, paperMat, [0.08, 1.16, -0.72]));
    return (t, p) => {
      boss.pose({ breathe: t, lookY: -0.05, armL: [-1.05, 0, 0.32, -0.8], armR: [-1.05, 0, -0.32, -0.8] });
      me.pose({ breathe: t + 1, lookX: 0.05, lookY: 0.05, armL: [-0.3, 0, 0.12, -0.5], armR: [-0.3, 0, -0.12, -0.5] });
      const k = ctx.smooth(0.38, 0.72, p);
      pL.position.set(-0.08 - k * 0.42, 1.16 - k * 0.42 - k * k * 0.1, -0.72 - k * 0.15); pL.rotation.set(k * 0.4, 0, k * 0.55);
      pR.position.set(0.08 + k * 0.5, 1.16 - k * 0.3 - k * k * 0.2, -0.72 + k * 0.2); pR.rotation.set(-k * 0.5, 0, -k * 0.65);
      cam.move(p, [-1.9, 1.5, 4.2], [-1.3, 1.42, 3.4], [0.2, 1.2, -1.1], [0.2, 1.16, -1.1]);
    };
  },

  favor(ctx) {
    const { cam, add, G, mat } = ctx;
    office(ctx, { lights: 2, power: 9 });
    add(ctx.P.shelf({ c: '#6a513a', w: 2.6, h: 2.2 })).position.set(-3.2, 0, -4.6);
    const counter = add(ctx.P.desk({ c: '#9a7a52', w: 2.6 })); counter.position.set(1.6, 0, -2.6);
    const mug = G.cyl(0.09, 0.08, 0.2, mat('#d8d2c4'), [0.45, 1.02, -2.5], 10); add(mug);
    add(G.cyl(0.09, 0.08, 0.2, mat('#b85a4a'), [0.85, 1.02, -2.45], 10));
    const dan = add(ctx.person(DAN)); dan.position.set(0.9, 0, -0.3); dan.rotation.y = -0.55;
    const me = add(ctx.person(ME)); me.position.set(-0.7, 0, 0.25); me.rotation.y = 0.5;
    return (t, p) => {
      dan.pose({ breathe: t, lookY: 0.15, armR: [-1.15 + Math.sin(t * 1.6) * 0.1, 0, -0.35, -0.85], armL: [-0.6, 0, 0.25, -1.0] });
      me.pose({ breathe: t + 1, lookY: -0.18, armL: [-0.8, 0, 0.22, -1.9], armR: [-0.8, 0, -0.22, -1.9] });
      cam.move(p, [1.6, 1.58, 5.0], [1.0, 1.5, 4.2], [0.2, 1.22, -0.2], [0.1, 1.2, -0.25]);
    };
  },

  receipt(ctx) {
    const { cam, add, G, mat } = ctx;
    office(ctx, { lights: 2, power: 9 });
    const d = add(ctx.P.desk({ c: '#7a5c3e', w: 1.9 })); d.position.set(0.2, 0, -0.55);
    const mon = add(ctx.P.monitor({ screen: '#7fb6d6', text: '$20.00' })); mon.position.set(0.9, 0.78, -0.7); mon.rotation.y = -0.3;
    const dan = add(ctx.person(DAN)); dan.position.set(0.75, 0, 0.55); dan.rotation.y = Math.PI - 0.35;
    const me = add(ctx.person(ME)); me.position.set(-0.85, 0, 0.85); me.rotation.y = 0.55;
    const slip = add(G.box(0.16, 0.3, 0.015, mat('#f5f0e2'), [0.22, 0.92, -0.25]));
    return (t, p) => {
      const shake = p > 0.55 ? Math.sin(t * 9) * 0.14 : 0;
      dan.pose({ breathe: t, lookY: 0.1, armR: [-1.2, 0, -0.3, -0.7], armL: [-0.6, 0, 0.25, -0.9] });
      me.pose({ breathe: t + 1, lookY: shake, armL: [-0.8, 0, 0.22, -1.9], armR: [-0.8, 0, -0.22, -1.9] });
      slip.position.set(0.22, 0.92, -0.25 - ctx.smooth(0.5, 0.8, p) * 0.1);
      cam.move(p, [-1.5, 1.5, 4.2], [-1.0, 1.42, 3.5], [0.05, 1.22, -0.2], [0.05, 1.2, -0.25]);
    };
  },

  flagged(ctx) {
    const { cam, add } = ctx;
    office(ctx, { lights: 2, power: 9 });
    const d = add(ctx.P.desk({ c: '#8a6d4c', w: 1.9 })); d.position.set(0, 0, -0.4);
    const mon = add(ctx.P.monitor({ screen: '#d96a4a', text: 'FLAGGED: $20' })); mon.position.set(0, 0.78, -0.45);
    const me = add(ctx.person(ME)); me.position.set(-0.25, 0, 1.35); me.rotation.y = Math.PI - 0.05;
    const boss = add(ctx.person(BOSS)); boss.position.set(1.3, 0, 0.1); boss.rotation.y = -0.6;
    return (t, p) => {
      me.pose({ breathe: t, lookX: 0.15, armL: [-0.4, 0, 0.12, -0.6], armR: [-0.4, 0, -0.12, -0.6] });
      boss.pose({ breathe: t + 1, lookY: 0.3, armL: [-1.35 + Math.sin(t * 1.8) * 0.08, 0, 0.25, -0.5], armR: [-0.5, 0, -0.2, -0.8] });
      cam.move(p, [1.35, 1.75, 3.7], [0.95, 1.62, 3.15], [-0.05, 1.18, -0.5], [-0.05, 1.15, -0.55]);
    };
  },

  report(ctx) {
    const { cam, add } = ctx;
    office(ctx, { lights: 2 });
    deskSet(ctx);
    add(ctx.P.shelf({ c: '#5a4632', w: 2.0, h: 2.2 })).position.set(3.9, 0, -4.5);
    const boss = add(ctx.person(BOSS)); boss.position.set(0, 0, -1.45);
    const dan = add(ctx.person(DAN)); dan.position.set(0.75, 0, 0.35); dan.rotation.y = Math.PI + 0.18;
    const me = add(ctx.person(ME)); me.position.set(-2.6, 0, 0.9); me.rotation.y = 0.7;
    return (t, p) => {
      boss.pose({ breathe: t, lookY: -0.15, armR: [-1.1, 0, -0.35, -0.6], armL: [-0.6, 0, 0.3, -0.8] });
      dan.pose({ breathe: t + 1, lookX: 0.35, armL: [-0.15, 0, 0.1, -0.25], armR: [-0.15, 0, -0.1, -0.25] });
      me.pose({ breathe: t + 2, lookY: 0.25, armL: [-0.2, 0, 0.1, -0.4], armR: [-0.2, 0, -0.1, -0.4] });
      cam.move(p, [0.9, 1.66, 4.9], [0.5, 1.58, 4.3], [0.2, 1.2, -0.4], [0.2, 1.18, -0.45]);
    };
  },

  night(ctx) {
    const { cam, add } = ctx;
    office(ctx, { lights: 1, power: 3.2, lightColor: '#9fb4d8' });
    const d = add(ctx.P.desk({ c: '#7a5c3e', w: 2.0 })); d.position.set(0, 0, -0.5);
    const mon = add(ctx.P.monitor({ screen: '#7fb6d6', text: '$10,000', emit: 1.8 })); mon.position.set(-0.5, 0.78, -0.55);
    const lamp = add(ctx.P.lantern({ glow: '#ffb656', s: 0.35 })); lamp.position.set(0.9, 0.78, -0.45);
    const me = add(ctx.person(ME)); me.position.set(0.45, 0, 0.5); me.rotation.y = Math.PI - 0.12;
    add(ctx.P.chair({ c: '#2b3440' })).position.set(0.2, 0, 0.65);
    return (t, p) => {
      me.pose({ breathe: t, lookX: 0.2, armL: [-0.55, 0, 0.2, -0.9], armR: [-0.55, 0, -0.2, -0.9] });
      cam.move(p, [0.9, 1.55, 5.2], [0.5, 1.42, 4.1], [0.05, 1.2, -0.4], [0.05, 1.18, -0.45]);
    };
  },

  reveal(ctx) {
    const { cam, add, G, THREE } = ctx;
    ctx.LOC.space();
    ctx.post.bloom = 0.1;
    const BG = '#0a0c12';
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), new THREE.MeshBasicMaterial({ color: BG }));
    bg.position.set(0, 0, -1.2); add(bg);
    const line = (text, y, { fg = '#e8e4d8', font = 'bold 42px sans-serif', pw = 5.8, ph = 0.56, w = 1040, h = 100 } = {}) => {
      const p = textPlane(ctx, text, { w, h, bg: BG, fg, font, pw, ph }); p.position.set(0, y, 0); return p;
    };
    line('MATTHEW 18:33', 2.75, { fg: '#e3b34a', font: 'bold 48px sans-serif', pw: 4.8, ph: 0.52, w: 760, h: 80 });
    line('"Should you not have had mercy on', 1.85);
    line('your fellow servant, as I had', 1.25);
    line('mercy on you?"', 0.65);
    add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: '#e3b34a' }), [0, 0.0, 0.02]));
    line('Was I wrong for reporting him?', -1.25, { fg: '#f3efe6', font: 'bold 50px sans-serif', pw: 5.8, ph: 0.66, w: 1040, h: 120 });
    line('Y O U R   T U R N   ·   C O M M E N T', -2.25, { fg: '#e3b34a', font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64 });
    const dm = ctx.particles({ count: 60, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
    return (t, p) => { dm(t); cam.move(p, [0, 0, 15.4], [0, 0, 14.4], [0, 0, 0], [0, 0, 0]); };
  },
};
