// parlCore.js — small hand-made pieces for the HistoryCaps 1834 Parliament fire:
// paper and card textures, low-poly flags (names kept short: this is a prop kit, not a framework),
// low-poly workmen, tally sticks and a two-wheel cart.
import * as THREE from 'three';
import { rng } from '../draw2d.js';
export { rng };

export const P = {
  ink: '#241f19', cream: '#f6efdd', paper: '#e9dfc9', card: '#d9caa8', card2: '#c9b892',
  red: '#a8342a', crimson: '#b8382c', stone: '#b9ab91', stone2: '#9c8d74', stoneDark: '#6f6352',
  roof: '#5c5045', roofRed: '#9c4330', wood: '#8a5a3b', woodDark: '#5a3a26', woodLight: '#b07a4f',
  brick: '#8d4a35', brickDark: '#5f3124', iron: '#292623', soot: '#1c1511', ash: '#8b8175',
  skin: '#d6a882', gold: '#c9962f', water: '#9fc6d8', night: '#160f0c',
};

// ---------------------------------------------------------------- canvas textures
const texCache = new Map();
export function canvasTex(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const x = cv.getContext('2d'); const R = rng(kind.length * 977 + 13);
  const mottle = (n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = R() > 0.5 ? `rgba(70,55,35,${a * R()})` : `rgba(255,250,238,${a * R()})`; x.beginPath(); x.ellipse(R() * 512, R() * 512, 1 + R() * 14, 0.5 + R() * 2, R() * 3, 0, 7); x.fill(); } };
  if (kind === 'paper') { x.fillStyle = '#faf8f2'; x.fillRect(0, 0, 512, 512); mottle(700, 0.08); for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(90,75,50,${0.04 + R() * 0.05})`; x.lineWidth = 1; x.beginPath(); x.moveTo(R() * 512, R() * 512); x.lineTo(R() * 512, R() * 512); x.stroke(); } }
  else if (kind === 'stone') {
    x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 512, 512); mottle(500, 0.1);
    const rows = 6, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      x.fillStyle = `rgba(80,65,45,${0.08 + R() * 0.1})`; x.fillRect(0, r * rh, 512, 2.5);
      const cols = 4, off = (r % 2) * 64;
      for (let c = 0; c < cols + 1; c++) { const bx = c * 128 - off; x.fillStyle = 'rgba(80,65,45,0.22)'; x.fillRect(bx, r * rh, 2.5, rh); x.fillStyle = `rgba(255,250,240,${R() * 0.12})`; x.fillRect(bx + 3, r * rh + 3, 122, rh - 4); }
    }
  } else if (kind === 'brick') {
    x.fillStyle = '#f1e9de'; x.fillRect(0, 0, 512, 512); mottle(300, 0.08);
    const rows = 12, rh = 512 / rows;
    for (let r = 0; r < rows; r++) { const off = (r % 2) * 42; for (let c = -1; c < 7; c++) { const bx = c * 85 - off; x.fillStyle = `rgba(60,35,25,${0.18 + R() * 0.12})`; x.fillRect(bx + 2, r * rh + 2, 81, rh - 4); x.fillStyle = `rgba(255,235,215,${R() * 0.14})`; x.fillRect(bx + 3, r * rh + 3, 78, rh - 6); } }
  } else if (kind === 'wood') {
    x.fillStyle = '#f3ece2'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) { const yy = R() * 512; x.strokeStyle = `rgba(${R() > 0.4 ? '80,50,25' : '255,240,215'},${0.06 + R() * 0.13})`; x.lineWidth = 0.7 + R() * 2.2; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(170, yy + (R() - 0.5) * 20, 340, yy + (R() - 0.5) * 20, 512, yy + (R() - 0.5) * 10); x.stroke(); }
  } else if (kind === 'shingle') {
    x.fillStyle = '#eeeae2'; x.fillRect(0, 0, 512, 512); mottle(220, 0.08);
    for (let r = 0; r < 14; r++) { x.fillStyle = 'rgba(40,35,30,0.24)'; x.fillRect(0, r * 37, 512, 2.5); const off = (r % 2) * 24; for (let c = -1; c < 11; c++) { x.fillStyle = 'rgba(40,35,30,0.17)'; x.fillRect(c * 48 - off, r * 37, 2, 37); x.fillStyle = `rgba(255,255,248,${R() * 0.1})`; x.fillRect(c * 48 - off + 2, r * 37 + 2, 44, 32); } }
  } else if (kind === 'cobble') {
    x.fillStyle = '#e8e2d6'; x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 9; c++) { const cx = c * 58 + (r % 2) * 27 + (R() - 0.5) * 8, cy = r * 52 + (R() - 0.5) * 6; x.fillStyle = `rgba(90,75,55,${0.08 + R() * 0.13})`; x.beginPath(); x.ellipse(cx, cy, 25 + R() * 5, 21 + R() * 4, R(), 0, 7); x.fill(); x.strokeStyle = 'rgba(70,55,35,0.2)'; x.lineWidth = 2; x.stroke(); x.fillStyle = `rgba(255,250,238,${R() * 0.16})`; x.beginPath(); x.ellipse(cx - 2, cy - 2, 20, 16, 0, 0, 7); x.fill(); }
  } else if (kind === 'thatch') {
    x.fillStyle = '#f1eadb'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { x.strokeStyle = `rgba(${R() > 0.5 ? '110,80,40' : '255,245,215'},${0.08 + R() * 0.15})`; x.lineWidth = 1 + R() * 2; const xx = R() * 512; x.beginPath(); x.moveTo(xx, R() * 512); x.lineTo(xx + (R() - 0.5) * 12, R() * 512 + 24); x.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(kind, t); return t;
}
const texRepeats = new Map();
function texOf(kind, rep) {
  const base = canvasTex(kind); if (!rep) return base;
  const key = `${kind}@${rep[0]}x${rep[1]}`;
  if (!texRepeats.has(key)) { const t = base.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); texRepeats.set(key, t); }
  return texRepeats.get(key);
}

// ---------------------------------------------------------------- materials and primitives
const matCache = new Map();
export function mat(color, o = {}) {
  const key = `${color}|${o.tex ?? ''}|${o.rep ?? ''}|${o.e ?? ''}|${o.ei ?? ''}|${o.op ?? 1}|${o.side ?? 0}|${o.flat ? 1 : 0}`;
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshLambertMaterial({
    color: new THREE.Color(color), map: o.tex ? texOf(o.tex, o.rep) : null,
    emissive: new THREE.Color(o.e ?? '#000000'), emissiveIntensity: o.ei ?? 1,
    transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide, flatShading: !!o.flat,
  });
  matCache.set(key, m); return m;
}
export function glowMat(color, opacity = 1) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: opacity < 1, opacity, toneMapped: false, fog: false }); }
export function basicMat(color, o = {}) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide, toneMapped: false, fog: o.fog ?? false }); }
export function box(w, h, d, color, o = {}) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o)); }
export function cyl(rt, rb, h, seg, color, o = {}) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); }
export function sph(r, color, o = {}) { return new THREE.Mesh(new THREE.SphereGeometry(r, o.seg ?? 10, Math.max(4, Math.round((o.seg ?? 10) / 2))), mat(color, o)); }
export function plane(w, h, color, o = {}) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(color, { side: THREE.DoubleSide, ...o })); }

export function archShape(w, h) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.62); s.quadraticCurveTo(-w / 2, h * 0.86, 0, h); s.quadraticCurveTo(w / 2, h * 0.86, w / 2, h * 0.62); s.lineTo(w / 2, 0); s.closePath(); return s;
}
export function archMesh(w, h, color, o = {}) { return new THREE.Mesh(new THREE.ShapeGeometry(archShape(w, h), 12), mat(color, { side: THREE.DoubleSide, ...o })); }
export function gableRoof(w, h, d, color, o = {}) {
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
  return new THREE.Mesh(g, mat(color, o));
}
export function gableEnd(w, h, color, o = {}) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.Mesh(new THREE.ShapeGeometry(s), mat(color, { side: THREE.DoubleSide, ...o }));
}

// ---------------------------------------------------------------- glow, flame, ember, smoke
let glowTex = null;
function getGlowTex() {
  if (glowTex) return glowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(255,255,255,0.62)'); g.addColorStop(0.62, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); glowTex = new THREE.CanvasTexture(cv); return glowTex;
}
export function glowSprite(color = '#ff7a2a', size = 6, opacity = 0.5) {
  const m = new THREE.SpriteMaterial({ map: getGlowTex(), color: new THREE.Color(color), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}
export function softSprite(color = '#2a221d', opacity = 0.2, size = 2.4) {
  const m = new THREE.SpriteMaterial({ map: getGlowTex(), color: new THREE.Color(color), transparent: true, opacity, depthWrite: false, fog: false });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}

function flameCone(h, r, base, bx = 0, bz = 0, seed = 1) {
  const g0 = new THREE.ConeGeometry(r, h, 6, 3, false); g0.translate(0, h / 2, 0);
  const g = g0.toNonIndexed(); const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const yy = pos.getY(i), t = Math.max(0, yy / h);
    pos.setX(i, pos.getX(i) + bx * t * t); pos.setZ(i, pos.getZ(i) + bz * t * t);
  }
  // painted-theatre flames: exact orange/yellow card colours, shaded per facet so they stay 3D
  const baseC = new THREE.Color(base); const cols = new Float32Array(pos.count * 3);
  const rnd = (n) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let f = 0; f < pos.count; f += 3) {
    const shade = 0.66 + 0.4 * rnd(f / 3); const c = baseC.clone().multiplyScalar(shade);
    for (let k = 0; k < 3; k++) { cols[(f + k) * 3] = c.r; cols[(f + k) * 3 + 1] = c.g; cols[(f + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: THREE.DoubleSide }));
}
export function flameCluster({ count = 6, w = 1.6, d = 1.0, h = 1.8, seed = 1, lean = 0, y = 0 } = {}) {
  const R = rng(seed); const g = new THREE.Group(); g.position.y = y; const list = [];
  for (let i = 0; i < count; i++) {
    const fg = new THREE.Group();
    const x = (R() - 0.5) * w, z = (R() - 0.5) * d, hh = h * (0.5 + R() * 0.7), rr = hh * (0.16 + R() * 0.07);
    const bx = (R() - 0.5) * hh * 0.34, bz = (R() - 0.5) * hh * 0.2;
    const outer = flameCone(hh, rr, R() > 0.55 ? '#ef4a0c' : '#d93a08', bx, bz, seed + i * 3.1);
    const mid = flameCone(hh * 0.7, rr * 0.56, '#ff8a1a', bx * 0.72, bz * 0.72, seed + i * 3.1 + 1.7); mid.position.set(0, hh * 0.02, 0.045);
    const core = flameCone(hh * 0.4, rr * 0.3, '#ffd45a', bx * 0.4, bz * 0.4, seed + i * 3.1 + 2.9); core.position.set(0, hh * 0.04, 0.09);
    fg.add(outer, mid, core);
    fg.position.set(x, 0, z); fg.rotation.y = R() * 6.28; fg.rotation.z = lean + (R() - 0.5) * 0.16;
    g.add(fg);
    list.push({ g: fg, phase: R() * 6.28, speed: 5 + R() * 5, baseY: fg.rotation.y, baseLean: fg.rotation.z });
  }
  g.userData.flames = list; return g;
}
export function animFlames(cluster, t, gain = 1, lean = 0) {
  if (!cluster) return;
  for (const f of cluster.userData.flames) {
    const s = gain * (1 + 0.14 * Math.sin(t * f.speed + f.phase) + 0.07 * Math.sin(t * f.speed * 1.9 + f.phase * 2.1));
    f.g.scale.set(0.94 + 0.09 * Math.sin(t * 4 + f.phase), Math.max(0.04, s), 0.94 + 0.09 * Math.cos(t * 3.4 + f.phase));
    f.g.rotation.z = f.baseLean + lean * 0.18 + 0.12 * Math.sin(t * 6.2 + f.phase);
    f.g.rotation.y = f.baseY + 0.25 * Math.sin(t * 1.8 + f.phase);
  }
}
export function emberField({ n = 50, w = 6, h = 5, d = 3, seed = 2, wind = 0 } = {}) {
  const R = rng(seed); const g = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(0.055, 0);
  const mats = ['#ffd06a', '#ffa233', '#ff7a20'].map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false, fog: false }));
  const list = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mats[i % mats.length]);
    list.push({ m, x: (R() - 0.5) * w, z: (R() - 0.5) * d, y0: R(), speed: 0.05 + R() * 0.12, phase: R() * 6.28, amp: 0.15 + R() * 0.35, size: 0.28 + R() * 0.85, windMul: 0.6 + R() * 1.4 });
    g.add(m);
  }
  g.userData.embers = list; g.userData.emberH = h; g.userData.emberW = w; g.userData.emberD = d; return g;
}
export function animEmbers(g, t, wind = 0) {
  if (!g) return; const H = g.userData.emberH, list = g.userData.embers;
  for (const e of list) {
    const yy = (e.y0 + t * e.speed) % 1, y = yy * H;
    const x = e.x + Math.sin(t * 1.5 + e.phase) * e.amp + wind * yy * 2.2 * e.windMul + wind * yy * yy * 3.0;
    e.m.position.set(x - wind * 1.2, y, e.z + Math.cos(t * 1.2 + e.phase) * e.amp * 0.6);
    const fade = Math.sin(Math.PI * yy); e.m.scale.setScalar(e.size * (0.35 + 0.85 * fade)); e.m.visible = fade > 0.07;
  }
}
export function smokeField({ n = 14, w = 5, h = 9, d = 2, seed = 3, color = '#33271f', opacity = 0.22, size = 2.6, y0 = 0, speed = 0.045 } = {}) {
  const R = rng(seed); const g = new THREE.Group(); const list = [];
  for (let i = 0; i < n; i++) {
    const s = softSprite(color, opacity, size * (0.7 + R() * 0.8));
    list.push({ s, x: (R() - 0.5) * w, z: (R() - 0.5) * d, y0: R(), ph: R() * 6.28, sp: speed * (0.65 + R() * 0.8), sz: s.scale.x, baseOp: opacity * (0.65 + R() * 0.6) });
    g.add(s);
  }
  g.userData.smoke = list; g.userData.smH = h; g.userData.smY0 = y0; return g;
}
export function animSmoke(g, t, wind = 0, { height = null, lean = 0.5 } = {}) {
  if (!g) return; const list = g.userData.smoke;
  for (const e of list) {
    const yy = (e.y0 + t * e.sp) % 1, y = g.userData.smY0 + yy * (height ?? g.userData.smH);
    e.s.position.set(e.x + Math.sin(t * 0.5 + e.ph) * 0.35 + wind * yy * lean, y, e.z + Math.cos(t * 0.4 + e.ph) * 0.2);
    const grow = 0.55 + yy * 1.15; e.s.scale.set(e.sz * grow, e.sz * grow, 1);
    e.s.material.opacity = e.baseOp * Math.sin(Math.PI * Math.min(1, yy * 1.05)) * (0.85 + 0.15 * Math.sin(t * 1.7 + e.ph));
  }
}

// ---------------------------------------------------------------- low-poly people
export function man({ coat = '#2b2620', trousers = '#1d1a17', skin = P.skin, hat = 'top', hatColor = '#1c1916', scale = 1, apron = null, hair = '#3d2a1b', rolled = false, moustache = false, scarf = null, glasses = false, soot = false, buttons = false, badge = false, strap = null } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.13, 0.86, 0);
    const leg = cyl(0.095, 0.075, 0.82, 6, trousers); leg.position.y = -0.41; hip.add(leg);
    const boot = box(0.2, 0.13, 0.34, '#171412'); boot.position.set(0, -0.82, 0.06); hip.add(boot);
    const toe = sph(0.1, '#171412', { seg: 6 }); toe.scale.set(0.95, 0.62, 1.4); toe.position.set(0, -0.81, 0.19); hip.add(toe);
    g.add(hip); g.userData['leg' + (s < 0 ? 'L' : 'R')] = hip;
  }
  const torso = cyl(0.31, 0.43, 0.96, 8, coat); torso.position.y = 1.32; g.add(torso);
  const tail = box(0.6, 0.52, 0.16, coat); tail.position.set(0, 0.88, -0.17); g.add(tail);
  const sh = box(0.8, 0.16, 0.34, coat); sh.position.y = 1.77; g.add(sh);
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 0.44, 1.72, 0);
    const upper = cyl(0.085, 0.075, 0.52, 6, coat); upper.position.y = -0.26; p.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -0.52;
    const fore = cyl(0.07, 0.06, 0.46, 6, rolled ? skin : coat); fore.position.y = -0.23; elbow.add(fore);
    if (rolled) { const cuff = cyl(0.085, 0.08, 0.09, 6, coat); cuff.position.y = -0.05; elbow.add(cuff); }
    const hand = sph(0.09, skin, { seg: 8 }); hand.scale.set(0.95, 1.1, 0.8); hand.position.y = -0.48; elbow.add(hand);
    p.add(elbow);
    g.add(p); g.userData['arm' + (s < 0 ? 'L' : 'R')] = p; g.userData['elbow' + (s < 0 ? 'L' : 'R')] = elbow;
  }
  const neck = cyl(0.09, 0.1, 0.12, 6, skin); neck.position.y = 1.88; g.add(neck);
  // ---- head and real face: eyes, brows, nose, mouth, ears
  const face = new THREE.Group(); face.position.set(0, 2.08, 0); g.add(face);
  const head = sph(0.215, skin, { seg: 12 }); head.scale.set(0.94, 1.08, 0.96); face.add(head);
  for (const s of [-1, 1]) {
    const ear = sph(0.052, skin, { seg: 6 }); ear.scale.set(0.55, 1, 0.8); ear.position.set(s * 0.2, -0.01, 0.0); face.add(ear);
    const white = sph(0.052, '#f3ead8', { seg: 8 }); white.scale.set(1, 0.82, 0.5); white.position.set(s * 0.082, 0.04, 0.176); face.add(white);
    const pupil = sph(0.024, '#2a1b12', { seg: 6 }); pupil.position.set(s * 0.082, 0.038, 0.203); face.add(pupil);
    const brow = box(0.115, 0.024, 0.03, hair); brow.position.set(s * 0.082, 0.108, 0.188); brow.rotation.z = -s * 0.16; face.add(brow);
    if (soot) { const sm = sph(0.04, '#2a231d', { seg: 6 }); sm.scale.set(1.25, 0.6, 0.3); sm.position.set(s * 0.11, -0.035, 0.172); face.add(sm); }
    if (glasses) { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.011, 6, 14), mat(P.gold)); rim.scale.set(1, 0.86, 1); rim.position.set(s * 0.082, 0.038, 0.222); face.add(rim); }
  }
  if (glasses) { const br = box(0.06, 0.016, 0.02, P.gold); br.position.set(0, 0.045, 0.221); face.add(br); }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.17, 6), mat(skin)); nose.position.set(0, -0.008, 0.215); nose.rotation.x = Math.PI / 2; face.add(nose);
  const lip = box(0.105, 0.024, 0.03, '#8a4334'); lip.position.set(0, -0.108, 0.193); face.add(lip);
  const chin = sph(0.075, skin, { seg: 6 }); chin.scale.set(1.15, 0.7, 0.7); chin.position.set(0, -0.175, 0.11); face.add(chin);
  if (moustache) { const mo = box(0.185, 0.05, 0.045, hair); mo.position.set(0, -0.072, 0.208); face.add(mo); for (const s of [-1, 1]) { const tip = box(0.07, 0.035, 0.04, hair); tip.position.set(s * 0.115, -0.085, 0.2); tip.rotation.z = s * 0.5; face.add(tip); } }
  // ---- collar, buttons, scarf, badges, apron, strap: the signature details
  if (buttons) for (let i = 0; i < 4; i++) { const b = sph(0.027, P.gold, { seg: 6 }); b.position.set(0, 1.58 - i * 0.145, 0.335 + i * 0.02); g.add(b); }
  if (badge) { const pl = box(0.16, 0.11, 0.035, P.gold, { e: '#7a5a20', ei: 0.25 }); pl.position.set(-0.17, 1.56, 0.325); g.add(pl); const mid = box(0.07, 0.045, 0.02, '#8a2a20'); mid.position.set(-0.17, 1.56, 0.348); g.add(mid); }
  if (scarf) { const kn = cyl(0.135, 0.165, 0.11, 8, scarf); kn.position.y = 1.885; g.add(kn); const knot = sph(0.065, scarf, { seg: 6 }); knot.position.set(0.08, 1.82, 0.16); g.add(knot); const tl = box(0.085, 0.24, 0.035, scarf); tl.position.set(0.09, 1.68, 0.2); tl.rotation.z = 0.22; g.add(tl); }
  if (apron) {
    const ap = box(0.56, 0.72, 0.04, apron, { tex: 'paper' }); ap.position.set(0, 1.14, 0.365); g.add(ap);
    const bib = box(0.36, 0.34, 0.035, apron, { tex: 'paper' }); bib.position.set(0, 1.58, 0.325); g.add(bib);
    const pk = box(0.2, 0.14, 0.03, '#8a6e4e'); pk.position.set(0.09, 1.0, 0.395); g.add(pk);
  }
  if (strap) { const st = box(0.085, 1.05, 0.035, strap); st.position.set(0.02, 1.36, 0.342); st.rotation.z = 0.62; g.add(st); const bag = box(0.34, 0.3, 0.16, '#5a3a26', { tex: 'wood' }); bag.position.set(0.44, 0.96, 0.1); bag.rotation.y = 0.25; g.add(bag); const buckle = box(0.07, 0.07, 0.03, P.gold); buckle.position.set(0.44, 1.04, 0.19); buckle.rotation.y = 0.25; g.add(buckle); }
  if (hat === 'top') {
    const brim = cyl(0.32, 0.34, 0.05, 12, hatColor); brim.position.y = 2.23; g.add(brim);
    const crown = cyl(0.22, 0.24, 0.4, 12, hatColor); crown.position.y = 2.45; g.add(crown);
    const band = cyl(0.247, 0.25, 0.06, 12, '#6b4a2e'); band.position.y = 2.30; g.add(band);
    const buckle = box(0.08, 0.07, 0.03, P.gold); buckle.position.set(0, 2.31, 0.245); g.add(buckle);
  } else if (hat === 'fire') {
    const brim = cyl(0.33, 0.35, 0.05, 12, hatColor); brim.position.y = 2.22; g.add(brim);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(hatColor)); dome.position.y = 2.24; g.add(dome);
    const comb = box(0.09, 0.17, 0.42, '#b9883f'); comb.position.y = 2.46; g.add(comb);
    const plate = box(0.2, 0.15, 0.035, P.gold, { e: '#7a5a20', ei: 0.3 }); plate.position.set(0, 2.32, 0.245); plate.rotation.x = -0.12; g.add(plate);
    const gu = box(0.3, 0.05, 0.2, hatColor); gu.position.set(0, 2.17, -0.24); gu.rotation.x = 0.42; g.add(gu);
  } else if (hat === 'cap') {
    const cap = cyl(0.24, 0.255, 0.14, 10, hatColor); cap.position.y = 2.27; g.add(cap);
    const peak = box(0.3, 0.04, 0.26, hatColor); peak.position.set(0, 2.21, 0.22); g.add(peak);
    const btn = sph(0.035, hatColor, { seg: 6 }); btn.position.set(0, 2.34, 0.02); g.add(btn);
  }
  g.scale.setScalar(scale); g.userData.height = 2.7 * scale; g.userData.face = face; g.userData.torso = torso; return g;
}
export function poseArm(m, side, rx, rz = 0, elbow = 0) {
  const a = m.userData['arm' + side], e = m.userData['elbow' + side];
  if (a) { a.rotation.x = rx; a.rotation.z = rz; } if (e) e.rotation.x = elbow;
}

// ---------------------------------------------------------------- tally sticks and the cart
const stickGeos = new Map();
export function tallyStickGeo(notches = 4) {
  if (stickGeos.has(notches)) return stickGeos.get(notches);
  const L = 2, H = 0.24, D = 0.1;
  const s = new THREE.Shape(); s.moveTo(-L / 2, -H / 2); s.lineTo(L / 2, -H / 2); s.lineTo(L / 2, H / 2);
  const gap = L / (notches + 1), nw = gap * 0.32, nd = H * 0.44;
  for (let i = notches; i >= 1; i--) {
    const c = -L / 2 + gap * i;
    s.lineTo(c + nw / 2, H / 2); s.lineTo(c + nw / 2, H / 2 - nd); s.lineTo(c - nw / 2, H / 2 - nd); s.lineTo(c - nw / 2, H / 2);
  }
  s.lineTo(-L / 2, H / 2); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -D / 2);
  stickGeos.set(notches, g); return g;
}
const STICK_COLORS = [P.woodLight, '#c08a58', P.wood, '#a06c44', '#b98152'];
export function tallyStick({ len = 1.9, thick = 0.24, depth = 0.1, color = null, notches = 4 } = {}) {
  const m = new THREE.Mesh(tallyStickGeo(notches), mat(color ?? STICK_COLORS[notches % STICK_COLORS.length], { tex: 'wood' }));
  m.scale.set(len / 2, thick / 0.24, depth / 0.1); return m;
}

export function cart({ seed = 1, load = 30, scale = 1 } = {}) {
  const R = rng(seed); const g = new THREE.Group();
  const bed = box(2.5, 0.16, 1.2, P.wood, { tex: 'wood' }); bed.position.y = 0.78; g.add(bed);
  for (const z of [-0.62, 0.62]) { const rail = box(2.5, 0.42, 0.08, P.woodDark, { tex: 'wood' }); rail.position.set(0, 1.02, z); g.add(rail); }
  for (const x of [-1.25, 1.25]) { const b = box(0.08, 0.5, 1.24, P.woodDark, { tex: 'wood' }); b.position.set(x, 1.02, 0); g.add(b); }
  for (const z of [-0.45, 0.45]) { const sh = box(1.7, 0.09, 0.09, P.wood, { tex: 'wood' }); sh.position.set(-2.0, 0.83, z); sh.rotation.z = 0.05; g.add(sh); }
  const axle = cyl(0.07, 0.07, 1.8, 8, P.woodDark); axle.rotation.x = Math.PI / 2; axle.position.set(0.15, 0.53, 0); g.add(axle);
  const wheels = [];
  for (const s of [-1, 1]) {
    const wg = new THREE.Group(); wg.position.set(0.15, 0.53, s * 0.82);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 18), mat(P.woodDark)); wg.add(rim);
    for (let i = 0; i < 8; i++) { const sp = box(0.07, 0.92, 0.05, P.wood, { tex: 'wood' }); sp.rotation.z = i * Math.PI / 8; wg.add(sp); }
    const hub = cyl(0.1, 0.1, 0.2, 8, P.woodDark); hub.rotation.x = Math.PI / 2; wg.add(hub);
    g.add(wg); wheels.push(wg);
  }
  const n = load;
  for (let i = 0; i < n; i++) {
    const layer = Math.floor(i / 10), k = i % 10;
    const len = 1.3 + R() * 0.8, th = 0.18 + R() * 0.1;
    const st = tallyStick({ len, thick: th, depth: th * 0.45, notches: 3 + (i % 3) });
    const x = (R() - 0.5) * 1.2 + (layer % 2) * 0.15;
    const z = (R() - 0.5) * 0.85;
    st.position.set(-0.15 + (k % 2 ? 0.1 : -0.1) + R() * 0.3, 1.02 + layer * 0.17 + R() * 0.05, z);
    st.rotation.set((R() - 0.5) * 0.25, (R() - 0.5) * 0.35, (R() - 0.5) * 0.16 + (layer > 1 ? 0.06 : 0));
    g.add(st);
  }
  // two rope bands over the load
  for (const x of [-0.55, 0.55]) { const rope = box(0.07, 1.15, 0.95, '#4b3b2b'); rope.position.set(x, 1.38, 0); g.add(rope); }
  g.scale.setScalar(scale); g.userData.wheels = wheels; return g;
}

// a flat label card (paper or board) with crisp painted type
export function makeLabel(w, h, draw, { board = true, boardColor = P.card2 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = Math.round(768 * h / w); const x = cv.getContext('2d');
  draw(x, cv.width, cv.height);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: false, toneMapped: false }));
  face.position.z = 0.032; g.add(face);
  if (board) { const back = box(w + 0.08, h + 0.08, 0.05, boardColor, { tex: 'wood' }); g.add(back); }
  return g;
}

export function addShadow(world, x, z, w, d, opacity = 0.24, y = 0.012) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: getGlowTex(), color: new THREE.Color('#120c08'), transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.set(x, y, z); world.add(m); return m;
}
