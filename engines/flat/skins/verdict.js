// == module wrapper: a classic script shares one global scope, so each skin keeps its own
;(() => {
// skins/verdict.js — the "you decide" drama look: a warm room, two people, the object of the argument,
// and a vote bar at the end. Used by Were They Wrong? (AITA-style dilemmas acted out in 35 seconds).

const V = { wall: '#eddfc8', wall2: '#dcc9ab', floor: '#b98a5e', floor2: '#a5784f', ink: '#2a211a', skin: '#f0c9a3', skin2: '#d9a97e', accent: '#d0492f', blue: '#3b6b8f', dim: '#8b7a66', paper: '#fbf5e9' };

function faceOf(ctx, x, y, r, o = {}) {
  const { e = 'flat', skin = V.skin, hair = 'short', look = 0, brow = 0 } = o;
  ctx.save();
  // head
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(x, y, r * 0.92, r, 0, 0, 7); ctx.fill();
  // hair
  ctx.fillStyle = V.ink;
  if (hair === 'short') { ctx.beginPath(); ctx.ellipse(x, y - r * 0.52, r * 0.96, r * 0.62, 0, Math.PI, 0); ctx.fill(); }
  if (hair === 'bun') { ctx.beginPath(); ctx.ellipse(x, y - r * 0.5, r * 0.96, r * 0.66, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(x - r * 1.0, y - r * 0.3, r * 0.32, 0, 7); ctx.fill(); }
  if (hair === 'long') { ctx.beginPath(); ctx.ellipse(x, y - r * 0.46, r * 1.02, r * 0.7, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - r * 0.9, y + r * 0.35, r * 0.3, r * 0.9, 0.1, 0, 7); ctx.ellipse(x + r * 0.9, y + r * 0.35, r * 0.3, r * 0.9, -0.1, 0, 7); ctx.fill(); }
  if (hair === 'spike') { ctx.beginPath(); poly(ctx, [[x - r * 1.0, y - r * 0.34], [x - r * 0.86, y - r * 0.98], [x - r * 0.52, y - r * 0.52], [x - r * 0.24, y - r * 1.1], [x + r * 0.08, y - r * 0.56], [x + r * 0.42, y - r * 1.04], [x + r * 0.72, y - r * 0.5], [x + r * 1.0, y - r * 0.34]]); ctx.fill(); }
  // brows
  ctx.strokeStyle = V.ink; ctx.lineWidth = Math.max(4, r * 0.11); ctx.lineCap = 'round';
  const by = y - r * 0.26 - brow * r * 0.1;
  ctx.beginPath(); ctx.moveTo(x - r * 0.5, by + r * 0.08); ctx.lineTo(x - r * 0.16, by - r * 0.06); ctx.moveTo(x + r * 0.16, by - r * 0.06); ctx.lineTo(x + r * 0.5, by + r * 0.08); ctx.stroke();
  // eyes
  const ey = y + r * 0.02, ex = r * 0.33, lx = look * r * 0.09;
  ctx.lineWidth = Math.max(3, r * 0.09);
  if (e === 'shock') {
    ctx.fillStyle = '#fff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * ex, ey, r * 0.17, 0, 7); ctx.fill(); ctx.fillStyle = V.ink; ctx.beginPath(); ctx.arc(x + s * ex + lx, ey, r * 0.09, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; }
  } else if (e === 'mad' || e === 'smug') {
    ctx.fillStyle = V.ink; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * ex + lx, ey, r * 0.1, r * 0.08, 0, 0, 7); ctx.fill(); }
  } else if (e === 'sad' || e === 'cry') {
    ctx.fillStyle = V.ink; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * ex + lx, ey + r * 0.04, r * 0.09, r * 0.1, 0, 0, 7); ctx.fill(); }
    if (e === 'cry') { ctx.fillStyle = 'rgba(90,170,220,0.9)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * ex, ey + r * 0.34, r * 0.07, r * 0.18, 0, 0, 7); ctx.fill(); } }
  } else { ctx.fillStyle = V.ink; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * ex + lx, ey, r * 0.085, 0, 7); ctx.fill(); } }
  // mouth
  ctx.strokeStyle = V.ink; ctx.lineWidth = Math.max(4, r * 0.1);
  const my = y + r * 0.48;
  ctx.beginPath();
  if (e === 'grin') ctx.arc(x, my - r * 0.12, r * 0.32, 0.15, Math.PI - 0.15);
  else if (e === 'mad') { ctx.moveTo(x - r * 0.28, my + r * 0.04); ctx.lineTo(x + r * 0.28, my - r * 0.04); }
  else if (e === 'sad' || e === 'cry') ctx.arc(x, my + r * 0.18, r * 0.26, Math.PI + 0.35, -0.35);
  else if (e === 'shock') { ctx.ellipse(x, my, r * 0.13, r * 0.18, 0, 0, 7); }
  else if (e === 'smug') { ctx.moveTo(x - r * 0.24, my); ctx.quadraticCurveTo(x + r * 0.1, my + r * 0.12, x + r * 0.26, my - r * 0.06); }
  else { ctx.moveTo(x - r * 0.22, my); ctx.lineTo(x + r * 0.22, my); }
  ctx.stroke();
  ctx.restore();
}

function person(ctx, x, y, h, o = {}) {
  const { shirt = V.blue, skin = V.skin, hair = 'short', e = 'flat', armL = 0.4, armR = 0.4, look = 0, flip = 1 } = o;
  const hr = h * 0.155, headY = y - h + hr, neck = headY + hr * 1.02, hip = y - h * 0.42, sw = h * 0.17;
  ctx.save();
  // legs
  ctx.strokeStyle = '#3a3230'; ctx.lineWidth = h * 0.085; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - h * 0.05, hip); ctx.lineTo(x - h * 0.09, y); ctx.moveTo(x + h * 0.05, hip); ctx.lineTo(x + h * 0.09, y); ctx.stroke();
  // arms
  ctx.strokeStyle = shirt; ctx.lineWidth = h * 0.07;
  ctx.beginPath(); ctx.moveTo(x - sw * 0.8, neck + h * 0.04); ctx.lineTo(x - h * (0.19 + armL * 0.05), y - h * (0.55 - armL * 0.22));
  ctx.moveTo(x + sw * 0.8, neck + h * 0.04); ctx.lineTo(x + h * (0.19 + armR * 0.05), y - h * (0.55 - armR * 0.22)); ctx.stroke();
  // torso
  ctx.fillStyle = shirt; poly(ctx, [[x - sw, neck], [x + sw, neck], [x + sw * 0.86, hip + h * 0.03], [x - sw * 0.86, hip + h * 0.03]]); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(x - sw, neck + h * 0.16, sw * 2, h * 0.03);
  // neck + head
  ctx.fillStyle = skin; ctx.fillRect(x - h * 0.03, neck - h * 0.03, h * 0.06, h * 0.07);
  ctx.restore();
  faceOf(ctx, x, headY, hr, { e, skin, hair, look: look * flip, brow: e === 'mad' ? 1 : 0 });
}

function room(ctx, c, o = {}) {
  ctx.fillStyle = V.wall; ctx.fillRect(0, 0, W, H);
  // wall panel + floor
  ctx.fillStyle = V.wall2; ctx.fillRect(0, 1080, W, 26);
  ctx.fillStyle = V.floor; ctx.fillRect(0, 1106, W, H - 1106);
  ctx.fillStyle = V.floor2; for (let i = 0; i < 6; i++) ctx.fillRect(0, 1140 + i * 120, W, 6);
  // framed picture
  ctx.save(); ctx.fillStyle = '#8a6b4a'; ctx.fillRect(700, 380, 220, 170); ctx.fillStyle = '#cbb79a'; ctx.fillRect(712, 392, 196, 146);
  ctx.fillStyle = '#7f9c7a'; ctx.beginPath(); ctx.moveTo(712, 520); ctx.lineTo(790, 440); ctx.lineTo(860, 520); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c96a'; ctx.beginPath(); ctx.arc(860, 430, 22, 0, 7); ctx.fill(); ctx.restore();
  // sofa
  if (o.sofa !== false) {
    ctx.save(); ctx.fillStyle = '#7d5a44'; rr(ctx, 60, 980, 420, 180, 26); ctx.fill();
    ctx.fillStyle = '#8f6850'; rr(ctx, 80, 920, 380, 120, 22); ctx.fill();
    ctx.fillStyle = '#6b4c39'; rr(ctx, 60, 1090, 420, 60, 18); ctx.fill(); ctx.restore();
  }
  // lamp
  ctx.save(); ctx.strokeStyle = V.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(940, 1106); ctx.lineTo(940, 720); ctx.stroke();
  ctx.fillStyle = '#e8b74e'; poly(ctx, [[880, 720], [1000, 720], [975, 640], [905, 640]]); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,140,0.28)'; poly(ctx, [[880, 720], [1000, 720], [1060, 1106], [820, 1106]]); ctx.fill(); ctx.restore();
  // table
  if (o.table !== false) { ctx.save(); ctx.fillStyle = '#8a5f3f'; ctx.fillRect(300, 1075, 480, 22); ctx.fillStyle = '#6f4a30'; ctx.fillRect(330, 1097, 22, 120); ctx.fillRect(730, 1097, 22, 120); ctx.restore(); }
}
function bubbleV(ctx, words, x, y, w, o = {}) {
  const s = o.s ?? 42, f = 'Inter', lines = wrapText(ctx, words, w - 56, s, f, '800');
  const h = lines.length * s * 1.26 + 52;
  ctx.save();
  ctx.fillStyle = V.paper; ctx.strokeStyle = V.ink; ctx.lineWidth = 6;
  rr(ctx, x - w / 2, y - h / 2, w, h, 30); ctx.fill(); ctx.stroke();
  ctx.beginPath(); const dir = o.dir ?? 1;
  ctx.moveTo(x + dir * 16 - 26, y + h / 2 - 8); ctx.lineTo(x + dir * 30, y + h / 2 + 46); ctx.lineTo(x + dir * 16 + 26, y + h / 2 - 8); ctx.fill(); ctx.stroke();
  ctx.restore();
  lines.forEach((l, i) => txt(ctx, l, x, y - h / 2 + 26 + i * s * 1.26, { f, s, c: V.ink, a: 'center', b: 'top', weight: '800' }));
}

const arts = {
  room(ctx, c) {
    const p = c.p;
    room(ctx, c);
    const ps = p.people ?? [
      { n: 'ME', x: 330, shirt: V.blue, hair: 'short', e: 'mad' },
      { n: 'HIM', x: 750, shirt: V.accent, hair: 'spike', e: 'smug' },
    ];
    ps.forEach((who) => {
      person(ctx, who.x, 1420, who.h ?? 720, { shirt: who.shirt, hair: who.hair, e: who.e, armL: who.armL ?? 0.45, armR: who.armR ?? 0.45, look: who.look ?? 0, flip: who.x > W / 2 ? -1 : 1 });
      if (who.n) txt(ctx, who.n, who.x, 1458, { f: 'Inter', s: 30, c: V.dim, a: 'center', weight: '800', track: 4 });
    });
    if (p.item) item(ctx, p.item, 540, 1040, 210);
    if (p.say) bubbleV(ctx, p.say, p.sayX ?? 540, p.sayY ?? 420, p.sayW ?? 620, { dir: p.sayDir ?? 1 });
    if (p.label) tagV(ctx, p.label, 70, 330);
  },

  closeup(ctx, c) {
    const p = c.p;
    ctx.fillStyle = p.bg ?? V.wall; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(0, 1180, W, H - 1180);
    const push = 1 + 0.03 * smooth(c.k);
    ctx.save(); ctx.translate(W / 2, 820); ctx.scale(push, push); ctx.translate(-W / 2, -820);
    person(ctx, W / 2, 1620, 900, { shirt: p.shirt ?? V.blue, hair: p.hair ?? 'short', e: p.e ?? 'shock', armL: 0.15, armR: 0.15, look: p.look ?? 0 });
    ctx.restore();
    if (p.say) bubbleV(ctx, p.say, W / 2, 300, 720, { s: 44 });
    if (p.label) tagV(ctx, p.label, 70, 190);
  },

  object(ctx, c) {
    const p = c.p;
    ctx.fillStyle = '#2a211a'; ctx.fillRect(0, 0, W, H);
    ctx.save(); const g = ctx.createRadialGradient(W / 2, 980, 60, W / 2, 980, 820);
    g.addColorStop(0, 'rgba(255,232,180,0.42)'); g.addColorStop(1, 'rgba(255,232,180,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = '#1d1611'; ctx.fillRect(0, 1180, W, H - 1180);
    item(ctx, p.item ?? 'cake', W / 2, 1150, p.size ?? 560, true);
    if (p.label) tagV(ctx, p.label, 70, 300, V.accent);
    if (p.exhibit) txt(ctx, 'EXHIBIT A', W - 80, 1440, { f: 'Inter', s: 40, c: 'rgba(255,255,255,0.4)', a: 'right', weight: '900', track: 6 });
    if (p.say) txt(ctx, p.say, W / 2, 430, { f: 'Inter', s: 54, c: '#fff', a: 'center', weight: '800' });
  },

  split(ctx, c) {
    const p = c.p;
    room(ctx, c, { sofa: false, table: false });
    ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(0, 0, W / 2, H);
    ctx.save(); ctx.strokeStyle = V.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(W / 2, 300); ctx.lineTo(W / 2, 1400); ctx.stroke(); ctx.restore();
    // two heads facing off
    person(ctx, 260, 1320, 620, { shirt: p.shirtA ?? V.blue, hair: p.hairA ?? 'short', e: p.eA ?? 'mad', armL: 0.8, armR: 0.2 });
    person(ctx, W - 260, 1320, 620, { shirt: p.shirtB ?? V.accent, hair: p.hairB ?? 'spike', e: p.eB ?? 'smug', armL: 0.2, armR: 0.8, flip: -1 });
    ctx.save(); ctx.fillStyle = V.ink; ctx.beginPath(); ctx.arc(W / 2, 700, 96, 0, 7); ctx.fill();
    txt(ctx, 'VS', W / 2, 704, { f: 'Inter', s: 62, c: '#fff', a: 'center', b: 'middle', weight: '900' }); ctx.restore();
    if (p.left) txt(ctx, p.left, 260, 1420, { f: 'Inter', s: 36, c: V.ink, a: 'center', weight: '900', track: 2 });
    if (p.right) txt(ctx, p.right, W - 260, 1420, { f: 'Inter', s: 36, c: V.ink, a: 'center', weight: '900', track: 2 });
  },

  vote(ctx, c) {
    const p = c.p;
    ctx.fillStyle = V.wall; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 620); ctx.rotate(-0.03);
    ctx.fillStyle = V.paper; ctx.strokeStyle = V.ink; ctx.lineWidth = 8; rr(ctx, -420, -170, 840, 340, 24); ctx.fill(); ctx.stroke();
    txt(ctx, p.title ?? 'WAS I WRONG?', 0, -34, { f: 'Inter', s: fitSize(ctx, p.title ?? 'WAS I WRONG?', 740, 108, 'Inter', '900'), c: V.ink, a: 'center', b: 'middle', weight: '900', track: -2 });
    txt(ctx, p.sub ?? 'you decide', 0, 76, { f: 'Inter', s: 44, c: V.accent, a: 'center', b: 'middle', weight: '800', track: 6 });
    ctx.restore();
    // the vote bar
    const a = p.a ?? 62, bx = 110, by = 1000, bw = W - 220, bh = 96;
    ctx.save();
    ctx.fillStyle = 'rgba(42,33,26,0.14)'; rr(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
    ctx.fillStyle = V.blue; rr(ctx, bx, by, bw * (a / 100), bh, bh / 2); ctx.fill();
    ctx.fillStyle = V.accent; rr(ctx, bx + bw * (a / 100), by, bw * (1 - a / 100), bh, bh / 2); ctx.fill();
    ctx.restore();
    txt(ctx, `${a}%`, bx + bw * (a / 100) / 2, by + bh / 2 + 2, { f: 'Inter', s: 46, c: '#fff', a: 'center', b: 'middle', weight: '900' });
    txt(ctx, `${100 - a}%`, bx + bw * (a / 100) + bw * (1 - a / 100) / 2, by + bh / 2 + 2, { f: 'Inter', s: 46, c: '#fff', a: 'center', b: 'middle', weight: '900' });
    txt(ctx, p.left ?? 'TEAM ME', bx, by - 26, { f: 'Inter', s: 32, c: V.blue, weight: '900', track: 3 });
    txt(ctx, p.right ?? 'TEAM THEM', bx + bw, by - 26, { f: 'Inter', s: 32, c: V.accent, a: 'right', weight: '900', track: 3 });
    if (p.ask) txt(ctx, p.ask, W / 2, 1220, { f: 'Inter', s: 50, c: V.ink, a: 'center', weight: '900' });
    if (p.hint) txt(ctx, p.hint, W / 2, 1300, { f: 'Inter', s: 38, c: V.dim, a: 'center', weight: '700' });
  },

  flashback(ctx, c) {
    const p = c.p;
    ctx.fillStyle = '#c9b592'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    // a photo with a white border, slightly crooked
    ctx.translate(W / 2, 820); ctx.rotate(-0.02);
    ctx.fillStyle = '#f7f0e2'; ctx.fillRect(-430, -520, 860, 1040);
    ctx.fillStyle = '#6f6350'; ctx.fillRect(-400, -490, 800, 800);
    ctx.restore();
    ctx.save(); ctx.translate(W / 2, 800);
    person(ctx, -150, 90, 420, { shirt: '#5c6d7d', hair: 'short', e: 'grin', look: 0 });
    person(ctx, 180, 90, 400, { shirt: '#8a5a4a', hair: 'spike', e: 'smug', flip: -1 });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#3a2c1e';
    for (let i = 0; i < H; i += 5) ctx.fillRect(0, i, W, 2);
    ctx.restore();
    txt(ctx, p.when ?? 'EARLIER', W / 2, 1420, { f: 'Inter', s: 52, c: V.ink, a: 'center', weight: '900', track: 8 });
    if (p.say) txt(ctx, p.say, W / 2, 300, { f: 'Inter', s: 52, c: V.ink, a: 'center', weight: '800' });
  },
};

// ---------------------------------------------------------------- items
function item(ctx, kind, x, y, s, detail = false) {
  ctx.save(); ctx.translate(x, y);
  if (kind === 'cake') {
    ctx.fillStyle = '#f3ddc0'; ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.62, s * 0.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8c8a4'; ctx.fillRect(-s * 0.62, -s * 0.32, s * 1.24, s * 0.2);
    ctx.fillStyle = '#f6e6cd'; ctx.beginPath(); ctx.ellipse(0, -s * 0.34, s * 0.62, s * 0.18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d98f8f'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * s * 0.22, -s * 0.44, s * 0.04, 0, 7); ctx.fill(); }
    // a huge bite out of the side
    ctx.fillStyle = V.ink; ctx.globalAlpha = 0.0; ctx.globalAlpha = 1;
    ctx.fillStyle = '#c9b592'; ctx.beginPath();
    for (let i = 0; i < 7; i++) { const a = -0.6 + i * 0.28; ctx.arc(s * 0.5 + Math.cos(a) * s * 0.1, -s * 0.34 + Math.sin(a) * s * 0.14, s * 0.09, 0, 7); }
    ctx.fill();
    ctx.fillStyle = '#f6e6cd'; ctx.fillRect(s * 0.3, -s * 0.46, s * 0.3, s * 0.16);
  } else if (kind === 'console') {
    ctx.fillStyle = '#2f3338'; rr(ctx, -s * 0.5, -s * 0.34, s * 1.0, s * 0.44, s * 0.05); ctx.fill();
    ctx.fillStyle = '#3d4248'; ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.3, s * 0.13, s * 0.05, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fe07a'; ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.3, s * 0.03, 0, 7); ctx.fill();
    // teeth marks along the top edge
    ctx.fillStyle = V.ink;
    for (let i = 0; i < 9; i++) { const bx = -s * 0.44 + i * s * 0.11; ctx.beginPath(); ctx.moveTo(bx, -s * 0.34); ctx.lineTo(bx + s * 0.05, -s * 0.42); ctx.lineTo(bx + s * 0.1, -s * 0.34); ctx.fill(); }
    ctx.fillStyle = '#2f3338'; ctx.fillRect(-s * 0.08, -s * 0.5, s * 0.16, s * 0.16);
  } else if (kind === 'plate') {
    ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.6, s * 0.22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e6ddcc'; ctx.beginPath(); ctx.ellipse(0, -s * 0.02, s * 0.4, s * 0.13, 0, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#8b6f52'; rr(ctx, -s * 0.4, -s * 0.3, s * 0.8, s * 0.5, 8); ctx.fill();
  }
  ctx.restore();
}
function tagV(ctx, words, x, y, c = V.ink) {
  const s = 38, w = measureT(ctx, words, s, 'Inter', 2, '900') + 52, h = 68;
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.fillRect(0, 0, w, h);
  txt(ctx, words, w / 2, h / 2 + 1, { f: 'Inter', s, c: '#fff', a: 'center', b: 'middle', weight: '900', track: 2 });
  ctx.restore();
}

window.FLAT = window.FLAT ?? { skins: {} };
window.FLAT.skins.verdict = {
  accent: V.accent,
  init() {},
  art(ctx, c) {
    ctx.fillStyle = V.wall; ctx.fillRect(0, 0, W, H);
    (arts[c.shot.art] ?? arts.room)(ctx, c);
  },
  captions(ctx, c) {
    const y = LY.capTop + 68;
    const words = c.group, str = words.map((w) => w.word).join(' ');
    const s = fitSize(ctx, str, W - 170, 62, 'Inter', '900');
    const total = measureT(ctx, str, s, 'Inter', 1, '900');
    let x = W / 2 - total / 2;
    // the exhibit shot is drawn on near-black, so the captions invert there or they vanish
    const dark = c.shot && c.shot.art === 'object';
    ctx.save(); ctx.font = `900 ${s}px Inter`; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
    for (const w of words) {
      const on = w === c.group[c.active];
      txt(ctx, w.word, x, y + 1, { f: 'Inter', s, c: on ? (dark ? V.paper : V.ink) : dark ? 'rgba(251,245,233,0.6)' : 'rgba(42,33,26,0.42)', weight: '900', track: 1 });
      if (on) { ctx.fillStyle = 'rgba(208,73,47,0.9)'; ctx.fillRect(x, y + s * 0.5, ctx.measureText(w.word).width, 5); }
      x += ctx.measureText(w.word + ' ').width;
    }
    ctx.restore();
  },
  frame(ctx, c) {
    ctx.save();
    // the show's own little header: a court-show chyron
    ctx.fillStyle = V.ink; ctx.fillRect(0, 0, W, 96);
    txt(ctx, (S.channel || 'WERE THEY WRONG?').toUpperCase(), W / 2, 50, { f: 'Inter', s: 34, c: V.paper, a: 'center', b: 'middle', weight: '900', track: 6 });
    ctx.fillStyle = V.accent; ctx.fillRect(0, 96, W, 8);
    // the exhibit shot is near-black, so the footer line has to invert there too
    const dark = c.shot && c.shot.art === 'object';
    if (S.script.cta) txt(ctx, S.script.cta, W / 2, LY.capTop + 178, { f: 'Inter', s: 30, c: dark ? 'rgba(251,245,233,0.42)' : 'rgba(42,33,26,0.5)', a: 'center', weight: '800' });
    txt(ctx, S.script.handle ?? '', 60, LY.foot, { f: 'Inter', s: 30, c: V.dim, weight: '800', track: 3 });
    // the run number, where the slogan used to be: the slogan stays only until a run starts
    txt(ctx, S.script.run ?? S.script.ep ?? 'NEW VERDICT DAILY', W - 60, LY.foot, { f: 'Inter', s: 28, c: V.dim, a: 'right', weight: '800', track: 3 });
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 0.8);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,40,20,0.22)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
};

})();
