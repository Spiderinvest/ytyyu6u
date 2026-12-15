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
const cleanStory = (story) => (story || '').trim().replace(/\s+/g, ' ');

export function splitBeats(story) {
  const clean = cleanStory(story) || 'A new story starts here.';
  let parts = (clean.match(/[^.!?…]+[.!?…]*/g) || [clean]).map((s) => s.trim()).filter(Boolean);
  if (parts.length > 3) parts = [parts[0], parts[1], parts.slice(2).join(' ')];
  return parts;
}

// Long stories: split the whole story into short caption cards, in order, without dropping any word.
// Each card carries a weight (words + a beat for a full stop + a small pause for a comma) so the
// cards are spread across the active time by reading length instead of by a fixed timer.
export function captionChunks(story) {
  const clean = cleanStory(story) || 'A new story starts here.';
  const sentences = clean.match(/[^.!?…]+(?:[.!?…]+["'”’)\]]*|$)/g) || [clean];
  const chunks = [];
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    const parts = s.match(/[^,;:]+[,;:]*/g) || [s];
    for (const rawPart of parts) {
      const part = rawPart.trim();
      if (!part) continue;
      const words = part.split(' ').filter(Boolean);
      for (let i = 0; i < words.length; i += 4) {
        const slice = words.slice(i, i + 4);
        const text = slice.join(' ');
        const endsSentence = /[.!?…]["'”’)\]]*$/.test(text);
        const pause = /[,;:]$/.test(text);
        const weight = slice.length + (endsSentence ? 1.0 : 0) + (pause ? 0.3 : 0);
        chunks.push({ text, weight });
      }
    }
  }
  if (!chunks.length) chunks.push({ text: clean, weight: Math.max(1, clean.split(' ').length) });
  return chunks;
}

// Pick the card for progress a (0..1) through the active time and the local progress inside it.
function pickChunk(chunks, a) {
  let total = 0;
  for (const c of chunks) total += c.weight;
  let acc = 0;
  for (let i = 0; i < chunks.length; i++) {
    const span = chunks[i].weight / Math.max(1e-6, total);
    const next = acc + span;
    if (a < next || i === chunks.length - 1) {
      return { text: chunks[i].text, local: clamp((a - acc) / Math.max(1e-6, span), 0, 1), start: acc };
    }
    acc = next;
  }
  return { text: chunks[chunks.length - 1].text, local: 1 };
}

// The end card shows the opening line. Very long opening sentences are cut at a word boundary.
function endCardLine(story) {
  const clean = cleanStory(story) || 'A new story starts here.';
  if (clean.length <= 160) return clean;
  const first = (clean.match(/^[^.!?…]+[.!?…]+["'”’)\]]*/) || [clean])[0].trim();
  if (first.length <= 160) return first;
  const cut = first.slice(0, 149);
  const at = cut.lastIndexOf(' ');
  return (at > 60 ? cut.slice(0, at) : cut).trim() + '…';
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

// A soft moving light wave across the whole picture (like light through passing clouds).
// The wave drifts left to right at a steady rate, so every pixel changes even in a close-up of
// flat colour. It is a smooth light sweep, not noise or grain.
function drawLivingLight(ctx, tSec) {
  const cols = 160;
  const edge = (k) => Math.round((k * W) / cols);
  ctx.save();
  for (let i = 0; i < cols; i++) {
    const x0 = edge(i), x1 = edge(i + 1);
    const x = (x0 + x1) / 2;
    const wave = 0.5 + 0.5 * Math.sin(x * (Math.PI * 4 / W) - tSec * 2.4);
    const a = 0.004 + 0.036 * wave;
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(4)})`;
    ctx.fillRect(x0, 0, x1 - x0, H);
  }
  ctx.restore();
}

function drawEndCard(ctx, theme, story, tSec, endAtSec) {
  const a = smooth(endAtSec, endAtSec + 0.28, tSec);
  const es = Math.max(0, tSec - endAtSec);
  ctx.globalAlpha = a;

  // scrim flexes a little so the moving scene behind it stays alive through the end card
  ctx.fillStyle = theme.endScrim;
  ctx.globalAlpha = a * (0.86 + 0.12 * Math.sin(es * 1.9));
  ctx.fillRect(0, 0, W, H);

  // thin warm rules at the top and bottom slide gently, like a studio slate
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = a * 0.9;
  const ruleShift = Math.sin(es * 1.45) * 22;
  ctx.fillRect(56 + ruleShift, 94, W - 112, 3);
  ctx.fillRect(56 - ruleShift, H - 128, W - 112, 3);
  ctx.globalAlpha = a;

  // a soft band of accent light sweeps across the card
  const bandX = ((es * 330) % (W + 520)) - 260;
  const band = ctx.createLinearGradient(bandX - 180, 0, bandX + 180, 0);
  band.addColorStop(0, 'rgba(255,255,255,0)');
  band.addColorStop(0.5, theme.accent);
  band.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  ctx.globalAlpha = a * 0.16;
  ctx.fillStyle = band;
  ctx.fillRect(0, 70, W, H - 180);
  ctx.restore();

  const titleSize = fitFont(ctx, theme.wordmark, CONDENSED, 400, W - 100, 104, 54);
  ctx.font = `400 ${titleSize}px ${CONDENSED}`;
  ctx.fillStyle = theme.endText;
  ctx.textAlign = 'left';
  const titleY = H * 0.365 + Math.sin(es * 1.4) * 4.5;
  drawSpaced(ctx, theme.wordmark, W / 2 + Math.sin(es * 1.05) * 5.0, titleY, Math.max(2, titleSize * 0.045), 'center');

  // accent bar breathes and sways under the title
  const barW = 88 + Math.sin(es * 2.4) * 30;
  ctx.fillStyle = theme.accent;
  ctx.fillRect(W / 2 - barW / 2 + Math.sin(es * 1.45) * 12, titleY + 34, barW, 7);

  const clean = endCardLine(story);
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
  // All overlay timings are in seconds, so a 2-3 minute Auto clip fades just as fast as a short one.
  const tSec = clamp(t, 0, duration);
  const u = tSec / duration;
  // The end card always lands at the end: about 12% of the clip, kept between 0.7 s and 3.2 s.
  const endCardSec = clamp(duration * 0.12, 0.7, 3.2);
  const endAtSec = duration - endCardSec;
  ctx.save();

  // soft lens vignette, so the edges sit down without hiding the scene
  const vg = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.28, W / 2, H * 0.44, H * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  if (tSec >= endAtSec) {
    drawEndCard(ctx, theme, story, tSec, endAtSec);
    drawLivingLight(ctx, tSec);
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

  // Caption cards. Short clips show one sentence at a time. Long clips (60-90 s, or Auto fitted to a
  // full story) show every card of the whole story in order, sized by reading time, so nothing is
  // dropped and nothing repeats. The last card stays up until the end card comes in.
  const long = duration > 10;
  const startSec = Math.min(0.25, duration * 0.02);
  const activeEndSec = endAtSec - 0.1;
  const activeSec = Math.max(0.1, activeEndSec - startSec);
  let beat;
  let cardStartSec;
  if (long) {
    const chunks = captionChunks(story);
    const a = clamp((tSec - startSec) / activeSec, 0, 1);
    const picked = pickChunk(chunks, a);
    beat = picked.text;
    cardStartSec = startSec + picked.start * activeSec;
  } else {
    const beats = splitBeats(story);
    const cards = Math.max(1, beats.length);
    const span = activeSec / cards;
    const cardNo = clamp(Math.floor((tSec - startSec) / span), 0, cards - 1);
    beat = beats[cardNo % beats.length];
    cardStartSec = startSec + cardNo * span;
  }
  const cardAlpha =
    smooth(0, 0.2, tSec) *
    (1 - smooth(endAtSec - 0.22, endAtSec - 0.02, tSec)) *
    smooth(0, 0.12, tSec - cardStartSec);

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
    const y = H - 76 - cardH + Math.sin(tSec * 1.8 + 0.4) * 3.6;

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
    ctx.fillRect(x + 32, y + topPad, 44 + Math.sin(tSec * 2.1) * 10, 5);
    ctx.font = `800 15px ${SANS}`;
    ctx.fillStyle = theme.label;
    drawSpaced(ctx, theme.labelText, x + 32, y + topPad + 33, 2.0, 'left');

    ctx.font = `800 ${size}px ${SANS}`;
    ctx.fillStyle = theme.cardText;
    const firstBaseline = y + topPad + labelH + size;
    lines.forEach((line, i) => ctx.fillText(line, x + 32, firstBaseline + i * lineH));
    ctx.restore();
  }
  drawLivingLight(ctx, tSec);
  ctx.restore();
}
