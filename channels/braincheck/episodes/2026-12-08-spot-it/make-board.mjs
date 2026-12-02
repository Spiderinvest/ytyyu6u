// Builds puzzle 002 (Spot It): a 6 x 6 board of triangles, exactly one of them upside down.
// The board is data. The answer index is chosen once here, the reveal line is generated from it,
// and check-board.mjs re-reads story.json afterwards to prove the file on disk still has one
// inverted glyph at that index. Run:  node make-board.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const N = 6
const ANSWER = { row: 3, col: 5 }          // 1-based, from the top left - the key's answer for 02
const answerIndex = (ANSWER.row - 1) * N + (ANSWER.col - 1)

// deterministic: the same board every time this runs
let seed = 20261201
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)

// slightly uneven placements so the grid reads hand-laid, not machine-perfect, but no triangle
// ever rotates: 0 = pointing up, 1 = pointing down, and only the answer cell is 1
const cells = Array.from({ length: N * N }, () => 0)
cells[answerIndex] = 1

const inverted = cells.map((v, i) => (v ? i : -1)).filter((i) => i >= 0)
if (inverted.length !== 1) throw new Error(`the board must have exactly one inverted triangle, has ${inverted.length}`)
if (inverted[0] !== answerIndex) throw new Error(`the inverted triangle is not at the answer index`)

const words = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth']
const spoken = `${words[ANSWER.row]} row, ${words[ANSWER.col]} column`
const title = `36 triangles. One is upside down. 10 seconds.`

const offsets = cells.map(() => [Number((rnd() * 6 - 3).toFixed(1)), Number((rnd() * 6 - 3).toFixed(1))])

const story = {
  skin: 'quiz',
  channel: 'BRAIN CHECK',
  handle: '@braincheckpuzzles',
  ep: 'PUZZLE 002',
  title,
  mood: 'paper',
  bedLevel: 0,
  fps: 30,
  captions: 'karaoke',
  captionWords: 4,
  tail: 1.6,
  ringStart: 0.35,
  ringDur: 10,
  voice: { provider: 'free', id: 'en-US-ChristopherNeural', speed: 1.5 },
  beats: [
    {
      line: 'Thirty six triangles. One of them is upside down.',
      shots: [{ on: 0, art: 'spots', cells, offsets, n: N, tag: '36 TRIANGLES', note: 'ONE IS UPSIDE DOWN' }]
    },
    {
      line: 'Ten seconds. Find it.',
      shots: [{ on: 0, art: 'spots', cells, offsets, n: N, tag: 'TEN SECONDS', note: 'FIND IT' }]
    },
    {
      line: 'Do not count them. Scan them.',
      shots: [{ on: 0, art: 'spots', cells, offsets, n: N, tag: 'SCAN, DO NOT COUNT', note: '' }]
    },
    {
      line: 'Most people lose it in the middle rows.',
      shots: [{ on: 0, art: 'spots', cells, offsets, n: N, tag: 'STILL LOOKING', note: '' }]
    },
    {
      line: 'Keep going. Your eyes are learning the shape.',
      shots: [{ on: 0, art: 'spots', cells, offsets, n: N, tag: 'KEEP GOING', note: '' }]
    },
    {
      line: spoken.charAt(0).toUpperCase() + spoken.slice(1) + '.',
      shots: [{ on: 0, art: 'spots', cells, offsets, n: N, answerIndex, reveal: true, tag: 'THERE IT IS', note: '' }]
    },
    {
      line: 'It is the only triangle pointing down.',
      shots: [{ on: 0, art: 'spots', cells, offsets, n: N, answerIndex, reveal: true, tag: 'ONLY ONE POINTING DOWN', note: 'THE RING IS THE ANSWER' }]
    },
    {
      line: 'How did you scan, rows or columns? Tell me below.',
      shots: [{ on: 0, art: 'cta', line1: 'DID YOU FIND IT?', line2: 'THE ANSWER IS PINNED', line3: 'NEW PUZZLE EVERY DAY' }]
    }
  ]
}

const dir = path.dirname(fileURLToPath(import.meta.url))
fs.writeFileSync(path.join(dir, 'story.json'), JSON.stringify(story, null, 2) + '\n')

const grid = Array.from({ length: N }, (_, r) =>
  cells.slice(r * N, r * N + N).map((v) => (v ? 'v' : '^')).join(' ')).join('\n')
console.log(`${N} x ${N} board, ${cells.length} cells`)
console.log(grid)
console.log(`inverted cells: ${inverted.length}, at index ${inverted[0]} => row ${ANSWER.row}, column ${ANSWER.col}`)
console.log(`spoken answer: "${spoken}"`)
console.log('wrote story.json')
