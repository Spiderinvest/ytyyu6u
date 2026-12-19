// project.js — Blitzstudios Episode 05: The King Sealed a Pit Full of Lions. At Dawn He Ran Back. (Daniel 6:22)
export const DEFAULT_PROJECT = {
  id: "blitzstudios-lion-pit",
  title: "The King Sealed a Pit Full of Lions. At Dawn He Ran Back.",
  series: "Blitzstudios",
  episode: "Episode 05",
  episodeShort: "EP 05",
  subtitle: "LION PIT",
  hookTag: "A NEW LAW. A SEALED PIT. ONE MAN INSIDE.",
  duration: 35.7,
  fps: 30,
  actors: [
    { id: 'daniel', name: 'DANIEL', role: 'THE PRISONER', score: '1', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'lions', name: 'LIONS', role: 'THE PIT', score: 'MANY', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 3.3, title: "The new law", caption: "THE KING MADE A NEW LAW. NO ONE PRAYS TO ANYONE BUT HIM.", leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 12.6, 'height': 6.6, 'angle': -0.16, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'crane'} },
    { id: 'b02', start: 3.3, end: 6.6, title: "Three times a day", caption: "DANIEL KEPT PRAYING AT HIS WINDOW, THREE TIMES A DAY.", leftAction: 'work', rightAction: 'cast', fx: '', camera: {'dist': 11.8, 'height': 3.0, 'angle': -0.26, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 6.6, end: 9.9, title: "They ran to the king", caption: "THE ENEMIES SAW HIM. THEY RAN TO THE KING.", leftAction: 'guard', rightAction: 'taunt', fx: '', camera: {'dist': 8.4, 'height': 2.6, 'angle': 0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'push'} },
    { id: 'b04', start: 9.9, end: 13.2, title: "Signed and sealed", caption: "THE KING SIGNED THE LAW. NOW HE COULD NOT TAKE IT BACK.", leftAction: 'guard', rightAction: 'cast', fx: '', camera: {'dist': 9.0, 'height': 3.2, 'angle': 0.34, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbit'} },
    { id: 'b05', start: 13.2, end: 16.5, title: "Into the pit", caption: "DANIEL WAS THROWN INTO THE LION PIT. A STONE SEALED THE DOOR.", leftAction: 'fall', rightAction: 'charge', fx: 'clash', camera: {'dist': 7.4, 'height': 1.6, 'angle': -0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'low'} },
    { id: 'b06', start: 16.5, end: 19.8, title: "A sleepless night", caption: "THE KING COULD NOT SLEEP. HE DID NOT EAT ALL NIGHT.", leftAction: 'work', rightAction: 'taunt', fx: '', camera: {'dist': 10.6, 'height': 3.8, 'angle': 0.4, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbitR'} },
    { id: 'b07', start: 19.8, end: 23.1, title: "At dawn he ran", caption: "AT DAWN HE RAN TO THE PIT AND CALLED DOWN TO DANIEL.", leftAction: 'ready', rightAction: 'cast', fx: '', camera: {'dist': 8.8, 'height': 2.8, 'angle': -0.2, 'targetX': 0.3, 'targetY': 2.2, 'targetZ': 0.2, 'fov': 46, 'move': 'track'} },
    { id: 'b08', start: 23.1, end: 26.4, title: "God sent his angel", caption: "DANIEL ANSWERED: MY GOD SENT HIS ANGEL AND SHUT THE LIONS' MOUTHS.", leftAction: 'victory', rightAction: 'fall', fx: 'spark', camera: {'dist': 7.2, 'height': 2.0, 'angle': 0.24, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'push'} },
    { id: 'b09', start: 26.4, end: 29.7, title: "Not a scratch", caption: "HE WAS LIFTED OUT WITHOUT A SCRATCH. THE LIONS NEVER TOUCHED HIM.", leftAction: 'victory', rightAction: 'guard', fx: '', camera: {'dist': 12.4, 'height': 4.4, 'angle': 0.06, 'targetX': 0, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
  ],
  reveal: {
    start: 29.7,
    story: "THE LION PIT",
    storyLine1: "",
    storyLine2: "",
    verseRef: "Daniel 6:22",
    verseText: "My God sent his angel, and he shut the mouths of the lions. Not one hair of my head was hurt.",
    gospel: ["God can shut the mouth of every danger that surrounds you.", "Jesus faced the pit for us and came out alive, so we can trust him."],
    question: "Would you have kept praying after the new law?",
    questionLine1: "WOULD YOU HAVE",
    questionLine2: "KEPT PRAYING?",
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
