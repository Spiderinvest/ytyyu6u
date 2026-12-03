// == module wrapper: a classic script shares one global scope, so each skin keeps its own
;(() => {
// skins/demo.js - the Wait, That Works?! look: an off-white page, black sentence-case type,
// one yellow highlighter stroke, and no ring anywhere. The demo itself is filmed footage that
// drops into the slot this skin draws; nothing here fakes a demonstration.
// Identity rules: channels/waitthatworks/channel.json under "identity".

const D = { paper: '#FAFAF7', ink: '#111111', yellow: '#FFE500' };
const INK = D.ink, YEL = D.yellow, PAPER = D.paper;

// the mark: a bold question mark with a highlighter slash through its lower half.
// The stroke is multiplied, so the ink still reads through it the way a real marker does.
function mark(ctx, x, y, size) {
  ctx.save();
  txt(ctx, '?', x, y, { f: 'Archivo', s: size, c: INK, a: 'center', b: 'middle' });
  ctx.globalCompositeOperation = 'multiply';
  ctx.strokeStyle = YEL; ctx.lineWidth = size * 0.15; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.52, y + size * 0.26);
  ctx.lineTo(x + size * 0.5, y + size * 0.13);
  ctx.stroke();
  ctx.restore();
}

function swipe(ctx, x, y, w, h = 64) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = YEL;
  rr(ctx, x, y, w, h, 10); ctx.fill(); ctx.restore();
}

const arts = {
  // the channel card: mark over the wordmark, one stroke under the last word
  bumper(ctx, c) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    mark(ctx, 540, 560, 420);
    const lines = ['WAIT,', 'THAT', 'WORKS?!'];
    lines.forEach((l, i) => txt(ctx, l, 540, 960 + i * 128, { f: 'Archivo', s: 124, c: INK, a: 'center', b: 'middle' }));
    const w = measure(ctx, 'WORKS?!', 124, 'Archivo');
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = YEL; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(540 - w / 2 - 12, 1216 + 46); ctx.lineTo(540 + w / 2 + 12, 1216 + 34); ctx.stroke(); ctx.restore();
    txt(ctx, S.script.tagline ?? 'Tips you did not know you needed.', 540, 1402, { f: 'Inter', s: 38, c: 'rgba(17,17,17,0.72)', a: 'center', weight: '600' });
  },

  // the three rules, each one swiped as it is said
  rules(ctx, c) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    mark(ctx, 150, 400, 150);
    const rows = ['one tip', 'one take', 'no cuts'];
    rows.forEach((r, i) => {
      const y = 720 + i * 220;
      const at = [1, 3, 5];
      const on = c.said(at[i] ?? i);
      if (on) swipe(ctx, 110, y - 74, measure(ctx, r, 100, 'Archivo') + 40, 100);
      txt(ctx, r, 130, y, { f: 'Archivo', s: 100, c: on ? INK : 'rgba(17,17,17,0.35)' });
    });
    txt(ctx, 'the whole channel, in three lines', 130, 1400, { f: 'Inter', s: 36, c: 'rgba(17,17,17,0.6)', weight: '600' });
  },

  // the slot a real, recorded take drops into
  slot(ctx, c) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    const p = c.p;
    txt(ctx, String(p.tip ?? 'The tip'), 80, 366, { f: 'Inter', s: fitSize(ctx, String(p.tip ?? 'The tip'), 740, 44, 'Inter', '900'), c: INK, weight: '900' });
    ctx.save();
    ctx.strokeStyle = 'rgba(17,17,17,0.45)'; ctx.lineWidth = 5; ctx.setLineDash([20, 16]);
    rr(ctx, 80, 420, 920, 900, 4); ctx.stroke(); ctx.restore();
    txt(ctx, 'RECORDED TAKE', 540, 800, { f: 'Inter', s: 54, c: 'rgba(17,17,17,0.5)', a: 'center', weight: '900', track: 6 });
    txt(ctx, 'one shot. no cuts.', 540, 868, { f: 'Inter', s: 34, c: 'rgba(17,17,17,0.45)', a: 'center', weight: '600' });
    const w = measure(ctx, 'ONE TAKE', 26, 'Inter', '900');
    swipe(ctx, 940 - w - 44, 330, w + 40, 52);
    txt(ctx, 'ONE TAKE', 940 - w / 2 - 24 + 2, 366, { f: 'Inter', s: 26, c: INK, a: 'center', weight: '900', track: 4 });
    txt(ctx, 'the demo is filmed, not drawn', 540, 1390, { f: 'Inter', s: 32, c: 'rgba(17,17,17,0.55)', a: 'center', weight: '600' });
  },

  // the live test: the channel's rule is that a demo is never faked, and there is no footage in this
  // repo, so this card asks the viewer to run the tip on their own phone instead of pretending to
  // film it. The footer says so on every frame, which is the honest version of an empty slot.
  test(ctx, c) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    const p = c.p;
    mark(ctx, 152, 356, 108);
    if (p.tag) txt(ctx, String(p.tag).toUpperCase(), 1018, 332, { f: 'Inter', s: 24, c: 'rgba(17,17,17,0.55)', a: 'right', weight: '900', track: 4 });
    const l1 = String(p.line1 ?? 'DO IT NOW');
    const s1 = fitSize(ctx, l1, 900, 116, 'Archivo');
    if (c.said(0)) swipe(ctx, 74, 566 - s1 + 6, measure(ctx, l1, s1, 'Archivo') + 40, s1 + 16);
    txt(ctx, l1, 80, 566, { f: 'Archivo', s: s1, c: INK });
    if (p.line2) {
      const l2 = String(p.line2);
      txt(ctx, l2, 80, 726, { f: 'Archivo', s: fitSize(ctx, l2, 900, 82, 'Archivo'), c: INK });
    }
    if (p.note) txt(ctx, String(p.note), 80, 866, { f: 'Inter', s: 34, c: 'rgba(17,17,17,0.62)', weight: '600' });
    ctx.save(); ctx.strokeStyle = 'rgba(17,17,17,0.18)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(80, 1002); ctx.lineTo(1000, 1002); ctx.stroke(); ctx.restore();
    txt(ctx, 'drawn, not filmed - the test is yours', 80, 1066, { f: 'Inter', s: 26, c: 'rgba(17,17,17,0.45)', weight: '600' });
  },

  // the ask
  cta(ctx, c) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    const p = c.p;
    mark(ctx, 540, 520, 280);
    const l1 = String(p.line1 ?? 'try it');
    txt(ctx, l1, 540, 880, { f: 'Archivo', s: fitSize(ctx, l1, 880, 110, 'Archivo'), c: INK, a: 'center', b: 'middle' });
    if (p.line2) { const l2 = String(p.line2); txt(ctx, l2, 540, 1010, { f: 'Archivo', s: fitSize(ctx, l2, 900, 78, 'Archivo'), c: INK, a: 'center', b: 'middle' }); }
    if (p.line3) txt(ctx, String(p.line3), 540, 1160, { f: 'Inter', s: 36, c: 'rgba(17,17,17,0.65)', a: 'center', weight: '600' });
  },
};

window.FLAT = window.FLAT ?? { skins: {} };
window.FLAT.skins.demo = {
  accent: YEL,
  init() {},
  art(ctx, c) {
    (arts[c.shot.art] ?? arts.slot)(ctx, c);
  },
  over() {},
  // black type on the page, no pill, the one word that matters swiped underneath
  captions(ctx, c) {
    const words = c.group;
    if (!words.length) return;
    const y = LY.capTop + 74;
    const str = words.map((w) => w.word).join(' ');
    const s = fitSize(ctx, str, 900, 62, 'Archivo');
    const gap = measure(ctx, ' ', s, 'Archivo');
    const widths = words.map((w) => measure(ctx, w.word, s, 'Archivo') + gap);
    const total = widths.reduce((a, b) => a + b, 0) - gap;
    let x = 540 - total / 2;
    words.forEach((w, i) => {
      const on = w === c.group[c.active];
      if (on) swipe(ctx, x - 10, y - 40, measure(ctx, w.word, s, 'Archivo') + 20, s + 16);
      txt(ctx, w.word, x, y, { f: 'Archivo', s, c: INK });
      x += widths[i];
    });
  },
  frame(ctx) {
    txt(ctx, S.script.handle ?? '@waitthatworks', 62, LY.foot, { f: 'Inter', s: 26, c: 'rgba(17,17,17,0.6)', weight: '800', track: 3 });
    // the right slot carries the run (TIP 01), like every other skin; the badge on the plate keeps ONE TAKE
    txt(ctx, S.script.run ?? S.script.ep ?? 'ONE TAKE', 1018, LY.foot, { f: 'Inter', s: 24, c: 'rgba(17,17,17,0.6)', a: 'right', weight: '800', track: 4 });
  },
};

})();
