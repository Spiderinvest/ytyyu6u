// parlArtsA.js — shots 1-4 of the 1834 Parliament fire: flames on stone, the two cartloads of
// tally sticks, the furnaces under the Lords, and the floor above them catching fire.
import * as THREE from 'three';
import { P, box, cyl, sph, plane, mat, archMesh, glowSprite, softSprite, flameCluster, animFlames, emberField, animEmbers, smokeField, animSmoke, man, poseArm, tallyStick, cart, makeLabel, addShadow, gableRoof } from './parlCore.js';
import { gothicWindow, buttress, range, bench, throne } from './parlModels.js';

function cam(c, px, py, pz, tx, ty, tz, fov = 36) {
  c.camera.fov = fov; c.camera.updateProjectionMatrix();
  c.camera.position.set(px, py, pz); c.camera.lookAt(tx, ty, tz);
}
function env(c, bg, near = 16, far = 60, fog = bg) { c.scene.background = new THREE.Color(bg); c.scene.fog = new THREE.Fog(new THREE.Color(fog), near, far); }
function pl(world, color, intensity, dist, x, y, z, decay = 1.6) { const l = new THREE.PointLight(new THREE.Color(color), intensity, dist, decay); l.position.set(x, y, z); world.add(l); return l; }
const lerp = (a, b, k) => a + (b - a) * k;

const artsA = {
  // ------------------------------------------------------------ 1. flames against stone (hook)
  fireStone(c) {
    const { world } = c; env(c, '#130c09', 10, 42, '#130c09');
    // great stone wall, built from real blocks in relief
    const back = box(18, 13, 0.8, '#4c4034', { tex: 'stone', rep: [5, 4] }); back.position.set(0, 4.6, -2.8); world.add(back);
    const R = (() => { let a = 9173; return () => { a = (a * 16807) % 2147483647; return (a & 0xffff) / 0x10000; }; })();
    for (let r = 0; r < 8; r++) for (let col = 0; col < 8; col++) {
      const bw = 1.15 + R() * 0.65, bh = 0.58 + R() * 0.22;
      const blk = box(bw, bh, 0.16, R() > 0.45 ? '#7f6f5a' : '#685a48', { tex: 'stone' });
      blk.position.set(-6.9 + col * 1.95 + (r % 2) * 0.55, 0.25 + r * 1.02, -2.33); world.add(blk);
    }
    // heavy buttress and a tall dark gothic window behind the fire
    const b1 = box(1.4, 10.5, 1.6, P.stone2, { tex: 'stone', rep: [1, 4] }); b1.position.set(-4.5, 5.0, -1.6); world.add(b1);
    const b2 = box(1.9, 1.0, 2.0, P.stoneDark); b2.position.set(-4.5, 9.0, -1.6); world.add(b2);
    const win = gothicWindow(2.2, 4.9, { lit: true, glow: '#ff7a2a', bright: 0.35 }); win.position.set(2.3, 1.6, -2.35); world.add(win);
    const sill = box(2.8, 0.32, 0.5, P.stoneDark); sill.position.set(2.3, 1.5, -2.2); world.add(sill);
    // charred beams in the foreground
    const bm1 = box(4.2, 0.28, 0.36, '#2a1b12'); bm1.position.set(-2.6, 0.7, 2.6); bm1.rotation.z = 0.32; world.add(bm1);
    const bm2 = box(2.6, 0.24, 0.3, '#332117'); bm2.position.set(2.9, 0.45, 1.8); bm2.rotation.z = -0.42; world.add(bm2);
    // stone floor stage
    const floor = box(16, 0.6, 9, '#3b2f26', { tex: 'stone', rep: [4, 2] }); floor.position.set(0, -0.3, 1.6); world.add(floor);
    // flame clusters: big bank in front of the wall, plus a tall tongue at the right
    const f1 = flameCluster({ count: 15, w: 5.4, d: 2.0, h: 3.1, seed: 21, lean: 0.05, y: 0.0 }); f1.position.set(-0.7, 0, 1.25); world.add(f1);
    const f2 = flameCluster({ count: 9, w: 1.8, d: 1.2, h: 2.4, seed: 27, lean: -0.07, y: 0.0 }); f2.position.set(2.7, 0, 0.8); world.add(f2);
    const f3 = flameCluster({ count: 6, w: 1.4, d: 0.9, h: 1.3, seed: 33, lean: 0.02, y: 0.0 }); f3.position.set(-3.3, 0, 0.4); world.add(f3);
    const glow = glowSprite('#ff6a1a', 13, 0.25); glow.position.set(0.2, 2.3, 0.4); world.add(glow);
    const glow2 = glowSprite('#ffb040', 5, 0.2); glow2.position.set(0.0, 1.4, 1.6); world.add(glow2);
    const l1 = pl(world, '#ff7b2e', 17, 18, 0.1, 2.1, 2.7); const l2 = pl(world, '#ff9a3c', 9, 12, 3.0, 1.3, 1.9);
    const em = emberField({ n: 48, w: 8.5, h: 7.5, d: 4, seed: 5 }); em.position.set(0, 0.6, 1.2); world.add(em);
    const sm = smokeField({ n: 18, w: 10, h: 10, d: 2.4, seed: 9, opacity: 0.24, size: 3.2, y0: 3.5 }); world.add(sm);
    world.userData = { kind: 'fireStone', f1, f2, f3, glow, glow2, l1, l2, em, sm };
  },
  // ------------------------------------------------------------ 2. two cartloads of tally sticks
  tallySticks(c) {
    const { world } = c; env(c, '#c6b18a', 28, 76, '#c6b18a');
    // paper dusk sky backdrop: a low palace range behind the carts
    const bg = new THREE.Group(); bg.position.set(0, 0, -4.6); world.add(bg);
    const wall = box(24, 6.4, 0.6, '#b8a37d', { tex: 'stone', rep: [7, 3] }); wall.position.y = 3.2; bg.add(wall);
    for (let i = 0; i < 10; i++) { const mer = box(0.95, 0.55, 0.7, '#a8936e', { tex: 'stone' }); mer.position.set(-9.9 + i * 2.2, 6.65, 0); bg.add(mer); }
    for (let i = 0; i < 6; i++) { const w = gothicWindow(0.85, 2.15, { lit: false }); w.position.set(-8.4 + i * 3.3, 2.1, 0.32); bg.add(w); }
    const towerL = range({ w: 2.2, h: 4.4, d: 2.2, color: P.card2, roof: P.roofRed, lit: 0.55, windows: 2 }); towerL.position.set(-10.2, 0, 1.0); bg.add(towerL);
    const towerR = range({ w: 2.4, h: 3.8, d: 2.2, color: P.card, roof: P.roofRed, lit: 0.55, windows: 2 }); towerR.position.set(10.0, 0, 0.8); bg.add(towerR);
    const gate = gothicWindow(1.4, 2.7, { lit: false }); gate.position.set(0.2, 0.2, 0.34); bg.add(gate);
    const roofBand = gableRoof(13.5, 1.3, 1.4, '#8c5a3e', { tex: 'shingle' }); roofBand.position.set(-5.2, 6.4, -0.2); bg.add(roofBand);
    const roofBand2 = gableRoof(7.2, 1.2, 1.4, '#7d5037', { tex: 'shingle' }); roofBand2.position.set(4.2, 6.4, -0.2); bg.add(roofBand2);
    for (const tx of [-0.6, 2.6]) { const chim = box(0.5, 1.5, 0.5, P.brick, { tex: 'brick' }); chim.position.set(tx, 7.1, 0.2); bg.add(chim); const cap = box(0.62, 0.16, 0.62, P.stoneDark); cap.position.set(tx, 7.9, 0.2); bg.add(cap); }
    // cobbled street stage
    const ground = box(30, 0.5, 16, '#8f7a5a', { tex: 'cobble', rep: [5, 3] }); ground.position.set(0, -0.25, 2.2); world.add(ground);
    // two carts, the second a little further back
    const c1 = cart({ seed: 3, load: 34, scale: 1.05 }); c1.position.set(-1.75, 0, 1.55); c1.rotation.y = 0.2; world.add(c1); addShadow(world, -1.65, 1.6, 2.1, 1.15, 0.3);
    const c2 = cart({ seed: 8, load: 30, scale: 0.94 }); c2.position.set(2.2, 0, -1.35); c2.rotation.y = -0.28; world.add(c2); addShadow(world, 2.2, -1.35, 1.9, 1.05, 0.3);
    // the old system's end: a paper board leaning on a crate, painted 1826
    const crate = box(1.05, 0.82, 0.9, P.wood, { tex: 'wood' }); crate.position.set(-1.3, 0.42, 2.92); crate.rotation.y = -0.85; world.add(crate);
    const board = makeLabel(1.9, 1.15, (x, W, H) => {
      x.fillStyle = '#f2e7cf'; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#241f19'; x.lineWidth = 10; x.strokeRect(16, 16, W - 32, H - 32);
      x.fillStyle = '#a8342a'; x.font = '700 210px Oswald, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1826', W / 2, H * 0.46);
      x.fillStyle = '#241f19'; x.font = '600 36px Oswald, sans-serif'; x.fillText('THE OLD SYSTEM ENDS', W / 2, H * 0.83);
    }, { board: true, boardColor: P.woodDark });
    board.position.set(-1.28, 1.52, 2.86); board.rotation.set(-0.86, 0.12, 0.02); world.add(board);
    // a workman with a top hat, holding one tally stick
    const mk = man({ coat: '#2e2922', trousers: '#211c18', hat: 'top', apron: '#a08a6b', scale: 0.98, buttons: true, moustache: true, scarf: '#7a2c22' }); mk.position.set(0.12, 0, 3.55); mk.rotation.y = -0.7; world.add(mk); addShadow(world, 0.12, 3.55, 0.6, 0.45, 0.34);
    poseArm(mk, 'R', -0.9, 0.25, -0.55); poseArm(mk, 'L', -0.35, -0.15, -0.3);
    const handStick = tallyStick({ len: 1.5, thick: 0.2, depth: 0.09, notches: 4 }); handStick.position.set(0.22, 1.48, 3.86); handStick.rotation.set(0.2, 0.3, -0.55); world.add(handStick);
    // a few loose sticks on the cobbles
    for (let i = 0; i < 7; i++) { const st = tallyStick({ len: 1.2 + (i % 3) * 0.25, thick: 0.19 + (i % 2) * 0.04, depth: 0.09, notches: 3 + (i % 3) }); st.position.set(-0.35 + i * 0.36, 0.12, 2.55 + (i % 3) * 0.28); st.rotation.set(0.05, i * 0.45, 0.02); world.add(st); }
    // lantern on a post by the carts
    const post = cyl(0.07, 0.09, 3.4, 8, P.woodDark); post.position.set(3.55, 1.7, 1.15); world.add(post);
    const arm = box(0.8, 0.08, 0.08, P.woodDark); arm.position.set(3.25, 3.32, 1.15); world.add(arm);
    const lamp = box(0.3, 0.4, 0.3, '#ffe6a8', { e: '#ffc76b', ei: 1.4 }); lamp.position.set(2.92, 3.02, 1.15); world.add(lamp);
    const lampCap = box(0.38, 0.08, 0.38, P.iron); lampCap.position.set(2.92, 3.25, 1.15); world.add(lampCap);
    const gl = glowSprite('#ffc76b', 2.8, 0.34); gl.position.set(2.92, 3.0, 1.15); world.add(gl);
    const l = pl(world, '#ffcf80', 8, 11, 2.8, 2.9, 1.5);
    const dust = emberField({ n: 24, w: 8, h: 5, d: 3, seed: 12 }); dust.position.set(0, 0.8, 1.2); world.add(dust);
    world.userData = { kind: 'tallySticks', c1, c2, mk, handStick, lamp, gl, l, dust, board };
  },
  // ------------------------------------------------------------ 3. furnaces under the House of Lords
  furnace(c) {
    const { world } = c; env(c, '#150e0b', 18, 56, '#150e0b');
    const W = 8.8, H = 3.3;
    // model stage and brick basement
    const base = box(10.6, 0.5, 7.4, '#2b211a', { tex: 'stone', rep: [4, 2] }); base.position.set(0, -0.25, 0.2); world.add(base);
    const backB = box(W, H, 0.5, P.brick, { tex: 'brick', rep: [5, 2] }); backB.position.set(0, H / 2, -2.6); world.add(backB);
    for (const s of [-1, 1]) { const sw = box(0.5, H, 5.6, '#6a3d2c', { tex: 'brick', rep: [1, 2] }); sw.position.set(s * (W / 2 - 0.25), H / 2, 0); world.add(sw); }
    const floorB = box(W - 0.6, 0.16, 5.4, '#5c4a39', { tex: 'stone', rep: [4, 2] }); floorB.position.set(0, 0.08, -0.1); world.add(floorB);
    // two dark brick vault recesses behind the furnaces
    for (const x of [-1.35, 1.35]) {
      const arch = archMesh(2.3, 2.45, '#170f0b', { e: '#5a1d0c', ei: 0.6 }); arch.position.set(x, 0.12, -2.32); world.add(arch);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.11, 6, 16, Math.PI), mat(P.brickDark)); ring.position.set(x, 1.36, -2.28); world.add(ring);
      const legL = box(0.22, 1.36, 0.18, P.brickDark); legL.position.set(x - 1.15, 0.68, -2.28); world.add(legL);
      const legR = box(0.22, 1.36, 0.18, P.brickDark); legR.position.set(x + 1.15, 0.68, -2.28); world.add(legR);
      // furnace: iron barrel with an arched glowing mouth and chimney flue
      const body = box(1.5, 1.55, 1.35, '#3d3832', { tex: 'stone' }); body.position.set(x, 0.92, -1.35); world.add(body);
      const mouth = archMesh(1.0, 0.95, '#5a1a0a', { e: '#d8480c', ei: 0.7 }); mouth.position.set(x, 0.26, -0.66); world.add(mouth);
      const mouthFrame = archMesh(1.2, 1.1, '#241f1b'); mouthFrame.position.set(x, 0.2, -0.67); world.add(mouthFrame);
      const mouthGlow = archMesh(0.86, 0.76, '#7a2a0c', { e: '#ff7a14', ei: 0.8 }); mouthGlow.position.set(x, 0.27, -0.645); mouthGlow.scale.set(0.78, 0.78, 1); world.add(mouthGlow);
      for (const gx of [-0.3, 0, 0.3]) { const bar = box(0.07, 0.86, 0.08, P.iron); bar.position.set(x + gx, 0.62, -0.62); world.add(bar); }
      const flue = box(0.62, 2.0, 0.62, P.brick, { tex: 'brick', rep: [1, 2] }); flue.position.set(x, 2.4, -1.9); world.add(flue);
      const fire = flameCluster({ count: 5, w: 0.8, d: 0.3, h: 0.72, seed: 40 + Math.round(x * 10), lean: 0.03 }); fire.position.set(x, 0.3, -0.62); world.add(fire);
      world.userData['fire' + (x < 0 ? 'L' : 'R')] = fire;
    }
    // the chamber floor above the furnaces, seen edge-on as a cutaway slab
    const slab = box(W + 0.5, 0.3, 5.5, '#6b4d33', { tex: 'wood' }); slab.position.set(0, H + 0.15, -0.1); world.add(slab);
    const slabEdge = box(W + 0.52, 0.09, 0.1, '#c9962f', { e: '#c9962f', ei: 0.2 }); slabEdge.position.set(0, H + 0.03, 2.64); world.add(slabEdge);
    // hot seam on the underside of the floor: brightens as the heat builds
    const seam = box(4.8, 0.08, 0.16, '#ff8a26', { e: '#ff7a1e', ei: 2.2, op: 0.25 }); seam.position.set(0, H - 0.02, 1.1); world.add(seam);
    // House of Lords interior on top: carpet, benches, throne, glowing windows
    const chamber = new THREE.Group(); chamber.position.y = H + 0.3; world.add(chamber);
    const carpet = box(W - 0.8, 0.05, 4.9, '#8a2d24'); carpet.position.set(0, 0.025, -0.1); chamber.add(carpet);
    for (const z of [-2.25, 1.9]) { const trim = box(W - 1.0, 0.065, 0.12, P.gold, { e: P.gold, ei: 0.2 }); trim.position.set(0, 0.03, z); chamber.add(trim); }
    for (const s of [-1, 1]) {
      for (let r = 0; r < 3; r++) {
        const b = bench({ w: 2.35, d: 0.5, h: 0.55 }); b.position.set(s * 2.45, 0.05, -1.45 + r * 1.15); b.rotation.y = s * -Math.PI / 2; chamber.add(b);
      }
    }
    const th = throne(); th.scale.setScalar(0.72); th.position.set(0, 0.05, -2.18); chamber.add(th);
    const backU = box(W, 3.05, 0.42, P.stone2, { tex: 'stone', rep: [4, 1] }); backU.position.set(0, 1.52, -2.55); chamber.add(backU);
    for (const s of [-1, 1]) { const sideU = box(0.42, 3.05, 5.2, P.stone2, { tex: 'stone', rep: [1, 2] }); sideU.position.set(s * (W / 2), 1.52, -0.1); chamber.add(sideU); }
    for (const x of [-3.3, 3.3]) { const w = gothicWindow(0.85, 1.9, { lit: true, bright: 0.55 }); w.position.set(x, 0.7, -2.32); chamber.add(w); }
    for (let i = 0; i < 5; i++) { const beam = box(0.2, 0.24, 5.2, P.woodDark, { tex: 'wood' }); beam.position.set(-3.4 + i * 1.7, 3.28, -0.1); chamber.add(beam); }
    // piles of tally sticks and two workmen feeding the furnaces
    const pile = new THREE.Group(); world.add(pile);
    for (let i = 0; i < 26; i++) {
      const st = tallyStick({ len: 1.3 + (i % 4) * 0.22, thick: 0.17 + (i % 3) * 0.035, depth: 0.085, notches: 3 + (i % 3) });
      st.position.set(-2.8 + (i % 5) * 0.3 + (i % 2) * 0.12, 0.15 + Math.floor(i / 8) * 0.2, 0.65 + (i % 4) * 0.2 + Math.floor(i / 8) * 0.08);
      st.rotation.set((i % 3) * 0.14, i * 0.5, (i % 2 ? 0.1 : -0.08)); pile.add(st);
    }
    for (let i = 0; i < 9; i++) { const st = tallyStick({ len: 1.35, thick: 0.18, depth: 0.085, notches: 4 }); st.position.set(2.15 + (i % 3) * 0.23, 0.15 + Math.floor(i / 3) * 0.18, 0.9 + (i % 2) * 0.25); st.rotation.set(0.1, i * 0.6, 0.05); world.add(st); }
    const w1 = man({ coat: '#57422f', trousers: '#33271d', hat: 'top', apron: '#b39670', scale: 0.86, rolled: true, soot: true, moustache: true, scarf: '#7a2c22' }); w1.position.set(-0.35, 0.1, 1.75); w1.rotation.y = Math.PI + 0.22; world.add(w1);
    const w2 = man({ coat: '#4b3d30', trousers: '#2e261f', hat: 'cap', hatColor: '#5a4632', apron: '#a88a64', scale: 0.86, rolled: true, soot: true, buttons: true }); w2.position.set(1.85, 0.1, 1.85); w2.rotation.y = Math.PI - 0.3; world.add(w2);
    poseArm(w1, 'R', -1.45, 0.22, -0.35); poseArm(w1, 'L', -1.4, -0.2, -0.4);
    poseArm(w2, 'R', -1.4, 0.2, -0.35); poseArm(w2, 'L', -1.45, -0.22, -0.4);
    const feed1 = tallyStick({ len: 1.6, thick: 0.2, depth: 0.09, notches: 4 }); feed1.position.set(-0.35, 1.0, 1.42); feed1.rotation.set(0.1, 0.1, 1.1); world.add(feed1);
    const feed2 = tallyStick({ len: 1.6, thick: 0.2, depth: 0.09, notches: 4 }); feed2.position.set(1.85, 1.0, 1.5); feed2.rotation.set(0.1, -0.1, 1.15); world.add(feed2);
    // fire glow, embers and smoke pushing up through the floor
    const gl1 = glowSprite('#ff7a26', 4.2, 0.25); gl1.position.set(-1.35, 0.9, -0.4); world.add(gl1);
    const gl2 = glowSprite('#ff7a26', 4.2, 0.25); gl2.position.set(1.35, 0.9, -0.4); world.add(gl2);
    const l1 = pl(world, '#ff7a28', 12, 11, -1.35, 0.9, -0.2); const l2 = pl(world, '#ff7a28', 12, 11, 1.35, 0.9, -0.2);
    const l3 = pl(world, '#ff8a30', 4, 9, 0, H + 0.25, 0.7);
    const em = emberField({ n: 24, w: 5, h: 3.4, d: 2, seed: 19 }); em.position.set(0, 0.8, 0.4); world.add(em);
    const sm = smokeField({ n: 12, w: 4.6, h: 6, d: 1.4, seed: 31, opacity: 0.2, size: 2.2, y0: H + 0.5 }); world.add(sm);
    const heat = glowSprite('#ff7a2a', 7, 0.0); heat.position.set(0, H - 0.05, 1.1); world.add(heat);
    world.userData = { kind: 'furnace', fireL: world.userData.fireL, fireR: world.userData.fireR, gl1, gl2, l1, l2, l3, em, sm, seam, heat, w1, w2, feed1, feed2, pile };
  },
  // ------------------------------------------------------------ 4. the floor above catches fire
  floorFire(c) {
    const { world } = c; env(c, '#150e0b', 14, 46, '#150e0b');
    // long oak boards of the Lords chamber floor, seen low to the ground
    const floor = new THREE.Group(); world.add(floor);
    for (let i = 0; i < 11; i++) {
      const pw = 0.46 + (i % 3) * 0.04, plen = 9.6;
      const board = box(pw, 0.1, plen, i % 2 ? '#5b3b25' : '#66432a', { tex: 'wood' });
      board.position.set(-2.55 + i * 0.5, 0, -1.0); floor.add(board);
      for (let j = 0; j < 4; j++) { const nail = cyl(0.035, 0.035, 0.03, 6, P.iron); nail.position.set(board.position.x, 0.06, -4.4 + j * 2.3); floor.add(nail); }
    }
    // gaps: black slots between boards, some jammed open near the fire
    for (let i = 0; i < 5; i++) { const gap = box(0.05, 0.02, 2.6, '#0d0806'); gap.position.set(-0.2 + i * 0.5, 0.07, -0.6); gap.rotation.y = 0.04 * (i - 2); floor.add(gap); }
    // lifted and charred boards around the breakout
    const lift1 = box(0.48, 0.1, 2.0, '#2c1c12', { tex: 'wood' }); lift1.position.set(0.55, 0.24, -0.8); lift1.rotation.set(-0.18, 0.12, 0.04); world.add(lift1);
    const lift2 = box(0.46, 0.1, 1.7, '#352216', { tex: 'wood' }); lift2.position.set(-0.45, 0.17, -1.1); lift2.rotation.set(0.12, -0.18, -0.04); world.add(lift2);
    // crimson and gold carpet runner on the right, catching light
    const carpet = box(0.9, 0.035, 6.8, '#8e2f25'); carpet.position.set(1.25, 0.07, -1.2); world.add(carpet);
    for (const x of [0.78, 1.72]) { const trim = box(0.07, 0.045, 6.8, P.gold, { e: P.gold, ei: 0.25 }); trim.position.set(x, 0.072, -1.2); world.add(trim); }
    // chamber behind: back wall, glow window, red benches either side and the throne far back
    const back = box(9.5, 5.4, 0.4, P.stone2, { tex: 'stone', rep: [4, 2] }); back.position.set(0, 2.7, -5.2); world.add(back);
    for (const x of [-2.6, 2.6]) { const w = gothicWindow(1.1, 2.6, { lit: true, bleed: 1, bright: 0.5 }); w.position.set(x, 1.6, -4.98); world.add(w); }
    const th = throne(); th.scale.setScalar(0.85); th.position.set(-0.2, 0.05, -4.45); th.rotation.y = 0.05; world.add(th);
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { const b = bench({ w: 3.2, d: 0.55, h: 0.6 }); b.position.set(s * 2.55, 0.05, -3.6 + r * 1.2); b.rotation.y = s * -Math.PI / 2; world.add(b); }
    // flames pushing up through the floor, growing across the shot
    const fires = [];
    const defs = [[-0.78, -1.75, 1.0, 1.0, 3], [0.12, -1.2, 1.35, 1.15, 5], [0.72, -0.35, 1.6, 1.25, 7], [-0.35, 0.25, 0.95, 0.9, 9], [0.35, -2.1, 0.8, 0.8, 11]];
    for (const [x, z, h, w, seed] of defs) { const cl = flameCluster({ count: 6, w, d: 0.75, h, seed, lean: 0.02 }); cl.position.set(x, 0.02, z); world.add(cl); fires.push(cl); }
    // charred skirting and embers
    const char1 = box(1.5, 0.05, 0.9, '#160d09'); char1.position.set(0.1, 0.06, -1.1); char1.rotation.y = 0.2; world.add(char1);
    const glow = glowSprite('#ff6a18', 6.2, 0.28); glow.position.set(0.1, 1.0, -0.8); world.add(glow);
    const glow2 = glowSprite('#ffb03c', 2.8, 0.2); glow2.position.set(0.2, 0.7, -0.2); world.add(glow2);
    const l1 = pl(world, '#ff7a26', 16, 13, 0.2, 1.2, -0.4); const l2 = pl(world, '#ffb050', 6, 11, -0.6, 1.0, 1.4);
    const em = emberField({ n: 28, w: 4.2, h: 4.6, d: 2.6, seed: 23 }); em.position.set(0, 0.5, -0.7); world.add(em);
    const sm = smokeField({ n: 14, w: 4.2, h: 5.5, d: 1.6, seed: 37, opacity: 0.22, size: 2.4, y0: 1.2 }); sm.position.set(0, 0, -0.7); world.add(sm);
    world.userData = { kind: 'floorFire', fires, glow, glow2, l1, l2, em, sm };
  },
};

function updateA(c) {
  const u = c.world.userData, t = c.t, k = c.k, e = k * k * (3 - 2 * k), loc = c.local;
  if (u.kind === 'fireStone') {
    cam(c, lerp(0.85, 0.35, e), lerp(1.72, 1.95, e), lerp(11.2, 9.5, e), lerp(0.35, 0.1, e), lerp(2.65, 2.85, e), -1.0, 36);
    animFlames(u.f1, t, 1 + 0.06 * Math.sin(t * 2.1)); animFlames(u.f2, t); animFlames(u.f3, t, 0.9);
    animEmbers(u.em, t, 0.25); animSmoke(u.sm, t, 0.3, { lean: 1.4 });
    u.l1.intensity = 16 + 4 * Math.sin(t * 11.3) + 2.5 * Math.sin(t * 17.7); u.l2.intensity = 8 + 2 * Math.sin(t * 13.1 + 1);
    u.glow.material.opacity = 0.23 + 0.04 * Math.sin(t * 8.5); u.glow2.material.opacity = 0.18 + 0.05 * Math.sin(t * 12.2);
  } else if (u.kind === 'tallySticks') {
    cam(c, lerp(2.1, 1.0, e), lerp(4.25, 4.05, e), lerp(25.8, 23.8, e), lerp(1.05, 0.75, e), 4.0, 0, 34);
    u.c1.rotation.z = Math.sin(t * 0.8) * 0.004; u.c2.rotation.z = Math.sin(t * 0.7 + 1) * 0.004;
    u.mk.rotation.y = -0.85 + Math.sin(t * 0.7) * 0.05; poseArm(u.mk, 'R', -0.9 + 0.08 * Math.sin(t * 1.2), 0.25, -0.55);
    u.mk.userData.face.rotation.x = 0.12 + 0.1 * Math.sin(t * 0.9); u.mk.userData.face.rotation.y = -0.18 * Math.sin(t * 0.5 + 1);
    u.l.intensity = 8 + 1.5 * Math.sin(t * 9.7) + 1 * Math.sin(t * 15.1); u.gl.material.opacity = 0.31 + 0.05 * Math.sin(t * 10.3);
    animEmbers(u.dust, t * 0.35, 0.1);
  } else if (u.kind === 'furnace') {
    const heat = 0.25 + 0.75 * e;
    cam(c, lerp(0.5, 0.2, e), lerp(4.7, 4.0, e), lerp(18.5, 16.0, e), lerp(0, 0.05, e), lerp(3.15, 2.75, e), -0.5, 36);
    animFlames(u.fireL, t, 0.6 + 0.38 * heat); animFlames(u.fireR, t, 0.6 + 0.38 * heat);
    animEmbers(u.em, t, 0.15); animSmoke(u.sm, t, 0.12, { lean: 0.6 });
    u.l1.intensity = 10 + 14 * heat + 3 * Math.sin(t * 10.7); u.l2.intensity = 10 + 14 * heat + 3 * Math.sin(t * 12.1 + 1.4); u.l3.intensity = 2 + 7 * heat + 1 * Math.sin(t * 9.3);
    u.gl1.material.opacity = 0.2 + 0.1 * heat + 0.02 * Math.sin(t * 9); u.gl2.material.opacity = 0.2 + 0.1 * heat + 0.02 * Math.sin(t * 11);
    u.seam.material.opacity = 0.16 + 0.65 * heat; u.seam.material.emissiveIntensity = 1.0 + 1.2 * heat;
    u.heat.material.opacity = 0.25 * e; u.heat.scale.setScalar(4 + 2.4 * e);
    const feed = 0.12 * Math.sin(t * 2.6);
    poseArm(u.w1, 'R', -1.45 + feed, 0.22, -0.35 - 0.1 * Math.sin(t * 2.6)); poseArm(u.w1, 'L', -1.4 + feed, -0.2, -0.4);
    poseArm(u.w2, 'R', -1.4 - feed, 0.2, -0.35); poseArm(u.w2, 'L', -1.45 - feed, -0.22, -0.4 - 0.12 * Math.sin(t * 2.6 + 0.6));
    u.w1.userData.face.rotation.y = 0.16 * Math.sin(t * 0.8 + 0.5); u.w2.userData.face.rotation.y = 0.14 * Math.sin(t * 0.9);
  } else if (u.kind === 'floorFire') {
    cam(c, lerp(1.55, 0.9, e), lerp(2.05, 1.55, e), lerp(10.4, 8.0, e), lerp(0.05, 0.0, e), lerp(0.95, 0.85, e), -2.0, 38);
    const grow = 0.3 + 0.52 * e;
    u.fires.forEach((f, i) => { animFlames(f, t + i * 0.4, grow * (1 + 0.08 * Math.sin(i + t))); const g = 0.3 + 0.7 * Math.min(1, e * 1.15 + 0.12 * i / u.fires.length); f.scale.set(0.62 + 0.22 * g, 0.62 + 0.42 * g, 0.62 + 0.22 * g); });
    animEmbers(u.em, t, 0.2); animSmoke(u.sm, t, 0.2, { lean: 0.8 });
    u.l1.intensity = 11 + 14 * e + 3 * Math.sin(t * 11.7); u.l2.intensity = 4 + 6 * e + 1.2 * Math.sin(t * 10.1);
    u.glow.material.opacity = 0.2 + 0.1 * e + 0.02 * Math.sin(t * 9.1); u.glow2.material.opacity = 0.15 + 0.08 * e;
    if (u.sm) u.sm.position.x = 0;
  }
}

export { artsA, updateA };
