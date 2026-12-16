// project.js — Blitzstudios Episode 03: Can You Beat Floor 500? You Can't. (Tower of Babel, Genesis 11:7)
export const DEFAULT_PROJECT = {
  id: 'blitzstudios-floor-500',
  title: "Can You Beat Floor 500? You Can't.",
  series: 'Blitzstudios',
  episode: 'Episode 03',
  episodeShort: 'EP 03',
  subtitle: 'FLOOR CLIMB',
  hookTag: 'ONE CLIMBER. 500 FLOORS. ONE WAY UP.',
  duration: 52.8,
  fps: 30,
  actors: [
    { id: 'you', name: 'YOU', role: 'THE CLIMBER', score: '1', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'floor500', name: 'FLOOR 500', role: 'THE TOWER', score: '500', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 3.8, title: 'The climb', caption: 'ONE CLIMBER. 500 FLOORS. ONE WAY UP.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 12.6, 'height': 6.6, 'angle': -0.16, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.1, 'fov': 44, 'move': 'crane'} },
    { id: 'b02', start: 3.8, end: 7.6, title: 'Floor 1', caption: 'FLOOR 1: THE GATE OPENS. EASY.', leftAction: 'ready', rightAction: 'guard', fx: '', camera: {'dist': 11.8, 'height': 3.0, 'angle': -0.26, 'targetX': 0.4, 'targetY': 1.9, 'targetZ': 0.2, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 7.6, end: 11.4, title: 'Every floor has a boss', caption: 'EVERY FLOOR HAS A BOSS. BEAT IT AND CLIMB.', leftAction: 'strike', rightAction: 'charge', fx: 'clash', camera: {'dist': 8.4, 'height': 2.6, 'angle': 0.3, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.2, 'fov': 46, 'move': 'push'} },
    { id: 'b04', start: 11.4, end: 15.2, title: 'Floor 100', caption: 'FLOOR 100: A WALL OF BRICKS AND A ROAR.', leftAction: 'block', rightAction: 'charge', fx: 'clash', camera: {'dist': 7.4, 'height': 2.2, 'angle': -0.34, 'targetX': 0.0, 'targetY': 2.0, 'targetZ': 0.2, 'fov': 46, 'move': 'orbit'} },
    { id: 'b05', start: 15.2, end: 19.0, title: 'Floor 250', caption: 'FLOOR 250: HALFWAY. THE STAIRS KEEP GOING UP.', leftAction: 'guard', rightAction: 'cast', fx: '', camera: {'dist': 11.2, 'height': 4.4, 'angle': 0.42, 'targetX': 0.2, 'targetY': 2.2, 'targetZ': 0.1, 'fov': 48, 'move': 'orbitR'} },
    { id: 'b06', start: 19.0, end: 22.8, title: 'Floor 400', caption: 'FLOOR 400: THE WHOLE TOWER STARTS TO SHAKE.', leftAction: 'ready', rightAction: 'cast', fx: 'spark', camera: {'dist': 7.0, 'height': 2.2, 'angle': 0.3, 'targetX': 1.2, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 46, 'move': 'crash'} },
    { id: 'b07', start: 22.8, end: 26.6, title: 'Floor 499', caption: 'FLOOR 499: ONE MORE DOOR. ONE MORE BOSS.', leftAction: 'strike', rightAction: 'taunt', fx: 'clash', camera: {'dist': 6.8, 'height': 2.0, 'angle': 0.32, 'targetX': -1.6, 'targetY': 1.8, 'targetZ': 0.3, 'fov': 46, 'move': 'track'} },
    { id: 'b08', start: 26.6, end: 30.6, title: 'Floor 500', caption: 'FLOOR 500: NO BOSS. JUST A VOICE ABOVE YOU.', leftAction: 'ready', rightAction: 'cast', fx: '', camera: {'dist': 5.8, 'height': 1.15, 'angle': -0.2, 'targetX': -1.8, 'targetY': 2.3, 'targetZ': 0.35, 'fov': 52, 'move': 'low'} },
    { id: 'b09', start: 30.6, end: 34.6, title: 'Let us go down', caption: "'LET US GO DOWN. CONFUSE THEIR LANGUAGE.'", leftAction: 'cast', rightAction: 'cast', fx: 'spark', camera: {'dist': 5.9, 'height': 2.4, 'angle': 0.34, 'targetX': -1.5, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 44, 'move': 'push'} },
    { id: 'b10', start: 34.6, end: 38.6, title: 'Every word came out wrong', caption: 'EVERY WORD CAME OUT WRONG. NOBODY UNDERSTOOD.', leftAction: 'work', rightAction: 'taunt', fx: '', camera: {'dist': 9.8, 'height': 3.4, 'angle': -0.3, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbit'} },
    { id: 'b11', start: 38.6, end: 42.6, title: 'One more floor', caption: 'THE CREW COULD NOT BUILD ONE MORE FLOOR.', leftAction: 'guard', rightAction: 'fall', fx: '', camera: {'dist': 12.9, 'height': 4.4, 'angle': 0.06, 'targetX': -0.5, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
    { id: 'b12', start: 42.6, end: 46.4, title: 'Never the top', caption: 'FLOOR 500 WAS NEVER THE TOP.', leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 12.4, 'height': 5.4, 'angle': -0.12, 'targetX': 0, 'targetY': 2.2, 'targetZ': 0.1, 'fov': 46, 'move': 'crane'} },
  ],
  reveal: {
    start: 46.4,
    story: 'The Tower of Babel',
    storyLine1: 'The Tower',
    storyLine2: 'of Babel',
    verseRef: 'Genesis 11:7',
    verseText: 'Come, let us go down and confuse their language so they will not understand each other.',
    gospel: '',
    question: 'Would you have kept climbing?',
    questionLine1: 'Would you have',
    questionLine2: 'kept climbing?',
    payoff: 'They built up. God came down.',
  },
  captionStyle: 'broadcast',
  music: { intensity: 0.86 },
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
  const revealStart = Math.max(lastEnd, Number(p.reveal?.start ?? Math.max(lastEnd, 46)));
  out.reveal = { ...base.reveal, ...(p.reveal || {}), start: revealStart };
  out.duration = Math.max(Number(p.duration) || 0, revealStart + 6.0, lastEnd + 1);
  out.fps = 30;
  return out;
}
