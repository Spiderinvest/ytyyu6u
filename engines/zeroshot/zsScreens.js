// zsScreens.js — the phone screens: a normal feed, a lifestyle video, a profile with a link in bio,
// a link hub and an adult-content age gate. All drawn on canvas; no real logos, no real creators,
// no explicit imagery. Fictional apps only ("Pulse" feed, "Linkboard" hub).
import { Z, rr, setFont, clamp, lerp, ease, rng } from './zsKit.js';

export function glyph(x, k, cx, cy, s, color) {
  x.save(); x.translate(cx, cy); x.fillStyle = color; x.strokeStyle = color; x.lineWidth = s * 0.11; x.lineCap = 'round'; x.lineJoin = 'round';
  const f = (a, b, w, h, r = 0) => { rr(x, -s * a, -s * b, s * w, s * h, r); x.fill(); };
  if (k === 'heart') { x.beginPath(); x.moveTo(0, s * 0.36); x.bezierCurveTo(-s * 0.56, -s * 0.02, -s * 0.4, -s * 0.46, 0, -s * 0.16); x.bezierCurveTo(s * 0.4, -s * 0.46, s * 0.56, -s * 0.02, 0, s * 0.36); x.closePath(); x.fill(); }
  else if (k === 'heartline') { x.beginPath(); x.moveTo(0, s * 0.36); x.bezierCurveTo(-s * 0.56, -s * 0.02, -s * 0.4, -s * 0.46, 0, -s * 0.16); x.bezierCurveTo(s * 0.4, -s * 0.46, s * 0.56, -s * 0.02, 0, s * 0.36); x.closePath(); x.stroke(); }
  else if (k === 'comment') { rr(x, -s * 0.42, -s * 0.36, s * 0.84, s * 0.6, s * 0.18); x.fill(); x.beginPath(); x.moveTo(-s * 0.2, s * 0.2); x.lineTo(s * 0.04, s * 0.2); x.lineTo(-s * 0.22, s * 0.44); x.closePath(); x.fill(); }
  else if (k === 'share') { x.beginPath(); x.moveTo(-s * 0.4, s * 0.3); x.quadraticCurveTo(-s * 0.3, -s * 0.16, s * 0.14, -s * 0.14); x.lineTo(s * 0.14, -s * 0.36); x.lineTo(s * 0.46, -s * 0.04); x.lineTo(s * 0.14, s * 0.28); x.lineTo(s * 0.14, s * 0.08); x.quadraticCurveTo(-s * 0.16, s * 0.06, -s * 0.4, s * 0.3); x.closePath(); x.fill(); }
  else if (k === 'link') { x.beginPath(); x.arc(-s * 0.18, 0, s * 0.2, Math.PI * 0.3, Math.PI * 1.7); x.stroke(); x.beginPath(); x.arc(s * 0.18, 0, s * 0.2, Math.PI * 1.3, Math.PI * 2.7); x.stroke(); x.beginPath(); x.moveTo(-s * 0.14, 0); x.lineTo(s * 0.14, 0); x.stroke(); }
  else if (k === 'play') { x.beginPath(); x.moveTo(-s * 0.22, -s * 0.32); x.lineTo(s * 0.36, 0); x.lineTo(-s * 0.22, s * 0.32); x.closePath(); x.fill(); }
  else if (k === 'home') { x.beginPath(); x.moveTo(0, -s * 0.38); x.lineTo(s * 0.42, -s * 0.02); x.lineTo(s * 0.3, -s * 0.02); x.lineTo(s * 0.3, s * 0.36); x.lineTo(-s * 0.3, s * 0.36); x.lineTo(-s * 0.3, -s * 0.02); x.lineTo(-s * 0.42, -s * 0.02); x.closePath(); x.fill(); }
  else if (k === 'search') { x.beginPath(); x.arc(-s * 0.06, -s * 0.06, s * 0.26, 0, 7); x.stroke(); x.beginPath(); x.moveTo(s * 0.14, s * 0.14); x.lineTo(s * 0.4, s * 0.4); x.stroke(); }
  else if (k === 'plus') { f(0.07, 0.36, 0.14, 0.72, 0.03); f(0.36, 0.07, 0.72, 0.14, 0.03); }
  else if (k === 'inbox') { rr(x, -s * 0.4, -s * 0.32, s * 0.8, s * 0.64, s * 0.1); x.stroke(); x.beginPath(); x.moveTo(-s * 0.4, -s * 0.05); x.lineTo(-s * 0.12, s * 0.1); x.lineTo(s * 0.12, s * 0.1); x.lineTo(s * 0.4, -s * 0.05); x.stroke(); }
  else if (k === 'user') { x.beginPath(); x.arc(0, -s * 0.16, s * 0.2, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, s * 0.34, s * 0.36, s * 0.28, 0, Math.PI, 0); x.fill(); }
  else if (k === 'game') { rr(x, -s * 0.44, -s * 0.24, s * 0.88, s * 0.5, s * 0.22); x.fill(); x.fillStyle = '#121a2b'; f(0.22, 0.04, 0.2, 0.08, 0.02); f(0.28, 0.12, 0.08, 0.24, 0.02); x.beginPath(); x.arc(s * 0.2, -s * 0.1, s * 0.055, 0, 7); x.arc(s * 0.3, s * 0.06, s * 0.055, 0, 7); x.fill(); }
  else if (k === 'music') { x.beginPath(); x.ellipse(-s * 0.18, s * 0.26, s * 0.15, s * 0.11, -0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(s * 0.24, s * 0.18, s * 0.15, s * 0.11, -0.3, 0, 7); x.fill(); f(-0.1, 0.3, 0.09, 0.56, 0.02); f(0.32, 0.22, 0.09, 0.56, 0.02); }
  else if (k === 'lock') { f(-0.26, -0.06, 0.52, 0.42, 0.06); x.beginPath(); x.arc(0, -0.06, s * 0.2, Math.PI, 0); x.stroke(); }
  else if (k === 'arrow') { x.beginPath(); x.moveTo(-s * 0.3, 0); x.lineTo(s * 0.28, 0); x.stroke(); x.beginPath(); x.moveTo(s * 0.08, -s * 0.2); x.lineTo(s * 0.3, 0); x.lineTo(s * 0.08, s * 0.2); x.stroke(); }
  else if (k === 'check') { x.beginPath(); x.moveTo(-s * 0.3, s * 0.02); x.lineTo(-s * 0.08, s * 0.24); x.lineTo(s * 0.32, -s * 0.22); x.stroke(); }
  x.restore();
}

function card(x, X, Y, W, H, o) {
  x.save(); rr(x, X, Y, W, H, 22); x.clip();
  const R = rng(o.seed ?? 1);
  const g = x.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, o.c1); g.addColorStop(1, o.c2); x.fillStyle = g; x.fillRect(X, Y, W, H);
  x.globalAlpha = 0.22; for (let i = 0; i < 5; i++) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(X + R() * W, Y + R() * H, 40 + R() * 90, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  if (o.art) o.art(x, X, Y, W, H);
  // bottom title strip
  const lg = x.createLinearGradient(0, Y + H * 0.55, 0, Y + H); lg.addColorStop(0, 'rgba(4,8,16,0)'); lg.addColorStop(1, 'rgba(4,8,16,0.86)'); x.fillStyle = lg; x.fillRect(X, Y + H * 0.5, W, H * 0.5);
  x.fillStyle = '#ffffff'; setFont(x, 700, 28); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText(o.title, X + 22, Y + H - 46);
  x.fillStyle = 'rgba(255,255,255,0.72)'; setFont(x, 500, 21); x.fillText(o.sub, X + 22, Y + H - 18);
  glyph(x, 'heart', X + W - 104, Y + H - 32, 17, '#ff5d73'); x.fillStyle = 'rgba(255,255,255,0.85)'; setFont(x, 600, 20); x.fillText(o.likes, X + W - 80, Y + H - 25);
  // play badge
  x.fillStyle = 'rgba(4,8,16,0.55)'; x.beginPath(); x.arc(X + W / 2, Y + H * 0.44, 34, 0, 7); x.fill(); glyph(x, 'play', X + W / 2 + 3, Y + H * 0.44, 30, '#ffffff');
  x.restore();
}

// ---- illustrated thumbnails (hand-made vector scenes) ----
const artLaugh = (x, X, Y, W, H) => { const cx = X + W / 2, cy = Y + H * 0.44, r = 52; x.fillStyle = '#ffd166'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = '#1a2433'; x.beginPath(); x.arc(cx - 18, cy - 12, 7, 0, 7); x.arc(cx + 18, cy - 12, 7, 0, 7); x.fill(); x.beginPath(); x.arc(cx, cy + 6, 28, 0.1, Math.PI - 0.1); x.lineWidth = 8; x.strokeStyle = '#1a2433'; x.stroke(); x.fillStyle = '#ff8fa3'; x.beginPath(); x.arc(cx - 34, cy + 6, 8, 0, 7); x.arc(cx + 34, cy + 6, 8, 0, 7); x.fill(); };
const artGame = (x, X, Y, W, H) => { glyph(x, 'game', X + W / 2, Y + H * 0.44, 96, '#b69cff'); for (let i = 0; i < 3; i++) { x.fillStyle = '#7ef0ff'; rr(x, X + 28 + i * 34, Y + 22, 22, 8, 3); x.fill(); } };
const artFood = (x, X, Y, W, H) => { x.fillStyle = '#ffe2b8'; x.beginPath(); x.ellipse(X + W / 2, Y + H * 0.46, 70, 42, 0, 0, Math.PI); x.fill(); x.fillStyle = '#ff8a3c'; x.beginPath(); x.ellipse(X + W / 2, Y + H * 0.44, 62, 20, 0, 0, 7); x.fill(); x.strokeStyle = '#ffe2b8'; x.lineWidth = 6; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(X + W / 2 + i * 22, Y + H * 0.44); x.bezierCurveTo(X + W / 2 + i * 22 + 16, Y + H * 0.3, X + W / 2 + i * 22 - 16, Y + H * 0.24, X + W / 2 + i * 22 + 6, Y + H * 0.12); x.stroke(); } };
const artSkate = (x, X, Y, W, H) => { x.fillStyle = '#eaf6ff'; rr(x, X + W / 2 - 58, Y + H * 0.44, 116, 16, 8); x.fill(); x.fillStyle = '#1b2c44'; x.beginPath(); x.arc(X + W / 2 - 34, Y + H * 0.44 + 24, 11, 0, 7); x.arc(X + W / 2 + 34, Y + H * 0.44 + 24, 11, 0, 7); x.fill(); };
const artDance = (x, X, Y, W, H) => { x.fillStyle = '#ffd6e8'; x.beginPath(); x.ellipse(X + W / 2, Y + H * 0.44, 34, 48, 0.3, 0, 7); x.fill(); glyph(x, 'music', X + 46, Y + 34, 26, '#ffffff'); };

// ---- the lifestyle video: a woman in a red dress dancing in front of an orange sports car ----
export function drawLifestyle(x, X, Y, W, H, zoom = 1, t = 0, compact = false) {
  x.save(); rr(x, X, Y, W, H, compact ? 22 : 0); x.clip();
  // sunset sky + pool + palm silhouettes
  const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, '#2b2f6e'); g.addColorStop(0.34, '#b1447a'); g.addColorStop(0.56, '#f0794b'); g.addColorStop(0.72, '#ffc36b'); g.addColorStop(1, '#2a1c36'); x.fillStyle = g; x.fillRect(X, Y, W, H);
  const cx = X + W / 2, cy = Y + H * 0.52;
  x.save(); x.translate(cx, cy); x.scale(zoom, zoom); x.translate(-W / 2, -H / 2);
  // sun
  x.fillStyle = 'rgba(255,226,150,0.95)'; x.beginPath(); x.arc(W / 2, H * 0.5, 150, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,170,90,0.5)'; x.beginPath(); x.arc(W / 2, H * 0.5, 220, 0, 7); x.fill();
  // palms
  for (const s of [-1, 1]) { x.strokeStyle = '#1a1328'; x.lineWidth = 11; x.lineCap = 'round'; const bx = W / 2 + s * W * 0.46; x.beginPath(); x.moveTo(bx, H * 0.64); x.quadraticCurveTo(bx - s * 14, H * 0.36, bx - s * 4, H * 0.16); x.stroke(); for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.95 + i * 0.38; x.beginPath(); x.moveTo(bx - s * 4, H * 0.17); x.quadraticCurveTo(bx - s * 4 + Math.cos(a) * 54, H * 0.17 + Math.sin(a) * 46 - 16, bx - s * 4 + Math.cos(a) * 104, H * 0.17 + Math.sin(a) * 76 + 10); x.lineWidth = 9; x.stroke(); } }
  // horizon road / pool strip
  x.fillStyle = '#251733'; x.fillRect(0, H * 0.64, W, H * 0.36);
  x.fillStyle = 'rgba(120,210,240,0.35)'; x.fillRect(0, H * 0.72, W, 10);
  const gy = H * 0.66;
  // --- orange sports car (side view, low wedge) ---
  const carX = W / 2 - 150, carY = gy - 34, cw = 340, ch = 104;
  x.fillStyle = 'rgba(8,6,16,0.45)'; x.beginPath(); x.ellipse(carX + cw / 2, gy + 54, cw * 0.52, 16, 0, 0, 7); x.fill();
  x.fillStyle = '#ff7a1a'; x.beginPath();
  x.moveTo(carX + 8, carY + ch * 0.78); x.lineTo(carX + 26, carY + ch * 0.46); x.lineTo(carX + 104, carY + ch * 0.38); x.lineTo(carX + 150, carY + ch * 0.06); x.lineTo(carX + 236, carY + ch * 0.04); x.lineTo(carX + 288, carY + ch * 0.4); x.lineTo(carX + cw - 6, carY + ch * 0.5); x.lineTo(carX + cw, carY + ch * 0.78); x.closePath(); x.fill();
  x.fillStyle = '#ffb04d'; x.beginPath(); x.moveTo(carX + 32, carY + ch * 0.5); x.lineTo(carX + 106, carY + ch * 0.42); x.lineTo(carX + 150, carY + ch * 0.48); x.lineTo(carX + 30, carY + ch * 0.58); x.closePath(); x.fill();
  x.fillStyle = '#14324a'; x.beginPath(); x.moveTo(carX + 160, carY + ch * 0.14); x.lineTo(carX + 228, carY + ch * 0.12); x.lineTo(carX + 262, carY + ch * 0.38); x.lineTo(carX + 168, carY + ch * 0.42); x.closePath(); x.fill();
  x.fillStyle = '#ffe9b8'; x.beginPath(); x.moveTo(carX + 8, carY + ch * 0.62); x.lineTo(carX + 34, carY + ch * 0.56); x.lineTo(carX + 34, carY + ch * 0.68); x.lineTo(carX + 8, carY + ch * 0.72); x.closePath(); x.fill();
  for (const wx of [96, 262]) { x.fillStyle = '#12101c'; x.beginPath(); x.arc(carX + wx, carY + ch * 0.86, 34, 0, 7); x.fill(); x.fillStyle = '#c9d6e2'; x.beginPath(); x.arc(carX + wx, carY + ch * 0.86, 18, 0, 7); x.fill(); x.fillStyle = '#3a4658'; x.beginPath(); x.arc(carX + wx, carY + ch * 0.86, 7, 0, 7); x.fill(); }
  // --- the dancer: stylised, modest red dress, sway to the music ---
  const sw = Math.sin(t * 2.4) * 0.5;
  x.save(); x.translate(W / 2 + 118, gy + 46); x.rotate(sw * 0.06);
  const sk = '#e8b08c', dress = '#d62f3f', dressD = '#a81f30', hairC = '#241317';
  // legs
  x.strokeStyle = sk; x.lineWidth = 15; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-12, -8); x.lineTo(-20 + sw * 8, 44); x.stroke(); x.beginPath(); x.moveTo(12, -8); x.lineTo(18 - sw * 8, 44); x.stroke();
  x.fillStyle = '#f2e6da'; rr(x, -34 + sw * 8, 40, 28, 12, 6); x.fill(); rr(x, 6 - sw * 8, 40, 28, 12, 6); x.fill();
  // dress
  x.fillStyle = dress; x.beginPath(); x.moveTo(-20, -128); x.lineTo(20, -128); x.lineTo(30, -58); x.lineTo(56 + sw * 10, 2); x.lineTo(-56 + sw * 10, 2); x.lineTo(-30, -58); x.closePath(); x.fill();
  x.fillStyle = dressD; x.beginPath(); x.moveTo(-6, -120); x.lineTo(4, -120); x.lineTo(18 + sw * 6, 0); x.lineTo(2 + sw * 6, 0); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.moveTo(-22, -110); x.lineTo(-8, -110); x.lineTo(-16 + sw * 6, 0); x.lineTo(-44 + sw * 8, 0); x.closePath(); x.fill();
  // arms: one up, one out (dancing)
  x.strokeStyle = sk; x.lineWidth = 13;
  x.beginPath(); x.moveTo(-20, -124); x.quadraticCurveTo(-60 + sw * 14, -170, -40 + sw * 22, -214); x.stroke();
  x.beginPath(); x.moveTo(20, -124); x.quadraticCurveTo(64, -118, 86 - sw * 8, -150); x.stroke();
  // neck + head
  x.fillStyle = sk; x.fillRect(-8, -146, 16, 22);
  x.beginPath(); x.arc(0, -166, 24, 0, 7); x.fill();
  x.fillStyle = hairC; x.beginPath(); x.arc(0, -172, 26, Math.PI * 0.95, Math.PI * 2.05); x.lineTo(26, -160); x.quadraticCurveTo(34, -136, 22, -130); x.lineTo(20, -158); x.closePath(); x.fill();
  x.beginPath(); x.arc(-22, -186, 13, 0, 7); x.fill(); // bun
  x.fillStyle = '#2a1a1a'; x.beginPath(); x.arc(-9, -166, 2.6, 0, 7); x.arc(9, -166, 2.6, 0, 7); x.fill();
  x.strokeStyle = '#b0303c'; x.lineWidth = 3; x.beginPath(); x.arc(0, -158, 8, 0.15, Math.PI - 0.15); x.stroke();
  x.restore();
  // sparkles
  const R = rng(77); for (let i = 0; i < 16; i++) { const px = R() * W, py = R() * H * 0.6, a = 0.35 + 0.35 * Math.sin(t * 3 + i); x.fillStyle = `rgba(255,240,190,${a})`; x.beginPath(); x.arc(px, py, 2 + (i % 3), 0, 7); x.fill(); }
  x.restore(); x.restore();
}

// ---------------------------------------------------------------- screen kinds
function statusBar(x, W, t) {
  x.fillStyle = '#050b14'; x.fillRect(0, 0, W, 44);
  x.fillStyle = '#cfe0ee'; setFont(x, 600, 22); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('20:41', 28, 23);
  for (let i = 0; i < 4; i++) x.fillRect(W - 108 + i * 9, 28 - i * 5, 6, 8 + i * 5);
  rr(x, W - 58, 13, 34, 18, 4); x.fill(); x.fillStyle = '#050b14'; x.fillRect(W - 55, 16, 24 * (0.55 + 0.25 * Math.sin(t * 0.4)), 12);
}
function appBar(x, W, title = 'Pulse', tabs = ['For You', 'Following'], active = 0) {
  x.fillStyle = '#081324'; x.fillRect(0, 44, W, 78);
  x.fillStyle = Z.cyan; x.beginPath(); x.arc(46, 84, 13, 0, 7); x.fill(); x.fillStyle = '#e9f4fb'; setFont(x, 800, 30); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(title, 68, 85);
  glyph(x, 'search', W - 42, 84, 26, '#9fb6cb');
  if (tabs) { setFont(x, 700, 23); x.textAlign = 'center'; tabs.forEach((tb, i) => { x.fillStyle = i === active ? '#eaf3fa' : '#6d859c'; x.fillText(tb, W / 2 - 78 + i * 156, 150); if (i === active) { x.fillStyle = Z.cyan; rr(x, W / 2 - 78 - 34, 166, 68, 5, 3); x.fill(); } }); }
}
function bottomNav(x, W, H) {
  x.fillStyle = '#081324'; x.fillRect(0, H - 84, W, 84); x.fillStyle = 'rgba(255,255,255,0.07)'; x.fillRect(0, H - 84, W, 2);
  [['home', 0], ['search', 1], ['plus', 2], ['inbox', 3], ['user', 4]].forEach(([k, i]) => { const cx = W * (0.1 + i * 0.2), cy = H - 42; if (k === 'plus') { x.fillStyle = Z.cyan; rr(x, cx - 32, cy - 20, 64, 40, 12); x.fill(); glyph(x, k, cx, cy, 17, '#05101c'); } else glyph(x, k, cx, cy, 24, i === 0 ? '#eaf3fa' : '#6d859c'); });
}

function drawFeed(x, W, H, t, k) {
  x.fillStyle = '#060d18'; x.fillRect(0, 0, W, H); statusBar(x, W, t); appBar(x, W);
  const cards = [
    { title: 'Try not to laugh', sub: 'Funny • 0:14', likes: '18K', c1: '#0f8f9c', c2: '#0a4d7a', art: artLaugh, seed: 3 },
    { title: 'Clutch ranked match', sub: 'Gaming • 1:42', likes: '42K', c1: '#4b3bb0', c2: '#1b1a63', art: artGame, seed: 9 },
    { title: 'Laughing at my own joke', sub: 'Funny • 0:21', likes: '9.2K', c1: '#d9662e', c2: '#7a2c52', art: artLaugh, seed: 5 },
    { title: 'Speedrun world record', sub: 'Gaming • 3:05', likes: '76K', c1: '#0c6f84', c2: '#102a56', art: artGame, seed: 11 },
    { title: '10 second snack', sub: 'Food • 0:10', likes: '12K', c1: '#c98a22', c2: '#6a2a2c', art: artFood, seed: 7 },
    { title: 'Skate park wipeout', sub: 'Funny • 0:18', likes: '31K', c1: '#2a8fb0', c2: '#123a62', art: artSkate, seed: 13 },
  ];
  const cardH = 340, gap = 18, total = cards.length * (cardH + gap);
  const off = (t * 150) % total;
  x.save(); x.beginPath(); x.rect(0, 174, W, H - 174 - 84); x.clip();
  for (let n = -1; n < 3; n++) {
    cards.forEach((cd, i) => {
      const y = 190 + i * (cardH + gap) - off + n * total; if (y > H - 60 || y + cardH < 160) return;
      card(x, 20, y, W - 40, cardH, cd);
    });
  }
  x.restore(); bottomNav(x, W, H);
}

function drawVideo(x, W, H, t, mode, k) {
  drawLifestyle(x, 0, 0, W, H, mode === 'car' ? 1.22 + 0.06 * k : 1.03 + 0.04 * k, t, false);
  if (mode === 'clean') { return; }
  // soft top and bottom gradients for UI legibility
  let g = x.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, 'rgba(4,8,16,0.6)'); g.addColorStop(1, 'rgba(4,8,16,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 150);
  g = x.createLinearGradient(0, H - 330, 0, H); g.addColorStop(0, 'rgba(4,8,16,0)'); g.addColorStop(1, 'rgba(4,8,16,0.82)'); x.fillStyle = g; x.fillRect(0, H - 330, W, 330);
  statusBar(x, W, t);
  x.fillStyle = '#eaf3fa'; setFont(x, 700, 24); x.textAlign = 'center'; x.fillText('For You', W / 2 - 62, 96); x.fillStyle = '#8aa2b8'; x.fillText('Following', W / 2 + 72, 96);
  x.fillStyle = Z.cyan; rr(x, W / 2 - 96, 112, 68, 5, 3); x.fill();
  // right rail
  const rx = W - 58, liked = mode === 'like' || mode === 'lifestyle' || mode === 'car' || mode === 'clean';
  let ry = H * 0.44;
  x.fillStyle = '#e8f1f8'; x.beginPath(); x.arc(rx, ry, 36, 0, 7); x.fill(); x.fillStyle = '#c48d6c'; x.beginPath(); x.arc(rx, ry - 6, 16, 0, 7); x.fill(); x.fillStyle = '#3a2418'; x.beginPath(); x.arc(rx, ry - 12, 18, Math.PI * 0.95, Math.PI * 2.05); x.fill();
  x.fillStyle = Z.red; x.beginPath(); x.arc(rx, ry + 36, 15, 0, 7); x.fill(); glyph(x, 'plus', rx, ry + 36, 11, '#ffffff');
  ry += 118; const hs = liked ? 36 + (mode === 'like' ? 8 * Math.max(0, 1 - k * 2.2) : 0) : 34;
  glyph(x, liked ? 'heart' : 'heartline', rx, ry, hs, liked ? '#ff4d6a' : '#eaf3fa');
  x.fillStyle = '#eaf3fa'; setFont(x, 600, 21); x.textAlign = 'center'; x.fillText(liked ? '24.1K' : '23.9K', rx, ry + 40);
  glyph(x, 'comment', rx, ry + 88, 32, '#eaf3fa'); x.fillText('1,204', rx, ry + 128);
  glyph(x, 'share', rx, ry + 176, 32, '#eaf3fa'); x.fillText('Share', rx, ry + 216);
  // creator pill + caption
  x.textAlign = 'left'; x.fillStyle = 'rgba(4,8,16,0.5)'; rr(x, 26, H - 190, 200, 48, 24); x.fill(); x.fillStyle = '#eaf3fa'; setFont(x, 700, 25); x.fillText('Lifestyle creator', 44, H - 158);
  setFont(x, 500, 24); x.fillStyle = 'rgba(234,243,250,0.92)'; x.fillText('Evening drive', 30, H - 112);
  glyph(x, 'music', 40, H - 76, 18, '#8ee9fa'); x.fillStyle = 'rgba(234,243,250,0.8)'; setFont(x, 500, 21); x.fillText('original sound — Lifestyle creator', 60, H - 68);
  // progress bar
  x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(0, H - 6, W, 6); x.fillStyle = Z.cyan; x.fillRect(0, H - 6, W * clamp(0.15 + 0.4 * k), 6);
  if (mode === 'lifestyle') { const chips = [['plane', 'travel'], ['star', 'glow'], ['heart', 'daily']]; chips.forEach(([ic, lb], i) => { const a = ease(clamp(k * 3 - i * 0.6)); if (a <= 0) return; x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(6,14,26,0.82)'; rr(x, 28, 150 + i * 62 - 10 * (1 - a), 150, 50, 25); x.fill(); glyph(x, ic, 56, 175 + i * 62 - 10 * (1 - a), 22, Z.cyan); x.fillStyle = '#eaf3fa'; setFont(x, 600, 22); x.fillText(lb, 80, 182 + i * 62 - 10 * (1 - a)); x.restore(); }); }
}

function avatar(x, cx, cy, r) {
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip();
  const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#2a8fb0'); g.addColorStop(1, '#6a3b8f'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  x.fillStyle = '#e8b08c'; x.beginPath(); x.arc(cx, cy - r * 0.1, r * 0.42, 0, 7); x.fill();
  x.fillStyle = '#241317'; x.beginPath(); x.arc(cx, cy - r * 0.24, r * 0.46, Math.PI * 0.95, Math.PI * 2.05); x.lineTo(cx + r * 0.46, cy - r * 0.02); x.lineTo(cx + r * 0.34, cy - r * 0.2); x.closePath(); x.fill();
  x.beginPath(); x.arc(cx - r * 0.36, cy - r * 0.5, r * 0.2, 0, 7); x.fill();
  x.fillStyle = '#d62f3f'; x.beginPath(); x.ellipse(cx, cy + r * 0.86, r * 0.72, r * 0.5, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#2a1a1a'; x.beginPath(); x.arc(cx - r * 0.14, cy - r * 0.08, r * 0.045, 0, 7); x.arc(cx + r * 0.14, cy - r * 0.08, r * 0.045, 0, 7); x.fill();
  x.restore();
}

function ripple(x, cx, cy, a) { if (a <= 0 || a >= 1) return; x.save(); x.strokeStyle = `rgba(142,233,250,${1 - a})`; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, 20 + a * 70, 0, 7); x.stroke(); x.fillStyle = `rgba(142,233,250,${0.5 * (1 - a)})`; x.beginPath(); x.arc(cx, cy, 22, 0, 7); x.fill(); x.restore(); }

function drawProfile(x, W, H, t, mode, k) {
  x.fillStyle = '#060d18'; x.fillRect(0, 0, W, H); statusBar(x, W, t);
  const g = x.createLinearGradient(0, 44, 0, 300); g.addColorStop(0, '#123a5c'); g.addColorStop(1, '#0a1830'); x.fillStyle = g; x.fillRect(0, 44, W, 256);
  x.fillStyle = '#eaf3fa'; setFont(x, 700, 25); x.textAlign = 'left'; x.fillText('Profile', 28, 92); glyph(x, 'dots', W - 44, 84, 26, '#9fb6cb');
  avatar(x, 104, 220, 62); x.strokeStyle = Z.cyan; x.lineWidth = 5; x.beginPath(); x.arc(104, 220, 66, 0, 7); x.stroke();
  x.fillStyle = '#eaf3fa'; setFont(x, 700, 27); x.fillText('Lifestyle creator', 186, 212); x.fillStyle = '#8aa2b8'; setFont(x, 500, 21); x.fillText('Daily videos • cars • travel', 186, 244);
  // stats
  let sx = 40; [['128', 'posts'], ['24.6K', 'followers'], ['312', 'following']].forEach(([a, b]) => { x.fillStyle = '#eaf3fa'; setFont(x, 700, 27); x.fillText(a, sx, 340); x.fillStyle = '#8aa2b8'; setFont(x, 500, 20); x.fillText(b, sx, 366); sx += 150; });
  // follow button
  const following = mode !== 'clean';
  const bx = 28, by = 396, bw = W - 56, bh = 66;
  x.fillStyle = following ? 'rgba(39,211,242,0.12)' : Z.cyan; rr(x, bx, by, bw, bh, 14); x.fill();
  x.strokeStyle = Z.cyan; x.lineWidth = 3; rr(x, bx, by, bw, bh, 14); x.stroke();
  x.fillStyle = following ? Z.cyan : '#05101c'; setFont(x, 800, 27); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(following ? 'Following' : 'Follow', W / 2, by + bh / 2 + 1);
  // bio
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#d7e4ef'; setFont(x, 500, 24); x.fillText('Everyday style, fast cars and travel.', 30, 520); x.fillText('New video every day.', 30, 554);
  // link chip - the link in her bio
  const lx = 28, ly = 600, lw = W - 56, lh = 92; const pulse = mode === 'pulse' ? 0.5 + 0.5 * Math.sin(t * 6) : 0; const tapped = mode === 'tap';
  x.fillStyle = tapped ? 'rgba(39,211,242,0.34)' : `rgba(39,211,242,${0.1 + 0.16 * pulse})`; rr(x, lx, ly, lw, lh, 16); x.fill();
  x.strokeStyle = Z.cyan; x.lineWidth = 3 + pulse * 2 + (tapped ? 3 : 0); rr(x, lx, ly, lw, lh, 16); x.stroke();
  x.fillStyle = Z.cyan; x.beginPath(); x.arc(lx + 48, ly + lh / 2, 26, 0, 7); x.fill(); glyph(x, 'link', lx + 48, ly + lh / 2, 26, '#05101c');
  x.fillStyle = '#eaf3fa'; setFont(x, 700, 26); x.fillText('Link in bio', lx + 88, ly + 42); x.fillStyle = '#8ee9fa'; setFont(x, 500, 21); x.fillText('Tap to open', lx + 88, ly + 72);
  glyph(x, 'arrow', lx + lw - 40, ly + lh / 2, 24, Z.cyan);
  if (tapped) { ripple(x, lx + lw / 2, ly + lh / 2, clamp(k * 1.6)); x.fillStyle = 'rgba(142,233,250,0.9)'; x.beginPath(); x.arc(lx + lw - 60, ly + lh - 14, 26, 0, 7); x.fill(); }
  // post grid
  const th = [[artLaugh, '#0f8f9c', '#0a4d7a'], [artDance, '#c94f8a', '#4a2466'], [artFood, '#c98a22', '#6a2a2c'], [artSkate, '#2a8fb0', '#123a62'], [artGame, '#4b3bb0', '#1b1a63'], [artDance, '#d9662e', '#7a2c52']];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const i = r * 3 + c, X = 20 + c * (W - 40 + 12) / 3, Y = 720 + r * (th[i][1] ? ((W - 40 - 24) / 3 + 12) : 0), sz = (W - 40 - 24) / 3; card(x, X, Y, sz, sz + 30, { title: '', sub: '', likes: '', c1: th[i][1], c2: th[i][2], art: th[i][0], seed: 20 + i }); }
  bottomNav(x, W, H);
}

function drawHub(x, W, H, t, mode, k) {
  x.fillStyle = '#07101c'; x.fillRect(0, 0, W, H); statusBar(x, W, t);
  x.fillStyle = '#0b1a2e'; x.fillRect(0, 44, W, 70); x.fillStyle = Z.cyan; x.beginPath(); x.arc(52, 80, 9, 0, 7); x.fill(); x.fillStyle = '#eaf3fa'; setFont(x, 800, 26); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('Linkboard', 70, 81);
  const items = [
    { lb: 'New video', sub: 'Watch the latest', ic: 'play', c: '#27d3f2' },
    { lb: 'Exclusive content', sub: 'Subscribers only', ic: 'lock', c: '#f0a43a' },
    { lb: 'Another account', sub: 'Behind-the-scenes', ic: 'user', c: '#8ee9fa' },
    { lb: 'More links', sub: 'All my pages', ic: 'link', c: '#8aa2b8' },
  ];
  if (mode === 'branch1') items[2].on = true; else if (mode === 'branch2') items[1].on = true; else if (mode === 'tap') items[1].on = true;
  avatar(x, W / 2, 196, 54); x.fillStyle = '#eaf3fa'; setFont(x, 700, 25); x.textAlign = 'center'; x.fillText('Lifestyle creator', W / 2, 280); x.fillStyle = '#8aa2b8'; setFont(x, 500, 21); x.fillText('All my links in one place', W / 2, 312);
  const startY = 360, hgt = 128, gap = 20;
  items.forEach((it, i) => {
    const appear = mode === 'load' ? clamp(k * 3.2 - i * 0.35) : 1; if (appear <= 0) return;
    const y = startY + i * (hgt + gap) + (1 - ease(appear)) * 26, dim = (mode === 'branch1' || mode === 'branch2' || mode === 'scroll') && !it.on;
    x.save(); x.globalAlpha = appear * (dim ? 0.45 : 1);
    x.fillStyle = it.on ? 'rgba(240,164,58,0.14)' : '#0e2036'; rr(x, 28, y, W - 56, hgt, 22); x.fill();
    x.strokeStyle = it.on ? it.c : 'rgba(120,150,180,0.35)'; x.lineWidth = it.on ? 4 : 2; rr(x, 28, y, W - 56, hgt, 22); x.stroke();
    x.fillStyle = it.c; x.beginPath(); x.arc(94, y + hgt / 2, 36, 0, 7); x.fill(); glyph(x, it.ic, 94, y + hgt / 2, 32, '#05101c');
    x.fillStyle = '#eaf3fa'; setFont(x, 700, 29); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(it.lb, 152, y + 58);
    x.fillStyle = '#8aa2b8'; setFont(x, 500, 22); x.fillText(it.sub, 152, y + 92);
    glyph(x, 'arrow', W - 74, y + hgt / 2, 24, it.on ? it.c : '#6d859c');
    x.restore();
  });
  if (mode === 'load') { x.fillStyle = 'rgba(255,255,255,0.12)'; rr(x, 60, H - 70, W - 120, 8, 4); x.fill(); x.fillStyle = Z.cyan; rr(x, 60, H - 70, (W - 120) * clamp(k * 4), 8, 4); x.fill(); }
  if (mode === 'tap') { ripple(x, 200, startY + (hgt + gap) + hgt / 2, clamp(k * 1.5)); const fade = clamp((k - 0.45) / 0.4); if (fade > 0) { drawGate(x, W, H, t, 'default', clamp((k - 0.45) * 2), fade); } }
  else if (mode === 'scroll') { x.fillStyle = 'rgba(240,164,58,0.95)'; rr(x, W / 2 - 92, H - 108, 184, 44, 22); x.fill(); x.fillStyle = '#1a0f05'; setFont(x, 700, 20); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Exclusive content', W / 2, H - 85); }
}

function drawGate(x, W, H, t, mode, k, fade = 1) {
  x.save(); x.globalAlpha = fade;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16060a'); g.addColorStop(0.5, '#3a0d14'); g.addColorStop(1, '#12050a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  statusBar(x, W, t);
  x.strokeStyle = 'rgba(226,75,64,0.25)'; x.lineWidth = 2; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(0, 160 + i * 130); x.lineTo(W, 120 + i * 130); x.stroke(); }
  const cx = W / 2, cy = 360; const pr = 1 + 0.03 * Math.sin(t * 3);
  x.save(); x.translate(cx, cy); x.scale(pr, pr);
  x.fillStyle = 'rgba(226,75,64,0.16)'; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.fill(); x.strokeStyle = '#e24b40'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 118, 0, 7); x.stroke();
  x.fillStyle = '#ff6a5c'; setFont(x, 800, 104); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('18+', 0, 6); x.restore();
  x.fillStyle = '#f4e8e6'; setFont(x, 800, 36); x.textAlign = 'center'; x.fillText('ADULT CONTENT', cx, 570);
  x.fillStyle = '#d7a9a6'; setFont(x, 500, 24); x.fillText('You must be 18 or older to enter.', cx, 622); x.fillText('This site is for adults only.', cx, 660);
  const en = 0.5 + 0.5 * Math.sin(t * 5);
  x.fillStyle = '#e24b40'; x.globalAlpha = fade * (mode === 'final' ? 0.75 + 0.25 * en : 1); rr(x, 56, 760, W - 112, 86, 16); x.fill();
  x.globalAlpha = fade; x.fillStyle = '#ffffff'; setFont(x, 800, 28); x.fillText('ENTER', cx, 804);
  x.strokeStyle = 'rgba(230,200,198,0.5)'; x.lineWidth = 3; rr(x, 56, 870, W - 112, 80, 16); x.stroke(); x.fillStyle = '#d7c0be'; setFont(x, 600, 26); x.fillText('LEAVE', cx, 911);
  if (mode === 'final' || mode === 'default') { x.fillStyle = 'rgba(226,75,64,0.16)'; x.beginPath(); x.arc(cx, 1010, 24, 0, 7); x.fill(); glyph(x, 'lock', cx, 1008, 24, '#ff6a5c'); }
  x.restore();
}

export function drawScreen(ctx, W, H, t, c, st) {
  const m = st.mode ?? 'default'; const k = clamp(st.k ?? 0);
  if (st.kind === 'feed') drawFeed(ctx, W, H, t, k);
  else if (st.kind === 'video') drawVideo(ctx, W, H, t, m, k);
  else if (st.kind === 'profile') drawProfile(ctx, W, H, t, m, k);
  else if (st.kind === 'hub') drawHub(ctx, W, H, t, m, k);
  else if (st.kind === 'gate') drawGate(ctx, W, H, t, m, k);
}
