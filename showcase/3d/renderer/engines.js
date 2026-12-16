// engines.js — the engine picker for the Renderer.
//
// Only the two real engine sources are allowed here:
//  1. roblox-shorts: the Roblox Shorts Engine (the real lib/blocky engine files from the
//     "Roblox Story Channel Video Rendering" pack + the updated files in this repo).
//  2. lowpoly-videos: the real LOW-POLY-VIDEOS engine pack (kit.js + renderer.js, unchanged).
//
// Every channel offers these same two engines. Each render picks one engine and runs that
// engine's own code path (real world, real rigs/models, real camera/animation, real render).
// Missing story models are built from the engine's own parts by engine-models/ and saved in
// the model library (engine-models/repo-library.js).

import { CHANNELS } from './channels.js';
import { createRealRobloxScene } from './engines/real-roblox.js';
import { createRealLowPolyScene } from './engines/real-lowpoly.js';

const ENGINES = [
  {
    id: 'roblox-shorts',
    name: 'Roblox Shorts Engine',
    desc: 'Real Roblox engine: blocky Classic rigs, real world() sets, engine camera and renderShot().',
    kind: 'roblox-real',
    enginePath: 'engines/real/roblox/lib/blocky',
    music: { rootMul: 1, stepMul: 1.15, kickMul: 1.3, wave: 'square' },
  },
  {
    id: 'lowpoly-videos',
    name: 'Low-Poly Videos',
    desc: 'Real LOW-POLY-VIDEOS pack: low-poly kit scenes, GTAO/bloom renderer and BAYER dither.',
    kind: 'lowpoly-real',
    enginePath: 'engines/real/lowpoly/renderer.js',
    music: { rootMul: 1.19, stepMul: 1.1, kickMul: 1.2, wave: 'triangle' },
  },
];

export const ENGINE_SETS = Object.fromEntries(
  Object.keys(CHANNELS).map((id) => [id, ENGINES.map((e) => ({ ...e, music: { ...e.music } }))])
);

export function preloadEngineAssets() {
  return Promise.resolve();
}

export function getEngines(channelId) {
  return ENGINE_SETS[channelId] || [];
}

export function getEngine(channelId, engineId) {
  const list = getEngines(channelId);
  return list.find((e) => e.id === engineId) || null;
}

export function createEngineScene(channelId, engineId, seed, opts = {}) {
  const ch = CHANNELS[channelId];
  if (!ch) throw new Error(`Unknown channel: ${channelId}`);
  const engine = getEngine(channelId, engineId);
  if (!engine) throw new Error(`Unknown engine: ${engineId} (only Roblox Shorts Engine and Low-Poly Videos are allowed)`);
  const sceneOpts = { ...opts, channelId };
  const built = engine.kind === 'roblox-real'
    ? createRealRobloxScene({ engine, seed, opts: sceneOpts })
    : createRealLowPolyScene({ engine, seed, opts: sceneOpts });
  return {
    ...built,
    engine: engine.id,
    engineName: engine.name,
    engineDesc: engine.desc,
    realEnginePath: engine.enginePath,
    theme: ch.theme,
    exposure: ch.exposure ?? 1.12,
  };
}
