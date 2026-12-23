// project.js — the Mind Battles episode format, default Episode 01 project and normalization.
export const DEFAULT_PROJECT = {
  id: 'mindbattles-ep-05',
  title: '1 vs 7: I Looked Into the Fight Where Nobody Threw a Punch',
  series: 'Mind Battles',
  episode: 'Episode 05',
  episodeShort: 'EP 05',
  subtitle: 'ONE VS SEVEN',
  hookTag: 'SEVEN CHARGED. ONE NEVER SWUNG.',
  duration: 49.6,
  fps: 30,
  actors: [
    { id: 'quiet', name: 'THE QUIET ONE', role: 'THE ONE', score: '1', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'seven', name: 'THE SEVEN', role: 'THE SEVEN', score: '7', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 4.2, title: 'The question', caption: 'I LOOKED INTO A FIGHT WHERE ONE FIGHTER NEVER THREW A PUNCH.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: { dist: 12.6, height: 6.6, angle: -0.16, targetX: 0, targetY: 2.0, targetZ: 0.1, fov: 44, move: 'crane' } },
    { id: 'b02', start: 4.2, end: 8.6, title: 'The odds', caption: 'SEVEN FIGHTERS. ONE OF HIM. SEVEN TO ONE.', leftAction: 'guard', rightAction: 'taunt', fx: '', camera: { dist: 13.2, height: 5.0, angle: -0.34, targetX: 0.2, targetY: 2.6, targetZ: 0.0, fov: 46, move: 'orbit' } },
    { id: 'b03', start: 8.6, end: 12.6, title: 'The charge', caption: 'I WATCHED THE REPLAY. THE SEVEN CHARGED AT ONCE.', leftAction: 'block', rightAction: 'charge', fx: 'clash', camera: { dist: 11.8, height: 3.4, angle: 0.04, targetX: 0, targetY: 1.9, targetZ: 0.15, fov: 46, move: 'track' } },
    { id: 'b04', start: 12.6, end: 16.6, title: 'The first swing', caption: 'THE FIRST ONE SWUNG WIDE. HE JUST LEANED BACK.', leftAction: 'dodge', rightAction: 'strike', fx: 'clash', camera: { dist: 7.4, height: 2.4, angle: 0.38, targetX: 1.0, targetY: 2.2, targetZ: 0.1, fov: 46, move: 'push' } },
    { id: 'b05', start: 16.6, end: 20.6, title: 'The block', caption: 'THE SECOND ONE SWUNG HARDER. HE BLOCKED IT WITH ONE ARM.', leftAction: 'block', rightAction: 'strike', fx: 'clash', camera: { dist: 8.6, height: 2.2, angle: 0.08, targetX: -0.45, targetY: 1.9, targetZ: 0.25, fov: 46, move: 'crash' } },
    { id: 'b06', start: 20.6, end: 24.6, title: 'Minute three', caption: 'BY MINUTE THREE, THE SEVEN WERE SWINGING AT EACH OTHER.', leftAction: 'dodge', rightAction: 'charge', fx: 'clash', camera: { dist: 11.6, height: 2.6, angle: -0.22, targetX: -0.3, targetY: 1.8, targetZ: 0.2, fov: 48, move: 'sweep' } },
    { id: 'b07', start: 24.6, end: 28.6, title: 'The scoreboard', caption: 'I CHECKED THE SCOREBOARD. ZERO PUNCHES FROM THE QUIET ONE.', leftAction: 'guard', rightAction: 'charge', fx: '', camera: { dist: 6.2, height: 2.3, angle: 0.3, targetX: -1.6, targetY: 2.0, targetZ: 0.25, fov: 44, move: 'push' } },
    { id: 'b08', start: 28.6, end: 32.6, title: 'Minute six', caption: 'BY MINUTE SIX, FOUR OF THE SEVEN WERE ON THE FLOOR.', leftAction: 'ready', rightAction: 'fall', fx: 'clash', camera: { dist: 12.4, height: 4.2, angle: 0.1, targetX: -0.2, targetY: 2.2, targetZ: 0.1, fov: 48, move: 'wide' } },
    { id: 'b09', start: 32.6, end: 36.6, title: 'The step aside', caption: 'ONE OF THEM CHARGED. THE QUIET ONE STEPPED ASIDE.', leftAction: 'dodge', rightAction: 'charge', fx: '', camera: { dist: 10.4, height: 2.5, angle: -0.18, targetX: 0.2, targetY: 1.9, targetZ: 0.15, fov: 47, move: 'track' } },
    { id: 'b10', start: 36.6, end: 40.0, title: 'The last one', caption: 'THE LAST ONE RAN STRAIGHT PAST HIM AND FELL.', leftAction: 'victory', rightAction: 'fall', fx: 'spark', camera: { dist: 12.2, height: 3.6, angle: 0.2, targetX: 0.1, targetY: 2.2, targetZ: 0.1, fov: 50, move: 'orbitR' } },
    { id: 'b11', start: 40.0, end: 43.6, title: 'The finding', caption: 'THE FINDING: ZERO PUNCHES. SEVEN ON THE FLOOR.', leftAction: 'victory', rightAction: 'fall', fx: 'spark', camera: { dist: 10.8, height: 3.0, angle: -0.28, targetX: 0.2, targetY: 2.0, targetZ: 0.15, fov: 46, move: 'orbit' } },
  ],
  reveal: {
    start: 43.6,
    story: 'THE FINDING',
    storyLine1: '',
    storyLine2: '',
    verseRef: 'ZERO PUNCHES',
    verseText: 'Seven charged. One stepped aside. Seven fell.',
    gospel: ['I looked into it. He won without throwing a single punch.', 'The fastest way out was to let them swing first.'],
    question: 'Would you throw the first punch?',
    questionLine1: 'WOULD YOU THROW',
    questionLine2: 'THE FIRST PUNCH?',
    payoff: 'Zero punches. Seven on the floor.',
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
  const revealStart = Math.max(lastEnd, Number(p.reveal?.start ?? Math.max(lastEnd, 52)));
  out.reveal = { ...base.reveal, ...(p.reveal || {}), start: revealStart };
  const revealLen = 6.0;
  out.duration = Math.max(Number(p.duration) || 0, revealStart + revealLen, lastEnd + 1);
  out.fps = 30;
  return out;
}
