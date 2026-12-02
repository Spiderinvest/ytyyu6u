// == module wrapper: a classic script shares one global scope, so each skin keeps its own
;(() => {
// skins/stick.js — the stick-figure explainer look: ink lines on warm white, one marker colour, big questions.
// Used by Sticklabs. Everything is a doodle: a figure, a phone, a crowd, a chart, a word.

const K = { bg: '#f7f5ef', ink: '#1b1d21', blue: '#2f6fed', yellow: '#ffd23f', red: '#e5484d', grey: '#7c7f88', paper: '#ffffff' };

function fig(ctx, x, y, h, o = {}) {
  const { face = 'flat', c = K.ink, armL = 0.5, armR = 0.5, hair = null, look = 0, lw = 0, flip = 1 } = o;
  const l = lw || Math.max(7, h * 0.042), hr = h * 0.115;
  const headY = y - h + hr * 1.15, neck = headY + hr * 0.95, hip = y - h * 0.42;
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = l; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // body
  ctx.beginPath(); ctx.moveTo(x, neck); ctx.lineTo(x, hip); ctx.stroke();
  // arms: shoulder -> elbow -> hand, elbow bends with `armL/armR` (0 = down, 1 = up)
  for (const [side, a] of [[-1, armL], [1, armR]]) {
    const sx = x, sy = neck + h * 0.06;
    const ang = Math.PI / 2 - a * 2.1;   // 0 = hanging down, 1 = straight up
    const ex = sx + Math.cos(ang) * h * 0.16 * side * flip, ey = sy + Math.sin(ang) * h * 0.16;
    const a2 = ang + 0.5;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(ex + Math.cos(a2) * h * 0.13 * side * flip, ey + Math.abs(Math.sin(a2)) * h * 0.1); ctx.stroke();
  }
  // legs
  ctx.beginPath(); ctx.moveTo(x, hip); ctx.lineTo(x - h * 0.11, y); ctx.moveTo(x, hip); ctx.lineTo(x + h * 0.11, y); ctx.stroke();
  // head
  ctx.beginPath(); ctx.arc(x, headY, hr, 0, 7); ctx.fillStyle = K.bg; ctx.fill(); ctx.stroke();
  // hair
  if (hair === 'bun') { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, headY - hr * 1.15, hr * 0.34, 0, 7); ctx.fill(); }
  if (hair === 'spikes') { ctx.fillStyle = c; ctx.beginPath(); poly(ctx, [[x - hr, headY - hr * 0.55], [x - hr * 0.5, headY - hr * 1.5], [x, headY - hr * 0.7], [x + hr * 0.5, headY - hr * 1.6], [x + hr, headY - hr * 0.5]]); ctx.fill(); }
  if (hair === 'cap') { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, headY - hr * 0.15, hr * 1.02, Math.PI, 0); ctx.fill(); ctx.fillRect(x, headY - hr * 0.35, hr * 1.3 * flip, hr * 0.26); }
  // face
  ctx.fillStyle = c; const ey = headY - hr * 0.08, ex1 = x - hr * 0.34 + look * hr * 0.16, ex2 = x + hr * 0.34 + look * hr * 0.16, er = Math.max(3, hr * 0.12);
  const dot = (a, b, r) => { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); };
  const mouth = (path) => { ctx.lineWidth = Math.max(4, l * 0.55); ctx.beginPath(); path(); ctx.stroke(); };
  if (face === 'shock' || face === 'wide') { dot(ex1, ey, er * 1.7); dot(ex2, ey, er * 1.7); ctx.beginPath(); ctx.ellipse(x, headY + hr * 0.42, hr * 0.16, hr * 0.2, 0, 0, 7); ctx.fill(); }
  else if (face === 'happy') { dot(ex1, ey, er); dot(ex2, ey, er); mouth(() => ctx.arc(x, headY + hr * 0.2, hr * 0.36, 0.25, Math.PI - 0.25)); }
  else if (face === 'sad') { dot(ex1, ey, er); dot(ex2, ey, er); mouth(() => ctx.arc(x, headY + hr * 0.66, hr * 0.34, Math.PI + 0.3, -0.3)); }
  else if (face === 'smug') { dot(ex1, ey, er); dot(ex2, ey, er); mouth(() => { ctx.moveTo(x - hr * 0.28, headY + hr * 0.38); ctx.lineTo(x + hr * 0.3, headY + hr * 0.3); }); }
  else if (face === 'dead') { ctx.lineWidth = Math.max(3, l * 0.4); for (const exx of [ex1, ex2]) { ctx.beginPath(); ctx.moveTo(exx - er * 1.6, ey - er * 1.6); ctx.lineTo(exx + er * 1.6, ey + er * 1.6); ctx.moveTo(exx + er * 1.6, ey - er * 1.6); ctx.lineTo(exx - er * 1.6, ey + er * 1.6); ctx.stroke(); } mouth(() => { ctx.moveTo(x - hr * 0.2, headY + hr * 0.45); ctx.lineTo(x + hr * 0.2, headY + hr * 0.45); }); }
  else { dot(ex1, ey, er); dot(ex2, ey, er); mouth(() => { ctx.moveTo(x - hr * 0.26, headY + hr * 0.36); ctx.lineTo(x + hr * 0.26, headY + hr * 0.36); }); }
  ctx.restore();
}

function ground(ctx, y, x0 = 48, x1 = W - 48, seed = 5) {
  ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ink(ctx, [[x0, y], [x1, y]], 9, seed, 2.4); ctx.restore();
}
function marker(ctx, x, y, w, h, c = K.yellow, rot = -0.01) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = c;
  ctx.globalAlpha = 0.9; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();
}
function say(ctx, words, x, y, w, o = {}) {
  const s = o.s ?? 40, f = o.f ?? 'Inter', lines = wrapText(ctx, words, w - 50, s, f, '800');
  const h = lines.length * s * 1.28 + 44, bx = x - w / 2, by = y - h / 2;
  ctx.save(); ctx.fillStyle = K.paper; ctx.strokeStyle = K.ink; ctx.lineWidth = 7;
  rr(ctx, bx, by, w, h, 26); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 18, by + h - 6); ctx.lineTo(x - 2, by + h + 30); ctx.lineTo(x + 16, by + h - 6); ctx.fill(); ctx.stroke();
  lines.forEach((l, i) => txt(ctx, l, x, by + 22 + i * s * 1.28, { f, s, c: K.ink, a: 'center', b: 'top', weight: '800' }));
  ctx.restore();
}
function phone(ctx, x, y, w, h, o = {}) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = K.ink; rr(ctx, -w / 2, -h / 2, w, h, w * 0.13); ctx.fill();
  ctx.fillStyle = K.bg; rr(ctx, -w / 2 + 16, -h / 2 + 26, w - 32, h - 52, w * 0.09); ctx.fill();
  if (o.chat) {
    const msgs = o.chat, R = rng(3);
    msgs.forEach((m, i) => {
      const bw = Math.min(w - 90, measureT(ctx, m, 30, 'Inter', 0, '700') + 56), bh = 74;
      const bx = m.mine ? w / 2 - 34 - bw / 2 : -w / 2 + 34 + bw / 2;
      const by = -h / 2 + 90 + i * 96;
      ctx.fillStyle = m.mine ? K.blue : '#e6e4dd'; rr(ctx, bx - bw / 2, by, bw, bh, 22); ctx.fill();
      txt(ctx, m.t ?? m, bx, by + bh / 2 + 1, { f: 'Inter', s: 30, c: m.mine ? '#fff' : K.ink, a: 'center', b: 'middle', weight: '700' });
    });
  }
  ctx.restore();
}
function tower(ctx, x, y, h) {
  ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 11; ctx.lineCap = 'round';
  const w = h * 0.28;
  ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.3, y - h); ctx.moveTo(x + w, y); ctx.lineTo(x + w * 0.3, y - h); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 1; i < 6; i++) { const t = i / 6, yy = y - h * t, ww = w * (1 - t * 0.7); ctx.beginPath(); ctx.moveTo(x - ww, yy); ctx.lineTo(x + ww * 0.9, yy - h * 0.06); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y - h * 1.16); ctx.stroke();
  ctx.restore();
}

const arts = {
  title(ctx, c) {
    const p = c.p;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    const words = (p.text ?? '').toUpperCase().split(' ');
    const size = p.size ?? 118;
    const lines = []; let cur = [];
    for (const w of words) { const test = [...cur, w].join(' '); if (measure(ctx, test, size, 'Archivo') > W - 150 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); }
    if (cur.length) lines.push(cur);
    const blockH = lines.length * size * 1.02, y0 = 860 - blockH / 2;
    let gi = 0;
    lines.forEach((ln, li) => {
      const str = ln.join(' ');
      const s = fitSize(ctx, str, W - 150, size, 'Archivo');
      // a yellow marker stroke behind the last line, so the question has a "highlighter" beat
      if (p.mark !== false && li === lines.length - 1) {
        const rev = clamp((c.t - (c.beat.start + (c.beat.said[0] ?? 0))) / 0.4);
        const w = measure(ctx, str, s, 'Archivo') * rev;
        if (w > 4) marker(ctx, W / 2, y0 + li * size * 1.02 + s * 0.5, Math.max(20, w + 40), s * 0.82, K.yellow, -0.012);
      }
      ln.forEach((wd, wi) => {
        const on = c.said(gi + wi);
        ctx.save(); ctx.globalAlpha = on ? 1 : 0.16;
        // draw the whole line once, but fade the words the voice has not reached
        ctx.restore();
      });
      txt(ctx, str, W / 2, y0 + li * size * 1.02, { f: 'Archivo', s, c: K.ink, a: 'center', b: 'top', track: -3 });
      gi += ln.length;
    });
    // a small figure looking up at the question
    if (p.fig !== false) fig(ctx, W / 2, 1430, 260, { face: p.face ?? 'shock', hair: 'spikes', armL: 0.9, armR: 0.9 });
    if (p.sub) txt(ctx, p.sub, W / 2, y0 + blockH + 70, { f: 'Inter', s: 44, c: K.grey, a: 'center', weight: '700' });
  },

  stage(ctx, c) {
    const p = c.p;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    ground(ctx, 1400);
    const ps = p.people ?? [{ n: 'YOU', face: 'flat', say: 'I’m fine' }];
    ps.forEach((who, i) => {
      const x = ps.length === 1 ? W / 2 : 240 + i * ((W - 480) / Math.max(1, ps.length - 1));
      fig(ctx, x + (who.dx ?? 0), 1420, who.h ?? 690, { face: who.face ?? 'flat', hair: who.hair ?? null, armL: who.armL ?? 0.45, armR: who.armR ?? 0.45, look: who.look ?? 0 });
      if (who.n) txt(ctx, who.n, x, 1462, { f: 'Inter', s: 34, c: K.grey, a: 'center', weight: '800', track: 3 });
      if (who.say) say(ctx, who.say, x, who.sayY ?? 430, who.sayW ?? 400, { s: 42 });
    });
    if (p.label) txt(ctx, p.label, W / 2, 330, { f: 'Archivo', s: 54, c: K.blue, a: 'center', track: 1 });
  },

  phone(ctx, c) {
    const p = c.p;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    if (p.label) txt(ctx, p.label, W / 2, 330, { f: 'Archivo', s: 60, c: K.ink, a: 'center', track: -1 });
    phone(ctx, W / 2, 860, 620, 990, { chat: (p.chat ?? []).map((m, i) => ({ t: m, mine: i % 2 === 1 })) });
    if (p.badge) { ctx.fillStyle = K.red; ctx.beginPath(); ctx.arc(W - 150, 470, 74, 0, 7); ctx.fill(); txt(ctx, p.badge, W - 150, 472, { f: 'Archivo', s: 52, c: '#fff', a: 'center', b: 'middle' }); }
  },

  crowd(ctx, c) {
    const p = c.p;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    ground(ctx, 1430);
    const n = p.n ?? 9, cols = p.cols ?? 5, h = p.h ?? 460;
    for (let i = 0; i < n; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const x = 120 + col * ((W - 240) / Math.max(1, cols - 1)) + (row ? 34 : 0);
      const y = 1440 - row * 60;
      fig(ctx, x, y, h - row * 40, { face: ['flat', 'happy', 'shock', 'sad', 'smug'][i % 5], hair: ['bun', null, 'spikes', 'cap', null][i % 5] });
    }
    if (p.label) txt(ctx, p.label, W / 2, 330, { f: 'Archivo', s: 52, c: K.ink, a: 'center', track: -1 });
  },

  chart(ctx, c) {
    const p = c.p;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    const bars = p.bars ?? [90, 78, 55, 30, 6];
    const x0 = 170, y0 = 1320, bw = 110, gap = 52, maxH = 700;
    ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ink(ctx, [[x0 - 40, y0], [x0 + bars.length * (bw + gap) + 20, y0]], 9, 3);
    ink(ctx, [[x0 - 40, y0], [x0 - 40, y0 - maxH - 40]], 9, 4);
    bars.forEach((v, i) => {
      const hh = (v / 100) * maxH * easeOut(clamp((c.t - c.shot.t0 - i * 0.06) / 0.35));
      ctx.fillStyle = i === bars.length - 1 ? K.red : K.blue;
      ctx.globalAlpha = 0.9;
      rr(ctx, x0 + i * (bw + gap), y0 - hh, bw, hh, 8); ctx.fill();
      ctx.globalAlpha = 1;
      if (p.labels?.[i]) txt(ctx, p.labels[i], x0 + i * (bw + gap) + bw / 2, y0 + 46, { f: 'Inter', s: 30, c: K.grey, a: 'center', weight: '800' });
    });
    ctx.restore();
    if (p.num) txt(ctx, p.num, W / 2, 380, { f: 'Archivo', s: fitSize(ctx, p.num, W - 200, 190, 'Archivo'), c: K.ink, a: 'center', track: -4 });
    if (p.label) txt(ctx, p.label, W / 2, 480 + 90, { f: 'Inter', s: 42, c: K.grey, a: 'center', weight: '700' });
  },

  tower(ctx, c) {
    const p = c.p;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    ground(ctx, 1420);
    tower(ctx, W / 2, 1420, 780);
    // signal arcs, dying with the beat
    const live = p.live ?? 0.4;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.strokeStyle = i < live * 3 ? K.blue : 'rgba(124,127,136,0.35)'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(W / 2, 640, 150 + i * 90, -0.7, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, 640, 150 + i * 90, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
      ctx.restore();
    }
    // a big hand-drawn X over it
    if (p.kill !== false) {
      ctx.save(); ctx.strokeStyle = K.red; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ink(ctx, [[300, 500], [780, 1000]], 30, 9, 6); ink(ctx, [[780, 500], [300, 1000]], 30, 10, 6); ctx.restore();
    }
    fig(ctx, 210, 1420, 300, { face: 'shock', armL: 1, armR: 1, look: 1 });
    if (p.label) txt(ctx, p.label, W / 2, 330, { f: 'Archivo', s: 56, c: K.ink, a: 'center', track: -1 });
  },

  word(ctx, c) {
    const p = c.p;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    const words = (p.text ?? '').split(' ');
    const size = p.size ?? 190;
    const lines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [words.join(' ')];
    const y0 = 780 - (lines.length - 1) * size * 0.5;
    lines.forEach((l, i) => {
      const s = fitSize(ctx, l, W - 140, size, 'Archivo');
      if (i === lines.length - 1) marker(ctx, W / 2, y0 + i * size * 0.95, Math.min(W - 120, measure(ctx, l, s, 'Archivo') + 50), s * 0.78, p.mark ?? K.yellow, -0.014);
      txt(ctx, l, W / 2, y0 + i * size * 0.95, { f: 'Archivo', s, c: p.color ?? K.ink, a: 'center', b: 'middle', track: -4 });
    });
    if (p.sub) txt(ctx, p.sub, W / 2, y0 + lines.length * size * 0.95 + 40, { f: 'Inter', s: 46, c: K.grey, a: 'center', weight: '700' });
  },
};

window.FLAT = window.FLAT ?? { skins: {} };
window.FLAT.skins.stick = {
  accent: K.blue,
  init() {},
  art(ctx, c) {
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    (arts[c.shot.art] ?? arts.title)(ctx, c);
  },
  captions(ctx, c) {
    const y = LY.capTop + 66;
    const words = c.group, str = words.map((w) => w.word).join(' ');
    const s = fitSize(ctx, str, W - 150, 66, 'Archivo');
    const total = measureT(ctx, str, s, 'Archivo', 1);
    let x = W / 2 - total / 2;
    ctx.save(); ctx.font = `900 ${s}px Archivo`; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
    for (const w of words) {
      const on = w === c.group[c.active];
      if (on) marker(ctx, x + ctx.measureText(w.word).width / 2, y, ctx.measureText(w.word).width + 14, s * 0.92, K.yellow, -0.01);
      txt(ctx, w.word, x, y + 2, { f: 'Archivo', s, c: on ? K.ink : 'rgba(27,29,33,0.42)', weight: '900', track: 1 });
      x += ctx.measureText(w.word + ' ').width;
    }
    ctx.restore();
  },
  frame(ctx, c) {
    ctx.save();
    // the top strip: the channel and the question being answered
    ctx.fillStyle = K.ink; ctx.fillRect(60, 130, 84, 8);
    txt(ctx, (S.channel || 'STICKLABS').toUpperCase(), 60, 112, { f: 'Inter', s: 34, c: K.ink, weight: '900', track: 4 });
    if (S.script.kicker) txt(ctx, S.script.kicker, W - 60, 112, { f: 'Inter', s: 32, c: K.grey, a: 'right', weight: '700', track: 2 });
    // footer
    ctx.fillStyle = 'rgba(27,29,33,0.18)'; ctx.fillRect(60, LY.foot - 30, W - 120, 2);
    txt(ctx, S.script.handle ?? '', 60, LY.foot + 6, { f: 'Inter', s: 32, c: K.grey, weight: '700', track: 2 });
    txt(ctx, S.channel ? `${S.script.run ?? S.script.ep ?? ''}` : '', W - 60, LY.foot + 6, { f: 'Inter', s: 32, c: K.grey, a: 'right', weight: '700', track: 2 });
    if (S.script.cta) txt(ctx, S.script.cta, W / 2, LY.capTop + 176, { f: 'Inter', s: 30, c: 'rgba(27,29,33,0.45)', a: 'center', weight: '700' });
    ctx.restore();
  },
};

})();
