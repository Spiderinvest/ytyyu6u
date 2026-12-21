// parlArtsC.js — shots 7 and 8: Westminster Hall saved by stone walls, a change in the wind and
// firemen who would not stop; then the quiet desk where the whole thing is housekeeping.
import * as THREE from 'three';
import { P, box, cyl, sph, plane, mat, glowSprite, softSprite, flameCluster, animFlames, emberField, animEmbers, smokeField, animSmoke, man, poseArm, tallyStick, addShadow, makeLabel, rng } from './parlCore.js';
import { gothicWindow, buttress, westminsterHall, range, bench, throne } from './parlModels.js';

function cam(c, px, py, pz, tx, ty, tz, fov = 36) {
  c.camera.fov = fov; c.camera.updateProjectionMatrix();
  c.camera.position.set(px, py, pz); c.camera.lookAt(tx, ty, tz);
}
function env(c, bg, near = 16, far = 60, fog = bg) { c.scene.background = new THREE.Color(bg); c.scene.fog = new THREE.Fog(new THREE.Color(fog), near, far); }
function pl(world, color, intensity, dist, x, y, z, decay = 1.6) { const l = new THREE.PointLight(new THREE.Color(color), intensity, dist, decay); l.position.set(x, y, z); world.add(l); return l; }
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth01 = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

// a jet of water: droplets on a quadratic arc from nozzle A to roof B
function waterArc(A, B, { n = 30, lift = 1.8, speed = 0.8, size = 0.09 } = {}) {
  const g = new THREE.Group();
  const C = new THREE.Vector3((A[0] + B[0]) / 2, Math.max(A[1], B[1]) + lift, (A[2] + B[2]) / 2);
  const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B);
  const geo = new THREE.SphereGeometry(1, 6, 4);
  const m1 = new THREE.MeshBasicMaterial({ color: new THREE.Color('#d9f1f7'), transparent: true, opacity: 0.92, toneMapped: false, fog: false });
  const m2 = new THREE.MeshBasicMaterial({ color: new THREE.Color('#a9d3df'), transparent: true, opacity: 0.62, toneMapped: false, fog: false });
  const drops = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, i % 3 === 0 ? m2 : m1);
    const off = { x: (i % 5 - 2) * size * 0.65, y: (i % 3 - 1) * size * 0.5 };
    drops.push({ m, phase: i / n + (i % 7) * 0.007, s: size * (0.55 + (i % 4) * 0.22), off });
    g.add(m);
  }
  // a faint thread of water holds the jet together, plus mist where it breaks on the roof
  const curve = new THREE.QuadraticBezierCurve3(a, C, b);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.03, 5, false), new THREE.MeshBasicMaterial({ color: new THREE.Color('#cfe9f2'), transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, fog: false }));
  g.add(tube);
  const mist = glowSprite('#d8eef5', 1.5, 0.22); mist.position.set(B[0], B[1], B[2]); g.add(mist);
  g.userData = { drops, A: a, B: b, C, speed, mist };
  return g;
}
function updateArc(g, t, wind = 0) {
  const { drops, A, B, C, speed } = g.userData; const tmp = new THREE.Vector3();
  for (const d of drops) {
    let u = (t * speed + d.phase) % 1; if (u < 0) u += 1;
    const v = 1 - u;
    tmp.set(0, 0, 0).addScaledVector(A, v * v).addScaledVector(C, 2 * v * u).addScaledVector(B, u * u);
    tmp.x += d.off.x * (1 - u * 0.5) + wind * u * 0.16 * (1 - u) * 2; tmp.y += d.off.y;
    d.m.position.copy(tmp);
    const sc = d.s * (0.7 + 0.5 * Math.sin(Math.PI * u));
    d.m.scale.set(sc * 0.68, sc * 1.7, sc * 0.68);
    d.m.visible = u > 0.01 && u < 0.985;
  }
  g.userData.mist.material.opacity = 0.18 + 0.08 * Math.sin(t * 6.4);
  g.userData.mist.scale.setScalar(1.3 + 0.25 * Math.sin(t * 5.1));
}

const artsC = {
  // ------------------------------------------------------------ 7. Westminster Hall survived
  westminsterHall(c) {
    const { world } = c; env(c, '#120b09', 22, 72, '#120b09');
    // cobbled yard
    const yard = box(28, 0.4, 18, '#4c3d30', { tex: 'cobble', rep: [7, 4] }); yard.position.set(0, -0.2, 2.0); world.add(yard);
    // the Hall, centre-left, lit and intact
    const hall = westminsterHall({ lit: true, roofColor: '#6a5a48' }); hall.position.set(-0.35, 0.18, 0); world.add(hall);
    addShadow(world, -0.35, 0, 6.0, 2.9, 0.34);
    // smouldering ranges at the right and left, kept low so the Hall stays the hero
    const wingR = range({ w: 3.2, h: 2.1, d: 2.3, color: P.card2, roof: P.roofRed, lit: 0.85, windows: 3 }); wingR.position.set(5.45, 0, -1.3); wingR.rotation.y = 0.1; world.add(wingR);
    const wingL = range({ w: 2.6, h: 2.0, d: 2.2, color: P.card2, roof: P.roof, lit: 0.6, windows: 2 }); wingL.position.set(-6.0, 0, -1.4); wingL.rotation.y = -0.1; world.add(wingL);
    // scaffold on the front-right of the Hall, put up for the repairs
    const sc = new THREE.Group(); world.add(sc);
    for (const [px, pz] of [[1.9, 2.55], [3.75, 2.55], [1.9, 1.75], [3.75, 1.75]]) { const post = box(0.13, 3.5, 0.13, P.wood, { tex: 'wood' }); post.position.set(px, 1.75, pz); sc.add(post); }
    for (const yy of [1.25, 2.4]) { const rail = box(2.05, 0.1, 0.1, P.wood, { tex: 'wood' }); rail.position.set(2.82, yy, 2.55); sc.add(rail); const rail2 = box(0.09, 0.1, 0.95, P.wood, { tex: 'wood' }); rail2.position.set(1.9, yy, 2.15); sc.add(rail2); }
    for (const bx of [2.15, 3.5]) { const brace = box(0.09, 2.9, 0.09, P.woodDark, { tex: 'wood' }); brace.position.set(bx, 1.6, 2.57); brace.rotation.z = bx < 2.8 ? 0.4 : -0.4; sc.add(brace); }
    const deck = box(2.25, 0.13, 1.15, P.woodLight, { tex: 'wood' }); deck.position.set(2.82, 3.48, 2.14); sc.add(deck);
    const ladder = new THREE.Group(); ladder.position.set(4.25, 0, 2.25); ladder.rotation.z = -0.28;
    for (const s of [-1, 1]) { const lr = box(0.08, 4.3, 0.08, P.wood, { tex: 'wood' }); lr.position.set(s * 0.26, 2.15, 0); ladder.add(lr); }
    for (let i = 0; i < 9; i++) { const rung = box(0.58, 0.07, 0.07, P.wood, { tex: 'wood' }); rung.position.set(0, 0.35 + i * 0.45, 0); ladder.add(rung); }
    sc.add(ladder);
    // firemen: two on the roof and scaffold, two on the ground
    const fRoof = man({ coat: '#2c2925', trousers: '#211d19', hat: 'fire', hatColor: '#2b2621', scale: 0.78, moustache: true, soot: true, badge: true, scarf: '#7d2a22' }); fRoof.position.set(-1.25, 5.35, 0.7); fRoof.rotation.set(0.32, 0.3, 0); world.add(fRoof);
    const fScaf = man({ coat: '#332c25', trousers: '#221d18', hat: 'fire', hatColor: '#3a3027', scale: 0.82, soot: true, badge: true, buttons: true, scarf: '#2f4a66' }); fScaf.position.set(2.75, 3.55, 2.05); fScaf.rotation.y = -0.45; world.add(fScaf);
    const fG1 = man({ coat: '#3a2e25', trousers: '#241e19', hat: 'fire', hatColor: '#2e2721', scale: 0.92, moustache: true, soot: true, badge: true, scarf: '#7d2a22' }); fG1.position.set(4.15, 0, 4.4); fG1.rotation.y = -0.75; world.add(fG1);
    const fG2 = man({ coat: '#2d2823', trousers: '#1f1b17', hat: 'fire', hatColor: '#33291f', scale: 0.92, soot: true, badge: true, buttons: true, scarf: '#b08a3e' }); fG2.position.set(1.55, 0, 4.85); fG2.rotation.y = 0.35; world.add(fG2);
    addShadow(world, 4.15, 4.4, 0.75, 0.6, 0.36); addShadow(world, 1.55, 4.85, 0.75, 0.6, 0.36);
    poseArm(fRoof, 'R', -1.3, 0.25, -0.5); poseArm(fRoof, 'L', -1.05, -0.3, -0.6);
    poseArm(fScaf, 'R', -1.35, 0.2, -0.3); poseArm(fScaf, 'L', -1.2, -0.2, -0.45);
    poseArm(fG1, 'R', -1.15, 0.28, -0.4); poseArm(fG1, 'L', -1.0, -0.32, -0.55);
    poseArm(fG2, 'R', -0.9, 0.42, -0.85); poseArm(fG2, 'L', -0.7, -0.42, -0.75);
    // brass nozzles at the front hands
    const nz1 = cyl(0.05, 0.085, 0.8, 8, P.gold, { e: P.gold, ei: 0.2 }); nz1.position.set(3.8, 1.35, 4.0); nz1.rotation.set(-1.1, 0, -0.45); world.add(nz1);
    const nz2 = cyl(0.045, 0.075, 0.65, 8, P.gold, { e: P.gold, ei: 0.2 }); nz2.position.set(2.85, 4.42, 2.15); nz2.rotation.set(-0.9, 0, -0.5); world.add(nz2);
    // a wooden bucket of water in the second ground man's hands
    const bucket = cyl(0.19, 0.15, 0.3, 10, P.wood, { tex: 'wood' }); bucket.position.set(1.42, 1.32, 4.68); world.add(bucket);
    const bwater = cyl(0.165, 0.165, 0.03, 10, '#a9d3df', { e: '#9fc6d8', ei: 0.3 }); bwater.position.set(1.42, 1.46, 4.68); world.add(bwater);
    // flames on the neighbouring ranges, behind and beside the Hall
    const fires = [];
    const defs = [[5.35, 2.2, -1.65, 2.1, 2.0, 131, -0.06], [4.45, 1.2, -2.2, 1.4, 1.4, 137, -0.04], [-5.55, 2.2, -1.5, 1.9, 1.9, 139, 0.06], [3.45, 1.0, -2.8, 1.3, 1.3, 149, 0.04]];
    for (const [x, y, z, w, h, seed, lean] of defs) { const f = flameCluster({ count: 10, w, d: w * 0.62, h, seed, lean }); f.position.set(x, y, z); world.add(f); fires.push(f); }
    // small fires on burning debris in the yard, in front of the Hall
    const groundFires = [];
    for (const [x, z, h, seed] of [[4.0, 3.2, 1.25, 171], [-3.8, 2.9, 1.05, 173], [2.75, 4.5, 0.8, 177]]) { const f = flameCluster({ count: 5, w: 0.85, d: 0.55, h, seed, lean: 0.04 }); f.position.set(x, 0.08, z); world.add(f); groundFires.push(f); }
    // water arcs: one from the ground engine to the roof ridge, one from the scaffold, one from the bucket
    const arc1 = waterArc([3.85, 1.45, 4.0], [1.5, 6.35, 0.05], { n: 48, lift: 2.2, speed: 0.68, size: 0.075 }); world.add(arc1);
    const arc2 = waterArc([2.9, 4.55, 2.1], [2.45, 6.2, 0.0], { n: 32, lift: 1.2, speed: 0.9, size: 0.07 }); world.add(arc2);
    const arc3 = waterArc([1.5, 1.55, 4.65], [-0.55, 5.55, 0.85], { n: 36, lift: 1.8, speed: 0.78, size: 0.065 }); world.add(arc3);
    // steam where water meets the hot roof
    const steam = smokeField({ n: 10, w: 2.0, h: 3.2, d: 0.8, seed: 151, opacity: 0.16, size: 1.5, y0: 6.0, color: '#cfd7d6', speed: 0.09 }); steam.position.set(0.9, 0, 0.2); world.add(steam);
    // fire glow and smoke behind the Hall; the wind swings across the shot
    const glR = glowSprite('#ff6a18', 8.0, 0.24); glR.position.set(5.0, 3.0, -1.0); world.add(glR);
    const glL = glowSprite('#ff6a18', 6.2, 0.2); glL.position.set(-5.5, 2.8, -1.0); world.add(glL);
    const l1 = pl(world, '#ff7a26', 18, 22, 5.0, 3.6, 2.5); const l2 = pl(world, '#ff7a26', 11, 18, -5.5, 3.0, 1.5);
    const cool = pl(world, '#8fb9d6', 86, 30, -5.0, 5.2, 9.0); const keyw = pl(world, '#ffe2bc', 30, 24, 1.5, 6.0, 6.5);
    const l3 = pl(world, '#ff8a30', 10, 9, 3.5, 1.2, 3.8);
    const em = emberField({ n: 80, w: 12, h: 10, seed: 157, wind: 0 }); em.position.set(1.0, 2.2, 0.8); world.add(em);
    const sm = smokeField({ n: 22, w: 10, h: 12, d: 3, seed: 163, opacity: 0.26, size: 3.8, y0: 3.4, speed: 0.04, color: '#2a201a' }); sm.position.set(1.5, 0, -0.4); world.add(sm);
    const smHigh = smokeField({ n: 12, w: 14, h: 11, d: 4, seed: 167, opacity: 0.15, size: 5.6, y0: 8.0, speed: 0.024, color: '#1c1512' }); world.add(smHigh);
    world.userData = { kind: 'westminsterHall', hall, fires, groundFires, arcs: [arc1, arc2, arc3], steam, glR, glL, l1, l2, l3, cool, keyw, em, sm, smHigh, fRoof, fG1, fG2, fScaf };
  },
  // ------------------------------------------------------------ 8. housekeeping
  housekeeping(c) {
    const { world } = c; env(c, '#b3956b', 24, 72, '#b3956b');
    // back wall, wainscot and floor
    const wall = box(14, 9, 0.5, '#b3946a', { tex: 'paper' }); wall.position.set(0, 4.3, -3.65); world.add(wall);
    const wains = box(14, 1.5, 0.14, '#614630', { tex: 'wood' }); wains.position.set(0, 0.75, -3.36); world.add(wains);
    const rail = box(14, 0.12, 0.24, P.woodDark, { tex: 'wood' }); rail.position.set(0, 1.52, -3.3); world.add(rail);
    const floor = box(16, 0.3, 11, '#5c422c', { tex: 'wood', rep: [5, 3] }); floor.position.set(0, -0.15, 1.2); world.add(floor);
    // tall arched window on the back wall: dawn sky and a quiet silhouette of the ruined Palace
    const skyCv = document.createElement('canvas'); skyCv.width = 384; skyCv.height = 512; const sx = skyCv.getContext('2d');
    const g = sx.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#8e9da2'); g.addColorStop(0.5, '#c9c2b0'); g.addColorStop(1, '#e6cfa6'); sx.fillStyle = g; sx.fillRect(0, 0, 384, 512);
    const sun = sx.createRadialGradient(270, 330, 10, 270, 330, 120); sun.addColorStop(0, 'rgba(255,232,180,0.55)'); sun.addColorStop(1, 'rgba(255,232,180,0)'); sx.fillStyle = sun; sx.fillRect(0, 0, 384, 512);
    sx.fillStyle = 'rgba(58,44,36,0.82)';
    const blocks = [[8, 366, 66, 70], [78, 352, 44, 50], [126, 342, 82, 60], [212, 368, 42, 68], [258, 350, 64, 54], [326, 374, 52, 76]];
    for (const [bx, by, bw, bh] of blocks) sx.fillRect(bx, by, bw, bh);
    sx.beginPath(); sx.moveTo(134, 342); sx.lineTo(168, 296); sx.lineTo(202, 342); sx.fill();
    sx.fillStyle = 'rgba(58,44,36,0.94)'; sx.fillRect(252, 232, 22, 130); sx.beginPath(); sx.moveTo(244, 234); sx.lineTo(263, 196); sx.lineTo(282, 234); sx.fill();
    for (const [bx, by] of [[42, 334], [164, 300], [294, 330]]) { sx.fillRect(bx, by, 10, 34); sx.beginPath(); sx.moveTo(bx - 4, by); sx.lineTo(bx + 5, by - 22); sx.lineTo(bx + 14, by); sx.fill(); }
    sx.fillStyle = 'rgba(50,40,34,0.42)'; for (let i = 0; i < 6; i++) { sx.beginPath(); sx.ellipse(140 + i * 18, 244 - i * 22, 15 + i * 3, 8 + i * 2, -0.3, 0, 7); sx.fill(); }
    sx.fillStyle = 'rgba(255,206,110,0.95)'; for (let i = 0; i < 9; i++) sx.fillRect(42 + i * 34 + (i % 2) * 8, 392 + (i % 3) * 6, 9, 9);
    const skyTex = new THREE.CanvasTexture(skyCv); skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.95), new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: false })); sky.position.set(0.45, 4.2, -3.37); world.add(sky);
    // stone window surround and glazing bars
    for (const s of [-1, 1]) { const jamb = box(0.22, 3.2, 0.32, '#9b8361', { tex: 'stone' }); jamb.position.set(0.45 + s * 1.16, 4.2, -3.3); world.add(jamb); }
    const head = box(2.55, 0.24, 0.34, '#9b8361', { tex: 'stone' }); head.position.set(0.45, 5.8, -3.3); world.add(head);
    const sill = box(2.62, 0.22, 0.46, P.stoneDark); sill.position.set(0.45, 2.68, -3.22); world.add(sill);
    const mull = box(0.09, 3.0, 0.12, '#836c4e', { tex: 'stone' }); mull.position.set(0.45, 4.2, -3.24); world.add(mull);
    for (const yy of [3.4, 4.2, 5.0]) { const bar = box(2.15, 0.075, 0.12, '#836c4e', { tex: 'stone' }); bar.position.set(0.45, yy, -3.24); world.add(bar); }
    // drapes either side
    for (const s of [-1, 1]) { const drape = box(0.42, 3.35, 0.22, '#8b3327', { tex: 'thatch' }); drape.position.set(0.45 + s * 1.5, 4.2, -3.18); world.add(drape); }
    // the big oak table
    const top = box(6.6, 0.22, 3.5, P.woodDark, { tex: 'wood', rep: [2, 1] }); top.position.set(0, 1.3, 0.35); world.add(top);
    const apron = box(6.2, 0.3, 0.14, P.wood, { tex: 'wood' }); apron.position.set(0, 1.08, 2.08); world.add(apron);
    for (const sx of [-2.9, 2.9]) for (const sz of [-1.2, 1.9]) { const leg = box(0.26, 1.3, 0.26, P.woodDark, { tex: 'wood' }); leg.position.set(sx, 0.65, sz); world.add(leg); }
    // open ledger, left of centre
    const ledger = new THREE.Group(); ledger.position.set(-0.8, 1.43, 0.0); ledger.rotation.y = 0.14; ledger.scale.setScalar(0.62); world.add(ledger);
    const lcover = box(2.25, 0.05, 1.38, '#3c2a1c'); ledger.add(lcover);
    for (const s of [-1, 1]) {
      const page = box(1.03, 0.055, 1.28, '#f1e5c8', { tex: 'paper' }); page.position.set(s * 0.54, 0.03, 0); ledger.add(page);
      for (let j = 0; j < 8; j++) { const line = box(0.72, 0.012, 0.022, '#6b5741'); line.position.set(s * 0.54, 0.064, -0.5 + j * 0.14); ledger.add(line); }
      for (let j = 0; j < 3; j++) { const line2 = box(0.26, 0.012, 0.02, '#8b7b64'); line2.position.set(s * 0.54 + 0.24, 0.064, -0.5 + j * 0.4); ledger.add(line2); }
      const redline = box(0.022, 0.013, 1.1, '#a8342a'); redline.position.set(s * 0.09, 0.064, 0); ledger.add(redline);
    }
    const ribbon = box(0.09, 0.02, 0.62, '#a8342a'); ribbon.position.set(0.05, 0.075, 0.82); ribbon.rotation.y = 0.25; ledger.add(ribbon);
    // inkpot and quill
    const inkpot = cyl(0.13, 0.16, 0.2, 10, '#232120'); inkpot.position.set(-0.3, 1.52, -0.2); world.add(inkpot);
    const inkTop = cyl(0.09, 0.1, 0.05, 10, '#a8342a'); inkTop.position.set(-0.3, 1.635, -0.2); world.add(inkTop);
    const quill = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.72, 5), mat('#efe3c9', { tex: 'paper' })); quill.position.set(-0.2, 1.85, -0.28); quill.rotation.set(0.2, 0, -0.32); world.add(quill);
    // the hero tally sticks, notches up, piled on the right
    const stick1 = tallyStick({ len: 1.5, thick: 0.32, depth: 0.15, notches: 5 }); stick1.position.set(0.72, 1.44, 1.2); stick1.rotation.set(0, 0.2, 0); world.add(stick1);
    const stick2 = tallyStick({ len: 1.3, thick: 0.27, depth: 0.13, notches: 4 }); stick2.position.set(0.6, 1.44, 1.38); stick2.rotation.set(0, -0.12, 0); world.add(stick2);
    const stick3 = tallyStick({ len: 1.1, thick: 0.24, depth: 0.11, notches: 3 }); stick3.position.set(0.78, 1.45, 0.95); stick3.rotation.set(0, 0.42, 0); world.add(stick3);
    // ash and charred scraps to be swept up
    const ash = sph(0.3, '#4b4239', { seg: 10 }); ash.scale.set(1.25, 0.16, 0.9); ash.position.set(-0.02, 1.43, 1.08); world.add(ash);
    for (let i = 0; i < 5; i++) { const scrap = box(0.15, 0.02, 0.11, '#2a211b'); scrap.position.set(-0.16 + i * 0.08, 1.47, 1.0 + (i % 3) * 0.08); scrap.rotation.y = i * 0.7; world.add(scrap); }
    // the clerk/cleaner behind the table with a hand broom
    const worker = man({ coat: '#4b3c2e', trousers: '#2a221b', hat: 'cap', hatColor: '#4a3a2a', apron: '#d4c19d', scale: 1.08, rolled: true, moustache: true, hair: '#6a6058' }); worker.position.set(1.05, 0, -1.3); worker.rotation.y = 0.02; world.add(worker);
    poseArm(worker, 'R', -1.75, 0.2, -0.4); poseArm(worker, 'L', -1.68, -0.22, -0.4);
    // broom pivot near the hands; the head rests on the table by the ash
    const pivot = new THREE.Group(); pivot.position.set(0.95, 1.76, -0.48); world.add(pivot);
    const broom = new THREE.Group(); pivot.add(broom);
    const dir = new THREE.Vector3(-0.02 - 0.95, 1.47 - 1.76, 1.1 + 0.48).normalize();
    broom.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    const handle = cyl(0.07, 0.08, 1.7, 8, P.woodLight, { tex: 'wood' }); handle.position.y = -0.85; broom.add(handle);
    const headBlock = box(0.74, 0.16, 0.26, P.woodDark, { tex: 'wood' }); headBlock.position.y = -1.72; broom.add(headBlock);
    const brist = box(0.7, 0.22, 0.24, '#b88f45', { tex: 'thatch' }); brist.position.y = -1.88; broom.add(brist);
    for (let i = 0; i < 7; i++) { const tuft = cyl(0.055, 0.04, 0.26, 5, '#c9a250', { tex: 'thatch' }); tuft.position.set(-0.3 + i * 0.1, -1.96, 0.02 * (i % 2)); broom.add(tuft); }
    const broomBand = box(0.76, 0.055, 0.28, P.red); broomBand.position.y = -1.79; broom.add(broomBand);
    // warm lamp glow from the window and a small oil lamp on the table
    const lampBase = cyl(0.14, 0.18, 0.08, 10, P.gold, { e: P.gold, ei: 0.2 }); lampBase.position.set(1.36, 1.46, 0.55); world.add(lampBase);
    const lampGlass = cyl(0.1, 0.12, 0.34, 10, '#ffe7ae', { e: '#ffce7a', ei: 1.2 }); lampGlass.position.set(1.36, 1.66, 0.55); world.add(lampGlass);
    const lampGlow = glowSprite('#ffd88a', 1.8, 0.34); lampGlow.position.set(1.36, 1.75, 0.65); world.add(lampGlow);
    const l1 = pl(world, '#ffd898', 9, 11, 1.3, 1.9, 0.65); const l2 = pl(world, '#ffe7c4', 8, 16, -2.6, 4.6, 4.0); const l3 = pl(world, '#fff0d8', 12, 22, 0.6, 5.4, -1.8);
    const l4 = pl(world, '#ffe0b0', 10, 9, 0.2, 3.0, 3.2);
    const dust = []; for (let i = 0; i < 12; i++) { const s = softSprite('#d8c7a8', 0.2, 0.42 + (i % 3) * 0.12); s.position.set(-0.35 + (i % 4) * 0.2, 1.5, 0.95 + (i % 3) * 0.12); world.add(s); dust.push({ s, ph: i * 0.7, x: -0.35 + (i % 4) * 0.2, z: 0.95 + (i % 3) * 0.12 }); }
    world.userData = { kind: 'housekeeping', pivot, broom, worker, ash, lampGlow, l1, l2, l3, l4, dust, stick1, stick2, stick3 };
  },
};

function updateC(c) {
  const u = c.world.userData, t = c.t, k = c.k, e = k * k * (3 - 2 * k);
  if (u.kind === 'westminsterHall') {
    cam(c, lerp(4.9, 3.2, e), lerp(5.9, 5.3, e), lerp(25.4, 23.0, e), lerp(0.35, 0.28, e), lerp(3.8, 3.55, e), 0.25, 35);
    // the wind changes: smoke, flames, embers and weather vane all swing over
    const wc = smooth01((k - 0.18) / 0.46); const wind = lerp(1.55, -1.55, wc);
    u.wind = wind;
    u.fires.forEach((f, i) => animFlames(f, t + i * 0.31, i < 2 ? 0.95 : 0.85, wind * 0.04));
    u.groundFires.forEach((f, i) => animFlames(f, t + i * 0.5, 0.95, wind * 0.06));
    animEmbers(u.em, t, wind * 0.55); animSmoke(u.sm, t, wind, { height: 12.5, lean: 2.2 }); animSmoke(u.smHigh, t, wind * 1.25, { height: 11.5, lean: 2.6 });
    animSmoke(u.steam, t, wind * 0.6, { height: 3.4, lean: 1.8 });
    u.hall.userData.vane.rotation.y = lerp(-0.95, 0.95, wc) + 0.08 * Math.sin(t * 2.1);
    u.arcs.forEach((a, i) => updateArc(a, t + i * 0.37, wind * 0.5));
    u.l1.intensity = 17 + 4 * Math.sin(t * 10.4) + 2 * Math.sin(t * 16.7); u.l2.intensity = 10 + 2 * Math.sin(t * 11.2 + 1.3); u.l3.intensity = 9 + 2.5 * Math.sin(t * 9.8); u.cool.intensity = 84 + 3 * Math.sin(t * 1.2); u.keyw.intensity = 28 + 2 * Math.sin(t * 2.2);
    u.glR.material.opacity = 0.21 + 0.04 * Math.sin(t * 8.1); u.glL.material.opacity = 0.17 + 0.035 * Math.sin(t * 7.3);
    // arms and nozzle sway with the jet
    poseArm(u.fG1, 'R', -1.15 + 0.09 * Math.sin(t * 5.2), 0.28, -0.4); poseArm(u.fG1, 'L', -1.0 + 0.08 * Math.sin(t * 5.2 + 0.5), -0.32, -0.55);
    poseArm(u.fG2, 'R', -0.95 + 0.16 * Math.sin(t * 3.4), 0.4, -0.9 + 0.2 * Math.sin(t * 3.4)); poseArm(u.fG2, 'L', -0.8 + 0.08 * Math.sin(t * 3.4 + 0.6), -0.4, -0.8);
    poseArm(u.fScaf, 'R', -1.35 + 0.08 * Math.sin(t * 6.1), 0.2, -0.3);
    poseArm(u.fRoof, 'R', -1.3 + 0.08 * Math.sin(t * 5.7 + 1), 0.25, -0.5);
    u.fG1.userData.face.rotation.x = -0.18; u.fG1.userData.face.rotation.y = 0.15 * Math.sin(t * 0.7); u.fG2.userData.face.rotation.y = -0.2 + 0.15 * Math.sin(t * 0.8); u.fRoof.userData.face.rotation.x = -0.1;
  } else if (u.kind === 'housekeeping') {
    cam(c, lerp(0.45, 0.26, e), lerp(2.6, 2.32, e), lerp(8.4, 7.1, e), lerp(0.05, 0.0, e), lerp(1.72, 1.64, e), 0.12, 38);
    // slow, even sweeping: the broom draws the ash into a neat pile
    const sw = Math.sin(t * 2.15);
    u.pivot.rotation.y = sw * 0.26; u.pivot.rotation.z = 0.06 * Math.sin(t * 4.3); u.pivot.rotation.x = 0.03 * Math.sin(t * 2.15 + 0.8);
    poseArm(u.worker, 'R', -1.75 + 0.09 * sw, 0.18 + 0.05 * sw, -0.4); poseArm(u.worker, 'L', -1.68 + 0.09 * sw, -0.2 - 0.05 * sw, -0.4);
    u.worker.rotation.y = 0.06 + 0.06 * sw; u.worker.userData.face.rotation.x = 0.22 + 0.05 * Math.sin(t * 2.15); u.worker.userData.face.rotation.y = -0.12 + 0.08 * sw;
    u.dust.forEach((d, i) => { const ph = (t * 0.45 + d.ph / 6.28) % 1; d.s.position.set(d.x + 0.3 * ph + 0.35 * sw, 1.46 + ph * 0.45, d.z + ph * 0.2); d.s.material.opacity = 0.22 * Math.sin(Math.PI * ph); });
    u.l1.intensity = 8.5 + 1.2 * Math.sin(t * 10.9); u.l2.intensity = 8 + 1 * Math.sin(t * 1.3); u.l3.intensity = 12; u.l4.intensity = 9.5 + 0.7 * Math.sin(t * 3.1);
    u.lampGlow.material.opacity = 0.32 + 0.04 * Math.sin(t * 9.7);
    u.ash.scale.x = 1.25 + 0.06 * sw;
  }
}

export { artsC, updateC };
