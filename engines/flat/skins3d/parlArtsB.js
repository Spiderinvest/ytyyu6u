// parlArtsB.js — shots 5 and 6: the old Palace burning (both Houses on fire) and the Commons
// archive where almost every record is lost, except the Journals.
import * as THREE from 'three';
import { P, box, cyl, sph, plane, mat, glowSprite, softSprite, flameCluster, animFlames, emberField, animEmbers, smokeField, animSmoke, man, poseArm, tallyStick, makeLabel, addShadow, archMesh, rng } from './parlCore.js';
import { gothicWindow, bench, throne, archiveWall, oldPalace, range } from './parlModels.js';

function cam(c, px, py, pz, tx, ty, tz, fov = 36) {
  c.camera.fov = fov; c.camera.updateProjectionMatrix();
  c.camera.position.set(px, py, pz); c.camera.lookAt(tx, ty, tz);
}
function env(c, bg, near = 16, far = 60, fog = bg) { c.scene.background = new THREE.Color(bg); c.scene.fog = new THREE.Fog(new THREE.Color(fog), near, far); }
function pl(world, color, intensity, dist, x, y, z, decay = 1.6) { const l = new THREE.PointLight(new THREE.Color(color), intensity, dist, decay); l.position.set(x, y, z); world.add(l); return l; }
const lerp = (a, b, k) => a + (b - a) * k;

function waterTexture() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d');
  const rnd = rng(1834);
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3a241a'); g.addColorStop(0.45, '#231712'); g.addColorStop(1, '#120c0a');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  // broken orange and gold reflections of the fire on the river
  for (let i = 0; i < 230; i++) {
    const cx = 300 + rnd() * 430, yy = rnd() * 500, ww = 8 + rnd() * 55, hh = 1 + rnd() * 3.5;
    x.fillStyle = `rgba(${230 + rnd() * 25 | 0},${90 + rnd() * 90 | 0},${20 + rnd() * 30 | 0},${0.08 + rnd() * 0.34})`;
    x.fillRect(cx - ww / 2, yy, ww, hh);
  }
  for (let i = 0; i < 60; i++) {
    const cx = 350 + rnd() * 330, yy = rnd() * 500, ww = 20 + rnd() * 90, hh = 1 + rnd() * 2;
    x.fillStyle = `rgba(255,${190 + rnd() * 50 | 0},90,${0.1 + rnd() * 0.3})`; x.fillRect(cx - ww / 2, yy, ww, hh);
  }
  x.strokeStyle = 'rgba(20,12,9,0.55)'; x.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const yy = rnd() * 512; x.beginPath(); x.moveTo(rnd() * 1024, yy); x.bezierCurveTo(350, yy + (rnd() - 0.5) * 20, 700, yy + (rnd() - 0.5) * 20, 1024, yy + (rnd() - 0.5) * 10); x.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(1.6, 1); return t;
}

const artsB = {
  // ------------------------------------------------------------ 5. both Houses burned: wide view of the old Palace
  burningPalace(c) {
    const { world } = c; env(c, '#120b09', 22, 72, '#120b09');
    const waterTex = waterTexture();
    const palace = oldPalace({ lit: 1.0 }); world.add(palace);
    // river in front, with the fire broken across it
    const water = new THREE.Mesh(new THREE.PlaneGeometry(38, 20), new THREE.MeshBasicMaterial({ map: waterTex, toneMapped: false, fog: false }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, -0.35, 12.0); world.add(water); world.userData.water = waterTex;
    // smoke and flame over the two Houses and the chapel
    const fires = [];
    const defs = [
      [-2.35, 3.15, 1.0, 2.5, 2.3, 31, 0.05], [2.3, 3.35, 0.85, 2.7, 2.5, 37, -0.04], [-0.55, 5.05, -1.25, 1.7, 1.8, 41, 0.02],
      [3.9, 3.05, -1.8, 1.8, 1.7, 43, 0.08], [-4.0, 2.9, -1.9, 1.6, 1.6, 47, -0.05], [5.7, 3.1, 0.8, 1.0, 1.2, 53, 0.04],
      [-0.2, 2.3, 1.55, 1.1, 1.0, 59, 0.06], [1.7, 2.1, 1.6, 1.05, 0.95, 61, -0.05],
    ];
    for (const [x, y, z, w, h, seed, lean] of defs) { const f = flameCluster({ count: 10, w, d: w * 0.62, h, seed, lean }); f.position.set(x, y, z); world.add(f); fires.push(f); }
    // window flames: small tongues at the front facades
    for (const [x, y, z] of [[-3.2, 1.5, 2.42], [-1.75, 1.55, 2.42], [1.2, 1.65, 2.38], [2.9, 1.6, 2.38], [4.4, 1.5, 2.36]]) { const f = flameCluster({ count: 3, w: 0.55, d: 0.22, h: 0.75, seed: Math.round(x * 17 + 100), lean: 0.04 }); f.position.set(x, y, z); world.add(f); fires.push(f); }
    const bigGlow = glowSprite('#ff6a1c', 16, 0.24); bigGlow.position.set(-0.2, 4.0, 2.6); world.add(bigGlow);
    const skyGlow = glowSprite('#ff7f2a', 22, 0.13); skyGlow.position.set(-0.2, 5.8, 0.5); world.add(skyGlow);
    const l1 = pl(world, '#ff7626', 24, 26, 0.0, 4.0, 3.6, 1.5); const l2 = pl(world, '#ff8a30', 14, 20, 3.0, 3.3, 3.4, 1.6); const l3 = pl(world, '#ff8a30', 12, 18, -3.6, 3.2, 2.4, 1.6);
    const em = emberField({ n: 120, w: 15, h: 12, seed: 71, wind: 0.8 }); em.position.set(0, 3.2, 1.5); world.add(em); world.userData.em = em;
    const sm = smokeField({ n: 26, w: 14, h: 13, d: 3, seed: 73, opacity: 0.38, size: 5.0, y0: 4.4, speed: 0.034, color: '#3a2c23' }); world.add(sm); world.userData.sm = sm;
    const smHigh = smokeField({ n: 16, w: 18, h: 12, d: 4, seed: 79, opacity: 0.22, size: 6.6, y0: 8.0, speed: 0.022, color: '#261d18' }); world.add(smHigh); world.userData.smHigh = smHigh;
    world.userData = { ...world.userData, kind: 'burningPalace', fires, bigGlow, skyGlow, l1, l2, l3, em, sm, smHigh, water: waterTex };
  },
  // ------------------------------------------------------------ 6. the Commons archive lost, except the Journals
  records(c) {
    const { world } = c; env(c, '#140d0a', 12, 44, '#140d0a');
    // room shell: plaster back wall and oak floor
    const back = box(10, 7, 0.5, '#3f3024', { tex: 'stone', rep: [4, 2] }); back.position.set(0, 3.4, -2.85); world.add(back);
    const floor = box(10, 0.3, 7, '#4b3423', { tex: 'wood', rep: [3, 2] }); floor.position.set(0, -0.15, 0.6); world.add(floor);
    // archive wall full of rolled and bundled records; the right-hand bays are already alight
    const archive = archiveWall({ seed: 11 }); archive.position.set(0, 0, -2.45); world.add(archive);
    // fire climbing the right of the archive
    const f1 = flameCluster({ count: 10, w: 1.9, d: 0.8, h: 2.0, seed: 83, lean: -0.07 }); f1.position.set(2.35, 0.5, -1.65); world.add(f1);
    const f2 = flameCluster({ count: 7, w: 1.4, d: 0.6, h: 1.5, seed: 89, lean: -0.05 }); f2.position.set(2.75, 3.1, -1.55); world.add(f2);
    const f3 = flameCluster({ count: 4, w: 0.9, d: 0.4, h: 0.8, seed: 97, lean: 0.02 }); f3.position.set(1.45, 1.4, -1.35); world.add(f3);
    // desk across the foreground
    const deskTop = box(4.8, 0.16, 1.9, P.woodDark, { tex: 'wood' }); deskTop.position.set(0.1, 1.12, 1.55); world.add(deskTop);
    const deskFront = box(4.4, 0.9, 0.14, P.wood, { tex: 'wood' }); deskFront.position.set(0.1, 0.58, 2.42); world.add(deskFront);
    for (const x of [-1.9, 2.1]) { const leg = box(0.22, 1.1, 0.22, P.woodDark, { tex: 'wood' }); leg.position.set(x, 0.55, 2.35); world.add(leg); }
    // an open ledger and loose papers on the desk
    for (const s of [-1, 1]) {
      const page = box(1.15, 0.045, 0.78, '#efe2c4', { tex: 'paper' }); page.position.set(-1.35 + s * 0.58, 1.23, 1.72); page.rotation.y = s * 0.07; world.add(page);
      for (let j = 0; j < 5; j++) { const ink = box(0.72, 0.012, 0.025, '#5a4633'); ink.position.set(-1.35 + s * 0.58, 1.26, 1.45 + j * 0.12); ink.rotation.y = s * 0.07; world.add(ink); }
    }
    const bookBack = box(1.25, 0.06, 0.84, '#3a2618'); bookBack.position.set(-1.35, 1.2, 1.72); world.add(bookBack);
    for (let i = 0; i < 5; i++) { const paper = box(0.6, 0.02, 0.42, '#e8d9b8', { tex: 'paper' }); paper.position.set(-0.15 + i * 0.23, 1.22 + (i % 2) * 0.02, 1.65 + (i % 3) * 0.18); paper.rotation.y = i * 0.5; world.add(paper); }
    // candle, holder and inkpot on the left of the desk
    const candBase = cyl(0.16, 0.2, 0.05, 10, P.gold, { e: P.gold, ei: 0.2 }); candBase.position.set(-2.05, 1.23, 1.85); world.add(candBase);
    const cand = cyl(0.06, 0.07, 0.4, 8, '#efe4c8'); cand.position.set(-2.05, 1.45, 1.85); world.add(cand);
    const cflame = flameCluster({ count: 1, w: 0.05, d: 0.05, h: 0.26, seed: 103, lean: 0.0 }); cflame.position.set(-2.05, 1.65, 1.85); world.add(cflame);
    const cglow = glowSprite('#ffcf7a', 1.8, 0.55); cglow.position.set(-2.05, 1.78, 1.85); world.add(cglow);
    const ink = cyl(0.1, 0.12, 0.14, 10, '#1f1c1b'); ink.position.set(-0.55, 1.27, 2.1); world.add(ink);
    const quill = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.85, 5), mat('#e9dcc0')); quill.position.set(-0.48, 1.66, 2.05); quill.rotation.z = -0.28; quill.rotation.x = 0.2; world.add(quill);
    // the clerk, holding the Commons Journals against the firelight
    const clerk = man({ coat: '#2a2621', trousers: '#1b1714', hat: 'cap', hatColor: '#2c241d', skin: '#d2a37e', scale: 0.94, glasses: true, buttons: true, scarf: '#7a2c22', strap: '#6b4a2e', hair: '#5a4a3c' }); clerk.position.set(-0.55, 0, 0.55); clerk.rotation.y = 0.08; world.add(clerk);
    poseArm(clerk, 'R', -1.12, 0.36, -0.9); poseArm(clerk, 'L', -1.12, -0.36, -0.9);
    // the saved book: dark leather, gold tooling, the word JOURNALS
    const book = new THREE.Group(); book.position.set(-0.42, 1.72, 1.03); book.rotation.set(-0.06, 0.14, -0.045); world.add(book);
    const cover = box(1.12, 1.4, 0.24, '#33251a'); book.add(cover);
    const pages = box(1.02, 1.3, 0.05, '#efe4ca', { tex: 'paper' }); pages.position.z = 0.115; book.add(pages);
    const coverTex = makeLabel(1.06, 1.34, (x, W, H) => {
      x.fillStyle = '#38271b'; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#c79a45'; x.lineWidth = 8; x.strokeRect(24, 24, W - 48, H - 48);
      x.strokeStyle = 'rgba(199,154,69,0.6)'; x.lineWidth = 3; x.strokeRect(40, 40, W - 80, H - 80);
      x.fillStyle = '#d4a64c'; x.font = '700 108px Oswald, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('JOURNALS', W / 2, H * 0.42);
      x.font = '600 34px Oswald, sans-serif'; x.fillStyle = '#c79a45'; x.fillText('HOUSE OF COMMONS', W / 2, H * 0.56);
      x.font = '500 30px Oswald, sans-serif'; x.fillStyle = 'rgba(212,166,76,0.85)'; x.fillText('1834', W / 2, H * 0.86);
      x.beginPath(); x.arc(W / 2, H * 0.7, 16, 0, 7); x.strokeStyle = '#c79a45'; x.lineWidth = 5; x.stroke();
    }, { board: false });
    coverTex.position.z = 0.14; coverTex.scale.set(0.98, 0.98, 1); book.add(coverTex);
    // gold corner studs
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const stud = sph(0.055, P.gold, { e: P.gold, ei: 0.3 }); stud.position.set(sx * 0.47, sy * 0.62, 0.145); book.add(stud); }
    // warm firelight from the right, candle from the left, embers and smoke
    const l1 = pl(world, '#ff7a2a', 16, 13, 2.3, 2.1, -0.6); const l2 = pl(world, '#ffcf80', 6, 7, -2.0, 1.9, 1.9);
    const gl = glowSprite('#ff6a1a', 4.6, 0.24); gl.position.set(2.3, 1.6, -1.3); world.add(gl);
    const bookGlow = glowSprite('#ffd88a', 2.2, 0.25); bookGlow.position.set(-0.42, 1.75, 1.35); world.add(bookGlow);
    const em = emberField({ n: 28, w: 4.6, h: 4.4, d: 1.8, seed: 113, wind: 0.2 }); em.position.set(1.3, 0.9, -1.2); world.add(em);
    const sm = smokeField({ n: 14, w: 4.2, h: 5.6, d: 1.4, seed: 127, opacity: 0.22, size: 2.4, y0: 1.4, color: '#2b211b' }); sm.position.set(0.8, 0, -1.2); world.add(sm);
    world.userData = { kind: 'records', f1, f2, f3, cflame, cglow, book, bookGlow, clerk, l1, l2, em, sm, gl };
  },
};

function updateB(c) {
  const u = c.world.userData, t = c.t, k = c.k, e = k * k * (3 - 2 * k);
  if (u.kind === 'burningPalace') {
    cam(c, lerp(-1.9, -0.65, e), lerp(7.3, 6.9, e), lerp(35.8, 33.8, e), lerp(-1.55, -1.35, e), lerp(4.25, 4.15, e), 0.6, 32);
    u.fires.forEach((f, i) => animFlames(f, t + i * 0.37, 0.96 + 0.08 * Math.sin(i * 2.1 + t * 1.3), 0.04));
    animEmbers(u.em, t, 0.55); animSmoke(u.sm, t, 0.6, { height: 13, lean: 1.6 }); animSmoke(u.smHigh, t, 0.9, { height: 12, lean: 2.4 });
    u.l1.intensity = 21 + 6 * Math.sin(t * 10.3) + 4 * Math.sin(t * 16.1); u.l2.intensity = 12 + 4 * Math.sin(t * 11.9 + 1); u.l3.intensity = 10 + 3 * Math.sin(t * 9.7 + 2);
    u.bigGlow.material.opacity = 0.22 + 0.05 * Math.sin(t * 7.8); u.skyGlow.material.opacity = 0.12 + 0.03 * Math.sin(t * 6.9);
    u.water.offset.x = Math.sin(t * 0.35) * 0.012;
  } else if (u.kind === 'records') {
    cam(c, lerp(0.55, 0.2, e), lerp(2.4, 2.2, e), lerp(10.6, 8.7, e), lerp(0.05, -0.1, e), lerp(2.15, 2.1, e), lerp(0.0, 0.3, e), 36);
    animFlames(u.f1, t, 0.9 + 0.12 * Math.sin(t * 1.7)); animFlames(u.f2, t, 0.85); animFlames(u.f3, t, 0.9);
    animFlames(u.cflame, t, 1.0, 0.0);
    animEmbers(u.em, t, 0.35); animSmoke(u.sm, t, 0.35, { height: 5.8, lean: 0.9 });
    u.l1.intensity = 14 + 4 * Math.sin(t * 10.9) + 2 * Math.sin(t * 17.3); u.l2.intensity = 5 + 1.2 * Math.sin(t * 8.1); u.gl.material.opacity = 0.22 + 0.04 * Math.sin(t * 9.2);
    // the book is lifted a little and turned toward the viewer as the line names it
    u.book.position.y = 1.72 + 0.1 * e; u.book.rotation.y = 0.14 - 0.12 * e; u.book.rotation.x = -0.06 + 0.04 * e;
    u.clerk.rotation.y = 0.08 - 0.05 * e;
    u.clerk.userData.face.rotation.x = -0.08 + 0.16 * e + 0.05 * Math.sin(t * 1.6); u.clerk.userData.face.rotation.y = -0.12 * e + 0.08 * Math.sin(t * 0.9);
    u.bookGlow.material.opacity = 0.24 + 0.12 * e; u.cglow.material.opacity = 0.48 + 0.08 * Math.sin(t * 12.3);
  }
}

export { artsB, updateB };
