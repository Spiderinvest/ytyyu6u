// model-library.js — checks the model library before a render.
//  1. repo library (engine-models/repo-library.js): models saved for this engine.
//  2. browser library (localStorage): models built in an earlier render on this device.
//  3. missing: build the model from the engine's parts with authors.js, save it in the
//     browser library and log exactly which models were built.
import { REPO_LIBRARY } from './repo-library.js';
import { authorSpec } from './authors.js';
import { modelNote } from './story-plan.js';

const STORAGE_KEY = 'renderer-model-library-v1';

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

function saveLocal(lib) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lib));
  } catch {}
}

let localCache = null;
function localLib() {
  if (!localCache) localCache = loadLocal();
  return localCache;
}

function repoEntry(engineId, id) {
  return REPO_LIBRARY?.[engineId]?.[id] || null;
}

/**
 * Make sure every model id exists for this engine. Built models are saved in the browser
 * model library and logged; repo models are reused and logged as reused.
 * Returns { specs: {id: spec}, built: [id], reused: [id], fromRepo: [id] }.
 */
export function ensureModels(engineId, ids) {
  const specs = {};
  const built = [];
  const reused = [];
  const fromRepo = [];
  const lib = localLib();
  let dirty = false;
  for (const id of ids) {
    let spec = repoEntry(engineId, id);
    if (spec) {
      fromRepo.push(id);
      reused.push(id);
      specs[id] = spec;
      continue;
    }
    let entry = lib?.[engineId]?.[id];
    if (entry && Array.isArray(entry.parts) && entry.parts.length) {
      reused.push(id);
      specs[id] = entry;
      console.log(`[Renderer][Models] ${engineId}: reused "${id}" from browser model library (${entry.parts.length} engine parts)`);
      continue;
    }
    spec = authorSpec(id, engineId);
    (lib[engineId] ??= {})[id] = spec;
    dirty = true;
    built.push(id);
    specs[id] = spec;
    console.log(`[Renderer][Models] ${engineId}: BUILT NEW MODEL "${id}" (${spec.label}) from ${spec.parts.length} engine parts — saved to model library`);
  }
  if (dirty) {
    localCache = lib;
    saveLocal(lib);
  }
  if (fromRepo.length) console.log(`[Renderer][Models] ${engineId}: reused from repo model library: ${fromRepo.join(', ')}`);
  const report = { engineId, specs, built, reused, fromRepo };
  try {
    window.__rendererModels = { ...(window.__rendererModels || {}), last: report };
  } catch {}
  return report;
}

export function getModelSpec(engineId, id) {
  const spec = repoEntry(engineId, id) || localLib()?.[engineId]?.[id];
  if (spec && Array.isArray(spec.parts) && spec.parts.length) return spec;
  const r = ensureModels(engineId, [id]);
  return r.specs[id];
}

export function storedLocalLibrary() {
  return loadLocal();
}

export function modelSummary(engineId, ids) {
  const s = new Set(ids);
  const repo = ids.filter((id) => repoEntry(engineId, id));
  const local = ids.filter((id) => !repoEntry(engineId, id) && localLib()?.[engineId]?.[id]);
  const missing = ids.filter((id) => !repoEntry(engineId, id) && !localLib()?.[engineId]?.[id]);
  return { repo, local, missing };
}

export function describeIds(ids) {
  return ids.map((id) => modelNote(id)).join(', ');
}
