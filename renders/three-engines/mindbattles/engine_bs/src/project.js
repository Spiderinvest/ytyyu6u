// project.js — Blitzstudios Episode 04: Can You Survive the Furnace? You Can't. (Daniel 3:25)
export const DEFAULT_PROJECT = {
  id: 'blitzstudios-furnace',
  title: "Can You Survive the Furnace? You Can't.",
  series: 'Blitzstudios',
  episode: 'Episode 04',
  episodeShort: 'EP 04',
  subtitle: 'FURNACE',
  hookTag: 'THREE MEN. ONE FURNACE. ONE KING SAID BOW.',
  duration: 48.2,
  fps: 30,
  actors: [
    { id: 'you', name: 'YOU', role: 'THE FAITHFUL', score: '3', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'furnace', name: 'FURNACE', role: 'THE FLAME', score: '7X', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 3.8, title: 'The choice', caption: 'THREE MEN. ONE FURNACE. ONE KING SAID BOW.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 12.6, 'height': 6.6, 'angle': -0.16, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.1, 'fov': 44, 'move': 'crane'} },
    { id: 'b02', start: 3.8, end: 7.6, title: 'The golden statue', caption: 'THE KING BUILT A STATUE OF GOLD. IT WAS HUGE.', leftAction: 'ready', rightAction: 'cast', fx: '', camera: {'dist': 11.8, 'height': 3.0, 'angle': -0.26, 'targetX': 0.4, 'targetY': 1.9, 'targetZ': 0.2, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 7.6, end: 11.4, title: 'Everyone bowed', caption: 'THE MUSIC PLAYED. EVERYONE BOWED. THREE MEN STOOD.', leftAction: 'guard', rightAction: 'taunt', fx: '', camera: {'dist': 8.4, 'height': 2.6, 'angle': 0.3, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.2, 'fov': 46, 'move': 'push'} },
    { id: 'b04', start: 11.4, end: 15.2, title: 'One more chance', caption: 'ONE MORE CHANCE. BOW, OR BURN. THEY WOULD NOT BOW.', leftAction: 'block', rightAction: 'charge', fx: 'clash', camera: {'dist': 7.4, 'height': 2.2, 'angle': -0.34, 'targetX': 0.0, 'targetY': 2.0, 'targetZ': 0.2, 'fov': 46, 'move': 'orbit'} },
    { id: 'b05', start: 15.2, end: 19.0, title: 'Even if not', caption: 'OUR GOD CAN SAVE US. EVEN IF NOT, WE WILL NOT BOW.', leftAction: 'ready', rightAction: 'cast', fx: '', camera: {'dist': 11.2, 'height': 4.4, 'angle': 0.42, 'targetX': 0.2, 'targetY': 2.2, 'targetZ': 0.1, 'fov': 48, 'move': 'orbitR'} },
    { id: 'b06', start: 19.0, end: 22.8, title: 'Seven times hotter', caption: 'THE KING LOST IT. SEVEN TIMES HOTTER. THE FLAMES ROARED.', leftAction: 'strike', rightAction: 'charge', fx: 'clash', camera: {'dist': 7.0, 'height': 2.2, 'angle': 0.3, 'targetX': 1.2, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 46, 'move': 'crash'} },
    { id: 'b07', start: 22.8, end: 26.6, title: 'The guards', caption: 'THE FLAMES WERE SO HOT THEY KILLED THE GUARDS.', leftAction: 'block', rightAction: 'cast', fx: 'fire', camera: {'dist': 6.8, 'height': 2.0, 'angle': 0.32, 'targetX': -1.6, 'targetY': 1.8, 'targetZ': 0.3, 'fov': 46, 'move': 'track'} },
    { id: 'b08', start: 26.6, end: 30.4, title: 'Into the fire', caption: 'THREE MEN FELL INTO THE FIRE, TIED UP.', leftAction: 'guard', rightAction: 'taunt', fx: 'fire', camera: {'dist': 5.8, 'height': 1.15, 'angle': -0.2, 'targetX': -1.8, 'targetY': 2.3, 'targetZ': 0.35, 'fov': 52, 'move': 'low'} },
    { id: 'b09', start: 30.4, end: 34.2, title: 'Four men', caption: 'THE KING LOOKED IN. HE COUNTED FOUR MEN IN THE FIRE.', leftAction: 'ready', rightAction: 'cast', fx: 'fire', camera: {'dist': 5.9, 'height': 2.4, 'angle': 0.34, 'targetX': -1.5, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 44, 'move': 'push'} },
    { id: 'b10', start: 34.2, end: 38.0, title: 'Unharmed', caption: 'NO ROPES. NO BURN SMELL. NOT ONE HAIR SINGED.', leftAction: 'guard', rightAction: 'taunt', fx: '', camera: {'dist': 9.8, 'height': 3.4, 'angle': -0.3, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbit'} },
    { id: 'b11', start: 38.0, end: 41.8, title: 'Called out', caption: 'THE KING CALLED THEM OUT. THEN HE BLESSED THEIR GOD.', leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 12.9, 'height': 4.4, 'angle': 0.06, 'targetX': -0.5, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
  ],
  reveal: {
    start: 41.8,
    story: '',
    storyLine1: '',
    storyLine2: '',
    verseRef: 'Daniel 3:25',
    verseText: 'He said, “Look! I see four men walking around in the fire, unbound and unharmed, and the fourth looks like a son of the gods.”',
    gospel: '',
    question: 'Would you bow or walk into the fire?',
    questionLine1: 'Would you bow',
    questionLine2: 'or walk into the fire?',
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
