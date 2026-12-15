// overlay.js — the captions and end card drawn on the 2D output canvas.
//
// Every frame of the film is: 3D WebGL frame → 2D canvas → this overlay on top. The overlay also draws
// the small wordmark, a cut number, a soft vignette and the end card, so the file a person downloads
// is a finished short, not a raw viewport.

const W = 720;
const H = 1280;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

export function splitBeats(story) {
  const clean = (story || '').trim().replace(/\s+/g, ' ').slice(0, 160) || 'A new story starts here.';
  let parts = (clean.match(/[^.!?…]+[.!?…]*/g) || [clean]).map((s) => s.trim()).filter(Boolean);
  if (parts.length > 3) parts = [parts[0], parts[1], parts.slice(2).join(' ')];
  return parts;
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function fitFont(ctx, text, family, weight, maxWidth, maxSize, minSize = 26) {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

function spacedWidth(ctx, text, spacing) {
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + spacing;
  return Math.max(0, w - spacing);
}

function drawSpaced(ctx, text, x, y, spacing, align = 'left') {
  const total = spacedWidth(ctx, text, spacing);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
  return total;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

const SANS = "Inter, system-ui, 'Segoe UI', Roboto, Arial, sans-serif";
const CONDENSED = "Anton, Impact, 'Arial Narrow', sans-serif";

function drawEndCard(ctx, theme, story, u, endAt) {
  const a = smooth(endAt, endAt + 0.06, u);
  ctx.globalAlpha = a;

  ctx.fillStyle = theme.endScrim;
  ctx.fillRect(0, 0, W, H);

  // thin warm rules at the top and bottom, like a studio slate
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = a * 0.9;
  ctx.fillRect(56, 94, W - 112, 3);
  ctx.fillRect(56, H - 128, W - 112, 3);
  ctx.globalAlpha = a;

  const titleSize = fitFont(ctx, theme.wordmark, CONDENSED, 400, W - 100, 104, 54);
  ctx.font = `400 ${titleSize}px ${CONDENSED}`;
  ctx.fillStyle = theme.endText;
  ctx.textAlign = 'left';
  const titleY = H * 0.365;
  drawSpaced(ctx, theme.wordmark, W / 2, titleY, Math.max(2, titleSize * 0.045), 'center');

  ctx.fillStyle = theme.accent;
  ctx.fillRect(W / 2 - 44, titleY + 34, 88, 7);

  const clean = (story || '').trim().replace(/\s+/g, ' ').slice(0, 160) || 'A new story starts here.';
  let bodySize = 34;
  ctx.font = `700 ${bodySize}px ${SANS}`;
  let lines = wrapLines(ctx, clean, W - 150);
  while (lines.length > 4 && bodySize > 25) {
    bodySize -= 2;
    ctx.font = `700 ${bodySize}px ${SANS}`;
    lines = wrapLines(ctx, clean, W - 150);
  }
  const bodyLH = Math.round(bodySize * 1.34);
  const bodyTop = titleY + 102;
  ctx.fillStyle = theme.endText;
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, bodyTop + i * bodyLH));

  ctx.textAlign = 'left';
  ctx.font = `800 16px ${SANS}`;
  ctx.fillStyle = theme.accent;
  drawSpaced(ctx, theme.footer, W / 2, H - 88, 2.6, 'center');
  ctx.globalAlpha = 1;
}

export function drawOverlay(ctx, theme, { t, duration, story, cut }) {
  const u = clamp(t / duration, 0, 1);
  // The end card always lands at the end: about 12% of the clip, kept between 0.7 s and 3.2 s.
  const endCardSec = clamp(duration * 0.12, 0.7, 3.2);
  const endAt = 1 - endCardSec / duration;
  ctx.save();

  // soft lens vignette, so the edges sit down without hiding the scene
  const vg = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.28, W / 2, H * 0.44, H * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  if (u >= endAt) {
    drawEndCard(ctx, theme, story, u, endAt);
    ctx.restore();
    return;
  }

  // top line: channel wordmark and a small cut number
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const wShadow = theme.wordmarkShadow;
  const setWordShadow = (on) => {
    ctx.shadowColor = on ? wShadow : 'transparent';
    ctx.shadowBlur = on ? 10 : 0;
    ctx.shadowOffsetY = on ? 2 : 0;
  };
  if (wShadow) setWordShadow(true);
  ctx.font = `400 31px ${CONDENSED}`;
  ctx.fillStyle = theme.wordmarkColor;
  drawSpaced(ctx, theme.wordmark, 40, 67, 2.4, 'left');
  if (wShadow) setWordShadow(false);
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.95;
  ctx.fillRect(40, 79, 42, 4);
  ctx.globalAlpha = 0.72;
  if (wShadow) setWordShadow(true);
  ctx.font = `700 15px ${SANS}`;
  ctx.fillStyle = theme.wordmarkColor;
  drawSpaced(ctx, `CUT ${String(cut).padStart(2, '0')}`, W - 40, 64, 2.2, 'right');
  if (wShadow) setWordShadow(false);
  ctx.globalAlpha = 1;

  // caption cards: short clips use one sentence at a time; long clips use short phrase cards that
  // cycle across the whole active time, so a 20-60 s render never sits on one caption or dead air.
  const long = duration > 10;
  let beats = splitBeats(story);
  if (long) {
    const clean = (story || '').trim().replace(/\s+/g, ' ') || 'A new story starts here.';
    const words = clean.split(' ');
    const chunks = [];
    for (let i = 0; i < words.length; i += 4) chunks.push(words.slice(i, i + 4).join(' '));
    if (chunks.length) beats = chunks;
  }
  const start = 0.035;
  const activeEnd = endAt - 0.015;
  const activeSec = Math.max(0.1, (activeEnd - start) * duration);
  const cards = long ? Math.max(beats.length, Math.round(activeSec / 2.7)) : beats.length;
  const span = (activeEnd - start) / cards;
  const cardNo = clamp(Math.floor((u - start) / span), 0, cards - 1);
  const idx = cardNo % beats.length;
  const beat = beats[idx];
  const beatT = (u - start) / span - cardNo;
  const cardAlpha = smooth(0, 0.035, u) * (1 - smooth(endAt - 0.045, endAt - 0.01, u)) * smooth(0, 0.07, beatT);

  if (cardAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha = cardAlpha;
    ctx.font = `800 37px ${SANS}`;
    const maxTextW = W - 60 - 64;
    let size = 37;
    let lines = wrapLines(ctx, beat, maxTextW);
    while (lines.length > 3 && size > 27) {
      size -= 2;
      ctx.font = `800 ${size}px ${SANS}`;
      lines = wrapLines(ctx, beat, maxTextW);
    }
    const lineH = Math.round(size * 1.24);
    const topPad = 30;
    const labelH = 54;
    const bottomPad = 32;
    const cardH = topPad + labelH + (lines.length - 1) * lineH + size + bottomPad;
    const x = 30;
    const w = W - 60;
    const y = H - 76 - cardH;

    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    roundRect(ctx, x + 4, y + 6, w, cardH, 22);
    ctx.fill();
    ctx.fillStyle = theme.cardBg;
    roundRect(ctx, x, y, w, cardH, 22);
    ctx.fill();
    ctx.strokeStyle = theme.cardLine || 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    ctx.fillRect(x + 32, y + topPad, 44, 5);
    ctx.font = `800 15px ${SANS}`;
    ctx.fillStyle = theme.label;
    drawSpaced(ctx, theme.labelText, x + 32, y + topPad + 33, 2.0, 'left');

    ctx.font = `800 ${size}px ${SANS}`;
    ctx.fillStyle = theme.cardText;
    const firstBaseline = y + topPad + labelH + size;
    lines.forEach((line, i) => ctx.fillText(line, x + 32, firstBaseline + i * lineH));
    ctx.restore();
  }
  ctx.restore();
}
