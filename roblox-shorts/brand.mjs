// brand.mjs - draws BloxTales' channel art: the mascot (the engine's classic avatar wearing the
// reference motorcycle helmet) and the channel's identity, from channels/bloxtales/brand/mascot.json.
//
//   node brand.mjs                all four assets
//   node brand.mjs thumbnail      just one
//
// Output: channels/bloxtales/brand/{avatar.png,banner.png,watermark.png,thumbnail.jpg}
// The sizes are the ones YouTube asks for. The look, the framing and the words come from mascot.json;
// nothing is decided here (the same rule as engines/flat/brand.mjs). The stills are drawn by the engine
// (lib/blocky/classic.js), not by an image generator, so the character is always this avatar.

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');   // served from the repo root: the page imports three from engines/flat
const OUT = path.join(HERE, '../channels/bloxtales/brand');
const LOOK = JSON.parse(fs.readFileSync(path.join(OUT, 'mascot.json'), 'utf8'));

const SPECS = [
  { kind: 'avatar', w: 800, h: 800, ext: 'png', note: 'shown in a circle: the helmet sits centre' },
  { kind: 'banner', w: 2560, h: 1440, ext: 'png', note: 'words inside the 1546 x 423 safe band' },
  { kind: 'watermark', w: 150, h: 150, ext: 'png', note: 'transparent, readable at 150 px' },
  { kind: 'thumbnail', w: 1280, h: 720, ext: 'jpg', note: 'the mascot and the channel name' },
];

const only = process.argv[2];
const wanted = SPECS.filter((s) => !only || s.kind === only);
if (!wanted.length) { console.error(`unknown asset "${only}" (have: ${SPECS.map((s) => s.kind).join(', ')})`); process.exit(1); }

// the page needs three as an ES module, and Chrome refuses modules over file://: serve this folder
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.wasm': 'application/wasm' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const file = path.join(ROOT, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(buf);
  });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const PORT = server.address().port;

const puppeteer = (await import('puppeteer')).default;
const exe = process.env.PUPPETEER_EXECUTABLE_PATH || undefined;
const browser = await puppeteer.launch({
  headless: true, executablePath: exe, protocolTimeout: 600000, timeout: 60000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--force-color-profile=srgb', '--disable-lcd-text', '--allow-file-access-from-files', '--enable-unsafe-swiftshader'],
});

fs.mkdirSync(OUT, { recursive: true });
for (const spec of wanted) {
  const page = await browser.newPage();
  await page.setViewport({ width: spec.w, height: spec.h, deviceScaleFactor: 1 });
  const url = `http://127.0.0.1:${PORT}/roblox-shorts/brand.html?kind=${spec.kind}&w=${spec.w}&h=${spec.h}&look=${encodeURIComponent(JSON.stringify(LOOK))}`;
  page.on('pageerror', (e) => console.log(`  PAGE ERROR: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') console.log(`  CONSOLE: ${m.text()}`); });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.READY === true, { timeout: 120000 });
  const file = path.join(OUT, `${spec.kind}.${spec.ext}`);
  await page.screenshot({ path: file, type: spec.ext === 'jpg' ? 'jpeg' : 'png', ...(spec.ext === 'jpg' ? { quality: 92 } : { omitBackground: spec.kind === 'watermark' }) });
  await page.close();
  const kb = (fs.statSync(file).size / 1024).toFixed(0);
  console.log(`${path.relative(path.join(HERE, '..'), file).padEnd(40)} ${spec.w}x${spec.h}  ${kb.padStart(5)} kB  ${spec.note}`);
}

await browser.close();
server.close();
console.log('\nbrand assets written');
