// check-dots.mjs — checks the claim the nine-dots video makes, against the data the video draws.
//
//   node check-dots.mjs
//
// The puzzle's rule is "four straight lines, one unbroken stroke, all nine dots". The answer is a
// polyline in the story's shots; this reads that polyline and the dots it is drawn on, and proves
// the line does what the voice says. It prints the same thing the pinned comment says.
import fs from 'node:fs';
import path from 'node:path';

const story = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'story.json'), 'utf8'));
const pegs = story.beats[0].shots[0].pegs;
const drawn = story.beats.flatMap((b) => (b.shots ?? []).map((s) => s.lines)).filter((l) => Array.isArray(l) && l.length > 1);
const line = drawn.sort((a, b) => b.length - a.length)[0];
if (!line) { console.error('FAIL  no drawn solution in the story'); process.exit(1); }

const segs = line.length - 1;
const dist = (p, a, b) => {
  const [px, py] = p, [ax, ay] = a, [bx, by] = b;
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};
let covered = 0;
const missed = [];
for (const dot of pegs) {
  const near = Math.min(...line.slice(1).map((b, i) => dist(dot, line[i], b)));
  if (near <= 1) covered++; else missed.push(dot);
}

// the trick the video names: at least one vertex is outside the box the dots live in
const xs = pegs.map((p) => p[0]), ys = pegs.map((p) => p[1]);
const outside = line.filter(([x, y]) => x < Math.min(...xs) || x > Math.max(...xs) || y < Math.min(...ys) || y > Math.max(...ys));

console.log(`dots: ${pegs.length}  segments: ${segs}  covered: ${covered}`);
console.log(`vertices outside the dots' box: ${outside.length} ${JSON.stringify(outside)}`);
if (segs !== 4) { console.error(`FAIL  the answer has ${segs} segments, the puzzle says four`); process.exit(1); }
if (covered !== pegs.length) { console.error(`FAIL  ${missed.length} dots are not on the line: ${JSON.stringify(missed)}`); process.exit(1); }
if (!outside.length) { console.error('FAIL  the whole line stays inside the square, which is the trap the video says it is not'); process.exit(1); }
console.log('PASS  four segments, one stroke, all nine dots, and the first line leaves the square');
