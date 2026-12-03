// == module wrapper: a classic script shares one global scope, so each skin keeps its own
;(() => {
// skins/quiz.js - the Brain Check look: an electric yellow field, a white board card on a grid,
// a ring that closes one segment per second, black type in all caps, and nothing else.
// The identity rules live in channels/braincheck/channel.json under "identity"; this skin is the
// drawing of them, so a change here that is not in the pack is a change the pack should veto.

const Q = { yellow: '#FFE500', ink: '#0A0A0A', card: '#FFFFFF' };
const INK = Q.ink, YEL = Q.yellow, CARD = Q.card;

// --- the frame furniture -------------------------------------------------
// header + the ring. Drawn in over() so it survives every cut, and the ring is a function of t,
// so a still at 9.4 s is the same ring whether it is drawn first or last.
function header(ctx, c) {
  txt(ctx, S.channel || 'BRAIN CHECK', 62, 112, { f: 'Inter', s: 26, c: INK, weight: '900', track: 5 });
  ctx.fillStyle = INK; ctx.fillRect(62, 128, 58, 6);
  const label = String(c.p.series ?? S.script.ep ?? '').toUpperCase();
  if (label) txt(ctx, label, 1018, 112, { f: 'Inter', s: 24, c: INK, a: 'right', weight: '800', track: 4 });
}

function ring(ctx, c) {
  const cx = 540, cy = 198, r = 56;
  const start = S.script.ringStart ?? 0.5;
  const dur = S.script.ringDur ?? 12;
  const p = clamp((c.t - start) / dur);
  // one segment per second of the clock: the ring closes on the word "time"
  const n = Math.max(4, Math.round(dur));
  const step = 360 / n;
  for (let i = 0; i < n; i++) {
    const a0 = ((-90 + i * step + 2) * Math.PI) / 180;
    const a1 = ((-90 + (i + 1) * step - 4) * Math.PI) / 180;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1);
    ctx.lineWidth = 13; ctx.lineCap = 'butt';
    ctx.strokeStyle = i < Math.floor(p * n + 1e-6) ? INK : 'rgba(10,10,10,0.16)';
    ctx.stroke();
  }
  const left = Math.max(0, Math.ceil((1 - p) * dur - 1e-6));
  txt(ctx, String(left), cx, cy + 3, { f: 'Archivo', s: 42, c: INK, a: 'center', b: 'middle' });
}

function board(ctx) {
  ctx.save();
  ctx.fillStyle = CARD; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rr(ctx, 72, 300, 936, 1010, 0); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function tag(ctx, str, y = 382) {
  if (!str) return;
  txt(ctx, String(str).toUpperCase(), 540, y, { f: 'Inter', s: 28, c: INK, a: 'center', weight: '900', track: 7 });
}

function note(ctx, str) {
  if (!str) return;
  txt(ctx, String(str).toUpperCase(), 540, 1246, { f: 'Inter', s: 32, c: 'rgba(10,10,10,0.55)', a: 'center', weight: '800', track: 4 });
}

// --- the pictures --------------------------------------------------------
const TERMS = [2, 6, 12, 20, 30];

const arts = {
  // the puzzle, its terms, and the missing cell. Each term lights when the voice says it.
  board(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    const terms = p.terms ?? TERMS;
    tag(ctx, p.tag ?? 'PUZZLE');
    const colX = [228, 540, 852], rowY = [640, 940];
    terms.forEach((n, i) => {
      const x = colX[i % 3], y = rowY[Math.floor(i / 3)];
      const on = !!(p.all || c.said(i));
      const since = c.t - (c.beat.start + (c.beat.said[i] ?? 0));
      const pop = on ? 1 + 0.1 * (1 - clamp(since / 0.24)) : 1;
      ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
      txt(ctx, String(n), 0, 0, { f: 'Archivo', s: 120, c: on ? INK : 'rgba(10,10,10,0.28)', a: 'center', b: 'middle' });
      ctx.restore();
      if (on) { ctx.fillStyle = YEL; ctx.fillRect(x - 56, y + 76, 112, 10); }
    });
    const qx = colX[2], qy = rowY[1];
    ctx.save(); ctx.fillStyle = INK; rr(ctx, qx - 74, qy - 92, 148, 184, 0); ctx.fill(); ctx.restore();
    txt(ctx, '?', qx, qy + 6, { f: 'Archivo', s: 124, c: YEL, a: 'center', b: 'middle' });
    note(ctx, p.note);
  },

  // the reveal of the rule: gaps, appearing one at a time
  steps(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, p.tag ?? 'THE GAPS');
    const terms = p.terms ?? TERMS;
    const deltas = p.deltas ?? [4, 6, 8, 10, 12];
    const show = p.show ?? 0;
    const x0 = 230, x1 = 850, step = (x1 - x0) / (terms.length - 1);
    terms.forEach((n, i) => {
      const x = x0 + step * i, y = 600;
      txt(ctx, String(n), x, y, { f: 'Archivo', s: 66, c: INK, a: 'center', b: 'middle' });
    });
    deltas.forEach((d, i) => {
      const on = i < show;
      const x = x0 + step * (i + 0.5), y = 790;
      if (!on) return;
      const since = c.t - c.shot.t0 - i * 0.22;
      const pop = 1 + 0.16 * (1 - clamp(since / 0.26));
      ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
      txt(ctx, `+${d}`, 0, 0, { f: 'Archivo', s: 58, c: INK, a: 'center', b: 'middle' });
      ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(10,10,10,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(x0 + step * i, 690); ctx.lineTo(x0 + step * i, 940); ctx.stroke(); ctx.restore();
    });
    if (p.note) {
      ctx.save(); ctx.fillStyle = INK; ctx.fillRect(120, 1010, 840, 4); ctx.restore();
      txt(ctx, String(p.note).toUpperCase(), 540, 1100, { f: 'Archivo', s: 54, c: INK, a: 'center', b: 'middle' });
    }
  },

  // the answer, stamped in on the tick
  answer(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, p.tag ?? 'THE ANSWER', 396);
    if (p.small) txt(ctx, String(p.small).toUpperCase(), 540, 520, { f: 'Inter', s: 30, c: 'rgba(10,10,10,0.6)', a: 'center', weight: '800', track: 5 });
    const pop = 1 + 0.14 * (1 - clamp(c.local / 0.22));
    ctx.save(); ctx.translate(540, 780); ctx.scale(pop, pop);
    txt(ctx, String(p.big ?? '42'), 0, 0, { f: 'Archivo', s: 340, c: INK, a: 'center', b: 'middle' });
    ctx.restore();
    ctx.fillStyle = YEL; ctx.fillRect(300, 990, 480, 16);
    note(ctx, p.note ?? 'THE RULE IS THE ANSWER');
  },

  // spot it: a grid of triangles, exactly one of them upside down. The board is data ("cells"),
  // so the cell the ring draws is the cell the answer key checked.
  spots(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, p.tag ?? 'SPOT IT');
    const n = p.n ?? 6, cells = p.cells ?? [], off = p.offsets ?? [];
    const gw = 828, gh = 760, x0 = 540 - gw / 2, y0 = 430;
    const cw = gw / n, ch = gh / n;
    const ans = p.answerIndex ?? -1, revealed = !!p.reveal;
    for (let i = 0; i < n * n; i++) {
      const r = Math.floor(i / n), col = i % n;
      const cx = x0 + cw * (col + 0.5) + (off[i]?.[0] ?? 0), cy = y0 + ch * (r + 0.5) + (off[i]?.[1] ?? 0);
      const w = cw * 0.66, h = ch * 0.66;
      ctx.save(); ctx.translate(cx, cy);
      if (cells[i] === 1) ctx.rotate(Math.PI);           // the one pointing down
      ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath();
      ctx.fillStyle = revealed && i !== ans ? 'rgba(10,10,10,0.18)' : INK;
      ctx.fill();
      ctx.restore();
    }
    if (revealed && ans >= 0) {
      const r = Math.floor(ans / n), col = ans % n;
      const cx = x0 + cw * (col + 0.5) + (off[ans]?.[0] ?? 0), cy = y0 + ch * (r + 0.5) + (off[ans]?.[1] ?? 0);
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(cw, ch) * 0.54, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    note(ctx, p.note);
  },

  // the checker shadow: one board, a painted shadow, and two squares that are the same grey.
  // The squares are data in the shot (`squares`), so episodes/2026-12-05-checker-shadow/check-illusion.mjs
  // can sample the pixels this draws instead of trusting the voice.
  illusion(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, p.tag ?? 'SAME GREY?');
    const BX = 148, BY = 420, N = 8, S = 98;
    const light = '#e8e8e8', dark = '#242424';
    // the shadow is one diagonal band from the top right down to the bottom left: 0 is full light,
    // 1 is full shadow, and the 0.10 is the penumbra - a hard edge reads as a painting error.
    const shade = (r, col) => clamp(((col + 0.5) / N + 0.9 * (r + 0.5) / N - 1.0) / 0.10);
    const dim = (hex, k) => {
      const n = parseInt(hex.slice(1), 16);
      const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - 0.64 * k)));
      return `rgb(${ch[0]},${ch[1]},${ch[2]})`;
    };
    for (let r = 0; r < N; r++) for (let col = 0; col < N; col++) {
      ctx.fillStyle = dim((r + col) % 2 ? dark : light, shade(r, col));
      ctx.fillRect(BX + col * S, BY + r * S, S, S);
    }
    // the two squares are painted flat on top of the shadow: identical fill, different surroundings
    (p.squares ?? []).forEach(([x, y], i) => {
      ctx.fillStyle = p.color ?? '#7d7d7d';
      ctx.fillRect(x - S / 2, y - S / 2, S, S);
      const lx = x + S * (i ? 0.72 : -0.72), ly = y + S * (i ? 0.72 : -0.72);
      ctx.save(); ctx.translate(lx, ly);
      ctx.fillStyle = CARD; ctx.fillRect(-30, -30, 60, 60);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-30, -30, 60, 60);
      txt(ctx, i ? 'B' : 'A', 0, 2, { f: 'Archivo', s: 40, c: INK, a: 'center', b: 'middle' });
      ctx.restore();
    });
    note(ctx, p.note);
  },

  // the reveal: the two squares lifted off the board, side by side, the same flat grey
  swatch(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, p.tag ?? 'THE SAME PIXEL', 396);
    const w = 300, h = 300, y = 700;
    [[540 - 200, 'A'], [540 + 200, 'B']].forEach(([x, l]) => {
      ctx.fillStyle = p.color ?? '#7d7d7d';
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      txt(ctx, l, x, y + h / 2 + 56, { f: 'Archivo', s: 44, c: INK, a: 'center', b: 'middle' });
    });
    txt(ctx, String(p.value ?? '#7D7D7D'), 540, 1140, { f: 'Inter', s: 40, c: INK, a: 'center', weight: '900', track: 6 });
    note(ctx, p.note);
  },

  // the clock runs out
  time(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    ctx.save(); ctx.fillStyle = 'rgba(10,10,10,0.07)'; rr(ctx, 72, 300, 936, 1010, 0); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(540, 760); ctx.rotate(-0.055);
    ctx.strokeStyle = INK; ctx.lineWidth = 14; rr(ctx, -330, -150, 660, 300, 0); ctx.stroke();
    ctx.restore();
    txt(ctx, 'TIME', 540, 760, { f: 'Archivo', s: 230, c: INK, a: 'center', b: 'middle' });
    note(ctx, c.p.note ?? 'NO SECOND TRY');
  },

  // a written puzzle: the question on the card, one line at a time. The lines are data in the shot,
  // so the question on screen is the question the answer key checked.
  problem(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, p.tag ?? 'THE QUESTION', 382);
    const lines = p.lines ?? [];
    let y = lines.length > 2 ? 570 : 620;
    lines.forEach((l, i) => {
      const last = i === lines.length - 1;
      const s = fitSize(ctx, String(l), 840, last ? 78 : 60, 'Archivo');
      txt(ctx, String(l), 540, y, { f: 'Archivo', s, c: INK, a: 'center', b: 'middle' });
      y += Math.round(s * 1.5);
    });
    note(ctx, p.note);
  },

  // the arithmetic, one row per said word. The last row is the one the answer comes from,
  // so it is the only row that gets the rule under it.
  working(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, p.tag ?? 'THE SUM', 382);
    const rows = p.rows ?? [];
    const y0 = 700 - rows.length * 62;
    rows.forEach((r, i) => {
      const on = !!(p.all || c.said(i) || i === rows.length - 1 && c.beat.said.length <= i + 1);
      if (!on) return;
      const s = fitSize(ctx, String(r), 840, 64, 'Archivo');
      const y = y0 + i * 150;
      const last = i === rows.length - 1;
      txt(ctx, String(r), 540, y, { f: 'Archivo', s, c: last ? INK : 'rgba(10,10,10,0.55)', a: 'center', b: 'middle' });
      if (last) { ctx.save(); ctx.fillStyle = YEL; ctx.fillRect(540 - 190, y + 54, 380, 12); ctx.restore(); }
    });
    note(ctx, p.note);
  },

  // the ask
  cta(ctx, c) {
    ctx.fillStyle = YEL; ctx.fillRect(0, 0, W, H);
    board(ctx);
    const p = c.p;
    tag(ctx, 'YOUR TURN', 400);
    txt(ctx, String(p.line1 ?? 'DID YOU GET IT?'), 540, 640, { f: 'Archivo', s: fitSize(ctx, String(p.line1 ?? 'DID YOU GET IT?'), 840, 96, 'Archivo'), c: INK, a: 'center', b: 'middle' });
    if (p.line2) txt(ctx, String(p.line2).toUpperCase(), 540, 790, { f: 'Inter', s: 42, c: INK, a: 'center', b: 'middle', weight: '800', track: 2 });
    if (p.line3) txt(ctx, String(p.line3).toUpperCase(), 540, 900, { f: 'Inter', s: 30, c: 'rgba(10,10,10,0.55)', a: 'center', b: 'middle', weight: '800', track: 3 });
    // the ring is the mark here: it closes around the question mark, exactly as the pack says
    const mx = 540, my = 1080, r = 90;
    ctx.save();
    ctx.beginPath(); ctx.arc(mx, my, r, (-90 * Math.PI) / 180, (240 * Math.PI) / 180);
    ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    txt(ctx, '?', mx, my + 4, { f: 'Archivo', s: 130, c: INK, a: 'center', b: 'middle' });
  },
};

window.FLAT = window.FLAT ?? { skins: {} };
window.FLAT.skins.quiz = {
  accent: YEL,
  init() {},
  art(ctx, c) {
    (arts[c.shot.art] ?? arts.board)(ctx, c);
  },
  over(ctx, c) {
    header(ctx, c);
    ring(ctx, c);
  },
  captions(ctx, c) {
    const y = LY.capTop + 8, h = 152;
    ctx.save(); ctx.fillStyle = INK; ctx.fillRect(40, y, 1000, h); ctx.restore();
    const words = c.group;
    if (!words.length) return;
    const up = words.map((w) => String(w.word).toUpperCase());
    const s = fitSize(ctx, up.join(' '), 900, 58, 'Archivo');
    const gap = measure(ctx, ' ', s, 'Archivo');
    const widths = up.map((w) => measure(ctx, w, s, 'Archivo') + gap);
    const total = widths.reduce((a, b) => a + b, 0) - gap;
    let x = 540 - total / 2;
    words.forEach((w, i) => {
      const on = w === c.group[c.active];
      txt(ctx, up[i], x, y + h / 2 + 2, { f: 'Archivo', s, c: on ? YEL : '#FFFFFF', b: 'middle' });
      x += widths[i];
    });
  },
  frame(ctx) {
    txt(ctx, S.script.handle ?? '@braincheck', 62, LY.foot, { f: 'Inter', s: 26, c: 'rgba(10,10,10,0.62)', weight: '800', track: 3 });
    // the two live cuts went out with the slogan in this slot; the number is in the header (PUZZLE 001),
    // so this stays until PUZZLE 003, when the run can move here without changing what the first two show
    txt(ctx, 'THINK. TEST. REVEAL.', 1018, LY.foot, { f: 'Inter', s: 24, c: 'rgba(10,10,10,0.62)', a: 'right', weight: '800', track: 3 });
  },
};

})();
