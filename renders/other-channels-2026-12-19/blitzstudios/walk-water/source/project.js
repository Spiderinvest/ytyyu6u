// project.js — Blitzstudios Episode 06: He Walked on Water. Then He Looked at the Wind. (Matthew 14:31)
export const DEFAULT_PROJECT = {
  id: "blitzstudios-walk-water",
  title: "He Walked on Water. Then He Looked at the Wind.",
  series: "Blitzstudios",
  episode: "Episode 06",
  episodeShort: "EP 06",
  subtitle: "WALK ON WATER",
  hookTag: "A STORM AT NIGHT. A FIGURE ON THE WATER.",
  duration: 35.7,
  fps: 30,
  actors: [
    { id: 'peter', name: 'PETER', role: 'THE WALKER', score: '1', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'storm', name: 'STORM', role: 'THE WAVES', score: 'WIND', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 3.3, title: "A storm at night", caption: "THE BOAT WAS IN THE MIDDLE OF THE LAKE AT NIGHT. THE WIND WOULD NOT STOP.", leftAction: 'ready', rightAction: 'taunt', fx: '', camera: {'dist': 13.0, 'height': 6.2, 'angle': -0.2, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'crane'} },
    { id: 'b02', start: 3.3, end: 6.6, title: "Something on the water", caption: "JESUS CAME TO THEM WALKING ON THE WATER. THEY SCREAMED.", leftAction: 'block', rightAction: 'cast', fx: 'water', camera: {'dist': 11.4, 'height': 2.8, 'angle': 0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'sweep'} },
    { id: 'b03', start: 6.6, end: 9.9, title: "It is me", caption: "DO NOT BE AFRAID, HE SAID. IT IS ME.", leftAction: 'guard', rightAction: 'ready', fx: '', camera: {'dist': 8.6, 'height': 2.6, 'angle': 0.24, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'push'} },
    { id: 'b04', start: 9.9, end: 13.2, title: "If it is you", caption: "PETER SAID: IF IT IS YOU, TELL ME TO COME TO YOU ON THE WATER.", leftAction: 'ready', rightAction: 'cast', fx: 'water', camera: {'dist': 9.2, 'height': 3.0, 'angle': -0.3, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'orbit'} },
    { id: 'b05', start: 13.2, end: 16.5, title: "Come", caption: "JESUS SAID: COME. AND PETER STEPPED OUT OF THE BOAT.", leftAction: 'charge', rightAction: 'guard', fx: 'water', camera: {'dist': 7.8, 'height': 1.9, 'angle': 0.32, 'targetX': 0.4, 'targetY': 2.0, 'targetZ': 0.25, 'fov': 46, 'move': 'track'} },
    { id: 'b06', start: 16.5, end: 19.8, title: "He looked at the wind", caption: "HE WALKED ON THE WATER. THEN HE LOOKED AT THE WIND AND STARTED TO SINK.", leftAction: 'fall', rightAction: 'cast', fx: 'water', camera: {'dist': 7.0, 'height': 1.3, 'angle': -0.28, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'low'} },
    { id: 'b07', start: 19.8, end: 23.1, title: "Lord, save me", caption: "LORD, SAVE ME! HE CRIED. JESUS REACHED OUT AND CAUGHT HIM.", leftAction: 'fall', rightAction: 'strike', fx: 'spark', camera: {'dist': 6.6, 'height': 2.0, 'angle': 0.26, 'targetX': 0.4, 'targetY': 1.9, 'targetZ': 0.3, 'fov': 46, 'move': 'crash'} },
    { id: 'b08', start: 23.1, end: 26.4, title: "Why did you doubt", caption: "YOU OF LITTLE FAITH, JESUS SAID. WHY DID YOU DOUBT?", leftAction: 'guard', rightAction: 'taunt', fx: '', camera: {'dist': 8.4, 'height': 2.6, 'angle': -0.2, 'targetX': 0, 'targetY': 2.0, 'targetZ': 0.15, 'fov': 46, 'move': 'push'} },
    { id: 'b09', start: 26.4, end: 29.7, title: "The wind stopped", caption: "THEY CLIMBED BACK INTO THE BOAT, AND THE WIND STOPPED.", leftAction: 'victory', rightAction: 'guard', fx: '', camera: {'dist': 12.4, 'height': 4.6, 'angle': 0.06, 'targetX': 0, 'targetY': 2.4, 'targetZ': 0.1, 'fov': 50, 'move': 'wide'} },
  ],
  reveal: {
    start: 29.7,
    story: "WALKING ON WATER",
    storyLine1: "",
    storyLine2: "",
    verseRef: "Matthew 14:31",
    verseText: "Immediately Jesus reached out his hand and caught him. You of little faith, he said, why did you doubt?",
    gospel: ["Even when your faith is small, Jesus still reaches out for you.", "He is Lord over every storm, and he does not let go of his people."],
    question: "Would you have stepped out of the boat?",
    questionLine1: "WOULD YOU HAVE",
    questionLine2: "STEPPED OUT?",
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
