// story-plan.js — turns a story into an ordered shot list (one shot per story line, each
// with its scene and the models that scene needs) and into the model list for the render.
// Both real engine adapters read this plan, so every story line gets its own camera cut
// and the models needed by the story are built once and reused.

const RULES = [
  { scene: 'toilet-cashier', re: /toilet|cashier|fanum tax|highway/i, models: ['gas-station', 'walking-toilet'] },
  { scene: 'welcome-sign', re: /welcome to ohio|saw a sign|same sign|welcome sign|sign that said|exact same/i, models: ['welcome-sign'] },
  { scene: 'gas-station', re: /gas station|gas pump|abandoned|pumps?\b/i, models: ['gas-station'] },
  { scene: 'gate-mayor', re: /mayor|giant gate|\bgate\b|town border|\bborder\b|no exit|how did you get here/i, models: ['town-gate', 'car'] },
  { scene: 'car-gps', re: /\bgps\b|destination|navigation/i, models: ['gps', 'car'] },
  { scene: 'back-seat', re: /back seat|behind me|my (?:entire )?neighborhood|aura bill|leaned forward/i, models: ['car'] },
  { scene: 'dumpster', re: /dumpster|hiding|hides?\b/i, models: ['dumpster'] },
  { scene: 'finale', re: /would you|accept your fate|escaping this town|escape this town/i, models: [] },
  { scene: 'car-leave', re: /packed my bags|got in my car|\bdrove\b|driving|floored it|opposite direction|turned around/i, models: ['car', 'suitcase'] },
  { scene: 'town-neighbors', re: /neighbors?|every morning|skibidi/i, models: [] },
  { scene: 'forest', re: /forest|woods|shortcut|\bpark\b|trees?\b|garden/i, models: [] },
  { scene: 'town', re: /brainrot town|\btown\b|\bcity\b|street|neighborhood|square/i, models: [] },
  { scene: 'house', re: /house|home|room|\bdoor\b|inside|bedroom|kitchen/i, models: [] },
  { scene: 'road', re: /\broad\b|car\b|\bbus\b|drive|sign/i, models: ['car'] },
];

export const SCENES = RULES.map((r) => r.scene);

export function splitSentences(story) {
  const clean = String(story || '').trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const chunks = clean.match(/[^.!?…]+[.!?…]*/g) || [clean];
  const out = [];
  for (const raw of chunks) {
    const text = raw.trim();
    if (!text) continue;
    // split very long lines (more than 34 words) into two beats at a comma or " and " / " but "
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length > 34) {
      const m = text.match(/^(.{40,}?[.;])\s+(.+)$/);
      if (m) { out.push(m[1].trim()); out.push(m[2].trim()); continue; }
    }
    out.push(text);
  }
  return out;
}

export function sentenceWeight(text) {
  const words = String(text).split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
  const clauses = (String(text).match(/[,;:—–]/g) || []).length;
  return Math.max(0.4, words * 0.45 + 1.2 + clauses * 0.3);
}

export function pickScene(text, previous) {
  for (const rule of RULES) if (rule.re.test(text)) return rule;
  if (previous) {
    const prev = RULES.find((r) => r.scene === previous);
    if (prev) return prev;
  }
  const first = RULES.find((r) => r.scene === 'town');
  return first;
}

/**
 * Analyze a story for a render of `duration` seconds. Returns:
 *  sentences: [{ index, text, start, end, scene, models }]
 *  models:    all model ids the story needs (in order of first use)
 *  characters: rig characters the scenes use (mayor, neighbors, cashier)
 */
export function analyzeStory(story, duration) {
  const lines = splitSentences(story);
  const total = Number.isFinite(duration) && duration > 0 ? duration : 5;
  const weights = lines.map(sentenceWeight);
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const sentences = [];
  const models = [];
  const characters = [];
  let prev = null;
  let t = 0;
  lines.forEach((text, i) => {
    const rule = pickScene(text, prev);
    prev = rule.scene;
    const dur = i === lines.length - 1 ? total - t : (weights[i] / sum) * total;
    const start = t;
    const end = i === lines.length - 1 ? total : Math.min(total, t + dur);
    t = end;
    const chars = [];
    if (rule.scene === 'gate-mayor' || /mayor/i.test(text)) chars.push('mayor');
    if (rule.scene === 'town-neighbors' || /neighbors?/i.test(text)) chars.push('neighbors');
    if (rule.scene === 'back-seat' || /back seat|neighborhood/i.test(text)) chars.push('neighbors');
    if (rule.scene === 'toilet-cashier') chars.push('cashier');
    for (const m of rule.models) if (!models.includes(m)) models.push(m);
    for (const c of chars) if (!characters.includes(c)) characters.push(c);
    sentences.push({ index: i, text, start, end, duration: Math.max(0.2, end - start), scene: rule.scene, models: [...rule.models], characters: chars });
  });
  if (!sentences.length) {
    sentences.push({ index: 0, text: String(story || '').trim(), start: 0, end: total, duration: total, scene: 'town', models: [], characters: [] });
  }
  return { sentences, models, characters, duration: total, words: String(story || '').split(/\s+/).filter(Boolean).length };
}

export const MODEL_NOTES = {
  'welcome-sign': 'welcome sign (WELCOME TO OHIO)',
  suitcase: 'suitcase',
  'gas-station': 'abandoned gas station',
  'walking-toilet': 'giant walking toilet cashier',
  'town-gate': 'giant town gate (NO EXIT)',
  gps: 'GPS (DESTINATION: OHIO)',
  dumpster: 'dumpster',
  phone: 'phone',
};

export function modelNote(id) {
  return MODEL_NOTES[id] || id;
}
