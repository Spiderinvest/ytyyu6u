// project.js — the Mind Battles episode format, default Episode 01 project and normalization.
export const DEFAULT_PROJECT = {
  id: 'mindbattles-ep-01',
  title: '1 vs 450: He Soaked His Own Stage and Won',
  series: 'Mind Battles',
  episode: 'Episode 01',
  subtitle: 'ARENA STORY',
  duration: 58,
  fps: 30,
  actors: [
    { id: 'eli', name: 'ELI', role: 'THE ONE', score: '1', color: '#65d7ff', side: 'left', archetype: 'hero' },
    { id: 'many', name: 'THE 450', role: 'THE MANY', score: '450', color: '#ff5648', side: 'right', archetype: 'rival' },
  ],
  beats: [
    { id: 'b01', start: 0.0, end: 3.6, title: 'The challenge', caption: '450 AGAINST ONE.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: { dist: 12.6, height: 6.6, angle: -0.16, targetX: 0, targetY: 2.0, targetZ: 0.1, fov: 44, move: 'crane' } },
    { id: 'b02', start: 3.6, end: 7.8, title: 'The crowd', caption: 'THEY HAD THE WHOLE CROWD.', leftAction: 'ready', rightAction: 'taunt', fx: '', camera: { dist: 13.4, height: 5.2, angle: -0.35, targetX: 0.2, targetY: 2.6, targetZ: 0.0, fov: 46, move: 'orbit' } },
    { id: 'b03', start: 7.8, end: 12.0, title: 'The two stages', caption: 'ONE STAGE. BOTH SIDES HAD TO LIGHT IT.', leftAction: 'work', rightAction: 'strike', fx: '', camera: { dist: 11.8, height: 3.6, angle: 0.04, targetX: 0, targetY: 1.8, targetZ: 0.15, fov: 46, move: 'track' } },
    { id: 'b04', start: 12.0, end: 16.2, title: 'The long shout', caption: 'THE 450 CRIED OUT ALL MORNING.', leftAction: 'guard', rightAction: 'cast', fx: '', camera: { dist: 7.1, height: 2.5, angle: 0.40, targetX: 1.5, targetY: 2.3, targetZ: 0.1, fov: 46, move: 'push' } },
    { id: 'b05', start: 16.2, end: 20.2, title: 'Nothing happened', caption: 'NOTHING. NOT A SPARK.', leftAction: 'ready', rightAction: 'work', fx: '', camera: { dist: 6.4, height: 2.3, angle: 0.16, targetX: 1.1, targetY: 1.8, targetZ: 0.2, fov: 45, move: 'crash' } },
    { id: 'b06', start: 20.2, end: 24.4, title: 'The smile', caption: "ELI SMILED. 'SHOUT LOUDER. MAYBE HE IS ASLEEP.'", leftAction: 'taunt', rightAction: 'charge', fx: '', camera: { dist: 5.9, height: 2.4, angle: 0.34, targetX: -1.7, targetY: 2.0, targetZ: 0.25, fov: 44, move: 'push' } },
    { id: 'b07', start: 24.4, end: 28.2, title: 'They rush him', caption: 'THEY CAME AT HIM ALL AT ONCE.', leftAction: 'dodge', rightAction: 'charge', fx: '', camera: { dist: 11.6, height: 2.6, angle: -0.22, targetX: -0.3, targetY: 1.8, targetZ: 0.2, fov: 48, move: 'sweep' } },
    { id: 'b08', start: 28.2, end: 32.0, title: 'The block', caption: 'ONE MAN. HE DID NOT RUN.', leftAction: 'block', rightAction: 'strike', fx: 'clash', camera: { dist: 12.6, height: 2.2, angle: 0.08, targetX: -0.45, targetY: 1.9, targetZ: 0.25, fov: 46, move: 'crash' } },
    { id: 'b09', start: 32.0, end: 36.2, title: 'Twelve stones', caption: 'THEN ELI REBUILT HIS STAGE. TWELVE STONES.', leftAction: 'work', rightAction: 'taunt', fx: '', camera: { dist: 6.6, height: 2.0, angle: 0.34, targetX: -2.0, targetY: 1.5, targetZ: 0.3, fov: 46, move: 'track' } },
    { id: 'b10', start: 36.2, end: 40.8, title: 'Twelve jars', caption: 'HE HAD THEM POUR WATER OVER IT. TWELVE JARS. UNTIL THE TRENCH WAS FULL.', leftAction: 'pour', rightAction: 'dodge', fx: 'water', camera: { dist: 6.4, height: 1.8, angle: -0.3, targetX: -2.2, targetY: 1.05, targetZ: 0.6, fov: 48, move: 'push' } },
    { id: 'b11', start: 40.8, end: 44.6, title: 'One spark', caption: 'HE LOOKED UP. ONE SPARK.', leftAction: 'cast', rightAction: 'charge', fx: 'spark', camera: { dist: 5.6, height: 1.15, angle: -0.20, targetX: -2.0, targetY: 2.25, targetZ: 0.35, fov: 52, move: 'push' } },
    { id: 'b12', start: 44.6, end: 48.6, title: 'Fire falls', caption: 'FIRE FELL FROM THE SKY.', leftAction: 'victory', rightAction: 'fall', fx: 'fire', camera: { dist: 12.9, height: 4.4, angle: 0.06, targetX: -0.5, targetY: 2.7, targetZ: 0.1, fov: 52, move: 'wide' } },
    { id: 'b13', start: 48.6, end: 52.0, title: 'The crowd falls', caption: "THE CROWD HIT THE DUST. 'HE IS THE ONE.'", leftAction: 'victory', rightAction: 'fall', fx: '', camera: { dist: 11.0, height: 4.7, angle: 0.46, targetX: 0.3, targetY: 2.1, targetZ: 0.1, fov: 48, move: 'orbitR' } },
  ],
  reveal: {
    start: 52.0,
    story: 'Elijah on Mount Carmel',
    storyLine1: 'Elijah on',
    storyLine2: 'Mount Carmel',
    verseRef: '1 Kings 18:39',
    verseText: 'The Lord, he is God.',
    gospel: 'We turn from the living God to things that cannot answer, and that is sin. Jesus took the punishment for that sin on the cross and rose again, so everyone who trusts him can know the true God.',
    question: 'Who do you think really won?',
    questionLine1: 'Who do you think',
    questionLine2: 'really won?',
    payoff: 'Twelve stones. Twelve jars. One fire.',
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
  const revealStart = Math.max(lastEnd, Number(p.reveal?.start ?? Math.max(lastEnd, 52)));
  out.reveal = { ...base.reveal, ...(p.reveal || {}), start: revealStart };
  const revealLen = 6.0;
  out.duration = Math.max(Number(p.duration) || 0, revealStart + revealLen, lastEnd + 1);
  out.fps = 30;
  return out;
}
