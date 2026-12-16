// main.js — Mind Battles Studio: storyboard, captions, script-to-scenes, audio, preview and MP4 export.
import { cloneProject, normalizeProject } from './project.js';
import { createShow } from './engine.js';
import { ACTIONS } from './characters.js';
import { openMp4Writer } from './mp4.js';
import { renderBattleAudio, audioBufferToWav } from './audio.js';

const $ = (id) => document.getElementById(id);
const STORE_KEY = 'mindbattles-studio-project-v1';
const FPS = 30;
const MOVES = ['push', 'pull', 'orbit', 'orbitR', 'sweep', 'crane', 'crash', 'low', 'wide', 'track'];
const FXS = ['', 'clash', 'water', 'spark', 'fire'];

let project = loadStored() || cloneProject();
let selected = 0;
let show = null;
let playing = false;
let t = 0;
let raf = 0;
let playStartWall = 0;
let playStartT = 0;
let audioCtx = null;
let audioNode = null;
let scoreBuffer = null;
let uploadedAudio = null;
let exporting = false;
let dirtyTimer = 0;

function loadStored() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    return normalizeProject(JSON.parse(raw));
  } catch { return null; }
}
function persist() {
  clearTimeout(dirtyTimer);
  dirtyTimer = setTimeout(() => { try { localStorage.setItem(STORE_KEY, JSON.stringify(project)); } catch {} }, 250);
}
function setStatus(text) { $('status').textContent = text; }
function setProgress(v) { $('progressBar').style.width = `${Math.max(0, Math.min(100, v * 100))}%`; }
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
function slug(s) { return String(s || 'mindbattles').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'mindbattles'; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lastEnd() { return Math.max(...project.beats.map((b) => Number(b.end) || 0)); }

// ---------------- stage ----------------
function rebuildShow() {
  if (show) { try { show.dispose?.(); } catch {} }
  const canvas = document.createElement('canvas');
  show = createShow(project, { canvas });
  $('stageWrap').replaceChildren(show.outCanvas);
  $('stageMsg').classList.add('hidden');
  drawAt(clamp(t, 0, project.duration - 0.001));
}
function drawAt(time) {
  t = clamp(time, 0, Math.max(0, project.duration - 0.001));
  if (!show) return;
  show.draw(t);
  const beat = project.beats.find((b) => t >= b.start && t < b.end) || project.beats[project.beats.length - 1];
  const bi = project.beats.indexOf(beat) + 1;
  $('stageBadge').textContent = `BEAT ${String(bi).padStart(2, '0')} / ${String(project.beats.length).padStart(2, '0')} · ${t.toFixed(1)}s`;
  $('timeRead').textContent = `${t.toFixed(1)} / ${Number(project.duration).toFixed(1)}s`;
  $('scrub').value = String(t);
}

// ---------------- storyboard list ----------------
function renderBeatList() {
  const list = $('beatList');
  list.innerHTML = '';
  project.beats.forEach((b, i) => {
    const li = document.createElement('li');
    li.className = 'beat-item' + (i === selected ? ' active' : '');
    li.innerHTML = `<span class="num">${String(i + 1).padStart(2, '0')}</span>
      <span><span class="cap"></span><span class="meta"></span></span>
      <span class="dur">${(b.end - b.start).toFixed(1)}s</span>`;
    li.querySelector('.cap').textContent = b.caption || b.title || '(no caption)';
    li.querySelector('.meta').textContent = `${b.start.toFixed(1)}–${b.end.toFixed(1)}s · ${b.leftAction} vs ${b.rightAction}${b.fx ? ' · ' + b.fx : ''}`;
    li.addEventListener('click', () => selectBeat(i));
    list.appendChild(li);
  });
  $('beatCount').textContent = `${project.beats.length} beats`;
}
function selectBeat(i) {
  selected = clamp(i, 0, project.beats.length - 1);
  renderBeatList();
  syncInspector();
  if (!playing) drawAt(project.beats[selected].start + 0.02);
}

// ---------------- inspector ----------------
function fillSelect(sel, values) {
  sel.innerHTML = '';
  for (const v of values) {
    const o = document.createElement('option');
    o.value = v; o.textContent = v === '' ? 'None' : v;
    sel.appendChild(o);
  }
}
function syncInspector() {
  const b = project.beats[selected];
  if (!b) return;
  $('inspId').textContent = b.id || `b${selected + 1}`;
  $('fTitle').value = b.title || '';
  $('fCaption').value = b.caption || '';
  $('fStart').value = b.start;
  $('fEnd').value = b.end;
  $('fLeft').value = b.leftAction;
  $('fRight').value = b.rightAction;
  $('fFx').value = b.fx || '';
  $('fMove').value = b.camera.move || 'push';
  const c = b.camera;
  $('cDist').value = c.dist; $('oDist').textContent = Number(c.dist).toFixed(1);
  $('cHeight').value = c.height; $('oHeight').textContent = Number(c.height).toFixed(1);
  $('cAngle').value = c.angle; $('oAngle').textContent = Number(c.angle).toFixed(2);
  $('cFov').value = c.fov; $('oFov').textContent = `${Math.round(c.fov)}°`;
  $('cTx').value = c.targetX; $('oTx').textContent = Number(c.targetX).toFixed(2);
  $('cTy').value = c.targetY; $('oTy').textContent = Number(c.targetY).toFixed(2);
}
function syncProjectFields() {
  $('epTitle').value = project.title;
  $('epSeries').value = project.series;
  $('epLabel').value = project.episode;
  const [L, R] = project.actors;
  $('aLeftName').value = L.name; $('aLeftScore').value = L.score;
  $('aRightName').value = R.name; $('aRightScore').value = R.score;
  const r = project.reveal;
  $('rStart').value = r.start;
  $('rDur').value = project.duration;
  $('rLine1').value = r.storyLine1; $('rLine2').value = r.storyLine2;
  $('rRef').value = r.verseRef; $('rText').value = r.verseText;
  $('rGospel').value = r.gospel;
  $('rQ1').value = r.questionLine1; $('rQ2').value = r.questionLine2;
  $('rPayoff').value = r.payoff;
  $('scrub').max = String(project.duration);
}
function beatChanged(opts = {}) {
  const b = project.beats[selected];
  if (!b) return;
  if (opts.rebuildList !== false) renderBeatList();
  syncProjectFields();
  persist();
  if (!playing) drawAt(clamp(t, 0, project.duration - 0.001));
}

function bindInspector() {
  const b = () => project.beats[selected];
  $('fTitle').addEventListener('input', (e) => { b().title = e.target.value; beatChanged(); });
  $('fCaption').addEventListener('input', (e) => { b().caption = e.target.value; beatChanged(); });
  $('fStart').addEventListener('change', (e) => {
    const v = Math.max(0, Number(e.target.value) || 0);
    b().start = Math.min(v, b().end - 0.2);
    e.target.value = b().start;
    beatChanged();
  });
  $('fEnd').addEventListener('change', (e) => {
    const v = Math.max(0.2, Number(e.target.value) || 0.2);
    b().end = Math.max(v, b().start + 0.2);
    e.target.value = b().end;
    if (project.reveal.start < lastEnd()) project.reveal.start = lastEnd();
    project.duration = Math.max(project.duration, project.reveal.start + 6);
    beatChanged();
  });
  $('fLeft').addEventListener('change', (e) => { b().leftAction = e.target.value; beatChanged(); });
  $('fRight').addEventListener('change', (e) => { b().rightAction = e.target.value; beatChanged(); });
  $('fFx').addEventListener('change', (e) => { b().fx = e.target.value; beatChanged(); });
  $('fMove').addEventListener('change', (e) => { b().camera.move = e.target.value; beatChanged(); });
  const cam = (id, out, key, fmt) => {
    $(id).addEventListener('input', (e) => {
      const v = Number(e.target.value);
      b().camera[key] = v;
      $(out).textContent = fmt(v);
      persist();
      if (!playing) drawAt(t);
    });
  };
  cam('cDist', 'oDist', 'dist', (v) => v.toFixed(1));
  cam('cHeight', 'oHeight', 'height', (v) => v.toFixed(1));
  cam('cAngle', 'oAngle', 'angle', (v) => v.toFixed(2));
  cam('cFov', 'oFov', 'fov', (v) => `${Math.round(v)}°`);
  cam('cTx', 'oTx', 'targetX', (v) => v.toFixed(2));
  cam('cTy', 'oTy', 'targetY', (v) => v.toFixed(2));
}

// ---------------- project fields ----------------
function bindProjectFields() {
  $('epTitle').addEventListener('input', (e) => { project.title = e.target.value; persist(); });
  $('epSeries').addEventListener('input', (e) => { project.series = e.target.value; persist(); });
  $('epLabel').addEventListener('input', (e) => { project.episode = e.target.value; persist(); });
  const actor = (id, side, key) => {
    $(id).addEventListener('input', (e) => {
      const a = project.actors.find((x) => x.side === side) || project.actors[side === 'left' ? 0 : 1];
      a[key] = e.target.value;
      persist();
      if (!playing) drawAt(t);
    });
  };
  actor('aLeftName', 'left', 'name'); actor('aLeftScore', 'left', 'score');
  actor('aRightName', 'right', 'name'); actor('aRightScore', 'right', 'score');
  const rev = (id, key, ev = 'input') => {
    $(id).addEventListener(ev, (e) => {
      project.reveal[key] = e.target.value;
      if (key === 'storyLine1' || key === 'storyLine2') project.reveal.story = `${project.reveal.storyLine1} ${project.reveal.storyLine2}`.trim();
      if (key === 'questionLine1' || key === 'questionLine2') project.reveal.question = `${project.reveal.questionLine1} ${project.reveal.questionLine2}`.trim();
      persist();
      if (!playing) drawAt(t);
    });
  };
  rev('rLine1', 'storyLine1'); rev('rLine2', 'storyLine2'); rev('rRef', 'verseRef'); rev('rText', 'verseText');
  rev('rGospel', 'gospel'); rev('rQ1', 'questionLine1'); rev('rQ2', 'questionLine2'); rev('rPayoff', 'payoff');
  $('rStart').addEventListener('change', (e) => {
    const v = Math.max(lastEnd(), Number(e.target.value) || lastEnd());
    project.reveal.start = v;
    project.duration = Math.max(project.duration, v + 6);
    e.target.value = v;
    syncProjectFields(); persist();
    if (!playing) drawAt(t);
  });
  $('rDur').addEventListener('change', (e) => {
    const v = Math.max(project.reveal.start + 5, Number(e.target.value) || 0);
    project.duration = v;
    e.target.value = v;
    syncProjectFields(); persist();
    if (!playing) drawAt(t);
  });
}

// ---------------- beats add / duplicate / delete ----------------
function defaultCamera() {
  return { dist: 12.2, height: 3.6, angle: 0.05, targetX: 0, targetY: 1.9, targetZ: 0.2, fov: 46, move: 'push' };
}
function addBeat() {
  const start = lastEnd();
  const beat = { id: `b${String(project.beats.length + 1).padStart(2, '0')}`, start, end: start + 4, title: 'New beat', caption: 'NEW BEAT.', leftAction: 'ready', rightAction: 'ready', fx: '', camera: defaultCamera() };
  project.beats.push(beat);
  project.reveal.start = Math.max(project.reveal.start, lastEnd());
  project.duration = Math.max(project.duration, project.reveal.start + 6);
  selected = project.beats.length - 1;
  renderBeatList(); syncInspector(); syncProjectFields(); persist();
  drawAt(beat.start + 0.02);
}
function dupBeat() {
  const src = project.beats[selected];
  const start = lastEnd();
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = `b${String(project.beats.length + 1).padStart(2, '0')}`;
  copy.start = start; copy.end = start + (src.end - src.start);
  copy.title = `${src.title} copy`;
  project.beats.push(copy);
  project.reveal.start = Math.max(project.reveal.start, lastEnd());
  project.duration = Math.max(project.duration, project.reveal.start + 6);
  selected = project.beats.length - 1;
  renderBeatList(); syncInspector(); syncProjectFields(); persist();
  drawAt(copy.start + 0.02);
}
function delBeat() {
  if (project.beats.length <= 1) { setStatus('Keep at least one beat'); return; }
  project.beats.splice(selected, 1);
  selected = clamp(selected, 0, project.beats.length - 1);
  project.reveal.start = Math.max(lastEnd(), project.reveal.start);
  project.duration = Math.max(project.reveal.start + 6, lastEnd() + 1);
  renderBeatList(); syncInspector(); syncProjectFields(); persist();
  drawAt(project.beats[selected].start + 0.02);
}

// ---------------- script to scenes ----------------
function buildFromScript() {
  const lines = $('scriptBox').value.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (!lines.length) { setStatus('Paste a script first'); return; }
  const secs = clamp(Number($('scriptSecs').value) || 4, 1.5, 12);
  const startAt = Math.max(0, Number($('scriptStart').value) || 0);
  const leftCycle = ['ready', 'guard', 'work', 'cast', 'dodge', 'block', 'pour', 'victory'];
  const rightCycle = ['taunt', 'cast', 'strike', 'charge', 'work', 'fall'];
  const moveCycle = ['crane', 'orbit', 'track', 'push', 'crash', 'sweep', 'orbitR', 'wide'];
  project.beats = lines.map((line, i) => {
    const start = startAt + i * secs;
    const last = i === lines.length - 1;
    return {
      id: `b${String(i + 1).padStart(2, '0')}`,
      start, end: start + secs,
      title: line.split(/\s+/).slice(0, 4).join(' '),
      caption: line.toUpperCase(),
      leftAction: last ? 'victory' : leftCycle[i % leftCycle.length],
      rightAction: last ? 'fall' : rightCycle[i % rightCycle.length],
      fx: last ? 'fire' : '',
      camera: { ...defaultCamera(), move: moveCycle[i % moveCycle.length], dist: i % 3 === 0 ? 12.6 : 11.6 },
    };
  });
  project.reveal.start = startAt + lines.length * secs;
  project.duration = project.reveal.start + 6;
  selected = 0;
  renderBeatList(); syncInspector(); syncProjectFields(); persist();
  drawAt(project.beats[0].start + 0.02);
  setStatus(`Built ${lines.length} beats`);
}

// ---------------- audio ----------------
async function ensureScore() {
  if (scoreBuffer) return scoreBuffer;
  setStatus('Rendering score…');
  scoreBuffer = await renderBattleAudio(project);
  $('audioName').textContent = 'Built-in score (ready)';
  setStatus('Score ready');
  return scoreBuffer;
}
function stopAudio() {
  if (audioNode) { try { audioNode.stop(); } catch {} audioNode = null; }
  if (uploadedAudio) { try { uploadedAudio.pause(); } catch {} }
}
async function startAudio(at) {
  stopAudio();
  if (!$('chkSound').checked) return;
  try {
    if (uploadedAudio) {
      uploadedAudio.currentTime = at;
      await uploadedAudio.play();
      return;
    }
    const buf = await ensureScore();
    if (!playing) return;
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    await audioCtx.resume();
    audioNode = audioCtx.createBufferSource();
    audioNode.buffer = buf;
    audioNode.connect(audioCtx.destination);
    audioNode.start(0, Math.min(at, buf.duration - 0.01));
  } catch (err) { setStatus('Audio: ' + (err.message || err)); }
}

// ---------------- transport ----------------
function tick() {
  if (!playing) return;
  const now = playStartT + (performance.now() - playStartWall) / 1000;
  if (now >= project.duration) {
    drawAt(project.duration - 0.001);
    stopPlayback();
    return;
  }
  drawAt(now);
  raf = requestAnimationFrame(tick);
}
function stopPlayback() {
  playing = false;
  cancelAnimationFrame(raf);
  stopAudio();
  $('btnPlay').textContent = '▶';
}
function togglePlay() {
  if (playing) { stopPlayback(); return; }
  if (exporting) return;
  if (t >= project.duration - 0.08) t = 0;
  playing = true;
  playStartT = t;
  playStartWall = performance.now();
  $('btnPlay').textContent = '❚❚';
  startAudio(t);
  raf = requestAnimationFrame(tick);
}

// ---------------- export ----------------
async function exportWav() {
  try {
    const buf = await ensureScore();
    download(audioBufferToWav(buf), `${slug(project.title)}-score.wav`);
    setStatus('WAV saved');
  } catch (err) { setStatus('WAV failed: ' + (err.message || err)); }
}
async function exportMp4() {
  if (exporting) return;
  stopPlayback();
  exporting = true;
  $('btnMp4').disabled = true;
  $('btnWav').disabled = true;
  try {
    const buf = await ensureScore();
    const total = Math.round(project.duration * FPS);
    setStatus(`Rendering 0 / ${total}`);
    setProgress(0);
    const writer = await openMp4Writer({ width: 1080, height: 1920, fps: FPS, duration: project.duration, audioBuffer: buf });
    for (let i = 0; i < total; i++) {
      show.draw(i / FPS);
      await writer.addFrame(i, show.outCanvas);
      if ((i & 1) === 1) {
        setProgress((i + 1) / total);
        setStatus(`Rendering ${i + 1} / ${total}`);
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    setStatus('Finishing MP4…');
    const blob = await writer.finish();
    download(blob, `${slug(project.title)}.mp4`);
    setProgress(1);
    setStatus('MP4 saved');
    drawAt(t);
  } catch (err) {
    console.error(err);
    setStatus('MP4 failed: ' + (err.message || err));
  } finally {
    exporting = false;
    $('btnMp4').disabled = false;
    $('btnWav').disabled = false;
  }
}

// ---------------- import / save / new ----------------
function saveJson() {
  download(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }), `${slug(project.title)}.project.json`);
  setStatus('Project JSON saved');
}
function importJson(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      project = normalizeProject(JSON.parse(String(fr.result)));
      selected = 0; t = 0; scoreBuffer = null;
      $('audioName').textContent = 'Built-in score';
      rebuildShow(); renderBeatList(); syncInspector(); syncProjectFields(); persist();
      setStatus('Project imported');
    } catch (err) { setStatus('Import failed: ' + (err.message || err)); }
  };
  fr.readAsText(file);
}
function newEpisode() {
  if (!confirm('Start a new blank episode? Unsaved changes in this browser will be replaced.')) return;
  project = cloneProject();
  project.title = 'Untitled Episode';
  project.episode = 'Episode 01';
  project.beats = [{ id: 'b01', start: 0, end: 4, title: 'Opening', caption: 'TWO SIDES. ONE ARENA.', leftAction: 'ready', rightAction: 'ready', fx: '', camera: defaultCamera() }];
  project.reveal.start = 4;
  project.duration = 10;
  selected = 0; t = 0; scoreBuffer = null;
  $('audioName').textContent = 'Built-in score';
  rebuildShow(); renderBeatList(); syncInspector(); syncProjectFields(); persist();
  setStatus('New episode');
}

// ---------------- boot ----------------
function boot() {
  fillSelect($('fLeft'), ACTIONS);
  fillSelect($('fRight'), ACTIONS);
  bindInspector();
  bindProjectFields();
  $('btnAddBeat').addEventListener('click', addBeat);
  $('btnDupBeat').addEventListener('click', dupBeat);
  $('btnDelBeat').addEventListener('click', delBeat);
  $('btnScript').addEventListener('click', buildFromScript);
  $('btnPlay').addEventListener('click', togglePlay);
  $('btnRestart').addEventListener('click', () => { stopPlayback(); drawAt(0); });
  $('scrub').addEventListener('input', (e) => { stopPlayback(); drawAt(Number(e.target.value)); });
  $('btnScore').addEventListener('click', async () => { try { scoreBuffer = null; await ensureScore(); } catch (err) { setStatus('Score failed: ' + (err.message || err)); } });
  $('btnWav').addEventListener('click', exportWav);
  $('btnMp4').addEventListener('click', exportMp4);
  $('btnSave').addEventListener('click', saveJson);
  $('btnImport').addEventListener('click', () => $('fileImport').click());
  $('fileImport').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ''; });
  $('btnNew').addEventListener('click', newEpisode);
  $('fileAudio').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (uploadedAudio) URL.revokeObjectURL(uploadedAudio.src);
    uploadedAudio = new Audio(URL.createObjectURL(f));
    $('audioName').textContent = f.name;
    setStatus('Audio track loaded');
    e.target.value = '';
  });
  $('chkSound').addEventListener('change', () => { if (playing) startAudio(t); else stopAudio(); });
  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    if (e.code === 'ArrowLeft') { stopPlayback(); drawAt(t - 1 / FPS); }
    if (e.code === 'ArrowRight') { stopPlayback(); drawAt(t + 1 / FPS); }
  });
  renderBeatList();
  syncInspector();
  syncProjectFields();
  try {
    rebuildShow();
    setStatus('Ready');
  } catch (err) {
    console.error(err);
    $('stageMsg').textContent = 'Could not start 3D stage: ' + (err.message || err);
    setStatus('Stage error');
  }
}
(async () => {
  try {
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load('400 34px Anton'),
      document.fonts.load('600 34px Inter'),
      document.fonts.load('700 34px Inter'),
      document.fonts.load('800 34px Inter'),
      document.fonts.load('700 34px Montserrat'),
    ]);
    await document.fonts.ready;
  } catch {}
  document.body.classList.add('fonts-ready');
  boot();
})();
