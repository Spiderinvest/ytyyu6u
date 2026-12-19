// Captions are drawn at the low render resolution with antialiasing thresholded away, then scaled up like the picture.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import '@fontsource/vt323';
import '@fontsource/archivo-black';

const YELLOW = [255, 214, 40];
const WHITE = [255, 255, 255];

const fonts = () => Promise.all([document.fonts.load('16px "VT323"'), document.fonts.load('21px "Archivo Black"')]);

function wrap(g, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function spec(c, W, H, k) {
  if (c.kind === 'word') return {font: `${Math.round(21 * k)}px "Archivo Black"`, top: (c.y === 'high' ? 0.13 : 0.72) * H, step: 24 * k, radius: 2, strike: 0};
  if (c.kind === 'title') return {font: `${Math.round(24 * k)}px "VT323"`, top: 0.11 * H, step: 22 * k, radius: 1, strike: 0};
  return {font: `${Math.round(16 * k)}px "VT323"`, top: 0.19 * H, step: 14 * k, radius: 1, strike: 0};
}

function fit(g, text, baseFont, maxW) {
  let font = baseFont;
  for (let i = 0; i < 22; i++) {
    g.font = font;
    const lines = wrap(g, text, maxW);
    if (lines.every((l) => g.measureText(l).width <= maxW)) return {font, lines};
    const m = /(\d+)px/.exec(font);
    const px = m ? Number(m[1]) : 16;
    if (px <= 8) return {font, lines};
    font = font.replace(/\d+px/, (px - 1) + 'px');
  }
  g.font = font;
  return {font, lines: wrap(g, text, maxW)};
}

function paint(canvas, captions, W, H) {
  const g = canvas.getContext('2d', {willReadFrequently: true});
  g.clearRect(0, 0, W, H);
  if (!captions.length) return;
  const k = Math.min(W, H) / 270;
  const out = g.createImageData(W, H);
  for (const c of captions) {
    const sp = spec(c, W, H, k);
    const {top, step, radius, strike} = sp;
    g.clearRect(0, 0, W, H);
    g.textBaseline = 'top';
    g.fillStyle = '#fff';
    const fitR = fit(g, c.text, sp.font, W - 30);
    g.font = fitR.font;
    fitR.lines.forEach((line, n) => {
      const x = Math.round((W - g.measureText(line).width) / 2);
      for (let dx = 0; dx <= strike; dx++) g.fillText(line, x + dx, Math.round(top + n * step));
    });
    const a = g.getImageData(0, 0, W, H).data;
    const solid = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) solid[i] = a[i * 4 + 3] > 96 ? 1 : 0;
    const colour = c.hi ? YELLOW : WHITE;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const p = (y * W + x) * 4;
        if (solid[y * W + x]) {
          out.data.set([...colour, 255], p);
          continue;
        }
        let edge = false;
        for (let dy = -radius; dy <= radius && !edge; dy++) {
          for (let dx = -radius; dx <= radius && !edge; dx++) {
            const X = x + dx;
            const Y = y + dy;
            if (X >= 0 && Y >= 0 && X < W && Y < H && solid[Y * W + X]) edge = true;
          }
        }
        if (edge && !out.data[p + 3]) out.data.set([0, 0, 0, 255], p);
      }
    }
  }
  g.putImageData(out, 0, 0);
}

function paintSmooth(canvas, captions, W, H) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
  const k = Math.min(W, H) / 270;
  for (const c of captions) {
    const sp = spec(c, W, H, k);
    const {top, step, radius} = sp;
    g.textBaseline = 'top';
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(2, radius * 2.2);
    g.strokeStyle = 'rgba(0, 0, 0, 0.9)';
    g.fillStyle = c.hi ? `rgb(${YELLOW.join(',')})` : `rgb(${WHITE.join(',')})`;
    const fitR = fit(g, c.text, sp.font, W - 44);
    g.font = fitR.font;
    fitR.lines.forEach((line, n) => {
      const y = Math.round(top + n * step);
      g.strokeText(line, W / 2, y);
      g.fillText(line, W / 2, y);
    });
  }
}

export const Captions = ({timeline, frame}) => {
  const canvas = useRef(null);
  const [handle] = useState(() => delayRender('Loading caption fonts'));
  const [ready, setReady] = useState(false);
  const {width: W, height: H} = timeline;

  useEffect(() => {
    fonts().then(() => setReady(true));
  }, []);

  useLayoutEffect(() => {
    if (ready) {
      const active = timeline.captions.filter((c) => frame >= c.from && frame < c.to);
      if (timeline.pixelated === false) paintSmooth(canvas.current, active, W, H);
      else paint(canvas.current, active, W, H);
    }
  }, [ready, frame, timeline, W, H]);

  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);

  return <canvas ref={canvas} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: timeline.pixelated === false ? 'auto' : 'pixelated'}} />;
};
