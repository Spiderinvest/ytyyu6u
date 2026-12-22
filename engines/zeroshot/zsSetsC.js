// zsSetsC.js — the five responsible parties, the verdict scale, the parental-warning living room,
// the final review desk, the bright room and the closing room.
import * as THREE from 'three';
import { Z, box, cyl, sph, plane, mat, glow, ring, glowSprite, blobShadow, labelPlane, iconPlane, iconTile, liveScreen, canvasTexture, makeCanvas, rr, setFont, person, express, poseArm, phone, handHold, lerp, clamp, smooth, ease, rng } from './zsKit.js';
import { cam, env, point, drift, bokehBackdrop } from './zsEnv.js';
import { sofa, floorLamp, roomBackdrop, nightWindow, plant, wallFrame } from './zsSetsA.js';
import { videoTile, drawGlyph, CAT } from './zsSetsB.js';
import { drawScreen } from './zsScreens.js';

function plaque(world, text, x, y, z, { w = 2.0, h = 0.4, color = Z.cyan, align = 'center', size = 0.62, ry = 0 } = {}) {
  const p = labelPlane(text, { w, h, pxW: 720, bg: 'rgba(6,15,28,0.95)', border: Z.cyan, color: '#eef5fb', align, size, weight: 700, accent: align === 'left' ? Z.cyan : null });
  p.position.set(x, y, z); p.rotation.y = ry; world.add(p); return p;
}

// ---------------------------------------------------------------- the five pedestals
function pedestal(world, x) {
  const g = new THREE.Group(); g.position.set(x, 0, 0); world.add(g);
  const b1 = box(1.9, 0.26, 1.9, '#102338', { tex: 'metal' }); b1.position.y = 0.13; g.add(b1);
  const b2 = cyl(0.78, 0.86, 0.3, 28, '#14293f', { tex: 'metal' }); b2.position.y = 0.42; g.add(b2);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.04, 8, 36), mat('#27d3f2', { e: '#27d3f2', ei: 0.4 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.57; g.add(rim);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.03, 8, 40), mat('#1b3a57', { e: '#27d3f2', ei: 0.2 })); ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.27; g.add(ring2);
  blobShadow(world, x, 0.1, 1.3, 1.1, 0.5, 0.015);
  return g;
}
function mkCreator(world, x) {
  const g = new THREE.Group(); g.position.set(x, 0.57, 0); world.add(g);
  // tripod + camera + ring light + phone
  const legM = '#2a4a6b'; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; const leg = cyl(0.035, 0.045, 1.45, 8, legM); leg.position.set(Math.cos(a) * 0.3, 0.66, Math.sin(a) * 0.3); leg.rotation.z = Math.cos(a) * 0.36; leg.rotation.x = -Math.sin(a) * 0.36; g.add(leg); }
  const post = cyl(0.045, 0.05, 0.55, 10, legM); post.position.y = 1.55; g.add(post);
  const cam = box(0.56, 0.38, 0.42, '#e8eef4', { tex: 'metal' }); cam.position.set(0, 1.98, 0.05); g.add(cam);
  const lens = cyl(0.15, 0.17, 0.24, 20, '#0d1c2f'); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.98, 0.36); g.add(lens); const lglass = cyl(0.11, 0.11, 0.03, 20, '#27d3f2', { e: '#27d3f2', ei: 0.6 }); lglass.rotation.x = Math.PI / 2; lglass.position.set(0, 1.98, 0.49); g.add(lglass);
  const rec = sph(0.035, '#ff5a48', { seg: 8, e: '#ff5a48', ei: 1.2 }); rec.position.set(0.2, 2.14, 0.27); g.add(rec);
  const rl = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 36), mat('#dbe6f0', { e: '#bfefff', ei: 0.4 })); rl.position.set(0, 2.25, 0.0); g.add(rl); const rlG = glowSprite('#bfefff', 1.9, 0.3); rlG.position.set(0, 2.25, 0.1); g.add(rlG);
  const ph = phone({ w: 0.3, h: 0.6, screen: { pxW: 160, pxH: 320, draw: (ctx, W, H, t, cc, st) => { ctx.fillStyle = '#0a1628'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ff7a1a'; rr(ctx, 14, 60, W - 28, 130, 14); ctx.fill(); ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(W / 2, 110, 24, 0, 7); ctx.fill(); ctx.fillStyle = Z.cyan; rr(ctx, 20, 220, W - 40, 44, 14); ctx.fill(); drawGlyph(ctx, 'link', W / 2, 242, 24, '#05101c'); } } });
  ph.position.set(0.62, 1.72, 0.12); ph.rotation.set(-0.1, -0.4, 0); g.add(ph);
  // promo warning + audience card (promo mode)
  const warn = iconTile('warning', Z.amber, { size: 0.5 }); warn.position.set(-0.62, 2.72, 0.1); g.add(warn); const warnGl = glowSprite('#f0a43a', 1.6, 0); warnGl.position.copy(warn.position); g.add(warnGl);
  const aud = videoTile('creator', { w: 0.72, h: 0.46, seed: 8, badge: 'play', border: Z.amber }); aud.position.set(-0.75, 1.6, 0.55); aud.rotation.y = 0.35; g.add(aud); const audGl = glowSprite('#f0a43a', 1.3, 0); audGl.position.copy(aud.position); g.add(audGl);
  // intent target (intent mode)
  const tgt = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 36), glow(Z.amber, 0.9)); tgt.position.set(0, 1.98, 0.62); g.add(tgt); const tgt2 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 28), glow(Z.amber, 0.9)); tgt2.position.set(0, 1.98, 0.63); g.add(tgt2); const tgtG = glowSprite('#f0a43a', 1.7, 0.3); tgtG.position.set(0, 1.98, 0.6); g.add(tgtG);
  return { g, warn, warnGl, aud, audGl, tgt, tgt2, tgtG, rec, rlG };
}
function mkPlatform(world, x) {
  const g = new THREE.Group(); g.position.set(x, 0.57, 0); world.add(g);
  for (let i = 0; i < 4; i++) { const s = box(1.1 - i * 0.1, 0.42, 0.9 - i * 0.08, '#102338', { tex: 'metal' }); s.position.y = 0.24 + i * 0.44; g.add(s); const led = box(0.5, 0.05, 0.03, Z.cyan, { e: Z.cyan, ei: 0.8 }); led.position.set(0, 0.3 + i * 0.44, 0.47 - i * 0.04); g.add(led); for (let k = 0; k < 3; k++) { const d = sph(0.03, k === 0 ? '#36d39b' : Z.cyan, { seg: 6, e: k === 0 ? '#36d39b' : Z.cyan, ei: 1 }); d.position.set(-0.36 + k * 0.12, 0.24 + i * 0.44, 0.47 - i * 0.04); g.add(d); } }
  const top = box(0.95, 0.5, 0.14, '#0d1c2f'); top.position.set(0, 2.3, 0.1); top.rotation.x = -0.35; g.add(top);
  const grid = [['funny', -0.3, 0.06], ['dance', 0.0, 0.06], ['promo', 0.3, 0.06], ['lifestyle', -0.3, -0.14], ['creator', 0.0, -0.14], ['game', 0.3, -0.14]].map(([k, dx, dy], i) => { const t = videoTile(k, { w: 0.26, h: 0.17, seed: 60 + i, badge: null }); t.position.set(dx, 2.3 + dy, 0.2 - dy * 0.5); t.rotation.x = -0.35; g.add(t); return t; });
  const glow = glowSprite('#27d3f2', 2.4, 0.26); glow.position.set(0, 1.9, 0.3); g.add(glow);
  // enforce: shield lock in front
  const shield = new THREE.Group(); shield.position.set(0, 1.35, 0.72); g.add(shield);
  const shP = iconPlane('shield', 0.86, Z.cyan); shield.add(shP); const lk = iconPlane('lock', 0.32, '#05101c'); lk.position.set(0, -0.02, 0.02); shield.add(lk); const shG = glowSprite('#27d3f2', 1.8, 0); shield.add(shG); shield.userData.gl = shG;
  // checks: turnstile + AGE card
  const turn = new THREE.Group(); turn.position.set(0, 0.9, 0.78); g.add(turn);
  const post = cyl(0.06, 0.07, 0.7, 10, '#1e3d5b'); post.position.y = 0.2; turn.add(post); const armG = new THREE.Group(); armG.position.y = 0.5; turn.add(armG); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; const arm = box(0.95, 0.06, 0.06, Z.amber, { e: Z.amber, ei: 0.5 }); arm.position.x = 0.0; arm.rotation.z = a; armG.add(arm); }
  const ageC = labelPlane('18+ CHECK', { w: 0.9, h: 0.28, pxW: 320, bg: 'rgba(6,15,28,0.95)', border: Z.amber, color: Z.amber, align: 'center', size: 0.7, weight: 700 }); ageC.position.set(0, 1.78, 0.8); turn.add(ageC);
  // safeguards: rail fence that rises + top shield
  const rails = new THREE.Group(); rails.position.set(0, 0.57, 1.05); g.add(rails);
  for (const dx of [-0.95, 0.95]) { const p = box(0.09, 1.25, 0.09, Z.cyan, { e: Z.cyan, ei: 0.5 }); p.position.set(dx, 0.62, 0); rails.add(p); }
  for (const dy of [0.42, 0.78, 1.12]) { const r = box(2.0, 0.075, 0.075, '#27d3f2', { e: '#27d3f2', ei: 0.7 }); r.position.set(0, dy, 0); rails.add(r); }
  const bigShield = iconPlane('shield', 1.15, Z.cyan, { op: 0.95 }); bigShield.position.set(0, 3.15, 0.2); g.add(bigShield); const bsG = glowSprite('#27d3f2', 2.6, 0); bsG.position.set(0, 3.15, 0.2); g.add(bsG);
  return { g, grid, glow, shield, turn, rails, bigShield, bsG };
}
function mkHub(world, x) {
  const g = new THREE.Group(); g.position.set(x, 0.57, 0); world.add(g);
  const col = cyl(0.16, 0.2, 1.5, 14, '#16324c', { tex: 'metal' }); col.position.y = 0.75; g.add(col);
  const page = videoTile('creator', { w: 1.15, h: 0.74, seed: 14, badge: null, border: Z.cyan }); page.position.set(0, 1.86, 0.05); page.rotation.x = -0.12; g.add(page);
  const pageG = glowSprite('#27d3f2', 2.0, 0.22); pageG.position.set(0, 1.86, 0.2); g.add(pageG);
  // branches to five small destinations
  const branches = []; const dests = [['video', 0], ['user', 1], ['lock', 2], ['music', 3], ['star', 4]];
  const pos = [[-1.15, 2.55, 0.2], [1.15, 2.55, 0.2], [1.55, 1.62, 0.35], [0.85, 0.95, 0.55], [-1.3, 1.5, 0.4]];
  pos.forEach(([dx, dy, dz], i) => {
    const br = box(0.72, 0.045, 0.045, '#27d3f2', { e: '#27d3f2', ei: 0.6 }); const mx = dx * 0.55, my = (1.86 + dy) / 2; br.position.set(mx, my, dz * 0.5); br.rotation.z = Math.atan2(dy - 1.86, dx); br.rotation.y = -0.3; g.add(br);
    const tile = new THREE.Group(); tile.position.set(dx, dy, dz + 0.1); g.add(tile);
    const isAdult = i === 2; const tp = iconTile(dests[i][0], isAdult ? Z.red : Z.cyan, { size: 0.48 }); tile.add(tp);
    if (isAdult) { const c18 = labelPlane('18+', { w: 0.3, h: 0.16, pxW: 120, transparent: true, color: '#ff9d94', align: 'center', size: 0.85, weight: 800 }); c18.position.set(0, -0.34, 0.05); tile.add(c18); }
    const gl = glowSprite(isAdult ? '#e24b40' : '#27d3f2', 1.1, 0.2); gl.position.copy(tile.position); g.add(gl);
    branches.push({ br, tile, gl, i });
  });
  // rules card (rules mode)
  const rules = new THREE.Group(); rules.position.set(0, 1.05, 0.95); g.add(rules);
  const rc = labelPlane(['RULES'], { w: 0.86, h: 0.36, pxW: 280, bg: 'rgba(6,15,28,0.95)', border: Z.cyan, color: Z.cyan, align: 'center', size: 0.78, weight: 800 }); rules.add(rc); const rbook = iconPlane('doc', 0.6, Z.cyan); rbook.position.set(0, 0.52, 0); rules.add(rbook);
  // child + low rail (children mode)
  const kid = person({ kid: true, top: '#d7a23c', topType: 'shirt', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', details: ['freckles'], scale: 0.8 }); kid.position.set(-0.95, 0.0, 1.15); kid.rotation.y = 0.5; g.add(kid);
  const lowRail = box(1.5, 0.07, 0.07, Z.amber, { e: Z.amber, ei: 0.5 }); lowRail.position.set(-0.35, 0.42, 0.95); g.add(lowRail); for (const dx of [-1.05, 0.35]) { const p = cyl(0.035, 0.035, 0.42, 8, Z.amber); p.position.set(dx, 0.21, 0.95); g.add(p); }
  return { g, branches, pageG, rules, kid, lowRail, rc };
}
function mkAdult(world, x) {
  const g = new THREE.Group(); g.position.set(x, 0.57, 0); world.add(g);
  const frame = box(2.05, 2.75, 0.3, '#0e2036', { tex: 'metal' }); frame.position.y = 1.45; g.add(frame);
  const door = box(1.5, 2.32, 0.12, '#4a1418'); door.position.set(0, 1.3, 0.18); g.add(door);
  const panel = box(1.2, 1.0, 0.03, '#3a0f13'); panel.position.set(0, 1.72, 0.25); g.add(panel); const panel2 = box(1.2, 0.9, 0.03, '#3a0f13'); panel2.position.set(0, 0.62, 0.25); g.add(panel2);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.34, 30), glow('#e24b40')); badge.position.set(0, 1.95, 0.28); g.add(badge);
  const bt = labelPlane('18+', { w: 0.64, h: 0.36, pxW: 260, transparent: true, color: '#fff', align: 'center', size: 0.9, weight: 800 }); bt.position.set(0, 1.95, 0.3); g.add(bt);
  const lock = iconPlane('lock', 0.42, '#ffb0a8'); lock.position.set(0.52, 1.18, 0.27); g.add(lock);
  const kn = sph(0.075, '#c9d6e2', { seg: 10 }); kn.position.set(-0.52, 1.18, 0.28); g.add(kn);
  const gl = glowSprite('#e24b40', 3.0, 0.3); gl.position.set(0, 1.5, 0.5); g.add(gl);
  // shield and law book on the plinth
  const shield = iconTile('shield', Z.cyan, { size: 0.52 }); shield.position.set(-0.72, 0.52, 0.82); shield.rotation.y = 0.35; g.add(shield); const sg = glowSprite('#27d3f2', 1.4, 0.22); sg.position.copy(shield.position); g.add(sg);
  const law = iconTile('book', Z.amber, { size: 0.48 }); law.position.set(0.72, 0.52, 0.82); law.rotation.y = -0.35; g.add(law); const lg2 = glowSprite('#f0a43a', 1.3, 0.2); lg2.position.copy(law.position); g.add(lg2);
  return { g, shield, sg, law, lg2, gl };
}
function mkParent(world, x) {
  const g = new THREE.Group(); g.position.set(x, 0, 0); world.add(g);
  const rug = cyl(1.25, 1.25, 0.05, 32, '#16324b', { tex: 'carpet' }); rug.position.y = 0.03; g.add(rug);
  const adult = person({ top: '#2f8f9a', topType: 'shirt', pants: '#22384f', hairStyle: 'long', hair: '#3a2418', details: ['earring'], scale: 0.98 }); adult.position.set(-0.42, 0.06, 0.15); adult.rotation.y = 0.25; g.add(adult);
  const kid = person({ kid: true, top: '#d7a23c', topType: 'hoodie', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', details: ['freckles'], scale: 0.8 }); kid.position.set(0.5, 0.06, 0.35); kid.rotation.y = -0.3; g.add(kid);
  blobShadow(world, x, 0.3, 1.2, 0.9, 0.45, 0.06);
  const tabS = { pxW: 270, pxH: 190, draw: (ctx, W, H, t, cc, st) => { ctx.fillStyle = '#0a1a2c'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = Z.cyan; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 6, 40, 0, 7); ctx.fill(); drawGlyph(ctx, 'shield', W / 2, H / 2 - 6, 44, '#05101c'); ctx.fillStyle = '#eaf3fa'; setFont(ctx, 700, 22, 'Inter'); ctx.textAlign = 'center'; ctx.fillText('safe', W / 2, H - 26); } };
  const tab = phone({ w: 0.62, h: 0.44, screen: tabS }); tab.scale.setScalar(1.0); tab.position.set(0.04, 1.02, 0.62); tab.rotation.x = -0.9; tab.rotation.z = 0.04; g.add(tab);
  // many screens orbiting (many mode)
  const orbit = new THREE.Group(); orbit.position.set(0.1, 1.65, 0.2); g.add(orbit); const orbs = []; const kinds = ['funny', 'game', 'dance', 'lifestyle', 'promo', 'creator', 'car', 'travel'];
  kinds.forEach((k, i) => { const tl = videoTile(k, { w: 0.46, h: 0.3, seed: 80 + i, badge: i === 4 ? 'link' : 'play' }); orbit.add(tl); orbs.push(tl); });
  return { g, adult, kid, tab, orbit, orbs };
}

const artsC = {
  // =============================================================== the five responsible parties
  party(c) {
    const { world } = c; const idx = c.p.idx ?? 0, m = c.p.mode ?? 'base'; env(c, '#050a13', 13, 48);
    bokehBackdrop(world, { z: -7.2, y: 2.4, spots: [[200, 220, 300, '#27d3f2', 0.14], [1100, 300, 320, '#1a5f9a', 0.16], [640, 560, 300, '#0f3f66', 0.14]] });
    const fl = box(26, 0.3, 9, '#0b1a2d', { tex: 'tile', rep: [11, 5] }); fl.position.set(0, -0.15, 0.6); world.add(fl);
    const xs = [-4.5, -2.25, 0, 2.25, 4.5]; xs.forEach((x) => pedestal(world, x));
    const creator = mkCreator(world, xs[0]), plat = mkPlatform(world, xs[1]), hub = mkHub(world, xs[2]), adultD = mkAdult(world, xs[3]), parent = mkParent(world, xs[4]);
    const names = ['1  ·  THE CREATOR', '2  ·  THE PLATFORM', '3  ·  THE LINK-IN-BIO SERVICE', '4  ·  THE ADULT DESTINATION', '5  ·  THE PARENT'];
    const plaques = xs.map((x, i) => plaque(world, names[i], x, 0.86, 1.42, { w: 2.15, h: 0.34, color: i === 4 ? Z.amber : Z.cyan, size: 0.56 }));
    // cyan guardrail across the whole system (all / system beat)
    const guard = new THREE.Group(); world.add(guard); const grails = [];
    for (let i = 0; i < 3; i++) { const r = box(22, 0.085, 0.085, '#27d3f2', { e: '#27d3f2', ei: 0.7 }); r.position.set(0, 0.62 + i * 0.36, 2.25); guard.add(r); grails.push(r); }
    for (let i = 0; i < 11; i++) { const p = box(0.1, 1.15, 0.1, Z.cyan, { e: Z.cyan, ei: 0.5 }); p.position.set(-10 + i * 2.0, 0.58, 2.25); guard.add(p); }
    const gshield = iconPlane('shield', 1.5, Z.cyan); gshield.position.set(0, 4.35, 1.2); world.add(gshield); const gsg = glowSprite('#27d3f2', 4.2, 0); gsg.position.set(0, 4.35, 1.2); world.add(gsg);
    // lights: a cool key on the active pedestal
    const key = point(world, '#bfefff', 0, 14, 0, 3.2, 3.2); world.add(key);
    world.userData = { kind: 'party', idx, m, xs, creator, plat, hub, adultD, parent, plaques, guard, gshield, gsg, key };
    if (idx === 'wide') cam(c, 0, 2.2, 11.5, 0, 1.5, 0.4, 36);
    else if (idx === 'all') cam(c, 0.2 + 0.4 * Math.sin(t2(c) * 0.15), 2.15, 10.6, 0.0, 1.75, 0.6, 36);
    else { const x = xs[idx]; cam(c, x * 0.62 + 0.55, 1.72, 5.5, x * 0.85, 1.42, 0.6, 33); }
  },
  ...artsC_rest(),
};

// the remaining arts are defined as functions below and merged in (keeps this file readable)
function artsC_rest() { return { scale: artScale, parentHome: artParentHome, finalDesk: artFinalDesk, brightRoom: artBrightRoom, endRoom: artEndRoom }; }
function t2(c) { return c.t; }

// =============================================================== the verdict scale
function artScale(c) {
  const { world } = c; const m = c.p.mode ?? 'question'; env(c, '#050a13', 12, 46);
  bokehBackdrop(world, { z: -6.6, y: 2.6, spots: [[190, 220, 280, '#27d3f2', 0.14], [1090, 280, 300, '#1a5f9a', 0.15], [640, 120, 260, '#f0a43a', 0.1]] });
  const fl = box(24, 0.3, 10, '#0b1a2d', { tex: 'tile', rep: [10, 5] }); fl.position.set(0, -0.15, 0.8); world.add(fl);
  // plinth: three steps
  const s1 = box(5.6, 0.24, 3.0, '#102338', { tex: 'metal' }); s1.position.y = 0.12; world.add(s1);
  const s2 = box(4.4, 0.24, 2.2, '#14293f', { tex: 'metal' }); s2.position.y = 0.36; world.add(s2);
  const s3 = box(3.2, 0.22, 1.5, '#18314b', { tex: 'metal' }); s3.position.y = 0.59; world.add(s3);
  blobShadow(world, 0, 0.4, 3.4, 2.0, 0.5, 0.015, '#01030a');
  const colM = '#c9962f';
  // column: two slim pillars + a beam
  const c1 = box(0.22, 3.2, 0.22, colM, { tex: 'metal' }); c1.position.y = 2.3; world.add(c1); const c2 = box(0.34, 0.2, 0.34, colM, { tex: 'metal' }); c2.position.y = 0.78; world.add(c2);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), mat(colM, { tex: 'metal' })); fin.position.y = 4.02; world.add(fin);
  const pivot = new THREE.Group(); pivot.position.set(0, 3.86, 0); world.add(pivot);
  const hubP = cyl(0.16, 0.16, 0.3, 18, colM, { tex: 'metal' }); hubP.rotation.x = Math.PI / 2; pivot.add(hubP);
  const beam = box(4.7, 0.13, 0.17, colM, { tex: 'metal' }); pivot.add(beam); const beamGlow = box(4.72, 0.03, 0.2, Z.cyan, { e: Z.cyan, ei: 0.25 }); pivot.add(beamGlow);
  // pans hang from the beam ends and stay upright
  const pans = [-1, 1].map((side) => {
    const hg = new THREE.Group(); pivot.add(hg); hg.position.set(side * 2.25, 0, 0);
    for (const [dx, dz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) { const ch = cyl(0.016, 0.016, 1.28, 6, '#d8b25a'); ch.position.set(dx * 0.5, -0.64, dz * 0.5); ch.rotation.z = dx * 0.35; ch.rotation.x = -dz * 0.35; hg.add(ch); }
    const dish = cyl(0.86, 0.72, 0.1, 34, colM, { tex: 'metal' }); dish.position.y = -1.32; hg.add(dish);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.05, 8, 36), mat('#e0b45a', { tex: 'metal' })); rim.rotation.x = Math.PI / 2; rim.position.y = -1.27; hg.add(rim);
    world.add(hg); return { hg, side };
  });
  const panLabelL = plaque(world, 'GUILTY', -2.25, 1.3, 0.86, { w: 1.5, h: 0.42, color: Z.red, size: 0.8 }); const panLabelR = plaque(world, 'NOT GUILTY', 2.25, 1.3, 0.86, { w: 1.9, h: 0.42, color: Z.cyan, size: 0.8 });
  // the verdict plate on the front of the plinth
  const verdict = labelPlane([{ s: 'EVIDENCE NEEDED', w: 800, k: 1.0 }], { w: 2.5, h: 0.46, pxW: 900, bg: 'rgba(27,20,8,0.96)', border: Z.amber, color: '#ffd48a', align: 'center', size: 0.74, weight: 800 }); verdict.position.set(0, 0.56, 1.42); verdict.rotation.x = -0.32; world.add(verdict);
  const verdictGl = glowSprite('#f0a43a', 2.8, 0); verdictGl.position.set(0, 0.7, 1.5); world.add(verdictGl);
  // weak "not proof" cards (ride on the GUILTY pan)
  const weakDefs = [['adult subscription', 'account'], ['a suggestive', 'video'], ['a link a child', 'could click']];
  const weak = weakDefs.map((t, i) => { const p = labelPlane(t.map((s) => ({ s, w: 600 })), { w: 1.2, h: 0.5, pxW: 420, bg: 'rgba(9,20,36,0.96)', border: '#3f6a8c', color: '#dbe8f2', align: 'center', size: 0.62 }); world.add(p); return p; });
  // heavy evidence crates (GUILTY pan, deep drop)
  const heavyDefs = [['knowingly aims at', 'minors'], ['asks children for', 'sexual content'], ['breaks', 'child-protection law']];
  const heavy = heavyDefs.map((t, i) => { const g = new THREE.Group(); const b = box(1.25, 0.56, 0.4, '#3a1418', { tex: 'metal', e: '#e24b40', ei: 0.2 }); g.add(b); const e = box(1.29, 0.05, 0.42, Z.red, { e: Z.red, ei: 0.6 }); e.position.y = 0.28; g.add(e); const l = labelPlane(t.map((s) => ({ s, w: 700 })), { w: 1.14, h: 0.46, pxW: 420, transparent: true, color: '#ffe2de', align: 'center', size: 0.66 }); l.position.z = 0.21; g.add(l); world.add(g); return g; });
  // evidence needed: five plates laid out on the table in front
  const needDefs = ['real posts', 'real links', 'who it was for', 'what the creator knew', 'law or policy broken'];
  const need = needDefs.map((t, i) => { const p = labelPlane([{ s: t, w: 700 }], { w: 1.42, h: 0.48, pxW: 440, bg: 'rgba(7,17,30,0.96)', border: Z.cyan, color: '#eef5fb', align: 'center', size: 0.6 }); p.position.set((i - 2) * 1.52, 0.22, 2.25); world.add(p); return p; });
  // the three things that must NOT tip the scale: they sit on the NOT GUILTY pan and fall away
  const dropDefs = [['ASSUMPTIONS'], ['INTERNET ANGER'], ['PERSONAL APPROVAL']];
  const drop = dropDefs.map((t, i) => { const p = labelPlane([{ s: t[0], w: 700 }], { w: 1.28, h: 0.42, pxW: 420, bg: 'rgba(40,20,10,0.96)', border: '#a8642c', color: '#ffd9a8', align: 'center', size: 0.64 }); world.add(p); return p; });
  // magnifier for the 'look' beat
  const mag = new THREE.Group(); world.add(mag); mag.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 36), mat(Z.cyan, { e: Z.cyan, ei: 0.6 }))); const ml = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fe6f7'), transparent: true, opacity: 0.2, toneMapped: false, side: THREE.DoubleSide })); mag.add(ml); const mh = cyl(0.055, 0.07, 0.7, 10, '#1d3b59'); mh.position.set(0.56, -0.5, 0); mh.rotation.z = -0.78; mag.add(mh); mag.visible = false;
  if (m === 'need') cam(c, 0.1 + 1.3 * smooth(clamp(c.k * 1.2)), 1.15, 5.4, 0.1 + 1.1 * smooth(clamp(c.k * 1.2)), 0.6, 2.1, 34);
  else if (m === 'big') cam(c, 0.3, 2.6, 11.4, 0.0, 2.05, 0.3, 33);
  else if (m === 'rest' || m === 'settle' || m === 'level' || m === 'needed') cam(c, 0.3, 2.15, 8.4, 0.0, 1.85, 0.3, 33);
  else if (m === 'heavy') cam(c, -0.4, 2.2, 8.4, -0.2, 1.92, 0.4, 33);
  else if (m === 'look') cam(c, -0.9, 1.7, 5.6, -0.9, 1.3, 0.8, 32);
  else cam(c, 0.25, 2.2, 9.2, 0.0, 2.12, 0.2, 33);
  world.userData = { kind: 'scale', m, pivot, pans, panLabelL, panLabelR, verdict, verdictGl, weak, heavy, need, drop, mag, beamGlow, c1 };
}

// =============================================================== the parental-warning living room
function artParentHome(c) {
  const { world } = c; const m = c.p.mode ?? 'watch'; env(c, '#060c16', 9, 34);
  roomBackdrop(world); nightWindow(world, 3.5, 2.7, -3.36, 2.4, 2.8); wallFrame(world, -2.4, 3.2, -3.34, 1.0, 0.8, 'photo'); wallFrame(world, -1.25, 3.25, -3.34, 0.7, 0.9, 'lens');
  const rug = box(5.8, 0.04, 3.2, '#16324b', { tex: 'carpet', rep: [3, 2] }); rug.position.set(0, 0.02, 1.0); world.add(rug);
  const sf = sofa(world, 0, 0.1, '#24405c'); const lamp = floorLamp(world, -3.0, 0, -1.4, '#f0a43a', 0.9); const pl = plant(world, 4.25, 0, -1.8, 1.2);
  const K = { p: 0.98, k: 0.72 };
  const parent = person({ top: '#2f8f9a', topType: 'shirt', pants: '#22384f', hairStyle: 'bun', hair: '#3a2418', details: ['earring', 'glasses'], lip: '#a8564a', pose: 'sit' });
  parent.position.set(-0.72, 0.67 - 0.88 * K.p - 0.17, 0.14); parent.rotation.y = 0.1; world.add(parent);
  const kid = person({ kid: true, top: '#d7a23c', topType: 'hoodie', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', details: ['freckles', 'braces'], pose: 'sit' });
  kid.position.set(0.62, 0.67 - 0.88 * K.k - 0.17, 0.14); kid.rotation.y = -0.1; world.add(kid);
  // the child's phone (held by the kid's right hand)
  const pS = { pxW: 270, pxH: 550, draw: (ctx, W, H, t, cc, st) => drawScreen(ctx, W, H, t, cc, { kind: st.kind, mode: st.mode, k: st.k }) };
  const ph = phone({ w: 0.46, h: 0.94, screen: pS }); kid.userData.handR.add(ph); ph.position.set(0.02, -0.5, 0.1); ph.rotation.set(-0.5, 0.2, 0.05);
  const phoneGl = glowSprite('#8ee9fa', 1.6, 0.3); phoneGl.position.set(0.9, 1.25, 0.6); world.add(phoneGl);
  const faceLight = point(world, '#bfefff', 2.4, 3, 0.8, 1.35, 1.0); world.add(faceLight);
  // the dark door at right + glowing path thread (path mode)
  const door = new THREE.Group(); door.position.set(4.6, 0, -1.2); door.rotation.y = -0.4; world.add(door); door.add(box(1.3, 2.5, 0.16, '#0e2036')); const dd = box(1.0, 2.2, 0.08, '#4a1418'); dd.position.set(0, -0.1, 0.1); door.add(dd); const dgl = glowSprite('#e24b40', 2.6, 0.26); dgl.position.set(4.5, 1.4, -1.0); world.add(dgl); const d18 = labelPlane('18+', { w: 0.6, h: 0.34, pxW: 220, transparent: true, color: '#ff9d94', align: 'center', size: 0.9, weight: 800 }); d18.position.set(4.52, 1.75, -0.95); d18.rotation.y = -0.4; world.add(d18);
  const thread = []; for (let i = 0; i < 14; i++) { const s = sph(0.05, i < 11 ? Z.cyan : Z.red, { seg: 8, e: i < 11 ? Z.cyan : Z.red, ei: 1.1 }); world.add(s); thread.push(s); }
  // glowing link warning above the phone (talk/reassure)
  const linkWarn = iconTile('link', Z.cyan, { size: 0.5 }); linkWarn.position.set(0.86, 2.1, 0.5); world.add(linkWarn); const lwGl = glowSprite('#27d3f2', 1.8, 0); lwGl.position.copy(linkWarn.position); world.add(lwGl);
  // big 3D control phone + toggles on the coffee table (controls mode)
  const ctl = new THREE.Group(); ctl.position.set(0.0, 1.2, 2.15); world.add(ctl);
  const tbl = box(2.4, 0.1, 1.3, '#20364e', { tex: 'wood' }); tbl.position.set(0, 0.5, 2.15); world.add(tbl);
  const cp = phone({ w: 0.78, h: 1.5, screen: { pxW: 300, pxH: 580, draw: (ctx, W, H, t, cc, st) => { ctx.fillStyle = '#07101c'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#0e2238'; rr(ctx, 24, 70, W - 48, 150, 20); ctx.fill(); ctx.fillStyle = Z.cyan; ctx.beginPath(); ctx.arc(W / 2, 132, 42, 0, 7); ctx.fill(); drawGlyph(ctx, 'shield', W / 2, 132, 46, '#05101c'); ctx.fillStyle = '#eaf3fa'; setFont(ctx, 700, 26, 'Inter'); ctx.textAlign = 'center'; ctx.fillText('Protected', W / 2, 262); [['Parental controls', 0], ['Privacy settings', 1], ['Age-restricted sites', 2]].forEach(([lb], i) => { const y = 310 + i * 82; ctx.fillStyle = '#0e2238'; rr(ctx, 20, y, W - 40, 62, 16); ctx.fill(); ctx.fillStyle = '#dbe8f2'; setFont(ctx, 600, 19, 'Inter'); ctx.textAlign = 'left'; ctx.fillText(lb, 36, y + 32); const on = clamp(st.k * 3.4 - i * 0.8); ctx.fillStyle = on > 0.5 ? Z.cyan : '#2a4258'; rr(ctx, W - 106, y + 13, 62, 34, 17); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W - 90 + 32 * on, y + 30, 12, 0, 7); ctx.fill(); }); } } });
  cp.position.set(0.0, 1.42, 2.15); cp.rotation.set(-0.06, -0.12, 0); ctl.add(cp); const holder = new THREE.Group(); holder.position.set(0, 0.5, 0); ctl.add(holder);
  const ctlGlow = ring(0.82, 0.04, Z.cyan); ctlGlow.position.set(0, 1.42, 2.1); ctlGlow.rotation.y = 0; world.add(ctlGlow);
  const ctlShield = iconPlane('shield', 0.9, Z.cyan); ctlShield.position.set(0, 2.72, 2.15); world.add(ctlShield); const csGl = glowSprite('#27d3f2', 2.4, 0); csGl.position.set(0, 2.72, 2.15); world.add(csGl);
  ctl.visible = false; ctlGlow.visible = false; ctlShield.visible = false; csGl.visible = false;
  // framing
  if (m === 'controls') cam(c, 0.0, 1.55, 5.0, 0.0, 1.32, 2.0, 32);
  else if (m === 'path') cam(c, 0.6, 1.7, 6.2, 1.0, 1.3, 0.6, 34);
  else if (m === 'talk' || m === 'reassure') cam(c, 0.05, 1.45, 3.6, 0.0, 1.3, 0.3, 31);
  else if (m === 'safe') cam(c, 0.2, 1.55, 4.4, 0.0, 1.25, 0.3, 32);
  else if (m === 'check') cam(c, -0.4, 1.55, 4.2, 0.2, 1.25, 0.4, 32);
  else cam(c, 1.3, 1.65, 5.6, -0.1, 1.25, 0.2, 34);
  world.userData = { kind: 'parentHome', m, parent, kid, ph, phoneGl, faceLight, door, dgl, d18, thread, linkWarn, lwGl, ctl, ctlGlow, ctlShield, csGl, cp, ctlGlowR: ctlGlow, lamp };
}

// =============================================================== final review desk with the physical models
function artFinalDesk(c) {
  const { world } = c; const m = c.p.mode ?? 'establish'; env(c, '#040912', 9, 34);
  const back = box(20, 8.5, 0.3, '#0c1c30', { tex: 'wall', rep: [7, 3] }); back.position.set(0, 3.3, -3.4); world.add(back);
  const sign = labelPlane([{ s: 'ZERO SHOT', font: 'Oswald', w: 700, k: 1.5 }, { s: 'INVESTIGATION 001', font: 'Oswald', w: 500, k: 0.72, c: Z.cyan }], { w: 3.1, h: 0.86, pxW: 760, transparent: true, color: Z.white, align: 'center', size: 0.34 }); sign.position.set(0, 3.7, -3.2); world.add(sign);
  const fl = box(22, 0.3, 14, '#081322', { tex: 'carpet', rep: [5, 4] }); fl.position.set(0, -0.15, 2.5); world.add(fl);
  const top = box(7.6, 0.16, 3.4, '#1a314a', { tex: 'wood', rep: [3, 1] }); top.position.set(0, 0.95, 0.35); world.add(top);
  for (const s of [-1, 1]) { const side = box(0.18, 0.95, 3.1, '#12243a'); side.position.set(s * 3.4, 0.48, 0.35); world.add(side); }
  blobShadow(world, 0, 0.8, 4.2, 1.5, 0.45);
  // left: the report folder + magnifier; centre: mini funnel model on a stand; right: mini balance
  const fold = new THREE.Group(); fold.position.set(-2.35, 1.06, 1.1); fold.rotation.y = 0.3; world.add(fold);
  fold.add(box(1.65, 0.06, 2.0, '#e9eff5', { tex: 'paper' })); const tag = box(1.69, 0.03, 0.46, Z.cyan); tag.position.set(0, 0.035, -0.74); fold.add(tag);
  const flab = labelPlane([{ s: 'REVEALING REALITY', w: 700, k: 0.62, c: Z.cyan }, { s: 'The OnlyFans Funnel', w: 700, k: 1.2 }, { s: 'on Social Media', w: 700, k: 1.2 }], { w: 1.3, h: 0.76, pxW: 640, transparent: true, color: '#12243a', align: 'left', size: 0.42 }); flab.rotation.x = -Math.PI / 2; flab.position.set(0.02, 0.04, 0.06); fold.add(flab);
  const foldGl = glowSprite('#27d3f2', 2.4, 0.12); foldGl.position.set(-2.3, 1.2, 1.1); world.add(foldGl);
  // the funnel model
  const fm = new THREE.Group(); fm.position.set(0.35, 1.05, 0.55); world.add(fm);
  const fbase = cyl(1.05, 1.2, 0.16, 30, '#102338', { tex: 'metal' }); fbase.position.y = 0.08; fm.add(fbase);
  const mk = (rt, rb, h, y, ci) => { const sh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 32, 1, true), new THREE.MeshLambertMaterial({ color: new THREE.Color('#1f4c72'), emissive: new THREE.Color('#27d3f2'), emissiveIntensity: 0.25, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })); sh.position.y = y; fm.add(sh); const rm = new THREE.Mesh(new THREE.TorusGeometry(rt, 0.045, 8, 36), mat('#27d3f2', { e: '#27d3f2', ei: ci })); rm.rotation.x = Math.PI / 2; rm.position.y = y + h / 2; fm.add(rm); return { sh, rm, y }; };
  const rings = [mk(1.15, 0.76, 0.52, 1.52, 1.2), mk(0.76, 0.68, 0.42, 1.05, 1.1), mk(0.68, 0.42, 0.44, 0.62, 1.1), mk(0.42, 0.3, 0.4, 0.2, 1.2)];
  const tray = cyl(0.46, 0.38, 0.24, 26, '#3a0f15', { tex: 'metal' }); tray.position.set(0.95, 0.12, 0.65); fm.add(tray); const t18 = labelPlane('18+', { w: 0.5, h: 0.26, pxW: 180, transparent: true, color: '#ff9d94', align: 'center', size: 0.9, weight: 800 }); t18.position.set(0.95, 0.16, 1.08); fm.add(t18);
  const fmGlow = glowSprite('#27d3f2', 3.2, 0.16); fmGlow.position.set(0.1, 1.0, 0.55); world.add(fmGlow);
  // path arrow through the model (lights up in 'paths')
  const fpath = []; for (let i = 0; i < 6; i++) { const s = sph(0.06, Z.cyan, { seg: 8, e: Z.cyan, ei: 1.2 }); fm.add(s); fpath.push(s); }
  // the mini balance
  const bal = new THREE.Group(); bal.position.set(2.55, 1.05, 0.95); world.add(bal); const gold = '#c9962f';
  bal.add(box(0.9, 0.1, 0.7, '#102338', { tex: 'metal' })); const c1 = cyl(0.035, 0.045, 1.1, 8, gold, { tex: 'metal' }); c1.position.y = 0.6; bal.add(c1);
  const bp = new THREE.Group(); bp.position.y = 1.18; bal.add(bp); const bb = box(1.5, 0.06, 0.08, gold, { tex: 'metal' }); bp.add(bb); const ep = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(gold, { tex: 'metal' })); ep.position.y = 0.02; bp.add(ep);
  const bpans = [-1, 1].map((s) => { const d = cyl(0.28, 0.24, 0.045, 20, gold, { tex: 'metal' }); d.position.set(s * 0.72, -0.42, 0); bp.add(d); const ch = cyl(0.01, 0.01, 0.42, 5, '#d8b25a'); ch.position.set(s * 0.72, -0.21, 0); bp.add(ch); return d; });
  const vplate = labelPlane('EVIDENCE NEEDED', { w: 1.05, h: 0.24, pxW: 380, bg: 'rgba(27,20,8,0.96)', border: Z.amber, color: '#ffd48a', align: 'center', size: 0.72, weight: 800 }); vplate.position.set(2.55, 0.98, 1.32); world.add(vplate);
  const balGlow = glowSprite('#f0a43a', 2.0, 0); balGlow.position.set(2.55, 1.87, 1.0); world.add(balGlow);
  // monitors behind
  const monG = new THREE.Group(); monG.position.set(0.0, 2.55, -1.25); world.add(monG); monG.add(box(3.0, 1.46, 0.08, '#0a1524'));
  const mon = liveScreen(2.86, 1.34, 1000, 468, (ctx, W, H, t, cc, st) => {
    ctx.fillStyle = '#061120'; ctx.fillRect(0, 0, W, H); const S = W / 1000; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = Z.cyan; setFont(ctx, 700, 26 * S, 'Oswald'); ctx.fillText('W H A T   W E   E S T A B L I S H E D', 44 * S, 56 * S);
    const lines = ['Mainstream social media can hold', 'promo paths toward adult subscription platforms.', '', 'Researchers have documented these paths.', 'Feeds can show young users more of the same.'];
    lines.forEach((ln, i) => { ctx.fillStyle = i === 0 ? '#eef5fb' : '#c6d6e4'; setFont(ctx, i === 0 ? 600 : 500, 34 * S, 'Inter'); if (ln) ctx.fillText(ln, 44 * S, 134 * S + i * 54 * S); });
    ctx.fillStyle = Z.amber; rr(ctx, 44 * S, H - 86 * S, 350 * S, 50 * S, 25 * S); ctx.fill(); ctx.fillStyle = '#1b1204'; setFont(ctx, 800, 24 * S, 'Inter'); ctx.fillText('EVIDENCE NEEDED', 70 * S, H - 60 * S);
  }); mon.position.z = 0.05; monG.add(mon); const monGlow = glowSprite('#27d3f2', 4.2, 0.12); monGlow.position.set(0, 2.55, -1.1); world.add(monGlow);
  const lampG = glowSprite('#f0a43a', 2.4, 0.28); lampG.position.set(-3.3, 2.3, -0.6); world.add(lampG); point(world, '#f0c48a', 6, 8, -2.9, 2.6, 0.0); point(world, '#bfefff', 4.5, 8, 0.4, 2.4, 2.2);
  if (m === 'docs') cam(c, -1.4, 1.9, 4.4, -1.7, 1.25, 0.9, 32);
  else if (m === 'paths') cam(c, 0.35, 1.95, 5.0, 0.35, 1.4, 0.5, 32);
  else cam(c, 0.2, 2.0, 6.6, 0.05, 1.6, 0.2, 33);
  world.userData = { kind: 'finalDesk', m, mon, fm, rings, fpath, fmGlow, foldGl, bal, bp, balGlow, vplate, monGlow, t18 };
}

// =============================================================== the bright room: children explore, learn, have fun
function artBrightRoom(c) {
  const { world } = c; const m = c.p.mode ?? 'normal'; env(c, '#0a1828', 10, 36);
  const back = box(20, 8.5, 0.3, '#15304a', { tex: 'wall', rep: [6, 3] }); back.position.set(0, 3.3, -3.3); world.add(back);
  const fl = box(22, 0.3, 14, '#173650', { tex: 'carpet', rep: [5, 4] }); fl.position.set(0, -0.15, 2.5); world.add(fl);
  nightWindow(world, -3.4, 2.8, -3.1, 2.6, 2.9); // big window: now bright with stars and a warm horizon
  wallFrame(world, 1.1, 3.35, -3.12, 0.8, 0.62, 'photo'); wallFrame(world, 2.1, 3.45, -3.12, 0.6, 0.76, 'lens'); wallFrame(world, 3.05, 3.3, -3.12, 0.8, 0.62, 'photo');
  // desk with books, globe, telescope, tablet
  const desk = box(3.2, 0.12, 1.3, '#2a5a7c', { tex: 'wood' }); desk.position.set(0.2, 0.95, -0.6); world.add(desk);
  for (const s of [-1, 1]) for (const tz of [-0.5, 0.5]) { const leg = box(0.12, 0.92, 0.12, '#1c3d5a'); leg.position.set(0.2 + s * 1.45, 0.46, -0.6 + tz * 0.95); world.add(leg); }
  for (let i = 0; i < 4; i++) { const b = box(0.1, 0.42, 0.3, ['#2fb6cf', '#f0a43a', '#e24b40', '#8ee9fa'][i]); b.position.set(-1.0 + i * 0.13, 1.22, -0.75); b.rotation.z = i === 3 ? 0.28 : 0; world.add(b); }
  const globe = new THREE.Group(); globe.position.set(-0.35, 1.42, -0.62); world.add(globe); globe.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), mat('#2a8fb0', { e: '#27d3f2', ei: 0.12 }))); const gr = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 28), mat('#e0b45a')); gr.rotation.x = 1.1; globe.add(gr); globe.add(cyl(0.08, 0.1, 0.04, 14, '#1c3d5a'));
  const tele = new THREE.Group(); tele.position.set(1.05, 1.28, -0.55); tele.rotation.z = -0.5; tele.rotation.y = -0.3; world.add(tele);
  tele.add(cyl(0.1, 0.13, 0.9, 18, '#dbe6f0', { tex: 'metal' })); const tel2 = cyl(0.13, 0.11, 0.2, 18, '#1c3d5a'); tel2.position.y = 0.5; tele.add(tel2); const lensG = cyl(0.1, 0.1, 0.03, 16, '#27d3f2', { e: '#27d3f2', ei: 0.6 }); lensG.position.y = 0.6; tele.add(lensG);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; const lg = cyl(0.02, 0.02, 0.6, 6, '#1c3d5a'); lg.position.set(Math.cos(a) * 0.16, -0.3, Math.sin(a) * 0.16); lg.rotation.z = Math.cos(a) * 0.4; lg.rotation.x = -Math.sin(a) * 0.4; tele.add(lg); }
  point(world, '#27d3f2', 4, 3, 0.9, 1.9, -0.4);
  // the kid, standing at the desk, exploring (looking at the globe / telescope), happy and safe
  const kid = person({ kid: true, top: '#2fb6cf', topType: 'hoodie', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', details: ['freckles'], scale: 0.86 }); kid.position.set(-0.3, 0, 0.62); kid.rotation.y = 0.15; world.add(kid); blobShadow(world, -0.3, 0.62, 0.55, 0.45, 0.45);
  // ball + rug + toy rocket
  const rug = cyl(1.9, 1.9, 0.04, 36, '#1f4c70', { tex: 'carpet' }); rug.position.set(0.2, 0.03, 1.15); world.add(rug);
  const ball = sph(0.3, '#f0a43a', { seg: 16 }); ball.position.set(1.9, 0.3, 1.5); world.add(ball);
  for (let i = 0; i < 3; i++) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 22), mat('#e24b40')); band.position.copy(ball.position); band.rotation.set(i * 1.1, i * 0.7, 0); world.add(band); }
  blobShadow(world, 1.9, 1.5, 0.36, 0.3, 0.4);
  const rocket = new THREE.Group(); rocket.position.set(-1.9, 0.32, 1.35); rocket.rotation.z = 0.12; world.add(rocket); rocket.add(cyl(0.14, 0.18, 0.5, 12, '#e8eef4')); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 12), mat('#e24b40')); nose.position.y = 0.38; rocket.add(nose); for (let i = 0; i < 3; i++) { const fn = box(0.03, 0.2, 0.16, '#e24b40'); fn.position.set(Math.cos(i * 2.1) * 0.17, -0.16, Math.sin(i * 2.1) * 0.17); fn.rotation.y = -i * 2.1; rocket.add(fn); } const win = sph(0.055, Z.cyan, { seg: 10, e: Z.cyan, ei: 0.6 }); win.position.set(0, 0.08, 0.16); rocket.add(win);
  // the parent reading on a chair, relaxed
  const parent = person({ top: '#2f8f9a', topType: 'shirt', pants: '#22384f', hairStyle: 'long', hair: '#3a2418', details: ['earring'], pose: 'sit', scale: 0.98 }); parent.position.set(2.9, 0.28, -0.3); parent.rotation.y = -0.5; world.add(parent);
  const chair = new THREE.Group(); chair.position.set(2.9, 0, -0.35); world.add(chair); chair.add(box(0.9, 0.12, 0.9, '#1f4460', { tex: 'fabric' })); const cb = box(0.9, 0.9, 0.14, '#1f4460', { tex: 'fabric' }); cb.position.set(0, 0.52, -0.42); cb.rotation.x = -0.1; chair.add(cb); for (const [dx, dz] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) { const lg = cyl(0.04, 0.04, 0.28, 8, '#132840'); lg.position.set(dx, 0.14, dz); chair.add(lg); }
  // warm lamp + glow, bright and calm
  const lamp = floorLamp(world, 3.9, 0, -2.2, '#f0a43a', 1.0); const warmG = glowSprite('#f0a43a', 4.5, 0.16); warmG.position.set(0.2, 2.2, 0.4); world.add(warmG);
  // guard mode: a cyan guardrail frame around the desk + the dark door closed in the background
  const guard = new THREE.Group(); world.add(guard);
  for (const dx of [-1.95, 2.35]) { const p = box(0.09, 1.1, 0.09, Z.cyan, { e: Z.cyan, ei: 0.6 }); p.position.set(dx, 0.55, 1.05); guard.add(p); }
  for (const dy of [0.42, 0.76, 1.06]) { const r = box(4.4, 0.07, 0.07, '#27d3f2', { e: '#27d3f2', ei: 0.8 }); r.position.set(0.2, dy, 1.05); guard.add(r); }
  const gsh = iconPlane('shield', 0.8, Z.cyan); gsh.position.set(0.2, 2.0, 1.0); guard.add(gsh); const gshG = glowSprite('#27d3f2', 2.2, 0.26); gshG.position.copy(gsh.position); guard.add(gshG);
  const darkDoor = new THREE.Group(); darkDoor.position.set(5.2, 0, -2.6); world.add(darkDoor); darkDoor.add(box(1.5, 2.6, 0.2, '#0e2036')); const dd = box(1.15, 2.3, 0.1, '#4a1418'); dd.position.set(0, -0.12, 0.12); darkDoor.add(dd); const doorGl = glowSprite('#e24b40', 2.4, 0.22); doorGl.position.set(5.0, 1.4, -2.3); world.add(doorGl);
  guard.visible = m === 'guard';
  cam(c, 0.2 + 0.5 * smooth(clamp(c.k)), 1.72, 6.0 - 0.4 * smooth(clamp(c.k)), 0.25, 1.25, 0.3, 34);
  world.userData = { kind: 'brightRoom', m, kid, parent, globe, tele, rocket, guard, darkDoor, doorGl, gsh, gshG, warmG };
}

// =============================================================== closing room: the phone on the desk, quiet
function artEndRoom(c) {
  const { world } = c; const m = c.p.mode ?? 'start'; env(c, '#040912', 10, 36);
  bokehBackdrop(world, { z: -5.6, y: 2.0, spots: [[200, 220, 300, '#27d3f2', 0.16], [1080, 260, 300, '#1a5f9a', 0.16], [640, 560, 260, '#f0a43a', 0.08]] });
  const fl = box(22, 0.3, 12, '#081322', { tex: 'carpet', rep: [5, 4] }); fl.position.set(0, -0.15, 1.5); world.add(fl);
  const top = box(6.4, 0.16, 2.8, '#172c44', { tex: 'wood', rep: [3, 1] }); top.position.set(0, 0.9, 0.3); world.add(top);
  for (const s of [-1, 1]) { const side = box(0.18, 0.9, 2.5, '#102036'); side.position.set(s * 2.9, 0.45, 0.3); world.add(side); }
  blobShadow(world, 0, 0.7, 3.2, 1.2, 0.5);
  // the phone lying face up in the middle, glowing cyan
  const S = { pxW: 540, pxH: 1100, draw: (ctx, W, H, t, cc, st) => { ctx.fillStyle = '#061120'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, W * 0.7); g.addColorStop(0, 'rgba(39,211,242,0.35)'); g.addColorStop(1, 'rgba(39,211,242,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = Z.cyan; ctx.beginPath(); ctx.arc(W / 2, H * 0.4, 86, 0, 7); ctx.fill(); drawGlyph(ctx, 'shield', W / 2, H * 0.4, 96, '#05101c'); ctx.fillStyle = '#eaf3fa'; setFont(ctx, 700, 40, 'Inter'); ctx.textAlign = 'center'; ctx.fillText('ZERO SHOT', W / 2, H * 0.62); ctx.fillStyle = Z.dim; setFont(ctx, 500, 26, 'Inter'); ctx.fillText('Investigation 001', W / 2, H * 0.67); } };
  const ph = phone({ w: 1.05, h: 2.15, screen: S }); ph.rotation.x = -Math.PI / 2 + 0.28; ph.position.set(0, 1.02, 0.9); ph.rotation.z = 0.06; world.add(ph);
  const phGlow = glowSprite('#27d3f2', 4.4, 0.3); phGlow.position.set(0, 1.35, 0.9); world.add(phGlow); point(world, '#8ee9fa', 5, 7, 0, 1.6, 1.6);
  // silhouettes in the back: the funnel and the scale
  const fS = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.9, 0.7, 32, 1, true), new THREE.MeshLambertMaterial({ color: '#132c46', emissive: '#27d3f2', emissiveIntensity: 0.12, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); fS.position.set(-3.6, 2.2, -2.2); world.add(fS);
  for (const [y, r] of [[2.6, 1.4], [2.2, 1.22], [1.86, 0.98], [1.5, 0.62]]) { const rm = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 8, 36), mat('#27d3f2', { e: '#27d3f2', ei: 0.5 })); rm.rotation.x = Math.PI / 2; rm.position.set(-3.6, y, -2.2); world.add(rm); }
  const gold = '#c9962f'; const bc = cyl(0.045, 0.06, 2.0, 10, gold, { tex: 'metal' }); bc.position.set(3.7, 1.95, -2.0); world.add(bc); const bb = box(2.4, 0.08, 0.1, gold, { tex: 'metal' }); bb.position.set(3.7, 2.95, -2.0); bb.rotation.z = 0.05; world.add(bb); for (const s of [-1, 1]) { const d = cyl(0.42, 0.34, 0.06, 22, gold, { tex: 'metal' }); d.position.set(3.7 + s * 1.15, 2.05, -2.0); world.add(d); const ch = cyl(0.015, 0.015, 0.86, 6, '#d8b25a'); ch.position.set(3.7 + s * 1.15, 2.5, -2.0); world.add(ch); }
  const vp = labelPlane('EVIDENCE NEEDED', { w: 1.5, h: 0.3, pxW: 480, bg: 'rgba(27,20,8,0.9)', border: Z.amber, color: '#ffd48a', align: 'center', size: 0.72, weight: 800 }); vp.position.set(3.05, 0.86, -1.05); vp.rotation.y = -0.25; world.add(vp);
  // a mug and the report folder on the desk, quiet
  const mug = cyl(0.17, 0.15, 0.3, 16, '#e8eef4'); mug.position.set(-2.1, 1.13, 1.0); world.add(mug); const mh = ring(0.075, 0.028, '#e8eef4'); mh.position.set(-1.9, 1.13, 1.0); mh.rotation.y = 0.3; world.add(mh);
  const fold = box(1.1, 0.05, 1.5, '#e9eff5', { tex: 'paper' }); fold.position.set(2.0, 1.0, 1.05); fold.rotation.y = -0.3; world.add(fold); const tag = box(1.14, 0.03, 0.3, Z.cyan); tag.position.set(1.86, 1.03, 0.42); tag.rotation.y = -0.3; world.add(tag);
  cam(c, 0.25 + 0.25 * smooth(clamp(c.k)), 2.05, 6.4 - 0.5 * smooth(clamp(c.k)), 0.05, 1.5, 0.4, 33);
  world.userData = { kind: 'endRoom', m, ph, phGlow };
}

export { artsC };
export function updateC(c) {
  const U = c.world.userData; if (!U.kind) return; const t = c.t, k = c.k;
  if (U.kind === 'party') {
    const idx = U.idx, m = U.m; const C = U.creator, P = U.plat, H = U.hub, A = U.adultD, PA = U.parent;
    const on = (i) => idx === 'all' || idx === i;
    // creator parts
    C.warn.visible = C.warnGl.visible = (m === 'promo'); C.aud.visible = C.audGl.visible = (m === 'promo'); C.tgt.visible = C.tgt2.visible = C.tgtG.visible = (m === 'intent');
    if (m === 'promo') { const pu = 0.6 + 0.4 * Math.sin(t * 5); C.warnGl.material.opacity = 0.3 * pu; C.warn.scale.setScalar(1 + 0.08 * pu); C.audGl.material.opacity = 0.26; }
    if (m === 'intent') { C.tgt.scale.setScalar(1 + 0.1 * Math.sin(t * 3)); C.tgtG.material.opacity = 0.3 + 0.1 * Math.sin(t * 3); }
    C.rec.material.emissiveIntensity = 0.9 + 0.5 * Math.sin(t * 6);
    // platform parts
    P.shield.visible = (m === 'enforce'); P.turn.visible = (m === 'checks'); P.rails.visible = (m === 'safeguards' || idx === 'all'); P.bigShield.visible = (m === 'safeguards'); P.bsG.visible = (m === 'safeguards');
    if (m === 'enforce') { const a = smooth(clamp(k * 2.2)); P.shield.scale.setScalar(0.4 + 0.6 * a); P.shield.userData.gl.material.opacity = 0.4 * a; }
    if (m === 'checks') P.turn.userData; if (P.turn) P.turn.children[1].rotation.y = t * 2.2;
    if (m === 'safeguards') { const a = ease(clamp(k * 1.6)); P.rails.scale.y = 0.2 + 0.8 * a; P.bsG.material.opacity = 0.34 * a; P.bigShield.scale.setScalar(0.6 + 0.4 * a); }
    if (idx === 'all') { const a = m === 'system' ? smooth(clamp(k * 1.6)) : smooth(clamp(k * 2.6)); U.guard.visible = true; U.guard.position.y = -0.6 * (1 - a); U.guard.scale.y = 0.3 + 0.7 * a; U.gshield.visible = U.gsg.visible = (m === 'system'); U.gsg.material.opacity = 0.34 * smooth(clamp(k * 1.6 - 0.4)); } else { U.guard.visible = false; U.gshield.visible = U.gsg.visible = false; }
    U.gsg.material.opacity = idx === 'all' && m === 'system' ? 0.3 + 0.06 * Math.sin(t * 2.6) : 0;
    // hub parts
    H.rules.visible = (m === 'rules'); H.kid.visible = (m === 'children'); H.lowRail.visible = (m === 'children');
    H.branches.forEach((b) => { b.tile.rotation.y = 0.25 * Math.sin(t * 1.4 + b.i); b.gl.material.opacity = 0.16 + (m === 'base' ? 0.12 * Math.sin(t * 2.4 + b.i) : 0); });
    if (m === 'children') { express(H.kid, { mouth: 0.05, smile: 0.3, blink: (t % 3.2) > 3.05 ? 1 : 0, lookX: 0.4, lookY: 0.3 }); }
    // adult destination + parent
    A.gl.material.opacity = 0.26 + 0.06 * Math.sin(t * 2.8); A.sg.material.opacity = 0.22; A.lg2.material.opacity = 0.2;
    express(PA.adult, { mouth: 0.04, smile: 0.3, blink: (t % 3.6) > 3.45 ? 1 : 0, lookX: 0.4, lookY: -0.2, nod: 0 });
    poseArm(PA.adult, 'L', -0.9, 0, -0.2, -0.9); // arm around the child
    express(PA.kid, { mouth: 0.05, smile: 0.45, blink: (t % 3.0) > 2.86 ? 1 : 0, lookX: -0.3, lookY: 0.2 });
    poseArm(PA.kid, 'R', -0.8, 0.1, 0.15, -1.0);
    PA.orbit.visible = (m === 'many');
    if (m === 'many') PA.orbs.forEach((o, i) => { const a = t * 0.6 + i * 0.8; const rad = 1.25 + (i % 2) * 0.35; o.position.set(Math.cos(a) * rad, Math.sin(a * 1.3) * 0.42 + 0.1, Math.sin(a) * rad * 0.7); o.rotation.y = -a + 1.4; });
    // plaques: only active one in single-focus modes; all in wide/all
    U.plaques.forEach((p, i) => { p.visible = idx === 'all' || idx === 'wide' || i === idx; });
    // light on active pedestal
    const kx = idx === 'all' || idx === 'wide' ? 0 : U.xs[idx];
    U.key.position.x = kx; U.key.intensity = idx === 'wide' ? 3 : 11;
    // dim everything except the focused pedestal
    const setVis = (obj, v) => { obj.g.traverse((n) => { if (n.isMesh && !n.userData.noDim) { if (n.material && n.material.opacity !== undefined && !n.material.transparent) { } } }); };
    drift(c.camera, t, 0.02);
  } else if (U.kind === 'scale') {
    const m = U.m; let tilt = 0.025 * Math.sin(t * 1.1); const showL = true, showR = true;
    U.panLabelL.visible = showL; U.panLabelR.visible = showR;
    // weak cards: item1..3, they stay on the GUILTY pan
    const weakOn = [['item1', 1], ['item2', 2], ['item3', 3], ['dance', 1]].find(([mm]) => mm === m); const nWeak = weakOn ? weakOn[1] : (m === 'settle' || m === 'rest' || m === 'needed' || m === 'level') ? 0 : 0;
    const weakKeep = (m === 'item1' || m === 'item2' || m === 'item3') ? weakOn[1] : 0;
    const crateN = m === 'heavy' ? Math.round(clamp(k * 1.6) * 3) : (m === 'need' ? 3 : 0);
    if (m === 'heavy') tilt = -0.26 * smooth(clamp(k * 1.5));
    if (m === 'need') tilt = -0.2;
    if (m === 'rest') tilt = -0.2 * (1 - smooth(clamp(k * 1.2)));
    if (m === 'dance') tilt = -0.035;
    if (m === 'item1' || m === 'item2' || m === 'item3') tilt = -0.015 * weakOn[1] + 0.01 * Math.sin(t * 2);
    if (m === 'drop1' || m === 'drop2' || m === 'drop3') tilt = 0.02 * Math.sin(t * 2) * (1 - k);
    U.pivot.rotation.z = tilt;
    // pans stay upright at beam ends
    U.pans.forEach((p) => { p.hg.rotation.z = -tilt; p.hg.position.y = 0; });
    const panY = (side) => 3.86 + Math.sin(-tilt) * 1 + (side > 0 ? 0 : 0); // approximate pan world y (not needed for labels)
    // labels ride beside the pans
    U.panLabelL.position.set(-2.25, 3.86 - Math.sin(-tilt) * 2.25 - 1.35, 0.86);
    U.panLabelR.position.set(2.25, 3.86 + Math.sin(-tilt) * 2.25 - 1.35, 0.86);
    U.weak.forEach((p, i) => { const vis = i < weakKeep; p.visible = vis; if (vis) { const flat = Math.cos(tilt); const bx = -2.25 * Math.cos(tilt) + (i - (weakKeep - 1) / 2) * 0.0, by = 3.86 + Math.sin(tilt) * 2.25 - 1.32 + 0.09 + i * 0.035; p.position.set(-2.25 + (i - (weakKeep - 1) / 2) * 0.9, by, 0.2); p.rotation.z = tilt; } });
    U.heavy.forEach((g, i) => { const vis = i < crateN; g.visible = vis; if (vis) { const a = smooth(clamp(k * 1.6 * 3 - i)); const y = 3.86 + Math.sin(tilt) * 2.25 - 1.15 + 0.05 + i * 0.5 + (1 - a) * 2.2; g.position.set(-2.25 + (i - 1) * 0.0, y, 0.2); g.rotation.z = tilt; g.rotation.y = (i - 1) * 0.2; } });
    U.need.forEach((p, i) => { const vis = (m === 'need' || m === 'level' || m === 'big'); p.visible = vis; if (vis) { const a = smooth(clamp(k * 2.8 * 5 - i)); p.position.set((i - 2) * 1.52, 0.22 + (1 - a) * 0.14, 2.25); } });
    const dropIdx = m === 'drop1' ? 0 : m === 'drop2' ? 1 : m === 'drop3' ? 2 : -1;
    U.drop.forEach((p, i) => { const vis = dropIdx >= 0 && i <= dropIdx; p.visible = vis; if (vis) { const falling = i === dropIdx ? ease(clamp(k * 1.3)) : 0; const y0 = 3.86 - Math.sin(tilt) * 2.25 - 1.18 + 0.05; p.position.set(2.25 + (i - 1) * 0.0 + falling * 0.4, y0 - falling * 2.7, 0.2 + falling * 0.6); p.rotation.z = -0.5 * falling; p.rotation.y = 0.3 * falling; } });
    const vOn = (m === 'needed' || m === 'rest' || m === 'settle' || m === 'level' || m === 'big' || m === 'need') ? 1 : 0.18;
    U.verdictGl.material.opacity = vOn === 1 ? 0.3 + 0.08 * Math.sin(t * 2.6) : 0; U.verdict.scale.setScalar(1 + 0.03 * Math.sin(t * 2.4) * (vOn === 1 ? 1 : 0));
    U.mag.visible = m === 'look'; if (m === 'look') { U.mag.position.set(-1.1 + 0.3 * Math.sin(t * 1.2), 2.15 + 0.06 * Math.sin(t * 2), 1.2); U.mag.rotation.set(-0.9, 0.2, 0.3 + 0.3 * Math.sin(t * 0.9)); }
    U.beamGlow.material.emissiveIntensity = 0.25 + (vOn === 1 ? 0.7 + 0.3 * Math.sin(t * 3) : 0);
    drift(c.camera, t, 0.018);
  } else if (U.kind === 'parentHome') {
    const m = U.m, P = U.parent, K = U.kid; let scrKind = 'video', scrMode = 'clean';
    if (m === 'controls') { U.ctl.visible = U.ctlGlow.visible = U.ctlShield.visible = U.csGl.visible = true; U.csGl.material.opacity = 0.3; U.cp.userData.scr.userData.redraw(t, c, { k }, 'ctl' + Math.round(clamp(k * 3.4) * 3)); U.ctlGlow.rotation.z = t * 0.4; U.ctlShield.position.y = 2.72 + 0.06 * Math.sin(t * 2); }
    else { U.ctl.visible = U.ctlGlow.visible = U.ctlShield.visible = U.csGl.visible = false; }
    U.thread.forEach((s, i) => { s.visible = m === 'path'; if (m === 'path') { const a = smooth(clamp(k * 2.6 - i * 0.1)); const u = i / 13; s.position.set(lerp(0.86, 4.5, u), 1.35 + Math.sin(u * Math.PI) * 0.75 + Math.sin(t * 3 + i) * 0.03, lerp(0.45, -0.85, u)); s.scale.setScalar(0.4 + 1.1 * a * (i === 13 ? 1.3 : 1)); } });
    U.door.visible = m === 'path' || m === 'watch' || m === 'normal' || m === 'safe' || m === 'check' || m === 'talk' || m === 'reassure'; U.d18.visible = U.dgl.visible = U.door.visible; U.dgl.material.opacity = m === 'path' ? 0.34 : 0.14;
    U.linkWarn.visible = U.lwGl.visible = (m === 'talk' || m === 'reassure'); U.lwGl.material.opacity = 0.26 + 0.08 * Math.sin(t * 3); U.linkWarn.position.y = 2.05 + 0.06 * Math.sin(t * 2.2);
    // phone screen + glow
    const scrModeS = m === 'talk' ? 'pulse' : (m === 'safe' ? 'clean' : (m === 'watch' || m === 'normal' ? 'clean' : 'pulse')); const kindS = (m === 'safe') ? 'video' : (m === 'controls' ? 'profile' : 'video');
    U.ph.userData.scr.userData.redraw(t, c, { kind: kindS, mode: scrModeS, k }, 'ph' + (m === 'safe' ? Math.floor(t * 10) : 0)); U.phoneGl.material.opacity = (m === 'safe' ? 0.12 : 0.26) + 0.05 * Math.sin(t * 2.6);
    // poses per mode
    const PU = P.userData, KU = K.userData;
    if (m === 'talk' || m === 'reassure') {
      P.rotation.y = 0.45; K.rotation.y = -0.45; P.position.x = -0.6; K.position.x = 0.52;
      express(P, { mouth: 0.12 + 0.1 * Math.sin(t * 4), smile: 0.4, brow: 0.15, blink: (t % 3.3) > 3.15 ? 1 : 0, lookX: 0.5, lookY: -0.2, turn: 0.2 });
      express(K, { mouth: m === 'reassure' ? 0.08 + 0.06 * Math.sin(t * 5) : 0.05, smile: m === 'reassure' ? 0.6 : 0.25, brow: 0.2, blink: (t % 2.8) > 2.68 ? 1 : 0, lookX: -0.5, lookY: 0.25, turn: -0.2, nod: m === 'reassure' ? 0.12 * Math.sin(t * 2) : 0 });
      poseArm(P, 'L', -1.0, 0.25, 0.55, -0.55); poseArm(P, 'R', -0.4, 0, 0.25, -0.7); poseArm(K, 'L', -0.3, 0, -0.12, -0.4); poseArm(K, 'R', -0.8, 0.1, 0.12, -1.1);
    } else if (m === 'safe' || m === 'check') {
      P.rotation.y = 0.12; K.rotation.y = -0.12; P.position.x = -0.66; K.position.x = 0.6;
      express(P, { mouth: 0.06, smile: 0.5, blink: (t % 3.5) > 3.35 ? 1 : 0, lookX: 0.4, lookY: -0.3, nod: -0.14 });
      express(K, { mouth: 0.07, smile: 0.55, blink: (t % 3.0) > 2.86 ? 1 : 0, lookX: 0.1, lookY: -0.3, nod: -0.12 });
      poseArm(P, 'L', -0.8, -0.1, -0.15, -1.0); poseArm(P, 'R', -0.95, 0.2, 0.2, -1.15); poseArm(K, 'R', -0.95, 0.15, 0.22, -1.25); poseArm(K, 'L', -0.7, -0.15, -0.2, -1.0);
    } else {
      P.rotation.y = 0.14; K.rotation.y = -0.08; P.position.x = -0.72; K.position.x = 0.62;
      const lookParent = m === 'path';
      express(P, { mouth: 0.04, smile: m === 'normal' ? 0.35 : -0.1, brow: m === 'path' ? 0.6 : 0.1, blink: (t % 3.4) > 3.25 ? 1 : 0, lookX: m === 'path' ? 0.4 : 0.5, lookY: m === 'path' ? 0.1 : -0.3, nod: -0.12 });
      express(K, { mouth: 0.06, smile: 0.35, blink: (t % 3.1) > 2.96 ? 1 : 0, lookX: 0.1, lookY: -0.35, nod: -0.3 + 0.04 * Math.sin(t * 1.6) });
      poseArm(P, 'L', -0.85, 0, -0.15, -1.0); poseArm(P, 'R', m === 'watch' ? -1.0 : -0.6, 0.1, 0.2, -1.05 + 0.04 * Math.sin(t * 1.8));
      poseArm(K, 'R', -0.95 + 0.03 * Math.sin(t * 1.7), 0.15, 0.22, -1.25); poseArm(K, 'L', -0.7, -0.15, -0.2, -1.0);
    }
    U.faceLight.intensity = (m === 'safe' ? 1.4 : 2.2) + 0.4 * Math.sin(t * 2.6) * (m === 'controls' ? 0 : 1);
    U.lamp.userData.bulb.material.opacity = 0.45 + 0.04 * Math.sin(t * 6.8);
    if (m === 'controls') U.ctlGlow.material.opacity = 0.7;
    drift(c.camera, t, m === 'talk' || m === 'reassure' ? 0.008 : 0.016);
  } else if (U.kind === 'finalDesk') {
    const m = U.m; U.mon.userData.redraw(t, c, { k }, 'fin');
    U.fmGlow.material.opacity = (m === 'paths' ? 0.26 : 0.12) + 0.05 * Math.sin(t * 2.6); U.monGlow.material.opacity = (m === 'docs' ? 0.2 : 0.1) + 0.04 * Math.sin(t * 2.1); U.foldGl.material.opacity = m === 'docs' ? 0.26 + 0.08 * Math.sin(t * 3) : 0.1;
    U.rings.forEach((r, i) => { r.rm.material.emissiveIntensity = (m === 'paths' ? 1.2 + 0.4 * Math.sin(t * 3.2 + i) : 0.7) * (0.9 + 0.1 * Math.sin(t * 2 + i)); });
    U.fpath.forEach((s, i) => { const u = i / 5; s.position.set(0.35 + Math.sin(u * 5) * 0.42 * (1 - u * 0.5), 2.55 - u * 1.9, 0.55 + Math.sin(u * 3.1 + t * 1.4) * 0.1); s.scale.setScalar(m === 'paths' ? 0.7 + 0.6 * Math.abs(Math.sin(t * 3 - i * 0.6)) : 0.25); });
    U.bp.rotation.z = 0.03 * Math.sin(t * 1.3); U.balGlow.material.opacity = 0.16 + 0.08 * Math.sin(t * 2.2);
    U.bal.position.y = 1.05; U.vplate.visible = true;
    drift(c.camera, t, 0.016);
  } else if (U.kind === 'brightRoom') {
    const K = U.kid, P = U.parent, m = U.m;
    express(K, { mouth: 0.1 + 0.06 * Math.sin(t * 3), smile: 0.65, brow: 0.25, blink: (t % 3.2) > 3.05 ? 1 : 0, lookX: -0.2, lookY: 0.2, nod: -0.15 + 0.05 * Math.sin(t * 1.8) });
    poseArm(K, 'R', -1.1 + 0.08 * Math.sin(t * 1.5), 0.1, 0.12, -0.6); poseArm(K, 'L', -0.6, 0, -0.1, -0.7);
    express(P, { mouth: 0.05, smile: 0.55, blink: (t % 3.6) > 3.45 ? 1 : 0, lookX: -0.5, lookY: -0.2 }); poseArm(P, 'L', -0.9, 0, -0.2, -1.0); poseArm(P, 'R', -0.9, 0, 0.2, -1.0);
    U.globe.rotation.y = t * 0.5; U.rocket.position.y = 0.32 + 0.05 * Math.sin(t * 2); U.rocket.rotation.y = 0.2 * Math.sin(t * 1.2);
    U.guard.visible = m === 'guard'; U.doorGl.material.opacity = m === 'guard' ? 0.18 : 0.3; U.gsh.position.y = 2.0 + 0.06 * Math.sin(t * 2.2); U.warmG.material.opacity = 0.16 + 0.04 * Math.sin(t * 2.4);
    drift(c.camera, t, 0.02);
  } else if (U.kind === 'endRoom') {
    U.ph.userData.scr.userData.redraw(t, c, { k }, 'end');
    U.phGlow.material.opacity = 0.26 + 0.06 * Math.sin(t * 2.2);
    drift(c.camera, t, 0.012);
  }
}
