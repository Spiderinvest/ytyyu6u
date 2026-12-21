// parlModels.js — the card-and-stone models for HistoryCaps Short 3: Westminster Hall, the old
// Palace of Westminster (pre-1834, so no Big Ben or Victoria Tower), Lords benches and an archive wall.
import * as THREE from 'three';
import { P, box, cyl, sph, mat, archMesh, gableRoof, gableEnd } from './parlCore.js';

export function gothicWindow(w, h, { lit = false, glow = '#ffb247', bright = 0.7 } = {}) {
  const g = new THREE.Group();
  const glass = archMesh(w, h, lit ? '#3a2414' : '#1b120d', lit ? { e: glow, ei: bright } : {});
  g.add(glass);
  const frame = archMesh(w + 0.16, h + 0.14, P.stoneDark); frame.position.z = -0.02; frame.scale.set(0.999, 0.999, 1); g.add(frame);
  const glass2 = archMesh(w - 0.02, h - 0.02, lit ? '#3a2414' : '#1b120d', lit ? { e: glow, ei: bright } : {}); glass2.position.z = 0.025; glass2.scale.set(1, 0.985, 1); g.add(glass2);
  const mull = box(0.055, h * 0.82, 0.05, P.stoneDark); mull.position.set(0, h * 0.4, 0.045); g.add(mull);
  const trans = box(w * 0.72, 0.05, 0.05, P.stoneDark); trans.position.set(0, h * 0.58, 0.045); g.add(trans);
  return g;
}

export function buttress(h, w = 0.42, d = 0.4, o = {}) {
  const g = new THREE.Group();
  const base = box(w, h, d, P.stone2, { tex: 'stone', ...o }); base.position.y = h / 2; g.add(base);
  const step = box(w * 1.18, h * 0.52, d * 1.15, P.stone, { tex: 'stone' }); step.position.y = h * 0.3; g.add(step);
  const cap = box(w * 1.3, 0.2, d * 1.3, P.stoneDark); cap.position.y = h + 0.1; g.add(cap);
  return g;
}

// Westminster Hall: the survivor. Long steep roof, thick stone walls, tall buttresses, pointed
// windows and a great gable at each short end. Long axis is x; the long front face looks toward +z.
export function westminsterHall({ lit = true, roofColor = P.roof } = {}) {
  const g = new THREE.Group();
  const W = 8.4, H = 3.3, D = 3.7, roofH = 3.0;
  const plinth = box(W + 0.8, 0.34, D + 0.8, P.stoneDark, { tex: 'stone', rep: [4, 1] }); plinth.position.y = 0.17; g.add(plinth);
  const body = box(W, H, D, P.stone, { tex: 'stone', rep: [4, 2] }); body.position.y = 0.34 + H / 2; g.add(body);
  // deep stone course along the top of the wall
  const cornice = box(W + 0.24, 0.2, D + 0.24, P.stone2, { tex: 'stone', rep: [4, 1] }); cornice.position.y = 0.34 + H - 0.08; g.add(cornice);
  // buttresses and tall windows along the long sides
  const nb = 6;
  for (let i = 0; i <= nb; i++) {
    const x = -W / 2 + 0.28 + i * (W - 0.56) / nb;
    for (const s of [1, -1]) {
      const b = buttress(H * 0.92, 0.4, 0.42); b.position.set(x, 0.34, s * (D / 2 + 0.2)); g.add(b);
    }
  }
  for (let i = 0; i < nb; i++) {
    const x = -W / 2 + 0.28 + (i + 0.5) * (W - 0.56) / nb;
    const w1 = gothicWindow(0.52, 1.75, { lit, bright: 0.55 }); w1.position.set(x, 1.0, D / 2 + 0.025); g.add(w1);
    const w2 = gothicWindow(0.52, 1.75, { lit, bright: 0.4 }); w2.position.set(x, 1.0, -D / 2 - 0.025); w2.rotation.y = Math.PI; g.add(w2);
  }
  // end gables and the great window on the right-hand end (+x)
  const gL = gableEnd(D, roofH, P.stone, { tex: 'stone' }); gL.rotation.y = -Math.PI / 2; gL.position.set(-W / 2 + 0.005, 0.34 + H, 0); g.add(gL);
  const gR = gableEnd(D, roofH, P.stone, { tex: 'stone' }); gR.rotation.y = Math.PI / 2; gR.position.set(W / 2 - 0.005, 0.34 + H, 0); g.add(gR);
  const bigWin = gothicWindow(1.15, 2.3, { lit, bright: 0.7 }); bigWin.rotation.y = Math.PI / 2; bigWin.position.set(W / 2 + 0.03, 1.05, 0); g.add(bigWin);
  const smallWin = gothicWindow(0.8, 1.1, { lit, bright: 0.45 }); smallWin.rotation.y = Math.PI / 2; smallWin.position.set(W / 2 + 0.03, 4.0, 0); g.add(smallWin);
  // porch at the right end
  const porch = new THREE.Group(); porch.position.set(W / 2 + 0.55, 0.34, 0);
  const pb = box(1.2, 1.9, 1.8, P.stone2, { tex: 'stone' }); pb.position.y = 0.95; porch.add(pb);
  const pr = gableRoof(1.45, 1.1, 2.0, roofColor, { tex: 'shingle' }); pr.rotation.y = Math.PI / 2; pr.position.y = 1.9; porch.add(pr);
  const door = archMesh(0.75, 1.35, '#2a1b12'); door.rotation.y = Math.PI / 2; door.position.set(0.61, 0.06, 0); porch.add(door);
  g.add(porch);
  // steep lead roof with a ridge and a few lead rolls
  const roof = gableRoof(W + 0.5, roofH, D + 0.55, roofColor, { tex: 'shingle' }); roof.position.y = 0.34 + H; g.add(roof);
  const ridge = box(W + 0.55, 0.15, 0.16, '#44392f'); ridge.position.y = 0.34 + H + roofH; g.add(ridge);
  for (const x of [-2.6, -0.4, 1.9]) { const roll = box(0.1, 0.12, D + 0.55 - 0.5, '#4a3f35'); roll.position.set(x, 0.34 + H + roofH * 0.48, 0); roll.rotation.x = 0; g.add(roll); }
  // small stone chimneys at the west end
  const ch = box(0.55, 1.25, 0.55, P.stone2, { tex: 'stone' }); ch.position.set(-W / 2 + 0.8, 0.34 + H + roofH * 0.72, -D * 0.2); g.add(ch);
  const chCap = box(0.7, 0.16, 0.7, P.stoneDark); chCap.position.set(-W / 2 + 0.8, 0.34 + H + roofH * 0.72 + 0.68, -D * 0.2); g.add(chCap);
  // weather vane on the ridge: the wind change is animated on this arrow
  const vane = new THREE.Group(); vane.position.set(W / 2 - 1.4, 0.34 + H + roofH + 0.1, 0);
  const pole = cyl(0.035, 0.045, 1.15, 6, P.iron); pole.position.y = 0.57; vane.add(pole);
  const arrow = new THREE.Group(); arrow.position.y = 1.08; arrow.userData.role = 'vane';
  const shaft = box(0.95, 0.07, 0.07, P.iron); arrow.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 4), mat(P.iron)); head.rotation.z = -Math.PI / 2; head.position.x = 0.62; arrow.add(head);
  const tail = box(0.28, 0.34, 0.05, P.iron); tail.position.x = -0.52; arrow.add(tail);
  vane.add(arrow); vane.scale.setScalar(1.35); g.add(vane); g.userData.vane = arrow;
  return g;
}

// small old-Palace range: cream stone or plaster, red tile roof, chimneys, gables and lit windows
export function range({ w = 3, h = 2.4, d = 2.4, color = P.card, roof = P.roofRed, lit = 0, litColor = '#ffb247', windows = 3, gable = true } = {}) {
  const g = new THREE.Group();
  const body = box(w, h, d, color, { tex: 'stone', rep: [Math.max(1, w / 2), Math.max(1, h / 2)] }); body.position.y = h / 2; g.add(body);
  const r = gable ? gableRoof(w + 0.25, Math.min(1.35, w * 0.42), d + 0.3, roof, { tex: 'shingle' }) : box(w + 0.25, 0.28, d + 0.3, roof);
  r.position.y = h; g.add(r);
  for (let i = 0; i < windows; i++) {
    const x = -w / 2 + (i + 0.5) * w / windows;
    for (let row = 0; row < Math.max(1, Math.floor(h / 1.35)); row++) {
      const ww = Math.min(0.42, w / windows * 0.45), wh = 0.62;
      const litHere = lit > 0 && (i + row) % 2 === 0;
      const glass = box(ww, wh, 0.04, litHere ? '#42200f' : '#2a1f17', litHere ? { e: litColor, ei: lit } : {});
      glass.position.set(x, 0.78 + row * 1.25, d / 2 + 0.025); g.add(glass);
      const sil = box(ww + 0.1, wh + 0.1, 0.03, P.stoneDark); sil.position.set(x, 0.78 + row * 1.25, d / 2 + 0.008); g.add(sil);
    }
  }
  return g;
}

// the old Palace as a tabletop model, with the river in front. Westminster Hall is on the left,
// St Stephen's Chapel stands behind, the Lords and Commons ranges fill the middle and right.
export function oldPalace({ lit = 1 } = {}) {
  const g = new THREE.Group();
  // model base and bank
  const base = box(18, 0.55, 7.6, P.stoneDark, { tex: 'stone', rep: [6, 2] }); base.position.set(0, -0.28, 0.4); g.add(base);
  const quay = box(17.6, 0.18, 7.2, '#8d7c63', { tex: 'cobble', rep: [6, 3] }); quay.position.set(0, 0.07, 0.4); g.add(quay);
  // river wall
  const embank = box(18, 0.75, 0.45, P.stone2, { tex: 'stone', rep: [6, 1] }); embank.position.set(0, -0.28, 4.05); g.add(embank);
  // Westminster Hall, left, clear of the first flames
  const hall = westminsterHall({ lit: true }); hall.scale.setScalar(0.72); hall.position.set(-4.9, 0.16, 0.3); hall.rotation.y = 0.08; g.add(hall); g.userData.hall = hall;
  // St Stephen's Chapel: tall gothic box behind the middle
  const chapel = new THREE.Group(); chapel.position.set(-0.5, 0.16, -1.5);
  const cb = box(2.3, 3.4, 2.8, P.stone, { tex: 'stone', rep: [2, 3] }); cb.position.y = 1.7; chapel.add(cb);
  const cr = gableRoof(2.5, 1.8, 3.0, P.roof, { tex: 'shingle' }); cr.position.y = 3.4; chapel.add(cr);
  for (let i = 0; i < 4; i++) { const b = buttress(3.0, 0.22, 0.25); b.position.set(-1.0 + i * 0.68, 0, 1.46); chapel.add(b); }
  for (let i = 0; i < 3; i++) { const w = gothicWindow(0.34, 1.5, { lit: true, bright: 0.7 }); w.position.set(-0.75 + i * 0.72, 1.3, 1.43); chapel.add(w); }
  for (const sx of [-1.15, 1.15]) { const pin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.0, 4), mat(P.stoneDark)); pin.position.set(sx, 4.0, 1.4); chapel.add(pin); }
  g.add(chapel); g.userData.chapel = chapel;
  // clock tower (the old Palace clock tower, a plain square tower, not the modern Elizabeth Tower)
  const ct = new THREE.Group(); ct.position.set(1.45, 0.16, -1.1);
  const ctb = box(0.95, 4.4, 0.95, P.card, { tex: 'stone', rep: [1, 3] }); ctb.position.y = 2.2; ct.add(ctb);
  const ctr = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.0, 4), mat(P.roof)); ctr.rotation.y = Math.PI / 4; ctr.position.y = 4.9; ct.add(ctr);
  const clock = cyl(0.27, 0.27, 0.06, 14, '#f0e4c6', { e: '#ffd27a', ei: 0.5 }); clock.rotation.x = Math.PI / 2; clock.position.set(0, 3.7, 0.5); ct.add(clock);
  g.add(ct); g.userData.clockTower = ct;
  // House of Lords wing: middle front
  const lords = range({ w: 3.2, h: 2.35, d: 2.2, color: P.card, roof: P.roofRed, lit: 0.85, windows: 4 }); lords.position.set(-2.35, 0.16, 1.2); lords.rotation.y = 0.03; g.add(lords); g.userData.lords = lords;
  // House of Commons wing: right front
  const commons = range({ w: 3.6, h: 2.55, d: 2.3, color: '#cfbf9f', roof: P.roofRed, lit: 0.9, windows: 5 }); commons.position.set(2.3, 0.16, 1.1); commons.rotation.y = -0.04; g.add(commons); g.userData.commons = commons;
  // smaller back ranges and a gatehouse with twin turrets on the far right
  const backL = range({ w: 2.6, h: 1.9, d: 1.8, color: P.card2, roof: P.roof, lit: 0.5, windows: 3 }); backL.position.set(-4.0, 0.16, -2.0); g.add(backL);
  const backR = range({ w: 3.0, h: 2.1, d: 1.8, color: P.card2, roof: P.roof, lit: 0.55, windows: 4 }); backR.position.set(3.8, 0.16, -1.9); backR.rotation.y = 0.08; g.add(backR);
  const gate = new THREE.Group(); gate.position.set(5.92, 0.16, 0.6);
  const gb = box(1.7, 2.2, 1.6, P.card, { tex: 'stone', rep: [1, 2] }); gb.position.y = 1.1; gate.add(gb);
  const gar = archMesh(0.8, 1.35, '#1e1712'); gar.position.set(2.2, 0.02, 0.82); gate.add(gar);
  for (const sx of [-0.72, 0.72]) { const tw = box(0.5, 3.0, 0.5, P.card, { tex: 'stone', rep: [1, 3] }); tw.position.set(sx, 1.5, 0.72); gate.add(tw); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.47, 0.9, 4), mat(P.roof)); cap.rotation.y = Math.PI / 4; cap.position.set(sx, 3.45, 0.72); gate.add(cap); }
  g.add(gate);
  // chimneys along the roofs
  for (const [cx, cy, cz] of [[-1.9, 3.3, 0.8], [-2.8, 3.2, 0.9], [2.0, 3.5, 0.7], [3.2, 3.4, 0.7], [-4.0, 3.6, -1.8], [4.2, 3.6, -1.7]]) {
    const ch = box(0.32, 0.95, 0.32, P.brick, { tex: 'brick' }); ch.position.set(cx, cy, cz); g.add(ch);
    const cap = box(0.42, 0.12, 0.42, P.stoneDark); cap.position.set(cx, cy + 0.52, cz); g.add(cap);
  }
  g.userData.lit = lit; return g;
}

// a red leather and gilt bench for the Lords chamber
export function bench({ w = 3.0, d = 0.62, color = P.crimson, back = true, h = 0.62 } = {}) {
  const g = new THREE.Group();
  const seat = box(w, 0.18, d, color); seat.position.y = 0.32; g.add(seat);
  const front = box(w, 0.26, 0.16, P.woodDark, { tex: 'wood' }); front.position.set(0, 0.18, d / 2); g.add(front);
  if (back) { const b = box(w, h, 0.16, color); b.position.set(0, 0.35 + h / 2, -d / 2); g.add(b); const cap = box(w + 0.04, 0.08, 0.2, P.gold, { e: P.gold, ei: 0.15 }); cap.position.set(0, 0.35 + h + 0.02, -d / 2); g.add(cap); }
  for (const s of [-1, 1]) { const arm = box(0.14, 0.52, d, P.woodDark, { tex: 'wood' }); arm.position.set(s * (w / 2 - 0.05), 0.3, 0); g.add(arm); const knob = sph(0.1, P.gold, { e: P.gold, ei: 0.15 }); knob.position.set(s * (w / 2 - 0.05), 0.58, d / 2 - 0.02); g.add(knob); }
  return g;
}

// the throne / Speaker's chair at the head of the Lords chamber
export function throne() {
  const g = new THREE.Group();
  const dais = box(2.5, 0.28, 1.8, P.woodDark, { tex: 'wood' }); dais.position.y = 0.14; g.add(dais);
  const step = box(3.0, 0.14, 2.2, '#4a3324', { tex: 'wood' }); step.position.y = 0.07; g.add(step);
  const chairBack = box(1.5, 1.9, 0.22, P.crimson); chairBack.position.set(0, 1.35, -0.55); g.add(chairBack);
  const cushion = box(1.3, 0.24, 0.95, P.crimson); cushion.position.set(0, 0.62, -0.05); g.add(cushion);
  const seatBase = box(1.55, 0.5, 1.0, P.woodDark, { tex: 'wood' }); seatBase.position.set(0, 0.39, -0.05); g.add(seatBase);
  for (const s of [-1, 1]) { const arm = box(0.2, 0.75, 1.0, P.woodDark, { tex: 'wood' }); arm.position.set(s * 0.78, 0.75, -0.05); g.add(arm); const fin = sph(0.13, P.gold, { e: P.gold, ei: 0.2 }); fin.position.set(s * 0.78, 1.16, 0.4); g.add(fin); }
  // gold canopy on two posts above the chair
  for (const s of [-1, 1]) { const post = cyl(0.06, 0.07, 2.7, 8, P.gold, { e: P.gold, ei: 0.25 }); post.position.set(s * 0.95, 1.45, -0.75); g.add(post); }
  const canopy = box(2.2, 0.22, 1.1, P.crimson); canopy.position.set(0, 2.85, -0.4); g.add(canopy);
  const trim = box(2.28, 0.1, 1.18, P.gold, { e: P.gold, ei: 0.25 }); trim.position.set(0, 2.73, -0.4); g.add(trim);
  for (let i = 0; i < 5; i++) { const tassel = sph(0.07, P.gold, { e: P.gold, ei: 0.2 }); tassel.position.set(-1.0 + i * 0.5, 2.6, 0.15); g.add(tassel); }
  const woolsack = sph(0.55, P.crimson, { seg: 10 }); woolsack.scale.set(1.2, 0.62, 0.9); woolsack.position.set(0, 0.42, 1.1); g.add(woolsack);
  const wsTop = box(1.3, 0.08, 0.9, P.gold, { e: P.gold, ei: 0.18 }); wsTop.position.set(0, 0.76, 1.1); g.add(wsTop);
  return g;
}

// a wooden archive wall with pigeonholes full of rolled and bundled records
export function archiveWall({ seed = 7, litFromRight = 1 } = {}) {
  const g = new THREE.Group(); const R = seed;
  const rnd = (() => { let a = seed * 7919; return () => { a = (a * 16807) % 2147483647; return (a & 0xffff) / 0x10000; }; })();
  const w = 8.0, h = 4.7, rows = 4, cols = 7;
  const carcass = box(w + 0.3, h + 0.3, 0.4, P.woodDark, { tex: 'wood' }); carcass.position.set(0, h / 2 + 0.2, -0.2); g.add(carcass);
  const cw = w / cols, ch = h / rows;
  for (let r = 0; r <= rows; r++) { const shelf = box(w, 0.14, 0.72, P.wood, { tex: 'wood' }); shelf.position.set(0, 0.2 + r * ch, 0.16); g.add(shelf); }
  for (let c = 0; c <= cols; c++) { const div = box(0.14, h, 0.68, P.woodDark, { tex: 'wood' }); div.position.set(-w / 2 + c * cw, h / 2 + 0.2, 0.16); g.add(div); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = -w / 2 + c * cw + cw / 2, y0 = 0.2 + r * ch + 0.08;
    const burned = c >= 5;
    if (rnd() > 0.22) {
      const n = 2 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        const roll = cyl(0.13 + rnd() * 0.04, 0.13 + rnd() * 0.04, cw * 0.72, 8, burned ? '#4a3527' : (rnd() > 0.5 ? '#e3d5b8' : '#d4c19d'), { tex: 'paper' });
        roll.rotation.z = Math.PI / 2; roll.position.set(x0 + (rnd() - 0.5) * 0.15, y0 + 0.15 + Math.floor(rnd() * 3) * 0.25, 0.26 + rnd() * 0.12); g.add(roll);
        const tie = box(0.07, 0.3, 0.3, burned ? '#2a1d15' : '#8a4a34'); tie.position.copy(roll.position); tie.position.x += 0.15; g.add(tie);
      }
    }
    if (rnd() > 0.3) {
      const bun = box(cw * 0.5, 0.22, 0.5, burned ? '#3a281c' : '#e9dcc0', { tex: 'paper' }); bun.position.set(x0 + (rnd() - 0.5) * 0.2, y0 + 0.13, 0.42); g.add(bun);
      const band = box(0.08, 0.26, 0.52, burned ? '#241812' : '#a8342a'); band.position.copy(bun.position); g.add(band);
    }
    if (burned && rnd() > 0.4) { const char = box(cw * 0.8, ch * 0.5, 0.3, '#221712'); char.position.set(x0, y0 + 0.3, 0.55); g.add(char); }
  }
  return g;
}
