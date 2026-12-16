// Injected into THE VACANCY page while recording the Blitzstudios long-form.
// Records a 1280x720 compositor canvas: live game canvas + Blitzstudios HUD + Byte + hidden beats.
(() => {
  if (window.__vac && window.__vac.state !== 'stopped') return 'already-running';
  const W = 1280, H = 720;
  const CW = 960, CH = 540;
  const game = document.getElementById('game');
  const comp = document.createElement('canvas');
  comp.width = CW; comp.height = CH;
  comp.style.cssText = 'position:fixed;left:0;top:0;width:960px;height:540px;z-index:9999;pointer-events:none;opacity:0.01;';
  document.body.appendChild(comp);
  const c = comp.getContext('2d', { alpha: false });
  c.scale(CW / W, CH / H);
  const $ = (s) => document.querySelector(s);
  const rec = window.__vac = {
    state: 'idle', chunks: [], decisions: [], guestLog: [], beats: [],
    start: 0, introEnd: 28, endHoldMs: 14000, endSeenAt: 0, autoStop: false,
    cur: null, seenName: '', seenAt: 0, lastIdx: 0, lastPhase: 0, seq: 0, nameSet: {},
    beatKey: '', beatAt: 0, playClicked: false, playAt: 0, stopReason: '',
  };

  const GHOSTS = ['JUNE TALBOT', 'IDA MERRIN', 'THEO BRANT', 'NORA WICK', 'ESAU PRICE', 'HARLOW VANCE'];
  const ORDER = ['MIRA HOLT', 'JUNE TALBOT', 'IDA MERRIN', 'COLE DRAKE', 'THEO BRANT', 'WES HALLAM', 'NORA WICK', 'ESAU PRICE', 'HARLOW VANCE', 'DELLA CROSS', 'OWEN RUSK', 'BEA NOLAN'];
  const BEATS = [
    ['One night. Twelve guests. One job: decide who gets a room.', 'Then a hurt man fell by the lobby door. Guest 1 looked at him, crossed the lobby, and locked his door.'],
    ['Guest 2 stepped over the hurt man like a rug. The register kept counting.', 'The bell rang. Nobody at the desk looked up.'],
    ['Then Guest 3 stopped. He knelt by the hurt man, cleaned his cuts with oil and a splash of wine, and carried him into Room 2.', 'He left two coins on the desk. \u201CTake care of him,\u201D he said. \u201CWhen I come back, I will pay you the rest.\u201D'],
    ['Guest 4 asked for Room 2. I told him it was taken. He looked at the register and smiled.', 'I put the two coins beside the bell. My till started at forty-two dollars. I never added them.'],
    ['2:00 AM. I checked Room 2. The lamp was still on. The hurt man was breathing.', 'Guest 5 asked which room was paid for. I did not answer.'],
    ['The two coins sat by the bell. I never put them in the till.', 'Some guests walk in like they own the place. Some guests do not leave a shadow.'],
    ['The register has twelve names. One name was written in a hand I did not know.', 'I swept the lobby twice. The two coins stayed where they were.'],
    ['I asked Guest 8 who the hurt man was. He said, \u201CWrong question. Ask who stopped.\u201D', 'Room 2 stayed lit. The corridor stayed cold.'],
    ['4:40 AM. The corridor went cold. The register flipped to Room 2 by itself.', 'Guest 9 said someone was coming back to pay the rest. I said, the rest of what?'],
    ['Guest 10 asked if the man in Room 2 was still waiting. I said yes.', 'She said, \u201CThen do not give away his room.\u201D'],
    ['Guest 11 rang the bell twice, like a man who knew the owner.', 'The two coins were still on the desk. One of them was warm.'],
    ['6:02 AM. A car stopped outside. The last guest walked in and set a third coin on the desk.', 'The bill for Room 2 was paid in full. \u201CTake care of him,\u201D he had said. \u201CI am coming back.\u201D'],
  ];
  const INTRO_BEATS = [
    { label: 'BYTE \u00B7 NIGHT LOG', text: 'One night. Twelve guests. One job: decide who gets a room.' },
    { label: 'PLANTED DETAIL \u00B7 REMEMBER THIS', text: 'Twelve names in the register. And two coins on the desk.' },
  ];

  function rr(x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function txt(s, x, y, font, color, align = 'left', shadow = true) {
    c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic';
    if (shadow) { c.shadowColor = 'rgba(0,0,0,0.72)'; c.shadowBlur = 6; c.shadowOffsetY = 2; }
    c.fillText(s, x, y);
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  }
  function wrap(text, font, maxW) {
    c.font = font;
    const out = []; let cur = '';
    for (const w of String(text).split(' ')) {
      const test = cur ? cur + ' ' + w : w;
      if (c.measureText(test).width > maxW && cur) { out.push(cur); cur = w; } else cur = test;
    }
    if (cur) out.push(cur);
    return out;
  }
  function panel(x, y, w, h, stroke, fill = 'rgba(4,9,14,0.82)', r = 14) {
    rr(x, y, w, h, r); c.fillStyle = fill; c.fill();
    c.strokeStyle = stroke; c.lineWidth = 2; c.stroke();
  }
  function segLine(parts, cx, y, font) {
    c.font = font;
    const ws = parts.map((p) => c.measureText(p.t).width);
    const total = ws.reduce((a, b) => a + b, 0);
    let x = cx - total / 2;
    parts.forEach((p, i) => { txt(p.t, x, y, font, p.c, 'left'); x += ws[i]; });
  }
  function drawByte(x, y, t) {
    const pulse = (Math.sin(t * 4) + 1) / 2;
    c.save();
    c.strokeStyle = `rgba(53,224,255,${0.55 + 0.35 * pulse})`; c.lineWidth = 4;
    c.beginPath(); c.arc(x, y, 30 + pulse * 3, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,61,110,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, 36 + ((t * 24) % 14), 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#08141d'; c.strokeStyle = '#35e0ff'; c.lineWidth = 3;
    rr(x - 20, y - 16, 40, 32, 9); c.fill(); c.stroke();
    c.fillStyle = '#35e0ff'; c.fillRect(x - 12, y - 6, 7, 9); c.fillRect(x + 5, y - 6, 7, 9);
    c.fillStyle = '#ff3d6e'; c.fillRect(x - 8, y + 9, 16, 3);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x, y - 24); c.stroke();
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y - 27, 3.5, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function drawHook(t, now) {
    const a = Math.min(1, t / 0.28) * (1 - Math.max(0, Math.min(1, (t - 5.1) / 0.4)));
    if (a <= 0.01) return;
    c.save(); c.globalAlpha = a;
    c.fillStyle = 'rgba(3,7,13,0.72)'; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W / 2, 330, 80, W / 2, 330, 700);
    g.addColorStop(0, 'rgba(53,224,255,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 90, W, 560);
    const wobble = Math.sin(now / 380) * 3;
    txt('I SURVIVED', W / 2, 232 + wobble, '900 68px Impact, "Arial Black", sans-serif', '#f6fbff', 'center');
    c.save();
    c.shadowColor = 'rgba(53,224,255,0.75)'; c.shadowBlur = 26;
    txt('12 GUESTS', W / 2, 360 + wobble, '900 146px Impact, "Arial Black", sans-serif', '#35e0ff', 'center');
    c.restore();
    c.fillStyle = '#ffd23f'; c.fillRect(W / 2 - 210 - Math.sin(now / 300) * 18, 380 + wobble, 420, 7);
    txt('AT THE VACANCY', W / 2, 468 + wobble, '900 82px Impact, "Arial Black", sans-serif', '#ffd23f', 'center');
    txt('THE REAL GAME  \u00B7  ONE NIGHT  \u00B7  TWELVE GUESTS  \u00B7  NO RESTARTS', W / 2, 506, '700 17px "Trebuchet MS", Arial, sans-serif', '#c8d8e6', 'center');
    // narrator line
    panel(W / 2 - 360, 548, 720, 64, 'rgba(53,224,255,0.75)', 'rgba(4,9,14,0.9)', 16);
    txt('BYTE', W / 2 - 334, 588, '900 22px Impact, "Arial Black", sans-serif', '#ffd23f', 'left');
    c.fillStyle = 'rgba(53,224,255,0.55)'; c.fillRect(W / 2 - 274, 562, 2, 36);
    txt('New prototype, new broken rule.', W / 2 - 258, 588, '700 24px "Trebuchet MS", Arial, sans-serif', '#f6fbff', 'left');
    c.restore();
  }

  let rafId = 0;
  let lastDraw = 0;
  function draw(now) {
    if (rec.state === 'recording') rafId = requestAnimationFrame(draw);
    if (rec.state !== 'recording') return;
    if (now - lastDraw < 29) return;
    lastDraw = now;
    const t = (now - rec.start) / 1000;
    try { c.drawImage(game, 0, 0, W, H); } catch (e) { c.fillStyle = '#05080d'; c.fillRect(0, 0, W, H); }

    const endEl = document.getElementById('end');
    const guestEl = document.querySelector('[data-guest]');
    const atDesk = !!(guestEl && !guestEl.hidden);
    const gname = ($('[data-guest-name]')?.textContent || '').trim();
    const gask = ($('[data-guest-ask]')?.textContent || '').trim();
    const endVisible = !!(endEl && !endEl.hidden);

    // auto-start PLAY after the short cold open
    if (!rec.playClicked && t >= rec.introEnd) {
      const startBtn = $('[data-start]');
      if (startBtn && document.getElementById('title') && !document.getElementById('title').hidden) {
        startBtn.click(); rec.playClicked = true; rec.playAt = t;
        rec.beats.push({ at: t, what: 'play-clicked' });
      }
    }
    // end detection + auto stop after the hold
    if (endVisible && !rec.endSeenAt) {
      rec.endSeenAt = now; rec.beats.push({ at: t, what: 'end-screen' });
    }
    if (rec.endSeenAt && now - rec.endSeenAt >= rec.endHoldMs) {
      rec.stopReason = 'end-hold'; stopRec(); return;
    }
    // beat tracking
    if (atDesk && gname) {
      if (gname !== rec.seenName) {
        rec.seenName = gname; rec.seenAt = now;
        if (!rec.nameSet[gname]) { rec.nameSet[gname] = true; rec.seq += 1; }
        rec.lastIdx = Math.min(11, Math.max(0, rec.seq - 1)); rec.lastPhase = 0;
      } else if ((now - rec.seenAt) / 1000 > 19.5) {
        rec.lastPhase = 1;
      }
    }
    const payoff = endVisible || rec.lastIdx === 11 && rec.lastPhase === 1;

    // ---------- top bar
    let grad = c.createLinearGradient(0, 0, 0, 96);
    grad.addColorStop(0, 'rgba(3,7,13,0.95)'); grad.addColorStop(0.75, 'rgba(3,7,13,0.72)'); grad.addColorStop(1, 'rgba(3,7,13,0)');
    c.fillStyle = grad; c.fillRect(0, 0, W, 96);
    c.fillStyle = 'rgba(53,224,255,0.85)'; c.fillRect(0, 88, W, 3);
    txt('BLITZSTUDIOS', 28, 42, '900 32px Impact, "Arial Black", sans-serif', '#f6fbff', 'left');
    txt('LONG FORM  \u00B7  BYTE ON THE DESK', 29, 62, '700 11px "Trebuchet MS", Arial, sans-serif', '#35e0ff', 'left');
    if (t > 5.5) {
      segLine([
        { t: 'I SURVIVED ', c: '#f6fbff' }, { t: '12 GUESTS', c: '#35e0ff' },
        { t: ' AT ', c: '#f6fbff' }, { t: 'THE VACANCY', c: '#ffd23f' },
      ], 660, 44, '900 25px Impact, "Arial Black", sans-serif');
    }
    drawByte(1238, 46, t);
    txt('BYTE', 1198, 40, '900 15px Impact, "Arial Black", sans-serif', '#35e0ff', 'right');
    txt('NEON RING', 1198, 55, '700 10px "Trebuchet MS", Arial, sans-serif', '#ffd23f', 'right');

    // ---------- HUD panel
    const rooms = ($('[data-rooms]')?.textContent || '4 / 4').trim();
    const right = ($('[data-right]')?.textContent || '0 / 12').trim();
    const till = ($('[data-till]')?.textContent || '$42').trim();
    const score = ($('[data-score]')?.textContent || '0').trim();
    panel(28, 106, 246, 154, 'rgba(53,224,255,0.55)', 'rgba(4,9,14,0.8)', 14);
    txt('THE VACANCY \u00B7 NIGHT DESK', 44, 130, '700 12px "Trebuchet MS", Arial, sans-serif', '#35e0ff', 'left');
    const curName = gname || rec.seenName;
    const curNo = rec.seq;
    const hudRows = [
      ['ROOMS', rooms, 404], ['RIGHT CALLS', right, 650],
      ['UNTIL', till, 404], ['SCORE', score, 650],
      ['GUEST', curName ? `${String(curNo).padStart(2, '0')} / 12` : '\u2014 / 12', 404],
    ];
    hudRows.forEach(([k, v, x], i) => {
      const col = i < 2 ? 0 : i === 2 || i === 3 ? 1 : 0;
      const row = i < 2 ? i : i < 4 ? i - 2 : 2;
      const yy = 156 + row * 31;
      txt(k, 44 + col * 124, yy, '700 10px "Trebuchet MS", Arial, sans-serif', '#8fb3c9', 'left', false);
      txt(v, 44 + col * 124, yy + 17, '900 19px Impact, "Arial Black", sans-serif', k === 'GUEST' ? '#ffd23f' : '#f6fbff', 'left', false);
    });

    // ---------- guest card
    if (atDesk && gname) {
      panel(28, 272, 268, 96, 'rgba(255,210,63,0.7)', 'rgba(4,9,14,0.86)', 14);
      txt('AT THE DESK', 44, 295, '700 11px "Trebuchet MS", Arial, sans-serif', '#ffd23f', 'left');
      let nf = 27;
      c.font = `900 ${nf}px Impact, "Arial Black", sans-serif`;
      while (c.measureText(gname).width > 236 && nf > 18) { nf -= 1; c.font = `900 ${nf}px Impact, "Arial Black", sans-serif`; }
      txt(gname, 44, 326, `900 ${nf}px Impact, "Arial Black", sans-serif`, '#f6fbff', 'left');
      txt(gask, 44, 350, '700 12px "Trebuchet MS", Arial, sans-serif', '#c8d8e6', 'left', false);
    }

    // ---------- rewatch chip
    panel(948, 106, 304, 78, 'rgba(255,210,63,0.7)', 'rgba(4,9,14,0.82)', 14);
    txt(payoff ? 'REWATCH DETAIL \u00B7 PAYOFF' : 'PLANTED DETAIL \u00B7 REMEMBER', 964, 128, '700 10px "Trebuchet MS", Arial, sans-serif', '#ffd23f', 'left');
    // two little coins
    for (let i = 0; i < 2; i++) {
      c.beginPath(); c.arc(1188 + i * 22, 158, 10, 0, Math.PI * 2);
      c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = '#8a5a00'; c.lineWidth = 2; c.stroke();
      txt('$', 1188 + i * 22, 162, '900 12px "Trebuchet MS", Arial, sans-serif', '#6b4300', 'center', false);
    }
    if (payoff) {
      txt('The two coins were still on the desk at dawn.', 964, 150, '700 15px "Trebuchet MS", Arial, sans-serif', '#f6fbff', 'left', false);
      txt('One of them was warm.', 964, 168, '700 15px "Trebuchet MS", Arial, sans-serif', '#35e0ff', 'left', false);
    } else {
      txt('Two coins on the desk.', 964, 152, '700 18px "Trebuchet MS", Arial, sans-serif', '#f6fbff', 'left', false);
      txt('Do not spend them.', 964, 172, '700 14px "Trebuchet MS", Arial, sans-serif', '#35e0ff', 'left', false);
    }

    // ---------- hook (covers HUD during cold open)
    drawHook(t, now);

    // ---------- caption card (hidden under the big hook)
    if (t >= 5.2) {
      let label, body;
      if (t < rec.introEnd && !rec.playClicked) {
        const ib = t < 14.5 ? INTRO_BEATS[0] : INTRO_BEATS[1];
        label = ib.label; body = ib.text;
      } else if (endVisible) {
        label = 'THE NIGHT FILE \u00B7 6:20 AM';
        body = 'The night passes. Twelve guests, twelve calls. But one bill was paid before I ever rang the bell.';
      } else if (!rec.seenName) {
        const ib = INTRO_BEATS[1];
        label = ib.label; body = ib.text;
      } else {
        const idx = Math.min(11, Math.max(0, rec.lastIdx));
        const phase = rec.lastPhase ? 1 : 0;
        label = `THE NIGHT FILE \u00B7 GUEST ${String(idx + 1).padStart(2, '0')} / 12`;
        body = BEATS[idx][phase];
      }
      const key = label + '|' + body;
      if (key !== rec.beatKey) { rec.beatKey = key; rec.beatAt = now; }
      const ba = Math.min(1, (now - rec.beatAt) / 320);
      const slide = (1 - ba) * 10;
      c.save(); c.globalAlpha = Math.max(0.05, ba);
      panel(28, 588 + slide, 1224, 108, 'rgba(53,224,255,0.6)', 'rgba(4,9,14,0.88)', 16);
      c.fillStyle = '#ff3d6e'; c.fillRect(48, 604 + slide, 52 + Math.sin(now / 260) * 9, 4);
      txt(label, 48, 626 + slide, '700 11px "Trebuchet MS", Arial, sans-serif', '#35e0ff', 'left');
      let bs = 23;
      c.font = `700 ${bs}px "Trebuchet MS", Arial, sans-serif`;
      let lines = wrap(body, `700 ${bs}px "Trebuchet MS", Arial, sans-serif`, 1160);
      while (lines.length > 2 && bs > 18) { bs -= 1; c.font = `700 ${bs}px "Trebuchet MS", Arial, sans-serif`; lines = wrap(body, `700 ${bs}px "Trebuchet MS", Arial, sans-serif`, 1160); }
      const lh = Math.round(bs * 1.28);
      const top = lines.length === 1 ? 664 : 650;
      lines.slice(0, 2).forEach((ln, i) => txt(ln, 48, top + slide + i * lh, `700 ${bs}px "Trebuchet MS", Arial, sans-serif`, '#f6fbff', 'left'));
      c.restore();
    }
  }

  function stopRec() {
    if (rec.state !== 'recording') return;
    rec.state = 'stopping'; rec.autoStop = true;
    rec.stopAt = (performance.now() - rec.start) / 1000;
    try { rec.mr.stop(); } catch (e) { rec.state = 'stopped'; }
  }
  rec.stopRec = stopRec;
  rec.startRec = async function () {
    if (rec.state !== 'idle' && rec.state !== 'stopped') return rec.state;
    rec.chunks = []; rec.blob = null; rec.mr = null;
    rec.start = performance.now(); rec.endSeenAt = 0; rec.playClicked = false;
    rec.seenName = ''; rec.lastIdx = 0; rec.lastPhase = 0; rec.seq = 0; rec.nameSet = {}; rec.beatKey = ''; rec.beatAt = 0;
    rec.cur = null; rec.decisions = []; rec.guestLog = []; rec.beats = [];
    const stream = comp.captureStream(30);
    const mime = ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
    const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2200000 });
    rec.mr = mr; rec.mime = mime;
    mr.ondataavailable = (e) => { if (e.data && e.data.size) rec.chunks.push(e.data); };
    mr.onstop = () => {
      rec.blob = new Blob(rec.chunks, { type: 'video/webm' });
      rec.endedAt = Date.now(); rec.state = 'stopped';
      try { stream.getTracks().forEach((tr) => tr.stop()); } catch (e) {}
    };
    rec.state = 'recording';
    mr.start(1000);
    // decision loop: click at 40.0 s after the guest card appears (auto-stay is at 40.9 s)
    if (rec.timer) clearInterval(rec.timer);
    rec.timer = setInterval(() => {
      if (rec.state !== 'recording') return;
      const guestEl = document.querySelector('[data-guest]');
      const atDesk = !!(guestEl && !guestEl.hidden);
      const name = ($('[data-guest-name]')?.textContent || '').trim();
      if (atDesk && name) {
        if (!rec.cur || rec.cur.name !== name) {
          rec.cur = { name, t0: performance.now(), ask: ($('[data-guest-ask]')?.textContent || '').trim() };
          rec.guestLog.push({ name, at: +((performance.now() - rec.start) / 1000).toFixed(2) });
        }
        const el = (performance.now() - rec.cur.t0) / 1000;
        if (el >= 40.0 && !rec.cur.done) {
          const ghost = GHOSTS.includes(name);
          const btn = $(ghost ? '[data-send]' : '[data-stay]');
          if (btn) {
            btn.click();
            rec.cur.done = true; rec.cur.choice = ghost ? 'send' : 'stay';
            rec.decisions.push({ name, choice: rec.cur.choice, at: +((performance.now() - rec.start) / 1000).toFixed(2), waited: +el.toFixed(2) });
            rec.beats.push({ at: +((performance.now() - rec.start) / 1000).toFixed(2), what: 'decide ' + rec.cur.choice + ' ' + name });
          }
        }
      }
    }, 60);
    draw(performance.now());
    return 'started ' + mime;
  };
  return 'installed';
})();
