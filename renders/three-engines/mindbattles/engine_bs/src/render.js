// render.js — deterministic headless API for the cloud render pipeline.
import { DEFAULT_PROJECT, normalizeProject } from './project.js';
import { createShow } from './engine.js';
import { openMp4Writer } from './mp4.js';
import { renderBattleAudio, audioBufferToWav } from './audio.js';

const FPS = 30;
const params = new URLSearchParams(location.search);
const project = normalizeProject(DEFAULT_PROJECT);
if (params.get('title')) project.title = params.get('title');
const canvas = document.getElementById('out');
const sleepShort = () => new Promise((r) => setTimeout(r, 0));

const MB = {
  fps: FPS,
  project,
  ready: false,
  failed: null,
  progress: 0,
  done: false,
  err: null,
  blob: null,
  audioBlob: null,
  show: null,

  renderFrame(frameIndex) {
    const t = Number(frameIndex) / FPS;
    MB.show.draw(t);
    return true;
  },
  frameDataURL() {
    return canvas.toDataURL('image/png');
  },
  async init() {
    if (!MB.show) MB.show = createShow(project, { canvas });
    return true;
  },
  async renderSegment(startFrame, endFrame, withAudio = false) {
    try {
      if (!MB.show) await MB.init();
      const n = endFrame - startFrame;
      const segDur = n / FPS;
      let audioBuffer = null;
      if (withAudio) audioBuffer = await renderBattleAudio({ ...project, duration: segDur });
      const writer = await openMp4Writer({ width: 1080, height: 1920, fps: FPS, duration: segDur, audioBuffer });
      MB.progress = 0;
      for (let j = 0; j < n; j++) {
        MB.show.draw((startFrame + j) / FPS);
        await writer.addFrame(j, canvas);
        MB.progress = j + 1;
        if ((j & 3) === 3) await sleepShort();
      }
      const blob = await writer.finish();
      MB.blob = blob;
      MB.done = true;
      return blob.size;
    } catch (err) {
      MB.err = err && err.message ? err.message : String(err);
      throw err;
    }
  },
  async renderAudio() {
    try {
      const buf = await renderBattleAudio(project);
      MB.audioBlob = audioBufferToWav(buf);
      return MB.audioBlob.size;
    } catch (err) {
      MB.err = err && err.message ? err.message : String(err);
      throw err;
    }
  },
};

window.MB = MB;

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
    await MB.init();
    MB.ready = true;
  } catch (err) {
    MB.failed = err && err.message ? err.message : String(err);
  }
})();
