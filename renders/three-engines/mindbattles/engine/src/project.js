// project.js — Mind Battles Episode 03: 300 vs 135,000 (Gideon and the Midianites, Judges 7)
export const DEFAULT_PROJECT = {
  id: 'mindbattles-ep-03',
  title: '300 vs 135,000: They Won With Jars and Trumpets',
  series: 'Mind Battles',
  episode: 'Episode 03',
  episodeShort: 'EP 03',
  subtitle: 'ARENA STORY',
  hookTag: '300 MEN. 135,000 ENEMIES. ONE NIGHT.',
  duration: 46.4,
  fps: 30,
  actors: [
    { id: 'gideon', name: 'GIDEON', role: 'THE 300', score: '300', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'midian', name: 'MIDIAN', role: 'THE CAMP', score: '135K', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 4.0, title: 'Too many', caption: '32,000 MEN SHOWED UP. GOD SAID: TOO MANY.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 12.6, 'height': 6.6, 'angle': -0.16, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.1, 'fov': 44, 'move': 'crane'} },
    { id: 'b02', start: 4.0, end: 8.0, title: 'Too many', caption: '22,000 WENT HOME SCARED. 10,000 STAYED.', leftAction: 'work', rightAction: 'guard', fx: '', camera: {'dist': 11.8, 'height': 3.0, 'angle': -0.26, 'targetX': 0.4, 'targetY': 1.9, 'targetZ': 0.2, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 8.0, end: 12.0, title: 'The water test', caption: 'GOD SAID: STILL TOO MANY. WATCH THEM DRINK.', leftAction: 'ready', rightAction: 'cast', fx: '', camera: {'dist': 8.4, 'height': 2.6, 'angle': 0.3, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.2, 'fov': 46, 'move': 'push'} },
    { id: 'b04', start: 12.0, end: 16.0, title: 'The 300', caption: 'ONLY 300 LAPPED THE WATER LIKE DOGS. KEEP THEM.', leftAction: 'guard', rightAction: 'taunt', fx: '', camera: {'dist': 7.4, 'height': 2.2, 'angle': -0.34, 'targetX': 0.0, 'targetY': 2.0, 'targetZ': 0.2, 'fov': 46, 'move': 'orbit'} },
    { id: 'b05', start: 16.0, end: 20.0, title: 'The dream', caption: 'THAT NIGHT, AN ENEMY SOLDIER TOLD HIS DREAM.', leftAction: 'ready', rightAction: 'work', fx: '', camera: {'dist': 11.2, 'height': 4.4, 'angle': 0.42, 'targetX': 0.2, 'targetY': 2.2, 'targetZ': 0.1, 'fov': 48, 'move': 'orbitR'} },
    { id: 'b06', start: 20.0, end: 24.0, title: 'The bread and the tent', caption: 'A LOAF OF BREAD HIT THE CAMP. THE TENT FELL.', leftAction: 'cast', rightAction: 'block', fx: 'spark', camera: {'dist': 7.0, 'height': 2.2, 'angle': 0.3, 'targetX': 1.2, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 46, 'move': 'crash'} },
    { id: 'b07', start: 24.0, end: 28.0, title: 'The plan', caption: 'GIDEON WORSHIPPED. HE GAVE EVERY MAN A TRUMPET AND A JAR.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 6.8, 'height': 2.0, 'angle': 0.32, 'targetX': -1.6, 'targetY': 1.8, 'targetZ': 0.3, 'fov': 46, 'move': 'track'} },
    { id: 'b08', start: 28.0, end: 32.0, title: 'Midnight', caption: 'MIDNIGHT: 300 TORCHES BLAZED. 300 TRUMPETS BLEW.', leftAction: 'strike', rightAction: 'charge', fx: 'clash', camera: {'dist': 5.8, 'height': 1.15, 'angle': -0.2, 'targetX': -1.8, 'targetY': 2.3, 'targetZ': 0.35, 'fov': 52, 'move': 'low'} },
    { id: 'b09', start: 32.0, end: 36.0, title: 'They turned on each other', caption: 'IN THE DARK, THEY TURNED ON EACH OTHER WITH THEIR SWORDS.', leftAction: 'victory', rightAction: 'fall', fx: 'fire', camera: {'dist': 5.9, 'height': 2.4, 'angle': 0.34, 'targetX': -1.5, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 44, 'move': 'push'} },
    { id: 'b10', start: 36.0, end: 40.0, title: 'Not the numbers', caption: '300 WON. NOT BY STRENGTH. BY THE LORD.', leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 12.9, 'height': 4.4, 'angle': 0.06, 'targetX': -0.5, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
  ],
  reveal: {
    start: 40.0,
    story: '',
    storyLine1: '',
    storyLine2: '',
    verseRef: 'Judges 7:22',
    verseText: 'When the three hundred trumpets sounded, the Lord caused the men throughout the camp to turn on each other with their swords.',
    gospel: '',
    question: 'Would you have stayed with the 300?',
    questionLine1: 'Would you have stayed',
    questionLine2: 'with the 300?',
    payoff: '',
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
