// The independent check for puzzle 002, run after make-board.mjs and before any render.
// It reads the file that will actually be drawn (story.json) and proves the puzzle has one answer.
// Run:  node check-board.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const story = JSON.parse(fs.readFileSync(path.join(dir, 'story.json'), 'utf8'))
const fails = []
const ok = (cond, msg) => { if (!cond) fails.push(msg) }

const words = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth']
let boards = 0, claimed = null, spoken = null

for (const [bi, beat] of story.beats.entries()) {
  for (const shot of beat.shots ?? []) {
    if (shot.art !== 'spots') continue
    boards++
    const n = shot.n ?? 6
    ok(Array.isArray(shot.cells) && shot.cells.length === n * n, `beat ${bi + 1}: the board is not a ${n} x ${n} grid`)
    const inverted = (shot.cells ?? []).map((v, i) => (v ? i : -1)).filter((i) => i >= 0)
    ok(inverted.length === 1, `beat ${bi + 1}: ${inverted.length} inverted triangles (must be exactly 1)`)
    if (shot.reveal) {
      ok(shot.answerIndex === inverted[0], `beat ${bi + 1}: the ring is on index ${shot.answerIndex}, the inverted triangle is at ${inverted[0]}`)
      claimed = shot.answerIndex
    } else {
      ok(shot.answerIndex === undefined, `beat ${bi + 1}: an answer index on a shot that does not reveal it`)
    }
  }
  if (/row, .* column/i.test(beat.line)) spoken = beat.line
}

// the words the voice says must be the coordinates of the cell the ring draws
if (claimed != null) {
  const row = Math.floor(claimed / 6) + 1, col = (claimed % 6) + 1
  const expected = `${words[row]} row, ${words[col]} column`
  ok(!!spoken, 'no beat says the coordinates out loud')
  ok(String(spoken).toLowerCase().startsWith(expected), `the voice says "${spoken}", the ring is at "${expected}"`)
  console.log(`ring cell: index ${claimed} => row ${row}, column ${col}`)
  console.log(`voice says: "${spoken}"`)
}
console.log(`boards drawn: ${boards}`)
if (fails.length) { console.log('FAIL\n  ' + fails.join('\n  ')); process.exit(1) }
console.log('PASS  one inverted triangle, ring and spoken answer agree')
