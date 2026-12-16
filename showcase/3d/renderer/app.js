// app.js — the Renderer page: build a batch of 3D shorts, choose a channel and an engine for each
// job, preview the selected job, render the whole batch one job after another and keep the clips
// and the job list in this browser. Every finished file is made on this device.

import * as THREE from 'three';
import { CHANNELS, CHANNEL_ORDER, hashString } from './channels.js';
import { getEngines, getEngine, createEngineScene, preloadEngineAssets } from './engines.js';
import { drawOverlay } from './overlay.js';
import { openAudio, startBed } from './synth.js';
import { openMp4Writer, canExportMp4 } from './mp4-export.js';
import { analyzeStory } from './engine-models/story-plan.js';
import { ensureModels, describeIds } from './engine-models/model-library.js';

// Build any model the story needs that is not in the engine model library yet, and log it.
function prepareStoryModels(engineId, story, duration) {
  try {
    const plan = analyzeStory(story, duration);
    const ids = plan.models.filter((id) => id !== 'car'); // the car is a built-in engine vehicle
    if (!ids.length) return null;
    const rep = ensureModels(engineId, ids);
    window.__rendererLastModels = { engineId, built: rep.built, reused: rep.reused, fromRepo: rep.fromRepo, ids };
    const parts = [];
    if (rep.built.length) parts.push(`built ${rep.built.length} new model${rep.built.length > 1 ? 's' : ''} from engine parts: ${describeIds(rep.built)}`);
    if (rep.reused.length) parts.push(`reused ${rep.reused.length} saved model${rep.reused.length > 1 ? 's' : ''}: ${describeIds(rep.reused)}`);
    if (parts.length) console.log(`[Renderer] ${engineId} models — ${parts.join(' | ')}`);
    return rep;
  } catch (err) {
    console.warn('[Renderer] model preparation skipped:', err && err.message ? err.message : err);
    return null;
  }
}

const W = 720;
const H = 1280;
const SHORT_W = 1080;
const SHORT_H = 1920;
const FPS = 30;
const MAX_STORY = 8000;
const DB_NAME = 'renderer-studio-db';
const DB_VERSION = 2;
const STORE = 'renders';
const META = 'meta';
const MAX_RECENT = 60;
const LONG_MIN = 60;
const LONG_MAX = 90;
const LONG_DEFAULT = 60;
const LONG_WARN = 240;
// Repair mode (?shortonly=1): render only the clean 1080x1920 short pass for a job. It is used
// to re-render a short file without touching the branded 720x1280 file.
const SHORT_ONLY = new URLSearchParams(location.search).has('shortonly');
const AUTO_MIN = 5;
const clampLength = (sec) => {
  const n = Number(sec);
  if (!Number.isFinite(n)) return LONG_DEFAULT;
  return Math.min(LONG_MAX, Math.max(LONG_MIN, Math.round(n)));
};
// A manual length typed into a bulk line (or saved on a job) is kept as written. Only the slider
// has the 60-90 s range; the length itself is not capped.
const saneDuration = (sec, fallback = LONG_DEFAULT) => {
  const n = Number(sec);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.max(1, Math.round(n));
};
// Auto (fit story): the natural time of a story from its words. Roughly 133 words a minute for the
// narration, plus a beat for every sentence (an action beat / camera cut) and a short pause for
// every clause. A 227-word story comes out at about 2 min 10 s; longer stories get longer videos.
function autoDuration(story) {
  const clean = String(story || '').trim().replace(/\s+/g, ' ');
  if (!clean) return AUTO_MIN;
  const words = clean.split(' ').filter((w) => /[A-Za-z0-9]/.test(w)).length;
  if (!words) return AUTO_MIN;
  const sentences = (clean.match(/[.!?…]+/g) || []).length || 1;
  const clauses = (clean.match(/[,;:—–]/g) || []).length;
  const sec = words * 0.45 + sentences * 1.2 + clauses * 0.3;
  return Math.max(AUTO_MIN, Math.round(sec));
}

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
const prevLabel = $('prevLabel');
const prevMeta = $('prevMeta');
const channelsEl = $('channels');
const enginesEl = $('engines');
const engineCount = $('engineCount');
const storyEl = $('story');
const charCount = $('charCount');
const chipsEl = $('chips');
const longLength = $('longLength');
const longLengthOut = $('longLengthOut');
const lenModes = $('lenModes');
const manualLenBox = $('manualLenBox');
const lenHint = $('lenHint');
const addJobBtn = $('addJobBtn');
const editCancelBtn = $('editCancelBtn');
const addNote = $('addNote');
const bulkText = $('bulkText');
const bulkAddBtn = $('bulkAddBtn');
const bulkNote = $('bulkNote');
const bulkCount = $('bulkCount');
const queueCount = $('queueCount');
const queueList = $('queueList');
const batchStatus = $('batchStatus');
const batchWhat = $('batchWhat');
const batchLeft = $('batchLeft');
const batchBarFill = $('batchBarFill');
const batchTime = $('batchTime');
const batchPct = $('batchPct');
const startBtn = $('startBtn');
const downloadAllBtn = $('downloadAllBtn');
const queueNote = $('queueNote');
const clearDoneBtn = $('clearDoneBtn');
const recentList = $('recentList');
const recentCount = $('recentCount');
const stageCard = $('stageCard');

const compact = window.matchMedia('(max-width: 860px), (pointer: coarse)').matches;
const SHADOW_SIZE = compact ? 512 : 1024;
const PREVIEW_FPS = compact ? 20 : 24;
// Phones render the 3D pass at 540x960 and upscale to the 720x1280 output: same file size, but the
// software/phone GPU can paint enough frames for a long clip to move instead of stuttering.
const RENDER_W = compact ? 540 : W;
const RENDER_H = compact ? 960 : H;

// hidden WebGL canvas; the visible canvas is 2D and receives the WebGL picture plus the overlay
const glCanvas = document.createElement('canvas');
glCanvas.width = RENDER_W;
glCanvas.height = RENDER_H;
glCanvas.setAttribute('aria-hidden', 'true');
glCanvas.style.cssText = 'position:fixed;left:-9999px;top:0;width:720px;height:1280px;pointer-events:none;opacity:0;';
document.body.appendChild(glCanvas);

let renderer = null;
let webglError = '';
try {
  renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: !compact,
    preserveDrawingBuffer: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(RENDER_W, RENDER_H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
} catch (err) {
  webglError = err && err.message ? err.message : 'WebGL could not start';
}

function makeDraft() {
  const channelId = 'sticklabs';
  return { channelId, engineId: getEngines(channelId)[0].id, story: CHANNELS[channelId].presets[0], durationMode: 'auto', duration: LONG_DEFAULT };
}

const state = {
  draft: makeDraft(),
  jobs: [],
  selectedJobId: null,
  previewScene: null,
  previewKey: '',
  previewSeed: 1,
  previewT0: performance.now(),
  previewCut: 12,
  previewError: '',
  preview: null,
  rendering: false,
  render: null,
  runningJobId: null,
  batchRunning: false,
  batch: null,
  videoMode: false,
  recent: [],
  db: null,
  lastBatchId: '',
  lastPreviewAt: 0,
  ticker: null,
  fallbackTimer: null,
  editingJobId: null,
  lastLong: LONG_DEFAULT,
  bulkPending: null,
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const mb = (bytes) => (bytes / 1048576).toFixed(1);
const pad = (n, width = 3) => String(n).padStart(width, '0');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function stamp(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28);
}
function fileName(rec) {
  const eng = rec.engineId ? `-${slug(rec.engineId)}` : '';
  const title = slug(rec.title) || 'clip';
  return `${rec.channelId || 'render'}-${title}${eng}-${stamp(rec.createdAt)}.${rec.ext || 'mp4'}`;
}
function shortFileName(rec) {
  const raw = `${rec.channelId || 'video'}-${rec.title || ''}`.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48).replace(/-$/, '');
  return `${raw || 'video'}-short.mp4`;
}
function whenLabel(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  const d = new Date(ts);
  return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
}
function fmtSec(sec) {
  sec = Math.max(0, Math.ceil(sec));
  if (sec < 60) return `${sec} s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m} min${s ? ` ${s} s` : ''}`;
}

// ---------------------------------------------------------------- IndexedDB: clips, jobs, last batch
function openDb() {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    let req;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      return resolve(null);
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: 'key' });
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
      const req = state.db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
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
function metaGet(key) {
  return new Promise((resolve) => {
    if (!state.db) return resolve(null);
    try {
      const req = state.db.transaction(META, 'readonly').objectStore(META).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
function metaPut(key, value) {
  return new Promise((resolve) => {
    if (!state.db) return resolve(false);
    try {
      const tx = state.db.transaction(META, 'readwrite');
      tx.objectStore(META).put({ key, value });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}
function saveJobs() {
  return metaPut('jobs', state.jobs.map((j) => ({ ...j })));
}
function normalizeJob(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const channelId = String(raw.channelId || '');
  const auto = raw.auto === true;
  const story = String(raw.story || '').slice(0, MAX_STORY);
  const duration = auto ? autoDuration(story) : saneDuration(raw.duration);
  const status = ['queued', 'done', 'failed'].includes(raw.status) ? raw.status : 'queued';
  return {
    id: String(raw.id || `j-${Date.now()}-${Math.floor(Math.random() * 1e6)}`),
    channelId,
    engineId: String(raw.engineId || ''),
    story,
    duration,
    auto,
    cleanOnly: raw.cleanOnly === true,
    status,
    error: status === 'failed' ? String(raw.error || 'Render failed.') : '',
    clipId: raw.clipId ? String(raw.clipId) : '',
  };
}

// ---------------------------------------------------------------- scene + drawing
function disposeScene(s) {
  if (!s || !s.scene) return;
  if (s.dispose) {
    try {
      s.dispose();
    } catch {}
    return;
  }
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

function frameHash(n, k) {
  const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawFrame(scene, t, D, story, cut, channelId, clean = false) {
  renderer.toneMappingExposure = scene.exposure ?? 1.12;
  scene.update(t, { duration: D, story });
  const cw = outCtx.canvas.width || W;
  const ch = outCtx.canvas.height || H;

  if (scene.customDraw) {
    // the engine renders its own 9:16 frame and the 2D canvas upscales it to the output size
    scene.customDraw({ outCtx, t, duration: D, story });
  } else {
    // a hair of stop-motion camera jitter, so no two frames sit on a perfect rail
    const n = Math.floor(t * 14);
    scene.camera.position.x += (frameHash(n, 3) - 0.5) * 0.010;
    scene.camera.position.y += (frameHash(n, 7) - 0.5) * 0.007;
    scene.camera.rotation.z += (frameHash(n, 11) - 0.5) * 0.003;

    renderer.render(scene.scene, scene.camera);
    outCtx.drawImage(glCanvas, 0, 0, cw, ch);
  }
  const theme = CHANNELS[channelId]?.theme || scene.theme;
  drawOverlay(outCtx, theme, { t, duration: D, story, cut, channelId, clean });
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

async function loadFonts() {
  if (!document.fonts || !document.fonts.load) return;
  try {
    await Promise.all([
      document.fonts.load('400 34px Anton'),
      document.fonts.load('600 34px Inter'),
      document.fonts.load('700 34px Inter'),
      document.fonts.load('800 34px Inter'),
      document.fonts.load('700 34px Montserrat'),
    ]);
    if (document.fonts.ready) await document.fonts.ready;
  } catch {}
}

// ---------------------------------------------------------------- build panel
function renderChannels() {
  channelsEl.innerHTML = CHANNEL_ORDER.map((id) => {
    const ch = CHANNELS[id];
    const on = id === state.draft.channelId;
    return `<button class="channel${on ? ' on' : ''}" data-id="${id}" type="button" role="radio" aria-checked="${on}">
      <span class="swatch" style="--c1:${ch.swatch[0]};--c2:${ch.swatch[1]}"></span>
      <span class="cname">${esc(ch.name)}</span>
      <span class="cdesc">${esc(ch.desc)}</span>
    </button>`;
  }).join('');
}

function renderEngines() {
  const list = getEngines(state.draft.channelId);
  if (!list.some((e) => e.id === state.draft.engineId) && list.length) state.draft.engineId = list[0].id;
  engineCount.textContent = `${list.length} engines`;
  enginesEl.innerHTML = list
    .map((e) => {
      const on = e.id === state.draft.engineId;
      return `<button class="engine${on ? ' on' : ''}" data-id="${esc(e.id)}" type="button" role="radio" aria-checked="${on}">
        <span class="radio" aria-hidden="true"></span>
        <span class="etext"><span class="ename">${esc(e.name)}</span><span class="edesc">${esc(e.desc)}</span></span>
      </button>`;
    })
    .join('');
}

function renderChips() {
  const presets = CHANNELS[state.draft.channelId]?.presets || [];
  chipsEl.innerHTML = presets
    .map((p) => {
      const label = p.length > 96 ? `${p.slice(0, 93)}…` : p;
      return `<button class="chip${p === storyEl.value.trim() ? ' on' : ''}" data-text="${esc(p)}" title="${esc(p)}" type="button">${esc(label)}</button>`;
    })
    .join('');
}

function renderDurations() {
  syncLongControl();
}

function draftDuration() {
  const auto = state.draft.durationMode !== 'manual';
  return auto ? autoDuration(state.draft.story) : saneDuration(state.draft.duration, state.lastLong);
}

function syncLongControl() {
  const auto = state.draft.durationMode !== 'manual';
  const sec = draftDuration();
  const value = clampLength(state.draft.duration);
  if (longLength) {
    longLength.value = String(value);
    longLength.disabled = state.batchRunning || state.rendering || auto;
  }
  if (longLengthOut) longLengthOut.textContent = `${value} s`;
  longLength?.setAttribute('aria-valuetext', `${value} seconds`);
  if (manualLenBox) manualLenBox.hidden = auto;
  if (lenModes) {
    for (const b of lenModes.querySelectorAll('button')) {
      const on = (b.dataset.mode === 'manual') === !auto;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
      b.disabled = state.batchRunning || state.rendering;
    }
  }
  if (lenHint) {
    let text = auto
      ? `Auto (fit story): about ${fmtSec(sec)} for this story. Longer stories get longer videos.`
      : 'Manual length: 60–90 s. Renders loop the action and spread captions, cuts, music and the end card across the whole clip.';
    if (sec > LONG_WARN) text += ` This clip is very long (${fmtSec(sec)}), so it will take a while to render.`;
    lenHint.textContent = text;
    lenHint.classList.toggle('warn', sec > LONG_WARN);
  }
}

function updateStoryMeta() {
  charCount.textContent = `${storyEl.value.length} / ${MAX_STORY}`;
  for (const el of chipsEl.querySelectorAll('button')) el.classList.toggle('on', el.dataset.text === storyEl.value.trim());
}

function syncBuildControls() {
  storyEl.value = state.draft.story;
  renderChannels();
  renderEngines();
  renderChips();
  renderDurations();
  updateStoryMeta();
  addJobBtn.querySelector('span:last-child').textContent = state.editingJobId ? 'Save changes' : 'Add to batch';
  editCancelBtn.hidden = !state.editingJobId;
}

function setBuildDisabled(disabled) {
  storyEl.disabled = disabled;
  addJobBtn.disabled = disabled;
  if (longLength) longLength.disabled = disabled;
  if (lenModes) for (const b of lenModes.querySelectorAll('button')) b.disabled = disabled;
  if (bulkText) bulkText.disabled = disabled;
  if (bulkAddBtn) bulkAddBtn.disabled = disabled;
  if (editCancelBtn) editCancelBtn.disabled = disabled;
  for (const el of [...channelsEl.querySelectorAll('button'), ...enginesEl.querySelectorAll('button'), ...chipsEl.querySelectorAll('button')]) {
    el.disabled = disabled;
  }
}

function selectChannel(id) {
  if (state.batchRunning || state.rendering || !CHANNELS[id]) return;
  const old = CHANNELS[state.draft.channelId];
  const wasPreset = old && old.presets.includes(state.draft.story);
  state.draft.channelId = id;
  const engines = getEngines(id);
  if (!engines.some((e) => e.id === state.draft.engineId)) state.draft.engineId = engines[0]?.id || '';
  if (wasPreset) state.draft.story = CHANNELS[id].presets[0];
  state.selectedJobId = null;
  syncBuildControls();
  renderQueue();
  updatePreview(true);
  addNote.textContent = 'Draft changed. Press Add to batch to queue it.';
}

function selectEngine(id) {
  if (state.batchRunning || state.rendering) return;
  if (!getEngines(state.draft.channelId).some((e) => e.id === id)) return;
  state.draft.engineId = id;
  state.selectedJobId = null;
  syncBuildControls();
  renderQueue();
  updatePreview(true);
  addNote.textContent = 'Draft changed. Press Add to batch to queue it.';
}

function setDraftStory(value) {
  if (state.batchRunning || state.rendering) return;
  state.draft.story = value.slice(0, MAX_STORY);
  if (storyEl.value !== state.draft.story) storyEl.value = state.draft.story;
  updateStoryMeta();
  state.selectedJobId = null;
  renderDurations();
  renderQueue();
  updatePreview(false);
}

function setDraftDuration(sec) {
  if (state.batchRunning || state.rendering) return;
  const next = clampLength(sec);
  state.draft.durationMode = 'manual';
  state.draft.duration = next;
  state.lastLong = next;
  state.selectedJobId = null;
  renderDurations();
  renderQueue();
  updatePreview(false);
}

function setDraftDurationMode(mode) {
  if (state.batchRunning || state.rendering) return;
  const next = mode === 'manual' ? 'manual' : 'auto';
  if (state.draft.durationMode === next) return;
  state.draft.durationMode = next;
  if (next === 'manual') state.draft.duration = clampLength(state.lastLong || state.draft.duration);
  state.selectedJobId = null;
  renderDurations();
  renderQueue();
  updatePreview(false);
  addNote.textContent = next === 'auto'
    ? `Length set to Auto (fit story): about ${fmtSec(draftDuration())} for this story.`
    : 'Length set to Manual. Pick 60–90 s on the slider.';
}

// ---------------------------------------------------------------- preview of the selected job
function activePreview() {
  const job = state.selectedJobId ? state.jobs.find((j) => j.id === state.selectedJobId) : null;
  if (job) return { channelId: job.channelId, engineId: job.engineId, story: job.story, duration: job.duration, auto: !!job.auto, jobId: job.id };
  return {
    channelId: state.draft.channelId,
    engineId: state.draft.engineId,
    story: state.draft.story,
    duration: draftDuration(),
    auto: state.draft.durationMode !== 'manual',
    jobId: null,
  };
}
function jobNumber(id) {
  const i = state.jobs.findIndex((j) => j.id === id);
  return i >= 0 ? i + 1 : '?';
}

function ensurePreviewScene(p, force = false) {
  const key = `${p.channelId}|${p.engineId}`;
  if (!force && state.previewScene && state.previewKey === key) return state.previewScene;
  disposeScene(state.previewScene);
  state.previewScene = null;
  state.previewKey = '';
  state.previewError = '';
  try {
    const seed = hashString(`${key}|${Date.now()}|${Math.floor(Math.random() * 1e9)}`);
    prepareStoryModels(p.engineId, p.story, p.duration);
    state.previewScene = createEngineScene(p.channelId, p.engineId, seed, { shadowSize: SHADOW_SIZE, renderer, glCanvas, story: p.story, duration: p.duration });
    state.previewKey = key;
    state.previewSeed = seed;
    state.previewCut = (seed % 89) + 12;
    state.previewT0 = performance.now();
  } catch (err) {
    state.previewError = err && err.message ? err.message : 'Could not build this preview.';
  }
  return state.previewScene;
}

function showCanvasMessage(line1, line2) {
  outCtx.fillStyle = '#0d0e11';
  outCtx.fillRect(0, 0, W, H);
  outCtx.fillStyle = '#9aa1ad';
  outCtx.textAlign = 'center';
  outCtx.font = "700 30px Inter, sans-serif";
  outCtx.fillText(line1, W / 2, H / 2 - 12);
  if (line2) {
    outCtx.font = "600 22px Inter, sans-serif";
    outCtx.fillText(line2, W / 2, H / 2 + 28);
  }
}

function resetTransportUI(D) {
  setBadge('LIVE PREVIEW', false);
  statusText.textContent = 'Live preview';
  pctEl.textContent = '0%';
  barFill.style.width = '0%';
  barFill.parentElement.setAttribute('aria-valuenow', '0');
  frameEl.textContent = `0 / ${D * FPS}`;
  timeEl.textContent = '—';
  dlBtn.hidden = true;
  againBtn.hidden = true;
}

function enterPreviewMode() {
  state.videoMode = false;
  resultVideo.pause();
  resultVideo.hidden = true;
  resultVideo.removeAttribute('src');
  try {
    resultVideo.load?.();
  } catch {}
  outCanvas.style.display = 'block';
  dlBtn.hidden = true;
  againBtn.hidden = true;
}

function updatePreview(force = false) {
  if (state.batchRunning) return;
  const p = activePreview();
  const ch = CHANNELS[p.channelId];
  const eng = getEngine(p.channelId, p.engineId);
  if (state.videoMode) enterPreviewMode();
  state.preview = { ...p };
  prevLabel.textContent = p.jobId ? `Selected job ${jobNumber(p.jobId)}` : 'Draft preview';
  prevMeta.textContent = `${ch ? ch.name : p.channelId} · ${eng ? eng.name : 'Unknown engine'} · ${fmtSec(p.duration)}${p.auto ? ' · Auto' : ''}`;
  resetTransportUI(p.duration);
  if (!renderer) return;
  const scene = ensurePreviewScene(p, force);
  if (!scene) {
    statusText.textContent = state.previewError || 'Could not load this preview.';
    setBadge('NO PREVIEW', false);
    showCanvasMessage('Preview not available', state.previewError);
    return;
  }
  try {
    const t = ((performance.now() - state.previewT0) / 1000) % p.duration;
    drawFrame(scene, t, p.duration, p.story, state.previewCut, p.channelId);
  } catch (err) {
    console.error(err);
    state.previewError = err && err.message ? err.message : 'Preview failed.';
    statusText.textContent = 'Preview failed: ' + state.previewError;
  }
}

function showSavedClip(rec) {
  const url = ensureUrl(rec);
  if (!url) return;
  state.videoMode = true;
  outCanvas.style.display = 'none';
  resultVideo.hidden = false;
  resultVideo.src = url;
  resultVideo.muted = true;
  resultVideo.loop = true;
  resultVideo.controls = true;
  resultVideo.currentTime = 0;
  const pl = resultVideo.play();
  if (pl && pl.catch) pl.catch(() => {});
  dlBtn.href = url;
  dlBtn.download = fileName(rec);
  dlLabel.textContent = `${(rec.ext || 'mp4').toUpperCase()} · ${mb(rec.size)} MB`;
  dlBtn.hidden = false;
  againBtn.hidden = false;
  prevLabel.textContent = 'Finished clip';
  prevMeta.textContent = `${rec.channelName}${rec.engineName ? ` · ${rec.engineName}` : ''} · ${Number(rec.duration).toFixed(1)} s`;
  setBadge('SAVED RENDER', false);
  statusText.textContent = `Playing saved render: ${rec.channelName}${rec.engineName ? ` · ${rec.engineName}` : ''} · ${rec.title}`;
  pctEl.textContent = '100%';
  barFill.style.width = '100%';
  barFill.parentElement.setAttribute('aria-valuenow', '100');
  frameEl.textContent = `${rec.frames} / ${rec.frames}`;
  timeEl.textContent = 'Saved';
}

function playSaved(rec) {
  if (state.batchRunning || state.rendering) return;
  showSavedClip(rec);
}

// ---------------------------------------------------------------- queue UI
function pendingCount() {
  return state.jobs.filter((j) => j.status === 'queued' || j.status === 'failed').length;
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

function ensureShortUrl(rec) {
  if (!rec.shortUrl && rec.shortBlob) {
    try {
      rec.shortUrl = URL.createObjectURL(rec.shortBlob);
    } catch {
      rec.shortUrl = '';
    }
  }
  return rec.shortUrl;
}

function jobStatusLine(job) {
  if (job.status === 'running') return 'Rendering…';
  if (job.status === 'done') return 'Done · saved to recent renders';
  if (job.status === 'failed') return 'Failed · skipped';
  return 'Queued';
}

function renderQueue() {
  const n = state.jobs.length;
  const pend = pendingCount();
  queueCount.textContent = n ? `${n} job${n === 1 ? '' : 's'}${pend ? ` · ${pend} to render` : ''}` : '0 jobs';

  if (!n) {
    queueList.innerHTML = `<div class="queue-empty"><b>No jobs yet.</b><br>Build a video on the left and press <b>Add to batch</b>. Add as many as you like, then press Start.</div>`;
  } else {
    queueList.innerHTML = state.jobs
      .map((job, i) => {
        const ch = CHANNELS[job.channelId];
        const eng = getEngine(job.channelId, job.engineId);
        const chName = ch ? ch.name : job.channelId || 'Unknown channel';
        const engName = eng ? eng.name : job.engineId || 'Unknown engine';
        const selected = job.id === state.selectedJobId;
        const running = job.status === 'running';
        const cls = ['queue-item'];
        if (selected) cls.push('selected');
        if (running) cls.push('running');
        if (job.status === 'done') cls.push('done');
        if (job.status === 'failed') cls.push('failed');
        const dis = state.batchRunning ? ' disabled' : '';
        const totalFr = job.duration * FPS;
        const runningText = running && state.render
          ? `Rendering · frame ${pad(Math.min(totalFr, Math.max(1, state.render.lastLogical)))} of ${totalFr}`
          : jobStatusLine(job);
        return `<div class="${cls.join(' ')}" data-id="${esc(job.id)}">
          <button class="qi-main" type="button" data-act="select" aria-pressed="${selected}"${dis}>
            <span class="qi-num">${i + 1}</span>
            <span class="qi-top">
              <span class="qi-channel">${esc(chName)}</span>
              <span class="qi-engine">${esc(engName)}</span>
              <span class="qi-len">${esc(fmtSec(job.duration))}${job.auto ? ' · Auto' : ''}</span>
            </span>
            <span class="qi-story">${esc(job.story || 'No story line')}</span>
            <span class="qi-state"><span class="dot" aria-hidden="true"></span><span class="qi-state-text">${esc(runningText)}</span></span>
            ${job.duration > LONG_WARN ? `<span class="qi-warn">Very long clip (${esc(fmtSec(job.duration))}) — it will take a while to render.</span>` : ''}
            ${job.status === 'failed' && job.error ? `<span class="qi-error">Reason: ${esc(job.error)}</span>` : ''}
            ${running ? `<span class="qi-mini-bar" aria-hidden="true"><span class="qi-mini-fill"></span></span>` : ''}
          </button>
          <div class="qi-actions">
            <button class="qbtn" type="button" data-act="up" aria-label="Move job ${i + 1} up"${i === 0 || state.batchRunning ? ' disabled' : ''}>Up</button>
            <button class="qbtn" type="button" data-act="down" aria-label="Move job ${i + 1} down"${i === n - 1 || state.batchRunning ? ' disabled' : ''}>Down</button>
            <button class="qbtn" type="button" data-act="edit" aria-label="Edit job ${i + 1}"${dis}>Edit</button>
            <button class="qbtn danger" type="button" data-act="remove" aria-label="Remove job ${i + 1}"${dis}>Remove</button>
          </div>
        </div>`;
      })
      .join('');
  }
  updateQueueButtons();
  updateBatchStatusUI();
  updateQueueNote();
}

function updateQueueButtons() {
  const pend = pendingCount();
  startBtn.disabled = state.batchRunning || pend === 0 || !renderer;
  startBtn.textContent = state.batchRunning ? 'Rendering batch…' : 'Start batch';
  const clips = state.lastBatchId ? state.recent.filter((r) => r.batchId === state.lastBatchId) : [];
  downloadAllBtn.disabled = clips.length === 0;
  downloadAllBtn.textContent = clips.length ? `Download all (${clips.length})` : 'Download all';
  clearDoneBtn.hidden = state.batchRunning || !state.jobs.some((j) => j.status === 'done');
}

function updateQueueNote(force = false) {
  if (!force && state.noteLock) return;
  if (state.batchRunning) {
    const veryLong = (state.batch && state.batch.plan.some((p) => p.duration > LONG_WARN)) || state.jobs.some((j) => j.status === 'running' && j.duration > LONG_WARN);
    queueNote.textContent = veryLong
      ? 'Batch is running and has a very long clip (over 4 min). It will take a while; keep this tab open until the batch is done.'
      : 'Batch is running. It keeps going on its own; keep this tab open until the batch is done.';
  } else if (!state.jobs.length) {
    queueNote.textContent = 'Add jobs from the build panel. They render one after another when you press Start.';
  } else if (pendingCount() === 0) {
    queueNote.textContent = 'All jobs are done. Add a new job to render more, or clear the finished ones.';
  } else {
    queueNote.textContent = 'Jobs render in order. If one fails, it is skipped and the batch carries on.';
  }
}

function updateBatchStatusUI() {
  const b = state.batch;
  if (!b) {
    batchStatus.hidden = true;
    return;
  }
  batchStatus.hidden = false;
  const plan = b.plan;
  const totalSec = plan.reduce((s, p) => s + p.duration + 0.5, 0);
  let pct = 0;
  if (b.finished) {
    pct = 100;
    batchWhat.textContent = `Batch finished · ${b.doneCount} done${b.failedCount ? `, ${b.failedCount} failed` : ''}`;
    batchLeft.textContent = '0 left';
    batchTime.textContent = 'Done';
  } else {
    let completedSec = 0;
    for (let i = 0; i < b.index; i++) completedSec += plan[i].duration + 0.5;
    const cur = plan[b.index] || { duration: 1 };
    const curElapsed = Math.min(cur.duration, Math.max(0, b.currentElapsed || 0));
    completedSec += curElapsed + 0.5 * clamp(curElapsed / Math.max(0.01, cur.duration), 0, 1);
    pct = clamp(Math.round((completedSec / Math.max(0.01, totalSec)) * 100), 0, 99);
    const curJob = state.jobs.find((j) => j.id === b.jobIds[b.index]);
    const ch = curJob && CHANNELS[curJob.channelId] ? CHANNELS[curJob.channelId].name : '';
    const engName = curJob ? getEngine(curJob.channelId, curJob.engineId)?.name || curJob.engineId : '';
    batchWhat.textContent = `Rendering job ${b.index + 1} of ${b.total}${ch ? ` · ${ch} / ${engName}` : ''}`;
    const left = b.total - b.index - 1;
    batchLeft.textContent = left > 0 ? `${left} job${left > 1 ? 's' : ''} left` : 'Last job';
    const remainSec = Math.max(0, totalSec - completedSec);
    batchTime.textContent = state.render && state.render.finishing ? 'Saving clip…' : `~${fmtSec(remainSec)} left for the batch`;
  }
  batchPct.textContent = `${pct}%`;
  batchBarFill.style.width = `${pct}%`;
  batchBarFill.parentElement.setAttribute('aria-valuenow', String(pct));
}

async function addJobFromDraft() {
  if (state.batchRunning || state.rendering) return;
  const story = storyEl.value.trim().slice(0, MAX_STORY);
  if (!story) {
    storyEl.focus();
    storyEl.classList.remove('nudge');
    void storyEl.offsetWidth;
    storyEl.classList.add('nudge');
    addNote.textContent = 'Write a story line first (or pick one under the box).';
    return;
  }
  const ch = CHANNELS[state.draft.channelId];
  const eng = getEngine(state.draft.channelId, state.draft.engineId);
  if (!ch || !eng) {
    addNote.textContent = 'Pick a channel and an engine first.';
    return;
  }
  state.draft.story = story;
  const auto = state.draft.durationMode !== 'manual';
  const duration = auto ? autoDuration(story) : saneDuration(state.draft.duration, state.lastLong);
  const lenText = `${fmtSec(duration)}${auto ? ' (Auto)' : ''}`;
  const longWarn = duration > LONG_WARN ? ' It is a very long clip and will take a while to render.' : '';

  if (state.editingJobId) {
    const job = state.jobs.find((j) => j.id === state.editingJobId);
    if (!job) {
      state.editingJobId = null;
      syncBuildControls();
      addNote.textContent = 'That job is no longer in the queue.';
      return;
    }
    job.channelId = state.draft.channelId;
    job.engineId = state.draft.engineId;
    job.story = story;
    job.duration = duration;
    job.auto = auto;
    job.cleanOnly = SHORT_ONLY;
    job.status = 'queued';
    job.error = '';
    job.clipId = '';
    state.editingJobId = null;
    state.selectedJobId = job.id;
    await saveJobs();
    syncBuildControls();
    renderQueue();
    updatePreview(true);
    addNote.textContent = `Job ${jobNumber(job.id)} updated: ${ch.name} · ${eng.name} · ${lenText}.${longWarn}`;
    return;
  }

  const job = {
    id: `j-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    channelId: state.draft.channelId,
    engineId: state.draft.engineId,
    story,
    duration,
    auto,
    cleanOnly: SHORT_ONLY,
    status: 'queued',
    error: '',
    clipId: '',
  };
  state.jobs.push(job);
  state.selectedJobId = job.id;
  await saveJobs();
  renderQueue();
  updatePreview(true);
  addNote.textContent = `Job ${state.jobs.length} added: ${ch.name} · ${eng.name} · ${lenText}.${longWarn}`;
}

function editJob(id) {
  if (state.batchRunning || state.rendering) return;
  const job = state.jobs.find((j) => j.id === id);
  if (!job) return;
  state.editingJobId = id;
  state.selectedJobId = id;
  state.draft = {
    channelId: job.channelId,
    engineId: job.engineId,
    story: job.story,
    durationMode: job.auto ? 'auto' : 'manual',
    duration: job.auto ? clampLength(job.duration) : saneDuration(job.duration),
  };
  state.lastLong = clampLength(job.duration);
  syncBuildControls();
  renderQueue();
  updatePreview(true);
  addNote.textContent = `Editing job ${jobNumber(id)}. Change it, then press Save changes.`;
  document.querySelector('.panel.build')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelEdit() {
  if (state.batchRunning || state.rendering) return;
  state.editingJobId = null;
  syncBuildControls();
  addNote.textContent = 'Edit cancelled. The job is unchanged.';
}

// ---------------------------------------------------------------- bulk paste
function normToken(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
function parseLengthToken(tok) {
  const m = String(tok || '').trim().match(/^(\d+)\s*(s(ec(onds?)?)?)?$/i);
  if (!m) return null;
  // A length pasted on a line is kept as written; the 60-90 s range is only the manual slider.
  return saneDuration(Number(m[1]));
}
function findChannelToken(tok) {
  const n = normToken(tok);
  if (!n) return null;
  for (const id of CHANNEL_ORDER) {
    if (normToken(id) === n || normToken(CHANNELS[id].name) === n) return id;
  }
  return null;
}
function findEngineToken(tok, channelId) {
  const n = normToken(tok);
  if (!n) return null;
  const channels = channelId ? [channelId] : CHANNEL_ORDER;
  for (const cid of channels) {
    for (const e of getEngines(cid)) {
      if (normToken(e.id) === n || normToken(e.name) === n) return { channelId: cid, engineId: e.id };
    }
  }
  return null;
}
function parseBulkLine(line, fallback) {
  const parts = String(line).split(/\t|\|/).map((s) => s.trim());
  const story = (parts.shift() || '').trim().slice(0, MAX_STORY);
  if (!story) return null;
  let channelId = fallback.channelId;
  let engineId = fallback.engineId;
  let duration = null; // null = no length on the line: fit the story with Auto
  let warnings = 0;
  let explicitChannel = false;
  for (const tok of parts) {
    if (!tok) continue;
    const len = parseLengthToken(tok);
    if (len) {
      duration = len;
      continue;
    }
    const ch = findChannelToken(tok);
    if (ch) {
      channelId = ch;
      explicitChannel = true;
      continue;
    }
    const eng = findEngineToken(tok, explicitChannel ? channelId : null);
    if (eng) {
      channelId = eng.channelId;
      engineId = eng.engineId;
      continue;
    }
    warnings++;
  }
  if (!CHANNELS[channelId]) channelId = fallback.channelId;
  const list = getEngines(channelId);
  if (!list.some((e) => e.id === engineId)) engineId = list[0]?.id || '';
  const auto = duration === null;
  const finalDuration = auto ? autoDuration(story) : saneDuration(duration);
  return { channelId, engineId, story, duration: finalDuration, auto, warnings };
}
function updateBulkCount() {
  if (!bulkText || !bulkCount) return;
  const n = bulkText.value.split(/\r?\n/).filter((l) => l.trim()).length;
  bulkCount.textContent = n ? `${n} line${n === 1 ? '' : 's'}` : '';
}
async function addBulkJobs() {
  if (state.batchRunning || state.rendering) return;
  const raw = bulkText.value;
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) {
    bulkNote.textContent = 'Paste one story line per line first.';
    bulkText.focus();
    return;
  }
  if (lines.length > 500 && !state.bulkPending) {
    state.bulkPending = { raw, count: lines.length };
    bulkAddBtn.textContent = `Add ${lines.length} jobs`;
    bulkNote.textContent = `${lines.length} jobs ready. Press again to add all ${lines.length}.`;
    return;
  }
  const fallback = { ...state.draft };
  let added = 0;
  let skipped = 0;
  let warnings = 0;
  let longOnes = 0;
  let lastId = '';
  for (const line of lines) {
    const parsed = parseBulkLine(line, fallback);
    if (!parsed) {
      skipped++;
      continue;
    }
    warnings += parsed.warnings;
    if (parsed.duration > LONG_WARN) longOnes++;
    const job = {
      id: `j-${Date.now()}-${Math.floor(Math.random() * 1e6)}-${added}`,
      channelId: parsed.channelId,
      engineId: parsed.engineId,
      story: parsed.story,
      duration: parsed.duration,
      auto: parsed.auto,
      status: 'queued',
      error: '',
      clipId: '',
    };
    state.jobs.push(job);
    lastId = job.id;
    added++;
  }
  state.bulkPending = null;
  bulkAddBtn.textContent = 'Add list to batch';
  if (!added) {
    bulkNote.textContent = 'No jobs added. Each line needs a story line first.';
    return;
  }
  state.selectedJobId = lastId;
  await saveJobs();
  renderQueue();
  updatePreview(true);
  bulkText.value = '';
  updateBulkCount();
  bulkNote.textContent = `Added ${added} job${added === 1 ? '' : 's'} in order.${skipped ? ` Skipped ${skipped} empty line${skipped === 1 ? '' : 's'}.` : ''}${warnings ? ` ${warnings} token${warnings === 1 ? '' : 's'} not recognised.` : ''}${longOnes ? ` ${longOnes} clip${longOnes === 1 ? ' is' : 's are'} very long (over 4 min) and will take a while to render.` : ''}`;
  addNote.textContent = `Added ${added} job${added === 1 ? '' : 's'} from the pasted list.`;
}

async function moveJob(id, dir) {
  if (state.batchRunning || state.rendering) return;
  const i = state.jobs.findIndex((j) => j.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= state.jobs.length) return;
  [state.jobs[i], state.jobs[j]] = [state.jobs[j], state.jobs[i]];
  await saveJobs();
  renderQueue();
}

async function removeJob(id) {
  if (state.batchRunning || state.rendering) return;
  const job = state.jobs.find((j) => j.id === id);
  if (!job) return;
  state.jobs = state.jobs.filter((j) => j.id !== id);
  if (state.selectedJobId === id) state.selectedJobId = null;
  if (state.editingJobId === id) {
    state.editingJobId = null;
    syncBuildControls();
  }
  await saveJobs();
  renderQueue();
  updatePreview(false);
  addNote.textContent = 'Job removed from the batch. Saved clips stay in Recent renders.';
}

async function clearFinished() {
  if (state.batchRunning || state.rendering) return;
  const before = state.jobs.length;
  state.jobs = state.jobs.filter((j) => j.status !== 'done');
  if (state.selectedJobId && !state.jobs.some((j) => j.id === state.selectedJobId)) state.selectedJobId = null;
  if (state.editingJobId && !state.jobs.some((j) => j.id === state.editingJobId)) {
    state.editingJobId = null;
    syncBuildControls();
  }
  if (state.jobs.length === before) return;
  await saveJobs();
  renderQueue();
  updatePreview(false);
  addNote.textContent = 'Finished jobs cleared from the queue. Their clips are still in Recent renders.';
}

function selectQueueJob(id) {
  if (state.batchRunning || state.rendering) return;
  if (!state.jobs.some((j) => j.id === id)) return;
  state.selectedJobId = id;
  renderQueue();
  updatePreview(true);
  if (compact) stageCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function downloadAllBatch() {
  const clips = state.recent.filter((r) => r.batchId === state.lastBatchId).slice().reverse();
  if (!clips.length) return;
  state.noteLock = true;
  queueNote.textContent = `Saving ${clips.length} clip${clips.length > 1 ? 's' : ''}…`;
  clips.forEach((rec, i) => {
    setTimeout(() => {
      try {
        const url = ensureUrl(rec);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName(rec);
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
        const surl = rec.shortBlob ? ensureShortUrl(rec) : '';
        if (surl) {
          setTimeout(() => {
            try {
              const sa = document.createElement('a');
              sa.href = surl;
              sa.download = shortFileName(rec);
              sa.rel = 'noopener';
              sa.style.display = 'none';
              document.body.appendChild(sa);
              sa.click();
              sa.remove();
            } catch {}
          }, 120);
        }
      } catch (err) {
        console.warn('[Renderer] download failed', err);
      }
      if (i === clips.length - 1) {
        setTimeout(() => {
          queueNote.textContent = `Saved ${clips.length} clip${clips.length > 1 ? 's' : ''}. Check your downloads folder.`;
          setTimeout(() => {
            state.noteLock = false;
            updateQueueNote(true);
          }, 3500);
        }, 350);
      }
    }, i * 240);
  });
}

// ---------------------------------------------------------------- recent renders
function renderRecent() {
  recentCount.textContent = `${state.recent.length} saved`;
  if (!state.recent.length) {
    recentList.innerHTML = `<div class="empty"><span class="empty-mark" aria-hidden="true"></span><p>No renders yet.<br>Add a job to the batch and press Start. Finished clips land here with a Download button.</p></div>`;
    return;
  }
  recentList.innerHTML = state.recent
    .map((rec) => {
      const hasBranded = !!rec.blob;
      const url = hasBranded ? ensureUrl(rec) : '';
      const poster = rec.poster ? `<img src="${rec.poster}" alt="">` : `<span class="poster-fallback">${esc((rec.channelName || 'R')[0])}</span>`;
      const chLine = [rec.channelName || 'Render', rec.engineName, `${Number(rec.duration).toFixed(1)} s`].filter(Boolean).join(' · ').toUpperCase();
      const meta = hasBranded
        ? `${esc((rec.ext || 'mp4').toUpperCase())} · ${mb(rec.size)} MB · ${esc(whenLabel(rec.createdAt))}`
        : `SHORT ONLY · ${esc(whenLabel(rec.createdAt))}`;
      return `<div class="recent-item" data-id="${esc(rec.id)}">
        <button class="poster" type="button" data-act="play" aria-label="Play saved render">${poster}</button>
        <div class="ri-main">
          <div class="ri-ch">${esc(chLine)}</div>
          <div class="ri-title">${esc(rec.title)}</div>
          <div class="ri-meta">${meta}</div>
        </div>
        <div class="ri-actions">
          ${hasBranded ? `<button class="mini" type="button" data-act="play">Play</button>
          <a class="mini save" data-act="save" href="${url}" download="${esc(fileName(rec))}">Download</a>` : ''}
          ${rec.shortBlob ? `<a class="mini save" data-act="shortsave" href="${ensureShortUrl(rec)}" download="${esc(shortFileName(rec))}">Short 1080×1920</a>` : ''}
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
    engineId: rec.engineId || '',
    engineName: rec.engineName || '',
    title: rec.title,
    blob: rec.blob,
    mime: rec.mime,
    ext: rec.ext,
    size: rec.size,
    shortBlob: rec.shortBlob || null,
    shortSize: rec.shortSize || 0,
    shortMime: rec.shortMime || 'video/mp4',
    shortExt: rec.shortExt || 'mp4',
    createdAt: rec.createdAt,
    duration: rec.duration,
    frames: rec.frames,
    poster: rec.poster,
    batchId: rec.batchId || '',
    jobId: rec.jobId || '',
  });
  renderRecent();
  updateQueueButtons();
}

// ---------------------------------------------------------------- render loop + batch
function setBadge(text, live = false) {
  stageBadge.textContent = text;
  stageBadge.classList.toggle('live', live);
}

function pickMime() {
  const MR = window.MediaRecorder;
  if (!MR) return null;
  const picks = [
    // VP8 is the safer long-clip choice: Chrome's software VP9 encoder stalled after the first
    // few seconds on 720x1280 canvas captures, while VP8 keeps writing frames for the full clip.
    ['video/webm;codecs=vp8,opus', 'webm'],
    ['video/webm;codecs=vp9,opus', 'webm'],
    ['video/webm;codecs=vp8', 'webm'],
    ['video/webm;codecs=vp9', 'webm'],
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
  try {
    const probe = new MR(new MediaStream());
    if (probe && probe.mimeType) {
      const m = probe.mimeType.split(';')[0];
      return { mime: '', ext: m.includes('mp4') ? 'mp4' : 'webm', fallbackMime: m };
    }
  } catch {}
  return null;
}

function renderStep(now) {
  const rs = state.render;
  if (!rs || rs.finishing || rs.settled) return;
  const elapsed = Math.max(0, (now - rs.t0) / 1000);
  const t = Math.min(rs.D, elapsed);
  const logical = Math.min(rs.totalFrames, Math.floor(t * FPS) + 1);

  if (logical !== rs.lastLogical || t >= rs.D) {
    try {
      drawFrame(rs.scene, t, rs.D, rs.story, rs.cut, rs.channelId);
      rs.videoTrack?.requestFrame?.();
      rs.drawn++;
      if (!rs.poster && t >= 1.05) rs.poster = makePoster();
    } catch (err) {
      rs.fail('The 3D scene stopped drawing: ' + (err && err.message ? err.message : 'unknown error'));
      return;
    }
    rs.lastLogical = logical;
  }

  const remain = Math.max(0, rs.D - elapsed);
  const p = Math.min(100, Math.round((logical / rs.totalFrames) * 100));
  pctEl.textContent = `${p}%`;
  barFill.style.width = `${p}%`;
  barFill.parentElement.setAttribute('aria-valuenow', String(p));
  frameEl.textContent = `${pad(logical)} / ${rs.totalFrames}`;
  timeEl.textContent = remain > 0.06 ? `${remain.toFixed(1)} s left` : 'Saving…';
  const jobNo = state.batch ? `Job ${state.batch.index + 1} of ${state.batch.total} · ` : '';
  statusText.textContent = `${jobNo}Rendering frame ${pad(logical)} of ${rs.totalFrames}…`;
  setBadge('RENDERING', true);
  prevLabel.textContent = state.batch ? `Rendering job ${state.batch.index + 1} of ${state.batch.total}` : 'Rendering';

  if (state.batch) {
    state.batch.currentElapsed = elapsed;
    const fillEl = queueList.querySelector('.queue-item.running .qi-mini-fill');
    if (fillEl) fillEl.style.width = `${p}%`;
    const stEl = queueList.querySelector('.queue-item.running .qi-state-text');
    if (stEl) stEl.textContent = `Rendering · frame ${pad(logical)} of ${rs.totalFrames}`;
    updateBatchStatusUI();
  }

  if (elapsed >= rs.D + 0.12) {
    rs.finishing = true;
    try {
      drawFrame(rs.scene, rs.D, rs.D, rs.story, rs.cut, rs.channelId);
      rs.videoTrack?.requestFrame?.();
      if (!rs.poster) rs.poster = makePoster();
    } catch {}
    timeEl.textContent = 'Saving…';
    statusText.textContent = `Saving clip${state.batch ? ` ${state.batch.index + 1} of ${state.batch.total}` : ''}…`;
    barFill.style.width = '100%';
    pctEl.textContent = '100%';
    frameEl.textContent = `${rs.totalFrames} / ${rs.totalFrames}`;
    try {
      rs.bed?.close?.();
      rs.bed = null;
    } catch {}
    if (state.batch) updateBatchStatusUI();
    setTimeout(() => {
      if (rs.settled) return;
      try {
        if (rs.rec.state !== 'inactive') rs.rec.stop();
      } catch {
        rs.fail('The recorder could not stop cleanly.');
      }
    }, 220);
    // safety net: make sure the recorder really stops so the batch can move on
    setTimeout(() => {
      if (rs.settled) return;
      try {
        if (rs.rec.state !== 'inactive') rs.rec.stop();
      } catch {}
    }, 1100);
  }
}

// A steady paced pump keeps the canvas capture healthy: one draw + requestFrame per tick, about
// 10 fps. Hammering the same canvas from a worker plus rAF made MediaRecorder stop taking frames
// after a few seconds on long clips, while this steady cadence records the whole 60-90 s.
function startTicker() {
  stopTicker();
  let stopped = false;
  state.ticker = {
    stop() {
      stopped = true;
    },
  };
  const tick = () => {
    if (stopped) return;
    // keep pumping even in the small gap between two jobs, so the next job starts drawing
    if (state.rendering && state.render) renderStep(performance.now());
    state.fallbackTimer = setTimeout(tick, 85);
  };
  state.fallbackTimer = setTimeout(tick, 85);
}

function stopTicker() {
  if (state.ticker) {
    try {
      state.ticker.stop?.();
      state.ticker.postMessage?.('stop');
      state.ticker.terminate?.();
    } catch {}
    state.ticker = null;
  }
  if (state.fallbackTimer) {
    clearTimeout(state.fallbackTimer);
    state.fallbackTimer = null;
  }
}

function finishRenderJob(rs, result, resolve) {
  if (rs.settled) return;
  rs.settled = true;
  clearTimeout(rs.watchdog);
  if (state.render === rs) state.render = null;
  state.rendering = false;
  try {
    if (rs.rec && rs.rec.state !== 'inactive') {
      rs.rec.ondataavailable = null;
      rs.rec.onerror = null;
      rs.rec.onstop = null;
      rs.rec.stop();
    }
  } catch {}
  try {
    rs.bed?.close?.();
  } catch {}
  for (const tr of rs.stream?.getTracks() || []) {
    try {
      tr.stop();
    } catch {}
  }
  setTimeout(() => {
    try {
      disposeScene(rs.scene);
    } catch {}
  }, 120);
  resolve(result);
}

function renderOneJob(job, ctx) {
  return new Promise((resolve) => {
    let settled = false;
    let writer = null;
    let cleanWriter = null;
    const settle = (result) => {
      if (settled) return;
      settled = true;
      state.rendering = false;
      if (state.render) state.render = null;
      try { writer?.cancel?.(); } catch {}
      try { cleanWriter?.cancel?.(); } catch {}
      resolve(result);
    };
    const fail = (reason) => settle({ ok: false, reason: reason || 'Render failed.' });

    (async () => {
      let scene = null;
      try {
        if (!CHANNELS[job.channelId]) throw new Error(`Unknown channel: ${job.channelId}`);
        const engine = getEngine(job.channelId, job.engineId);
        if (!engine) throw new Error(`Unknown engine: ${job.engineId}`);
        const story = String(job.story || '').trim().slice(0, MAX_STORY);
        if (!story) throw new Error('This job has no story line.');
        if (!renderer) throw new Error('WebGL is not available in this browser.');
        if (!canExportMp4()) throw new Error('This browser cannot export MP4. Use a current Chrome or Edge.');

        const D = job.duration;
        const totalFrames = Math.round(D * FPS);
        const ch = CHANNELS[job.channelId];
        const cleanOnly = job.cleanOnly === true;

        state.videoMode = false;
        state.rendering = true;
        resultVideo.pause();
        resultVideo.hidden = true;
        outCanvas.style.display = 'block';
        dlBtn.hidden = true;
        againBtn.hidden = true;
        setBadge('STAGING', true);
        statusText.textContent = `Staging job ${ctx.index + 1} of ${ctx.total}: ${ch.name} · ${engine.name}…`;
        prevLabel.textContent = `Rendering job ${ctx.index + 1} of ${ctx.total}`;
        prevMeta.textContent = `${ch.name} · ${engine.name} · ${D} s`;
        pctEl.textContent = '0%';
        barFill.style.width = '0%';
        frameEl.textContent = `000 / ${totalFrames}`;
        timeEl.textContent = 'Preparing…';

        await loadFonts();
        await preloadEngineAssets();

        const seed = hashString(`${job.channelId}|${job.engineId}|${story}|${Date.now()}|${Math.floor(Math.random() * 1e9)}`);
        const modelRep = prepareStoryModels(job.engineId, story, D);
        if (modelRep) {
          const bits = [];
          if (modelRep.built.length) bits.push(`Built ${modelRep.built.length} model${modelRep.built.length > 1 ? 's' : ''} from engine parts: ${describeIds(modelRep.built)}`);
          if (modelRep.reused.length) bits.push(`reused saved models: ${describeIds(modelRep.reused)}`);
          if (bits.length) addNote.textContent = `${engine.name}: ${bits.join(' · ')}.`;
        }
        scene = createEngineScene(job.channelId, job.engineId, seed, { shadowSize: SHADOW_SIZE, renderer, glCanvas, story, duration: D });
        const cut = (seed % 89) + 12;

        // Warm the scene once before the export clock starts. This first draw is not a frame in the file.
        drawFrame(scene, 0, D, story, cut, job.channelId);

        let poster = '';
        let blob = null;
        if (cleanOnly) {
          poster = makePoster();
        } else {
          statusText.textContent = `Staging job ${ctx.index + 1} of ${ctx.total}: music and MP4 encoder…`;
          writer = await openMp4Writer({ width: W, height: H, fps: FPS, duration: D, channelId: job.channelId, music: engine.music || {} });

          state.rendering = true;
          setBadge('RENDERING', true);
          const t0 = performance.now();
          const jobNo = state.batch ? `Job ${state.batch.index + 1} of ${state.batch.total} · ` : '';
          prevLabel.textContent = state.batch ? `Rendering job ${state.batch.index + 1} of ${state.batch.total}` : 'Rendering';

          // Fixed-clock render: frame i is drawn at exactly i / FPS seconds. No real clock is used
          // for timing, so every step is drawn once, in order, and no frame is dropped or repeated.
          for (let i = 0; i < totalFrames; i++) {
            if (settled) return;
            const t = i / FPS;
            drawFrame(scene, t, D, story, cut, job.channelId);
            if (!poster && t >= 1.05) poster = makePoster();
            await writer.addFrame(i, outCanvas);

            const logical = i + 1;
            const p = Math.min(100, Math.round((logical / totalFrames) * 100));
            pctEl.textContent = `${p}%`;
            barFill.style.width = `${p}%`;
            barFill.parentElement.setAttribute('aria-valuenow', String(p));
            frameEl.textContent = `${pad(logical)} / ${totalFrames}`;
            const elapsed = (performance.now() - t0) / 1000;
            const remain = Math.max(0, D - elapsed);
            timeEl.textContent = remain > 0.2 ? `${remain.toFixed(1)} s left` : 'Encoding…';
            statusText.textContent = `${jobNo}Rendering frame ${pad(logical)} of ${totalFrames}…`;
            if (state.batch) {
              state.batch.currentElapsed = elapsed;
              const fillEl = queueList.querySelector('.queue-item.running .qi-mini-fill');
              if (fillEl) fillEl.style.width = `${p}%`;
              const stEl = queueList.querySelector('.queue-item.running .qi-state-text');
              if (stEl) stEl.textContent = `Rendering · frame ${pad(logical)} of ${totalFrames}`;
              updateBatchStatusUI();
            }
            // let the page show progress and keep encoder callbacks flowing; MessageChannel is not
            // throttled in background tabs, so a render keeps full speed when another tab is open.
            if ((i & 3) === 3) await new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => { ch.port1.close(); r(); }; ch.port2.postMessage(0); });
          }

          if (!poster) poster = makePoster();
          timeEl.textContent = 'Encoding MP4…';
          statusText.textContent = `Encoding MP4${state.batch ? ` ${state.batch.index + 1} of ${state.batch.total}` : ''}…`;
          blob = await writer.finish();
          writer = null;
          if (!blob || !blob.size) throw new Error('The MP4 encoder produced an empty file.');
        }

        // Clean share file: one 1080x1920 MP4 with no channel watermark and no branded end text.
        // It keeps the story captions, the hook and the rewatch detail so the same file can go
        // to TikTok and Reels.
        statusText.textContent = 'Encoding clean 1080×1920 short…';
        setBadge('CLEAN SHORT', true);
        outCanvas.width = SHORT_W;
        outCanvas.height = SHORT_H;
        cleanWriter = await openMp4Writer({ width: SHORT_W, height: SHORT_H, fps: FPS, duration: D, channelId: job.channelId, music: engine.music || {} });
        for (let i = 0; i < totalFrames; i++) {
          if (settled) return;
          const t = i / FPS;
          drawFrame(scene, t, D, story, cut, job.channelId, true);
          await cleanWriter.addFrame(i, outCanvas);
          if ((i & 15) === 15) {
            const p2 = Math.min(100, Math.round(((i + 1) / totalFrames) * 100));
            pctEl.textContent = `${p2}%`;
            barFill.style.width = `${p2}%`;
            frameEl.textContent = `${pad(i + 1)} / ${totalFrames}`;
            statusText.textContent = `Clean 1080×1920 short · frame ${pad(i + 1)} of ${totalFrames}…`;
          }
          if ((i & 3) === 3) await new Promise((r) => { const chn = new MessageChannel(); chn.port1.onmessage = () => { chn.port1.close(); r(); }; chn.port2.postMessage(0); });
        }
        const shortBlob = await cleanWriter.finish();
        cleanWriter = null;
        outCanvas.width = W;
        outCanvas.height = H;
        if (!shortBlob || !shortBlob.size) throw new Error('The clean short encoder produced an empty file.');

        const out = {
          id: `r-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
          channelId: job.channelId,
          channelName: ch.name,
          engineId: job.engineId,
          engineName: engine.name,
          title: story,
          blob,
          mime: 'video/mp4',
          ext: 'mp4',
          size: blob ? blob.size : 0,
          shortOnly: cleanOnly,
          shortBlob,
          shortSize: shortBlob.size,
          shortMime: 'video/mp4',
          shortExt: 'mp4',
          createdAt: Date.now(),
          duration: D,
          frames: totalFrames,
          poster: poster || '',
          batchId: ctx.batchId,
          jobId: job.id,
        };
        try { disposeScene(scene); } catch {}
        scene = null;
        settle({ ok: true, clip: out });
      } catch (err) {
        try { writer?.cancel?.(); } catch {}
        try { cleanWriter?.cancel?.(); } catch {}
        try { outCanvas.width = W; outCanvas.height = H; } catch {}
        try { if (scene) disposeScene(scene); } catch {}
        fail(err && err.message ? err.message : 'Render failed.');
      }
    })();
  });
}

async function startBatch() {
  if (state.batchRunning || state.rendering) return;
  if (!renderer) {
    queueNote.textContent = 'This browser could not start WebGL, so 3D rendering is off. Try Chrome, Edge or Safari.';
    statusText.textContent = 'This browser could not start WebGL, so 3D rendering is off. Try Chrome, Edge or Safari.';
    return;
  }
  if (!canExportMp4()) {
    queueNote.textContent = 'This browser cannot export MP4 video. Try a current Chrome or Edge.';
    statusText.textContent = 'This browser cannot export MP4 video. Try a current Chrome or Edge.';
    return;
  }
  const pending = state.jobs.filter((j) => j.status !== 'done');
  if (!pending.length) {
    updateQueueNote(true);
    return;
  }

  // open audio inside this click, then reuse the same AudioContext for every job in the batch
  const ac = openAudio();
  if (ac && ac.state === 'suspended') {
    try {
      await ac.resume();
    } catch {}
  }

  state.batchRunning = true;
  state.noteLock = false;
  state.selectedJobId = pending[0].id;
  state.videoMode = false;
  enterPreviewMode();
  setBuildDisabled(true);
  if (compact) stageCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const batchId = `b-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  state.lastBatchId = batchId;
  metaPut('lastBatch', batchId);

  for (const j of pending) {
    j.status = 'queued';
    j.error = '';
  }

  const plan = pending.map((j) => ({ id: j.id, duration: j.duration }));
  state.batch = {
    id: batchId,
    jobIds: pending.map((j) => j.id),
    plan,
    total: pending.length,
    index: 0,
    doneCount: 0,
    failedCount: 0,
    clips: [],
    currentElapsed: 0,
    startedAt: Date.now(),
    finished: false,
  };

  renderQueue();
  updateQueueButtons();
  updateBatchStatusUI();
  await saveJobs();
  startTicker();

  let lastClip = null;
  const acRef = ac;

  for (let i = 0; i < pending.length; i++) {
    const job = pending[i];
    if (!state.jobs.some((j) => j.id === job.id)) continue; // safety if the list changed
    state.batch.index = i;
    state.batch.currentElapsed = 0;
    state.runningJobId = job.id;
    state.selectedJobId = job.id;
    job.status = 'running';
    job.error = '';
    renderQueue();
    updateBatchStatusUI();

    let res;
    try {
      res = await renderOneJob(job, { ac: acRef, batchId, index: i, total: pending.length });
    } catch (err) {
      res = { ok: false, reason: err && err.message ? err.message : 'Render failed.' };
    }

    state.runningJobId = null;
    state.rendering = false;
    if (state.render) state.render = null;

    if (res.ok && res.clip) {
      job.status = 'done';
      job.clipId = res.clip.id;
      job.error = '';
      state.batch.doneCount++;
      state.batch.clips.push(res.clip.id);
      lastClip = res.clip;
      await addRecent(res.clip);
    } else {
      job.status = 'failed';
      job.error = res && res.reason ? res.reason : 'Render failed.';
      state.batch.failedCount++;
      console.warn('[Renderer] job skipped:', job.error);
      state.batch.currentElapsed = job.duration;
    }
    await saveJobs();
    renderQueue();
    updateBatchStatusUI();
  }

  stopTicker();
  try {
    acRef?.close?.();
  } catch {}

  state.batch.finished = true;
  state.batch.currentElapsed = 0;
  state.batchRunning = false;
  state.rendering = false;
  state.render = null;
  setBuildDisabled(false);
  renderQueue();
  updateQueueButtons();
  updateBatchStatusUI();

  const done = state.batch.doneCount;
  const failed = state.batch.failedCount;
  const summary = `Batch finished: ${done} clip${done === 1 ? '' : 's'} saved${failed ? `, ${failed} job${failed === 1 ? '' : 's'} failed and skipped` : ''}.`;
  addNote.textContent = summary;
  state.noteLock = true;
  queueNote.textContent = summary + (done ? ' Use Download all for the finished clips from this batch.' : '');
  setTimeout(() => {
    state.noteLock = false;
    updateQueueNote(true);
  }, 6000);

  if (lastClip && lastClip.blob) {
    const rec = state.recent.find((r) => r.id === lastClip.id) || lastClip;
    showSavedClip(rec);
  } else {
    enterPreviewMode();
    updatePreview(true);
  }
}

// ---------------------------------------------------------------- rAF preview loop
function loop(now) {
  if (!state.rendering && !state.videoMode && state.previewScene && !state.previewError && !document.hidden && state.preview) {
    if (now - state.lastPreviewAt >= 1000 / PREVIEW_FPS) {
      state.lastPreviewAt = now;
      const p = state.preview;
      const t = ((now - state.previewT0) / 1000) % p.duration;
      try {
        drawFrame(state.previewScene, t, p.duration, p.story, state.previewCut, p.channelId);
      } catch (err) {
        console.error(err);
      }
    }
  }
  requestAnimationFrame(loop);
}

// ---------------------------------------------------------------- wiring
function wire() {
  channelsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button.channel');
    if (btn) selectChannel(btn.dataset.id);
  });
  enginesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button.engine');
    if (btn) selectEngine(btn.dataset.id);
  });
  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button.chip');
    if (!btn || state.batchRunning || state.rendering) return;
    storyEl.value = btn.dataset.text;
    setDraftStory(btn.dataset.text);
  });
  storyEl.addEventListener('input', () => {
    if (state.batchRunning || state.rendering) return;
    setDraftStory(storyEl.value);
  });
  longLength?.addEventListener('input', () => {
    setDraftDuration(Number(longLength.value));
  });
  lenModes?.addEventListener('click', (e) => {
    const btn = e.target.closest('button.lenmode');
    if (btn) setDraftDurationMode(btn.dataset.mode);
  });
  addJobBtn.addEventListener('click', () => {
    addJobFromDraft();
  });
  editCancelBtn?.addEventListener('click', () => {
    cancelEdit();
  });
  bulkText?.addEventListener('input', () => {
    state.bulkPending = null;
    bulkAddBtn.textContent = 'Add list to batch';
    updateBulkCount();
  });
  bulkAddBtn?.addEventListener('click', () => {
    addBulkJobs();
  });

  queueList.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const item = act.closest('.queue-item');
    if (!item) return;
    const id = item.dataset.id;
    if (act.dataset.act === 'select') selectQueueJob(id);
    else if (act.dataset.act === 'up') moveJob(id, -1);
    else if (act.dataset.act === 'down') moveJob(id, 1);
    else if (act.dataset.act === 'edit') editJob(id);
    else if (act.dataset.act === 'remove') removeJob(id);
  });

  startBtn.addEventListener('click', () => {
    startBatch();
  });
  downloadAllBtn.addEventListener('click', () => {
    downloadAllBatch();
  });
  clearDoneBtn.addEventListener('click', () => {
    clearFinished();
  });

  againBtn.addEventListener('click', () => {
    if (state.batchRunning || state.rendering) return;
    enterPreviewMode();
    updatePreview(true);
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
      state.lastPreviewAt = 0;
      state.previewT0 = performance.now();
    }
  });
}

// ---------------------------------------------------------------- boot
async function boot() {
  if (!renderer) {
    syncBuildControls();
    wire();
    renderQueue();
    resetTransportUI(state.draft.duration);
    setBadge('WEBGL OFF', false);
    statusText.textContent = 'This browser could not start WebGL, so 3D rendering is off. Try Chrome, Edge or Safari.';
    startBtn.disabled = true;
    addJobBtn.disabled = true;
    showCanvasMessage('WebGL is not available', 'Try Chrome, Edge or Safari.');
    console.warn('[Renderer] WebGL error:', webglError);
    return;
  }

  syncBuildControls();
  wire();

  state.db = await openDb();
  await loadFonts();
  await preloadEngineAssets();

  const saved = await dbAll();
  saved.sort((a, b) => b.createdAt - a.createdAt);
  state.recent = saved.map((r) => ({ ...r, url: '' }));
  renderRecent();

  const savedJobs = await metaGet('jobs');
  state.jobs = Array.isArray(savedJobs) ? savedJobs.map(normalizeJob).filter(Boolean) : [];
  // a job that was mid-render when the tab closed goes back to queued so Start can run it again
  for (const j of state.jobs) {
    if (j.status === 'running') {
      j.status = 'queued';
      j.error = '';
    }
  }
  state.lastBatchId = (await metaGet('lastBatch')) || '';
  if (!state.lastBatchId && state.recent[0] && state.recent[0].batchId) state.lastBatchId = state.recent[0].batchId;

  // pick the first pending job (or the last job) as the selected preview and load it into the builder
  if (state.jobs.length) {
    const pick = state.jobs.find((j) => j.status === 'queued' || j.status === 'failed') || state.jobs[state.jobs.length - 1];
    state.selectedJobId = pick.id;
    if (CHANNELS[pick.channelId]) {
      state.draft.channelId = pick.channelId;
      const engines = getEngines(pick.channelId);
      state.draft.engineId = engines.some((e) => e.id === pick.engineId) ? pick.engineId : engines[0]?.id || '';
      state.draft.story = pick.story;
      state.draft.durationMode = pick.auto ? 'auto' : 'manual';
      state.draft.duration = pick.auto ? clampLength(pick.duration) : saneDuration(pick.duration);
      state.lastLong = clampLength(pick.duration);
    }
  }
  syncBuildControls();
  renderQueue();
  updatePreview(true);
  requestAnimationFrame(loop);
}

boot().catch((err) => {
  console.error('[Renderer] boot failed', err);
  statusText.textContent = 'The studio failed to start: ' + (err && err.message ? err.message : 'unknown error');
});
