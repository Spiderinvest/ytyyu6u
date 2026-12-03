// node screen/server.mjs [port]   a static server with Range support, so the videos seek in the browser
// serves this folder and its ../shorts, ../longs, ../channels links (the mp4s are symlinked in, never copied)
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 4173)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png' }

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x')
  let file = path.join(ROOT, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname))
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('no'); return }
  let stat
  try { stat = fs.statSync(file) } catch { res.writeHead(404).end('not found'); return }
  if (stat.isDirectory()) { file = path.join(file, 'index.html'); try { stat = fs.statSync(file) } catch { res.writeHead(404).end('not found'); return } }

  const type = TYPES[path.extname(file)] ?? 'application/octet-stream'
  const head = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'no-store' }
  const range = req.headers.range
  if (!range) { res.writeHead(200, { ...head, 'content-length': stat.size }); fs.createReadStream(file).pipe(res); return }
  const m = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!m) { res.writeHead(416, { ...head, 'content-range': `bytes */${stat.size}` }).end(); return }
  const start = m[1] ? Number(m[1]) : 0
  const end = m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1
  if (start >= stat.size || end < start) { res.writeHead(416, { ...head, 'content-range': `bytes */${stat.size}` }).end(); return }
  res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${stat.size}`, 'content-length': end - start + 1 })
  fs.createReadStream(file, { start, end }).pipe(res)
}).listen(PORT, '0.0.0.0', () => console.log(`screening room: http://0.0.0.0:${PORT}`))
