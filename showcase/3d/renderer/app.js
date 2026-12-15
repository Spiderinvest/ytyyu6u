// app.js — the Renderer page: channel picker, story line, live 3D preview, in-browser recording,
// progress and the recent renders shelf. Every finished file is made on this device.

import * as THREE from 'three';
import { CHANNELS, CHANNEL_ORDER, createChannelScene, hashString } from './channels.js';
import { drawOverlay } from './overlay.js';
import { openAudio, startBed } from './synth.js';

const W = 720;
const H = 1280;
const FPS = 30;
const MAX_STORY = 150;
const DB_NAME = 'renderer-studio-db';
const STORE = 'renders';
const MAX_RECENT = 6;

const $ = (id) => document.getElementById(id);
const outCanvas = $('out');
const outCtx = outCanvas.getContext('2d', { alpha: false });
const resultVideo = $('result');
const stageBadge = $('stageBadge');
const statusText = $('statusText');
const pctEl = $('pct');
const barFill = $('barFill');
const frameEl = $('frameCount');
const timeEl = $('timeLeft');
const dlBtn = $('dlBtn');
const dlLabel = $('dlLabel');
const againBtn = $('againBtn');
const channelsEl = $('channels');
const storyEl = $('story');
const charCount = $('charCount');
const chipsEl = $('chips');
const durationsEl = $('durations');
const renderBtn = $('renderBtn');
const renderLabel = $('renderLabel');
const recentList = $('recentList');
const recentCount = $('recentCount');
const stageCard = $('stageCard');

const compact = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const SHADOW_SIZE = compact ? 512 : 1024;
const PREVIEW_FPS = compact ? 20 : 24;

// hidden WebGL canvas; the visible canvas is 2D and receives the WebGL picture plus the overlay
const glCanvas = document.createElement('canvas');
glCanvas.width = W;
glCanvas.height = H;
glCanvas.setAttribute('aria-hidden', 'true');
glCanvas.style.cssText = 'position:fixed;left:-9999px;top:0;width:720px;height:1280px;pointer-events:none;opacity:0;';
document.body.appendChild(glCanvas);

let renderer = null;
let webglError = '';
try {
  renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    preserveDrawingBuffer: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
} catch (err) {
  webglError = err && err.message ? err.message : 'WebGL could not start';
}

const state = {
  channelId: 'sticklabs',
  duration: 6,
  story: CHANNELS.sticklabs.presets[0],
  scene: null,
  sceneChannel: '',
  previewSeed: 1,
  previewT0: performance.now(),
  lastPreviewDraw: 0,
  rendering: false,
  render: null,
  videoMode: false,
  recent: [],
  db: null,
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function mb(bytes) {
  return (bytes / 1048576).toFixed(1);
}

function pad(n, width = 3) {
  return String(n).padStart(width, '0');
}

function stamp(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'render';
}

function fileName(rec) {
  return `${rec.channelId}-${slug(rec.title)}-${stamp(rec.createdAt)}.${rec.ext}`;
}

function whenLabel(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  const d = new Date(ts);
  return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
}

// ---------------------------------------------------------------- scene + drawing
function disposeScene(s) {
  if (!s) return;
  s.scene.traverse((o) => {
    if (!o.isMesh) return;
    try {
      o.geometry?.dispose?.();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m) continue;
        for (const key of ['map', 'alphaMap', 'emissiveMap']) m[key]?.dispose?.();
        m.dispose?.();
      }
    } catch {}
  });
}

function ensurePreviewScene(force = false) {
  if (!force && state.scene && state.sceneChannel === state.channelId) return state.scene;
  disposeScene(state.scene);
  state.previewSeed = hashString(`${state.channelId}|preview|${Math.floor(Math.random() * 1e9)}`);
  state.scene = createChannelScene(state.channelId, state.previewSeed, { shadowSize: SHADOW_SIZE });
  state.sceneChannel = state.channelId;
  state.previewT0 = performance.now();
  return state.scene;
}

function frameHash(n, k) {
  const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawFrame(scene, t, D, story, seed, cut) {
  renderer.toneMappingExposure = scene.exposure;
  scene.update(t, { duration: D, story, seed });

  // a hair of stop-motion camera jitter, so no two frames sit on a perfect rail
  const n = Math.floor(t * 14);
  scene.camera.position.x += (frameHash(n, 3) - 0.5) * 0.011;
  scene.camera.position.y += (frameHash(n, 7) - 0.5) * 0.008;
  scene.camera.rotation.z += (frameHash(n, 11) - 0.5) * 0.0035;

  renderer.render(scene.scene, scene.camera);
  outCtx.drawImage(glCanvas, 0, 0, W, H);
  drawOverlay(outCtx, CHANNELS[state.channelId].theme, { t, duration: D, story, cut });
}

function makePoster() {
  try {
    const p = document.createElement('canvas');
    p.width = 180;
    p.height = 320;
    p.getContext('2d').drawImage(outCanvas, 0, 0, 180, 320);
    return p.toDataURL('image/jpeg', 0.72);
  } catch {
    return '';
  }
}

// ---------------------------------------------------------------- fonts
async function loadFonts() {
  if (!document.fonts || !document.fonts.load) return;
  try {
    await Promise.all([
      document.fonts.load('400 34px Anton'),
      document.fonts.load('700 34px Inter'),
      document.fonts.load('800 34px Inter'),
    ]);
    if (document.fonts.ready) await document.fonts.ready;
  } catch {}
}

// ---------------------------------------------------------------- transport UI
function setBadge(text, live = false) {
  stageBadge.textContent = text;
  stageBadge.classList.toggle('live', live);
}

function resetTransport() {
  const total = state.duration * FPS;
  setBadge('LIVE PREVIEW', false);
  statusText.textContent = 'Ready. Pick a channel, write a line, press Render.';
  pctEl.textContent = '0%';
  barFill.style.width = '0%';
  frameEl.textContent = `0 / ${total}`;
  timeEl.textContent = '—';
  renderLabel.textContent = 'Render video';
  renderBtn.classList.remove('busy');
  dlBtn.hidden = true;
  againBtn.hidden = true;
}

function setControlsDisabled(disabled) {
  renderBtn.disabled = disabled;
  storyEl.disabled = disabled;
  for (const el of channelsEl.querySelectorAll('button')) el.disabled = disabled;
  for (const el of chipsEl.querySelectorAll('button')) el.disabled = disabled;
  for (const el of durationsEl.querySelectorAll('button')) el.disabled = disabled;
}

function enterPreviewMode() {
  state.videoMode = false;
  resultVideo.pause();
  resultVideo.hidden = true;
  resultVideo.removeAttribute('src');
  resultVideo.load?.();
  outCanvas.style.display = 'block';
  dlBtn.hidden = true;
  againBtn.hidden = true;
  resetTransport();
  state.previewT0 = performance.now();
}

function resetForNewSetup() {
  if (state.rendering) return;
  if (state.videoMode) enterPreviewMode();
  else resetTransport();
  state.previewT0 = performance.now();
}

// ---------------------------------------------------------------- channels, chips, durations
function buildChannels() {
  channelsEl.innerHTML = CHANNEL_ORDER.map((id) => {
    const ch = CHANNELS[id];
    return `<button class="channel${id === state.channelId ? ' on' : ''}" data-id="${id}" role="radio" aria-checked="${id === state.channelId}">
      <span class="swatch" style="--c1:${ch.swatch[0]};--c2:${ch.swatch[1]}"></span>
      <span class="cname">${esc(ch.name)}</span>
      <span class="cdesc">${esc(ch.desc)}</span>
    </button>`;
  }).join('');
}

function selectChannel(id) {
  if (state.rendering || !CHANNELS[id]) return;
  const old = CHANNELS[state.channelId];
  const wasPreset = old.presets.includes(state.story);
  state.channelId = id;
  if (wasPreset) state.story = CHANNELS[id].presets[0];
  storyEl.value = state.story;
  updateStoryMeta();
  for (const el of channelsEl.querySelectorAll('button')) {
    const on = el.dataset.id === id;
    el.classList.toggle('on', on);
    el.setAttribute('aria-checked', String(on));
  }
  resetForNewSetup();
  ensurePreviewScene(true);
  buildChips();
}

function updateStoryMeta() {
  charCount.textContent = `${storyEl.value.length} / ${MAX_STORY}`;
  const presets = CHANNELS[state.channelId].presets;
  for (const el of chipsEl.querySelectorAll('button')) {
    el.classList.toggle('on', el.dataset.text === state.story);
  }
}

function buildChips() {
  const presets = CHANNELS[state.channelId].presets;
  chipsEl.innerHTML = presets.map((p) => `<button class="chip${p === state.story ? ' on' : ''}" data-text="${esc(p)}" type="button">${esc(p)}</button>`).join('');
}

function buildDurations() {
  const opts = [4, 6, 8];
  durationsEl.innerHTML = opts.map((d) => `<button type="button" class="dur${d === state.duration ? ' on' : ''}" data-sec="${d}" aria-pressed="${d === state.duration}">${d} s <small>${d * FPS} fr</small></button>`).join('');
}

// ---------------------------------------------------------------- recent renders (IndexedDB)
function openDb() {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    let req;
    try {
      req = indexedDB.open(DB_NAME, 1);
    } catch {
      return resolve(null);
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });
}

function dbAll() {
  return new Promise((resolve) => {
    if (!state.db) return resolve([]);
    try {
      const tx = state.db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function dbPut(rec) {
  return new Promise((resolve) => {
    if (!state.db) return resolve(false);
    try {
      const tx = state.db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(rec);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function dbDelete(id) {
  return new Promise((resolve) => {
    if (!state.db) return resolve(false);
    try {
      const tx = state.db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function ensureUrl(rec) {
  if (!rec.url && rec.blob) {
    try {
      rec.url = URL.createObjectURL(rec.blob);
    } catch {
      rec.url = '';
    }
  }
  return rec.url;
}

function renderRecent() {
  recentCount.textContent = `${state.recent.length} saved`;
  if (!state.recent.length) {
    recentList.innerHTML = `<div class="empty"><span class="empty-mark" aria-hidden="true"></span><p>No renders yet.<br>Pick a channel, write a line and press Render.</p></div>`;
    return;
  }
  recentList.innerHTML = state.recent
    .map((rec) => {
      const url = ensureUrl(rec);
      const poster = rec.poster ? `<img src="${rec.poster}" alt="">` : `<span class="poster-fallback">${esc((rec.channelName || 'R')[0])}</span>`;
      return `<div class="recent-item" data-id="${esc(rec.id)}">
        <button class="poster" type="button" data-act="play" aria-label="Play saved render">${poster}</button>
        <div class="ri-main">
          <div class="ri-ch">${esc((rec.channelName || 'Render').toUpperCase())} · ${Number(rec.duration).toFixed(1)} S</div>
          <div class="ri-title">${esc(rec.title)}</div>
          <div class="ri-meta">${esc((rec.ext || 'webm').toUpperCase())} · ${mb(rec.size)} MB · ${esc(whenLabel(rec.createdAt))}</div>
        </div>
        <div class="ri-actions">
          <button class="mini" type="button" data-act="play">Play</button>
          <a class="mini save" data-act="save" href="${url}" download="${esc(fileName(rec))}">Save</a>
        </div>
      </div>`;
    })
    .join('');
}

async function addRecent(rec) {
  rec.url = '';
  ensureUrl(rec);
  state.recent.unshift(rec);
  if (state.recent.length > MAX_RECENT) {
    const dropped = state.recent.splice(MAX_RECENT);
    for (const d of dropped) {
      try {
        if (d.url) URL.revokeObjectURL(d.url);
      } catch {}
      dbDelete(d.id);
    }
  }
  await dbPut({
    id: rec.id,
    channelId: rec.channelId,
    channelName: rec.channelName,
    title: rec.title,
    blob: rec.blob,
    mime: rec.mime,
    ext: rec.ext,
    size: rec.size,
    createdAt: rec.createdAt,
    duration: rec.duration,
    frames: rec.frames,
    poster: rec.poster,
  });
  renderRecent();
}

function playSaved(rec) {
  if (state.rendering) return;
  const url = ensureUrl(rec);
  if (!url) return;
  state.videoMode = true;
  outCanvas.style.display = 'none';
  resultVideo.hidden = false;
  resultVideo.src = url;
  resultVideo.muted = true;
  resultVideo.loop = true;
  resultVideo.currentTime = 0;
  const p = resultVideo.play();
  if (p && p.catch) p.catch(() => {});
  dlBtn.href = url;
  dlBtn.download = fileName(rec);
  dlLabel.textContent = `${rec.ext.toUpperCase()} · ${mb(rec.size)} MB`;
  dlBtn.hidden = false;
  againBtn.hidden = false;
  renderLabel.textContent = 'Render video';
  setBadge('SAVED RENDER', false);
  statusText.textContent = `Playing saved render: ${rec.channelName} · ${rec.title}`;
  pctEl.textContent = '100%';
  barFill.style.width = '100%';
  frameEl.textContent = `${rec.frames} / ${rec.frames}`;
  timeEl.textContent = 'Saved';
}

// ---------------------------------------------------------------- the render loop
let lastPreviewAt = 0;

function loop(now) {
  if (state.rendering && state.render) {
    renderStep(now);
  } else if (!state.videoMode && state.scene && !document.hidden) {
    if (now - lastPreviewAt >= 1000 / PREVIEW_FPS) {
      lastPreviewAt = now;
      const D = state.duration;
      const t = ((now - state.previewT0) / 1000) % D;
      try {
        drawFrame(state.scene, t, D, state.story, state.previewSeed, (state.previewSeed % 89) + 12);
      } catch (err) {
        console.error(err);
      }
    }
  }
  requestAnimationFrame(loop);
}

function renderStep(now) {
  const rs = state.render;
  if (!rs || rs.finishing) return;
  const elapsed = (now - rs.t0) / 1000;
  const t = Math.min(rs.D, Math.max(0, elapsed));
  const logical = Math.min(rs.totalFrames, Math.floor(t * FPS) + 1);
  // draw every new 30 fps frame; at the very end always draw the final frame
  if (logical !== rs.lastLogical || t >= rs.D) {
    try {
      drawFrame(rs.scene, t, rs.D, rs.story, rs.seed, rs.cut);
      rs.drawn++;
      if (!rs.poster && t >= 1.05) rs.poster = makePoster();
    } catch (err) {
      failRender('The 3D scene stopped drawing: ' + (err && err.message ? err.message : 'unknown error'));
      return;
    }
    rs.lastLogical = logical;
  }
  const remain = Math.max(0, rs.D - elapsed);
  const p = Math.min(100, Math.round((logical / rs.totalFrames) * 100));
  pctEl.textContent = `${p}%`;
  barFill.style.width = `${p}%`;
  frameEl.textContent = `${pad(logical)} / ${rs.totalFrames}`;
  timeEl.textContent = remain > 0.06 ? `${remain.toFixed(1)} s left` : 'Saving…';
  statusText.textContent = `Rendering frame ${pad(logical)} of ${rs.totalFrames}…`;
  renderLabel.textContent = `Rendering ${pad(logical)} / ${rs.totalFrames}`;
  setBadge('RENDERING', true);

  if (elapsed >= rs.D + 0.12) {
    rs.finishing = true;
    try {
      drawFrame(rs.scene, rs.D, rs.D, rs.story, rs.seed, rs.cut);
      if (!rs.poster) rs.poster = makePoster();
    } catch {}
    timeEl.textContent = 'Saving…';
    statusText.textContent = 'Saving the file…';
    barFill.style.width = '100%';
    pctEl.textContent = '100%';
    frameEl.textContent = `${rs.totalFrames} / ${rs.totalFrames}`;
    try {
      rs.bed?.close?.();
    } catch {}
    setTimeout(() => {
      try {
        if (rs.rec.state !== 'inactive') rs.rec.stop();
      } catch {
        failRender('The recorder could not stop cleanly.');
      }
      setTimeout(() => {
        for (const tr of rs.stream.getTracks()) {
          try {
            tr.stop();
          } catch {}
        }
      }, 120);
    }, 220);
  }
}

function pickMime() {
  const MR = window.MediaRecorder;
  if (!MR) return null;
  const picks = [
    ['video/webm;codecs=vp9,opus', 'webm'],
    ['video/webm;codecs=vp8,opus', 'webm'],
    ['video/webm;codecs=vp9', 'webm'],
    ['video/webm;codecs=vp8', 'webm'],
    ['video/webm', 'webm'],
    ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'mp4'],
    ['video/mp4;codecs=avc1.42E01E', 'mp4'],
    ['video/mp4', 'mp4'],
  ];
  for (const [mime, ext] of picks) {
    try {
      if (MR.isTypeSupported && MR.isTypeSupported(mime)) return { mime, ext };
    } catch {}
  }
  // some browsers record a default type without answering isTypeSupported for it
  try {
    const probe = new MR(new MediaStream());
    if (probe && probe.mimeType) {
      const m = probe.mimeType.split(';')[0];
      return { mime: '', ext: m.includes('mp4') ? 'mp4' : 'webm', fallbackMime: m };
    }
  } catch {}
  return null;
}

function failRender(message) {
  const rs = state.render;
  if (rs) {
    try {
      if (rs.rec && rs.rec.state !== 'inactive') rs.rec.stop();
    } catch {}
    try {
      rs.bed?.close?.();
    } catch {}
    for (const tr of rs.stream?.getTracks() || []) {
      try {
        tr.stop();
      } catch {}
    }
  }
  state.rendering = false;
  state.render = null;
  setControlsDisabled(false);
  renderBtn.classList.remove('busy');
  renderLabel.textContent = 'Render video';
  setBadge('NOT RECORDED', false);
  statusText.textContent = message;
  timeEl.textContent = '—';
  console.error('[Renderer]', message);
}

async function startRender() {
  if (state.rendering) return;
  if (!renderer) {
    statusText.textContent = 'This browser could not start WebGL, so 3D rendering is off. Try Chrome, Edge or Safari.';
    return;
  }
  const story = state.story.trim().slice(0, MAX_STORY);
  if (!story) {
    storyEl.focus();
    storyEl.classList.remove('nudge');
    void storyEl.offsetWidth;
    storyEl.classList.add('nudge');
    statusText.textContent = 'Write a story line first (or pick one under the box).';
    return;
  }
  if (!window.MediaRecorder || !outCanvas.captureStream) {
    statusText.textContent = 'This browser cannot record a video from a canvas. Try Chrome, Edge or Safari.';
    return;
  }

  // open audio inside the click, before any await
  const ac = openAudio();

  state.rendering = true;
  state.videoMode = false;
  setControlsDisabled(true);
  resultVideo.pause();
  resultVideo.hidden = true;
  outCanvas.style.display = 'block';
  dlBtn.hidden = true;
  againBtn.hidden = true;
  renderBtn.classList.add('busy');
  renderBtn.disabled = true;
  setBadge('STAGING', true);
  statusText.textContent = 'Staging the 3D scene…';
  timeEl.textContent = 'Preparing…';
  pctEl.textContent = '0%';
  barFill.style.width = '0%';
  const D = state.duration;
  const totalFrames = D * FPS;
  frameEl.textContent = `000 / ${totalFrames}`;

  if (compact) setTimeout(() => stageCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);

  await loadFonts();

  // a fresh scene per render, seeded by the story and the clock, so each take varies a little
  const seed = hashString(`${state.channelId}|${story}|${Date.now()}`);
  disposeScene(state.scene);
  let scene;
  try {
    scene = createChannelScene(state.channelId, seed, { shadowSize: SHADOW_SIZE });
  } catch (err) {
    failRender('Could not build the 3D scene: ' + (err && err.message ? err.message : 'unknown error'));
    return;
  }
  state.scene = scene;
  state.sceneChannel = state.channelId;
  state.previewSeed = seed;
  state.previewT0 = performance.now();

  // paint frame zero before the recorder rolls
  try {
    drawFrame(scene, 0, D, story, seed, (seed % 89) + 12);
  } catch (err) {
    failRender('Could not draw the first frame: ' + (err && err.message ? err.message : 'unknown error'));
    return;
  }

  const choice = pickMime();
  if (!choice) {
    failRender('No video format is available in this browser. Try Chrome, Edge or Safari.');
    return;
  }

  let videoStream;
  try {
    videoStream = outCanvas.captureStream(FPS);
  } catch (err) {
    failRender('Could not capture the canvas: ' + (err && err.message ? err.message : 'unknown error'));
    return;
  }

  let bed = null;
  if (ac) {
    try {
      if (ac.state === 'suspended') await ac.resume().catch(() => {});
      bed = startBed(ac, state.channelId, D);
    } catch {
      bed = null;
    }
  }
  const stream = new MediaStream();
  for (const tr of videoStream.getVideoTracks()) stream.addTrack(tr);
  if (bed && bed.stream) {
    for (const tr of bed.stream.getAudioTracks()) stream.addTrack(tr);
  }

  let rec;
  try {
    rec = new MediaRecorder(stream, {
      ...(choice.mime ? { mimeType: choice.mime } : {}),
      videoBitsPerSecond: 4_200_000,
      audioBitsPerSecond: 128_000,
    });
  } catch {
    try {
      rec = new MediaRecorder(stream, choice.mime ? { mimeType: choice.mime } : undefined);
    } catch (err) {
      try {
        ac?.close();
      } catch {}
      failRender('Could not start the recorder: ' + (err && err.message ? err.message : 'unknown error'));
      return;
    }
  }

  const rs = {
    rec,
    stream,
    bed,
    chunks: [],
    D,
    totalFrames,
    seed,
    story,
    scene,
    cut: (seed % 89) + 12,
    t0: performance.now(),
    lastLogical: -1,
    drawn: 0,
    poster: '',
    finishing: false,
    ext: choice.ext,
    mime: (choice.mime || (rec.mimeType || choice.fallbackMime || 'video/webm')).split(';')[0],
  };
  state.render = rs;

  rec.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) rs.chunks.push(e.data);
  };
  rec.onerror = (e) => {
    const msg = e && e.error && e.error.message ? e.error.message : 'the browser stopped the recorder';
    failRender('Recording failed: ' + msg);
  };
  rec.onstop = () => {
    if (state.render !== rs) return;
    const blob = new Blob(rs.chunks, { type: rs.mime || 'video/webm' });
    if (!blob.size) {
      failRender('The recorder produced an empty file. Try again, or use Chrome or Edge.');
      return;
    }
    const out = {
      id: `r-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      channelId: state.channelId,
      channelName: CHANNELS[state.channelId].name,
      title: story,
      blob,
      mime: blob.type || rs.mime,
      ext: rs.ext,
      size: blob.size,
      createdAt: Date.now(),
      duration: D,
      frames: totalFrames,
      poster: rs.poster || '',
    };
    state.rendering = false;
    state.render = null;
    state.videoMode = true;
    outCanvas.style.display = 'none';
    resultVideo.hidden = false;
    resultVideo.src = '';
    ensureUrl(out);
    resultVideo.src = out.url;
    resultVideo.muted = true;
    resultVideo.loop = true;
    resultVideo.controls = true;
    resultVideo.currentTime = 0;
    const p = resultVideo.play();
    if (p && p.catch) p.catch(() => {});
    dlBtn.href = out.url;
    dlBtn.download = fileName(out);
    dlLabel.textContent = `${out.ext.toUpperCase()} · ${mb(out.size)} MB`;
    dlBtn.hidden = false;
    againBtn.hidden = false;
    setControlsDisabled(false);
    renderBtn.classList.remove('busy');
    renderBtn.disabled = false;
    renderLabel.textContent = 'Render video';
    setBadge('READY · SAVED', false);
    statusText.textContent = `Done. ${out.channelName} · ${D.toFixed(1)} s · ${mb(out.size)} MB. Saved to recent renders.`;
    pctEl.textContent = '100%';
    barFill.style.width = '100%';
    frameEl.textContent = `${totalFrames} / ${totalFrames}`;
    timeEl.textContent = 'Done';
    addRecent(out);
  };

  rec.start(250);
  rs.t0 = performance.now();
  statusText.textContent = `Rendering frame 001 of ${totalFrames}…`;
  setBadge('RENDERING', true);
}

// ---------------------------------------------------------------- wiring
function wire() {
  channelsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button.channel');
    if (btn) selectChannel(btn.dataset.id);
  });

  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button.chip');
    if (!btn || state.rendering) return;
    state.story = btn.dataset.text;
    storyEl.value = state.story;
    updateStoryMeta();
    resetForNewSetup();
  });

  storyEl.addEventListener('input', () => {
    if (state.rendering) return;
    state.story = storyEl.value.slice(0, MAX_STORY);
    if (storyEl.value !== state.story) storyEl.value = state.story;
    updateStoryMeta();
    resetForNewSetup();
  });

  durationsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button.dur');
    if (!btn || state.rendering) return;
    state.duration = Number(btn.dataset.sec) || 6;
    for (const el of durationsEl.querySelectorAll('button')) {
      const on = Number(el.dataset.sec) === state.duration;
      el.classList.toggle('on', on);
      el.setAttribute('aria-pressed', String(on));
    }
    resetForNewSetup();
    state.previewT0 = performance.now();
  });

  renderBtn.addEventListener('click', () => {
    startRender();
  });

  againBtn.addEventListener('click', () => {
    if (state.rendering) return;
    enterPreviewMode();
    ensurePreviewScene(true);
  });

  recentList.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'save') return;
    const item = act.closest('.recent-item');
    if (!item) return;
    const rec = state.recent.find((r) => r.id === item.dataset.id);
    if (rec) {
      e.preventDefault();
      playSaved(rec);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      lastPreviewAt = 0;
      state.previewT0 = performance.now();
    }
  });
}

async function boot() {
  buildChannels();
  buildChips();
  buildDurations();
  storyEl.value = state.story;
  updateStoryMeta();
  wire();

  if (!renderer) {
    resetTransport();
    setBadge('WEBGL OFF', false);
    statusText.textContent = 'This browser could not start WebGL, so 3D rendering is off. Try Chrome, Edge or Safari.';
    renderBtn.disabled = true;
    outCanvas.style.display = 'block';
    outCtx.fillStyle = '#0d0e11';
    outCtx.fillRect(0, 0, W, H);
    outCtx.fillStyle = '#9aa1ad';
    outCtx.font = "700 34px Inter, system-ui, sans-serif";
    outCtx.textAlign = 'center';
    outCtx.fillText('WebGL is not available', W / 2, H / 2);
    console.warn('[Renderer] WebGL error:', webglError);
    return;
  }

  await loadFonts();
  state.db = await openDb();
  const saved = await dbAll();
  saved.sort((a, b) => b.createdAt - a.createdAt);
  state.recent = saved.map((r) => ({ ...r, url: '' }));
  renderRecent();

  ensurePreviewScene(true);
  try {
    drawFrame(state.scene, 0, state.duration, state.story, state.previewSeed, (state.previewSeed % 89) + 12);
  } catch (err) {
    console.error(err);
  }
  resetTransport();
  requestAnimationFrame(loop);
}

boot().catch((err) => {
  console.error('[Renderer] boot failed', err);
  statusText.textContent = 'The studio failed to start: ' + (err && err.message ? err.message : 'unknown error');
});
