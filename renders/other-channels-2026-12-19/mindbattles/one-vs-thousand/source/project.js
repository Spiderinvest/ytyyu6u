// project.js — Mind Battles Episode 04: One Man. One Jawbone. A Thousand Enemies. (Judges 15:15)
export const DEFAULT_PROJECT = {
  id: "mindbattles-one-vs-thousand",
  title: "One Man. One Jawbone. A Thousand Enemies.",
  series: "Mind Battles",
  episode: "Episode 04",
  episodeShort: "EP 04",
  subtitle: "ONE VS A THOUSAND",
  hookTag: "ONE MAN. A THOUSAND ENEMIES. NO SWORD.",
  duration: 46.0,
  fps: 30,
  actors: [
    { id: 'samson', name: 'SAMSON', role: 'THE ONE', score: '1', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'army', name: 'PHILISTINES', role: 'THE ARMY', score: '1000', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 4.0, title: "One man, a thousand enemies", caption: "ONE MAN. A THOUSAND ENEMIES. NO SWORD.", leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 12.6, 'height': 6.6, 'angle': -0.16, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'crane'} },
    { id: 'b02', start: 4.0, end: 8.0, title: "The army came up", caption: "AN ARMY CAME UP AGAINST HIM. THEY HAD A THOUSAND MEN.", leftAction: 'guard', rightAction: 'charge', fx: '', camera: {'dist': 11.8, 'height': 3.0, 'angle': -0.26, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 8.0, end: 12.0, title: "No weapon", caption: "SAMSON HAD NO WEAPON. ONLY ONE FRESH JAWBONE OF A DONKEY.", leftAction: 'work', rightAction: 'taunt', fx: '', camera: {'dist': 8.4, 'height': 2.6, 'angle': 0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'push'} },
    { id: 'b04', start: 12.0, end: 16.0, title: "He picked it up", caption: "HE PICKED IT UP AND WALKED DOWN THE HILL.", leftAction: 'ready', rightAction: 'guard', fx: '', camera: {'dist': 9.0, 'height': 3.2, 'angle': 0.34, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbit'} },
    { id: 'b05', start: 16.0, end: 20.0, title: "They surrounded him", caption: "THEY SURROUNDED HIM AND CAME IN SHOUTING.", leftAction: 'guard', rightAction: 'charge', fx: 'clash', camera: {'dist': 7.4, 'height': 1.6, 'angle': -0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'low'} },
    { id: 'b06', start: 20.0, end: 24.0, title: "He struck them", caption: "HE STRUCK THEM. ONCE, TWICE, AGAIN.", leftAction: 'strike', rightAction: 'fall', fx: 'clash', camera: {'dist': 7.8, 'height': 2.2, 'angle': 0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'crash'} },
    { id: 'b07', start: 24.0, end: 28.0, title: "A thousand fell", caption: "A THOUSAND MEN FELL. ONE MAN WAS LEFT STANDING.", leftAction: 'strike', rightAction: 'fall', fx: 'spark', camera: {'dist': 8.4, 'height': 2.6, 'angle': -0.24, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'push'} },
    { id: 'b08', start: 28.0, end: 32.0, title: "A heap of two heaps", caption: "HE SANG: WITH A JAWBONE I MADE A HEAP OF TWO HEAPS.", leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 11.2, 'height': 5.0, 'angle': 0.3, 'targetX': 0, 'targetY': 2.3, 'targetZ': 0.15, 'fov': 46, 'move': 'crane'} },
    { id: 'b09', start: 32.0, end: 36.0, title: "Twenty years", caption: "ISRAEL'S JUDGE LED THEM FOR TWENTY YEARS.", leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 12.8, 'height': 4.4, 'angle': 0.06, 'targetX': 0, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
    { id: 'b10', start: 36.0, end: 40.0, title: "One man. One jawbone.", caption: "ONE MAN. ONE JAWBONE. A THOUSAND DOWN.", leftAction: 'victory', rightAction: 'guard', fx: 'spark', camera: {'dist': 10.2, 'height': 3.2, 'angle': -0.3, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbitR'} },
  ],
  reveal: {
    start: 40.0,
    story: "THE JAWBONE IN HIS HAND",
    storyLine1: "",
    storyLine2: "",
    verseRef: "Judges 15:15",
    verseText: "Finding a fresh jawbone of a donkey, he grabbed it and struck down a thousand men.",
    gospel: ["God can use one person and one small thing to do what seems impossible.", "Jesus won the biggest battle alone, through his death and rising."],
    question: "Could one man really do that?",
    questionLine1: "COULD ONE MAN",
    questionLine2: "REALLY DO THAT?",
    payoff: '',
  },
  captionStyle: 'broadcast',
  music: { intensity: 0.9 },
};
export function cloneProject() {
  return JSON.parse(JSON.stringify(DEFAULT_PROJECT));
}

export function normalizeProject(input) {
  const p = input && typeof input === 'object' ? input : {};
  const base = cloneProject();
  const out = { ...base, ...p };
  out.actors = Array.isArray(p.actors) && p.actors.length >= 2 ? p.actors.slice(0, 4) : base.actors;
  out.beats = Array.isArray(p.beats) && p.beats.length
    ? p.beats
        .filter((b) => Number.isFinite(Number(b.start)) && Number.isFinite(Number(b.end)) && Number(b.end) > Number(b.start))
        .map((b, i) => ({
          id: b.id || `b${String(i + 1).padStart(2, '0')}`,
          start: Math.max(0, Number(b.start)),
          end: Math.max(0.2, Number(b.end)),
          title: String(b.title || `Beat ${i + 1}`).slice(0, 80),
          caption: String(b.caption || '').slice(0, 180),
          leftAction: String(b.leftAction || 'idle'),
          rightAction: String(b.rightAction || 'idle'),
          fx: String(b.fx || ''),
          camera: { dist: 9.6, height: 3.4, angle: 0, targetX: 0, targetY: 1.8, targetZ: 0.15, fov: 46, move: 'push', ...(b.camera || {}) },
        }))
        .sort((a, b) => a.start - b.start)
    : base.beats;
  const lastEnd = Math.max(...out.beats.map((b) => b.end));
  const revealStart = Math.max(lastEnd, Number(p.reveal?.start ?? Math.max(lastEnd, 41.8)));
  out.reveal = { ...base.reveal, ...(p.reveal || {}), start: revealStart };
  out.duration = Math.max(Number(p.duration) || 0, revealStart + 6.0, lastEnd + 1);
  out.fps = 30;
  return out;
}
