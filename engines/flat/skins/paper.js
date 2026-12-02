// == module wrapper: a classic script shares one global scope, so each skin keeps its own
;(() => {
// skins/paper.js — the history channel look: newsprint, halftone, paper cut-outs, rubber stamps.
// Used by HistoryCaps. Every picture is drawn from primitives, so a script only names the picture and its words.
// Composition rule for this skin: the picture fills 300..1420; type is either huge or a small stamp; nothing floats.

const P = { paper: '#e9dfc9', paper2: '#ded1b6', ink: '#191612', red: '#b03a2e', navy: '#22384f', grey: '#8b8071', honey: '#c9962f' };

function paperTexture() {
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960;
  const x = cv.getContext('2d'), R = rng(99);
  x.fillStyle = P.paper; x.fillRect(0, 0, 540, 960);
  for (let i = 0; i < 1800; i++) {
    x.fillStyle = R() > 0.5 ? `rgba(120,100,70,${0.015 + R() * 0.03})` : `rgba(255,250,235,${0.02 + R() * 0.05})`;
    x.beginPath(); x.ellipse(R() * 540, R() * 960, 5 + R() * 34, 1 + R() * 3, R() * 3, 0, 7); x.fill();
  }
  for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(90,72,46,${0.02 + R() * 0.05})`; x.fillRect(R() * 540, R() * 960, 1, 2 + R() * 5); }
  return cv;
}
function halftone() {
  const cv = document.createElement('canvas'); cv.width = 10; cv.height = 10;
  const x = cv.getContext('2d'); x.fillStyle = '#000'; x.beginPath(); x.arc(5, 5, 2.4, 0, 7); x.fill();
  return cv;
}
let TEX = null, DOT = null;

// ---------------------------------------------------------------- people
function person(ctx, x, y, h, o = {}) {
  const { c = P.ink, hat = 'top', seed = 1, arm = 0 } = o;
  const headR = h * 0.085, headY = y - h * 0.9;
  ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineCap = 'round';
  ctx.lineWidth = h * 0.055;
  ctx.beginPath(); ctx.moveTo(x - h * 0.02, y - h * 0.44); ctx.lineTo(x - h * 0.07, y); ctx.moveTo(x + h * 0.02, y - h * 0.44); ctx.lineTo(x + h * 0.08, y); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x - h * 0.085, y - h * 0.008, h * 0.045, h * 0.016, 0, 0, 7); ctx.ellipse(x + h * 0.09, y - h * 0.008, h * 0.045, h * 0.016, 0, 0, 7); ctx.fill();
  poly(ctx, [[x - h * 0.115, y - h * 0.78], [x + h * 0.115, y - h * 0.78], [x + h * 0.085, y - h * 0.44], [x - h * 0.085, y - h * 0.44]]); ctx.fill();
  ctx.lineWidth = h * 0.045;
  ctx.beginPath(); ctx.moveTo(x - h * 0.1, y - h * 0.74); ctx.lineTo(x - h * (0.16 + arm * 0.06), y - h * (0.52 - arm * 0.16));
  ctx.moveTo(x + h * 0.1, y - h * 0.74); ctx.lineTo(x + h * (0.17 - arm * 0.05), y - h * (0.5 + arm * 0.2)); ctx.stroke();
  ctx.beginPath(); ctx.rect(x - h * 0.018, y - h * 0.84, h * 0.036, h * 0.06); ctx.fill();
  ctx.beginPath(); ctx.arc(x, headY, headR, 0, 7); ctx.fill();
  if (hat === 'top') { ctx.beginPath(); ctx.rect(x - headR * 0.62, headY - headR * 2.3, headR * 1.24, headR * 1.4); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, headY - headR * 0.95, headR * 1.3, headR * 0.2, 0, 0, 7); ctx.fill(); }
  if (hat === 'bonnet') { ctx.beginPath(); ctx.ellipse(x, headY - headR * 0.3, headR * 1.4, headR * 1.2, 0, Math.PI, 0); ctx.fill(); }
  if (hat === 'cap') { ctx.beginPath(); ctx.ellipse(x, headY - headR * 0.55, headR * 1.15, headR * 0.65, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + headR * 0.75, headY - headR * 0.5, headR * 0.8, headR * 0.16, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

function house(ctx, x, y, w, h, o = {}) {
  const { seed = 1, lit = 0, c = P.ink, chim = true } = o;
  const R = rng(seed), cols = Math.max(1, Math.round(w / 46));
  ctx.save(); ctx.fillStyle = c;
  ctx.beginPath(); ctx.rect(x, y - h * 0.72, w, h * 0.72); ctx.fill();
  poly(ctx, [[x - w * 0.07, y - h * 0.7], [x + w / 2, y - h], [x + w * 1.07, y - h * 0.7]]); ctx.fill();
  if (chim) { ctx.beginPath(); ctx.rect(x + w * 0.66, y - h * 1.08, w * 0.1, h * 0.22); ctx.fill(); }
  for (let r = 0; r < 2; r++) for (let k = 0; k < cols; k++) {
    const cw = w / cols, ww = cw * 0.5, wh = h * 0.15;
    const wx = x + cw * (k + 0.25), wy = y - h * 0.58 + r * h * 0.26;
    const on = R() < lit;
    ctx.fillStyle = on ? P.honey : P.paper;
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.fill();
    ctx.strokeStyle = 'rgba(25,22,18,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- arts
const arts = {
  headline(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = ctx.createPattern(DOT, 'repeat'); ctx.fillRect(0, 1420, W, 60); ctx.restore();
    if (p.kicker) kicker(ctx, p.kicker, 330);
    const lines = p.lines ?? [p.text ?? ''];
    const size = Math.min(132, Math.floor(p.size ?? 126));
    const sizes = lines.map((ln) => fitSize(ctx, ln, W - 150, size, 'Anton'));
    const blockH = sizes.reduce((a, s) => a + s * 0.95, 0);
    let y = p.kicker ? 470 : 700 - blockH / 2;
    lines.forEach((ln, i) => {
      const rev = p.sync === false ? 1 : clamp((c.t - (c.beat.start + (c.beat.said[0] ?? 0))) / 0.28);
      ctx.save(); ctx.globalAlpha = 0.2 + 0.8 * rev;
      txt(ctx, ln, W / 2, y, { f: 'Anton', s: sizes[i], c: P.ink, a: 'center', b: 'top', track: -2 });
      ctx.restore();
      y += sizes[i] * 0.95;
    });
    if (p.body) {
      ctx.fillStyle = P.ink; ctx.fillRect(130, y + 30, W - 260, 2);
      para(ctx, p.body, W / 2, y + 60, { s: 38, f: 'Inter', c: '#3a352d', maxW: W - 280, lh: 1.35, a: 'center', weight: '500' });
    }
    if (p.underline !== false) { ctx.fillStyle = P.red; ctx.fillRect(W / 2 - 130, y + 34, 260, 14); }
    if (p.stamp) stampMark(ctx, W - 260, 1330, p.stamp, -8);
    else ornament(ctx, W / 2, Math.min(1380, y + 150));
    ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = ctx.createPattern(DOT, 'repeat'); ctx.fillRect(0, 1412, W, 50); ctx.restore();
  },

  street(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper2; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    ctx.fillStyle = 'rgba(34,56,79,0.12)'; ctx.fillRect(0, 0, W, 1300);
    // moon + smoke
    ctx.fillStyle = P.paper; ctx.beginPath(); ctx.arc(838, 420, 74, 0, 7); ctx.fill();
    // the terrace: big, filling the frame
    for (let i = 0; i < 4; i++) house(ctx, -18 + i * 285, 1180, 285, 620 + (i % 2) * 90, { seed: i + 1, lit: 0.5, c: 'rgba(25,22,18,0.88)' });
    // street
    ctx.fillStyle = P.ink; ctx.fillRect(0, 1178, W, 7);
    for (let i = 0; i < 24; i++) { ctx.fillStyle = 'rgba(25,22,18,0.45)'; ctx.fillRect(i * 48 + 6, 1216 + (i % 3) * 26, 34, 5); }
    // lamp
    ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(120, 1250); ctx.lineTo(120, 880); ctx.quadraticCurveTo(120, 840, 168, 840); ctx.stroke();
    ctx.fillStyle = P.honey; ctx.beginPath(); ctx.arc(176, 878, 30, 0, 7); ctx.fill();
    ctx.restore();
    person(ctx, 360, 1400, 330, { hat: 'top', seed: 3, arm: 0.35 });
    person(ctx, 560, 1410, 310, { hat: 'bonnet', seed: 5 });
    person(ctx, 730, 1420, 270, { hat: 'cap', seed: 8, arm: -0.4 });
    if (p.flood) {
      const top = 1420 - c.k * 210 * p.flood;
      ctx.fillStyle = 'rgba(201,150,47,0.7)';
      ctx.beginPath(); ctx.moveTo(0, top);
      for (let x = 0; x <= W; x += 36) ctx.lineTo(x, top + Math.sin(x / 100 + c.t * 2) * 14);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    }
    if (p.label) tag(ctx, p.label, 66, 1370, P.paper);
  },

  wave(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper2; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    // sky
    ctx.fillStyle = 'rgba(34,56,79,0.16)'; ctx.fillRect(0, 0, W, 1000);
    const up = p.rise ?? 1, waterY = 1340 - (p.height ?? 1) * 260 * up;
    // halftone sky, so the empty air above the flood still looks printed
    ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = ctx.createPattern(DOT, 'repeat'); ctx.fillRect(0, 190, W, Math.max(60, waterY - 190)); ctx.restore();
    // the terrace first, then the beer comes over it: roofs stay dry when the wave is low, vanish when it is tall
    for (let i = 0; i < 4; i++) house(ctx, -10 + i * 285, 1600, 285, 680 + (i % 2) * 60, { seed: 20 + i, lit: 0.5, c: P.ink });
    // a wall of beer behind, then the front of it
    const crest = (base, amp, phase, col) => {
      ctx.save(); ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-40, H);
      for (let x = -40; x <= W + 40; x += 18) ctx.lineTo(x, base + Math.sin(x / 150 + phase + c.t * 1.3) * amp + Math.sin(x / 58 - phase) * amp * 0.4);
      ctx.lineTo(W + 40, H); ctx.closePath(); ctx.fill(); ctx.restore();
    };
    crest(waterY - 104, 38, 1.9, 'rgba(176,58,46,0.9)');
    crest(waterY, 14, 3.4, P.honey);
    // the surface, so the beer reads as a level and not as a field
    ctx.save(); ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 5; ctx.beginPath();
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, waterY - 4 + Math.sin(x / 150 + 3.4 + c.t * 1.3) * 14);
    ctx.stroke(); ctx.restore();
    // foam
    const R = rng(41);
    for (let i = 0; i < 90; i++) {
      const x = R() * W, y = waterY + R() * 380;
      ctx.fillStyle = `rgba(245,236,214,${0.3 + R() * 0.45})`;
      ctx.beginPath(); ctx.arc(x, y + Math.sin(c.t * 2 + i) * 7, 3 + R() * 12, 0, 7); ctx.fill();
    }
    if (p.barrels !== false) for (let i = 0; i < 3; i++) barrel(ctx, 200 + i * 300, waterY + 120 + i * 40 + Math.sin(c.t * 2.2 + i * 2) * 14, 150, 110, -14 + i * 10);
    if (p.label) tag(ctx, p.label, 66, 300, P.ink, 'left');
  },

  barrel(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper2; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = ctx.createPattern(DOT, 'repeat'); ctx.fillRect(0, 0, W, 1420); ctx.restore();
    barrel(ctx, W / 2, 800, 620, 820, 0, true);
    if (p.crack !== false) {
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W / 2 - 96, 700); ctx.lineTo(W / 2 - 40, 780); ctx.lineTo(W / 2 - 104, 850); ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const a = -1.5 + i * 0.16, len = 170 + (i % 3) * 70 + Math.sin(c.t * 6 + i) * 20;
        ctx.lineWidth = 10 - (i % 3) * 2;
        ctx.beginPath(); ctx.moveTo(W / 2 - 60, 786); ctx.lineTo(W / 2 - 60 + Math.cos(a) * len, 786 + Math.sin(a) * len); ctx.stroke();
      }
      ctx.restore();
    }
    // the puddle reaching the bottom of the frame
    ctx.fillStyle = P.honey; blob(ctx, W / 2, 1440, 420, 11, 0.16, 5); ctx.fill();
    if (p.label) tag(ctx, p.label, W / 2, 1210, P.paper, 'center');
  },

  stamp(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    // the document underneath
    ctx.save(); ctx.globalAlpha = 0.45;
    for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(25,22,18,0.3)'; ctx.fillRect(110, 420 + i * 52, W - 220 - (i % 4) * 70, 9); }
    ctx.restore();
    txt(ctx, p.doc ?? 'THE CORONER’S REPORT', 110, 372, { f: 'Bebas', s: 34, c: P.grey, track: 5 });
    const land = clamp((c.t - c.shot.t0) / 0.15);
    const sc = lerp(1.6, 1, easeOut(land));
    ctx.save(); ctx.translate(W / 2, 880); ctx.rotate(-0.1); ctx.scale(sc, sc); ctx.globalAlpha = land;
    ctx.strokeStyle = P.red; ctx.lineWidth = 16; rr(ctx, -390, -180, 780, 360, 16); ctx.stroke();
    ctx.lineWidth = 5; rr(ctx, -362, -152, 724, 304, 10); ctx.stroke();
    txt(ctx, p.date ?? 'NO CHARGES', 0, -40, { f: 'Anton', s: fitSize(ctx, p.date ?? 'NO CHARGES', 700, 124, 'Anton'), c: P.red, a: 'center', b: 'middle', track: -2 });
    txt(ctx, p.place ?? '', 0, 86, { f: 'Bebas', s: 62, c: P.red, a: 'center', b: 'middle', track: 10 });
    ctx.restore();
    if (p.label) tag(ctx, p.label, W / 2, 1330, P.paper, 'center');
  },

  fact(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    ctx.fillStyle = P.ink; ctx.fillRect(110, 340, W - 220, 4);
    txt(ctx, p.kicker ?? 'THE NUMBERS', 110, 400, { f: 'Bebas', s: 46, c: P.red, track: 9 });
    const num = p.num ?? '1,000';
    const s = fitSize(ctx, num, W - 200, 340, 'Anton');
    txt(ctx, num, W / 2, 760, { f: 'Anton', s, c: P.ink, a: 'center', b: 'middle', track: -8 });
    ctx.fillStyle = P.red; ctx.fillRect(110, 918, W - 220, 9);
    para(ctx, p.label ?? '', W / 2, 968, { s: 58, f: 'Oswald', c: P.ink, maxW: W - 240, lh: 1.22, a: 'center', weight: '600' });
    if (p.body) para(ctx, p.body, W / 2, 1180, { s: 36, f: 'Inter', c: P.grey, maxW: W - 300, lh: 1.35, a: 'center' });
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = ctx.createPattern(DOT, 'repeat'); ctx.fillRect(0, 1400, W, 70); ctx.restore();
  },

  map(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    ctx.save(); ctx.strokeStyle = 'rgba(25,22,18,0.2)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) { ink(ctx, [[50, 320 + i * 76], [W - 50, 300 + i * 80]], 3, i, 2.4); ink(ctx, [[80 + i * 66, 300], [60 + i * 70, 1450]], 3, 40 + i, 2.4); }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(34,56,79,0.4)'; ctx.lineWidth = 96; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-40, 1120); ctx.bezierCurveTo(300, 1250, 380, 900, 700, 980); ctx.bezierCurveTo(900, 1030, 980, 1200, W + 40, 1180); ctx.stroke(); ctx.restore();
    txt(ctx, 'R. THAMES', 740, 1120, { f: 'Oswald', s: 32, c: 'rgba(34,56,79,0.75)', track: 8, weight: '600' });
    const px = p.x ?? 520, py = p.y ?? 720;
    const pulse = 1 + 0.1 * Math.sin(c.t * 4);
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(176,58,46,${0.55 - i * 0.15})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, py, (74 + i * 50) * pulse, 0, 7); ctx.stroke(); }
    ctx.fillStyle = P.red; ctx.beginPath(); ctx.arc(px, py, 36, 0, 7); ctx.fill();
    ctx.fillStyle = P.ink; ctx.fillRect(px - 2, py, 3, 330);
    if (p.label) tag(ctx, p.label, px, py + 360, P.ink, 'center');
    if (p.title) txt(ctx, p.title, 80, 330, { f: 'Bebas', s: 64, c: P.ink, track: 4 });
  },

  figures(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.paper2; ctx.fillRect(0, 0, W, H); ctx.drawImage(TEX, 0, 0, W, H);
    ctx.fillStyle = P.ink; ctx.fillRect(50, 1390, W - 100, 6);
    const ps = p.people ?? [{ n: 'THE CROWD', hat: 'top' }, { n: 'THE OWNER', hat: 'cap' }];
    ps.forEach((who, i) => {
      const x = ps.length === 1 ? W / 2 : 170 + i * ((W - 340) / Math.max(1, ps.length - 1));
      const h = who.h ?? 620;
      person(ctx, x, 1390 + Math.sin(c.t * 2 + i) * 4, h, { hat: who.hat ?? 'top', seed: 10 + i * 7, arm: who.arm ?? 0 });
      if (who.n) tag(ctx, who.n, x, 1390 - h - 60, P.paper, 'center');
      if (who.say) bubble(ctx, who.say, x, 300, 300);
    });
    if (p.label) txt(ctx, p.label, 60, 320, { f: 'Bebas', s: 60, c: P.red, track: 6 });
  },

  cellar(ctx, c) {
    const p = c.p;
    ctx.fillStyle = '#14110d'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.4; ctx.drawImage(TEX, 0, 0, W, H); ctx.restore();
    // brick courses fading into the dark
    const R = rng(12);
    for (let r = 0; r < 15; r++) for (let i = 0; i < 10; i++) {
      const w = 120, h = 76, x = i * w - (r % 2 ? 60 : 0), y = 250 + r * h;
      ctx.fillStyle = `rgba(126,110,88,${Math.max(0, 0.28 - r * 0.016) + R() * 0.04})`;
      ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    }
    // light from the open hatch
    const g = ctx.createRadialGradient(700, 300, 20, 700, 300, 820);
    g.addColorStop(0, 'rgba(255,238,196,0.6)'); g.addColorStop(0.4, 'rgba(255,224,170,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // the beer, nearly to the top of the cellar
    // the hatch they came down through, still open
    ctx.save(); ctx.fillStyle = 'rgba(255,236,190,0.22)'; ctx.fillRect(700, 180, 300, 34); ctx.fillStyle = '#241d16'; ctx.fillRect(700, 214, 300, 18); ctx.restore();
    const top = 880 + Math.sin(c.t * 1.2) * 6;
    ctx.fillStyle = 'rgba(186,138,42,0.66)'; ctx.fillRect(0, top, W, H - top);
    ctx.fillStyle = 'rgba(255,232,180,0.3)'; ctx.fillRect(0, top, W, 7);
    // two of them, up to their shoulders, one hand still reaching
    const bob = Math.sin(c.t * 1.7) * 6;
    for (const [x, s, hand] of [[290, 1, false], [530, 0.94, true]]) {
      const hy = top - 16 + bob * s;
      ctx.fillStyle = '#0a0907';
      ctx.beginPath(); ctx.ellipse(x, hy, 80 * s, 94 * s, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, hy + 132 * s, 132 * s, 104 * s, 0, 0, 7); ctx.fill();
      if (hand) { ctx.lineWidth = 30; ctx.strokeStyle = '#0a0907'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 104 * s, hy + 118 * s); ctx.lineTo(x + 146 * s, hy - 160 * s); ctx.stroke(); }
    }
    ctx.strokeStyle = 'rgba(255,232,180,0.3)'; ctx.lineWidth = 3;
    for (const x of [300, 520]) { ctx.beginPath(); ctx.ellipse(x, top + 2, 130 + Math.sin(c.t * 2 + x) * 8, 14, 0, 0, 7); ctx.stroke(); }
    // a floating crate and a top hat, because the street is in there now
    ctx.fillStyle = '#0a0907'; ctx.save(); ctx.translate(840, top + 190); ctx.rotate(0.16 + Math.sin(c.t) * 0.05); ctx.fillRect(-58, -38, 116, 76); ctx.restore();
    ctx.save(); ctx.translate(150, top + 120); ctx.rotate(-0.1); ctx.beginPath(); ctx.ellipse(0, 24, 62, 12, 0, 0, 7); ctx.fill(); ctx.fillRect(-24, -46, 48, 72); ctx.restore();
    if (p.label) tag(ctx, p.label, W / 2, 1380, P.paper, 'center');
  },

  quote(ctx, c) {
    const p = c.p;
    ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.2; ctx.drawImage(TEX, 0, 0, W, H); ctx.restore();
    txt(ctx, '“', 88, 470, { f: 'Anton', s: 340, c: P.honey, b: 'middle' });
    const lines = wrapText(ctx, p.text ?? '', W - 240, 88, 'Oswald', '600');
    lines.forEach((l, i) => txt(ctx, l, 124, 560 + i * 108, { f: 'Oswald', s: 88, c: P.paper, weight: '600' }));
    if (p.who) txt(ctx, '— ' + p.who, 124, 560 + lines.length * 108 + 60, { f: 'Bebas', s: 48, c: P.honey, track: 4 });
  },
};

// ---------------------------------------------------------------- pieces
function barrel(ctx, x, y, w, h, rot = 0, detailed = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate((rot * Math.PI) / 180);
  const bw = w, bh = h;
  ctx.fillStyle = P.ink;
  ctx.beginPath(); ctx.moveTo(-bw * 0.36, -bh / 2);
  ctx.quadraticCurveTo(-bw * 0.56, 0, -bw * 0.36, bh / 2);
  ctx.lineTo(bw * 0.36, bh / 2);
  ctx.quadraticCurveTo(bw * 0.56, 0, bw * 0.36, -bh / 2);
  ctx.closePath(); ctx.fill();
  if (detailed) {
    ctx.strokeStyle = 'rgba(233,223,201,0.5)'; ctx.lineWidth = 6;
    for (const t of [-0.42, -0.14, 0.14, 0.42]) { ctx.beginPath(); ctx.moveTo(-bw * 0.45, bh * t * 0.92); ctx.lineTo(bw * 0.45, bh * t * 0.92); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(233,223,201,0.26)'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(bw * i * 0.13, -bh * 0.47); ctx.lineTo(bw * i * 0.14, bh * 0.47); ctx.stroke(); }
    ctx.fillStyle = P.honey; ctx.beginPath(); ctx.ellipse(0, -bh / 2 + 8, bw * 0.36, 17, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function kicker(ctx, words, y) {
  const s = 42, w = measureT(ctx, words, s, 'Bebas', 5) + 64;
  ctx.fillStyle = P.red; ctx.fillRect(W / 2 - w / 2, y - 34, w, 68);
  txt(ctx, words, W / 2, y + 1, { f: 'Bebas', s, c: P.paper, a: 'center', b: 'middle', track: 5 });
}
function stampMark(ctx, x, y, words, rot = -8) {
  ctx.save(); ctx.translate(x, y); ctx.rotate((rot * Math.PI) / 180);
  ctx.strokeStyle = P.red; ctx.lineWidth = 7; rr(ctx, -160, -60, 320, 120, 10); ctx.stroke();
  txt(ctx, words, 0, 2, { f: 'Bebas', s: 52, c: P.red, a: 'center', b: 'middle', track: 2 });
  ctx.restore();
}
function ornament(ctx, x, y) {
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 150, y); ctx.lineTo(x - 24, y); ctx.moveTo(x + 24, y); ctx.lineTo(x + 150, y); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.stroke();
  ctx.fillStyle = P.red; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  ctx.restore();
}
function tag(ctx, words, x, y, bg = P.ink, align = 'left') {
  const s = 40, w = measureT(ctx, words, s, 'Bebas', 3) + 52, h = 72;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save(); ctx.translate(x0, y); ctx.rotate(-0.015);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, h - 4, w, 4);
  txt(ctx, words, w / 2, h / 2 + 1, { f: 'Bebas', s, c: bg === P.paper ? P.ink : P.paper, a: 'center', b: 'middle', track: 3 });
  ctx.restore();
}
function bubble(ctx, words, x, y, w) {
  const lines = wrapText(ctx, words, w - 44, 34, 'Inter', '700');
  const h = lines.length * 44 + 40;
  ctx.save(); ctx.fillStyle = P.paper; rr(ctx, x - w / 2, y - h / 2, w, h, 22); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 18, y + h / 2 - 4); ctx.lineTo(x, y + h / 2 + 26); ctx.lineTo(x + 14, y + h / 2 - 4); ctx.fill();
  lines.forEach((l, i) => txt(ctx, l, x, y - h / 2 + 30 + i * 44, { f: 'Inter', s: 34, c: P.ink, a: 'center', b: 'middle', weight: '700' }));
  ctx.restore();
}

window.FLAT = window.FLAT ?? { skins: {} };
window.FLAT.skins.paper = {
  accent: P.red,
  init() { TEX = paperTexture(); DOT = halftone(); },
  art(ctx, c) {
    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H);
    (arts[c.shot.art] ?? arts.headline)(ctx, c);
  },
  captions(ctx, c) {
    const y = LY.capTop + 62;
    ctx.save();
    ctx.fillStyle = 'rgba(233,223,201,0.96)'; ctx.fillRect(44, y - 52, W - 88, 104);
    ctx.fillStyle = P.ink; ctx.fillRect(44, y - 52, W - 88, 3); ctx.fillRect(44, y + 49, W - 88, 3);
    ctx.restore();
    const words = c.group, str = words.map((w) => w.word).join(' ');
    const s = fitSize(ctx, str, W - 160, 60, 'Bebas');
    ctx.save(); ctx.font = `${s}px Bebas`; ctx.letterSpacing = '2px'; ctx.textBaseline = 'middle';
    const total = ctx.measureText(str).width;
    let x = W / 2 - total / 2;
    for (const w of words) {
      const on = w === c.group[c.active];
      txt(ctx, w.word, x, y + 1, { f: 'Bebas', s, c: on ? P.red : 'rgba(25,22,18,0.66)', track: 2 });
      x += ctx.measureText(w.word + ' ').width;
    }
    ctx.restore();
  },
  frame(ctx, c) {
    ctx.save();
    // one newspaper on every picture
    ctx.fillStyle = P.ink; ctx.fillRect(66, 118, W - 132, 3); ctx.fillRect(66, 178, W - 132, 1);
    txt(ctx, 'THE DAILY POST', 66, 104, { f: 'Bebas', s: 40, c: P.ink, track: 6 });
    txt(ctx, S.script.date ?? '', W - 66, 104, { f: 'Bebas', s: 36, c: P.grey, a: 'right', track: 3 });
    // ink border and footer
    ctx.strokeStyle = 'rgba(25,22,18,0.4)'; ctx.lineWidth = 3; rr(ctx, 24, 24, W - 48, H - 48, 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(25,22,18,0.4)'; ctx.lineWidth = 2; rr(ctx, 36, 36, W - 72, H - 72, 4); ctx.stroke();
    ctx.fillStyle = P.ink; ctx.fillRect(70, LY.foot - 34, W - 140, 2);
    txt(ctx, (S.channel || 'HISTORYCAPS').toUpperCase(), 70, LY.foot + 2, { f: 'Bebas', s: 34, c: P.ink, track: 5 });
    // the run number rides with the handle, in the footer's right slot, on every skin
    const run = S.script.run ?? S.script.ep ?? '';
    txt(ctx, run ? `${S.script.handle ?? ''} · ${run}` : (S.script.handle ?? ''), W - 70, LY.foot + 2, { f: 'Bebas', s: run ? 28 : 34, c: P.grey, a: 'right', track: 4 });
    if (S.script.cta) txt(ctx, S.script.cta, W / 2, LY.capTop + 168, { f: 'Bebas', s: 30, c: 'rgba(25,22,18,0.5)', a: 'center', track: 3 });
    ctx.globalAlpha = 0.07; ctx.drawImage(TEX, 0, 0, W, H); ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,30,15,0.22)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
};

})();
