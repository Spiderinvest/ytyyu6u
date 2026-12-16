// overlay.js — the captions and end card drawn on the 2D output canvas.
//
// Every frame of the film is: 3D WebGL frame → 2D canvas → this overlay on top. The overlay also draws
// the small wordmark, a cut number, a soft vignette and the end card, so the file a person downloads
// is a finished short, not a raw viewport.

import { CHANNEL_KIT } from './channel-kit.js';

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
    const wave = 0.5 + 0.5 * Math.sin(x * (Math.PI * 4 / W) - tSec * 3.1);
    const a = 0.006 + 0.048 * wave;
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(4)})`;
    ctx.fillRect(x0, 0, x1 - x0, H);
  }
  ctx.restore();
}


// ---------------------------------------------------------------- upgrade pass: channel kit
function firstSentence(story) {
  const clean = cleanStory(story) || 'A new story starts here.';
  return (clean.match(/^[^.!?…]+[.!?…]+["'”’)\]]*/) || [clean])[0].trim();
}

function drawKitShape(ctx, shape, x, y, s, color, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = accent || '#fff';
  ctx.lineWidth = Math.max(2, s * 0.12);
  if (shape === 'hex') {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * s, py = Math.sin(a) * s;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (shape === 'ring') {
    ctx.lineWidth = Math.max(4, s * 0.34);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = accent || color; ctx.beginPath(); ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2); ctx.fill();
  } else if (shape === 'grid') {
    const q = s * 0.86, g = s * 0.16;
    for (const [gx, gy] of [[-q - g / 2, -q - g / 2], [g / 2, -q - g / 2], [-q - g / 2, g / 2], [g / 2, g / 2]]) {
      ctx.fillRect(gx, gy, q, q);
    }
    ctx.strokeRect(-s, -s, s * 2, s * 2);
  } else if (shape === 'seal') {
    ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = accent || '#fff';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.56, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? s * 0.2 : s * 0.42;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (shape === 'burst') {
    ctx.lineWidth = Math.max(3, s * 0.16);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45);
      ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      ctx.stroke();
    }
    ctx.fillStyle = accent || color;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.fill();
  } else if (shape === 'scale') {
    ctx.lineWidth = Math.max(3, s * 0.14);
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s * 0.85); ctx.moveTo(-s, -s * 0.45); ctx.lineTo(s, -s * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.45); ctx.lineTo(-s * 0.62, s * 0.56); ctx.lineTo(s * 0.62, s * 0.56); ctx.closePath(); ctx.fill();
    ctx.fillStyle = accent || color; ctx.beginPath(); ctx.arc(0, -s, s * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (shape === 'brick') {
    ctx.fillRect(-s, -s * 0.65, s * 2, s * 1.3);
    ctx.fillStyle = accent || color;
    ctx.fillRect(-s * 0.62, -s, s * 0.5, s * 0.36);
    ctx.fillRect(s * 0.12, -s, s * 0.5, s * 0.36);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeRect(-s, -s * 0.65, s * 2, s * 1.3);
  } else {
    ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawMascotIcon(ctx, icon, x, y, s, color, accent) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = color; ctx.strokeStyle = accent; ctx.lineWidth = Math.max(2, s * 0.12);
  if (icon === 'cat') {
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.15); ctx.lineTo(-s * 0.5, -s * 0.95); ctx.lineTo(-s * 0.05, -s * 0.55); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.6, -s * 0.15); ctx.lineTo(s * 0.5, -s * 0.95); ctx.lineTo(s * 0.05, -s * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(-s * 0.25, 0, s * 0.1, 0, Math.PI * 2); ctx.arc(s * 0.25, 0, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'bot') {
    ctx.fillRect(-s * 0.7, -s * 0.5, s * 1.4, s * 1.1);
    ctx.strokeRect(-s * 0.7, -s * 0.5, s * 1.4, s * 1.1);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(0, -s); ctx.stroke();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, -s, s * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-s * 0.28, -s * 0.05, s * 0.12, 0, Math.PI * 2); ctx.arc(s * 0.28, -s * 0.05, s * 0.12, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'bolt') {
    ctx.beginPath(); ctx.moveTo(s * 0.15, -s); ctx.lineTo(-s * 0.62, s * 0.1); ctx.lineTo(-s * 0.05, s * 0.1); ctx.lineTo(-s * 0.2, s); ctx.lineTo(s * 0.62, -s * 0.15); ctx.lineTo(s * 0.05, -s * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (icon === 'owl') {
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.08, s * 0.26, 0, Math.PI * 2); ctx.arc(s * 0.32, -s * 0.08, s * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.08, s * 0.1, 0, Math.PI * 2); ctx.arc(s * 0.32, -s * 0.08, s * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, s * 0.12); ctx.lineTo(-s * 0.14, s * 0.34); ctx.lineTo(s * 0.14, s * 0.34); ctx.closePath(); ctx.fill();
  } else if (icon === 'bubble') {
    ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.beginPath(); ctx.arc(-s * 0.28, -s * 0.22, s * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(s * 0.26, s * 0.24, s * 0.13, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'judge') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.8, -s * 0.85, s * 1.6, s * 0.28);
    ctx.fillRect(-s * 0.44, -s * 1.15, s * 0.88, s * 0.36);
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(-s * 0.2, 0, s * 0.1, 0, Math.PI * 2); ctx.arc(s * 0.2, 0, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.78, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.78, 0, s * 1.56, s * 0.42);
    ctx.fillStyle = accent; ctx.fillRect(-s * 0.62, -s * 0.08, s * 1.24, s * 0.2);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-s * 0.42, -s * 0.5, s * 0.34, s * 0.16);
  }
  ctx.restore();
}

function drawDetailIcon(ctx, icon, x, y, s, color, accent) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = color; ctx.strokeStyle = accent; ctx.lineWidth = Math.max(2, s * 0.12);
  if (icon === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? s * 0.45 : s;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (icon === 'chip') {
    ctx.fillRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24); ctx.strokeRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24);
    ctx.beginPath(); ctx.moveTo(-s, -s * 0.3); ctx.lineTo(-s * 0.62, -s * 0.3); ctx.moveTo(-s, s * 0.3); ctx.lineTo(-s * 0.62, s * 0.3);
    ctx.moveTo(s, -s * 0.3); ctx.lineTo(s * 0.62, -s * 0.3); ctx.moveTo(s, s * 0.3); ctx.lineTo(s * 0.62, s * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.35); ctx.lineTo(s * 0.12, 0); ctx.lineTo(-s * 0.12, s * 0.35); ctx.stroke();
  } else if (icon === 'clip') {
    ctx.lineWidth = Math.max(3, s * 0.18); ctx.beginPath();
    ctx.moveTo(-s * 0.25, s * 0.62); ctx.lineTo(-s * 0.25, -s * 0.38);
    ctx.arc(0, -s * 0.38, s * 0.25, Math.PI, 0); ctx.lineTo(s * 0.25, s * 0.25);
    ctx.arc(0, s * 0.25, s * 0.25, 0, Math.PI); ctx.lineTo(-s * 0.25, -s * 0.3); ctx.stroke();
  } else if (icon === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.42, 0, s * 0.36, 0, Math.PI * 2); ctx.lineWidth = Math.max(4, s * 0.2); ctx.stroke();
    ctx.lineWidth = Math.max(4, s * 0.18); ctx.beginPath(); ctx.moveTo(-s * 0.08, 0); ctx.lineTo(s * 0.9, 0);
    ctx.moveTo(s * 0.55, 0); ctx.lineTo(s * 0.55, s * 0.34); ctx.moveTo(s * 0.78, 0); ctx.lineTo(s * 0.78, s * 0.26); ctx.stroke();
  } else if (icon === 'bell') {
    ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.5); ctx.quadraticCurveTo(-s * 0.5, -s * 0.75, 0, -s * 0.75); ctx.quadraticCurveTo(s * 0.5, -s * 0.75, s * 0.7, s * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.72, s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    drawKitShape(ctx, 'seal', 0, 0, s, color, accent);
  }
  ctx.restore();
}

function kitPill(ctx, x, y, w, h, bg, stroke) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = stroke || 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; ctx.stroke();
}

function drawMascotAndStamp(ctx, theme, kit) {
  if (!kit) return;
  ctx.save();
  const m = kit.mascot;
  ctx.font = `800 13px ${SANS}`;
  const mtxt = `${m.name.toUpperCase()} · ${m.role.toUpperCase()}`;
  const mw = Math.min(W - 180, ctx.measureText(mtxt).width + 64);
  kitPill(ctx, 34, 94, mw, 34, 'rgba(8,8,12,0.72)', m.accent);
  drawMascotIcon(ctx, m.icon, 54, 111, 12, m.color, m.accent);
  ctx.fillStyle = theme.cardText || '#fff';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(mtxt, 76, 116);
  const sg = kit.signature;
  ctx.font = `800 12px ${SANS}`;
  drawKitShape(ctx, sg.shape, W - 48, 111, 14, sg.color, sg.accent);
  ctx.fillStyle = sg.color;
  ctx.textAlign = 'right';
  drawSpaced(ctx, sg.label, W - 72, 116, 1.6, 'right');
  ctx.restore();
}

function drawNarrator(ctx, theme, kit, tSec) {
  if (!kit || !kit.narrator) return;
  const a = smooth(0.05, 0.25, tSec) * (1 - smooth(2.75, 3.25, tSec));
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  const txt = `NARRATOR · ${kit.narrator}`;
  ctx.font = `800 17px ${SANS}`;
  const w = Math.min(W - 64, ctx.measureText(txt).width + 44);
  kitPill(ctx, (W - w) / 2, 138, w, 38, 'rgba(8,8,12,0.78)', kit.signature.color);
  ctx.fillStyle = theme.cardText || '#fff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, W / 2, 158, W - 88);
  ctx.restore();
}

function drawHookCard(ctx, theme, kit, story, tSec) {
  if (!kit) return;
  const a = smooth(0, 0.04, tSec) * (1 - smooth(1.18, 1.45, tSec));
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  const hook = firstSentence(story);
  const x = 40, w = W - 80, y = 188;
  ctx.font = `800 27px ${SANS}`;
  let lines = wrapLines(ctx, hook, w - 64);
  let size = 27;
  while (lines.length > 4 && size > 20) {
    size -= 2;
    ctx.font = `800 ${size}px ${SANS}`;
    lines = wrapLines(ctx, hook, w - 64);
  }
  const lh = Math.round(size * 1.2);
  const h = 48 + lh * lines.length + 22;
  roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(8,8,12,0.86)'; ctx.fill();
  ctx.strokeStyle = kit.signature.color; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = kit.signature.color;
  ctx.font = `800 15px ${SANS}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  drawSpaced(ctx, `THE FEELING · ${kit.emotion.toUpperCase()}`, x + 32, y + 34, 1.8, 'left');
  ctx.font = `800 ${size}px ${SANS}`;
  ctx.fillStyle = theme.cardText || '#fff';
  lines.forEach((line, i) => ctx.fillText(line, x + 32, y + 48 + lh * (i + 1) - 8));
  ctx.restore();
}

function drawRewatchDetail(ctx, theme, kit, tSec, duration) {
  if (!kit || !kit.detail) return;
  const first = tSec <= 10;
  const last = tSec >= duration - 3;
  if (!first && !last) return;
  const d = kit.detail;
  ctx.save();
  let a = 1;
  if (first) a = smooth(0.05, 0.3, tSec) * (1 - smooth(9.6, 10, tSec));
  if (last) a = smooth(duration - 3, duration - 2.7, tSec);
  if (a <= 0.01) { ctx.restore(); return; }
  ctx.globalAlpha = a;
  const label = first ? 'PLANTED DETAIL · REMEMBER THIS' : 'PAYOFF · LAST 3 SECONDS';
  const text = first ? d.name : d.payoff;
  const x = 42, w = W - 84;
  const y = first ? H * 0.43 : H * 0.14;
  const small = text.length > 52;
  ctx.font = `800 ${small ? 20 : 24}px ${SANS}`;
  let lines = wrapLines(ctx, text, w - 110);
  if (lines.length > 3) lines = lines.slice(0, 3);
  const lh = small ? 25 : 29;
  const h = 46 + lh * lines.length + 16;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(8,8,12,0.86)'; ctx.fill();
  ctx.strokeStyle = d.color; ctx.lineWidth = 2.5; ctx.stroke();
  drawDetailIcon(ctx, d.icon, x + 44, y + h / 2, 22, d.color, d.accent);
  ctx.font = `800 14px ${SANS}`;
  ctx.fillStyle = d.color;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  drawSpaced(ctx, label, x + 84, y + 30, 1.5, 'left');
  ctx.font = `800 ${small ? 20 : 24}px ${SANS}`;
  ctx.fillStyle = theme.cardText || '#fff';
  lines.forEach((line, i) => ctx.fillText(line, x + 84, y + 54 + i * lh));
  ctx.restore();
}

function drawRawTestPanel(ctx, theme, kit, tSec) {
  if (!kit || !kit.test) return;
  const a = smooth(0.05, 0.3, tSec) * (1 - smooth(9.6, 10, tSec));
  if (a <= 0.01) return;
  const t = kit.test;
  ctx.save(); ctx.globalAlpha = a;
  const x = 46, y = 342, w = W - 92, h = 132;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(5,17,12,0.90)'; ctx.fill();
  ctx.strokeStyle = kit.signature.color; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = kit.signature.color;
  ctx.font = `800 13px ${SANS}`; ctx.textAlign = 'left';
  drawSpaced(ctx, kit.title.toUpperCase(), x + 24, y + 26, 1.2, 'left');
  const mid = x + w / 2;
  ctx.strokeStyle = 'rgba(183,255,58,0.35)'; ctx.beginPath(); ctx.moveTo(mid, y + 40); ctx.lineTo(mid, y + h - 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `800 13px ${SANS}`; ctx.fillStyle = theme.label || '#b7ff3a';
  ctx.fillText('RAW TEST', x + w * 0.25, y + 54);
  ctx.fillText('RESULT', x + w * 0.75, y + 54);
  ctx.font = `400 46px ${CONDENSED}`; ctx.fillStyle = '#fff';
  ctx.fillText(t.raw, x + w * 0.25, y + 104);
  ctx.fillText(t.result, x + w * 0.75, y + 104);
  ctx.font = `700 13px ${SANS}`; ctx.fillStyle = theme.label || '#b7ff3a';
  ctx.fillText(t.label, mid, y + 122);
  ctx.restore();
}

function drawEndCard(ctx, theme, story, tSec, endAtSec, kit) {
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
  const titleY = H * ((kit && kit.reveal) ? 0.335 : 0.365) + Math.sin(es * 1.4) * 4.5;
  drawSpaced(ctx, theme.wordmark, W / 2 + Math.sin(es * 1.05) * 5.0, titleY, Math.max(2, titleSize * 0.045), 'center');

  // accent bar breathes and sways under the title
  const barW = 88 + Math.sin(es * 2.4) * 30;
  ctx.fillStyle = theme.accent;
  ctx.fillRect(W / 2 - barW / 2 + Math.sin(es * 1.45) * 12, titleY + 34, barW, 7);

  let bodyTop = titleY + 102;
  if (kit && kit.outro) {
    ctx.font = `400 36px ${CONDENSED}`;
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'center';
    drawSpaced(ctx, kit.outro, W / 2, titleY + 82, 1.8, 'center');
    bodyTop = titleY + 158;
  } else if (kit) {
    bodyTop = titleY + 132;
  }
  if (kit && kit.reveal) {
    // Hidden-reveal rule: story name, verse reference, verse text and the gospel are shown
    // only on the end card, together with the comment question.
    const rv = kit.reveal;
    ctx.textAlign = 'center';
    let y = bodyTop - (kit.outro ? 26 : 20);
    ctx.font = `800 14px ${SANS}`;
    ctx.fillStyle = theme.accent;
    drawSpaced(ctx, 'THE REVEAL', W / 2, y, 2.2, 'center');
    y += 32;
    let storySize = 25;
    ctx.font = `700 ${storySize}px ${SANS}`;
    let storyLines = wrapLines(ctx, rv.story, W - 130);
    while ((storyLines.length > 2 || storyLines.some((l) => ctx.measureText(l).width > W - 130)) && storySize > 19) {
      storySize -= 1;
      ctx.font = `700 ${storySize}px ${SANS}`;
      storyLines = wrapLines(ctx, rv.story, W - 130);
    }
    ctx.fillStyle = theme.endText;
    storyLines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * 27));
    y += (storyLines.length - 1) * 27 + 30;
    ctx.font = `700 19px ${SANS}`;
    ctx.fillStyle = theme.accent;
    const vLines = wrapLines(ctx, rv.verse, W - 100);
    vLines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * 23));
    y += (vLines.length - 1) * 23;
    if (rv.verse2) {
      y += 23;
      wrapLines(ctx, rv.verse2, W - 100).forEach((line, i) => ctx.fillText(line, W / 2, y + i * 23));
    }
    if (rv.verseText) {
      y += 27;
      let vSize = 17;
      const vtText = `\u201C${rv.verseText}\u201D`;
      ctx.font = `600 ${vSize}px ${SANS}`;
      let vt = wrapLines(ctx, vtText, W - 120);
      while (vt.length > 3 && vSize > 14) {
        vSize -= 1;
        ctx.font = `600 ${vSize}px ${SANS}`;
        vt = wrapLines(ctx, vtText, W - 120);
      }
      const vLH = Math.round(vSize * 1.28);
      ctx.fillStyle = theme.cardText || theme.endText;
      vt.slice(0, 3).forEach((line, i) => ctx.fillText(line, W / 2, y + i * vLH));
      y += (Math.min(vt.length, 3) - 1) * vLH;
    }
    if (rv.gospel) {
      y += 29;
      let gSize = 18;
      ctx.font = `700 ${gSize}px ${SANS}`;
      let gLines = wrapLines(ctx, rv.gospel, W - 130);
      while (gLines.length > 3 && gSize > 14) {
        gSize -= 1;
        ctx.font = `700 ${gSize}px ${SANS}`;
        gLines = wrapLines(ctx, rv.gospel, W - 130);
      }
      const gLH = Math.round(gSize * 1.28);
      ctx.fillStyle = theme.endText;
      gLines.slice(0, 4).forEach((line, i) => ctx.fillText(line, W / 2, y + i * gLH));
      y += (Math.min(gLines.length, 4) - 1) * gLH;
    }
    bodyTop = y + 44;
  }
  if (kit) {
    ctx.font = `800 14px ${SANS}`;
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'center';
    drawSpaced(ctx, 'YOUR TURN · COMMENT BELOW', W / 2, bodyTop - 34, 2.0, 'center');
  }
  const clean = (kit && ((kit.reveal && kit.reveal.question) || kit.endQuestion)) || endCardLine(story);
  let bodySize = 34;
  ctx.font = `700 ${bodySize}px ${SANS}`;
  let lines = wrapLines(ctx, clean, W - 150);
  while (lines.length > 4 && bodySize > 25) {
    bodySize -= 2;
    ctx.font = `700 ${bodySize}px ${SANS}`;
    lines = wrapLines(ctx, clean, W - 150);
  }
  const bodyLH = Math.round(bodySize * 1.34);
  ctx.fillStyle = theme.endText;
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, bodyTop + i * bodyLH));

  ctx.textAlign = 'left';
  ctx.font = `800 16px ${SANS}`;
  ctx.fillStyle = theme.accent;
  drawSpaced(ctx, theme.footer, W / 2, H - 88, 2.6, 'center');
  ctx.globalAlpha = 1;
}

// Optional series badge for clean shorts (for example "BRAINROT: EPISODE 1").
function drawSeriesBadge(ctx, theme, kit) {
  if (!kit || !kit.series) return;
  ctx.save();
  ctx.font = `800 14px ${SANS}`;
  const text = kit.series.toUpperCase();
  const w = Math.min(W - 68, ctx.measureText(text).width + 52);
  kitPill(ctx, 34, 52, w, 32, 'rgba(8,8,12,0.78)', kit.signature.color);
  ctx.fillStyle = kit.signature.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 34 + w / 2, 68, W - 108);
  ctx.restore();
}

// Clean short end: no channel wordmark, no cut number and no branded end card. In the last
// seconds it names the Bible story and verse, then ends on the comment question.
function drawCleanReveal(ctx, theme, kit, tSec, endAtSec) {
  const rv = kit.reveal;
  const a = smooth(endAtSec, endAtSec + 0.25, tSec);
  const es = Math.max(0, tSec - endAtSec);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = theme.endScrim;
  ctx.fillRect(0, 0, W, H);
  const bandX = ((es * 520) % (W + 640)) - 320;
  const band = ctx.createLinearGradient(bandX - 220, 0, bandX + 220, 0);
  band.addColorStop(0, 'rgba(255,255,255,0)');
  band.addColorStop(0.5, theme.accent);
  band.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  ctx.globalAlpha = a * 0.24;
  ctx.fillStyle = band;
  ctx.fillRect(0, 70, W, H - 180);
  ctx.restore();
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = a * 0.9;
  const shift = Math.sin(es * 1.45) * 22;
  ctx.fillRect(56 + shift, 94, W - 112, 3);
  ctx.fillRect(56 - shift, H - 128, W - 112, 3);
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  let y = 360;
  ctx.font = `800 15px ${SANS}`;
  ctx.fillStyle = theme.accent;
  drawSpaced(ctx, 'THE REVEAL', W / 2, y, 2.6, 'center');
  y += 60;
  let stSize = 58;
  ctx.font = `400 ${stSize}px ${CONDENSED}`;
  let stLines = wrapLines(ctx, rv.story, W - 110);
  while ((stLines.length > 3 || stLines.some((l) => ctx.measureText(l).width > W - 110)) && stSize > 36) {
    stSize -= 4;
    ctx.font = `400 ${stSize}px ${CONDENSED}`;
    stLines = wrapLines(ctx, rv.story, W - 110);
  }
  const stLH = Math.round(stSize * 1.06);
  ctx.fillStyle = theme.endText;
  stLines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * stLH));
  y += (stLines.length - 1) * stLH + 44;
  ctx.font = `700 23px ${SANS}`;
  ctx.fillStyle = theme.accent;
  const vLines = wrapLines(ctx, rv.verse, W - 110);
  vLines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * 30));
  y += (vLines.length - 1) * 30;
  if (rv.verse2) {
    y += 30;
    const v2 = wrapLines(ctx, rv.verse2, W - 110);
    v2.forEach((line, i) => ctx.fillText(line, W / 2, y + i * 29));
    y += (v2.length - 1) * 29;
  }
  if (rv.verseText) {
    y += 34;
    let vSize = 21;
    const vtText = `\u201C${rv.verseText}\u201D`;
    ctx.font = `600 ${vSize}px ${SANS}`;
    let vt = wrapLines(ctx, vtText, W - 110);
    while (vt.length > 3 && vSize > 16) {
      vSize -= 1;
      ctx.font = `600 ${vSize}px ${SANS}`;
      vt = wrapLines(ctx, vtText, W - 110);
    }
    const vLH = Math.round(vSize * 1.3);
    ctx.fillStyle = theme.cardText || theme.endText;
    vt.slice(0, 3).forEach((line, i) => ctx.fillText(line, W / 2, y + i * vLH));
    y += (Math.min(vt.length, 3) - 1) * vLH;
  }
  if (rv.gospel) {
    y += 36;
    let gSize = 22;
    ctx.font = `700 ${gSize}px ${SANS}`;
    let gLines = wrapLines(ctx, rv.gospel, W - 120);
    while (gLines.length > 4 && gSize > 17) {
      gSize -= 1;
      ctx.font = `700 ${gSize}px ${SANS}`;
      gLines = wrapLines(ctx, rv.gospel, W - 120);
    }
    const gLH = Math.round(gSize * 1.3);
    ctx.fillStyle = theme.endText;
    gLines.slice(0, 5).forEach((line, i) => ctx.fillText(line, W / 2, y + i * gLH));
    y += (Math.min(gLines.length, 5) - 1) * gLH;
  }
  y += 44;
  const barW = 80 + Math.sin(es * 2.4) * 24;
  ctx.fillStyle = theme.accent;
  ctx.fillRect(W / 2 - barW / 2, y - 18, barW, 5);
  y += 22;
  ctx.font = `800 14px ${SANS}`;
  ctx.fillStyle = theme.accent;
  drawSpaced(ctx, 'YOUR TURN · COMMENT BELOW', W / 2, y, 2.0, 'center');
  y += 44;
  let qSize = 31;
  const q = rv.question || kit.endQuestion || '';
  ctx.font = `700 ${qSize}px ${SANS}`;
  let qLines = wrapLines(ctx, q, W - 130);
  while (qLines.length > 3 && qSize > 24) {
    qSize -= 2;
    ctx.font = `700 ${qSize}px ${SANS}`;
    qLines = wrapLines(ctx, q, W - 130);
  }
  const qLH = Math.round(qSize * 1.3);
  ctx.fillStyle = theme.endText;
  qLines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * qLH));
  ctx.restore();
}

export function drawOverlay(ctx, theme, { t, duration, story, cut, channelId, clean = false }) {
  const kit = CHANNEL_KIT[channelId] || null;
  // All overlay timings are in seconds, so a 2-3 minute Auto clip fades just as fast as a short one.
  const tSec = clamp(t, 0, duration);
  const u = tSec / duration;
  // The end card always lands at the end. Reveal kits get the final 5-8 seconds; older kits keep
  // their original short end card.
  const endCardSec = (kit && kit.reveal && kit.reveal.gospel)
    ? clamp(duration * 0.12, 5, 8)
    : clamp(duration * 0.12, 0.7, 4.2);
  const endAtSec = duration - endCardSec;
  ctx.save();
  // Draw in a fixed 720x1280 space and scale up to the canvas, so the same overlay works on the
  // 720x1280 branded file and the clean 1080x1920 short.
  if (ctx.canvas) {
    const cs = ctx.canvas.width / W, csy = ctx.canvas.height / H;
    if (cs !== 1 || csy !== 1) ctx.setTransform(cs, 0, 0, csy, 0, 0);
  }

  // soft lens vignette, so the edges sit down without hiding the scene
  const vg = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.28, W / 2, H * 0.44, H * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  if (!clean && tSec >= endAtSec) {
    drawEndCard(ctx, theme, story, tSec, endAtSec, kit);
    drawRewatchDetail(ctx, theme, kit, tSec, duration);
    drawLivingLight(ctx, tSec);
    ctx.restore();
    return;
  }
  if (clean && kit && kit.reveal && tSec >= endAtSec) {
    drawCleanReveal(ctx, theme, kit, tSec, endAtSec);
    drawRewatchDetail(ctx, theme, kit, tSec, duration);
    drawSeriesBadge(ctx, theme, kit);
    drawLivingLight(ctx, tSec);
    ctx.restore();
    return;
  }

  // top line: channel wordmark and a small cut number (branded file only; the clean short
  // has no channel watermark)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (!clean) {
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
    drawMascotAndStamp(ctx, theme, kit);
  }
  // upgrade pass content: narrator line, emotion hook, raw test panel, rewatch detail
  drawNarrator(ctx, theme, kit, tSec);
  drawHookCard(ctx, theme, kit, story, tSec);
  drawRawTestPanel(ctx, theme, kit, tSec);
  drawRewatchDetail(ctx, theme, kit, tSec, duration);

  // Caption cards. Short clips show one sentence at a time. Long clips (60-90 s, or Auto fitted to a
  // full story) show every card of the whole story in order, sized by reading time, so nothing is
  // dropped and nothing repeats. The last card stays up until the end card comes in.
  const long = duration > 10;
  const startSec = Math.min(0.25, duration * 0.02);
  const activeEndSec = clean ? duration - 0.05 : endAtSec - 0.1;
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
    const capLabel = clean && kit && kit.series ? kit.series.toUpperCase() : theme.labelText;
    drawSpaced(ctx, capLabel, x + 32, y + topPad + 33, 2.0, 'left');

    ctx.font = `800 ${size}px ${SANS}`;
    ctx.fillStyle = theme.cardText;
    const firstBaseline = y + topPad + labelH + size;
    lines.forEach((line, i) => ctx.fillText(line, x + 32, firstBaseline + i * lineH));
    ctx.restore();
  }
  if (clean) drawSeriesBadge(ctx, theme, kit);
  drawLivingLight(ctx, tSec);
  ctx.restore();
}
