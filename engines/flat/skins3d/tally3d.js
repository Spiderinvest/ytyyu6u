// skins3d/tally3d.js — HistoryCaps' tally stick, told as one hero prop in a warm dark study:
// a hazel stick with knife-cut notches and a clean split down the middle, candlelight, wood grain,
// real three.js geometry, and one text idea at a time in the bottom safe area.
import * as THREE from 'three';
import { txt, fitSize, wrapText, clamp, rng, lerp, smooth } from '../draw2d.js';
import { glowSprite, softSprite } from './parlCore.js';

const P = { ink: '#241f19', cream: '#f6efdd', red: '#a8342a', gold: '#ffcf6b' };
const W = 1080, H = 1920;
const SLOT = { x: 92, w: 896, y: 1482, h: 112 };

// ---------------------------------------------------------------- procedural wood textures
const TEX = new Map();
function ctex(key, w, h, draw, opts = {}) {
  if (TEX.has(key)) return TEX.get(key);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = opts.wrapS ?? THREE.RepeatWrapping; t.wrapT = opts.wrapT ?? THREE.RepeatWrapping;
  t.repeat.set(opts.rx ?? 1, opts.ry ?? 1); t.anisotropy = 8;
  TEX.set(key, t); return t;
}

function grain(x, w, h, R, n, dark, light) {
  for (let i = 0; i < n; i++) {
    const y0 = R() * h, amp = 2 + R() * 6, k = 1 + Math.floor(R() * 3), ph = R() * 6.28;
    const dk = R() > 0.45;
    x.strokeStyle = dk ? `${dark}${(0.10 + R() * 0.22).toFixed(2)})` : `${light}${(0.05 + R() * 0.14).toFixed(2)})`;
    x.lineWidth = 0.6 + R() * 2.2;
    for (const off of [-w, 0, w]) {
      x.beginPath();
      for (let px = 0; px <= w; px += 16) {
        const yy = y0 + Math.sin((px / w) * Math.PI * 2 * k + ph + i) * amp;
        px === 0 ? x.moveTo(px + off, yy) : x.lineTo(px + off, yy);
      }
      x.stroke();
    }
  }
}

function hazelOuterTex() {
  return ctex('hazelOuter', 1024, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7c5128'); g.addColorStop(0.45, '#966531'); g.addColorStop(1, '#774c26');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const R = rng(4411);
    for (let i = 0; i < 26; i++) { const y = R() * h, hh = 4 + R() * 22; x.fillStyle = R() > 0.5 ? `rgba(60,34,12,${(0.05 + R() * 0.08).toFixed(2)})` : `rgba(255,214,160,${(0.04 + R() * 0.06).toFixed(2)})`; x.fillRect(0, y, w, hh); }
    grain(x, w, h, R, 90, 'rgba(58,32,12,', 'rgba(255,214,160,');
    for (let r = 3; r < 26; r += 4) { x.strokeStyle = `rgba(52,28,10,${(0.24 - r * 0.006).toFixed(3)})`; x.lineWidth = 1.6; x.beginPath(); x.ellipse(w * 0.22, h * 0.62, r * 1.8, r * 0.9, 0, 0, 7); x.stroke(); }
    x.fillStyle = 'rgba(40,22,8,0.5)'; x.beginPath(); x.ellipse(w * 0.22, h * 0.62, 3.5, 2.2, 0, 0, 7); x.fill();
  }, { rx: 0.16, ry: 1.0 });
}
function hazelSplitTex() {
  return ctex('hazelSplit', 1024, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d9b684'); g.addColorStop(0.42, '#efd6a6'); g.addColorStop(0.52, '#e2c18d'); g.addColorStop(1, '#d2ac7a');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const R = rng(4411);
    for (let i = 0; i < 26; i++) { const y = R() * h, hh = 4 + R() * 22; x.fillStyle = R() > 0.5 ? `rgba(120,78,36,${(0.05 + R() * 0.10).toFixed(2)})` : `rgba(255,240,210,${(0.05 + R() * 0.08).toFixed(2)})`; x.fillRect(0, y, w, hh); }
    grain(x, w, h, R, 90, 'rgba(128,82,36,', 'rgba(255,244,220,');
    x.strokeStyle = 'rgba(110,66,28,0.5)'; x.lineWidth = 3;
    for (const off of [-w, 0, w]) { x.beginPath(); for (let px = 0; px <= w; px += 16) { const yy = h * 0.5 + Math.sin((px / w) * Math.PI * 2 * 2) * 5; px === 0 ? x.moveTo(px + off, yy) : x.lineTo(px + off, yy); } x.stroke(); }
    const R2 = rng(733);
    for (let i = 0; i < 16; i++) { const px = R2() * w, py = h * 0.5 + (R2() - 0.5) * 10; x.strokeStyle = 'rgba(96,58,24,0.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 18 + R2() * 40, py + (R2() - 0.5) * 26); x.stroke(); }
    for (let r = 3; r < 24; r += 4) { x.strokeStyle = `rgba(110,68,30,${(0.30 - r * 0.008).toFixed(3)})`; x.lineWidth = 1.6; x.beginPath(); x.ellipse(w * 0.22, h * 0.62, r * 1.8, r * 0.9, 0, 0, 7); x.stroke(); }
  }, { rx: 0.16, ry: 1.0 });
}
function hazelEdgeTex() {
  return ctex('hazelEdge', 512, 512, (x, w, h) => {
    x.fillStyle = '#c49a63'; x.fillRect(0, 0, w, h);
    const R = rng(8821);
    for (let i = 0; i < 70; i++) {
      const y = R() * h, dk = R() > 0.5;
      x.strokeStyle = dk ? `rgba(110,70,32,${(0.1 + R() * 0.2).toFixed(2)})` : `rgba(255,232,190,${(0.06 + R() * 0.14).toFixed(2)})`;
      x.lineWidth = 0.7 + R() * 2.4;
      for (const off of [-h, 0, h]) {
        x.beginPath();
        for (let px = 0; px <= w; px += 20) { const yy = y + off + Math.sin(px / w * Math.PI * 2 * (1 + (i % 3)) + i) * 3; px === 0 ? x.moveTo(px, yy) : x.lineTo(px, yy); }
        x.stroke();
      }
    }
  }, { rx: 1, ry: 1 });
}
function walnutTex() {
  return ctex('walnut', 1024, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c1b11'); g.addColorStop(0.5, '#3a2416'); g.addColorStop(1, '#27170f');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const R = rng(1207);
    for (let i = 0; i < 40; i++) { const y = R() * h, hh = 6 + R() * 26; x.fillStyle = R() > 0.5 ? `rgba(10,5,2,${(0.05 + R() * 0.10).toFixed(2)})` : `rgba(180,120,70,${(0.03 + R() * 0.06).toFixed(2)})`; x.fillRect(0, y, w, hh); }
    grain(x, w, h, R, 110, 'rgba(8,4,2,', 'rgba(200,140,85,');
    for (let i = 0; i < 3; i++) { x.fillStyle = 'rgba(6,3,1,0.7)'; x.fillRect(0, h * (0.33 + i * 0.335) - 2, w, 4); x.fillStyle = 'rgba(255,190,120,0.05)'; x.fillRect(0, h * (0.33 + i * 0.335) + 2, w, 3); }
  }, { rx: 2, ry: 2 });
}
function panelTex() {
  return ctex('panel', 512, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1e130c'); g.addColorStop(0.5, '#2a1a11'); g.addColorStop(1, '#1a100a');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const R = rng(551);
    for (let i = 0; i < 50; i++) { const px = R() * w; x.strokeStyle = R() > 0.5 ? `rgba(8,4,2,${(0.1 + R() * 0.15).toFixed(2)})` : `rgba(160,100,60,${(0.03 + R() * 0.06).toFixed(2)})`; x.lineWidth = 1 + R() * 3; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + (R() - 0.5) * 20, h); x.stroke(); }
  }, { rx: 3, ry: 2 });
}
function chestTex() {
  return ctex('chestWood', 1024, 512, (x, w, h) => {
    x.fillStyle = '#5c3d25'; x.fillRect(0, 0, w, h);
    const R = rng(3119);
    grain(x, w, h, R, 80, 'rgba(16,8,3,', 'rgba(205,145,90,');
    for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(6,3,1,0.6)'; x.fillRect(0, i * h / 5, w, 5); }
  }, { rx: 1, ry: 1 });
}

let _mats = null;
function mats() {
  if (_mats) return _mats;
  _mats = {
    outer: new THREE.MeshStandardMaterial({ map: hazelOuterTex(), roughness: 0.56, metalness: 0.0 }),
    split: new THREE.MeshStandardMaterial({ map: hazelSplitTex(), roughness: 0.82, metalness: 0.0 }),
    edge: new THREE.MeshStandardMaterial({ map: hazelEdgeTex(), roughness: 0.70, metalness: 0.0 }),
    walnut: new THREE.MeshStandardMaterial({ map: walnutTex(), roughness: 0.5, metalness: 0.0 }),
    panel: new THREE.MeshStandardMaterial({ map: panelTex(), roughness: 0.8, metalness: 0.0 }),
    batten: new THREE.MeshStandardMaterial({ color: new THREE.Color('#150d08'), roughness: 0.75 }),
    chest: new THREE.MeshStandardMaterial({ map: chestTex(), roughness: 0.7 }),
    chestDark: new THREE.MeshStandardMaterial({ color: new THREE.Color('#1b110a'), roughness: 0.85 }),
    iron: new THREE.MeshStandardMaterial({ color: new THREE.Color('#1c1918'), metalness: 0.75, roughness: 0.45 }),
    brass: new THREE.MeshStandardMaterial({ color: new THREE.Color('#b08a45'), metalness: 0.8, roughness: 0.34 }),
    wax: new THREE.MeshStandardMaterial({ color: new THREE.Color('#e6cf9f'), roughness: 0.55 }),
    steel: new THREE.MeshStandardMaterial({ color: new THREE.Color('#cfc9bb'), metalness: 0.85, roughness: 0.3 }),
    handle: new THREE.MeshStandardMaterial({ color: new THREE.Color('#4b2e1b'), roughness: 0.55 }),
    skin: new THREE.MeshStandardMaterial({ color: new THREE.Color('#d2a37c'), roughness: 0.62 }),
    wool: new THREE.MeshStandardMaterial({ color: new THREE.Color('#3a2c22'), roughness: 0.95 }),
    wool2: new THREE.MeshStandardMaterial({ color: new THREE.Color('#33303c'), roughness: 0.95 }),
    linen: new THREE.MeshStandardMaterial({ color: new THREE.Color('#d9cfba'), roughness: 0.9 }),
    shave: new THREE.MeshStandardMaterial({ color: new THREE.Color('#e8cf9f'), roughness: 0.8 }),
    water: new THREE.MeshStandardMaterial({ color: new THREE.Color('#bcd6e6'), roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.82 }),
  };
  return _mats;
}

// ---------------------------------------------------------------- the hero stick
const NOTCHES = [
  { x: -2.30, w: 0.32, d: 0.22 },
  { x: -1.70, w: 0.48, d: 0.36 },
  { x: -0.88, w: 0.98, d: 0.66 },   // the big notch
  { x: 0.14, w: 0.42, d: 0.32 },
  { x: 0.86, w: 0.66, d: 0.50 },
  { x: 1.70, w: 0.32, d: 0.22 },
  { x: 2.20, w: 0.54, d: 0.42 },
];
const SL = 6.0, SH = 0.95, SD = 0.45;

function stickShape() {
  const s = new THREE.Shape(), L2 = SL / 2;
  s.moveTo(-L2, SH * 0.44);
  s.quadraticCurveTo(-L2, 0.03, -L2 + 0.18, 0.03);
  s.bezierCurveTo(-1.6, 0.09, -0.8, -0.01, 0.1, 0.035);
  s.bezierCurveTo(1.0, 0.075, 1.9, 0.0, L2 - 0.18, 0.04);
  s.quadraticCurveTo(L2, 0.04, L2, SH * 0.46);
  s.lineTo(L2 - 0.02, SH - 0.02);
  const ns = [...NOTCHES].sort((a, b) => b.x - a.x);
  for (const n of ns) {
    const hw = n.w / 2;
    s.lineTo(n.x + hw, SH);
    s.lineTo(n.x + n.w * 0.035, SH - n.d);
    s.lineTo(n.x - n.w * 0.035, SH - n.d * 0.96);
    s.lineTo(n.x - hw, SH);
  }
  s.lineTo(-L2 + 0.02, SH - 0.02);
  s.lineTo(-L2, SH * 0.44);
  s.closePath();
  return s;
}

// split the extruded profile into 3 material groups: outer face, side walls, and the split face
function remap(geo, frontIsSplit) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
  const buckets = [[], [], []];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), ab = new THREE.Vector3(), ac = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    ab.subVectors(b, a); ac.subVectors(c, a); nn.crossVectors(ab, ac).normalize();
    let mi = 1;
    if (Math.abs(nn.z) > 0.55) mi = (nn.z > 0) === frontIsSplit ? 2 : 0;
    for (let k = 0; k < 3; k++) buckets[mi].push(i + k);
  }
  const P2 = [], N2 = [], U2 = [], groups = []; let start = 0;
  [0, 1, 2].forEach((mi) => {
    const idx = buckets[mi];
    for (const i of idx) {
      P2.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (nor) N2.push(nor.getX(i), nor.getY(i), nor.getZ(i));
      if (uv) U2.push(uv.getX(i), uv.getY(i));
    }
    groups.push({ start, count: idx.length, materialIndex: mi }); start += idx.length;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3));
  if (nor) out.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3));
  if (uv) out.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2));
  if (!nor) out.computeVertexNormals();
  for (const gr of groups) out.addGroup(gr.start, gr.count, gr.materialIndex);
  return out;
}

function makeStick() {
  const M = mats();
  const raw = new THREE.ExtrudeGeometry(stickShape(), { depth: SD - 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 2, curveSegments: 3 });
  raw.translate(0, 0, 0.025); // z in [0, SD]
  const geoF = remap(raw, false), geoB = remap(raw, true);
  const G = new THREE.Group();
  const F = new THREE.Group(); F.add(new THREE.Mesh(geoF, [M.outer, M.edge, M.split])); G.add(F);
  const B = new THREE.Group(); const mB = new THREE.Mesh(geoB, [M.outer, M.edge, M.split]); mB.position.z = -SD; B.add(mB); G.add(B);
  G.userData = { F, B };
  return G;
}

// closed pose of a half in stick-local space: bottom edge rests on the desk (y = 0)
const CLOSED_Y = -0.015;
function poseClosed(h) { h.position.set(0, CLOSED_Y, 0); h.quaternion.identity(); }
// split-face-up poses (y): the two halves facing each other across a gap
const RX_P = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
const RX_N = RX_P.clone().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
const UP_Y = SD + 0.005;
function poseCheck(F, B, gap) {
  F.position.set(0, UP_Y, -(SH + gap / 2)); F.quaternion.copy(RX_P);
  B.position.set(0, UP_Y, +(SH + gap / 2)); B.quaternion.copy(RX_N);
}

// ---------------------------------------------------------------- props
function bx(w, h, d, m, x, y, z, parent) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; }
function cy(rt, rb, h, seg, m, x, y, z, parent) { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); parent.add(o); return o; }

let _shadowTex = null;
function shadowTex() {
  if (_shadowTex) return _shadowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.45, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _shadowTex = new THREE.CanvasTexture(cv); return _shadowTex;
}
function contactShadow(world, x, z, w, d, opacity = 0.5, y = 0.008) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.set(x, y, z); world.add(m); return m;
}

function makeKnife() {
  const M = mats(); const g = new THREE.Group(); // origin at the blade tip, blade up +Y
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(0.06, 0.05, 0.13, 0.16); s.lineTo(0.19, 0.6); s.lineTo(0.21, 0.95); s.lineTo(0.0, 0.95); s.closePath();
  const bg = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 4 });
  bg.translate(-0.1, 0, -0.017);
  g.add(new THREE.Mesh(bg, M.steel));
  cy(0.085, 0.1, 0.95, 12, M.handle, 0, 1.425, 0, g);
  cy(0.1, 0.1, 0.08, 12, M.brass, 0, 0.99, 0, g);
  const pm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), M.brass); pm.scale.y = 0.6; pm.position.y = 1.93; g.add(pm);
  return g;
}

function makeGripHand() {
  // origin at the grip axis (knife handle along Y), arm extends along +X
  const M = mats(); const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.052, 5, 9, Math.PI * 1.35), M.skin);
    f.rotation.x = Math.PI / 2; f.rotation.y = -0.5; f.position.set(0.02, 0.22 - i * 0.14, 0);
    g.add(f);
  }
  bx(0.42, 0.52, 0.26, M.skin, 0.2, -0.01, -0.02, g);
  const th = cy(0.062, 0.07, 0.36, 8, M.skin, 0.11, 0.25, 0.1, g); th.rotation.z = 1.05; th.rotation.y = -0.4;
  const wr = cy(0.17, 0.17, 0.34, 10, M.skin, 0.48, -0.03, 0, g); wr.rotation.z = Math.PI / 2;
  const cf = cy(0.2, 0.2, 0.14, 10, M.linen, 0.68, -0.03, 0, g); cf.rotation.z = Math.PI / 2;
  const sl = cy(0.245, 0.27, 2.9, 12, M.wool2, 2.2, -0.1, 0.05, g); sl.rotation.z = Math.PI / 2 - 0.06;
  return g;
}
function makeCarver() {
  const g = new THREE.Group();
  g.add(makeKnife());
  const hand = makeGripHand(); hand.position.set(0, 1.38, 0); g.add(hand);
  g.rotation.z = -0.12;
  return g;
}

function makePickHand() {
  // origin at the palm centre, palm down, fingers toward -X, arm along +X
  const M = mats(); const g = new THREE.Group();
  bx(0.62, 0.17, 0.74, M.skin, 0.26, 0, 0, g);
  for (let i = 0; i < 4; i++) {
    const z = -0.27 + i * 0.18;
    const f1 = bx(0.3, 0.12, 0.14, M.skin, -0.16, -0.04, z, g); f1.rotation.z = -0.4;
    const f2 = bx(0.24, 0.11, 0.13, M.skin, -0.36, -0.2, z, g); f2.rotation.z = -1.05;
  }
  const th = bx(0.34, 0.12, 0.14, M.skin, 0.1, -0.08, 0.42, g); th.rotation.y = 0.55; th.rotation.z = -0.25;
  const wr = cy(0.17, 0.17, 0.34, 10, M.skin, 0.68, 0.01, 0, g); wr.rotation.z = Math.PI / 2;
  const cf = cy(0.2, 0.2, 0.14, 10, M.linen, 0.88, 0.01, 0, g); cf.rotation.z = Math.PI / 2;
  const sl = cy(0.245, 0.27, 2.9, 12, M.wool, 2.4, 0.04, 0, g); sl.rotation.z = Math.PI / 2 - 0.05;
  return g;
}

function makeChest() {
  const M = mats(); const g = new THREE.Group();
  const Wc = 6.5, Hc = 1.9, Dc = 2.3, t = 0.14;
  bx(Wc, 0.12, Dc, M.chestDark, 0, 0.12, 0, g);
  bx(Wc, Hc, t, M.chest, 0, 0.1 + Hc / 2, Dc / 2 - t / 2, g);
  bx(Wc, Hc, t, M.chest, 0, 0.1 + Hc / 2, -Dc / 2 + t / 2, g);
  bx(t, Hc, Dc, M.chest, -Wc / 2 + t / 2, 0.1 + Hc / 2, 0, g);
  bx(t, Hc, Dc, M.chest, Wc / 2 - t / 2, 0.1 + Hc / 2, 0, g);
  bx(Wc + 0.12, 0.12, Dc + 0.12, M.chestDark, 0, 0.05, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(0.42, 0.16, 0.42, M.chestDark, sx * (Wc / 2 - 0.3), 0.02, sz * (Dc / 2 - 0.3), g);
  for (const x of [-2.1, 0, 2.1]) {
    bx(0.2, Hc + 0.06, 0.05, M.iron, x, 0.1 + Hc / 2, Dc / 2 + 0.02, g);
    bx(0.2, Hc + 0.06, 0.05, M.iron, x, 0.1 + Hc / 2, -Dc / 2 - 0.02, g);
    for (let j = 0; j < 4; j++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.iron); st.position.set(x, 0.35 + j * 0.45, Dc / 2 + 0.055); g.add(st); }
  }
  for (const sx of [-1, 1]) bx(0.05, 0.2, Dc + 0.06, M.iron, sx * (Wc / 2 + 0.02), 0.1 + Hc - 0.18, 0, g);
  bx(0.42, 0.4, 0.07, M.brass, 0, 0.1 + Hc - 0.28, Dc / 2 + 0.04, g);
  const key = bx(0.06, 0.14, 0.03, M.iron, 0, 0.1 + Hc - 0.3, Dc / 2 + 0.085, g); key.rotation.z = 0.02;
  const lid = new THREE.Group(); lid.position.set(0, 0.1 + Hc, -Dc / 2 + 0.05); g.add(lid);
  bx(Wc + 0.1, 0.22, Dc + 0.06, M.chest, 0, 0.11, Dc / 2 - 0.02, lid);
  bx(Wc + 0.1, 0.18, Dc * 0.62, M.chest, 0, 0.28, Dc / 2 - 0.02, lid);
  for (const x of [-2.1, 0, 2.1]) { bx(0.2, 0.46, 0.05, M.iron, x, 0.2, Dc - 0.01, lid); bx(0.2, 0.46, 0.05, M.iron, x, 0.2, 0.02, lid); bx(0.2, 0.05, Dc + 0.08, M.iron, x, 0.42, Dc / 2 - 0.02, lid); }
  bx(0.2, 0.28, 0.05, M.iron, 0, 0.02, Dc + 0.0, lid);
  g.userData = { lid, Wc, Hc, Dc };
  return g;
}

function makeFlame(x, y, z, parent) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.34, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a1e'), transparent: true, opacity: 0.92, toneMapped: false, fog: false, depthWrite: false }));
  outer.position.y = 0.17; g.add(outer);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.21, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe7a6'), toneMapped: false, fog: false }));
  core.position.y = 0.1; g.add(core);
  const glow = glowSprite('#ff9a3c', 2.2, 0.42); glow.position.y = 0.16; g.add(glow);
  const light = new THREE.PointLight(new THREE.Color('#ffb066'), 24, 22, 1.75); light.position.set(0, 0.22, 0); g.add(light);
  g.userData = { outer, core, glow, light, baseY: y };
  return g;
}
function animFlame(g, t) {
  if (!g) return; const u = g.userData;
  const f = 1 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 17.7 + 1.1);
  u.outer.scale.set(0.94 + 0.05 * Math.sin(t * 9.1), f, 0.94 + 0.05 * Math.cos(t * 8.3));
  u.outer.rotation.z = 0.07 * Math.sin(t * 5.3) + 0.03 * Math.sin(t * 12.1);
  u.core.scale.set(1, 0.96 + 0.08 * Math.sin(t * 12.7 + 0.4), 1);
  u.light.intensity = 24 * (1 + 0.07 * Math.sin(t * 10.9) + 0.05 * Math.sin(t * 16.3 + 0.7));
  u.glow.material.opacity = 0.4 + 0.05 * Math.sin(t * 8.9);
}

function addCandle(c, x = 2.55, z = -2.05, h = 1.55) {
  const M = mats(); const { world } = c;
  cy(0.66, 0.54, 0.1, 24, M.brass, x, 0.05, z, world);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.045, 6, 24), M.brass); rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.1, z); world.add(rim);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16, Math.PI), M.brass); ring.rotation.x = Math.PI / 2; ring.rotation.z = -1.2; ring.position.set(x + 0.72, 0.08, z + 0.1); world.add(ring);
  cy(0.2, 0.235, h, 18, M.wax, x, 0.1 + h / 2, z, world);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 8), M.wax); top.scale.set(1.06, 0.24, 1.06); top.position.set(x, 0.1 + h, z); world.add(top);
  for (const [dx, dz, dl] of [[0.19, 0.08, 0.34], [-0.16, 0.14, 0.22], [0.06, -0.2, 0.28]]) { const d = cy(0.045, 0.028, dl, 8, M.wax, x + dx, 0.1 + h - dl / 2 + 0.02, z + dz, world); d.rotation.z = dx * 0.9; d.rotation.x = -dz * 0.9; }
  const wick = cy(0.012, 0.014, 0.12, 6, new THREE.MeshStandardMaterial({ color: new THREE.Color('#231710'), roughness: 0.9 }), x, 0.1 + h + 0.08, z, world);
  const flame = makeFlame(x, 0.1 + h + 0.13, z, world);
  return { flame, light: flame.userData.light, pos: new THREE.Vector3(x, 0.1 + h + 0.35, z) };
}

function addDesk(c) {
  const M = mats(); const { world } = c;
  const top = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 26), M.walnut); top.position.set(0, -0.3, 2.0); world.add(top);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(30.2, 0.1, 0.16), M.batten); edge.position.set(0, -0.06, 15.0); world.add(edge);
}
function addWall(c) {
  const M = mats(); const { world } = c;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(34, 14, 0.4), M.panel); wall.position.set(0, 6.2, -7.5); world.add(wall);
  for (let i = -6; i <= 6; i++) bx(0.24, 14, 0.14, M.batten, i * 2.55, 6.2, -7.24, world);
  bx(34, 0.22, 0.26, M.batten, 0, 3.4, -7.22, world);
  const shelf = bx(11, 0.16, 0.95, M.batten, -1.4, 3.95, -7.0, world);
  const R = rng(97);
  const cols = ['#3d1f18', '#2c2a20', '#4a2c1d', '#23262e', '#38251a'];
  let x = -5.6;
  for (let i = 0; i < 9; i++) {
    const bw = 0.34 + R() * 0.3, bh = 1.0 + R() * 0.35, bd = 0.7 + R() * 0.2;
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(cols[i % cols.length]), roughness: 0.8 });
    const bk = bx(bw, bh, bd, m, x + bw / 2, 4.03 + bh / 2, -7.05, world); bk.rotation.z = (R() - 0.5) * 0.08;
    bx(bw * 0.82, 0.04, 0.02, M.brass, x + bw / 2, 4.03 + bh * 0.72, -7.05 + bd / 2 + 0.01, world);
    x += bw + 0.06;
  }
  const bottle = cy(0.16, 0.2, 0.42, 10, M.iron, 1.2, 4.24, -7.0, world);
}

function study(c, { candle = [2.55, -2.05], on = true } = {}) {
  c.scene.background = new THREE.Color('#0b0705');
  c.scene.fog = new THREE.Fog(new THREE.Color('#0b0705'), 11, 36);
  addDesk(c); addWall(c);
  const cd = on ? addCandle(c, candle[0], candle[1]) : null;
  const fill = new THREE.PointLight(new THREE.Color('#ff9a56'), 5.5, 11, 2); fill.position.set(-2.8, 2.6, 3.8); c.world.add(fill);
  const dust = [];
  const R = rng(55);
  for (let i = 0; i < 16; i++) { const s = softSprite('#ffd9a0', 0.2, 0.16 + R() * 0.12); world3(c).add(s); dust.push({ s, x: -2 + R() * 5, y: 1.2 + R() * 2.6, z: -2.4 + R() * 3.4, ph: R() * 6.28, sp: 0.05 + R() * 0.08 }); }
  return { cd, fill, dust };
}
function world3(c) { return c.world; }
function animDust(dust, t) {
  if (!dust) return;
  for (const d of dust) {
    const yy = (d.y + t * d.sp) % 4.2 + 0.4;
    d.s.position.set(d.x + Math.sin(t * 0.35 + d.ph) * 0.25, yy, d.z + Math.cos(t * 0.28 + d.ph) * 0.2);
    d.s.material.opacity = 0.08 + 0.14 * Math.abs(Math.sin(t * 0.6 + d.ph));
  }
}

function cam(c, p, t, fov = 38) {
  c.camera.fov = fov; c.camera.updateProjectionMatrix();
  c.camera.position.set(p[0], p[1], p[2]); c.camera.lookAt(t[0], t[1], t[2]);
}
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- knife action helpers
function keyAt(keys, t) {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b[0]) { const k = smooth((t - a[0]) / Math.max(0.001, b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  }
  const l = keys[keys.length - 1]; return [l[1], l[2]];
}
function carveKeys(cuts, dur) {
  const keys = []; const x0 = cuts[0][1] + 0.85;
  keys.push([0, x0, SH + 0.52]);
  for (const [tc, xc, d] of cuts) {
    keys.push([Math.max(0, tc - 0.42), xc + 0.14, SH + 0.42]);
    keys.push([Math.max(0, tc - 0.07), xc, SH + 0.36]);
    keys.push([tc, xc, SH - d + 0.05]);
    keys.push([tc + 0.1, xc, SH - d + 0.05]);
    keys.push([tc + 0.36, xc + 0.14, SH + 0.46]);
  }
  const last = cuts[cuts.length - 1];
  keys.push([dur, last[1] + 0.34, SH + 0.6]);
  return keys;
}
function makeShavings(cuts, parent) {
  const M = mats(); const list = []; const R = rng(913);
  for (const [tc, xc, d] of cuts) {
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 5, 12, 3.4), M.shave); curl.visible = false; parent.add(curl);
    const chips = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.03, 0.05), M.shave); m.visible = false; parent.add(m);
      chips.push({ m, vx: (R() - 0.35) * 1.3, vy: 0.7 + R() * 1.1, vz: (R() - 0.5) * 0.9, rx: (R() - 0.5) * 12, rz: (R() - 0.5) * 12 });
    }
    list.push({ tc, xc, d, curl, chips });
  }
  return list;
}
function animShavings(list, t) {
  for (const c of list) {
    const s = t - c.tc;
    const on = s >= 0 && s <= 1.05;
    c.curl.visible = on;
    if (on) {
      const yy = SH - c.d * 0.5 + 0.05 + 1.15 * s - 1.25 * s * s;
      c.curl.position.set(c.xc + 0.2 + 0.34 * s, Math.max(0.05, yy), 0.06 + 0.1 * s);
      c.curl.rotation.set(s * 3.4, s * 1.7, s * 2.6);
      const sc = 1 - 0.5 * clamp((s - 0.6) / 0.45); c.curl.scale.setScalar(sc);
    }
    for (const ch of c.chips) {
      const cs = s;
      const co = cs >= 0 && cs <= 1.0;
      ch.m.visible = co;
      if (co) {
        const y = SH - c.d * 0.4 + 0.05 + ch.vy * cs - 2.3 * cs * cs;
        ch.m.position.set(c.xc + ch.vx * cs, Math.max(0.035, y), 0.05 + ch.vz * cs);
        ch.m.rotation.set(ch.rx * cs, 0, ch.rz * cs);
      }
    }
  }
}

// ---------------------------------------------------------------- the shots
const ARTS = {
  // 1. hook: the notched stick fills the frame
  macroStick(c) {
    const { world } = c; const st = study(c, { candle: [2.6, -2.2] });
    const G = makeStick(); G.rotation.y = 1.02; G.position.set(0, 0, 0.35); world.add(G);
    poseClosed(G.userData.F); poseClosed(G.userData.B);
    contactShadow(world, -0.35, 1.05, 3.6, 2.4, 0.55);
    world.userData = { kind: 'macroStick', st, G };
  },
  // 2. the long stick on the desk in candlelight
  wideSticks(c) {
    const { world } = c; const st = study(c, { candle: [1.95, -1.9] });
    const G = makeStick(); G.rotation.y = 1.12; G.position.set(0, 0, 0.45); world.add(G);
    poseClosed(G.userData.F); poseClosed(G.userData.B);
    contactShadow(world, 0, 0.8, 6.2, 3.4, 0.5);
    world.userData = { kind: 'wideSticks', st, G };
  },
  // 3. the clerk's knife cuts notches into the hazel
  carve(c) {
    const { world } = c; const p = c.p; const st = study(c, { candle: [2.5, -2.0] });
    const G = makeStick(); G.rotation.y = 0.95; G.position.set(0, 0, 0.35); world.add(G);
    poseClosed(G.userData.F); poseClosed(G.userData.B);
    const cuts = p.cuts || [[0.64, 1.70, 0.22], [1.55, 0.86, 0.50]];
    const carver = makeCarver(); G.add(carver);
    const shav = makeShavings(cuts, G);
    contactShadow(world, -0.1, 0.8, 5.6, 3.2, 0.5);
    world.userData = { kind: 'carve', st, G, carver, shav, keys: carveKeys(cuts, c.shot.t1 - c.shot.t0), cuts };
  },
  // 4. bigger notch, bigger sum
  bigNotch(c) {
    const { world } = c; const p = c.p; const st = study(c, { candle: [2.5, -2.0] });
    const G = makeStick(); G.rotation.y = 0.95; G.position.set(0, 0, 0.35); world.add(G);
    poseClosed(G.userData.F); poseClosed(G.userData.B);
    const cuts = p.cuts || [[0.45, -0.88, 0.66]];
    const carver = makeCarver(); G.add(carver);
    const shav = makeShavings(cuts, G);
    contactShadow(world, -0.1, 0.8, 5.6, 3.2, 0.5);
    world.userData = { kind: 'bigNotch', st, G, carver, shav, keys: carveKeys(cuts, c.shot.t1 - c.shot.t0), cuts };
  },
  // 5. he splits the stick down the middle
  split(c) {
    const { world } = c; const st = study(c, { candle: [2.4, -1.9] });
    const G = makeStick(); G.rotation.y = 1.1; G.position.set(0, 0, 0.35); world.add(G);
    const { F, B } = G.userData; poseClosed(F); poseClosed(B);
    contactShadow(world, 0.05, 0.85, 5.8, 3.4, 0.5);
    world.userData = { kind: 'split', st, G, F, B };
  },
  // 6. one half goes to the payer
  payer(c) {
    const { world } = c; const st = study(c, { candle: [2.5, -2.0] });
    const G = makeStick(); G.rotation.y = 1.05; G.position.set(0, 0, 0.2); world.add(G);
    const { F, B } = G.userData; poseClosed(B); B.position.set(0, CLOSED_Y, -0.55);
    F.position.set(0, UP_Y, 0.62); F.quaternion.copy(RX_P);
    const hand = makePickHand(); hand.rotation.y = 1.05; world.add(hand);
    contactShadow(world, 0, 0.6, 6.0, 3.6, 0.5);
    world.userData = { kind: 'payer', st, G, F, B, hand };
  },
  // 7. one half stays in the treasury
  treasury(c) {
    const { world } = c; const st = study(c, { candle: [2.45, -1.9] });
    const G = makeStick(); G.rotation.y = 1.05; G.position.set(0, 0, 0.6); world.add(G);
    const { F, B } = G.userData; F.visible = false; poseClosed(B);
    const chest = makeChest(); chest.position.set(-0.35, 0, -2.55); chest.rotation.y = 0.12; world.add(chest);
    const fill2 = new THREE.PointLight(new THREE.Color('#ffb070'), 11, 10, 1.8); fill2.position.set(-1.6, 2.6, -0.4); world.add(fill2);
    contactShadow(world, 0, 0.9, 6.0, 3.4, 0.5);
    world.userData = { kind: 'treasury', st, G, F, B, chest, fill2 };
  },
  // 8. the two halves apart, split faces up
  matchApart(c) {
    const { world } = c; const st = study(c, { candle: [1.9, -1.9] });
    const G = makeStick(); G.rotation.y = 1.42; G.position.set(0, 0, 0.15); world.add(G);
    const { F, B } = G.userData; poseCheck(F, B, 0.7);
    contactShadow(world, 0, 0.25, 4.4, 5.4, 0.5);
    world.userData = { kind: 'matchApart', st, G, F, B };
  },
  // 9. the two halves meet: notches line up, grain runs true
  matchJoin(c) {
    const { world } = c; const st = study(c, { candle: [1.9, -1.9] });
    const G = makeStick(); G.rotation.y = 1.42; G.position.set(0, 0, 0.15); world.add(G);
    const { F, B } = G.userData; poseCheck(F, B, 0.9);
    contactShadow(world, 0, 0.25, 4.4, 5.4, 0.5);
    world.userData = { kind: 'matchJoin', st, G, F, B };
  },
  // 10. tally (v.): to match
  tally(c) {
    const { world } = c; const st = study(c, { candle: [2.5, -2.0] });
    const G = makeStick(); G.rotation.y = 0.95; G.position.set(0, 0, 0.35); world.add(G);
    const { F, B } = G.userData; poseClosed(F); poseClosed(B);
    const knife = makeKnife(); knife.position.set(2.05, 0.1, 1.55); knife.rotation.set(0, 0.5, -1.45); world.add(knife);
    contactShadow(world, -0.1, 0.8, 5.6, 3.2, 0.5);
    world.userData = { kind: 'tally', st, G, F, B };
  },
  // 11. it needed no paper
  noPaper(c) {
    const { world } = c; const st = study(c, { candle: [2.7, -2.4] });
    const G = makeStick(); G.rotation.y = 1.1; G.position.set(0, 0, 0.55); world.add(G);
    const { F, B } = G.userData; poseClosed(F); poseClosed(B);
    contactShadow(world, 0, 0.9, 6.0, 3.4, 0.5);
    world.userData = { kind: 'noPaper', st, G, F, B };
  },
  // 12. survives water, rats and five hundred years in a chest
  chest(c) {
    const { world } = c; const st = study(c, { candle: [2.3, -1.5] });
    const chest = makeChest(); chest.position.set(0, 0, -0.4); chest.rotation.y = 1.1; world.add(chest);
    const G = makeStick(); G.position.set(0, 0.24, -0.4); G.rotation.y = 1.1; world.add(G);
    const { F, B } = G.userData; poseClosed(F); poseClosed(B);
    const G2 = makeStick(); G2.position.set(0, 0.42, -0.4); G2.rotation.y = 1.1; world.add(G2);
    poseClosed(G2.userData.F); poseClosed(G2.userData.B); G2.position.x -= 0.35; G2.position.z -= 0.85; G2.rotation.y = 1.16; G2.userData.B.visible = false;
    const G3 = makeStick(); G3.position.set(0, 0.36, -0.4); G3.rotation.y = 1.1; world.add(G3);
    poseClosed(G3.userData.F); poseClosed(G3.userData.B); G3.position.x += 0.55; G3.position.z += 0.55; G3.rotation.y = 1.04; G3.userData.F.visible = false;
    const drops = [];
    for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mats().water); d.visible = false; world.add(d); drops.push({ m: d, ph: i * 0.85 + 0.3, lx: -1.6 + i * 1.05 }); }
    world.userData = { kind: 'chest', st, chest, G, drops };
  },
  // 13. 1826: the end
  end1826(c) {
    const { world } = c; const st = study(c, { candle: [2.4, -2.0] });
    const G = makeStick(); G.rotation.y = 1.02; G.position.set(0, 0, 0.5); world.add(G);
    const { F, B } = G.userData; poseClosed(F); poseClosed(B);
    contactShadow(world, -0.05, 0.85, 5.8, 3.4, 0.52);
    world.userData = { kind: 'end1826', st, G, F, B };
  },
};

// ---------------------------------------------------------------- motion
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _id = new THREE.Quaternion();
const XAXIS = new THREE.Vector3(1, 0, 0);

function update(c) {
  const u = c.world.userData; if (!u || !u.kind) return;
  const t = c.t, k = c.k, e = smooth(k), lt = t - c.shot.t0;
  if (u.st) { animFlame(u.st.cd?.flame, t); animDust(u.st.dust, t); }
  switch (u.kind) {
    case 'macroStick':
      cam(c, L3([1.14, 1.26, 3.05], [0.9, 1.12, 2.74], smooth(k)), L3([-0.38, 0.5, 1.0], [-0.42, 0.52, 1.1], smooth(k)), 40);
      break;
    case 'wideSticks':
      cam(c, L3([0.38, 5.7, 10.4], [0.22, 5.35, 9.7], e), [0.05, 0.2, 0.45], 38);
      break;
    case 'carve': {
      const [x, y] = keyAt(u.keys, lt); u.carver.position.set(x, y, 0.03); animShavings(u.shav, lt);
      cam(c, L3([2.0, 2.15, 4.15], [1.8, 2.0, 3.85], e), [0.62, 0.82, -0.5], 40);
      break;
    }
    case 'bigNotch': {
      const [x, y] = keyAt(u.keys, lt); u.carver.position.set(x, y, 0.03); animShavings(u.shav, lt);
      cam(c, L3([0.55, 2.05, 4.7], [0.35, 1.9, 4.35], e), L3([-0.32, 0.8, 1.0], [-0.5, 0.72, 1.05], e), 40);
      break;
    }
    case 'split': {
      const k0 = smooth(clamp(lt / 1.55));
      u.F.position.set(0, lerp(CLOSED_Y, UP_Y, k0) + Math.sin(Math.PI * k0) * 0.3, lerp(0, 1.6, k0));
      u.F.quaternion.copy(_id).slerp(RX_P, k0);
      cam(c, L3([1.25, 5.1, 6.5], [1.1, 4.8, 6.1], e), [0.7, 0.2, 0.78], 40);
      break;
    }
    case 'payer': {
      const tLift = 1.15;
      const e2 = smooth(clamp((lt - 1.15) / 2.0));
      u.F.position.set(e2 * 5.6, UP_Y + e2 * 2.2, 0.62 + e2 * 0.6);
      u.F.quaternion.copy(RX_P).multiply(_q.setFromAxisAngle(XAXIS, e2 * 0.5));
      u.F.updateWorldMatrix(true, false);
      _v.set(0.8, 0.5, -0.06); u.F.localToWorld(_v); _v.y += 0.1;
      const eIn = smooth(clamp(lt / 0.72));
      u.hand.position.set(lerp(_v.x + 1.9, _v.x, eIn), lerp(_v.y + 1.5, _v.y, eIn), lerp(_v.z + 0.7, _v.z, eIn));
      u.hand.rotation.set(0, 1.05, -0.14 * e2);
      cam(c, L3([1.0, 3.45, 6.5], [0.9, 3.2, 6.0], e), [0.55, 0.55, 0.45], 38);
      break;
    }
    case 'treasury':
      cam(c, L3([0.5, 3.05, 6.9], [0.42, 2.85, 6.45], e), [-0.12, 0.95, -0.9], 38);
      break;
    case 'matchApart':
      cam(c, L3([0.15, 8.4, 8.8], [0.1, 8.1, 8.4], e), [0, 0.45, 0.05], 34);
      break;
    case 'matchJoin': {
      const k1 = smooth(clamp(lt / 0.9));
      const gap = lerp(0.9, 0.1, k1);
      poseCheck(u.F, u.B, gap);
      const k2 = smooth(clamp((lt - 1.55) / 1.65));
      if (k2 > 0) {
        const arc = Math.sin(Math.PI * k2) * 0.5;
        u.F.position.set(0, lerp(UP_Y, CLOSED_Y, k2) + arc, lerp(-(SH + gap / 2), 0, k2));
        u.F.quaternion.copy(RX_P).slerp(_id, k2);
        u.B.position.set(0, lerp(UP_Y, CLOSED_Y, k2) + arc, lerp(+(SH + gap / 2), 0, k2));
        u.B.quaternion.copy(RX_N).slerp(_id, k2);
      }
      const k3 = smooth(clamp((lt - 1.55) / 2.1));
      cam(c, L3([0.15, 8.4, 8.8], [0.42, 3.6, 5.7], k3), L3([0, 0.45, 0.05], [-0.05, 0.5, 0.55], k3), lerp(34, 38, k3));
      break;
    }
    case 'tally':
      cam(c, L3([0.98, 1.7, 4.05], [0.7, 1.52, 3.62], e), L3([-0.1, 0.55, 0.6], [-0.42, 0.52, 0.98], e), 38);
      break;
    case 'noPaper':
      cam(c, L3([1.18, 1.52, 5.15], [0.98, 1.36, 4.7], e), [-0.15, 0.52, 0.75], 34);
      break;
    case 'chest': {
      const open = smooth(clamp(lt / 1.3));
      u.chest.userData.lid.rotation.x = lerp(0.08, -1.92, open);
      for (const d of u.drops) {
        const cyc = ((t + d.ph) % 1.5) / 1.5;
        const y = lerp(3.7, 1.18, cyc);
        const wx = 0.4536 * d.lx, wz = -0.4 - 0.8912 * d.lx;
        d.m.position.set(wx, y, wz); d.m.visible = cyc < 0.88;
        d.m.scale.set(0.85, 0.85 + cyc * 1.6, 0.85);
      }
      cam(c, L3([0.6, 9.9, 8.4], [0.5, 9.5, 7.9], e), [0.0, 0.6, -0.1], 34);
      break;
    }
    case 'end1826': {
      cam(c, L3([0.56, 2.75, 5.75], [0.3, 2.12, 4.5], smooth(k)), [-0.12, 0.55, 0.8], 38);
      if (u.st?.cd) { const dim = 1 - 0.35 * smooth(clamp((t - 44.3) / 2.4)); u.st.cd.light.intensity *= dim; u.st.cd.flame.userData.glow.material.opacity *= dim; }
      break;
    }
  }
}

// ---------------------------------------------------------------- type
function plate(ctx, x, y, w, h, r = 8) {
  ctx.save(); ctx.fillStyle = 'rgba(14,9,6,0.8)'; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  ctx.fill(); ctx.restore();
}
function drawOpen(ctx, a) {
  ctx.save(); ctx.globalAlpha = a;
  const lines = ['ENGLAND.', 'MONEY.', 'WOOD.'];
  const s = 100, lh = 110, y0 = 1352;
  plate(ctx, 212, 1326, 656, 372, 12);
  lines.forEach((l, i) => txt(ctx, l, 540, y0 + i * lh, { f: 'Anton', s, c: '#f9f4e8', a: 'center', b: 'top', track: 2 }));
  ctx.restore();
}
function drawNote(ctx, str, a) {
  if (!str) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '500 35px Oswald'; ctx.letterSpacing = '1px';
  const tw = ctx.measureText(str).width, x = 86, y = 1622, h = 56, w = tw + 42;
  plate(ctx, x, y, w, h, 6);
  ctx.fillStyle = P.gold; ctx.fillRect(x + 14, y + 15, 4, h - 30);
  txt(ctx, str, x + 28, y + h / 2 + 2, { f: 'Oswald', s: 35, c: P.cream, weight: '500', b: 'middle', track: 1 });
  ctx.restore();
}
function drawTag(ctx, str, a, small) {
  ctx.save(); ctx.globalAlpha = a;
  const base = small ? 40 : 62, h = small ? 70 : 106, y = small ? 1538 : 1494;
  ctx.font = `600 ${base}px Oswald`; ctx.letterSpacing = '1px';
  const tw = ctx.measureText(str).width;
  const w = Math.min(SLOT.w, tw + (small ? 70 : 108)), x = 540 - w / 2;
  plate(ctx, x, y, w, h, 8);
  if (!small) { ctx.fillStyle = P.red; ctx.fillRect(x + 24, y + 22, 5, h - 44); }
  const s = Math.min(base, fitSize(ctx, str, w - (small ? 54 : 104), base, 'Oswald', '600'));
  txt(ctx, str, 540 + (small ? 0 : 6), y + h / 2 + 2, { f: 'Oswald', s, c: small ? P.gold : P.cream, a: 'center', b: 'middle', weight: '600', track: 1 });
  ctx.restore();
}
function drawComment(ctx, c, str) {
  const last = c.S.beats[c.S.beats.length - 1];
  const start = last.end + 0.42, dt = c.t - start; if (dt <= 0) return;
  const a = Math.min(clamp(dt / 0.3), clamp((c.S.dur - c.t) / 0.26)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const x = 130, y = 1366, w = 820, h = 192;
  ctx.fillStyle = 'rgba(246,239,221,0.97)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.red; ctx.fillRect(x, y, w, 6);
  ctx.strokeStyle = 'rgba(36,31,25,0.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.75, y + 6.75, w - 1.5, h - 7.5);
  txt(ctx, 'YOUR VIEW', x + 30, y + 44, { f: 'Oswald', s: 26, c: P.red, weight: '600', track: 4 });
  const lines = wrapText(ctx, str, w - 64, 40, 'Oswald', '500');
  lines.forEach((l, i) => txt(ctx, l, x + 30, y + 86 + i * 48, { f: 'Oswald', s: 40, c: P.ink, weight: '500', b: 'top' }));
  ctx.restore();
}
function wordLine(ctx, words, active, s, cx, baseY) {
  ctx.font = `600 ${s}px Oswald`; ctx.letterSpacing = '1px';
  const full = words.map((w) => w.word).join(' ');
  const total = ctx.measureText(full).width;
  let x = cx - total / 2;
  for (const w of words) {
    txt(ctx, w.word, x, baseY, { f: 'Oswald', s, c: w === words[active] ? P.gold : 'rgba(246,239,221,0.66)', weight: '600', track: 1 });
    ctx.font = `600 ${s}px Oswald`; ctx.letterSpacing = '1px';
    x += ctx.measureText(w.word + ' ').width;
  }
  return total;
}
function drawKaraoke(ctx, c) {
  const ws = c.b.words; if (!ws.length) return;
  const lastEnd = c.S.beats[c.S.beats.length - 1].end;
  const a = c.t > lastEnd ? clamp(1 - (c.t - lastEnd) / 0.3) : 1;
  if (a <= 0) return;
  let ai = 0; for (let i = 0; i < ws.length; i++) if (c.t >= ws[i].start - 0.02) ai = i;
  const per = c.S.script.captionWords ?? 5, gi = Math.floor(ai / per), from = gi * per, to = Math.min(ws.length, from + per);
  const words = ws.slice(from, to), active = ai - from; if (!words.length) return;
  const str = words.map((w) => w.word).join(' ');
  ctx.save(); ctx.globalAlpha = a;
  const s = fitSize(ctx, str, SLOT.w - 76, 60, 'Oswald', '600');
  if (s >= 44 || words.length < 3) {
    ctx.font = `600 ${s}px Oswald`; ctx.letterSpacing = '1px';
    const tw = ctx.measureText(str).width, w = Math.min(SLOT.w, tw + 72), x = 540 - w / 2, y = 1490, h = 104;
    plate(ctx, x, y, w, h, 8);
    wordLine(ctx, words, active, s, 540, y + h / 2 + 2);
  } else {
    const mid = Math.ceil(words.length / 2);
    const ln = [words.slice(0, mid), words.slice(mid)];
    const sizes = ln.map((g) => fitSize(ctx, g.map((w) => w.word).join(' '), SLOT.w - 76, 58, 'Oswald', '600'));
    const widths = ln.map((g, i) => { ctx.font = `600 ${sizes[i]}px Oswald`; ctx.letterSpacing = '1px'; return ctx.measureText(g.map((w) => w.word).join(' ')).width; });
    const maxS = Math.max(...sizes), lh = maxS * 0.98 + 6, h = 34 + lh * 2, w = Math.min(SLOT.w, Math.max(...widths) + 72), x = 540 - w / 2, y = 1486;
    plate(ctx, x, y, w, h, 8);
    ln.forEach((g, i) => { const act = active >= (i ? mid : 0) && active < (i ? words.length : mid) ? active - (i ? mid : 0) : -1; wordLine(ctx, g, act, sizes[i], 540, y + 19 + lh * i + lh * 0.5 + 2); });
  }
  ctx.restore();
}

export default {
  name: 'tally3d',
  init({ THREE: T, scene }) {
    scene.background = new T.Color('#0b0705');
    const hemi = new T.HemisphereLight(new T.Color('#ffd9a8'), new T.Color('#140b07'), 0.32); scene.add(hemi);
    const key = new T.DirectionalLight(new T.Color('#ffdcb4'), 0.5); key.position.set(-5, 8, 5); scene.add(key);
    const rim = new T.DirectionalLight(new T.Color('#6d84b0'), 0.4); rim.position.set(6, 4, -7); scene.add(rim);
  },
  build(c) {
    c.world.userData = {};
    const art = ARTS[c.shot.art]; if (art) art(c);
  },
  update(c) {
    if (!c.world.userData.kind) return;
    update(c);
  },
  overlay(ctx, c) {
    if (c.S.script.noText) return;   // clean stills for the thumbnail and cover
    ctx.save();
    const botG = ctx.createLinearGradient(0, 1280, 0, H);
    botG.addColorStop(0, 'rgba(8,5,3,0)'); botG.addColorStop(1, 'rgba(8,5,3,0.66)');
    ctx.fillStyle = botG; ctx.fillRect(0, 1280, W, H - 1280);
    ctx.restore();
    const t = c.t, b = c.beat, sh = c.shot, p = c.p;
    const last = c.S.beats[c.S.beats.length - 1];
    const commentStart = last.end + 0.42;
    if (p.comment && t >= commentStart) { drawComment(ctx, c, p.comment); return; }
    if (p.tagStyle === 'open') {
      const t0 = b.start, t1 = b.stop - 0.06;
      if (t >= t0 && t <= t1) { drawOpen(ctx, Math.min(clamp((t - t0) / 0.25), clamp((t1 - t) / 0.25))); return; }
    }
    if (p.cards && p.cards.length) {
      const dt = t - b.start;
      const i = dt < 1.02 ? 0 : (dt < 2.08 ? 1 : -1);
      if (i >= 0) {
        const t0 = b.start + i * 1.02, t1 = t0 + 1.02;
        const a = Math.min(clamp((t - t0) / 0.14), clamp((t1 - t) / 0.16));
        if (a > 0) { drawTag(ctx, p.cards[i], a, false); return; }
      }
    }
    if (p.tag && p.tagStyle !== 'open') {
      const small = p.tagStyle === 'small';
      const t0 = sh.t0 + 0.04, t1 = Math.min(sh.t1 - 0.08, t0 + (small ? 2.3 : 2.15));
      if (t >= t0 && t <= t1) { const a = Math.min(clamp((t - t0) / 0.22), clamp((t1 - t) / 0.26)); if (a > 0) { drawTag(ctx, p.tag, a, small); return; } }
    }
    if (p.noteAt != null && t >= p.noteAt && t <= b.stop - 0.05) {
      const a = Math.min(clamp((t - p.noteAt) / 0.3), clamp((b.stop - 0.05 - t) / 0.3));
      if (a > 0) drawNote(ctx, p.note, a);
    }
    drawKaraoke(ctx, c);
  },
  frame(ctx) {
    ctx.save();
    const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.4, W / 2, H * 0.5, H * 0.86);
    g.addColorStop(0, 'rgba(8,4,2,0)'); g.addColorStop(1, 'rgba(8,4,2,0.26)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
};
