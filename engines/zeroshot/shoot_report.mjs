// shoot_report.mjs — one clean screenshot of the cited report page, for the evidence monitor in the film.
// Usage: node engines/zeroshot/shoot_report.mjs <url> <out.png>
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve(import.meta.dirname, '../flat/package.json'));
const puppeteer = require('puppeteer');
const url = process.argv[2];
const out = path.resolve(process.argv[3]);
const browser = await puppeteer.launch({
  headless: true, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined, timeout: 60000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--force-color-profile=srgb', '--hide-scrollbars'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
browser.on('targetcreated', (t) => console.log('new target', t.type(), t.url()));
try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); } catch (e) { console.log('goto note:', e.message); }
for (let i = 0; i < 6; i++) {
  await new Promise((r) => setTimeout(r, 2500));
  const pages = await browser.pages();
  console.log('pages:', pages.map((p) => { try { return p.url(); } catch { return '?'; } }).join(' | '));
  const live = pages.filter((p) => { try { return p.url().startsWith('http'); } catch { return false; } });
  const target = live[live.length - 1] || page;
  try {
    await target.bringToFront();
    const txt = await target.evaluate(() => document.body ? document.body.innerText.slice(0, 300).replace(/\s+/g, ' ') : '');
    await target.screenshot({ path: out, type: 'png' });
    console.log(`saved ${out} via ${target.url()} text="${txt.slice(0, 160)}"`);
    await browser.close();
    process.exit(0);
  } catch (e) { console.log('try', i, 'failed:', e.message.slice(0, 80)); }
}
await browser.close();
process.exit(1);
