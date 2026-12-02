// check-star.mjs — checks the claim the star puzzle makes, against the line the video draws.
//
//   node check-star.mjs
//
// The rule is "five points, five lines, one unbroken stroke, no retracing". This reads the polyline
// out of the story and proves it: five segments, every point touched, the stroke closed, and no point
// used twice on the way round (which is what "no retracing" means on a pentagram).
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

// every point touched: a point is hit if it sits on the stroke
let covered = 0;
const missed = [];
for (const dot of pegs) {
  if (Math.min(...line.slice(1).map((b, i) => dist(dot, line[i], b))) <= 1) covered++;
  else missed.push(dot);
}

// the stroke closes on itself
const [fx, fy] = line[0], [lx, ly] = line[line.length - 1];
const closed = Math.hypot(fx - lx, fy - ly) <= 1;

// no retracing: the vertices the path turns at are five distinct points (the pentagram visits each once)
const turns = line.slice(0, -1).map(([x, y]) => `${Math.round(x)},${Math.round(y)}`);
const distinct = new Set(turns).size;

// and it is a star, not an outline: at least one pair of non-adjacent vertices is joined across the middle
const joins = line.slice(1).map((b, i) => [i, pegs.findIndex((d) => Math.hypot(d[0] - b[0], d[1] - b[1]) <= 1)]);
const across = joins.filter(([i, j]) => j >= 0 && Math.abs(j - (joins[i - 1]?.[1] ?? -9)) > 1).length;

console.log(`points: ${pegs.length}  segments: ${segs}  covered: ${covered}  closed: ${closed}`);
console.log(`distinct turns: ${distinct}  long jumps: ${across}`);
if (segs !== 5) { console.error(`FAIL  the answer has ${segs} segments, the puzzle says five`); process.exit(1); }
if (covered !== pegs.length) { console.error(`FAIL  ${missed.length} points are not on the line: ${JSON.stringify(missed)}`); process.exit(1); }
if (!closed) { console.error('FAIL  the stroke does not come back to where it started'); process.exit(1); }
if (distinct !== 5) { console.error('FAIL  a turn is reused, so the stroke retraces itself'); process.exit(1); }
if (!across) { console.error('FAIL  every join is to a neighbour: that is the outline, not the star'); process.exit(1); }
console.log('PASS  five segments, one closed stroke, every point once, and the lines jump across the middle');
