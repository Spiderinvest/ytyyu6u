// Fast frame renderer for the LOW-POLY studio look.
// Draws the same canvas + pixel captions as src/VideoComp.jsx, one frame at a time, through one
// headless Chrome page (CDP), then writes PNG frames (270x480). Encode is done by tools/encode.sh.
//   node tools/fast_render.mjs SLUG                 all frames -> out/SLUG/frames/f_%05d.png
//   node tools/fast_render.mjs SLUG --only=0,90,300 selected frames -> out/SLUG/stills/
import {build} from 'esbuild';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = process.cwd();
const [slug, ...args] = process.argv.slice(2);
if (!slug) { console.error('usage: node tools/fast_render.mjs SLUG [--only=a,b] [--from=N --to=N]'); process.exit(1); }
const onlyArg = args.find((a) => a.startsWith('--only='));
const fromArg = args.find((a) => a.startsWith('--from='));
const toArg = args.find((a) => a.startsWith('--to='));
const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/videos', slug, 'timeline.json'), 'utf8'));
const W = timeline.width, H = timeline.height;
const total = timeline.frames;
let frames;
if (onlyArg) frames = onlyArg.slice(7).split(',').map(Number);
else {
  const a = fromArg ? Number(fromArg.slice(7)) : 0;
  const b = toArg ? Math.min(total - 1, Number(toArg.slice(5))) : total - 1;
  frames = Array.from({length: b - a + 1}, (_, i) => a + i);
}
const outDir = onlyArg ? path.join(ROOT, 'out', slug, 'stills') : path.join(ROOT, 'out', slug, 'frames');
fs.mkdirSync(outDir, {recursive: true});
if (!onlyArg) for (const f of fs.readdirSync(outDir)) fs.unlinkSync(path.join(outDir, f));

const entry = `
import {renderFrame} from '../src/three/renderer.js';
import timeline from '../src/videos/${slug}/timeline.json';
import {scenes} from '../src/videos/${slug}/scenes.js';
const W = timeline.width, H = timeline.height;
const YELLOW = [255, 214, 40];
const WHITE = [255, 255, 255];
function wrap(g, text, maxWidth) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && g.measureText(next).width > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
function spec(c, W, H, k) {
  if (c.kind === 'word') return {font: Math.round(21 * k) + 'px "Archivo Black"', top: (c.y === 'high' ? 0.13 : 0.72) * H, step: 24 * k, radius: 2, strike: 0};
  if (c.kind === 'title') return {font: Math.round(24 * k) + 'px "VT323"', top: 0.11 * H, step: 22 * k, radius: 1, strike: 0};
  return {font: Math.round(16 * k) + 'px "VT323"', top: 0.19 * H, step: 14 * k, radius: 1, strike: 0};
}
function fit(g, text, baseFont, maxW) {
  let font = baseFont;
  for (let i = 0; i < 22; i++) {
    g.font = font;
    const lines = wrap(g, text, maxW);
    if (lines.every((l) => g.measureText(l).width <= maxW)) return {font, lines};
    const m = /(\\d+)px/.exec(font); const px = m ? Number(m[1]) : 16;
    if (px <= 8) return {font, lines};
    font = font.replace(/\\d+px/, (px - 1) + 'px');
  }
  g.font = font; return {font, lines: wrap(g, text, maxW)};
}
function paint(canvas, captions, W, H) {
  const g = canvas.getContext('2d', {willReadFrequently: true});
  g.clearRect(0, 0, W, H);
  if (!captions.length) return;
  const k = Math.min(W, H) / 270;
  const out = g.createImageData(W, H);
  for (const c of captions) {
    const sp = spec(c, W, H, k); const {top, step, radius, strike} = sp;
    g.clearRect(0, 0, W, H); g.textBaseline = 'top'; g.fillStyle = '#fff';
    const fitR = fit(g, c.text, sp.font, W - 30); g.font = fitR.font;
    fitR.lines.forEach((line, n) => {
      const x = Math.round((W - g.measureText(line).width) / 2);
      for (let dx = 0; dx <= strike; dx++) g.fillText(line, x + dx, Math.round(top + n * step));
    });
    const a = g.getImageData(0, 0, W, H).data;
    const solid = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) solid[i] = a[i * 4 + 3] > 96 ? 1 : 0;
    const colour = c.hi ? YELLOW : WHITE;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 4;
      if (solid[y * W + x]) { out.data.set([...colour, 255], p); continue; }
      let edge = false;
      for (let dy = -radius; dy <= radius && !edge; dy++) for (let dx = -radius; dx <= radius && !edge; dx++) {
        const X = x + dx, Y = y + dy;
        if (X >= 0 && Y >= 0 && X < W && Y < H && solid[Y * W + X]) edge = true;
      }
      if (edge && !out.data[p + 3]) out.data.set([0, 0, 0, 255], p);
    }
  }
  g.putImageData(out, 0, 0);
}
function paintSmooth(canvas, captions, W, H) {
  const g = canvas.getContext('2d'); g.clearRect(0, 0, W, H);
  const k = Math.min(W, H) / 270;
  for (const c of captions) {
    const sp = spec(c, W, H, k); const {top, step, radius} = sp;
    g.textBaseline = 'top'; g.textAlign = 'center'; g.lineJoin = 'round';
    g.lineWidth = Math.max(2, radius * 2.2); g.strokeStyle = 'rgba(0, 0, 0, 0.9)';
    g.fillStyle = c.hi ? 'rgb(' + YELLOW.join(',') + ')' : 'rgb(' + WHITE.join(',') + ')';
    const fitR = fit(g, c.text, sp.font, W - 44); g.font = fitR.font;
    fitR.lines.forEach((line, n) => {
      const y = Math.round(top + n * step); g.strokeText(line, W / 2, y); g.fillText(line, W / 2, y);
    });
  }
}
const glc = document.createElement('canvas');
const outC = document.getElementById('out'); outC.width = W; outC.height = H;
const octx = outC.getContext('2d'); octx.imageSmoothingEnabled = false;
const cap = document.createElement('canvas'); cap.width = W; cap.height = H;
window.__ready = (async () => {
  await Promise.all([document.fonts.load('16px "VT323"'), document.fonts.load('21px "Archivo Black"')]);
  await document.fonts.ready;
  return true;
})();
window.__step = (frame) => {
  renderFrame(glc, timeline, scenes, frame);
  const active = timeline.captions.filter((c) => frame >= c.from && frame < c.to);
  if (timeline.pixelated === false) paintSmooth(cap, active, W, H); else paint(cap, active, W, H);
  octx.clearRect(0, 0, W, H);
  octx.drawImage(glc, 0, 0);
  octx.drawImage(cap, 0, 0);
  return outC.toDataURL('image/png').slice(22);
};
`;
const entryFile = path.join(ROOT, '_fast', `entry-${slug}.js`);
fs.mkdirSync(path.dirname(entryFile), {recursive: true});
fs.writeFileSync(entryFile, entry);
const bundleFile = path.join(ROOT, 'out', slug, 'bundle.js');
await build({entryPoints: [entryFile], bundle: true, format: 'iife', outfile: bundleFile, logLevel: 'error', loader: {'.json': 'json'}});
const b64 = (p) => fs.readFileSync(p).toString('base64');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'VT323';src:url(data:font/woff2;base64,${b64(path.join(ROOT, 'public/fonts/vt323-latin-400-normal.woff2'))}) format('woff2');}
@font-face{font-family:'Archivo Black';src:url(data:font/woff2;base64,${b64(path.join(ROOT, 'public/fonts/archivo-black-latin-400-normal.woff2'))}) format('woff2');}
html,body{margin:0;background:#000}canvas{display:block}
</style></head><body><canvas id="out"></canvas><script>${fs.readFileSync(bundleFile, 'utf8')}</script></body></html>`;
const htmlFile = path.join(ROOT, 'out', slug, 'page.html');
fs.writeFileSync(htmlFile, html);

// ---- headless Chrome through raw CDP
const CHROME = process.env.CHROME_BIN || '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/lavalab/project/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell';
const port = 9500 + Math.floor(Math.random() * 400);
const prof = path.join(ROOT, 'out', slug, 'chrome-profile');
fs.rmSync(prof, {recursive: true, force: true}); fs.mkdirSync(prof, {recursive: true});
const R = '/workspace/chats/1ff437d6e7d95057e0dcae11';
const env = {...process.env, LD_LIBRARY_PATH: `${R}/.chrome-root/usr/lib/x86_64-linux-gnu:${R}/.chrome-root/lib/x86_64-linux-gnu:${R}/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:${R}/.chrome-root/usr/lib/x86_64-linux-gnu/blas:${R}/.chrome-root/usr/lib/x86_64-linux-gnu/lapack`};
const chrome = spawn(CHROME, ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-extensions', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, 'about:blank'], {env, stdio: ['ignore', 'ignore', 'pipe']});
const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  const t = setTimeout(() => reject(new Error('chrome did not start: ' + buf.slice(-500))), 30000);
  chrome.stderr.on('data', (d) => { buf += d.toString(); const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) { clearTimeout(t); resolve(m[1]); } });
  chrome.on('exit', (c) => reject(new Error('chrome exit ' + c + ' ' + buf.slice(-300))));
});
const req = (method, url) => new Promise((resolve, reject) => {
  const r = http.request(url, {method}, (res) => { let s = ''; res.on('data', (d) => (s += d)); res.on('end', () => resolve(s)); });
  r.on('error', reject); r.end();
});
const target = JSON.parse(await req('PUT', `http://127.0.0.1:${port}/json/new?about:blank`));
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') console.error('PAGE EXC', JSON.stringify(m.params.exceptionDetails).slice(0,800)); if (m.method === 'Runtime.consoleAPICalled') console.error('PAGE CONSOLE', m.params.args.map(a=>a.value||a.description).join(' ').slice(0,400)); };
const send = (method, params = {}) => new Promise((resolve) => { const i = ++id; pending.set(i, resolve); ws.send(JSON.stringify({id: i, method, params})); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600));
  return r.result?.result?.value;
};
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', {url: 'file://' + htmlFile});
for (let i = 0; i < 100; i++) { try { const st = await ev('typeof window.__step + " " + document.readyState'); if (i % 10 === 0) console.error('wait', i, st); if (st.startsWith('function')) break; } catch (e) { if (i%10===0) console.error('err', e.message.slice(0,200)); } await new Promise((r) => setTimeout(r, 150)); }
console.error('DEBUG', await ev('location.href + " | " + document.readyState + " | " + typeof window.__step + " | " + document.body.innerText.slice(0,200)'));
await ev('window.__ready');
const start = Date.now();
let done = 0;
for (const f of frames) {
  const b64png = await ev(`window.__step(${f})`);
  const name = onlyArg ? `f_${String(f).padStart(5, '0')}.png` : `f_${String(f).padStart(5, '0')}.png`;
  fs.writeFileSync(path.join(outDir, name), Buffer.from(b64png, 'base64'));
  done++;
  if (done % 100 === 0) console.log(`${slug}: ${done}/${frames.length} frames ${((Date.now() - start) / 1000).toFixed(1)} s`);
}
console.log(`${slug}: ${frames.length} frames in ${((Date.now() - start) / 1000).toFixed(1)} s -> ${outDir}`);
ws.close(); chrome.kill('SIGKILL');
fs.rmSync(prof, {recursive: true, force: true});
process.exit(0);
