// project.js — Mind Battles Episode 05: Two Men Climbed a Cliff. An Army Panicked. (1 Samuel 14:6)
export const DEFAULT_PROJECT = {
  id: "mindbattles-two-vs-twenty",
  title: "Two Men Climbed a Cliff. An Army Panicked.",
  series: "Mind Battles",
  episode: "Episode 05",
  episodeShort: "EP 05",
  subtitle: "TWO VS TWENTY",
  hookTag: "TWO MEN. TWENTY ENEMIES. ONE STEEP ROCK.",
  duration: 46.0,
  fps: 30,
  actors: [
    { id: 'jonathan', name: 'JONATHAN', role: 'THE ONE', score: '2', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'outpost', name: 'PHILISTINES', role: 'THE OUTPOST', score: '20', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 4.0, title: "Two men, twenty enemies", caption: "TWO MEN. TWENTY ENEMIES. ONE STEEP ROCK.", leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 12.6, 'height': 6.6, 'angle': -0.16, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'crane'} },
    { id: 'b02', start: 4.0, end: 8.0, title: "Let us go over", caption: "JONATHAN SAID: COME, LET US GO OVER TO THE OUTPOST.", leftAction: 'ready', rightAction: 'cast', fx: '', camera: {'dist': 11.6, 'height': 3.0, 'angle': -0.26, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 8.0, end: 12.0, title: "Many or few", caption: "NOTHING CAN STOP THE LORD FROM SAVING. WITH MANY, OR WITH FEW.", leftAction: 'guard', rightAction: 'taunt', fx: '', camera: {'dist': 8.6, 'height': 2.6, 'angle': 0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'push'} },
    { id: 'b04', start: 12.0, end: 16.0, title: "The cliff", caption: "THE CLIFF WAS SHARP AND HIGH. THEY CLIMBED ON HANDS AND KNEES.", leftAction: 'work', rightAction: 'guard', fx: '', camera: {'dist': 9.4, 'height': 1.8, 'angle': 0.34, 'targetX': 0.4, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 46, 'move': 'track'} },
    { id: 'b05', start: 16.0, end: 20.0, title: "They saw two men", caption: "THE OUTPOST WOKE UP. THEY SAW TWO MEN AT THE TOP.", leftAction: 'ready', rightAction: 'charge', fx: '', camera: {'dist': 8.0, 'height': 2.4, 'angle': -0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbit'} },
    { id: 'b06', start: 20.0, end: 24.0, title: "Strike after strike", caption: "JONATHAN STRUCK THE FIRST MEN DOWN. HIS HELPER FINISHED BEHIND HIM.", leftAction: 'strike', rightAction: 'fall', fx: 'clash', camera: {'dist': 6.8, 'height': 1.5, 'angle': 0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'low'} },
    { id: 'b07', start: 24.0, end: 28.0, title: "Half an acre", caption: "THEY FELL IN A SMALL PIECE OF LAND, ALMOST HALF AN ACRE.", leftAction: 'strike', rightAction: 'fall', fx: 'clash', camera: {'dist': 7.2, 'height': 2.2, 'angle': -0.28, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'crash'} },
    { id: 'b08', start: 28.0, end: 32.0, title: "The ground shook", caption: "THE GROUND SHOOK. THE ENEMY LINE BROKE AND RAN.", leftAction: 'charge', rightAction: 'fall', fx: 'spark', camera: {'dist': 10.8, 'height': 2.4, 'angle': 0.3, 'targetX': 0.3, 'targetY': 2.1, 'targetZ': 0.2, 'fov': 46, 'move': 'crane'} },
    { id: 'b09', start: 32.0, end: 36.0, title: "The camp panicked", caption: "THE WHOLE ENEMY CAMP FELL INTO PANIC.", leftAction: 'victory', rightAction: 'fall', fx: '', camera: {'dist': 11.6, 'height': 4.2, 'angle': -0.24, 'targetX': 0, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
    { id: 'b10', start: 36.0, end: 40.0, title: "Two men trusted God", caption: "TWO MEN TRUSTED GOD, AND THE BATTLE TURNED.", leftAction: 'victory', rightAction: 'guard', fx: 'spark', camera: {'dist': 9.6, 'height': 3.0, 'angle': 0.2, 'targetX': 0.2, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbitR'} },
  ],
  reveal: {
    start: 40.0,
    story: "TWO MEN AND A CLIFF",
    storyLine1: "",
    storyLine2: "",
    verseRef: "1 Samuel 14:6",
    verseText: "Nothing can hinder the Lord from saving, whether by many or by few.",
    gospel: ["God does not need big numbers. He needs people willing to trust him.", "Jesus trusted the Father all the way to the cross, and God raised him up."],
    question: "Would you have climbed the cliff?",
    questionLine1: "WOULD YOU HAVE",
    questionLine2: "CLIMBED THE CLIFF?",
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
