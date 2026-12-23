// Mind Battles headless renderer through raw CDP (no puppeteer needed).
// usage:
//   node tools/mb_render.mjs stills OUTDIR t1,t2,...
//   node tools/mb_render.mjs audio OUT.wav
//   node tools/mb_render.mjs video START END OUT.mp4
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const R = '/workspace/chats/1ff437d6e7d95057e0dcae11';
const SITE = path.join(R, 'renders/mindbattles/engine');
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.css': 'text/css'};
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/render.html';
  const file = path.join(SITE, rel);
  if (!file.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, {'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store'});
    res.end(buf);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port0 = server.address().port;
const CHROME = process.env.CHROME_BIN || path.join(R, 'renders/lavalab/project/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell');
const cport = 9500 + Math.floor(Math.random() * 400);
const prof = path.join(R, '.tmp', `mb-prof-${cport}`);
fs.rmSync(prof, {recursive: true, force: true}); fs.mkdirSync(prof, {recursive: true});
const env = {...process.env, LD_LIBRARY_PATH: `${R}/.chrome-root/usr/lib/x86_64-linux-gnu:${R}/.chrome-root/lib/x86_64-linux-gnu:${R}/.chrome-root/usr/lib/x86_64-linux-gnu/pulseaudio:${R}/.chrome-root/usr/lib/x86_64-linux-gnu/blas:${R}/.chrome-root/usr/lib/x86_64-linux-gnu/lapack`};
const chrome = spawn(CHROME, ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-extensions', '--force-color-profile=srgb', '--font-render-hinting=none', `--remote-debugging-port=${cport}`, `--user-data-dir=${prof}`, '--window-size=1080,1920', 'about:blank'], {env, stdio: ['ignore', 'ignore', 'pipe']});
const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  const t = setTimeout(() => reject(new Error('chrome did not start ' + buf.slice(-500))), 30000);
  chrome.stderr.on('data', (d) => { buf += d.toString(); const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) { clearTimeout(t); resolve(m[1]); } });
  chrome.on('exit', (c) => reject(new Error('chrome exit ' + c + ' ' + buf.slice(-300))));
});
const req = (method, url) => new Promise((resolve, reject) => {
  const r = http.request(url, {method}, (res) => { let s = ''; res.on('data', (d) => (s += d)); res.on('end', () => resolve(s)); });
  r.on('error', reject); r.end();
});
const target = JSON.parse(await req('PUT', `http://127.0.0.1:${cport}/json/new?about:blank`));
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0; const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') console.error('PAGE EXC', JSON.stringify(m.params.exceptionDetails).slice(0, 700));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.error('PAGE ERR', m.params.args.map((a) => a.value || a.description).join(' ').slice(0, 400));
};
const send = (method, params = {}) => new Promise((resolve) => { const i = ++id; pending.set(i, resolve); ws.send(JSON.stringify({id: i, method, params})); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 900));
  return r.result?.result?.value;
};
await send('Runtime.enable'); await send('Page.enable');
await send('Page.setDeviceMetricsOverride', {width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false});
await send('Page.navigate', {url: `http://127.0.0.1:${port0}/render.html`});
for (let i = 0; i < 200; i++) {
  try { const st = await ev('window.MB ? (window.MB.ready ? "ready" : (window.MB.failed ? "failed:" + window.MB.failed : "wait")) : "none"'); if (st !== 'wait' && st !== 'none') { if (st.startsWith('failed')) throw new Error(st); break; } } catch (e) { if (!/Cannot read/.test(e.message)) throw e; }
  await new Promise((r) => setTimeout(r, 250));
}
const mode = process.argv[2];
const t0 = Date.now();
if (mode === 'stills') {
  const outDir = process.argv[3]; fs.mkdirSync(outDir, {recursive: true});
  for (const ts of process.argv[4].split(',')) {
    const t = Number(ts);
    const b64 = await ev(`(()=>{window.MB.renderFrame(${Math.round(t * 30)}); return window.MB.frameDataURL().slice(22);})()`);
    fs.writeFileSync(path.join(outDir, `still_${t.toFixed(1)}.png`), Buffer.from(b64, 'base64'));
  }
  console.log('stills', process.argv[4], ((Date.now() - t0) / 1000).toFixed(1) + 's');
} else if (mode === 'audio') {
  const out = process.argv[3];
  const b64 = await ev(`(async()=>{await window.MB.renderAudio(); const buf=new Uint8Array(await window.MB.audioBlob.arrayBuffer()); let s=''; const CH=0x8000; for(let i=0;i<buf.length;i+=CH) s+=String.fromCharCode.apply(null, buf.subarray(i,i+CH)); return btoa(s);})()`);
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('audio', out, fs.statSync(out).size, ((Date.now() - t0) / 1000).toFixed(1) + 's');
} else if (mode === 'frames') {
  const a = Number(process.argv[3]), b = Number(process.argv[4]), outDir = process.argv[5];
  fs.mkdirSync(outDir, {recursive: true});
  const t1 = Date.now();
  for (let f = a; f < b; f++) {
    const b64 = await ev(`(()=>{window.MB.renderFrame(${f}); return document.getElementById('out').toDataURL('image/jpeg',0.95).slice(23);})()`);
    fs.writeFileSync(path.join(outDir, `f_${String(f).padStart(5, '0')}.jpg`), Buffer.from(b64, 'base64'));
    if ((f - a) % 50 === 49) console.log('frames', f + 1, ((Date.now() - t1) / 1000).toFixed(1) + 's');
  }
  console.log('frames-done', a, b, ((Date.now() - t1) / 1000).toFixed(1) + 's');
} else if (mode === 'video') {
  const a = Number(process.argv[3]), b = Number(process.argv[4]), out = process.argv[5];
  const b64 = await ev(`(async()=>{await window.MB.renderSegment(${a},${b},false); const buf=new Uint8Array(await window.MB.blob.arrayBuffer()); let s=''; const CH=0x8000; for(let i=0;i<buf.length;i+=CH) s+=String.fromCharCode.apply(null, buf.subarray(i,i+CH)); return btoa(s);})()`);
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('segment', a, b, out, fs.statSync(out).size, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
ws.close(); chrome.kill('SIGKILL'); server.close();
fs.rmSync(prof, {recursive: true, force: true});
process.exit(0);
