// zsSetsA.js — the living room, the phone close-ups, the investigation desk and the scope sets.
import * as THREE from 'three';
import { Z, box, cyl, sph, plane, mat, glow, ring, glowSprite, glowTexture, blobShadow, labelPlane, iconPlane, iconTile, iconTex, liveScreen, canvasTexture, makeCanvas, rr, setFont, person, express, poseArm, phone, handHold, lerp, clamp, smooth, ease, rng } from './zsKit.js';
import { cam, env, point, drift, bokehBackdrop } from './zsEnv.js';
import { drawScreen } from './zsScreens.js';

// ---------------------------------------------------------------- shared pieces
function roomBackdrop(world, { wall = '#122236', floor = '#0c1828' } = {}) {
  const back = box(22, 8.5, 0.4, wall, { tex: 'wall', rep: [6, 3] }); back.position.set(0, 3.4, -3.6); world.add(back);
  const fl = box(22, 0.4, 14, floor, { tex: 'carpet', rep: [5, 4] }); fl.position.set(0, -0.2, 2.6); world.add(fl);
  const base = box(22, 0.22, 0.14, '#0a1524'); base.position.set(0, 0.11, -3.38); world.add(base);
}
function nightWindow(world, x, y, z, w = 2.4, h = 2.9) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  const frame = box(w + 0.22, h + 0.22, 0.14, '#1c3149'); g.add(frame);
  const cv = makeCanvas(256, 320); const c2 = cv.getContext('2d'); const gr = c2.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#06101f'); gr.addColorStop(1, '#12365c'); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 320);
  const R = rng(41); for (let i = 0; i < 70; i++) { c2.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; c2.fillRect(R() * 256, R() * 200, 1.6, 1.6); }
  c2.fillStyle = '#f4e8c8'; c2.beginPath(); c2.arc(190, 70, 26, 0, 7); c2.fill(); c2.fillStyle = 'rgba(244,232,200,0.25)'; c2.beginPath(); c2.arc(190, 70, 44, 0, 7); c2.fill();
  c2.fillStyle = '#0a1a30'; for (let i = 0; i < 12; i++) { const bw = 14 + R() * 16, bh = 30 + R() * 70; c2.fillRect(i * 22, 320 - bh, bw, bh); c2.fillStyle = `rgba(255,214,120,${0.5 + R() * 0.5})`; for (let k = 0; k < 5; k++) c2.fillRect(i * 22 + 3 + R() * (bw - 8), 320 - bh + 6 + R() * (bh - 14), 3, 4); c2.fillStyle = '#0a1a30'; }
  const t = canvasTexture(cv); const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); glass.position.z = 0.085; g.add(glass);
  const barV = box(0.07, h, 0.06, '#1c3149'); barV.position.z = 0.1; g.add(barV); const barH = box(w, 0.07, 0.06, '#1c3149'); barH.position.z = 0.1; g.add(barH);
  const sill = box(w + 0.5, 0.1, 0.34, '#203A55'); sill.position.set(0, -h / 2 - 0.1, 0.12); g.add(sill);
  return g;
}

// the family sofa (3 seats) with cushions
function sofa(world, x, z, color = '#1f4460', w = 3.4) {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  const base = box(w, 0.4, 1.25, color, { tex: 'fabric' }); base.position.set(0, 0.3, 0); g.add(base);
  const back = box(w, 0.95, 0.36, color, { tex: 'fabric' }); back.position.set(0, 0.86, -0.52); back.rotation.x = -0.08; g.add(back);
  for (const s of [-1, 1]) { const arm = box(0.34, 0.68, 1.3, '#183750', { tex: 'fabric' }); arm.position.set(s * (w / 2 - 0.05), 0.62, 0); g.add(arm); const armTop = sph(0.2, '#1a3d59', { seg: 10 }); armTop.scale.set(0.9, 0.55, 3.1); armTop.position.set(s * (w / 2 - 0.05), 0.95, 0); g.add(armTop); }
  for (let i = 0; i < 3; i++) { const cu = box(w / 3 - 0.1, 0.2, 1.05, '#24506f', { tex: 'fabric' }); cu.position.set((i - 1) * (w / 3 - 0.02), 0.57, 0.03); g.add(cu); const bk = box(w / 3 - 0.12, 0.72, 0.24, '#21496a', { tex: 'fabric' }); bk.position.set((i - 1) * (w / 3 - 0.02), 1.0, -0.3); bk.rotation.x = -0.14; g.add(bk); }
  const p1 = box(0.46, 0.46, 0.16, '#e0a13c', { tex: 'fabric' }); p1.position.set(-w / 2 + 0.55, 0.88, -0.12); p1.rotation.z = 0.3; p1.rotation.x = -0.2; g.add(p1);
  const p2 = box(0.42, 0.42, 0.16, '#2fb6cf', { tex: 'fabric' }); p2.position.set(w / 2 - 0.55, 0.86, -0.12); p2.rotation.z = -0.24; p2.rotation.x = -0.18; g.add(p2);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const leg = cyl(0.05, 0.04, 0.14, 8, '#0c1626'); leg.position.set(s * (w / 2 - 0.2), 0.06, t * 0.5); g.add(leg); }
  blobShadow(world, x, z + 0.1, w * 0.62, 0.95, 0.5);
  return g; // seat top y = 0.67
}
function floorLamp(world, x, y, z, color = '#f0a43a', on = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  const base = cyl(0.24, 0.28, 0.06, 16, '#152a40'); base.position.y = 0.03; g.add(base);
  const pole = cyl(0.03, 0.03, 2.3, 8, '#2c4864'); pole.position.y = 1.2; g.add(pole);
  const shade = cyl(0.24, 0.4, 0.46, 18, '#e8c890', { e: color, ei: 0.5 * on }); shade.position.y = 2.5; g.add(shade);
  const bulb = glowSprite(color, 2.4, 0.55 * on); bulb.position.y = 2.4; g.add(bulb);
  const l = point(g, color, 10 * on, 8, 0, 2.4, 0.4); g.userData.light = l; g.userData.bulb = bulb; g.userData.shade = shade;
  return g;
}
function plant(world, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); world.add(g);
  const pot = cyl(0.26, 0.2, 0.42, 14, '#1d3550'); pot.position.y = 0.21; g.add(pot);
  const R = rng(5); for (let i = 0; i < 9; i++) { const lf = sph(0.2, i % 2 ? '#1c6f66' : '#22857a', { seg: 8 }); lf.scale.set(0.36, 1.25, 0.16); lf.position.set((R() - 0.5) * 0.5, 0.75 + R() * 0.5, (R() - 0.5) * 0.5); lf.rotation.set((R() - 0.5) * 1.1, R() * 3, (R() - 0.5) * 1.1); g.add(lf); }
  return g;
}
function wallFrame(world, x, y, z, w, h, kind = 'photo') {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  const f = box(w, h, 0.06, '#1a3048'); g.add(f);
  const cv = makeCanvas(256, 190); const c2 = cv.getContext('2d'); const gr = c2.createLinearGradient(0, 0, 256, 190);
  if (kind === 'photo') { gr.addColorStop(0, '#1a4a6e'); gr.addColorStop(1, '#2a8fb0'); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 190); c2.fillStyle = '#ffd27a'; c2.beginPath(); c2.arc(190, 50, 24, 0, 7); c2.fill(); c2.fillStyle = '#0d2238'; c2.beginPath(); c2.moveTo(0, 190); c2.lineTo(70, 90); c2.lineTo(150, 190); c2.closePath(); c2.fill(); }
  else { c2.fillStyle = '#0b1a2e'; c2.fillRect(0, 0, 256, 190); c2.strokeStyle = '#27d3f2'; c2.lineWidth = 5; c2.beginPath(); c2.arc(128, 95, 46, 0, 7); c2.stroke(); c2.beginPath(); c2.moveTo(168, 135); c2.lineTo(214, 180); c2.stroke(); }
  const t = canvasTexture(cv); const pic = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.14, h - 0.14), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); pic.position.z = 0.035; g.add(pic);
  return g;
}

// a small phone on a stand whose screen shows a given phone-screen kind (for background use)
function miniPhone(world, x, y, z, { kind = 'feed', mode = 'default', w = 0.5, h = 1.02, ry = 0, rx = 0, glowC = null } = {}) {
  const S = { pxW: 270, pxH: 550, draw: (ctx, W, H, t, c, st) => drawScreen(ctx, W, H, t, c, { kind, mode, k: st.k }) };
  const ph = phone({ w, h, screen: S }); ph.position.set(x, y, z); ph.rotation.set(rx, ry, 0); world.add(ph);
  const gl = glowSprite(glowC ?? (kind === 'gate' ? '#e24b40' : '#27d3f2'), w * 2.6, 0.26); gl.position.set(x, y, z + 0.05); world.add(gl);
  return ph;
}

const artsA = {
  // =============================================================== 1. the living room: Timmy on the couch
  couch(c) {
    const { world } = c; const m = c.p.mode ?? 'wide'; env(c, '#060c16', 9, 34);
    roomBackdrop(world);
    nightWindow(world, -3.3, 2.7, -3.36, 2.5, 2.9);
    wallFrame(world, 1.9, 3.25, -3.34, 0.9, 1.2, 'photo'); wallFrame(world, 3.15, 3.3, -3.34, 0.8, 0.95, 'lens');
    // rug
    const rug = box(5.6, 0.04, 3.2, '#16324b', { tex: 'carpet', rep: [3, 2] }); rug.position.set(0, 0.02, 1.0); world.add(rug);
    const rugEdge = box(4.6, 0.045, 2.2, '#1d4364', { tex: 'carpet', rep: [3, 2] }); rugEdge.position.set(0, 0.025, 1.0); world.add(rugEdge);
    const sf = sofa(world, -0.15, 0.1);
    const lamp = floorLamp(world, 3.1, 0, -1.3, '#f0a43a', 0.85);
    plant(world, -4.3, 0, -1.9, 1.15);
    // coffee table with a bowl of popcorn and a can (lived-in, calm background)
    const tbl = box(1.7, 0.08, 0.85, '#20364e', { tex: 'wood' }); tbl.position.set(1.2, 0.48, 2.05); world.add(tbl); for (const [dx, dz] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) { const lg = cyl(0.035, 0.03, 0.46, 8, '#16283d'); lg.position.set(1.2 + dx, 0.23, 2.05 + dz); world.add(lg); }
    const bowl = sph(0.2, '#e8eef4', { seg: 12 }); bowl.scale.set(1.3, 0.62, 1.0); bowl.position.set(1.55, 0.58, 2.0); world.add(bowl);
    const pop = sph(0.17, '#f6e3a8', { seg: 10 }); pop.scale.set(1.2, 0.5, 0.9); pop.position.set(1.55, 0.66, 2.0); world.add(pop);
    const can = cyl(0.075, 0.075, 0.26, 12, '#2fb6cf'); can.position.set(0.78, 0.65, 2.0); world.add(can);
    // side table + router-ish box behind the couch on the right: TV corner glow
    const tvC = box(2.6, 1.5, 0.1, '#0b1626', { e: '#27d3f2', ei: 0.08 }); tvC.position.set(4.6, 1.7, -3.0); tvC.rotation.y = -0.5; world.add(tvC);
    const tvGlow = glowSprite('#27d3f2', 4.2, 0.16); tvGlow.position.set(4.2, 1.7, -2.8); world.add(tvGlow);
    // --- Timmy
    const K = 0.72;
    const timmy = person({ kid: true, pose: 'sit', top: '#2b6fb3', topType: 'hoodie', pants: '#1b2c44', shoes: '#eef2f6', hairStyle: 'short', details: ['headphones', 'freckles', 'braces'], eye: '#3f8fb0' });
    timmy.position.set(-0.62, 0.67 - 0.88 * K - 0.17, 0.14); timmy.rotation.y = 0.12; world.add(timmy);
    // phone in his right hand, held up in front of his chest
    const pS = { pxW: 270, pxH: 550, draw: (ctx, W, H, t, c, st) => drawScreen(ctx, W, H, t, c, { kind: c.p.screen ?? 'video', mode: 'default', k: st.k }) };
    const ph = phone({ w: 0.44, h: 0.9, screen: pS }); const U = timmy.userData;
    poseArm(timmy, 'R', -0.95, 0.15, 0.22, -1.25); poseArm(timmy, 'L', -0.8, -0.2, -0.3, -1.1);
    U.torsoG.add(ph); ph.position.set(0.04, 0.52, 0.5); ph.rotation.set(-0.42, 0.16, 0.04); ph.scale.setScalar(0.92);
    // thumb of the right hand sits on the glass (scroll flicks)
    const screenGlowCol = (c.p.screen === 'gate') ? '#ff5a48' : '#8ee9fa';
    const faceLight = point(world, screenGlowCol, 2.6, 2.6, 0.1, 1.25, 1.15); world.add(faceLight);
    blobShadow(world, -0.62, 0.9, 0.55, 0.42, 0.3);
    if (m === 'close') {
      // over-the-shoulder-adjacent close look: worried face lit by the phone
      cam(c, -1.1, 1.52, 2.35, -0.5, 1.36, 0.35, 30);
    } else if (m === 'wide2') {
      cam(c, 2.15, 1.45, 3.9, -0.5, 1.12, 0.1, 32);
    } else {
      cam(c, 0.05, 1.34, 3.55, -0.5, 1.08, 0.2, 32);
    }
    world.userData = { kind: 'couch', mode: m, timmy, ph, lamp, faceLight, screenGlowCol };
    timmy.userData.armSwing = 0;
  },

  // =============================================================== 2-6. the phone held in Timmy's hands
  phone(c) {
    const { world } = c; const kind = c.p.screenKind ?? 'feed'; const mode = c.p.mode ?? 'default'; env(c, '#050b15', 10, 40);
    bokehBackdrop(world, { z: -5.2, y: 1.2 });
    // desk in the foreground bottom
    const desk = box(9, 0.16, 4.2, '#14263c', { tex: 'wood', rep: [3, 2] }); desk.position.set(0, -1.12, 0.4); world.add(desk);
    // left: warm lamp bokeh + mug; right: plant + speaker
    const lmp = glowSprite('#f0a43a', 2.2, 0.34); lmp.position.set(-2.35, 0.95, -1.1); world.add(lmp);
    const mug = cyl(0.24, 0.2, 0.42, 16, '#e8eef4'); mug.position.set(-1.85, -0.83, -0.2); mug.rotation.y = 0.4; world.add(mug);
    const mugBand = cyl(0.245, 0.225, 0.1, 16, Z.cyan); mugBand.position.set(-1.85, -0.72, -0.2); mugBand.rotation.y = 0.4; world.add(mugBand);
    const mugH = ring(0.1, 0.035, '#e8eef4'); mugH.position.set(-1.56, -0.83, -0.2); mugH.rotation.y = 0.3; world.add(mugH);
    const nb = box(0.9, 0.08, 1.2, '#1a3350', { tex: 'fabric' }); nb.position.set(-1.95, -0.99, 0.75); nb.rotation.y = 0.35; world.add(nb);
    const ear = new THREE.Group(); ear.position.set(1.95, 1.25, -1.2); world.add(ear);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 22, Math.PI), mat('#dbe6f0')); band.position.set(1.95, 1.2, -1.2); world.add(band);
    for (const s of [-1, 1]) { const cup = cyl(0.15, 0.15, 0.11, 18, '#dbe6f0'); cup.rotation.z = Math.PI / 2; cup.position.set(1.95 + s * 0.36, 1.12, -1.2); world.add(cup); const pad = cyl(0.11, 0.11, 0.05, 16, Z.cyanDim); pad.rotation.z = Math.PI / 2; pad.position.set(1.95 + s * 0.31, 1.12, -1.2); world.add(pad); }
    const pl = plant(world, 2.7, -1.05, -1.9, 1.25);
    // the phone, held up by the hand
    const S = { pxW: 540, pxH: 1100, draw: (ctx, W, H, t, c, st) => drawScreen(ctx, W, H, t, c, { kind, mode, k: st.k }) };
    const ph = phone({ w: 0.82, h: 1.66, screen: S });
    const holder = new THREE.Group(); holder.position.set(0.1, 0.44, 0.25); holder.rotation.set(-0.05, 0.2, -0.045); holder.scale.setScalar(1.18); world.add(holder);
    holder.add(ph);
    const hand = handHold(ph, Z.skin2, { sleeve: '#2b6fb3', cuff: '#1f5a96' }); holder.add(hand);
    // phone light on the hand and desk
    const pl1 = point(world, kind === 'gate' ? '#ff5a48' : '#bfefff', kind === 'gate' ? 5.5 : 3.2, 5, 0.1, 0.5, 1.35); world.add(pl1);
    const gl = glowSprite(kind === 'gate' ? '#e24b40' : '#27d3f2', 3.4, 0.2); gl.position.set(0.1, 0.45, 0.12); world.add(gl);
    // camera per screen kind
    if (kind === 'profile') cam(c, 0.1, 0.36, 5.5, 0.1, 0.24, 0.25, 30);
    else if (kind === 'hub') cam(c, 0.1, 0.42, 5.7, 0.1, 0.38, 0.25, 30);
    else if (kind === 'gate') cam(c, 0.1, 0.44, 5.3, 0.1, 0.4, 0.25, 30);
    else if (kind === 'video' && mode === 'car') cam(c, 0.32, 0.3, 5.0, 0.16, 0.26, 0.25, 30);
    else cam(c, 0.1, 0.42, 6.0, 0.1, 0.4, 0.25, 30);
    world.userData = { kind: 'phone', ph, holder, hand, kindS: kind, mode, pl1, gl };
  },

  // =============================================================== desk: the Zero Shot case room
  desk(c) {
    const { world } = c; const m = c.p.mode ?? 'title'; env(c, '#040912', 9, 32);
    // back wall with faint panel lines and a wall sign
    const back = box(20, 8.5, 0.3, '#0c1c30', { tex: 'wall', rep: [7, 3] }); back.position.set(0, 3.3, -3.4); world.add(back);
    const sign = labelPlane([{ s: 'ZERO SHOT', font: 'Oswald', w: 700, k: 1.5 }, { s: 'INVESTIGATION 001', font: 'Oswald', w: 500, k: 0.72, c: Z.cyan }], { w: 3.1, h: 0.86, pxW: 760, transparent: true, color: Z.white, align: 'center', size: 0.34 });
    sign.position.set(-3.3, 3.45, -3.2); world.add(sign);
    const fl = box(22, 0.3, 14, '#081322', { tex: 'carpet', rep: [5, 4] }); fl.position.set(0, -0.15, 2.5); world.add(fl);
    // desk
    const top = box(6.6, 0.14, 2.5, '#1a314a', { tex: 'wood', rep: [3, 1] }); top.position.set(0, 0.95, 0.1); world.add(top);
    for (const s of [-1, 1]) { const side = box(0.16, 0.95, 2.3, '#12243a'); side.position.set(s * 3.0, 0.48, 0.1); world.add(side); }
    const drawer = box(2.6, 0.6, 2.2, '#102034'); drawer.position.set(0.2, 0.58, 0.1); world.add(drawer);
    for (let i = 0; i < 2; i++) { const h = box(0.5, 0.03, 0.05, Z.cyanDim); h.position.set(0.2, 0.72 - i * 0.26, 1.21); world.add(h); }
    blobShadow(world, 0, 0.6, 3.8, 1.2, 0.45, 0.012, '#01030a');
    // monitors
    const monDraw = (ctx, W, H, t, c, st) => drawMonitor(ctx, W, H, t, st.mode, st.k);
    const mkMon = (w, h, pxW, pxH, x, y, z, ry) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; world.add(g);
      const bezel = box(w + 0.12, h + 0.12, 0.08, '#0a1524'); g.add(bezel);
      const scr = liveScreen(w, h, pxW, pxH, monDraw, { redrawAll: false }); scr.position.z = 0.045; g.add(scr);
      const stand = box(0.16, 0.42, 0.12, '#12233a'); stand.position.set(0, -h / 2 - 0.2, -0.1); g.add(stand);
      const foot = box(0.72, 0.05, 0.42, '#152b44'); foot.position.set(0, -h / 2 - 0.4, -0.08); g.add(foot);
      const gl = glowSprite('#27d3f2', Math.max(w, h) * 1.5, 0.1); gl.position.set(0, 0, 0.12); g.add(gl);
      return scr;
    };
    const center = mkMon(2.5, 1.42, 1000, 568, 0.05, 2.02, -0.55, 0);
    const left = mkMon(1.55, 0.92, 640, 380, -2.18, 1.72, -0.1, 0.42);
    const right = mkMon(1.55, 0.92, 640, 380, 2.24, 1.72, -0.1, -0.42);
    // keyboard, mouse, lamp, mug, folders
    const kb = box(1.15, 0.05, 0.38, '#0e1c2f'); kb.position.set(0.05, 1.05, 1.0); world.add(kb);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) { const key = box(0.072, 0.022, 0.072, '#1d3b59'); key.position.set(-0.44 + k * 0.088, 1.082, 0.9 + r * 0.095); world.add(key); }
    const mouse = sph(0.1, '#1d3b59', { seg: 10 }); mouse.scale.set(0.8, 0.55, 1.2); mouse.position.set(0.82, 1.07, 1.02); world.add(mouse);
    const lampG = new THREE.Group(); lampG.position.set(-2.65, 1.02, 0.55); world.add(lampG);
    const lb = cyl(0.17, 0.2, 0.05, 16, '#132840'); lb.position.y = 0.025; lampG.add(lb);
    const la = cyl(0.022, 0.022, 0.7, 8, '#2a4a6b'); la.position.set(0, 0.36, 0); la.rotation.z = -0.35; lampG.add(la); const la2 = cyl(0.022, 0.022, 0.55, 8, '#2a4a6b'); la2.position.set(0.35, 0.7, 0); la2.rotation.z = 1.0; lampG.add(la2);
    const head = cyl(0.09, 0.2, 0.26, 16, '#e8eef4', { e: '#bfefff', ei: 0.4 }); head.position.set(0.62, 0.76, 0); head.rotation.z = 0.5; lampG.add(head);
    const lampGlow = glowSprite('#bfefff', 1.9, 0.4); lampGlow.position.set(0.72, 0.68, 0.1); lampG.add(lampGlow);
    point(world, '#bfefff', 5.5, 6.5, -1.9, 1.9, 1.0);
    // folders / evidence stack
    for (let i = 0; i < 3; i++) { const f = box(0.82, 0.07, 0.58, ['#e9eff5', '#d7e2ec', '#c6d3e0'][i], { tex: 'paper' }); f.position.set(2.42, 1.05 + i * 0.075, 0.6 - i * 0.02); f.rotation.y = 0.22 - i * 0.12; world.add(f); const tag = box(0.06, 0.075, 0.2, Z.cyan); tag.position.set(2.0, 1.05 + i * 0.075, 0.74 - i * 0.02); tag.rotation.y = 0.22 - i * 0.12; world.add(tag); }
    const mug = cyl(0.16, 0.14, 0.28, 16, '#e8eef4'); mug.position.set(1.72, 1.16, 0.86); world.add(mug); const mh = ring(0.07, 0.026, '#e8eef4'); mh.position.set(1.9, 1.16, 0.86); mh.rotation.y = 0.3; world.add(mh);
    if (m === 'bigger') cam(c, 0.1, 1.8, 4.2, 0.05, 1.98, -0.55, 32);
    else if (m === 'design') cam(c, -0.35, 1.85, 4.3, 0.05, 2.0, -0.55, 32);
    else cam(c, 0.42, 1.84, 5.7, 0.0, 1.6, -0.35, 33);
    world.userData = { kind: 'desk', mode: m, center, left, right, lampGlow };
  },

  // =============================================================== scopeCards: what this is NOT about
  scopeCards(c) {
    const { world } = c; const m = c.p.mode ?? 0; env(c, '#050a13', 10, 36);
    bokehBackdrop(world, { z: -5, y: 1.2, spots: [[200, 180, 220, '#27d3f2', 0.14], [1080, 540, 240, '#1a5f9a', 0.16]] });
    // table
    const top = box(7.6, 0.22, 4.2, '#172c44', { tex: 'wood', rep: [3, 2] }); top.position.set(0, 0.72, 0.1); top.rotation.x = 0.0; world.add(top);
    const edge = box(7.6, 0.16, 0.12, '#0f1f33'); edge.position.set(0, 0.6, -1.96); world.add(edge);
    // three "not this" cards, each pushed aside when it is named
    const specs = [
      { t: ['NOT ABOUT ATTACKING', 'WOMEN WHO CREATE', 'ADULT CONTENT'], ic: 'user', tint: '#3a5878' },
      { t: ['NOT ABOUT CALLING EVERY', 'SUBSCRIPTION PAGE', 'ILLEGAL'], ic: 'doc', tint: '#3a5878' },
      { t: ["NOT ABOUT JUDGING", "PEOPLE'S JOBS"], ic: 'user', tint: '#3a5878' },
    ];
    const cards = specs.map((sp, i) => {
      const g = new THREE.Group(); world.add(g);
      const bw = 1.72, bh = 1.05, bd = 0.09;
      const body = box(bw, bh, bd, '#10243b', { tex: 'metal' }); g.add(body);
      const face = box(bw - 0.1, bh - 0.1, 0.02, '#0c1c30'); face.position.z = 0.05; g.add(face);
      const bar = box(bw - 0.1, 0.06, 0.03, '#3d5a78'); bar.position.set(0, bh / 2 - 0.11, 0.06); g.add(bar);
      const tex = labelPlane(sp.t.map((s, k) => ({ s, w: k === 0 ? 800 : 600, k: k === 0 ? 0.82 : 1, c: k === 0 ? Z.cyan : Z.white })), { w: bw - 0.3, h: bh - 0.42, pxW: 640, transparent: true, align: 'left', size: 0.44 });
      tex.position.set(0.02, -0.02, 0.07); g.add(tex);
      const ic = iconPlane(sp.ic, 0.3, '#5d7b99'); ic.position.set(-bw / 2 + 0.22, bh / 2 - 0.14, 0.07); g.add(ic);
      g.userData.base = new THREE.Vector3((i - 1) * 2.05, 1.48, 0.3 - Math.abs(i - 1) * 0.25); g.position.copy(g.userData.base); g.rotation.x = -0.22; g.rotation.y = -(i - 1) * -0.16;
      return g;
    });
    // the focus lens: a cyan ring hovering over the empty middle slot
    const lens = ring(0.26, 0.04, Z.cyan); lens.position.set(0, 1.6, 1.1); lens.rotation.x = -1.05; world.add(lens);
    const lensGl = glowSprite(Z.cyan, 1.5, 0.24); lensGl.position.set(0, 1.58, 1.1); world.add(lensGl);
    point(world, '#bfefff', 5, 8, -2.2, 2.6, 2.2);
    cam(c, 0.0, 2.2, 6.9, 0.0, 1.42, 0.2, 32);
    world.userData = { kind: 'scopeCards', m, cards, lens, lensGl };
  },

  // =============================================================== scopePath: mainstream -> adult subscription
  scopePath(c) {
    const { world } = c; const m = c.p.mode ?? 'path'; env(c, '#050a13', 10, 36);
    bokehBackdrop(world, { z: -5, y: 1.2, spots: [[190, 180, 230, '#27d3f2', 0.16], [1090, 520, 250, '#7a1f1f', 0.18]] });
    const top = box(8.2, 0.22, 4.0, '#172c44', { tex: 'wood', rep: [3, 2] }); top.position.set(0, 0.72, 0.1); world.add(top);
    // left: mainstream phone on a stand (lifestyle video)
    const mp = miniPhone(world, -2.55, 1.55, 0.15, { kind: 'video', mode: 'clean', w: 0.62, h: 1.26, ry: 0.42 });
    const stand = box(0.62, 0.1, 0.5, '#12243a'); stand.position.set(-2.55, 0.88, 0.12); stand.rotation.y = 0.42; world.add(stand);
    const leg = cyl(0.05, 0.06, 0.34, 10, '#1b3550'); leg.position.set(-2.55, 1.04, 0.12); world.add(leg);
    // centre: a cyan path (stepping stones rising from entertainment to subscription) with an arrow
    const pathG = new THREE.Group(); world.add(pathG);
    for (let i = 0; i < 7; i++) { const k = i / 6; const st = box(0.5, 0.05, 0.42, '#27d3f2', { e: '#27d3f2', ei: 0.35 + 0.35 * k }); st.position.set(-1.45 + i * 0.48, 0.9 + k * 0.34, 0.2 + Math.sin(k * Math.PI) * -0.15); world.add(st); }
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.46, 4), mat(Z.cyan, { e: Z.cyan, ei: 0.7 })); arrowHead.rotation.z = -Math.PI / 2; arrowHead.rotation.y = Math.PI / 4; arrowHead.position.set(1.72, 1.32, 0.12); world.add(arrowHead);
    // right: adult subscription platform - a dark red cabinet with 18+ and a lock
    const cab = box(1.5, 1.65, 1.0, '#2a0f14', { tex: 'metal' }); cab.position.set(2.95, 1.55, -0.1); world.add(cab);
    const door = box(1.16, 1.3, 0.06, '#4a1418'); door.position.set(2.95, 1.55, 0.42); world.add(door);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), glow('#e24b40')); badge.position.set(2.95, 1.86, 0.46); world.add(badge);
    const badgeTxt = labelPlane('18+', { w: 0.56, h: 0.32, pxW: 240, transparent: true, color: '#fff', align: 'center', size: 0.9, weight: 800 }); badgeTxt.position.set(2.95, 1.86, 0.47); world.add(badgeTxt);
    const lock = iconPlane('lock', 0.34, '#ffb0a8'); lock.position.set(2.95, 1.38, 0.47); world.add(lock);
    const redGlow = glowSprite('#e24b40', 3.0, 0.3); redGlow.position.set(2.95, 1.55, 0.6); world.add(redGlow);
    const cyanGlow = glowSprite('#27d3f2', 2.2, 0.26); cyanGlow.position.set(-2.5, 1.6, 0.4); world.add(cyanGlow);
    // a child figure beside the phone for the safeguarding beat
    const kid = person({ kid: true, top: '#d7a23c', topType: 'shirt', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', details: ['freckles'], scale: 0.78 });
    kid.position.set(-1.45, 0.84, 1.25); kid.rotation.y = 0.5; world.add(kid); blobShadow(world, -1.45, 1.25, 0.5, 0.4, 0.45, 0.84);
    // the three "doing enough?" question markers over the three parties
    const Q = new THREE.Group(); world.add(Q);
    const qs = [['phone', 'THE PLATFORMS', -2.55, 2.42], ['camera', 'THE CREATORS', 0.15, 2.42], ['globe', 'THE WEBSITES', 2.95, 2.62]];
    const qmarks = qs.map(([ic, lb, x, y], i) => {
      const g = new THREE.Group(); g.position.set(x, y, 0.15); Q.add(g);
      const tile = iconTile(ic, Z.cyan, { size: 0.52 }); tile.position.z = 0.55; g.add(tile);
      const q = labelPlane('?', { w: 0.5, h: 0.5, pxW: 160, transparent: true, color: Z.amber, align: 'center', size: 0.95, weight: 800 }); q.position.set(0.46, 0.14, 0.62); g.add(q);
      const lab = labelPlane(lb, { w: 1.7, h: 0.28, pxW: 480, transparent: true, color: '#dfe9f5', align: 'center', size: 0.62, weight: 700 }); lab.position.set(0, -0.48, 0.6); g.add(lab);
      g.visible = false; g.userData.q = q; return g;
    });
    Q.visible = false;
    const shield = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.045, 8, 40), glow(Z.cyan, 0.85)); shield.position.set(-1.3, 1.55, 1.0); shield.rotation.y = 0.3; shield.visible = false; world.add(shield);
    if (m === 'child') cam(c, -0.7, 1.7, 4.4, -1.15, 1.4, 0.8, 32);
    else if (m.startsWith('q')) { const xs = [-2.55, 0.15, 2.95]; const i = Number(m[1]); cam(c, xs[i], 2.05, 4.35, xs[i], 2.3, 0.1, 30); }
    else cam(c, 0.45, 1.86, 6.3, 0.45, 1.52, 0.1, 34);
    world.userData = { kind: 'scopePath', m, kid, shield, qmarks, Q, pathG, redGlow, cyanGlow, arrowHead, mp };
  },

  // =============================================================== scopeGate: the gap a child can cross
  scopeGate(c) {
    const { world } = c; env(c, '#050a13', 11, 38);
    bokehBackdrop(world, { z: -5.4, y: 1.3, spots: [[170, 220, 240, '#27d3f2', 0.2], [1080, 300, 270, '#c23a34', 0.26], [900, 560, 180, '#e24b40', 0.16]] });
    const floor = box(14, 0.2, 7, '#122740', { tex: 'tile', rep: [7, 4] }); floor.position.set(0, -0.1, 0.6); world.add(floor);
    // playful zone on the left (ordinary entertainment)
    const icons = [['ball', -3.9, 0.72], ['game', -3.0, 1.15], ['music', -2.15, 0.78], ['star', -3.45, 1.72], ['dance', -2.55, 1.72]];
    icons.forEach(([ic, x, y], i) => { const t = iconTile(ic, Z.cyan, { size: 0.5 }); t.position.set(x, y, -0.6 - (i % 2) * 0.5); t.rotation.y = 0.25; world.add(t); const gl = glowSprite('#27d3f2', 1.3, 0.16); gl.position.set(x, y, -0.8); world.add(gl); });
    // the barrier: fence panels with one gap (the size of a child)
    const rail = (x, y, w, h) => { const b = box(w, h, 0.12, '#1e3d5b', { tex: 'metal' }); b.position.set(x, y, 0.2); world.add(b); const e = box(w + 0.04, 0.06, 0.16, Z.cyan, { e: Z.cyan, ei: 0.4 }); e.position.set(x, y + h / 2, 0.2); world.add(e); const e2 = box(w + 0.04, 0.06, 0.16, Z.cyan, { e: Z.cyan, ei: 0.4 }); e2.position.set(x, y - h / 2, 0.2); world.add(e2); for (let k = 0; k < 4; k++) { const bar = box(0.05, h, 0.07, '#2c567c'); bar.position.set(x - w / 2 + 0.2 + k * ((w - 0.4) / 3), y, 0.2); world.add(bar); } };
    rail(-2.85, 0.95, 1.9, 1.35); rail(1.5, 0.95, 2.9, 1.35);
    // the gap between x=-1.9 and x=0.05, with a low sill a child can step over
    const gge = labelPlane('THE GAP', { w: 1.1, h: 0.3, pxW: 360, transparent: true, color: Z.amber, align: 'center', size: 0.7, weight: 700 }); gge.position.set(-0.92, 2.05, 0.3); world.add(gge);
    // adult-height arc over the gap (shows how low the barrier is)
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 8, 24, Math.PI), mat('#f0a43a', { e: '#f0a43a', ei: 0.3 })); arc.position.set(-0.92, 1.65, 0.2); world.add(arc);
    // right: the dark red door ("a place they should never go")
    const doorF = box(2.1, 2.6, 0.22, '#0e2036'); doorF.position.set(3.6, 1.55, 0.1); world.add(doorF);
    const doorD = box(1.5, 2.2, 0.1, '#4a1418'); doorD.position.set(3.6, 1.42, 0.2); world.add(doorD);
    const kn = sph(0.07, '#c9d6e2', { seg: 10 }); kn.position.set(3.02, 1.42, 0.28); world.add(kn);
    const redGlow = glowSprite('#e24b40', 3.6, 0.34); redGlow.position.set(3.5, 1.5, 0.5); world.add(redGlow);
    const dglow = box(1.5, 0.05, 0.04, '#ff6a5c', { e: '#ff6a5c', ei: 1 }); dglow.position.set(3.6, 2.56, 0.27); world.add(dglow);
    point(world, '#e24b40', 8, 7, 3.4, 1.6, 1.6);
    // child walks through the gap; adult waits behind the tall fence on the left
    const kid = person({ kid: true, top: '#d7a23c', topType: 'shirt', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', details: ['freckles'], scale: 0.8 });
    kid.position.set(-1.9, 0, 1.05); kid.rotation.y = 0; world.add(kid); blobShadow(world, kid.position.x, 1.05, 0.45, 0.36, 0.5);
    const adult = person({ top: '#2a4a6a', topType: 'jacket', pants: '#1b2c44', hairStyle: 'bob', details: ['glasses'], scale: 1.0 });
    adult.position.set(-3.6, 0, 1.25); adult.rotation.y = 0.35; world.add(adult); blobShadow(world, -3.6, 1.25, 0.55, 0.42, 0.5);
    express(adult, { mouth: 0, smile: -0.3, brow: 0.3 });
    cam(c, 0.2, 1.5, 6.4, 0.1, 1.12, 0.5, 32);
    world.userData = { kind: 'scopeGate', kid, adult, redGlow };
  },
};

// ---------------------------------------------------------------- the monitors' content (canvas drawn)
function drawMonitor(ctx, W, H, t, mode, k) {
  ctx.fillStyle = '#061120'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(39,211,242,0.06)'; ctx.lineWidth = 1; const gs = W / 24; for (let i = 0; i <= 24; i++) { ctx.beginPath(); ctx.moveTo(i * gs, 0); ctx.lineTo(i * gs, H); ctx.stroke(); } for (let i = 0; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(0, i * gs); ctx.lineTo(W, i * gs); ctx.stroke(); }
  const S = W / 1000;
  ctx.textBaseline = 'middle';
  const bar = (x, y, w, h, c) => { ctx.fillStyle = c; rr(ctx, x, y, w, h, h / 2); ctx.fill(); };
  if (mode === 'title') {
    ctx.fillStyle = Z.cyan; setFont(ctx, 700, 28 * S, 'Oswald'); ctx.textAlign = 'center'; ctx.fillText('I N V E S T I G A T I O N   0 0 1', W / 2, 120 * S);
    ctx.fillStyle = '#eef5fb'; setFont(ctx, 800, 92 * S, 'Oswald'); ctx.fillText('THE SOCIAL', W / 2, 240 * S); ctx.fillText('MEDIA TRAP', W / 2, 340 * S);
    bar(W / 2 - 110 * S, 428 * S, 220 * S, 8 * S, Z.cyan);
    ctx.fillStyle = Z.dim; setFont(ctx, 600, 26 * S, 'Inter'); ctx.fillText('ZERO SHOT  ·  INVESTIGATIONS', W / 2, 490 * S);
  } else if (mode === 'question') {
    ctx.fillStyle = Z.cyan; setFont(ctx, 700, 26 * S, 'Oswald'); ctx.textAlign = 'left'; ctx.fillText('THE QUESTION', 48 * S, 70 * S);
    // left: ordinary video card; right: 18+ gate; middle: path + ?
    ctx.fillStyle = '#0f2740'; rr(ctx, 60 * S, 150 * S, 250 * S, 320 * S, 22 * S); ctx.fill(); ctx.fillStyle = '#ff7a1a'; rr(ctx, 96 * S, 330 * S, 170 * S, 46 * S, 14 * S); ctx.fill(); ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(290 * S, 214 * S, 36 * S, 0, 7); ctx.fill();
    ctx.fillStyle = '#eef5fb'; setFont(ctx, 600, 24 * S); ctx.fillText('ordinary video', 84 * S, 430 * S);
    ctx.fillStyle = '#3a0d14'; rr(ctx, 690 * S, 150 * S, 250 * S, 320 * S, 22 * S); ctx.fill(); ctx.strokeStyle = '#e24b40'; ctx.lineWidth = 7 * S; ctx.beginPath(); ctx.arc(815 * S, 280 * S, 74 * S, 0, 7); ctx.stroke(); ctx.fillStyle = '#ff6a5c'; setFont(ctx, 800, 62 * S); ctx.textAlign = 'center'; ctx.fillText('18+', 815 * S, 286 * S);
    ctx.fillStyle = '#f4d6d3'; setFont(ctx, 600, 24 * S); ctx.fillText('adult-content site', 815 * S, 430 * S);
    // dotted path with a click ripple and a ?
    ctx.strokeStyle = Z.cyan; ctx.lineWidth = 6 * S; ctx.setLineDash([4 * S, 22 * S]); ctx.beginPath(); ctx.moveTo(320 * S, 310 * S); ctx.bezierCurveTo(430 * S, 250 * S, 560 * S, 370 * S, 680 * S, 310 * S); ctx.stroke(); ctx.setLineDash([]);
    const a = 0.65 + 0.35 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(240,164,58,${a})`; setFont(ctx, 800, 150 * S, 'Oswald'); ctx.fillText('?', 500 * S, 300 * S);
    ctx.textAlign = 'center'; ctx.fillStyle = Z.dim; setFont(ctx, 600, 26 * S); ctx.fillText('how does a child get from here  ...  to here?', 500 * S, 520 * S);
  } else if (mode === 'evidence') {
    ctx.textAlign = 'left'; ctx.fillStyle = Z.cyan; setFont(ctx, 700, 26 * S, 'Oswald'); ctx.fillText('THE STANDARD', 48 * S, 70 * S);
    ctx.fillStyle = '#eef5fb'; setFont(ctx, 800, 108 * S, 'Oswald'); ctx.fillText('EVIDENCE,', 48 * S, 200 * S); ctx.fillStyle = Z.amber; ctx.fillText('NOT ASSUMPTIONS.', 48 * S, 320 * S);
    bar(48 * S, 410 * S, 360 * S, 8 * S, Z.cyan); ctx.fillStyle = Z.dim; setFont(ctx, 600, 26 * S, 'Inter'); ctx.fillText('Zero Shot  ·  Investigation 001', 48 * S, 480 * S);
  } else if (mode === 'policy' || mode === 'records' || mode === 'millions' || mode === 'show') {
    const heads = {
      policy: ['SPOT & HANDLE', 'PROMOTIONAL CONTENT'],
      records: ['WHAT THESE QUESTIONS NEED', 'TESTING · RECORDS · RESEARCH'],
      millions: ['WHO SHOULD BE READY TO ANSWER', 'MILLIONS OF YOUNG USERS'],
      show: ['AN INVESTIGATION', 'SHOWS WHAT HAPPENED'],
    }[mode];
    ctx.textAlign = 'left'; ctx.fillStyle = Z.cyan; setFont(ctx, 700, 26 * S, 'Oswald'); ctx.fillText(heads[0], 48 * S, 70 * S);
    ctx.fillStyle = '#eef5fb'; setFont(ctx, 800, 58 * S, 'Oswald'); ctx.fillText(heads[1], 48 * S, 140 * S);
    if (mode === 'policy') {
      [['Promotional content', false], ['Adult links in bio', false], ['Age check on young users', false]].forEach(([lb], i) => { const y = 220 * S + i * 88 * S; ctx.fillStyle = '#0e2238'; rr(ctx, 48 * S, y, 560 * S, 66 * S, 16 * S); ctx.fill(); ctx.strokeStyle = 'rgba(120,160,195,0.4)'; ctx.lineWidth = 3 * S; rr(ctx, 48 * S, y, 560 * S, 66 * S, 16 * S); ctx.stroke(); ctx.fillStyle = '#dbe8f2'; setFont(ctx, 600, 27 * S, 'Inter'); ctx.fillText(lb, 76 * S, y + 34 * S); ctx.strokeStyle = Z.amber; ctx.lineWidth = 5 * S; ctx.beginPath(); ctx.arc(560 * S, y + 33 * S, 15 * S, 0, 7); ctx.stroke(); ctx.fillStyle = Z.amber; setFont(ctx, 800, 24 * S); ctx.textAlign = 'center'; ctx.fillText('?', 560 * S, y + 34 * S); ctx.textAlign = 'left'; });
      ctx.fillStyle = '#3a0d14'; rr(ctx, 650 * S, 220 * S, 300 * S, 242 * S, 18 * S); ctx.fill(); ctx.fillStyle = '#ff8a80'; setFont(ctx, 700, 26 * S, 'Oswald'); ctx.textAlign = 'center'; ctx.fillText('YOUNG USERS', 800 * S, 270 * S); ctx.fillText('TO ADULT PLACES', 800 * S, 420 * S); ctx.strokeStyle = '#e24b40'; ctx.lineWidth = 5 * S; ctx.beginPath(); ctx.moveTo(800 * S, 300 * S); ctx.lineTo(800 * S, 384 * S); ctx.stroke(); ctx.beginPath(); ctx.moveTo(780 * S, 364 * S); ctx.lineTo(800 * S, 388 * S); ctx.lineTo(820 * S, 364 * S); ctx.stroke(); ctx.textAlign = 'left';
    } else if (mode === 'records') {
      ['TESTING', 'RECORDS', 'INDEPENDENT RESEARCH'].forEach((lb, i) => { const y = 214 * S + i * 92 * S; ctx.fillStyle = '#0e2238'; rr(ctx, 48 * S, y, 600 * S, 70 * S, 16 * S); ctx.fill(); ctx.fillStyle = Z.cyan; ctx.beginPath(); ctx.arc(90 * S, y + 35 * S, 22 * S, 0, 7); ctx.fill(); ctx.strokeStyle = '#061120'; ctx.lineWidth = 7 * S; ctx.beginPath(); ctx.moveTo(78 * S, y + 36 * S); ctx.lineTo(87 * S, y + 46 * S); ctx.lineTo(103 * S, y + 24 * S); ctx.stroke(); ctx.fillStyle = '#eef5fb'; setFont(ctx, 700, 32 * S, 'Inter'); ctx.fillText(lb, 132 * S, y + 37 * S); });
      ctx.fillStyle = '#0e2238'; rr(ctx, 700 * S, 214 * S, 250 * S, 254 * S, 16 * S); ctx.fill(); for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(160,190,215,0.4)'; rr(ctx, 726 * S, 248 * S + i * 34 * S, (190 - (i % 3) * 34) * S, 10 * S, 5 * S); ctx.fill(); }
    } else if (mode === 'millions') {
      const R = rng(9); for (let i = 0; i < 130; i++) { const x = 60 * S + (i % 26) * 34 * S + (R() - 0.5) * 8 * S, y = 210 * S + Math.floor(i / 26) * 62 * S + Math.sin(t * 2 + i) * 4 * S; ctx.fillStyle = i % 7 === 0 ? Z.amber : Z.cyan; ctx.globalAlpha = 0.55 + 0.4 * Math.sin(t * 3 + i * 1.7); ctx.beginPath(); ctx.arc(x, y, 9 * S, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      ctx.fillStyle = '#eef5fb'; setFont(ctx, 700, 30 * S, 'Inter'); ctx.fillText('young users, one feed each', 60 * S, 500 * S);
    } else if (mode === 'show') {
      ctx.fillStyle = '#0e2238'; rr(ctx, 48 * S, 214 * S, 470 * S, 250 * S, 16 * S); ctx.fill(); ctx.fillStyle = Z.cyan; rr(ctx, 70 * S, 214 * S, 190 * S, 46 * S, 12 * S); ctx.fill(); ctx.fillStyle = '#061120'; setFont(ctx, 800, 24 * S, 'Inter'); ctx.textAlign = 'center'; ctx.fillText('EVIDENCE', 165 * S, 239 * S); ctx.textAlign = 'left';
      for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(170,200,225,0.45)'; rr(ctx, 80 * S, 300 * S + i * 30 * S, (380 - (i % 2) * 80) * S, 10 * S, 5 * S); ctx.fill(); }
      ctx.strokeStyle = Z.cyan; ctx.lineWidth = 12 * S; ctx.beginPath(); ctx.arc(560 * S, 360 * S, 78 * S, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(616 * S, 420 * S); ctx.lineTo(690 * S, 494 * S); ctx.stroke();
    }
  } else if (mode === 'bigger') {
    ctx.textAlign = 'left'; ctx.fillStyle = Z.cyan; setFont(ctx, 700, 26 * S, 'Oswald'); ctx.fillText('ZOOM OUT', 48 * S, 70 * S);
    const R = rng(21); for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const big = i === 3 && j === 1; const w = big ? 168 * S : 108 * S; const x = 40 * S + i * 132 * S, y = 130 * S + j * 106 * S; ctx.fillStyle = big ? Z.cyan : '#0f2740'; rr(ctx, x, y, w, 88 * S, 14 * S); ctx.fill(); ctx.fillStyle = big ? '#061120' : 'rgba(140,175,205,0.5)'; ctx.beginPath(); ctx.arc(x + w / 2, y + 34 * S, 16 * S, 0, 7); ctx.fill(); rr(ctx, x + w / 2 - 30 * S, y + 58 * S, 60 * S, 8 * S, 4 * S); ctx.fill(); }
  } else if (mode === 'design') {
    ctx.textAlign = 'left'; ctx.fillStyle = Z.cyan; setFont(ctx, 700, 26 * S, 'Oswald'); ctx.fillText('THE DESIGN OF THE ONLINE SPACE', 48 * S, 70 * S);
    const nodes = [[160, 180], [360, 130], [560, 210], [780, 140], [860, 330], [650, 360], [420, 330], [210, 350], [500, 470], [820, 490]]; ctx.strokeStyle = 'rgba(39,211,242,0.55)'; ctx.lineWidth = 4 * S; const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [0, 7], [2, 6], [6, 8], [5, 8], [4, 9], [8, 9], [1, 6]]; links.forEach(([a, b], i) => { ctx.globalAlpha = 0.35 + 0.5 * clamp(k * 1.4 - i * 0.03); ctx.beginPath(); ctx.moveTo(nodes[a][0] * S, nodes[a][1] * S); ctx.lineTo(nodes[b][0] * S, nodes[b][1] * S); ctx.stroke(); }); ctx.globalAlpha = 1; nodes.forEach(([x, y], i) => { ctx.fillStyle = i === 4 || i === 9 ? Z.amber : Z.cyan; ctx.beginPath(); ctx.arc(x * S, y * S, 15 * S, 0, 7); ctx.fill(); ctx.fillStyle = '#061120'; ctx.beginPath(); ctx.arc(x * S, y * S, 6 * S, 0, 7); ctx.fill(); });
  } else if (mode === 'title2' || mode === 'blank') {
    ctx.fillStyle = '#eef5fb'; setFont(ctx, 800, 70 * S, 'Oswald'); ctx.textAlign = 'center'; ctx.fillText('ZERO SHOT', W / 2, H / 2);
  } else { // source report card on the side monitors
    ctx.fillStyle = Z.cyan; setFont(ctx, 700, 24 * S, 'Oswald'); ctx.textAlign = 'left'; ctx.fillText(mode === 'doc' ? 'THE REPORT' : 'SOURCE', 36 * S, 58 * S);
    ctx.fillStyle = '#eef5fb'; setFont(ctx, 700, 34 * S, 'Oswald'); const lines = mode === 'doc' ? ['Revealing Reality', 'The OnlyFans Funnel', 'on Social Media'] : ['Documented pathways', 'Mainstream social media', 'to adult content'];
    lines.forEach((ln, i) => ctx.fillText(ln, 36 * S, 130 * S + i * 52 * S)); bar(36 * S, 290 * S, 220 * S, 6 * S, mode === 'doc' ? Z.amber : Z.cyan);
    ctx.fillStyle = Z.dim; setFont(ctx, 500, 21 * S, 'Inter'); ctx.fillText('think.revealingreality.co.uk', 36 * S, 334 * S);
  }
}

export { artsA, drawMonitor, sofa, floorLamp, roomBackdrop, nightWindow, plant, wallFrame, miniPhone, bokehBackdrop };
export function updateA(c) {
  const U = c.world.userData; if (!U.kind) return; const t = c.t, k = c.k;
  if (U.kind === 'couch') {
    const T = U.timmy, e = T.userData; const m = U.mode;
    if (m === 'close') {
      // startled: eyes wide, brows up, mouth open, head pulled back slightly
      express(T, { mouth: 0.34 + 0.1 * Math.sin(t * 2.2), smile: -0.5, brow: 0.9, blink: 0, lookX: 0, lookY: -0.3, nod: -0.3 + 0.04 * Math.sin(t * 1.5) });
      U.faceLight.intensity = 3.2 + 0.4 * Math.sin(t * 5.1); T.position.z = 0.14 - 0.04 * ease(clamp(k * 1.5));
      drift(c.camera, t, 0.008);
    } else {
      // relaxed scroll: small smile, head nods with the feed, thumb scrolls
      const smiling = 0.3 + 0.2 * Math.sin(t * 0.9);
      express(T, { mouth: 0.06, smile: smiling, brow: 0.05, blink: 0.5 + 0.5 * Math.sin(t * 1.4) > 0.94 ? 1 : 0, lookX: 0.1, lookY: -0.4, nod: -0.32 + 0.05 * Math.sin(t * 1.3) });
      poseArm(T, 'R', -0.95 + 0.03 * Math.sin(t * 1.6), 0.15, 0.22, -1.25 + 0.05 * Math.sin(t * 2.3));
      U.faceLight.intensity = 2.4 + 0.4 * Math.sin(t * 2.7);
      drift(c.camera, t, 0.02);
    }
    if (U.ph) U.ph.userData.scr.userData.redraw(t, c, { k }, 'couch' + Math.floor(t * 12));
  } else if (U.kind === 'phone') {
    U.ph.userData.scr.userData.redraw(t, c, { k }, 'ph' + Math.floor(t * 12));
    // thumb taps on the relevant control during 'tap' modes
    const tapK = U.mode === 'tap' ? clamp((k - 0.05) / 0.3) : 0; const tp = U.hand.userData.thumb;
    tp.position.y = -U.ph.userData.h * 0.2 + -0.04 * Math.sin(tapK * Math.PI); tp.position.x = 1 * (U.ph.userData.w / 2 + 0.12) - 0.03 * Math.sin(tapK * Math.PI);
    U.gl.material.opacity = (U.kindS === 'gate' ? 0.3 : 0.18) + 0.04 * Math.sin(t * 2.4);
    drift(c.camera, t, 0.012);
  } else if (U.kind === 'desk') {
    const mode = U.mode;
    U.center.userData.redraw(t, c, { k }, 'c' + mode + Math.floor(t * 12 * (mode === 'millions' || mode === 'question' || mode === 'design' ? 1 : 0)));
    U.left.userData.redraw(t, c, { k }, 'l' + mode + (mode === 'records' ? Math.floor(t * 8) : 0));
    U.right.userData.redraw(t, c, { k }, 'r' + mode);
    U.lampGlow.material.opacity = 0.36 + 0.05 * Math.sin(t * 7.3);
    drift(c.camera, t, 0.02);
  } else if (U.kind === 'scopeCards') {
    const i = U.m; const G = U.cards[i]; if (!G) return;
    // named card is pushed aside: slides out and dims
    const d = ease(clamp(k * 1.4)); const b = G.userData.base;
    G.position.set(b.x + (i === 0 ? -1.0 : i === 1 ? 0.2 : 1.0) * d, b.y - 0.12 * d, b.z + 0.9 * d); G.rotation.z = (i - 1) * 0.3 * d + (i === 1 ? 0.2 : 0); G.rotation.x = -0.22 + 1.0 * d; G.scale.setScalar(1 - 0.12 * d);
    U.lens.rotation.z = t * 0.8; U.lens.position.y = 1.58 + 0.06 * Math.sin(t * 2.2);
    drift(c.camera, t, 0.012);
  } else if (U.kind === 'scopePath') {
    const m = U.m; const kid = U.kid; const KU = kid.userData;
    U.redGlow.material.opacity = 0.24 + 0.08 * Math.sin(t * 2.6); U.cyanGlow.material.opacity = 0.22 + 0.06 * Math.sin(t * 2.1 + 1);
    U.shield.visible = m === 'child'; if (U.shield.visible) { U.shield.rotation.z = t * 0.5; U.shield.material.opacity = 0.7 + 0.2 * Math.sin(t * 3); }
    const qi = m.startsWith('q') ? Number(m[1]) : -1; U.Q.visible = qi >= 0;
    if (qi >= 0) U.qmarks.forEach((g, i) => { g.visible = true; g.scale.setScalar(i === qi ? 1.22 + 0.05 * Math.sin(t * 4) : 0.82); g.rotation.y = i === qi ? 0 : (i - qi) * 0.35; });
    // kid breathes and looks at the phone
    express(kid, { mouth: 0.05, smile: 0.3, blink: (t % 3.4) > 3.2 ? 1 : 0, lookX: -0.5, lookY: 0.2, nod: -0.1 + 0.03 * Math.sin(t * 1.8) });
    poseArm(kid, 'R', -0.3, 0, 0.08, -0.5); poseArm(kid, 'L', -0.2, 0, -0.08, -0.4);
    if (m === 'child') { kid.position.x = -1.5 + 0.1 * ease(k); kid.rotation.y = 0.4; }
    else { kid.position.x = -1.45; kid.rotation.y = 0.5; }
    U.arrowHead.position.y = 1.32 + 0.05 * Math.sin(t * 3.2);
    drift(c.camera, t, 0.015);
  } else if (U.kind === 'scopeGate') {
    const kid = U.kid, KU = kid.userData;
    // walk through the gap (from x=-1.9 to x=0.75), swinging legs and arms
    const walk = smooth(clamp(k * 1.15)); const kx = -1.9 + walk * 2.5; kid.position.x = kx; kid.rotation.y = -0.08;
    const ph = t * 5.2; KU.hipL.rotation.x = Math.sin(ph) * 0.5 * (walk > 0.02 && walk < 0.98 ? 1 : 0.1); KU.hipR.rotation.x = -Math.sin(ph) * 0.5 * (walk > 0.02 && walk < 0.98 ? 1 : 0.1);
    poseArm(kid, 'L', -Math.sin(ph) * 0.5, 0, -0.08, -0.3); poseArm(kid, 'R', Math.sin(ph) * 0.5, 0, 0.08, -0.3);
    express(kid, { mouth: 0.06, smile: 0.25, blink: 0, lookX: 0.6, lookY: -0.1 });
    // adult watches, concerned
    express(U.adult, { mouth: 0.05, smile: -0.4, brow: 0.5, blink: (t % 3.1) > 2.9 ? 1 : 0, lookX: 0.6, lookY: -0.2, turn: 0.2 });
    poseArm(U.adult, 'L', -0.15, 0, -0.06, -0.25); poseArm(U.adult, 'R', -0.15, 0, 0.06, -0.25);
    U.redGlow.material.opacity = 0.3 + 0.07 * Math.sin(t * 3.1);
    drift(c.camera, t, 0.015);
  }
}
