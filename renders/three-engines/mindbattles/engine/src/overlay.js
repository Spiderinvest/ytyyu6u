// overlay.js — broadcast-style 2D layer: versus HUD, hook slam, captions, progress and reveal card.
const W = 1080;
const H = 1920;
const DISPLAY = 'Anton, Impact, sans-serif';
const SANS = 'Inter, Arial, sans-serif';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const ease = (t) => t * t * (3 - 2 * t);

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function spaced(c, text, x, y, sp, align = 'left') {
  const prev = c.textAlign;
  const chars = String(text).split('');
  let total = 0;
  for (const ch of chars) total += c.measureText(ch).width + sp;
  total -= sp;
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  c.textAlign = 'left';
  for (const ch of chars) { c.fillText(ch, cx, y); cx += c.measureText(ch).width + sp; }
  c.textAlign = prev;
}
function wrapTokens(c, tokens, maxWidth) {
  const lines = [];
  let line = [];
  let w = 0;
  for (const tok of tokens) {
    const tw = c.measureText(tok.text).width;
    const space = line.length ? c.measureText(' ').width : 0;
    if (line.length && w + space + tw > maxWidth) {
      lines.push(line); line = [tok]; w = tw;
    } else { line.push(tok); w += space + tw; }
  }
  if (line.length) lines.push(line);
  return lines;
}
function wrapWords(c, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const cand = line ? `${line} ${word}` : word;
    if (line && c.measureText(cand).width > maxWidth) { lines.push(line); line = word; } else line = cand;
  }
  if (line) lines.push(line);
  return lines;
}

function beatAt(project, t) {
  return project.beats.find((b) => t >= b.start && t < b.end) || project.beats[project.beats.length - 1];
}

const HILITE = {
  '185,000': '#ff6b5c', '185K': '#ff6b5c', 'ASSYRIA': '#ff6b5c', 'HEZEKIAH': '#65d7ff', 'HEZEKIAH\'S': '#65d7ff',
  '1': '#65d7ff', 'GOD': '#65d7ff', 'ANGEL': '#ffd166', 'TEMPLE': '#ffd166', 'LETTER': '#ffd166',
  'NIGHT': '#65d7ff', 'SLEEP': '#65d7ff', 'SLEPT': '#65d7ff', 'SWORD': '#ff8a80', 'SAVED': '#ffd166',
  'SPARK': '#ffd166', 'MORNING': '#f0c9a0', 'PRAYED': '#ffd166', 'MESSAGE': '#ff8a80', 'WON': '#ffd166',
};

function drawTopHud(c, project, t) {
  // soft top veil
  const top = c.createLinearGradient(0, 0, 0, 330);
  top.addColorStop(0, 'rgba(4,7,15,0.90)');
  top.addColorStop(0.72, 'rgba(4,7,15,0.55)');
  top.addColorStop(1, 'rgba(4,7,15,0)');
  c.fillStyle = top; c.fillRect(0, 0, W, 330);

  // brand lockup
  c.save();
  c.translate(52, 58);
  // mark: split shield with lightning
  c.fillStyle = '#0b1224'; rr(c, 0, 0, 62, 62, 14); c.fill();
  c.save(); rr(c, 0, 0, 62, 62, 14); c.clip();
  c.fillStyle = '#2e7dff'; c.fillRect(0, 0, 31, 62);
  c.fillStyle = '#ff4757'; c.fillRect(31, 0, 31, 62);
  c.restore();
  c.strokeStyle = '#f1b84a'; c.lineWidth = 4; rr(c, 2, 2, 58, 58, 12); c.stroke();
  c.fillStyle = '#fff6dd';
  c.beginPath(); c.moveTo(36, 10); c.lineTo(21, 33); c.lineTo(32, 33); c.lineTo(26, 53); c.lineTo(44, 27); c.lineTo(33, 27); c.closePath(); c.fill();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#ffffff'; c.font = `400 42px ${DISPLAY}`;
  c.fillText('MIND BATTLES', 80, 36);
  c.fillStyle = '#f1b84a'; c.font = `800 20px ${SANS}`;
  spaced(c, `ARENA STORY  ·  ${String(project.episode || 'EPISODE 02').toUpperCase()}`, 82, 65, 2.6);
  c.restore();

  // beat counter pill
  const beat = beatAt(project, t);
  const idx = Math.max(0, project.beats.indexOf(beat)) + 1;
  const label = `BEAT ${String(idx).padStart(2, '0')} / ${String(project.beats.length).padStart(2, '0')}`;
  c.font = `800 22px ${SANS}`;
  const lw = c.measureText(label).width + 58;
  c.fillStyle = 'rgba(9,14,28,0.78)'; rr(c, W - 52 - lw, 54, lw, 46, 23); c.fill();
  c.strokeStyle = 'rgba(140,165,205,0.45)'; c.lineWidth = 2; rr(c, W - 52 - lw, 54, lw, 46, 23); c.stroke();
  c.fillStyle = '#ff5648'; c.beginPath(); c.arc(W - 52 - lw + 25, 77, 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e8eef9'; c.textAlign = 'left'; c.textBaseline = 'middle';
  spaced(c, label, W - 52 - lw + 40, 78, 1.4);
  c.textBaseline = 'alphabetic';

  // versus board
  const y0 = 136, bh = 132;
  const leftName = (project.actors?.[0]?.name || 'ELI').toUpperCase();
  const rightName = (project.actors?.[1]?.name || 'THE 450').toUpperCase();
  const leftScore = String(project.actors?.[0]?.score ?? '1');
  const rightScore = String(project.actors?.[1]?.score ?? '450');
  // left panel
  c.save();
  c.beginPath(); c.moveTo(52, y0); c.lineTo(468, y0); c.lineTo(444, y0 + bh); c.lineTo(52, y0 + bh); c.closePath();
  const lg = c.createLinearGradient(52, y0, 468, y0 + bh);
  lg.addColorStop(0, 'rgba(16,46,104,0.94)'); lg.addColorStop(1, 'rgba(10,22,50,0.82)');
  c.fillStyle = lg; c.fill();
  c.strokeStyle = 'rgba(101,215,255,0.85)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#65d7ff'; c.fillRect(52, y0, 10, bh);
  c.fillStyle = '#ffffff'; c.font = `400 62px ${DISPLAY}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(leftName, 84, y0 + bh * 0.52, 250);
  c.fillStyle = '#f1b84a'; c.font = `400 94px ${DISPLAY}`; c.textAlign = 'right';
  c.fillText(leftScore, 438, y0 + bh * 0.50);
  c.fillStyle = '#9ecbff'; c.font = `800 18px ${SANS}`; c.textAlign = 'left';
  spaced(c, String(project.actors?.[0]?.role || 'THE ONE').toUpperCase(), 86, y0 + bh - 20, 2.2);
  c.restore();
  // right panel
  c.save();
  c.beginPath(); c.moveTo(612, y0); c.lineTo(W - 52, y0); c.lineTo(W - 52, y0 + bh); c.lineTo(636, y0 + bh); c.closePath();
  const rg = c.createLinearGradient(W - 52, y0, 612, y0 + bh);
  rg.addColorStop(0, 'rgba(104,18,30,0.94)'); rg.addColorStop(1, 'rgba(46,10,18,0.84)');
  c.fillStyle = rg; c.fill();
  c.strokeStyle = 'rgba(255,107,92,0.85)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#ff5648'; c.fillRect(W - 62, y0, 10, bh);
  const dupScore = rightName.replace(/[^0-9]/g, '').includes(rightScore.replace(/[^0-9]/g, '')) && rightScore.replace(/[^0-9]/g, '').length > 0;
  const longScore = rightScore.length > 3;
  c.fillStyle = '#ffffff'; c.font = `400 ${dupScore ? 74 : longScore ? 46 : 62}px ${DISPLAY}`; c.textAlign = dupScore ? 'center' : 'right'; c.textBaseline = 'middle';
  c.fillText(rightName, dupScore ? 806 : W - 84, y0 + bh * 0.52, dupScore ? 360 : longScore ? 196 : 270);
  if (!dupScore) {
    c.fillStyle = '#f1b84a'; c.font = `400 ${longScore ? 64 : 88}px ${DISPLAY}`; c.textAlign = 'left';
    c.fillText(rightScore, longScore ? 652 : 660, y0 + bh * 0.50);
  }
  c.fillStyle = '#ffb4a8'; c.font = `800 18px ${SANS}`; c.textAlign = 'right';
  spaced(c, String(project.actors?.[1]?.role || 'THE MANY').toUpperCase(), W - 88, y0 + bh - 20, 2.2, 'right');
  c.restore();
  // centre VS medallion
  c.save();
  c.translate(W / 2, y0 + bh / 2);
  c.rotate(Math.PI / 4);
  c.fillStyle = '#0a0f1e'; rr(c, -52, -52, 104, 104, 16); c.fill();
  c.strokeStyle = '#f1b84a'; c.lineWidth = 5; rr(c, -52, -52, 104, 104, 16); c.stroke();
  c.restore();
  c.fillStyle = '#fff4d8'; c.font = `400 58px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('VS', W / 2, y0 + bh / 2 + 3);
  c.textBaseline = 'alphabetic';
}

function drawHook(c, project, t) {
  if (t > 1.45) return;
  const age = t;
  const pop = easeOut(clamp(age / 0.24, 0, 1));
  const out = clamp((age - 0.95) / 0.45, 0, 1);
  if (out >= 1) return;
  const scale = 1.32 - 0.32 * pop;
  const alpha = 1 - out;
  c.save();
  c.globalAlpha = alpha;
  c.translate(W / 2, 640 - out * 60);
  c.scale(scale, scale);
  // angled slab behind
  c.save();
  c.transform(1, 0, -0.10, 1, 0, 0);
  c.fillStyle = 'rgba(5,8,17,0.78)';
  c.fillRect(-460, -102, 920, 204);
  c.fillStyle = '#f1b84a'; c.fillRect(-460, 92, 920, 8);
  c.restore();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `400 188px ${DISPLAY}`;
  c.lineJoin = 'round';
  const drawPart = (txt, x, fill, stroke) => {
    c.lineWidth = 16; c.strokeStyle = '#05070d'; c.strokeText(txt, x, 0);
    c.fillStyle = fill; c.fillText(txt, x, 0);
  };
  const hs1 = String(project.actors?.[0]?.score ?? '1'), hs2 = String(project.actors?.[1]?.score ?? '185K');
  const w1 = c.measureText(hs1).width, w2 = c.measureText('VS').width, w3 = c.measureText(hs2).width;
  const gap = 34;
  const total = w1 + gap + w2 + gap + w3;
  c.textAlign = 'left';
  let x = -total / 2;
  c.font = `400 188px ${DISPLAY}`;
  drawPart(hs1, x, '#65d7ff'); x += w1 + gap;
  c.font = `400 108px ${DISPLAY}`;
  drawPart('VS', x, '#f1b84a'); x += w2 + gap;
  c.font = `400 188px ${DISPLAY}`;
  drawPart(hs2, x, '#ff6b5c');
  // top tag
  c.fillStyle = '#fff4d8'; c.font = `800 26px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  spaced(c, String(project.hookTag || 'ONE KING. ONE CITY. ONE NIGHT.'), 0, -140, 3.4, 'center');
  c.restore();
}

function drawCaption(c, project, t, beat, idx) {
  const raw = String(beat?.caption || '').trim();
  if (!raw) return;
  const tokens = raw.toUpperCase().split(/\s+/).map((w) => ({ text: w, color: HILITE[w.replace(/[^A-Z0-9]/g, '')] || '#ffffff' }));
  let size = 82;
  c.font = `400 ${size}px ${DISPLAY}`;
  let lines = wrapTokens(c, tokens, 924);
  while ((lines.length > 3 || lines.some((l) => l.reduce((s, w) => s + c.measureText(w.text).width + c.measureText(' ').width, 0) > 950)) && size > 48) {
    size -= 4;
    c.font = `400 ${size}px ${DISPLAY}`;
    lines = wrapTokens(c, tokens, 940);
  }
  const lineH = Math.round(size * 1.07);
  const panelH = lines.length * lineH + 104;
  const panelW = 976;
  const x0 = (W - panelW) / 2;
  const y1 = 1652;
  const y0 = y1 - panelH;
  const bt = t - beat.start;
  const pop = 1 + 0.035 * (1 - easeOut(clamp(bt / 0.22, 0, 1)));

  c.save();
  c.translate(W / 2, y1 - panelH / 2);
  c.scale(pop, pop);
  c.translate(-W / 2, -(y1 - panelH / 2));
  // panel
  c.save();
  c.transform(1, 0, -0.035, 1, 26, 0);
  c.fillStyle = 'rgba(5,8,17,0.80)';
  rr(c, x0 - 22, y0, panelW, panelH, 20); c.fill();
  c.strokeStyle = 'rgba(120,145,185,0.32)'; c.lineWidth = 2; rr(c, x0 - 22, y0, panelW, panelH, 20); c.stroke();
  c.fillStyle = idx % 2 ? '#65d7ff' : '#f1b84a';
  rr(c, x0 - 22, y0, 12, panelH, 6); c.fill();
  c.restore();
  // kicker
  c.fillStyle = '#f1b84a'; c.font = `800 21px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  spaced(c, `BEAT ${String(idx).padStart(2, '0')}  ·  MINDBATTLES ARENA`, x0 + 8, y0 + 40, 2.4);
  // caption lines
  const capFont = `400 ${size}px ${DISPLAY}`;
  c.font = capFont;
  c.textBaseline = 'middle';
  lines.forEach((line, li) => {
    let lw = 0;
    const sp = c.measureText(' ').width;
    line.forEach((tok) => { lw += c.measureText(tok.text).width + sp; });
    lw -= sp;
    let x = W / 2 - lw / 2;
    const y = y0 + 86 + li * lineH + lineH * 0.45;
    line.forEach((tok) => {
      c.textAlign = 'left';
      c.lineJoin = 'round';
      c.lineWidth = 13; c.strokeStyle = '#04060c'; c.strokeText(tok.text, x, y);
      c.lineWidth = 3; c.strokeStyle = 'rgba(8,14,28,0.9)'; c.strokeText(tok.text, x, y);
      c.fillStyle = tok.color;
      c.fillText(tok.text, x, y);
      x += c.measureText(tok.text).width + sp;
    });
  });
  c.restore();
  c.textBaseline = 'alphabetic';
}

function drawFooter(c, project, t) {
  const bottom = c.createLinearGradient(0, H - 260, 0, H);
  bottom.addColorStop(0, 'rgba(4,7,15,0)');
  bottom.addColorStop(0.55, 'rgba(4,7,15,0.80)');
  bottom.addColorStop(1, 'rgba(4,7,15,0.96)');
  c.fillStyle = bottom; c.fillRect(0, H - 260, W, 260);

  const x0 = 54, x1 = W - 54, y = 1782;
  const total = Math.max(0.1, Number(project.duration) || 58);
  // segmented progress
  const beats = project.beats;
  const gap = 5;
  const usable = x1 - x0 - gap * (beats.length - 1);
  c.fillStyle = 'rgba(190,210,240,0.16)';
  rr(c, x0, y, x1 - x0, 8, 4); c.fill();
  let x = x0;
  beats.forEach((b, i) => {
    const w = usable * ((b.end - b.start) / total);
    const play = clamp((t - b.start) / (b.end - b.start), 0, 1);
    c.fillStyle = i % 2 ? '#f1b84a' : '#65d7ff';
    c.globalAlpha = 0.24; rr(c, x, y, w, 8, 4); c.fill();
    c.globalAlpha = play > 0 ? 0.96 : 0.24;
    if (play > 0) { rr(c, x, y, Math.max(2, w * play), 8, 4); c.fill(); }
    c.globalAlpha = 1;
    x += w + gap;
  });
  c.fillStyle = '#e8eef9'; c.font = `800 21px ${SANS}`; c.textAlign = 'left';
  spaced(c, `${String(project.episodeShort || 'EP 02')}  ·  ${String(project.actors?.[0]?.score ?? '1').toUpperCase()} VS ${String(project.actors?.[1]?.score ?? '185K').toUpperCase()}  ·  MINDBATTLES`, x0, y - 20, 2.0);
  c.textAlign = 'right'; c.fillStyle = '#aebdd8';
  c.font = `700 21px ${SANS}`;
  c.fillText(`${Math.max(0, Math.min(total, t)).toFixed(1)}s / ${total.toFixed(1)}s`, x1, y - 20);
}

function drawReveal(c, project, t) {
  const rv = project.reveal;
  const start = Number(rv.start);
  const es = Math.max(0, t - start);
  const a = ease(clamp(es / 0.35, 0, 1));
  c.save();
  c.globalAlpha = a;
  // dark reveal scrim with subtle vertical gradient
  const sc = c.createLinearGradient(0, 0, 0, H);
  sc.addColorStop(0, 'rgba(5,8,18,0.93)');
  sc.addColorStop(0.55, 'rgba(7,11,24,0.90)');
  sc.addColorStop(1, 'rgba(3,5,12,0.96)');
  c.fillStyle = sc; c.fillRect(0, 0, W, H);
  // moving accent sheen (keeps the card alive between frames)
  const bx = ((es * 540) % (W + 720)) - 360;
  const band = c.createLinearGradient(bx - 230, 0, bx + 230, 0);
  band.addColorStop(0, 'rgba(101,215,255,0)');
  band.addColorStop(0.5, 'rgba(101,215,255,0.55)');
  band.addColorStop(1, 'rgba(101,215,255,0)');
  c.save(); c.globalAlpha = a * 0.34; c.fillStyle = band; c.fillRect(0, 80, W, H - 200); c.restore();
  const band2 = c.createLinearGradient(W - bx - 200, 0, W - bx + 200, 0);
  band2.addColorStop(0, 'rgba(241,184,74,0)');
  band2.addColorStop(0.5, 'rgba(241,184,74,0.55)');
  band2.addColorStop(1, 'rgba(241,184,74,0)');
  c.save(); c.globalAlpha = a * 0.24; c.fillStyle = band2; c.fillRect(0, 80, W, H - 200); c.restore();

  // rising embers behind the card text (continuous motion, keeps the reveal alive)
  const emberCols = ['#ffd166', '#ff8a3d', '#65d7ff', '#fff4d8'];
  for (let i = 0; i < 96; i++) {
    const h1 = Math.abs(Math.sin(i * 12.9898 + 4.1414) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 78.233 + 1.2345) * 24634.6345) % 1;
    const h3 = Math.abs(Math.sin(i * 39.425 + 7.777) * 19341.123) % 1;
    const speed = 70 + h2 * 150;
    const ey = H + 40 - ((es * speed + h1 * (H + 80)) % (H + 80));
    const ex = h3 * W + Math.sin(es * (0.8 + h2) + i * 1.7) * 46;
    const tw = 0.45 + 0.55 * Math.pow(Math.sin(es * (2.2 + h3 * 2.6) + i * 2.3), 2);
    const er = 2.2 + h2 * 5.2;
    c.save();
    c.globalAlpha = a * (0.28 + 0.5 * tw);
    c.fillStyle = emberCols[i % emberCols.length];
    c.shadowColor = emberCols[i % emberCols.length];
    c.shadowBlur = 14;
    c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  // gold frame rules
  const shift = Math.sin(es * 1.6) * 20;
  c.fillStyle = '#f1b84a';
  c.fillRect(56 + shift, 74, W - 112, 3);
  c.fillRect(56 - shift, H - 104, W - 112, 3);

  // brand row
  c.fillStyle = '#fff4d8'; c.font = `400 36px ${DISPLAY}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillText('MIND BATTLES', 56, 128);
  c.fillStyle = '#f1b84a'; c.font = `800 20px ${SANS}`;
  spaced(c, `${String(project.episode || 'Episode 02').toUpperCase()}  ·  THE STORY BEHIND THE BATTLE`, 300, 124, 2.2);

  // clue payoff chip
  const chipY = 172, chipH = 86;
  c.fillStyle = 'rgba(20,16,10,0.82)'; rr(c, 56, chipY, W - 112, chipH, 20); c.fill();
  c.strokeStyle = '#f1b84a'; c.lineWidth = 3; rr(c, 56, chipY, W - 112, chipH, 20); c.stroke();
  c.save(); c.translate(104, chipY + chipH / 2); c.rotate(Math.PI / 4);
  c.fillStyle = '#f1b84a'; rr(c, -17, -17, 34, 34, 6); c.fill();
  c.restore();
  c.fillStyle = '#f1b84a'; c.font = `800 19px ${SANS}`; c.textAlign = 'left';
  spaced(c, 'CLUE YOU MISSED', 138, chipY + 31, 2.4);
  c.fillStyle = '#fff4d8'; c.font = `700 32px ${SANS}`;
  c.fillText(String(rv.payoff || ''), 138, chipY + 67, W - 210);

  // eyebrow
  c.textAlign = 'center';
  c.fillStyle = '#f1b84a'; c.font = `800 24px ${SANS}`;
  spaced(c, 'THE REVEAL', W / 2, 316, 4.0, 'center');

  // story name (two lines for a strong poster look)
  c.textAlign = 'center';
  c.fillStyle = '#fff7e6'; c.font = `400 124px ${DISPLAY}`;
  c.fillText(String(rv.storyLine1 || rv.story || ''), W / 2, 428);
  if (rv.storyLine2) {
    c.fillStyle = '#ffd166'; c.font = `400 124px ${DISPLAY}`;
    c.fillText(rv.storyLine2, W / 2, 550);
  }

  // verse reference
  c.textAlign = 'center';
  c.fillStyle = '#ff6b5c'; c.font = `800 40px ${SANS}`;
  spaced(c, String(rv.verseRef || rv.verse || '').toUpperCase(), W / 2, 628, 3.2, 'center');
  // verse line (wrapped, plain text)
  c.textAlign = 'center';
  c.fillStyle = '#ffffff'; c.font = `400 48px ${DISPLAY}`;
  const vLines = wrapWords(c, `\u201C${rv.verseText || ''}\u201D`, W - 130);
  let vy = 700;
  vLines.forEach((line) => { c.fillText(line, W / 2, vy); vy += 54; });

  // divider
  const divY = vy + 6;
  const barW = 110 + Math.sin(es * 2.6) * 34;
  c.fillStyle = '#f1b84a'; c.fillRect(W / 2 - barW / 2, divY, barW, 6);

  // gospel (plain, 2 sentences)
  c.textAlign = 'center';
  c.font = `700 38px ${SANS}`;
  const gLines = wrapWords(c, rv.gospel || '', W - 150);
  const gLH = 50;
  let gy = divY + 70;
  gLines.forEach((line) => {
    c.fillStyle = '#f2f5fb';
    c.fillText(line, W / 2, gy, W - 130);
    gy += gLH;
  });

  // comment section
  const qy = Math.max(gy + 30, 1060);
  c.fillStyle = '#f1b84a'; c.font = `800 25px ${SANS}`;
  spaced(c, 'YOUR TURN  ·  COMMENT BELOW', W / 2, qy, 3.2, 'center');
  c.textAlign = 'center';
  c.fillStyle = '#fff7e6'; c.font = `400 98px ${DISPLAY}`;
  c.fillText(String(rv.questionLine1 || 'Who do you think'), W / 2, qy + 108);
  c.fillStyle = '#65d7ff'; c.font = `400 108px ${DISPLAY}`;
  c.fillText(String(rv.questionLine2 || 'really won?'), W / 2, qy + 224);

  // footer
  c.fillStyle = '#93a7c8'; c.font = `800 20px ${SANS}`;
  spaced(c, `MINDBATTLES  ·  ARENA STORY  ·  ${String(project.episode || 'Episode 02').toUpperCase()}`, W / 2, H - 146, 2.6, 'center');
  c.restore();
  c.textBaseline = 'alphabetic';
}

export function drawOverlay(ctx, project, t) {
  const rvStart = Number(project.reveal?.start ?? 1e9);
  if (t >= rvStart) {
    drawReveal(ctx, project, t);
    return;
  }
  drawTopHud(ctx, project, t);
  drawHook(ctx, project, t);
  const beat = beatAt(project, t);
  const idx = Math.max(0, project.beats.indexOf(beat)) + 1;
  drawCaption(ctx, project, t, beat, idx);
  drawFooter(ctx, project, t);
}
