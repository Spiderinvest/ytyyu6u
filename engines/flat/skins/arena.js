// == module wrapper: a classic script shares one global scope, so each skin keeps its own
;(() => {
// skins/arena.js — the game-prototype look: dark UI, a grid, neon, a counter that climbs.
// Used by Blitzstudios (a run through a prototype) and Blitzstudios+ (one mechanic, one puzzle to solve).

const A = { bg: '#0a0c11', panel: '#141a24', line: '#232c3a', ink: '#e9eef8', dim: '#7e8aa0', lime: '#b8ff3c', mag: '#ff3c8e', cyan: '#3ce0ff', red: '#ff4d4d' };

function glow(ctx, c, blur = 34) { ctx.shadowColor = c; ctx.shadowBlur = blur; }
function pill(ctx, x, y, w, h, o = {}) {
  ctx.save();
  ctx.fillStyle = o.fill ?? 'rgba(20,26,36,0.92)'; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
}
function grid(ctx, o = {}) {
  const s = o.s ?? 90, a = o.a ?? 0.5;
  ctx.save(); ctx.strokeStyle = `rgba(58,74,96,${a * 0.5})`; ctx.lineWidth = 1.5;
  for (let x = 0; x <= W; x += s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function hudTop(ctx, c) {
  const p = c.p;
  // brand
  ctx.save();
  txt(ctx, S.channel || 'BLITZ', 62, 118, { f: 'Inter', s: 34, c: A.ink, weight: '900', track: 5 });
  ctx.fillStyle = A.lime; glow(ctx, A.lime, 18); ctx.fillRect(62, 134, 46, 6); ctx.restore();
  // the counter: floor / depth / combo
  if (p.counter != null) {
    const label = (p.counterLabel ?? 'FLOOR').toUpperCase();
    pill(ctx, W - 62 - 300, 78, 300, 96, { stroke: 'rgba(184,255,60,0.35)' });
    txt(ctx, label, W - 62 - 150, 100, { f: 'Inter', s: 24, c: A.dim, a: 'center', weight: '800', track: 4 });
    ctx.save(); glow(ctx, A.lime, 22);
    txt(ctx, String(p.counter), W - 62 - 150, 138, { f: 'Inter', s: 52, c: A.lime, a: 'center', b: 'middle', weight: '900', track: -1 });
    ctx.restore();
  }
  // objective
  if (p.objective) {
    const s = 30, w = measureT(ctx, p.objective, s, 'Inter', 0, '800') + 64;
    pill(ctx, W / 2 - w / 2, 250, w, 66, { fill: 'rgba(184,255,60,0.12)', stroke: 'rgba(184,255,60,0.4)' });
    txt(ctx, p.objective, W / 2, 285, { f: 'Inter', s, c: A.lime, a: 'center', b: 'middle', weight: '800', track: 1 });
  }
}
function bar(ctx, x, y, w, h, k, c) {
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.08)'; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = c; glow(ctx, c, 20); rr(ctx, x, y, Math.max(h, w * clamp(k)), h, h / 2); ctx.fill(); ctx.restore();
}

const arts = {
  elevator(ctx, c) {
    const p = c.p;
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H); grid(ctx, { a: 0.4 });
    // the shaft: floor lines scrolling past as the car goes down
    const floor = p.counter ?? 1, speed = p.speed ?? 1;
    const carY = 780 + Math.sin(c.t * 1.4) * 6;
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const f = floor - 1 + i;
      const y = carY - 300 + i * 78 - ((c.t * speed * 40) % 78);
      const big = f % 10 === 0;
      ctx.fillStyle = big ? 'rgba(184,255,60,0.14)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(0, y, W, big ? 22 : 10);
      txt(ctx, String(f), 90, y - 6, { f: 'Inter', s: big ? 40 : 26, c: big ? A.lime : A.dim, weight: '800' });
      if (big && p.names?.[f]) txt(ctx, p.names[f], 170, y - 8, { f: 'Inter', s: 26, c: A.lime, weight: '700' });
    }
    ctx.restore();
    // the car
    ctx.save(); ctx.fillStyle = A.panel; ctx.strokeStyle = A.lime; ctx.lineWidth = 5; glow(ctx, A.lime, 26);
    rr(ctx, W / 2 - 210, carY - 190, 420, 380, 22); ctx.fill(); ctx.stroke(); ctx.restore();
    // the button panel on the right
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.04)'; rr(ctx, W - 200, 470, 140, 700, 20); ctx.fill();
    for (let i = 0; i < 9; i++) {
      const by = 510 + i * 72, on = i === (floor - 1) % 9;
      ctx.beginPath(); ctx.arc(W - 130, by, 21, 0, 7); ctx.fillStyle = on ? A.lime : '#2a3344'; ctx.fill();
      if (on) { glow(ctx, A.lime, 26); ctx.fill(); }
    }
    ctx.restore();
    // a figure riding, small, in the car
    const fx = W / 2, fy = carY + 160;
    ctx.save(); ctx.strokeStyle = A.ink; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(fx, fy - 190, 36, 0, 7); ctx.fillStyle = A.bg; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx, fy - 152); ctx.lineTo(fx, fy - 40); ctx.moveTo(fx, fy - 120); ctx.lineTo(fx - 44, fy - 70); ctx.moveTo(fx, fy - 120); ctx.lineTo(fx + 44, fy - 70);
    ctx.moveTo(fx, fy - 40); ctx.lineTo(fx - 34, fy); ctx.moveTo(fx, fy - 40); ctx.lineTo(fx + 34, fy); ctx.stroke(); ctx.restore();
    if (p.label) txt(ctx, p.label, W / 2, 1352, { f: 'Inter', s: 44, c: A.dim, a: 'center', weight: '800', track: 2 });
  },

  mine(ctx, c) {
    const p = c.p;
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H);
    // strata
    const bands = [['#161b24', 380], ['#1d2531', 300], ['#141924', 340], ['#20283380', 280], ['#12161d', 620]];
    const top = 300 - ((c.t * 8) % 30);
    bands.reduce((y, [col, h]) => { ctx.fillStyle = col; ctx.fillRect(0, y, W, h); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, y, W, 2); return y + h; }, top);
    // gems
    const R = rng(7);
    for (let i = 0; i < 26; i++) {
      const x = R() * W, y = 360 + R() * 1000, r = 6 + R() * 12;
      ctx.fillStyle = i % 7 === 0 ? A.cyan : i % 5 === 0 ? A.lime : 'rgba(255,255,255,0.14)';
      if (i % 5 === 0) glow(ctx, ctx.fillStyle, 18);
      ctx.beginPath(); poly(ctx, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]]); ctx.fill();
    }
    // the drill coming down from the top with a depth ruler
    const d = p.depth ?? 12;
    ctx.save();
    ctx.fillStyle = A.panel; rr(ctx, W / 2 - 46, 250, 92, 260, 10); ctx.fill();
    ctx.strokeStyle = A.lime; ctx.lineWidth = 6; glow(ctx, A.lime, 24);
    poly(ctx, [[W / 2 - 70, 510], [W / 2 + 70, 510], [W / 2, 700]]); ctx.fillStyle = A.lime; ctx.fill();
    ctx.restore();
    ctx.save(); txt(ctx, `${d} m`, W / 2, 800, { f: 'Inter', s: 96, c: A.ink, a: 'center', b: 'middle', weight: '900', track: -3 }); ctx.restore();
    bar(ctx, 200, 1340, W - 400, 26, d / 100, A.lime);
    if (p.label) txt(ctx, p.label, W / 2, 1240, { f: 'Inter', s: 44, c: A.dim, a: 'center', weight: '800', track: 2 });
  },

  board(ctx, c) {
    const p = c.p;
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H); grid(ctx, { s: 108, a: 1 });
    // the arena floor
    ctx.save(); ctx.fillStyle = 'rgba(20,26,36,0.9)'; ctx.strokeStyle = 'rgba(60,224,255,0.35)'; ctx.lineWidth = 4;
    rr(ctx, 70, 420, W - 140, 900, 24); ctx.fill(); ctx.stroke(); ctx.restore();
    // the target: a bug
    const bx = p.bugX ?? 620, by = p.bugY ?? 820, br = p.bugR ?? 90;
    ctx.save(); ctx.strokeStyle = A.mag; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(bx + s * br * 0.7, by - 20 + i * 34); ctx.lineTo(bx + s * (br + 50), by - 50 + i * 44); ctx.stroke(); }
    ctx.fillStyle = A.mag; glow(ctx, A.mag, 30); ctx.beginPath(); ctx.ellipse(bx, by, br, br * 0.78, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(10,12,17,0.8)'; ctx.beginPath(); ctx.ellipse(bx, by - br * 0.35, br * 0.62, br * 0.4, 0, 0, 7); ctx.fill(); ctx.restore();
    // the towers (what you build)
    (p.towers ?? [[150, 1180, 120], [300, 1120, 150]]).forEach(([x, y, s]) => {
      ctx.save(); ctx.fillStyle = A.cyan; glow(ctx, A.cyan, 26); rr(ctx, x, y - s, s, s, 12); ctx.fill(); ctx.restore();
    });
    // a path line
    if (p.path !== false) {
      ctx.save(); ctx.strokeStyle = 'rgba(184,255,60,0.95)'; ctx.lineWidth = 8; ctx.setLineDash([18, 16]); ctx.lineDashOffset = -c.t * 90; glow(ctx, A.lime, 20);
      ctx.beginPath(); ctx.moveTo(300, 1180); ctx.quadraticCurveTo(560, 700, bx - br, by + 40); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.setLineDash([]); ctx.fillStyle = A.lime; glow(ctx, A.lime, 24);
      ctx.beginPath(); ctx.arc(bx - br - 10, by + 44, 16, 0, 7); ctx.fill(); ctx.restore();
    }
    if (p.prompt) {
      const s = 34, w = measureT(ctx, p.prompt, s, 'Inter', 1, '900') + 60;
      pill(ctx, W / 2 - w / 2, 320, w, 74, { fill: 'rgba(255,60,142,0.14)', stroke: 'rgba(255,60,142,0.5)' });
      txt(ctx, p.prompt, W / 2, 359, { f: 'Inter', s, c: A.mag, a: 'center', b: 'middle', weight: '900', track: 1 });
    }
    if (p.pause) {
      const s = 30, w = measureT(ctx, p.pause, s, 'Inter', 2, '800') + 56;
      pill(ctx, W / 2 - w / 2, 1360, w, 66, { fill: 'rgba(60,224,255,0.12)', stroke: 'rgba(60,224,255,0.45)' });
      txt(ctx, p.pause, W / 2, 1395, { f: 'Inter', s, c: A.cyan, a: 'center', b: 'middle', weight: '800', track: 2 });
    }
  },

  combo(ctx, c) {
    const p = c.p;
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H); grid(ctx, { s: 120, a: 0.8 });
    // pegs
    (p.pegs ?? [[200, 520], [420, 640], [660, 540], [840, 700], [300, 880], [600, 940], [880, 1020]]).forEach(([x, y]) => {
      ctx.save(); ctx.fillStyle = A.panel; ctx.strokeStyle = 'rgba(60,224,255,0.6)'; ctx.lineWidth = 4; glow(ctx, A.cyan, 14);
      ctx.beginPath(); ctx.arc(x, y, 28, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    });
    // the solution, drawn: a continuous polyline through the board. The nine-dots puzzle is the first
    // one whose answer is a line rather than a number, so the skin has to be able to draw it.
    if (Array.isArray(p.lines) && p.lines.length > 1) {
      ctx.save(); ctx.strokeStyle = A.lime; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      glow(ctx, A.lime, 30); ctx.beginPath();
      p.lines.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke(); ctx.restore();
      const [sx, sy] = p.lines[0];
      ctx.save(); ctx.fillStyle = A.lime; glow(ctx, A.lime, 24); ctx.beginPath(); ctx.arc(sx, sy, 12, 0, 7); ctx.fill(); ctx.restore();
    }
    // the ball (a puzzle can drop it: the dots are the board, not a run)
    const n = p.combo ?? 7;
    if (p.ball !== false) {
      const t = clamp((c.t - c.shot.t0) / Math.max(0.4, c.dur));
      const bx = 200 + t * 700, by = 600 + Math.sin(t * Math.PI * 3) * 220;
      ctx.save(); ctx.fillStyle = A.lime; glow(ctx, A.lime, 34); ctx.beginPath(); ctx.arc(bx, by, 40, 0, 7); ctx.fill(); ctx.restore();
    }
    // the counter: the number the beat is about, popping on the cut. `count`/`countLabel` let a board
    // count lines instead of a combo.
    const big = p.count != null ? String(p.count) : `x${n}`;
    const pop = 1 + 0.22 * (1 - clamp((c.t - c.shot.t0) / 0.16));
    ctx.save(); ctx.translate(W / 2, 1210); ctx.scale(pop, pop); glow(ctx, A.mag, 40);
    txt(ctx, big, 0, 0, { f: 'Inter', s: fitSize(ctx, big, 640, 200, 'Inter', '900'), c: A.mag, a: 'center', b: 'middle', weight: '900', track: -6 });
    ctx.restore();
    txt(ctx, p.countLabel ?? 'COMBO', W / 2, 1350, { f: 'Inter', s: 40, c: A.dim, a: 'center', weight: '800', track: 8 });
    if (p.label) txt(ctx, p.label, W / 2, 330, { f: 'Inter', s: 46, c: A.ink, a: 'center', weight: '900', track: 1 });
  },

  fail(ctx, c) {
    const p = c.p;
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H); grid(ctx, { a: 0.5 });
    ctx.save(); const g = ctx.createRadialGradient(W / 2, 800, 100, W / 2, 800, 900);
    g.addColorStop(0, 'rgba(255,77,77,0)'); g.addColorStop(1, 'rgba(255,77,77,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    const land = clamp((c.t - c.shot.t0) / 0.12), sc = lerp(1.8, 1, easeOut(land));
    ctx.save(); ctx.translate(W / 2, 780); ctx.scale(sc, sc); ctx.globalAlpha = land;
    glow(ctx, A.red, 50); txt(ctx, p.text ?? 'FAILED', 0, 0, { f: 'Inter', s: fitSize(ctx, p.text ?? 'FAILED', W - 200, 170, 'Inter', '900'), c: A.red, a: 'center', b: 'middle', weight: '900', track: -6 });
    ctx.restore();
    if (p.label) txt(ctx, p.label, W / 2, 1000, { f: 'Inter', s: 48, c: A.ink, a: 'center', weight: '800' });
    if (p.retry !== false) {
      const s = 36, w = measureT(ctx, 'PRESS R TO RETRY', s, 'Inter', 3, '900') + 70;
      pill(ctx, W / 2 - w / 2, 1180, w, 84, { stroke: 'rgba(255,255,255,0.2)' });
      txt(ctx, 'PRESS R TO RETRY', W / 2, 1223, { f: 'Inter', s, c: A.ink, a: 'center', b: 'middle', weight: '900', track: 3 });
    }
  },

  win(ctx, c) {
    const p = c.p;
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H); grid(ctx, { a: 0.7 });
    ctx.save(); const g = ctx.createRadialGradient(W / 2, 800, 80, W / 2, 800, 900);
    g.addColorStop(0, 'rgba(184,255,60,0.22)'); g.addColorStop(1, 'rgba(184,255,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    // confetti
    const R = rng(21);
    for (let i = 0; i < 60; i++) {
      const x = R() * W, y = ((R() * H + c.t * (140 + R() * 220)) % H);
      ctx.save(); ctx.translate(x, y); ctx.rotate(c.t * 3 + i); ctx.fillStyle = [A.lime, A.mag, A.cyan][i % 3]; ctx.globalAlpha = 0.9;
      ctx.fillRect(-6, -12, 12, 24); ctx.restore();
    }
    const land = clamp((c.t - c.shot.t0) / 0.14), sc = lerp(1.6, 1, easeOut(land));
    ctx.save(); ctx.translate(W / 2, 700); ctx.scale(sc, sc); ctx.globalAlpha = land;
    glow(ctx, A.lime, 60); txt(ctx, p.text ?? 'SOLVED', 0, 0, { f: 'Inter', s: 150, c: A.lime, a: 'center', b: 'middle', weight: '900', track: -5 });
    ctx.restore();
    if (p.stat) {
      ctx.save(); ctx.fillStyle = A.panel; ctx.strokeStyle = 'rgba(184,255,60,0.4)'; ctx.lineWidth = 4; rr(ctx, 140, 900, W - 280, 300, 26); ctx.fill(); ctx.stroke();
      txt(ctx, p.statLabel ?? 'TIME', W / 2, 960, { f: 'Inter', s: 34, c: A.dim, a: 'center', weight: '800', track: 6 });
      txt(ctx, p.stat, W / 2, 1070, { f: 'Inter', s: 120, c: A.ink, a: 'center', b: 'middle', weight: '900', track: -3 });
      ctx.restore();
    }
    if (p.label) txt(ctx, p.label, W / 2, 1300, { f: 'Inter', s: 44, c: A.dim, a: 'center', weight: '800' });
  },

  hud(ctx, c) {
    const p = c.p;
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H); grid(ctx, { a: 0.6 });
    txt(ctx, p.num ?? '0', W / 2, 820, { f: 'Inter', s: fitSize(ctx, p.num ?? '0', W - 160, 300, 'Inter', '900'), c: A.lime, a: 'center', b: 'middle', weight: '900', track: -8 });
    if (p.label) txt(ctx, p.label, W / 2, 520, { f: 'Inter', s: 48, c: A.ink, a: 'center', weight: '900', track: 2 });
    if (p.body) para(ctx, p.body, W / 2, 1000, { s: 40, f: 'Inter', c: A.dim, maxW: W - 260, lh: 1.3, a: 'center', weight: '600' });
  },
};

window.FLAT = window.FLAT ?? { skins: {} };
window.FLAT.skins.arena = {
  accent: A.lime,
  init() {},
  art(ctx, c) {
    ctx.fillStyle = A.bg; ctx.fillRect(0, 0, W, H);
    (arts[c.shot.art] ?? arts.hud)(ctx, c);
  },
  over(ctx, c) { hudTop(ctx, c); },
  captions(ctx, c) {
    const y = LY.capTop + 70;
    const words = c.group, str = words.map((w) => w.word).join(' ');
    const s = fitSize(ctx, str, W - 170, 62, 'Inter', '900');
    const total = measureT(ctx, str, s, 'Inter', 1, '900');
    ctx.save();
    pill(ctx, W / 2 - total / 2 - 34, y - 50, total + 68, 100, { fill: 'rgba(10,12,17,0.86)', stroke: 'rgba(255,255,255,0.10)' });
    let x = W / 2 - total / 2;
    ctx.font = `900 ${s}px Inter`; ctx.textBaseline = 'middle';
    for (const w of words) {
      const on = w === c.group[c.active];
      if (on) { ctx.save(); glow(ctx, A.lime, 18); txt(ctx, w.word, x, y + 1, { f: 'Inter', s, c: A.lime, weight: '900', track: 1 }); ctx.restore(); }
      else txt(ctx, w.word, x, y + 1, { f: 'Inter', s, c: 'rgba(233,238,248,0.55)', weight: '900', track: 1 });
      x += ctx.measureText(w.word + ' ').width;
    }
    ctx.restore();
  },
  frame(ctx, c) {
    ctx.save();
    // scanlines + vignette: the picture looks like a game capture
    ctx.globalAlpha = 0.06; ctx.fillStyle = '#000';
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 3);
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.8);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    txt(ctx, S.script.handle ?? '', 62, LY.foot, { f: 'Inter', s: 30, c: A.dim, weight: '800', track: 3 });
    txt(ctx, S.script.run ?? S.script.ep ?? '', W - 62, LY.foot, { f: 'Inter', s: 30, c: A.dim, a: 'right', weight: '800', track: 3 });
    if (S.script.cta) txt(ctx, S.script.cta, W / 2, LY.capTop + 182, { f: 'Inter', s: 28, c: 'rgba(233,238,248,0.45)', a: 'center', weight: '800' });
    ctx.restore();
  },
};

})();
