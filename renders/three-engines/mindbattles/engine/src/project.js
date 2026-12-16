// project.js — Mind Battles Episode 02: 1 vs 185,000 (Hezekiah and the Assyrian army).
export const DEFAULT_PROJECT = {
  id: 'mindbattles-ep-02',
  title: '1 vs 185,000: He Went to Sleep and Won',
  series: 'Mind Battles',
  episode: 'Episode 02',
  episodeShort: 'EP 02',
  subtitle: 'ARENA STORY',
  hookTag: 'ONE KING. ONE CITY. ONE NIGHT.',
  duration: 52,
  fps: 30,
  actors: [
    { id: 'hez', name: 'HEZEKIAH', role: 'THE ONE', score: '1', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'assyria', name: 'ASSYRIA', role: 'THE MANY', score: '185K', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 3.6, title: 'The challenge', caption: '185,000 SOLDIERS. ONE KING. ONE CITY.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 12.6, 'height': 6.6, 'angle': -0.16, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.1, 'fov': 44, 'move': 'crane'} },
    { id: 'b02', start: 3.6, end: 7.8, title: 'The army arrives', caption: 'THE ASSYRIAN ARMY CAME TO JERUSALEM.', leftAction: 'guard', rightAction: 'charge', fx: '', camera: {'dist': 11.8, 'height': 3.0, 'angle': -0.26, 'targetX': 0.4, 'targetY': 1.9, 'targetZ': 0.2, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 7.8, end: 12.0, title: 'The message', caption: "THEIR MESSAGE: 'NO GOD CAN SAVE YOU FROM OUR KING.'", leftAction: 'ready', rightAction: 'cast', fx: '', camera: {'dist': 7.6, 'height': 2.6, 'angle': 0.36, 'targetX': 1.2, 'targetY': 2.2, 'targetZ': 0.2, 'fov': 46, 'move': 'orbit'} },
    { id: 'b04', start: 12.0, end: 15.8, title: 'The letter', caption: 'HEZEKIAH READ THE LETTER. THEN HE WALKED INTO THE TEMPLE.', leftAction: 'work', rightAction: 'taunt', fx: '', camera: {'dist': 6.6, 'height': 2.0, 'angle': 0.32, 'targetX': -2.0, 'targetY': 1.5, 'targetZ': 0.3, 'fov': 46, 'move': 'track'} },
    { id: 'b05', start: 15.8, end: 19.8, title: 'Spread it out', caption: 'HE SPREAD IT OUT IN FRONT OF GOD AND PRAYED.', leftAction: 'cast', rightAction: 'taunt', fx: 'spark', camera: {'dist': 5.6, 'height': 1.15, 'angle': -0.2, 'targetX': -2.0, 'targetY': 2.25, 'targetZ': 0.35, 'fov': 52, 'move': 'push'} },
    { id: 'b06', start: 19.8, end: 23.4, title: 'One prayer', caption: "'SAVE US, SO EVERY KINGDOM WILL KNOW YOU.'", leftAction: 'cast', rightAction: 'charge', fx: '', camera: {'dist': 5.9, 'height': 2.4, 'angle': 0.34, 'targetX': -1.7, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 44, 'move': 'push'} },
    { id: 'b07', start: 23.4, end: 27.0, title: 'The city sleeps', caption: 'THAT NIGHT, THE WHOLE CITY WENT TO SLEEP.', leftAction: 'guard', rightAction: 'charge', fx: '', camera: {'dist': 12.0, 'height': 4.6, 'angle': 0.1, 'targetX': 0, 'targetY': 2.2, 'targetZ': 0.1, 'fov': 48, 'move': 'wide'} },
    { id: 'b08', start: 27.0, end: 30.8, title: 'One angel', caption: 'ONE ANGEL WENT INTO THE ENEMY CAMP.', leftAction: 'ready', rightAction: 'taunt', fx: 'spark', camera: {'dist': 6.8, 'height': 2.2, 'angle': 0.3, 'targetX': 1.4, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 46, 'move': 'crash'} },
    { id: 'b09', start: 30.8, end: 34.8, title: 'Morning', caption: 'BY MORNING, 185,000 SOLDIERS DID NOT WAKE UP.', leftAction: 'guard', rightAction: 'fall', fx: '', camera: {'dist': 12.9, 'height': 4.4, 'angle': 0.06, 'targetX': -0.5, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
    { id: 'b10', start: 34.8, end: 38.4, title: 'No sword', caption: "HEZEKIAH'S ARMY NEVER RAISED A SWORD.", leftAction: 'ready', rightAction: 'fall', fx: '', camera: {'dist': 11.0, 'height': 4.7, 'angle': 0.46, 'targetX': 0.3, 'targetY': 2.1, 'targetZ': 0.1, 'fov': 48, 'move': 'orbitR'} },
    { id: 'b11', start: 38.4, end: 42.2, title: 'The king goes home', caption: 'THE ASSYRIAN KING WENT HOME AND NEVER CAME BACK.', leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 9.6, 'height': 3.4, 'angle': -0.3, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbit'} },
    { id: 'b12', start: 42.2, end: 46.0, title: 'Saved while asleep', caption: 'THE CITY WAS SAVED WHILE IT SLEPT.', leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 12.4, 'height': 5.4, 'angle': -0.12, 'targetX': 0, 'targetY': 2.2, 'targetZ': 0.1, 'fov': 46, 'move': 'crane'} },
  ],
  reveal: {
    start: 46.0,
    story: 'Hezekiah and the Assyrian Army',
    storyLine1: 'Hezekiah and',
    storyLine2: '185,000 Soldiers',
    verseRef: '2 Kings 19:35',
    verseText: 'That night the angel of the Lord went out and put to death a hundred and eighty-five thousand in the Assyrian camp.',
    gospel: 'We all stand guilty before a holy God, and none of our effort can pay that debt. Jesus took the judgment we deserved, died in our place, and rose again, so everyone who trusts in him is saved.',
    question: 'Who fought that battle?',
    questionLine1: 'Who fought',
    questionLine2: 'that battle?',
    payoff: 'Nobody raised a sword. God won.',
  },
  captionStyle: 'broadcast',
  music: { intensity: 0.84 },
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
