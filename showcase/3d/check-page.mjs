// check-page.mjs — open the playable page like a person would and report what happens.
// Serves the folder, clicks every button, drags the camera, takes one picture at desktop size and one
// at phone size, and prints any page error. This is a check, not a test suite.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const file = path.join(HERE, decodeURIComponent(url.pathname));
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(buf);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

const url = `http://127.0.0.1:${server.address().port}/index.html`;
const shots = [];

// desktop
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => document.querySelector('canvas#gl'), { timeout: 30000 });
await new Promise((r) => setTimeout(r, 1200));
shots.push(['out/page-desktop.png', await page.screenshot({ type: 'png' })]);

// every button, then a different camera, then a drag
for (const act of ['walk', 'wave', 'jump', 'fall', 'look']) {
  await page.click(`[data-act="${act}"]`);
  await new Promise((r) => setTimeout(r, 350));
}
await page.click('[data-cam="close"]');
await new Promise((r) => setTimeout(r, 400));
shots.push(['out/page-close.png', await page.screenshot({ type: 'png' })]);

const canvas = await page.$('canvas#gl');
const box = await canvas.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await page.mouse.move(box.x + box.width / 2 + 220, box.y + box.height / 2 + 40, { steps: 12 });
await page.mouse.up();
await new Promise((r) => setTimeout(r, 400));
shots.push(['out/page-drag.png', await page.screenshot({ type: 'png' })]);

const state = await page.evaluate(() => ({
  shot: document.querySelectorAll('[data-cam].on')[0]?.textContent,
  orbitYaw: window.stage?.state?.orbit?.yaw,
}));

// phone
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(url, { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 1500));
shots.push(['out/page-phone.png', await page.screenshot({ type: 'png' })]);

const play = await page.evaluate(() => {
  const v = document.getElementById('clip');
  return { src: v.getAttribute('src'), exists: !!v };
});

for (const [name, buf] of shots) fs.writeFileSync(name, buf);
console.log(JSON.stringify({ state, play, errors, shots: shots.map((s) => s[0]) }, null, 1));
await browser.close();
server.close();
