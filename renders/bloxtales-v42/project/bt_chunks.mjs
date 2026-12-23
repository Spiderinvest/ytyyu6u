// Renders BloxTales frames [A,B) at the engine's native canvas size (2160x3840) into one mp4 chunk.
// Usage: node bt_chunks.mjs <A> <B>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { once } from 'node:events';
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const A = Number(process.argv[2]), B = Number(process.argv[3]);
const MIME = { '.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.wav':'audio/wav','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.woff2':'font/woff2','.ttf':'font/ttf' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const f = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const puppeteer = (await import('puppeteer')).default;
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 600000, args: ['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding','--disable-background-timer-throttling','--no-sandbox'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[page]', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.READY || window.FAILED, { timeout: 300000 });
const failed = await page.evaluate(() => window.FAILED); if (failed) { console.error(failed); process.exit(1); }
const [DUR, FPS, W, H] = await page.evaluate(() => [window.DUR, window.FPS, document.getElementById('out')?.width ?? 0, document.getElementById('out')?.height ?? 0]);
const N = Math.round(DUR * FPS);
if (process.argv[4] === 'info') { console.log(JSON.stringify({ DUR, FPS, N, W, H })); await browser.close(); server.close(); process.exit(0); }
const a = Math.max(0, A), b = Math.min(N, B);
const dir = path.join(ROOT, 'out', 'chunks'); fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, `bt_${String(a).padStart(4,'0')}_${String(b).padStart(4,'0')}.mp4`);
const ff = spawn(path.join(ROOT, '..', '..', 'lavalab', 'project', 'node_modules', 'ffmpeg-static', 'ffmpeg'), ['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(FPS),'-i','-','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-pix_fmt','yuv420p','-crf','10','-preset','fast',out], { stdio: ['pipe','inherit','inherit'] });
const t0 = Date.now(); let last = t0;
for (let n = a; n < b; n++) {
  const b64 = await page.evaluate((v) => window.frame(v), n / FPS);
  if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await once(ff.stdin, 'drain');
  if ((n - a) % 5 === 4 || n === b - 1) { const el = (Date.now() - t0) / 1000, sp = el / (n - a + 1); console.log(`frame ${n + 1}/${b}  ${((Date.now() - last) / 5 / 1000).toFixed(2)} s/frame  elapsed ${el.toFixed(0)} s`); last = Date.now(); }
}
ff.stdin.end(); const [code] = await once(ff, 'close');
console.log(`chunk ${a}-${b} exit ${code} size ${fs.existsSync(out) ? fs.statSync(out).size : 0} total ${((Date.now() - t0) / 1000).toFixed(0)} s  ${( (Date.now() - t0) / 1000 / Math.max(1, b - a)).toFixed(2)} s/frame  canvas ${W}x${H}`);
await browser.close(); server.close();
