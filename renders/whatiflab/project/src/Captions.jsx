// What If Lab on-screen text: one idea at a time, drawn at full backing resolution.
// Fonts: Alfa Slab One (question, finding, signature) and Barlow Condensed (numbers).
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

const CREAM = '#fff1d6';
const AMBER = '#ffc23d';
const NAVY = 'rgba(10, 20, 38, 0.86)';
const FONTS = [
  ['AlfaSlab', 'fonts/AlfaSlabOne-Regular.ttf', '400'],
  ['BarlowXB', 'fonts/BarlowCondensed-ExtraBold.ttf', '400'],
  ['BarlowSB', 'fonts/BarlowCondensed-SemiBold.ttf', '400'],
];

const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

function wrap(g, text, maxW) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > maxW) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function card(g, lines, cx, top, font, step, padX, padY, W, H, edge) {
  g.font = font;
  let maxW = 0;
  for (const l of lines) maxW = Math.max(maxW, g.measureText(l).width);
  const boxW = Math.min(W - edge * 2, maxW + padX * 2);
  const boxH = lines.length * step + padY * 2;
  const x = Math.max(edge, Math.min(W - edge - boxW, cx - boxW / 2));
  const r = Math.round(step * 0.22);
  g.save();
  g.beginPath();
  g.moveTo(x + r, top); g.lineTo(x + boxW - r, top); g.quadraticCurveTo(x + boxW, top, x + boxW, top + r);
  g.lineTo(x + boxW, top + boxH - r); g.quadraticCurveTo(x + boxW, top + boxH, x + boxW - r, top + boxH);
  g.lineTo(x + r, top + boxH); g.quadraticCurveTo(x, top + boxH, x, top + boxH - r);
  g.lineTo(x, top + r); g.quadraticCurveTo(x, top, x + r, top);
  g.closePath();
  g.fillStyle = NAVY; g.fill();
  g.lineWidth = Math.max(2, step * 0.055); g.strokeStyle = 'rgba(255, 241, 214, 0.85)'; g.stroke();
  g.restore();
  return {boxW, boxH, x, top};
}

function draw(g, text, cx, top, font, step, W, fill, stroke, lw, maxW, lineH) {
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round';
  const lines = wrap(g, text, maxW);
  lines.forEach((l, n) => {
    const y = top + n * lineH;
    if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(l, cx, y); }
    g.fillStyle = fill; g.fillText(l, cx, y);
  });
  return {lines, height: lines.length * lineH};
}

function paint(canvas, overlays, W, H, frame) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
  if (!overlays.length) return;
  const k = W / 1080; // all sizes tuned at 1080 wide, canvas grows with W
  for (const o of overlays) {
    if (frame < o.from || frame >= o.to) continue;
    const local = frame - o.from, left = o.to - frame;
    const a = Math.min(ease(local / 7), ease(left / 6));
    if (a <= 0.001) continue;
    const slide = (1 - ease(local / 8)) * 18 * k;
    g.save();
    g.globalAlpha = a;
    if (o.kind === 'question') {
      const font = `${Math.round(88 * k)}px "AlfaSlab"`;
      g.font = font;
      const lines = wrap(g, o.text, W * 0.86);
      // measure block
      const lineH = 108 * k;
      const totalH = lines.length * lineH;
      const top = H * 0.16 - totalH * 0.5 + slide;
      g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round';
      lines.forEach((l, n) => {
        const y = top + n * lineH;
        g.lineWidth = 16 * k; g.strokeStyle = 'rgba(8, 16, 32, 0.92)'; g.strokeText(l, W / 2, y);
        g.lineWidth = 7 * k; g.strokeStyle = 'rgba(8, 16, 32, 0.92)'; g.strokeText(l, W / 2, y);
        g.fillStyle = n === 0 ? AMBER : CREAM; g.fillText(l, W / 2, y);
      });
      // small underline swash, hand-drawn feel
      const uw = 150 * k * ease(local / 10);
      g.strokeStyle = AMBER; g.lineWidth = 7 * k; g.lineCap = 'round';
      g.beginPath(); g.moveTo(W / 2 - uw, top + totalH + 14 * k); g.quadraticCurveTo(W / 2, top + totalH + 30 * k, W / 2 + uw, top + totalH + 8 * k); g.stroke();
    } else if (o.kind === 'number') {
      let size = Math.round(84 * k);
      const label = o.text.toUpperCase();
      g.font = `${size}px "BarlowXB"`;
      while (g.measureText(label).width > W * 0.84 && size > 44 * k) { size -= 2 * k; g.font = `${size}px "BarlowXB"`; }
      const font = `${size}px "BarlowXB"`;
      const lines = [label];
      const lineH = Math.round(size * 1.04), padX = 36 * k, padY = 24 * k;
      const top = 0.305 * H + slide;
      card(g, lines, W / 2, top, font, lineH, padX, padY, W, H, 44 * k);
      g.textAlign = 'left'; g.textBaseline = 'top';
      const tw = g.measureText(label).width;
      const lx = W / 2 - tw / 2;
      const y = top + padY;
      g.fillStyle = CREAM; g.fillText(label, lx, y);
      const ci = label.indexOf(':');
      if (ci >= 0) {
        const pre = g.measureText(label.slice(0, ci + 1)).width;
        g.fillStyle = AMBER; g.fillText(label.slice(ci + 1), lx + pre, y);
      }
    } else if (o.kind === 'finding') {
      const parts = o.text.replace(/\.$/, '').split(/\.\s+/).map((s) => s.trim()).filter(Boolean);
      let size = Math.round(66 * k);
      let lines = [];
      const layout = () => {
        g.font = `${size}px "AlfaSlab"`;
        lines = [];
        for (const part of parts) {
          let line = '';
          for (const w of part.split(' ')) {
            const next = line ? `${line} ${w}` : w;
            if (line && g.measureText(next).width > W * 0.84) { lines.push(line); line = w; } else line = next;
          }
          if (line) lines.push(line);
        }
      };
      layout();
      while (lines.length > 4 && size > 44 * k) { size -= 2 * k; layout(); }
      const font = `${size}px "AlfaSlab"`;
      const lineH = Math.round(size * 1.22);
      const top = H * 0.50 - (lines.length * lineH) * 0.5 + slide;
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round';
      lines.forEach((l, n) => {
        const y = top + n * lineH;
        g.lineWidth = 12 * k; g.strokeStyle = 'rgba(8, 16, 32, 0.95)'; g.strokeText(l, W / 2, y);
        g.lineWidth = 5 * k; g.strokeStyle = 'rgba(8, 16, 32, 0.95)'; g.strokeText(l, W / 2, y);
        g.fillStyle = /ring/i.test(l) ? AMBER : CREAM;
        g.fillText(l, W / 2, y);
      });
    } else if (o.kind === 'signature') {
      const font = `${Math.round(50 * k)}px "AlfaSlab"`;
      const y = H * 0.875 + slide * 0.5;
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 10 * k; g.strokeStyle = 'rgba(8, 16, 32, 0.9)'; g.strokeText(o.text, W / 2, y);
      g.fillStyle = AMBER; g.fillText(o.text, W / 2, y);
      const tw = g.measureText(o.text).width;
      g.strokeStyle = CREAM; g.lineWidth = 4 * k; g.lineCap = 'round';
      g.beginPath(); g.moveTo(W / 2 - tw / 2, y + 34 * k);
      g.quadraticCurveTo(W / 2, y + 42 * k, W / 2 + tw / 2, y + 32 * k); g.stroke();
    }
    g.restore();
  }
}

export const Captions = ({timeline, frame}) => {
  const canvas = useRef(null);
  const [handle] = useState(() => delayRender('Loading What If Lab fonts'));
  const [ready, setReady] = useState(false);
  const {width: W, height: H} = timeline;

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = FONTS.map(([fam, file]) => `@font-face{font-family:"${fam}";src:url("${staticFile(file)}") format("truetype");font-weight:400;font-style:normal;}`).join('\n');
    document.head.appendChild(style);
    Promise.all(FONTS.map(([fam]) => document.fonts.load(`40px "${fam}"`, 'A a ? 0'))).then(() => setReady(true));
  }, []);

  useLayoutEffect(() => {
    if (ready) paint(canvas.current, timeline.overlays || [], W, H, frame);
  }, [ready, frame, timeline, W, H]);

  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);

  return <canvas ref={canvas} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};
