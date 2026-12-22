// zsKit.js — Zero Shot's hand-built 3D prop kit: navy/cyan palette, canvas textures, icons,
// rigged people with real faces, phones and hands. three.js only; no external models.
import * as THREE from 'three';

export const Z = {
  bg: '#050a13', deep: '#07101d', navy: '#0c1a2c', navy2: '#12263d', steel: '#1b3a57', line: '#28506f',
  cyan: '#27d3f2', cyan2: '#8ee9fa', cyanDim: '#1a8fb0', white: '#eaf3fa', dim: '#8aa2b8', mute: '#566d85',
  red: '#e24b40', redDark: '#5a1a18', amber: '#f0a43a', green: '#36d39b', ink: '#02050a',
  skin: '#d9a47e', skin2: '#c08a64', skin3: '#8d5f43', skin4: '#6b452f', hair: '#22160f', hair2: '#4a2f1d', blonde: '#c9964f',
};

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const ease = (k) => { k = clamp(k); return 1 - Math.pow(1 - k, 3); };
export const rng = (seed = 1) => { let a = seed * 16807 % 2147483647; return () => { a = (a * 16807) % 2147483647; return (a & 0xffff) / 0x10000; }; };

// ---------------------------------------------------------------- canvas textures
const texCache = new Map();
export function canvasTex(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d'); const R = rng(kind.length * 811 + 7);
  const base = { fabric: '#cdd6de', wall: '#c9d3dc', carpet: '#c2ccd6', wood: '#d6cbc0', metal: '#c7d0d8', tile: '#c8d2da', paper: '#eef2f6' }[kind] || '#c8d0d8';
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  if (kind === 'fabric') { for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '40,60,80'},${0.05 + R() * 0.09})`; x.fillRect(R() * 256, R() * 256, 2 + R() * 3, 1 + R() * 2); } }
  else if (kind === 'wall') { x.fillStyle = 'rgba(30,50,70,0.16)'; for (let i = 0; i <= 4; i++) x.fillRect(i * 64, 0, 2, 256); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${R() * 0.045})`; x.fillRect(R() * 256, R() * 256, 1, 1 + R() * 3); } }
  else if (kind === 'carpet') { for (let i = 0; i < 3200; i++) { x.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '20,40,60'},${0.04 + R() * 0.08})`; x.fillRect(R() * 256, R() * 256, 1.5, 1.5); } }
  else if (kind === 'wood') { for (let i = 0; i < 26; i++) { const yy = i * 10 + R() * 4; x.strokeStyle = `rgba(${R() > 0.5 ? '40,24,12' : '255,235,210'},${0.08 + R() * 0.12})`; x.lineWidth = 1 + R() * 2; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(80, yy + (R() - 0.5) * 5, 170, yy + (R() - 0.5) * 5, 256, yy + (R() - 0.5) * 3); x.stroke(); } }
  else if (kind === 'metal') { for (let i = 0; i < 140; i++) { x.strokeStyle = `rgba(${R() > 0.5 ? '255,255,255' : '20,40,60'},${0.05 + R() * 0.08})`; x.lineWidth = 1; const yy = R() * 256; x.beginPath(); x.moveTo(0, yy); x.lineTo(256, yy + (R() - 0.5) * 2); x.stroke(); } }
  else if (kind === 'tile') { x.strokeStyle = 'rgba(25,45,65,0.22)'; x.lineWidth = 2; for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 256); x.moveTo(0, i * 128); x.lineTo(256, i * 128); x.stroke(); } }
  else if (kind === 'paper') { for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(60,80,100,${R() * 0.05})`; x.fillRect(R() * 256, R() * 256, 2, 2); } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(kind, t); return t;
}
const texRep = new Map();
export function texOf(kind, rep) {
  const base = canvasTex(kind); if (!rep) return base;
  const key = `${kind}@${rep[0]}x${rep[1]}`;
  if (!texRep.has(key)) { const t = base.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); texRep.set(key, t); }
  return texRep.get(key);
}

// ---------------------------------------------------------------- materials and primitives
const matCache = new Map();
export function mat(color, o = {}) {
  const key = `${color}|${o.tex ?? ''}|${o.rep ?? ''}|${o.e ?? ''}|${o.ei ?? 1}|${o.op ?? 1}|${o.side ?? 0}|${o.flat ? 1 : 0}`;
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshLambertMaterial({
    color: new THREE.Color(color), map: o.tex ? texOf(o.tex, o.rep) : null,
    emissive: new THREE.Color(o.e ?? '#000000'), emissiveIntensity: o.ei ?? 1,
    transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide, flatShading: !!o.flat,
  });
  matCache.set(key, m); return m;
}
export function glow(color, op = 1, side = THREE.FrontSide) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: op < 1, opacity: op, toneMapped: false, fog: false, side }); }
export function box(w, h, d, color, o = {}) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o)); }
export function cyl(rt, rb, h, seg, color, o = {}) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); }
export function sph(r, color, o = {}) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg ?? 12, o.hseg ?? Math.max(6, Math.round((o.seg ?? 12) * 0.6))), mat(color, o)); if (o.s) s.scale.set(o.s[0], o.s[1], o.s[2]); return s; }
export function capsule(r, len, color, o = {}) { return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat(color, o)); }
export function plane(w, h, color, o = {}) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(color, { side: THREE.DoubleSide, ...o })); }
export function ring(r, tube, color, o = {}) { return new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 36), mat(color, o)); }

let glowTex = null;
export function glowTexture() {
  if (glowTex) return glowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.55)'); g.addColorStop(0.65, 'rgba(255,255,255,0.15)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); glowTex = new THREE.CanvasTexture(cv); return glowTex;
}
export function glowSprite(color = '#27d3f2', size = 4, opacity = 0.4, additive = true) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color(color), transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, fog: false, toneMapped: false });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}
export function blobShadow(world, x, z, sx, sz, op = 0.42, y = 0.015, color = '#01030a') {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ map: glowTexture(), color: new THREE.Color(color), transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, y, z); world.add(m); return m;
}

// ---------------------------------------------------------------- canvas-made textures (screens, labels, icons)
export function makeCanvas(pxW, pxH) { const cv = document.createElement('canvas'); cv.width = pxW; cv.height = pxH; return cv; }
export function canvasTexture(cv, aniso = 4) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }

// a live screen: PlaneGeometry with a canvas texture; call update(t, c, st) to redraw
export function liveScreen(w, h, pxW, pxH, drawFn, o = {}) {
  const cv = makeCanvas(pxW, pxH); const ctx = cv.getContext('2d'); const tex = canvasTexture(cv);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: !!o.transparent, side: THREE.DoubleSide }));
  let lastHash = '';
  m.userData.redraw = (t, c, st, hash = '') => { if (o.redrawAll || hash !== lastHash) { lastHash = hash; drawFn(ctx, pxW, pxH, t, c, st); tex.needsUpdate = true; } };
  m.userData.cv = cv; m.userData.ctx = ctx; m.userData.tex = tex; m.userData.draw = (t, c, st) => drawFn(ctx, pxW, pxH, t, c, st);
  return m;
}

export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
export function setFont(ctx, weight, size, fam = 'Inter') { ctx.font = `${weight} ${size}px ${fam}`; }

// fixed label plane (text on a clean plate)
export function labelPlane(lines, { w = 2, h = 0.5, pxW = 640, bg = 'rgba(8,17,30,0.92)', border = Z.cyan, color = Z.white, accent = null, font = 'Inter', weight = 700, size = 0.42, pad = 26, align = 'left', transparent = false, radius = 16 } = {}) {
  const pxH = Math.round(pxW * h / w); const cv = makeCanvas(pxW, pxH); const x = cv.getContext('2d');
  if (!transparent) {
    x.fillStyle = bg; rr(x, 0, 0, pxW, pxH, radius); x.fill();
    if (border) { x.strokeStyle = border; x.lineWidth = Math.max(3, pxH * 0.03); rr(x, 3, 3, pxW - 6, pxH - 6, radius - 2); x.stroke(); }
    if (accent) { x.fillStyle = accent; x.fillRect(0, pxH * 0.18, pxH * 0.055, pxH * 0.64); }
  }
  const arr = (Array.isArray(lines) ? lines : [lines]).map((ln) => (typeof ln === 'object' ? ln : { s: ln }));
  const maxTextW = pxW - pad * 2 - (align === 'center' ? 0 : (accent ? pxH * 0.09 : 0));
  let eff = Math.min(size, 0.84 / Math.max(1, arr.length) / 1.12);
  for (const f of arr) { setFont(x, f.w ?? weight, Math.max(8, Math.round(pxH * eff * (f.k ?? 1))), f.font ?? font); const w = x.measureText(f.s).width; if (w > maxTextW) eff = eff * maxTextW / w; }
  const fs = Math.round(pxH * eff); const gap = arr.length === 1 ? 0 : Math.min(0.36, 0.82 / arr.length);
  x.textBaseline = 'middle'; x.textAlign = align;
  arr.forEach((f, i) => {
    setFont(x, f.w ?? weight, Math.round(fs * (f.k ?? 1)), f.font ?? font);
    const yy = pxH * (arr.length === 1 ? 0.5 : (0.5 + (i - (arr.length - 1) / 2) * gap));
    const xx = align === 'center' ? pxW / 2 : pad + (accent ? pxH * 0.09 : 0);
    x.fillStyle = f.c ?? color; x.fillText(f.s, xx, yy + 2);
  });
  const tex = canvasTexture(cv, 8);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  return m;
}

// ---------------------------------------------------------------- icons (drawn glyphs)
const iconCache = new Map();
export function iconTex(kind, color = Z.cyan, px = 128) {
  const key = `${kind}|${color}|${px}`; if (iconCache.has(key)) return iconCache.get(key);
  const cv = makeCanvas(px, px); const x = cv.getContext('2d'); const s = px / 100;
  x.clearRect(0, 0, px, px); x.lineWidth = 9 * s; x.lineCap = 'round'; x.lineJoin = 'round'; x.fillStyle = color; x.strokeStyle = color;
  const P = (a, b) => [a * s, b * s];
  const tri = (a, b, c) => { x.beginPath(); x.moveTo(...P(...a)); x.lineTo(...P(...b)); x.lineTo(...P(...c)); x.closePath(); x.fill(); };
  if (kind === 'play') tri([34, 20], [34, 80], [82, 50]);
  else if (kind === 'heart') { x.beginPath(); x.moveTo(50 * s, 82 * s); x.bezierCurveTo(8 * s, 54 * s, 16 * s, 18 * s, 50 * s, 38 * s); x.bezierCurveTo(84 * s, 18 * s, 92 * s, 54 * s, 50 * s, 82 * s); x.closePath(); x.fill(); }
  else if (kind === 'link') { x.beginPath(); x.arc(38 * s, 50 * s, 18 * s, Math.PI * 0.25, Math.PI * 1.75); x.stroke(); x.beginPath(); x.arc(62 * s, 50 * s, 18 * s, Math.PI * 1.25, Math.PI * 2.75); x.stroke(); x.beginPath(); x.moveTo(36 * s, 50 * s); x.lineTo(64 * s, 50 * s); x.stroke(); }
  else if (kind === 'lock') { x.fillRect(28 * s, 46 * s, 44 * s, 36 * s); x.beginPath(); x.arc(50 * s, 46 * s, 15 * s, Math.PI, 0); x.stroke(); }
  else if (kind === 'eye') { x.beginPath(); x.ellipse(50 * s, 50 * s, 40 * s, 22 * s, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(50 * s, 50 * s, 11 * s, 0, 7); x.fill(); }
  else if (kind === 'search') { x.beginPath(); x.arc(43 * s, 43 * s, 24 * s, 0, 7); x.stroke(); x.beginPath(); x.moveTo(62 * s, 62 * s); x.lineTo(84 * s, 84 * s); x.stroke(); }
  else if (kind === 'globe') { x.beginPath(); x.arc(50 * s, 50 * s, 36 * s, 0, 7); x.stroke(); x.beginPath(); x.ellipse(50 * s, 50 * s, 15 * s, 36 * s, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(14 * s, 50 * s); x.lineTo(86 * s, 50 * s); x.stroke(); }
  else if (kind === 'shield') { x.beginPath(); x.moveTo(50 * s, 12 * s); x.lineTo(82 * s, 24 * s); x.lineTo(82 * s, 52 * s); x.quadraticCurveTo(78 * s, 76 * s, 50 * s, 90 * s); x.quadraticCurveTo(22 * s, 76 * s, 18 * s, 52 * s); x.lineTo(18 * s, 24 * s); x.closePath(); x.fill(); }
  else if (kind === 'camera') { x.fillRect(14 * s, 32 * s, 72 * s, 48 * s); x.fillRect(36 * s, 22 * s, 24 * s, 12 * s); x.beginPath(); x.arc(50 * s, 56 * s, 14 * s, 0, 7); x.fillStyle = '#07101d'; x.fill(); }
  else if (kind === 'warning') { tri([50, 12], [92, 84], [8, 84]); x.fillStyle = '#07101d'; x.fillRect(46 * s, 34 * s, 8 * s, 26 * s); x.beginPath(); x.arc(50 * s, 72 * s, 5.5 * s, 0, 7); x.fill(); }
  else if (kind === 'user') { x.beginPath(); x.arc(50 * s, 34 * s, 17 * s, 0, 7); x.fill(); x.beginPath(); x.ellipse(50 * s, 82 * s, 32 * s, 24 * s, 0, Math.PI, 0); x.fill(); }
  else if (kind === 'game') { x.fillStyle = 'rgba(0,0,0,0)'; x.lineWidth = 0; rr(x, 12 * s, 32 * s, 76 * s, 40 * s, 18 * s); x.fillStyle = color; x.fill(); x.fillStyle = '#07101d'; x.fillRect(26 * s, 48 * s, 20 * s, 7 * s); x.fillRect(32.5 * s, 41 * s, 7 * s, 21 * s); x.beginPath(); x.arc(68 * s, 44 * s, 5 * s, 0, 7); x.arc(76 * s, 56 * s, 5 * s, 0, 7); x.fill(); }
  else if (kind === 'music') { x.beginPath(); x.ellipse(32 * s, 74 * s, 14 * s, 10 * s, -0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(70 * s, 66 * s, 14 * s, 10 * s, -0.3, 0, 7); x.fill(); x.fillRect(40 * s, 24 * s, 7 * s, 50 * s); x.fillRect(78 * s, 16 * s, 7 * s, 50 * s); x.beginPath(); x.moveTo(40 * s, 24 * s); x.lineTo(85 * s, 16 * s); x.lineTo(85 * s, 30 * s); x.lineTo(40 * s, 38 * s); x.closePath(); x.fill(); }
  else if (kind === 'car') { x.beginPath(); x.moveTo(8 * s, 66 * s); x.lineTo(16 * s, 50 * s); x.lineTo(34 * s, 46 * s); x.lineTo(46 * s, 32 * s); x.lineTo(68 * s, 32 * s); x.lineTo(80 * s, 48 * s); x.lineTo(92 * s, 52 * s); x.lineTo(92 * s, 66 * s); x.closePath(); x.fill(); x.fillStyle = '#07101d'; x.beginPath(); x.arc(28 * s, 68 * s, 10 * s, 0, 7); x.arc(72 * s, 68 * s, 10 * s, 0, 7); x.fill(); }
  else if (kind === 'ball') { x.beginPath(); x.arc(50 * s, 50 * s, 36 * s, 0, 7); x.stroke(); x.beginPath(); x.arc(50 * s, 50 * s, 14 * s, 0, 7); x.fill(); }
  else if (kind === 'dress') { x.beginPath(); x.moveTo(38 * s, 14 * s); x.lineTo(62 * s, 14 * s); x.lineTo(60 * s, 40 * s); x.lineTo(86 * s, 88 * s); x.lineTo(14 * s, 88 * s); x.lineTo(40 * s, 40 * s); x.closePath(); x.fill(); }
  else if (kind === 'plane') { x.beginPath(); x.moveTo(8 * s, 54 * s); x.lineTo(92 * s, 22 * s); x.lineTo(66 * s, 82 * s); x.lineTo(52 * s, 58 * s); x.closePath(); x.fill(); }
  else if (kind === 'home') { tri([50, 14], [92, 52], [8, 52]); x.fillRect(20 * s, 50 * s, 60 * s, 36 * s); }
  else if (kind === 'star') { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 17 : 38) * s; x.lineTo(50 * s + Math.cos(a) * r, 52 * s + Math.sin(a) * r); } x.closePath(); x.fill(); }
  else if (kind === 'comment') { rr(x, 12 * s, 18 * s, 76 * s, 52 * s, 14 * s); x.fill(); tri([28, 66], [48, 66], [26, 88]); }
  else if (kind === 'share') { x.beginPath(); x.moveTo(14 * s, 70 * s); x.quadraticCurveTo(22 * s, 34 * s, 62 * s, 36 * s); x.lineTo(62 * s, 20 * s); x.lineTo(90 * s, 46 * s); x.lineTo(62 * s, 72 * s); x.lineTo(62 * s, 56 * s); x.quadraticCurveTo(36 * s, 54 * s, 14 * s, 70 * s); x.closePath(); x.fill(); }
  else if (kind === 'check') { x.beginPath(); x.moveTo(16 * s, 52 * s); x.lineTo(42 * s, 78 * s); x.lineTo(86 * s, 24 * s); x.stroke(); }
  else if (kind === 'folder') { x.beginPath(); x.moveTo(10 * s, 24 * s); x.lineTo(40 * s, 24 * s); x.lineTo(50 * s, 34 * s); x.lineTo(90 * s, 34 * s); x.lineTo(90 * s, 82 * s); x.lineTo(10 * s, 82 * s); x.closePath(); x.fill(); }
  else if (kind === 'question') { setFont(x, 800, 84 * s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 50 * s, 54 * s); }
  else if (kind === 'fitness') { x.fillRect(12 * s, 42 * s, 12 * s, 24 * s); x.fillRect(76 * s, 42 * s, 12 * s, 24 * s); x.fillRect(28 * s, 34 * s, 10 * s, 40 * s); x.fillRect(62 * s, 34 * s, 10 * s, 40 * s); x.fillRect(38 * s, 48 * s, 24 * s, 8 * s); }
  else if (kind === 'doc') { x.beginPath(); x.moveTo(24 * s, 10 * s); x.lineTo(62 * s, 10 * s); x.lineTo(78 * s, 26 * s); x.lineTo(78 * s, 90 * s); x.lineTo(24 * s, 90 * s); x.closePath(); x.fill(); x.fillStyle = '#07101d'; for (let i = 0; i < 4; i++) x.fillRect(32 * s, 36 * s + i * 12 * s, 38 * s, 5 * s); }
  else if (kind === 'gavel') { x.save(); x.translate(50 * s, 46 * s); x.rotate(-0.6); x.fillRect(-30 * s, -10 * s, 44 * s, 26 * s); x.fillRect(10 * s, -6 * s, 34 * s, 8 * s); x.restore(); x.fillRect(14 * s, 78 * s, 62 * s, 12 * s); }
  else if (kind === 'plus') { x.fillRect(44 * s, 16 * s, 12 * s, 68 * s); x.fillRect(16 * s, 44 * s, 68 * s, 12 * s); }
  else if (kind === 'dots') { for (let i = 0; i < 3; i++) { x.beginPath(); x.arc((28 + i * 22) * s, 50 * s, 7 * s, 0, 7); x.fill(); } }
  else if (kind === 'clock') { x.beginPath(); x.arc(50 * s, 50 * s, 36 * s, 0, 7); x.stroke(); x.beginPath(); x.moveTo(50 * s, 50 * s); x.lineTo(50 * s, 28 * s); x.moveTo(50 * s, 50 * s); x.lineTo(66 * s, 58 * s); x.stroke(); }
  else if (kind === 'chart') { x.fillRect(16 * s, 56 * s, 14 * s, 30 * s); x.fillRect(40 * s, 38 * s, 14 * s, 48 * s); x.fillRect(64 * s, 20 * s, 14 * s, 66 * s); }
  else if (kind === 'book') { x.fillRect(14 * s, 18 * s, 34 * s, 66 * s); x.fillRect(52 * s, 18 * s, 34 * s, 66 * s); x.fillStyle = '#07101d'; x.fillRect(47 * s, 18 * s, 6 * s, 66 * s); }
  const t = canvasTexture(cv, 8); iconCache.set(key, t); return t;
}
export function iconPlane(kind, size, color = Z.cyan, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: iconTex(kind, color), transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false, opacity: o.op ?? 1 }));
  return m;
}
// a small icon tile: dark rounded plate with a glowing glyph
export function iconTile(kind, color = Z.cyan, o = {}) {
  const g = new THREE.Group();
  const sz = o.size ?? 0.6, plate = o.plate ?? '#0f2238';
  const back = box(sz, sz, sz * 0.12, plate, { e: color, ei: 0.06 }); g.add(back);
  const ic = iconPlane(kind, sz * 0.62, color); ic.position.z = sz * 0.07; g.add(ic);
  return g;
}

// ---------------------------------------------------------------- people (rigged, with real faces)
// opts: kid, skin, hair, hairStyle, top, topType, pants, shoes, details[], glasses, scale, beard, ...
export function person(o = {}) {
  const kid = !!o.kid;
  const skin = o.skin ?? (kid ? Z.skin2 : Z.skin), hair = o.hair ?? Z.hair;
  const top = o.top ?? (kid ? '#2b6fb3' : '#22384f'), pants = o.pants ?? '#1b2a3c', shoes = o.shoes ?? '#d8dee6';
  const D = new Set(o.details ?? []);
  const g = new THREE.Group(); const U = g.userData;
  const K = kid ? 0.72 : 1.0;           // body scale
  const body = new THREE.Group(); body.scale.setScalar(o.scale ?? K); g.add(body); U.body = body;
  // ---- legs (hips at y=0.86 in body units), seated pose bends them forward
  const sit = o.pose === 'sit';
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.135, 0.88, 0);
    const thigh = capsule(0.105, 0.34, pants, { tex: 'fabric' }); thigh.rotation.x = Math.PI / 2; thigh.position.set(0, 0, 0.0); // thigh along z
    const thighG = new THREE.Group(); thighG.add(thigh); thighG.rotation.x = sit ? 0 : Math.PI / 2; thighG.position.set(0, 0, sit ? 0.0 : 0);
    hip.add(thighG); U['thigh' + (s < 0 ? 'L' : 'R')] = thighG;
    // thighG local: y up is along leg when standing? simpler: build lower leg hanging from knee
    const knee = new THREE.Group(); knee.position.set(0, sit ? 0 : -0.42, sit ? 0.42 : 0); // stand: below hip; sit: forward
    const shin = capsule(0.085, 0.3, pants, { tex: 'fabric' }); shin.position.y = -0.21; knee.add(shin);
    if (sit) knee.rotation.x = -1.05; // shin hangs down from forward knee
    const shoe = sph(0.115, shoes, { seg: 10 }); shoe.scale.set(0.95, 0.72, 1.6); shoe.position.set(0, -0.44, 0.06); knee.add(shoe);
    const sole = box(0.2, 0.035, 0.38, '#e9eef3'); sole.position.set(0, -0.5, 0.06); knee.add(sole);
    hip.add(knee); U['knee' + (s < 0 ? 'L' : 'R')] = knee;
    body.add(hip); U['hip' + (s < 0 ? 'L' : 'R')] = hip;
  }
  // ---- torso
  const torsoG = new THREE.Group(); torsoG.position.y = 0.9; body.add(torsoG); U.torsoG = torsoG;
  const torso = capsule(0.3, 0.42, top, { tex: 'fabric' }); torso.scale.set(1.06, 1, 0.78); torso.position.y = 0.42; torsoG.add(torso);
  const hipsM = sph(0.3, pants, { seg: 12 }); hipsM.scale.set(1.08, 0.62, 0.82); hipsM.position.y = 0.02; torsoG.add(hipsM);
  // hoodie details
  if (o.topType === 'hoodie') {
    const hood = ring(0.17, 0.06, top, { tex: 'fabric' }); hood.rotation.x = Math.PI / 2; hood.scale.set(1.25, 0.9, 1); hood.position.set(0, 0.9, -0.06); torsoG.add(hood);
    for (const s of [-1, 1]) { const st = cyl(0.014, 0.014, 0.3, 6, '#dbe6f0'); st.position.set(s * 0.07, 0.6, 0.26); st.rotation.x = -0.12; torsoG.add(st); const ag = cyl(0.02, 0.02, 0.05, 6, '#c9d6e2'); ag.position.set(s * 0.07, 0.45, 0.275); torsoG.add(ag); }
    const pocket = box(0.36, 0.14, 0.03, '#1f4f80', { tex: 'fabric' }); pocket.position.set(0, 0.2, 0.245); torsoG.add(pocket);
  } else if (o.topType === 'jacket') {
    const zip = box(0.035, 0.72, 0.03, '#8fa6bc'); zip.position.set(0, 0.42, 0.255); torsoG.add(zip);
    for (const s of [-1, 1]) { const lap = box(0.11, 0.3, 0.04, '#182b3f'); lap.position.set(s * 0.13, 0.66, 0.235); lap.rotation.z = s * 0.32; torsoG.add(lap); }
  } else if (o.topType === 'shirt') {
    const collar = ring(0.12, 0.03, '#e6edf4'); collar.rotation.x = Math.PI / 2; collar.position.y = 0.86; torsoG.add(collar);
  }
  if (D.has('lanyard')) { for (const s of [-1, 1]) { const l = box(0.03, 0.42, 0.02, Z.cyan); l.position.set(s * 0.08, 0.6, 0.265); l.rotation.z = s * 0.35; torsoG.add(l); } const card = box(0.17, 0.22, 0.02, '#e8eef4'); card.position.set(0, 0.36, 0.27); torsoG.add(card); const strip = box(0.17, 0.05, 0.025, Z.cyan); strip.position.set(0, 0.45, 0.272); torsoG.add(strip); }
  if (D.has('drawstrings')) { /* part of hoodie */ }
  // neck
  const neck = cyl(0.085, 0.095, 0.16, 10, skin); neck.position.y = 0.95; torsoG.add(neck);
  // ---- arms
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.37, 0.78, 0); torsoG.add(arm);
    const sleeve = capsule(0.088, 0.24, top, { tex: 'fabric' }); sleeve.position.y = -0.17; arm.add(sleeve);
    const sh = sph(0.105, top, { seg: 10 }); sh.position.y = 0.0; arm.add(sh);
    const elbowG = new THREE.Group(); elbowG.position.y = -0.34; arm.add(elbowG);
    const foreSleeve = o.shortSleeves ? null : capsule(0.078, 0.2, top, { tex: 'fabric' });
    if (foreSleeve) { foreSleeve.position.y = -0.15; elbowG.add(foreSleeve); }
    const fore = capsule(0.064, o.shortSleeves ? 0.24 : 0.1, skin); fore.position.y = -0.26; elbowG.add(fore);
    const hand = new THREE.Group(); hand.position.y = -0.4; elbowG.add(hand);
    const palm = sph(0.075, skin, { seg: 10 }); palm.scale.set(0.9, 1.1, 0.62); hand.add(palm);
    for (let f = 0; f < 4; f++) { const fg = capsule(0.021, 0.07, skin, { seg: 6 }); fg.position.set((f - 1.5) * 0.034, -0.095, 0.01); fg.rotation.x = 0.12; hand.add(fg); }
    const thumb = capsule(0.024, 0.05, skin, { seg: 6 }); thumb.position.set(-s * 0.07, -0.03, 0.04); thumb.rotation.z = s * 0.7; hand.add(thumb);
    U['arm' + (s < 0 ? 'L' : 'R')] = arm; U['elbow' + (s < 0 ? 'L' : 'R')] = elbowG; U['hand' + (s < 0 ? 'L' : 'R')] = hand;
  }
  // ---- head and a real face
  const neckPivot = new THREE.Group(); neckPivot.position.y = 1.02; torsoG.add(neckPivot); U.head = neckPivot;
  const headG = new THREE.Group(); neckPivot.add(headG); U.headG = headG;
  const skull = sph(0.235, skin, { seg: 16, hseg: 12 }); skull.scale.set(0.94, 1.06, 0.98); skull.position.y = 0.2; headG.add(skull);
  const jaw = sph(0.17, skin, { seg: 12, hseg: 8 }); jaw.scale.set(1.02, 0.86, 0.92); jaw.position.set(0, 0.065, 0.045); headG.add(jaw);
  for (const s of [-1, 1]) { const ear = sph(0.05, skin, { seg: 8 }); ear.scale.set(0.5, 1.05, 0.8); ear.position.set(s * 0.22, 0.19, 0.0); headG.add(ear); }
  // cheeks (soft)
  for (const s of [-1, 1]) { const ck = sph(0.07, skin, { seg: 8 }); ck.scale.set(1, 0.8, 0.5); ck.position.set(s * 0.1, 0.12, 0.17); headG.add(ck); }
  // eyes: white, iris, pupil, highlight inside an eye group that can blink
  for (const s of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(s * 0.088, 0.225, 0.198); headG.add(eye);
    const white = sph(0.052, '#f5f1ea', { seg: 12, hseg: 8 }); white.scale.set(1, 0.86, 0.45); eye.add(white);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.026, 14), glow(o.eye ?? '#3f6a86')); iris.position.z = 0.016; eye.add(iris);
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.013, 12), glow('#060a10')); pupil.position.z = 0.018; eye.add(pupil);
    const hi = new THREE.Mesh(new THREE.CircleGeometry(0.006, 8), glow('#ffffff')); hi.position.set(-s * 0.008, 0.01, 0.02); eye.add(hi);
    U['eye' + (s < 0 ? 'L' : 'R')] = eye; U['iris' + (s < 0 ? 'L' : 'R')] = iris; U['pupil' + (s < 0 ? 'L' : 'R')] = pupil;
    // lash line / upper lid
    const lid = box(0.11, 0.018, 0.03, hair); lid.position.set(0, 0.052, 0.012); eye.add(lid);
    const brow = box(0.115, 0.026, 0.03, hair); brow.position.set(s * 0.088, 0.318, 0.2); brow.rotation.z = -s * 0.1; brow.userData.baseY = 0.318; headG.add(brow); U['brow' + (s < 0 ? 'L' : 'R')] = brow;
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 8), mat(skin)); nose.position.set(0, 0.155, 0.245); nose.rotation.x = Math.PI / 2; nose.scale.set(1, 1, 0.9); headG.add(nose);
  const ntip = sph(0.04, skin, { seg: 8 }); ntip.position.set(0, 0.14, 0.26); headG.add(ntip);
  // mouth: lips + open mouth
  const mouthG = new THREE.Group(); mouthG.position.set(0, 0.075, 0.215); headG.add(mouthG); U.mouth = mouthG;
  const lipU = sph(0.062, o.lip ?? '#9a5548', { seg: 10 }); lipU.scale.set(1.25, 0.3, 0.4); lipU.position.y = 0.014; mouthG.add(lipU);
  const lipD = sph(0.06, o.lip ?? '#9a5548', { seg: 10 }); lipD.scale.set(1.15, 0.34, 0.4); lipD.position.y = -0.016; mouthG.add(lipD);
  const openM = sph(0.05, '#3a1512', { seg: 10 }); openM.scale.set(1.0, 0.55, 0.35); openM.position.set(0, -0.004, -0.004); mouthG.add(openM); U.openM = openM;
  const teeth = box(0.07, 0.018, 0.012, '#f1ece2'); teeth.position.set(0, 0.022, 0.012); mouthG.add(teeth); U.teeth = teeth;
  if (D.has('braces')) { const br = box(0.075, 0.008, 0.014, '#b9c4cf'); br.position.set(0, 0.018, 0.016); mouthG.add(br); }
  if (D.has('freckles')) { for (const s of [-1, 1]) for (let f = 0; f < 3; f++) { const fr = sph(0.011, '#a46a48', { seg: 6 }); fr.position.set(s * (0.1 + f * 0.03), 0.15 - f * 0.018, 0.212); headG.add(fr); } }
  // hair
  const hs = o.hairStyle ?? (kid ? 'short' : 'bob');
  if (hs !== 'bald') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.248, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(hair)); cap.scale.set(0.97, 1.06, 1.02); cap.position.set(0, 0.225, -0.012); headG.add(cap);
    const backH = sph(0.235, hair, { seg: 14, hseg: 10 }); backH.scale.set(0.98, 0.95, 0.72); backH.position.set(0, 0.19, -0.085); headG.add(backH);
    if (hs === 'short') { const fringe = sph(0.15, hair, { seg: 12, hseg: 8 }); fringe.scale.set(1.4, 0.42, 0.5); fringe.position.set(0.03, 0.395, 0.16); fringe.rotation.z = -0.12; headG.add(fringe); for (const s of [-1, 1]) { const side = sph(0.07, hair, { seg: 8 }); side.scale.set(0.5, 1.1, 0.9); side.position.set(s * 0.2, 0.31, 0.06); headG.add(side); } }
    else if (hs === 'bob' || hs === 'long') {
      for (const s of [-1, 1]) { const sd = capsule(0.085, hs === 'long' ? 0.34 : 0.2, hair, { tex: 'fabric' }); sd.position.set(s * 0.215, hs === 'long' ? 0.02 : 0.11, 0.02); sd.rotation.z = s * 0.06; headG.add(sd); }
      const fr = sph(0.16, hair, { seg: 12, hseg: 8 }); fr.scale.set(1.45, 0.5, 0.52); fr.position.set(0, 0.39, 0.15); headG.add(fr);
      if (hs === 'long') { const bk = capsule(0.2, 0.32, hair, { tex: 'fabric' }); bk.position.set(0, 0.02, -0.14); bk.scale.set(1.1, 1, 0.55); headG.add(bk); }
    } else if (hs === 'bun') { const bn = sph(0.11, hair, { seg: 10 }); bn.position.set(0, 0.44, -0.14); headG.add(bn); const fr = sph(0.15, hair, { seg: 12, hseg: 8 }); fr.scale.set(1.4, 0.42, 0.5); fr.position.set(0, 0.39, 0.15); headG.add(fr); }
    else if (hs === 'curly') { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const cu = sph(0.1, hair, { seg: 8 }); cu.position.set(Math.cos(a) * 0.17, 0.36 + Math.sin(a * 2) * 0.04, Math.sin(a) * 0.14 + 0.02); headG.add(cu); } }
  }
  if (o.beard) { const bd = sph(0.175, hair, { seg: 12, hseg: 8 }); bd.scale.set(1.0, 0.78, 0.72); bd.position.set(0, 0.055, 0.085); headG.add(bd); const mo = box(0.15, 0.04, 0.04, hair); mo.position.set(0, 0.1, 0.215); headG.add(mo); const cut = sph(0.07, skin, { seg: 8 }); cut.scale.set(1.1, 0.5, 0.5); cut.position.set(0, 0.078, 0.2); headG.add(cut); }
  if (o.moustache) { const mo = box(0.13, 0.034, 0.04, hair); mo.position.set(0, 0.1, 0.222); headG.add(mo); }
  if (D.has('glasses')) { for (const s of [-1, 1]) { const rim = ring(0.062, 0.011, '#d7e2ec'); rim.scale.set(1, 0.86, 1); rim.position.set(s * 0.088, 0.225, 0.232); headG.add(rim); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.056, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#bfe9f5'), transparent: true, opacity: 0.16, toneMapped: false })); lens.position.set(s * 0.088, 0.225, 0.23); headG.add(lens); } const br = box(0.06, 0.016, 0.02, '#d7e2ec'); br.position.set(0, 0.235, 0.232); headG.add(br); }
  if (D.has('headphones')) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.026, 8, 20, Math.PI), mat('#e2e9f0')); band.position.set(0, 0.24, -0.02); headG.add(band); for (const s of [-1, 1]) { const cup = cyl(0.085, 0.085, 0.07, 14, '#e2e9f0'); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.255, 0.2, -0.01); headG.add(cup); const pad = cyl(0.06, 0.06, 0.02, 12, Z.cyan); pad.rotation.z = Math.PI / 2; pad.position.set(s * 0.225, 0.2, -0.01); headG.add(pad); } }
  if (D.has('earring')) for (const s of [-1, 1]) { const er = sph(0.022, Z.cyan, { seg: 8 }); er.position.set(s * 0.232, 0.13, 0.0); headG.add(er); }
  if (o.pose === 'sit') { torsoG.position.y = 0.9; }
  g.userData.K = K; g.userData.kid = kid;
  g.userData.height = 2.35 * K;
  return g;
}

// face control: mouth open 0..1, smile -1..1, blink 0..1, brow -1..1 (up/down), look {-1..1}, tilt (head roll)
export function express(p, e = {}) {
  const U = p.userData;
  if (e.blink != null) { const b = 1 - 0.9 * clamp(e.blink); if (U.eyeL) U.eyeL.scale.y = b; if (U.eyeR) U.eyeR.scale.y = b; }
  if (e.lookX != null || e.lookY != null) for (const k of ['L', 'R']) { if (U['iris' + k]) { U['iris' + k].position.x = (e.lookX ?? 0) * 0.018; U['iris' + k].position.y = (e.lookY ?? 0) * 0.012; U['pupil' + k].position.x = (e.lookX ?? 0) * 0.018; U['pupil' + k].position.y = (e.lookY ?? 0) * 0.012; } }
  if (e.brow != null) for (const k of ['L', 'R']) { if (U['brow' + k]) U['brow' + k].position.y = U['brow' + k].userData.baseY + e.brow * 0.03; }
  if (e.mouth != null || e.smile != null) {
    const m = e.mouth ?? 0, s = e.smile ?? 0;
    if (U.openM) { U.openM.scale.set(1.0 + 0.12 * s, 0.06 + 0.62 * m, 0.35); U.openM.visible = m > 0.04; }
    if (U.teeth) U.teeth.visible = m > 0.12;
    if (U.mouth) { U.mouth.scale.set(0.86 + 0.2 * Math.max(0, s) - 0.1 * Math.max(0, -s), 1, 1); U.mouth.position.y = 0.075 + s * 0.014; U.mouth.rotation.z = 0; }
  }
  if (e.tilt != null && U.head) U.head.rotation.z = e.tilt;
  if (e.nod != null && U.head) U.head.rotation.x = e.nod;
  if (e.turn != null && U.head) U.head.rotation.y = e.turn;
}
export function poseArm(p, side, rx = 0, ry = 0, rz = 0, elbow = 0, elbowRy = 0) {
  const U = p.userData, a = U['arm' + side], e = U['elbow' + side];
  if (a) { a.rotation.set(rx, ry, rz); } if (e) { e.rotation.x = elbow; e.rotation.y = elbowRy; }
}

// ---------------------------------------------------------------- phone and hand
// screen: { w, h, pxW, pxH, draw(ctx, W, H, t, c, st) } ; returns { g, scr }
export function phone(o = {}) {
  const w = o.w ?? 0.78, h = o.h ?? 1.58, d = 0.05;
  const g = new THREE.Group(); const U = g.userData;
  const bodyM = box(w, h, d, '#0b1420', { e: '#0a1a2a', ei: 0.2 }); g.add(bodyM);
  const edge = box(w + 0.02, h + 0.02, d * 0.6, '#1d3348', { tex: 'metal' }); edge.position.z = -d * 0.22; g.add(edge);
  const rim = box(w + 0.028, h + 0.028, d * 0.2, '#2c4c68'); rim.position.z = -d * 0.1; g.add(rim);
  // side buttons
  for (const [sy, sz] of [[0.22, 0.11], [0.06, 0.09]]) { const b = box(0.02, sz, 0.028, '#28425c'); b.position.set(w / 2 + 0.012, sy, 0); g.add(b); }
  const sw = w * 0.94, sh = h * 0.955;
  const S = o.screen;
  const scr = liveScreen(sw, sh, S.pxW ?? 540, S.pxH ?? 1100, S.draw, { redrawAll: false });
  scr.position.z = d / 2 + 0.003; g.add(scr); U.scr = scr; U.screen = S;
  const notch = box(sw * 0.3, sh * 0.022, 0.012, '#05090f'); notch.position.set(0, sh / 2 - sh * 0.014, d / 2 + 0.008); g.add(notch);
  U.w = w; U.h = h; U.screenW = sw; U.screenH = sh;
  return g;
}

// a hand holding a phone from below-right: thumb rests on the right edge of the glass (screenLeft = -x)
export function handHold(ph, skin = Z.skin2, o = {}) {
  const g = new THREE.Group(); const U = g.userData; const w = ph.userData.w, h = ph.userData.h, d = 0.05;
  const side = o.side ?? 1;
  const palm = sph(0.26, skin, { seg: 14 }); palm.scale.set(0.85, 1.15, 0.5); palm.position.set(side * (w / 2 + 0.16), -h * 0.18, -0.15); g.add(palm);
  // fingers behind the phone (tips peeking round the left edge)
  for (let f = 0; f < 4; f++) {
    const y = -h * 0.3 + f * 0.17;
    const fg = capsule(0.055, 0.26, skin, { seg: 8 }); fg.rotation.z = Math.PI / 2; fg.position.set(-w / 2 - 0.1 + f * 0.012, y, -0.045); g.add(fg);
    const tip = sph(0.058, skin, { seg: 8 }); tip.scale.set(1, 1, 0.72); tip.position.set(-w / 2 - 0.035, y, -0.02 + f * 0.004); g.add(tip);
    const nail = sph(0.036, '#efc8ac', { seg: 8 }); nail.scale.set(1, 1.05, 0.3); nail.position.set(-w / 2 - 0.03, y, 0.012); g.add(nail);
  }
  // thumb: from palm up along the right edge, tip on the glass
  const th = new THREE.Group(); th.position.set(side * (w / 2 + 0.12), -h * 0.2, 0.0); g.add(th);
  const t1 = capsule(0.062, 0.26, skin, { seg: 8 }); t1.position.set(-0.03, 0.16, 0.04); t1.rotation.z = 0.42; th.add(t1);
  const t2 = capsule(0.056, 0.18, skin, { seg: 8 }); t2.position.set(-0.2, 0.36, 0.075); t2.rotation.z = 1.05; th.add(t2);
  const tt = sph(0.066, skin, { seg: 10 }); tt.scale.set(1.15, 0.95, 0.62); tt.position.set(-0.35, 0.43, 0.085); th.add(tt);
  const nail = sph(0.04, '#efc8ac', { seg: 8 }); nail.scale.set(1.1, 1, 0.3); nail.position.set(-0.37, 0.445, 0.128); th.add(nail);
  // wrist / sleeve
  const wrist = capsule(0.15, 0.5, o.sleeve ?? '#2b6fb3', { tex: 'fabric', seg: 10 }); wrist.position.set(side * (w / 2 + 0.24), -h * 0.52, -0.12); wrist.rotation.z = side * 0.2; g.add(wrist);
  const cuff = cyl(0.17, 0.17, 0.11, 12, o.cuff ?? '#1f5a96', { tex: 'fabric' }); cuff.position.set(side * (w / 2 + 0.2), -h * 0.3, -0.1); cuff.rotation.z = side * 0.2; g.add(cuff);
  U.thumb = th; U.thumbTip = tt; U.palm = palm;
  return g;
}
