// arena.js — original 3D battle arena: colosseum tiers, sky dome, braziers, banners, water and fire FX.
import * as THREE from 'three';
import { toonMat } from './characters.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const ease = (t) => t * t * (3 - 2 * t);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function skyTexture() {
  return canvasTex(768, 1536, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#050814');
    grd.addColorStop(0.28, '#0c1230');
    grd.addColorStop(0.48, '#231a3a');
    grd.addColorStop(0.60, '#5a2433');
    grd.addColorStop(0.68, '#a34a2e');
    grd.addColorStop(0.74, '#201726');
    grd.addColorStop(1, '#070912');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    // stars
    let seed = 77;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 420; i++) {
      const x = rand() * w, y = rand() * h * 0.46;
      const r = rand() * 1.7 + 0.4;
      g.globalAlpha = 0.25 + rand() * 0.65;
      g.fillStyle = rand() > 0.85 ? '#ffd9a8' : '#dfe9ff';
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    // soft horizon haze
    const haze = g.createLinearGradient(0, h * 0.50, 0, h * 0.76);
    haze.addColorStop(0, 'rgba(255,120,70,0)');
    haze.addColorStop(0.45, 'rgba(255,130,75,0.26)');
    haze.addColorStop(1, 'rgba(255,130,75,0)');
    g.fillStyle = haze; g.fillRect(0, h * 0.45, w, h * 0.35);
  });
}

function emblemTexture() {
  return canvasTex(1024, 1024, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.clearRect(0, 0, w, h);
    // split disc: blue side / crimson side
    g.save();
    g.beginPath(); g.arc(cx, cy, 470, 0, Math.PI * 2); g.clip();
    g.fillStyle = 'rgba(20,36,74,0.92)'; g.fillRect(0, 0, cx, h);
    g.fillStyle = 'rgba(82,16,28,0.92)'; g.fillRect(cx, 0, cx, h);
    g.restore();
    // rings
    g.strokeStyle = '#d9a94b'; g.lineWidth = 16;
    g.beginPath(); g.arc(cx, cy, 468, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(217,169,75,0.55)'; g.lineWidth = 6;
    g.beginPath(); g.arc(cx, cy, 390, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx, cy, 250, 0, Math.PI * 2); g.stroke();
    // radial ticks
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      g.strokeStyle = i % 3 === 0 ? 'rgba(217,169,75,0.65)' : 'rgba(255,255,255,0.18)';
      g.lineWidth = i % 3 === 0 ? 7 : 4;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 396, cy + Math.sin(a) * 396);
      g.lineTo(cx + Math.cos(a) * 462, cy + Math.sin(a) * 462);
      g.stroke();
    }
    // centre split diamond / bolt
    g.save();
    g.translate(cx, cy);
    g.rotate(Math.PI / 4);
    g.fillStyle = 'rgba(8,12,24,0.9)';
    g.fillRect(-145, -145, 290, 290);
    g.strokeStyle = '#f1b84a'; g.lineWidth = 14;
    g.strokeRect(-145, -145, 290, 290);
    g.restore();
    // twin lightning marks (original channel glyph)
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#65d7ff'; g.lineWidth = 30;
    g.beginPath(); g.moveTo(cx - 70, cy - 150); g.lineTo(cx - 16, cy - 36); g.lineTo(cx - 78, cy - 22); g.lineTo(cx - 8, cy + 150); g.stroke();
    g.strokeStyle = '#ff5648';
    g.beginPath(); g.moveTo(cx + 70, cy - 150); g.lineTo(cx + 16, cy - 36); g.lineTo(cx + 78, cy - 22); g.lineTo(cx + 8, cy + 150); g.stroke();
    // VS text in middle
    g.fillStyle = '#fff6dd';
    g.font = '400 92px Anton, Impact, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('VS', cx, cy + 4);
  });
}

function bannerTexture(name, side, color, trim) {
  return canvasTex(256, 768, (g, w, h) => {
    g.fillStyle = side === 'left' ? '#0d1c3e' : '#3a0c16';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = trim; g.lineWidth = 14;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = color;
    // top emblem
    g.save(); g.translate(w / 2, 110); g.rotate(Math.PI / 4);
    g.fillRect(-52, -52, 104, 104);
    g.restore();
    g.fillStyle = trim;
    g.save(); g.translate(w / 2, 110); g.rotate(Math.PI / 4);
    g.lineWidth = 8; g.strokeStyle = trim; g.strokeRect(-52, -52, 104, 104);
    g.restore();
    g.fillStyle = '#fff4dc';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '400 150px Anton, Impact, sans-serif';
    const letters = String(name).split('');
    const step = Math.min(150, 520 / Math.max(1, letters.length));
    letters.forEach((ch, i) => {
      g.fillStyle = i === 0 ? '#fff4dc' : color;
      g.fillText(ch, w / 2, 280 + i * step);
    });
    // bottom trim
    g.fillStyle = trim; g.fillRect(0, h - 70, w, 16); g.fillRect(0, h - 40, w, 8);
  });
}

function glowTexture(color = '#ffd27a') {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function burstTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 250);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,214,120,0.95)');
    gr.addColorStop(0.55, 'rgba(255,110,40,0.45)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.translate(cx, cy);
    for (let i = 0; i < 16; i++) {
      g.rotate(Math.PI / 8);
      const gr2 = g.createLinearGradient(0, 0, 250, 0);
      gr2.addColorStop(0, 'rgba(255,255,255,0.95)');
      gr2.addColorStop(0.5, 'rgba(255,200,90,0.65)');
      gr2.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = gr2;
      g.beginPath(); g.moveTo(0, -10); g.lineTo(250, 0); g.lineTo(0, 10); g.closePath(); g.fill();
    }
  });
}

export function buildArena(scene) {
  const S = scene;
  S.background = new THREE.Color('#070a15');
  S.fog = new THREE.Fog('#12101f', 20, 52);

  // ---------------- sky, moon, mountains
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(56, 36, 20),
    new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false, depthWrite: false })
  );
  S.add(sky);
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 28),
    new THREE.MeshBasicMaterial({ color: '#f5e9c8', fog: false })
  );
  moon.position.set(-15, 18.5, -37);
  moon.lookAt(0, 2, 0);
  S.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,235,190,0.8)'), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  moonGlow.scale.set(16, 16, 1);
  moonGlow.position.copy(moon.position);
  S.add(moonGlow);

  const mountainMat = new THREE.MeshBasicMaterial({ color: '#0b1022', fog: true });
  const mountainMat2 = new THREE.MeshBasicMaterial({ color: '#141126', fog: true });
  const peaks = [
    [-22, -33, 15, 15, mountainMat], [-7, -36, 17, 19, mountainMat2], [9, -34, 14, 14, mountainMat],
    [22, -36, 18, 17, mountainMat2], [-34, -38, 17, 13, mountainMat2], [34, -38, 16, 12, mountainMat],
  ];
  for (const [x, z, r, h, mat] of peaks) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5, 1), mat);
    m.position.set(x, h / 2 - 2.2, z);
    m.rotation.y = (x * 0.13) % 1.2;
    S.add(m);
  }

  // ---------------- lights
  const hemi = new THREE.HemisphereLight('#9bb8ff', '#2a1620', 1.05);
  S.add(hemi);
  const key = new THREE.DirectionalLight('#ffe2bd', 2.55);
  key.position.set(-7, 13, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 36;
  key.shadow.camera.left = -8.5; key.shadow.camera.right = 8.5;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -5;
  key.shadow.bias = -0.0012;
  key.shadow.normalBias = 0.035;
  S.add(key);
  const blueRim = new THREE.DirectionalLight('#3d8cff', 2.3);
  blueRim.position.set(-10, 5, -2);
  S.add(blueRim);
  const redRim = new THREE.DirectionalLight('#ff3b4e', 2.5);
  redRim.position.set(10, 5, -2);
  S.add(redRim);
  const frontFill = new THREE.PointLight('#ffd9a8', 26, 22, 1.6);
  frontFill.position.set(0, 4.5, 7.5);
  S.add(frontFill);

  // ---------------- colosseum floor
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#1c2030', roughness: 0.86, metalness: 0.16 });
  const stoneDark = new THREE.MeshStandardMaterial({ color: '#121522', roughness: 0.92, metalness: 0.1 });
  const bronze = new THREE.MeshStandardMaterial({ color: '#9a7440', roughness: 0.36, metalness: 0.78 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6.15, 64), stoneMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  S.add(floor);
  const underFloor = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.5, 0.5, 64), stoneDark);
  underFloor.position.y = -0.27;
  underFloor.receiveShadow = true;
  S.add(underFloor);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(6.08, 0.11, 10, 96), bronze);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.03;
  S.add(rim);
  const emblem = new THREE.Mesh(
    new THREE.CircleGeometry(4.7, 64),
    new THREE.MeshBasicMaterial({ map: emblemTexture(), transparent: true, opacity: 0.86 })
  );
  emblem.rotation.x = -Math.PI / 2;
  emblem.position.y = 0.012;
  S.add(emblem);

  // Two fighter stages
  const makeStage = (x, colorHex, trimHex) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0.28);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.72, 0.18, 36), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.7, metalness: 0.25 }));
    base.position.y = 0.09;
    base.receiveShadow = true;
    g.add(base);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.46, 0.08, 36), new THREE.MeshStandardMaterial({ color: '#202638', roughness: 0.6, metalness: 0.3 }));
    top.position.y = 0.20;
    top.receiveShadow = true;
    g.add(top);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.055, 8, 64), new THREE.MeshBasicMaterial({ color: trimHex }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.19;
    g.add(ring);
    S.add(g);
    return g;
  };
  const leftStage = makeStage(-2.15, '#16284f', '#65d7ff');
  const rightStage = makeStage(2.15, '#3a0c16', '#ff5648');

  // Trench ring around the left stage (water sits in it)
  const trenchMat = new THREE.MeshBasicMaterial({ color: '#1d4b66', transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const trench = new THREE.Mesh(new THREE.RingGeometry(1.88, 2.24, 56), trenchMat);
  trench.rotation.x = -Math.PI / 2;
  trench.position.set(-2.15, 0.026, 0.28);
  S.add(trench);

  // Twelve clay jars (the planted clue) arranged in front of the left stage
  const jars = new THREE.Group();
  const jarBody = new THREE.CylinderGeometry(0.13, 0.185, 0.34, 10);
  const jarNeck = new THREE.CylinderGeometry(0.105, 0.125, 0.09, 10);
  const jarRim = new THREE.TorusGeometry(0.115, 0.028, 6, 14);
  const jarMat = toonMat('#b56a3c');
  const jarDark = toonMat('#7d4526');
  const jarWaterMat = new THREE.MeshBasicMaterial({ color: '#62d7ff' });
  const jarGlowMat = new THREE.MeshBasicMaterial({ color: '#62d7ff', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
  const jarPositions = [];
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group();
    const row = i < 6 ? 0 : 1;
    const col = i % 6;
    const x = -4.85 + col * 0.53 + row * 0.24;
    const z = 1.95 + row * 0.52;
    g.position.set(x, 0.0, z);
    const body = new THREE.Mesh(jarBody, jarMat);
    body.position.y = 0.17; body.castShadow = true;
    g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), jarDark);
    belly.scale.set(1.05, 0.78, 1.05); belly.position.y = 0.17;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.026, 6, 14), jarMat);
    band.rotation.x = Math.PI / 2; band.position.y = 0.19; g.add(band);
    const neck = new THREE.Mesh(jarNeck, jarDark);
    neck.position.y = 0.375; g.add(neck);
    const rim = new THREE.Mesh(jarRim, jarMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.42; g.add(rim);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.095, 12), jarWaterMat);
    water.rotation.x = -Math.PI / 2; water.position.y = 0.425; g.add(water);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(98,215,255,0.85)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(0.75, 0.75, 1); halo.position.y = 0.48; g.add(halo);
    jars.add(g);
    jarPositions.push({ x, z, g, halo });
  }
  S.add(jars);

  // ---------------- tiered stands for the right/back arc
  const tierGroup = new THREE.Group();
  const THETA0 = 0.02, THETA_LEN = 2.22;
  const ROWS = 15;
  for (let row = 0; row < ROWS; row++) {
    const inner = 6.55 + row * 0.495;
    const outer = inner + 0.53;
    const y = 0.30 + row * 0.355;
    const ring = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 60, 1, THETA0, THETA_LEN), row % 2 ? stoneMat : stoneDark);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = y;
    ring.receiveShadow = false;
    tierGroup.add(ring);
    const edge = new THREE.Mesh(new THREE.RingGeometry(inner - 0.02, inner + 0.045, 60, 1, THETA0, THETA_LEN), new THREE.MeshBasicMaterial({ color: row % 3 === 0 ? '#6d5634' : '#2e3347' }));
    edge.rotation.x = -Math.PI / 2;
    edge.position.y = y + 0.008;
    tierGroup.add(edge);
  }
  S.add(tierGroup);
  // outer arena wall
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(14.0, 14.4, 12, 64, 1, true),
    new THREE.MeshStandardMaterial({ color: '#0e1120', roughness: 0.95, metalness: 0.05, side: THREE.BackSide })
  );
  wall.position.y = 5.2;
  S.add(wall);
  const wallBand = new THREE.Mesh(new THREE.TorusGeometry(13.9, 0.13, 8, 96), bronze);
  wallBand.rotation.x = Math.PI / 2; wallBand.position.y = 4.2;
  S.add(wallBand);

  // ---------------- columns, banners, braziers
  const colPositions = [];
  for (let i = 0; i < 7; i++) {
    const theta = -0.35 + i * 0.44;
    const r = 12.4;
    const x = Math.cos(theta) * r, z = -Math.sin(theta) * r;
    colPositions.push([x, z, theta]);
  }
  // columns flanking the back and right side
  const pillarH = 7.4;
  for (const [x, z] of colPositions) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, pillarH, 10), new THREE.MeshStandardMaterial({ color: '#33384d', roughness: 0.8, metalness: 0.12 }));
    shaft.position.y = pillarH / 2;
    g.add(shaft);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 0.45, 10), stoneDark);
    base.position.y = 0.22; g.add(base);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 1.25), bronze);
    cap.position.y = pillarH + 0.1; g.add(cap);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.395, 0.06, 6, 16), bronze);
    band.rotation.x = Math.PI / 2; band.position.y = pillarH - 1.0; g.add(band);
    S.add(g);
  }
  // banners between columns
  const makeBanner = (theta, r, name, side, color, trim) => {
    const x = Math.cos(theta) * r, z = -Math.sin(theta) * r;
    const tex = bannerTexture(name, side, color, trim);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    const geo = new THREE.PlaneGeometry(2.0, 6.0, 6, 2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, 6.2, z);
    m.lookAt(0, 3.5, 0);
    S.add(m);
    return m;
  };
  const bannerLeft = makeBanner(2.32, 12.5, 'HEZ', 'left', '#6fd9ff', '#f1b84a');
  const bannerRight = makeBanner(0.42, 12.5, '185K', 'right', '#ff6a5c', '#f1b84a');
  // blue and red pennants hanging in front of wall on both sides
  const pennantBlue = makeBanner(1.95, 12.1, '1', 'left', '#6fd9ff', '#f1b84a');
  const pennantRed = makeBanner(0.05, 12.1, '185K', 'right', '#ff6a5c', '#f1b84a');

  // brazier flames (animated)
  const flames = [];
  const brazierPositions = [[-6.4, 0.0, 4.2], [6.4, 0.0, 4.2], [-4.9, 0.0, -4.9], [4.9, 0.0, -4.9]];
  const bowlMat = new THREE.MeshStandardMaterial({ color: '#2e2c38', roughness: 0.45, metalness: 0.65 });
  const emberMatOuter = new THREE.MeshBasicMaterial({ color: '#ff7a26', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const emberMatInner = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [x, y, z] of brazierPositions) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 2.3, 8), bowlMat);
    pole.position.y = 1.15; g.add(pole);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.28, 0.42, 12), bowlMat);
    bowl.position.y = 2.34; g.add(bowl);
    const rimB = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.055, 6, 16), bronze);
    rimB.rotation.x = Math.PI / 2; rimB.position.y = 2.54; g.add(rimB);
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.25, 8, 1, true), emberMatOuter);
    f1.position.y = 3.12; g.add(f1);
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.86, 8, 1, true), emberMatInner);
    f2.position.y = 3.02; g.add(f2);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,150,60,0.9)'), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(2.4, 2.4, 1); halo.position.y = 3.1; g.add(halo);
    S.add(g);
    flames.push({ g, f1, f2, halo, base: 3.0, ph: x * 0.7 + z * 0.3 });
  }
  const firePointA = new THREE.PointLight('#ff8a3a', 22, 14, 1.8); firePointA.position.set(-6.0, 3.4, 4.0); S.add(firePointA);
  const firePointB = new THREE.PointLight('#ff6a3a', 18, 14, 1.8); firePointB.position.set(6.0, 3.4, 4.0); S.add(firePointB);

  // ---------------- dust motes (always drifting so no frame is a hold)
  const DUST_N = 170;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST_N * 3);
  const dustBase = [];
  let dseed = 2143;
  const drand = () => { dseed = (dseed * 1103515245 + 12345) & 0x7fffffff; return dseed / 0x7fffffff; };
  for (let i = 0; i < DUST_N; i++) {
    dustBase.push({
      x: (drand() - 0.5) * 15, y: 0.4 + drand() * 8.5, z: (drand() - 0.5) * 13,
      sp: 0.10 + drand() * 0.32, ph: drand() * Math.PI * 2, amp: 0.2 + drand() * 0.5,
    });
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: '#ffd9a8', size: 0.075, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  S.add(dust);

  // ---------------- FIRE FX (the answer from the sky)
  const fxGroup = new THREE.Group();
  fxGroup.position.set(-2.15, 0.22, 0.28);
  S.add(fxGroup);
  const beamMatOuter = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float uTime; uniform float uAlpha;
      void main(){
        float edge = smoothstep(0.0,0.22,vUv.x) * smoothstep(1.0,0.78,vUv.x);
        float core = smoothstep(0.0,0.45,vUv.x) * smoothstep(1.0,0.55,vUv.x);
        float bands = 0.72 + 0.28 * sin(vUv.y * 46.0 - uTime * 19.0 + sin(vUv.x * 18.0 + uTime * 4.0) * 1.6);
        vec3 col = mix(vec3(1.0,0.38,0.08), vec3(1.0,0.93,0.62), core);
        gl_FragColor = vec4(col, (edge * 0.6 + core * 0.55) * bands * uAlpha);
      }`,
  });
  const beamGeo = new THREE.CylinderGeometry(1.65, 0.40, 19, 28, 1, true);
  const beamOuter = new THREE.Mesh(beamGeo, beamMatOuter);
  beamOuter.position.y = 9.5;
  beamOuter.visible = false;
  fxGroup.add(beamOuter);
  const beamMatInner = new THREE.MeshBasicMaterial({ color: '#fff6cf', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const beamInner = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.13, 19, 16, 1, true), beamMatInner);
  beamInner.position.y = 9.5;
  beamInner.visible = false;
  fxGroup.add(beamInner);

  const burstMat = new THREE.SpriteMaterial({ map: burstTexture(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const fireBurst = new THREE.Sprite(burstMat);
  fireBurst.position.set(-2.15, 1.6, 0.35);
  fireBurst.scale.set(1, 1, 1);
  S.add(fireBurst);
  const fireGlowMat = new THREE.MeshBasicMaterial({ color: '#ff8a32', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const fireGlow = new THREE.Mesh(new THREE.CircleGeometry(3.2, 36), fireGlowMat);
  fireGlow.rotation.x = -Math.PI / 2;
  fireGlow.position.set(-2.15, 0.05, 0.28);
  S.add(fireGlow);
  const shockMat = new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const shock = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 48), shockMat);
  shock.rotation.x = -Math.PI / 2;
  shock.position.set(-2.15, 0.07, 0.28);
  S.add(shock);

  // rising embers around the impact
  const EMB_N = 120;
  const embGeo = new THREE.BufferGeometry();
  const embPos = new Float32Array(EMB_N * 3);
  const embBase = [];
  let eseed = 991;
  const erand = () => { eseed = (eseed * 16807) % 2147483647; return eseed / 2147483647; };
  for (let i = 0; i < EMB_N; i++) embBase.push({ a: erand() * Math.PI * 2, r: 0.3 + erand() * 2.2, y: erand() * 6, sp: 0.8 + erand() * 2.6, sz: 0.5 + erand() * 1.2 });
  embGeo.setAttribute('position', new THREE.BufferAttribute(embPos, 3));
  const embMat = new THREE.PointsMaterial({ color: '#ffc15c', size: 0.13, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const embers = new THREE.Points(embGeo, embMat);
  embers.frustumCulled = false;
  S.add(embers);
  const fireLight = new THREE.PointLight('#ff9a3c', 0, 26, 1.5);
  fireLight.position.set(-2.1, 3.2, 1.0);
  S.add(fireLight);
  const coreLight = new THREE.PointLight('#fff0c0', 0, 20, 1.4);
  coreLight.position.set(-2.15, 1.4, 0.8);
  S.add(coreLight);

  // ---------------- WATER FX (pouring the 12 jars)
  const waterGroup = new THREE.Group();
  S.add(waterGroup);
  const streamMat = new THREE.MeshBasicMaterial({ color: '#74e4ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const streams = [];
  const pourOrder = [3, 7, 4, 8, 5, 9];
  for (let i = 0; i < 6; i++) {
    const jp = jarPositions[pourOrder[i]];
    const start = new THREE.Vector3(jp.x, 0.62, jp.z);
    const end = new THREE.Vector3(-2.15 + (i - 2.5) * 0.45, 0.26, 0.28 + (i % 2 ? 0.4 : -0.3));
    const mid = new THREE.Vector3((start.x + end.x) / 2, 1.55 + (i % 3) * 0.12, (start.z + end.z) / 2 + 0.2);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const geo = new THREE.TubeGeometry(curve, 18, 0.048, 6, false);
    const mesh = new THREE.Mesh(geo, streamMat);
    mesh.visible = false;
    waterGroup.add(mesh);
    streams.push(mesh);
  }
  const puddleMat = new THREE.MeshBasicMaterial({ color: '#3fb4e0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.42, 32), puddleMat);
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(-2.15, 0.255, 0.28);
  S.add(puddle);

  // ---------------- clash impact star
  const clashMat = new THREE.SpriteMaterial({ map: burstTexture(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#bfe9ff' });
  const clashStar = new THREE.Sprite(clashMat);
  clashStar.position.set(0, 1.75, 0.62);
  clashStar.scale.set(0.1, 0.1, 1);
  S.add(clashStar);

  function update(t, beat, p, reveal) {
    // flames flicker
    for (const f of flames) {
      const fl = 0.82 + Math.sin(t * 11 + f.ph) * 0.11 + Math.sin(t * 17.3 + f.ph * 1.7) * 0.07;
      f.f1.scale.set(0.9 + Math.sin(t * 9 + f.ph) * 0.08, fl, 0.9 + Math.cos(t * 8 + f.ph) * 0.08);
      f.f2.scale.set(1, 0.85 + Math.sin(t * 13 + f.ph) * 0.14, 1);
      f.f1.rotation.y = t * 1.5 + f.ph;
      f.halo.material.opacity = 0.48 + Math.sin(t * 12 + f.ph) * 0.10;
    }
    firePointA.intensity = 20 + Math.sin(t * 9.7) * 4;
    firePointB.intensity = 17 + Math.cos(t * 8.3) * 3;

    // dust
    for (let i = 0; i < DUST_N; i++) {
      const d = dustBase[i];
      dustPos[i * 3] = d.x + Math.sin(t * d.sp + d.ph) * d.amp;
      dustPos[i * 3 + 1] = (d.y + t * d.sp * 0.42) % 9.5 + 0.3;
      dustPos[i * 3 + 2] = d.z + Math.cos(t * d.sp * 0.8 + d.ph) * d.amp;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // gentle sky/arena motion
    sky.rotation.y = t * 0.0035;
    moonGlow.material.opacity = 0.5 + Math.sin(t * 0.9) * 0.06;
    emblem.material.opacity = 0.80 + Math.sin(t * 0.8) * 0.04;
    leftStage.rotation.y = Math.sin(t * 0.3) * 0.01;
    rightStage.rotation.y = Math.sin(t * 0.3 + 1.4) * 0.01;

    // banners sway
    for (const [b, ph] of [[bannerLeft, 0], [bannerRight, 1.2], [pennantBlue, 2.1], [pennantRed, 3.0]]) {
      b.rotation.z = Math.sin(t * 1.5 + ph) * 0.018;
      b.position.y = 6.2 + Math.sin(t * 1.2 + ph) * 0.035;
    }

    const fx = beat?.fx || '';
    const isFire = fx === 'fire';
    const isWater = fx === 'water';
    const isSpark = fx === 'spark';
    const isClash = fx === 'clash' || beat?.leftAction === 'block' || (beat?.leftAction === 'strike' && beat?.rightAction !== 'fall');

    // WATER state
    const pourWindow = isWater ? clamp((p - 0.10) / 0.72, 0, 1) : 0;
    const waterOn = isWater && pourWindow > 0;
    const pourPulse = waterOn ? Math.sin(Math.PI * clamp((p - 0.08) / 0.82, 0, 1)) : 0;
    for (let i = 0; i < streams.length; i++) {
      const s = streams[i];
      const active = waterOn && pourWindow > i * 0.10;
      s.visible = active;
      if (active) {
        const local = clamp((pourWindow - i * 0.10) / 0.55, 0, 1);
        s.scale.set(1, 1, 0.55 + 0.45 * Math.sin(t * 22 + i) * 0.3 + 0.25);
        s.material.opacity = 0.82 * Math.min(1, local * 2.2);
        s.material.opacity = 0.82;
      }
    }
    streamMat.opacity = waterOn ? 0.72 + Math.sin(t * 18) * 0.12 : 0;
    puddleMat.opacity = isWater ? 0.30 * pourPulse + 0.34 * pourPulse : 0;
    puddle.scale.setScalar(isWater ? 0.3 + 0.7 * ease(pourWindow) : 0.3);
    trenchMat.opacity = isWater ? 0.55 + 0.4 * pourPulse : 0.45;
    trenchMat.color.set(isWater ? '#3fc6f2' : '#1d4b66');
    for (let i = 0; i < jarPositions.length; i++) {
      const j = jarPositions[i];
      const activeJar = waterOn && pourWindow > pourOrder.indexOf(i) * 0.1 && pourOrder.includes(i);
      j.halo.material.opacity = activeJar ? 0.55 + Math.sin(t * 14 + i) * 0.2 : (isWater ? 0.12 : 0);
      j.g.rotation.z = activeJar ? -0.22 * Math.min(1, pourWindow * 2.4) : 0;
      j.g.position.y = activeJar ? 0.16 + Math.sin(t * 6 + i) * 0.03 : 0;
    }

    // FIRE state: beam drops from the sky, bursts, then burns
    const fireActive = isFire && p > 0.02;
    fxGroup.visible = fireActive;
    if (fireActive) {
      const drop = clamp(p / 0.20, 0, 1);
      const hit = clamp((p - 0.17) / 0.14, 0, 1);
      const after = clamp((p - 0.30) / 0.70, 0, 1);
      const beamAlpha = (0.35 + 0.65 * ease(hit)) * (0.86 - 0.28 * after);
      beamOuter.visible = true; beamInner.visible = true;
      beamMatOuter.uniforms.uTime.value = t;
      beamMatOuter.uniforms.uAlpha.value = beamAlpha * (0.92 + Math.sin(t * 23) * 0.10);
      beamMatInner.opacity = beamAlpha * (0.85 + Math.sin(t * 19) * 0.12);
      beamOuter.rotation.y = t * 0.9;
      beamInner.rotation.y = -t * 1.3;
      // beam width pulses, extends down as it drops
      beamOuter.scale.set(0.9 + Math.sin(t * 15) * 0.07, 1, 0.9 + Math.cos(t * 12) * 0.07);
      beamInner.scale.set(1, 1, 1);
      fireBurst.material.opacity = clamp(1 - Math.abs(p - 0.27) / 0.16, 0, 1) * 1.0;
      const bs = 1.5 + clamp((p - 0.2) / 0.25, 0, 1) * 7.5;
      fireBurst.scale.set(bs, bs, 1);
      fireGlowMat.opacity = 0.14 + ease(hit) * (0.42 - 0.12 * after) + Math.sin(t * 14) * 0.03;
      fireGlow.scale.setScalar(0.9 + 0.35 * hit);
      const shockT = clamp((p - 0.18) / 0.28, 0, 1);
      shockMat.opacity = (1 - shockT) * 0.85;
      shock.scale.setScalar(0.6 + shockT * 6.8);
      embMat.opacity = 0.35 + 0.55 * ease(hit) - 0.15 * after;
      const firePower = ease(hit) * (1 - 0.42 * after);
      fireLight.intensity = 60 * firePower + Math.sin(t * 20) * 12 * firePower;
      coreLight.intensity = 44 * firePower + Math.sin(t * 17) * 8 * firePower;
      // embers
      for (let i = 0; i < EMB_N; i++) {
        const e = embBase[i];
        const rise = (t * e.sp * 0.95 + e.y) % 7.2;
        const rad = e.r * (1 + after * 0.8) * (0.5 + 0.45 * Math.sin(t * 3 + i));
        embPos[i * 3] = -2.15 + Math.cos(e.a + t * 0.6) * rad;
        embPos[i * 3 + 1] = 0.3 + rise * (0.55 + 0.45 * ease(hit));
        embPos[i * 3 + 2] = 0.28 + Math.sin(e.a + t * 0.6) * rad;
      }
      embGeo.attributes.position.needsUpdate = true;
    } else {
      beamOuter.visible = false; beamInner.visible = false;
      fireBurst.material.opacity = 0;
      fireGlowMat.opacity = 0;
      shockMat.opacity = 0;
      embMat.opacity = 0;
      fireLight.intensity = 0;
      coreLight.intensity = 0;
    }

    // SPARK state: a bright flicker on the stage before the sky answers
    if (isSpark) {
      const sp = Math.pow(Math.max(0, Math.sin((p - 0.25) * 9)), 8) * clamp((p - 0.2) / 0.15, 0, 1);
      fireLight.intensity = Math.max(fireLight.intensity, 28 * sp + 5 * clamp(p, 0, 1));
      coreLight.intensity = Math.max(coreLight.intensity, 10 * sp);
      embMat.opacity = Math.max(embMat.opacity, 0.55 * sp);
      if (sp > 0.02) {
        fireGlowMat.opacity = Math.max(fireGlowMat.opacity, 0.18 * sp);
        fireGlow.scale.setScalar(0.35);
        for (let i = 0; i < EMB_N; i++) {
          const e = embBase[i];
          embPos[i * 3] = -2.15 + Math.cos(e.a) * e.r * 0.55;
          embPos[i * 3 + 1] = 0.3 + ((t * e.sp * 1.8 + e.y) % 3.4);
          embPos[i * 3 + 2] = 0.28 + Math.sin(e.a) * e.r * 0.55;
        }
        embGeo.attributes.position.needsUpdate = true;
      }
    }

    // CLASH impact star between the fighters
    if (isClash && !isFire) {
      const cp = beat.leftAction === 'block' ? Math.exp(-Math.pow((p - 0.42) / 0.10, 2)) : Math.exp(-Math.pow((p - 0.50) / 0.11, 2));
      clashStar.material.opacity = cp * 0.85;
      const cs = 0.7 + (1 - cp) * 0.8 + Math.sin(t * 30) * 0.08;
      clashStar.scale.set(cs * 1.15, cs * 1.15, 1);
      clashStar.material.rotation = t * 1.6;
      clashStar.position.set(0.05, 1.9, 0.7);
    } else {
      clashStar.material.opacity = 0;
    }

    // reveal darkens/fades the arena lights subtly
    hemi.intensity = reveal ? 0.7 : 1.05;
    key.intensity = reveal ? 1.6 : 2.55;
    blueRim.intensity = reveal ? 1.2 : 2.3;
    redRim.intensity = reveal ? 1.2 : 2.5;
    frontFill.intensity = reveal ? 10 : 26;
  }

  return { update, key, hemi, blueRim, redRim, frontFill };
}
