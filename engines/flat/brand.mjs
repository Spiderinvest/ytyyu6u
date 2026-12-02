// brand.mjs - draws each channel's branding from its identity rules.
//
//   node engines/flat/brand.mjs                      both channels
//   node engines/flat/brand.mjs braincheck           one channel
//
// Output: channels/<name>/brand/{avatar.png,banner.png,watermark.png,thumbnail.jpg}
// The sizes are the ones YouTube asks for. The mark, the ground and the type come from
// channels/<name>/channel.json under "identity"; nothing is decided here.
//
// Each asset also reports its yellow share, the number the drift test in the packs uses:
// Brain Check must be above 45% yellow, Wait, That Works?! below 8%.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const CHANNELS = {
  braincheck: { minYellow: 0.45, ground: 'yellow field' },
  waitthatworks: { maxYellow: 0.08, ground: 'white field' },
};

const SPECS = [
  { kind: 'avatar', w: 800, h: 800, ext: 'png' },
  { kind: 'banner', w: 2560, h: 1440, ext: 'png' },
  { kind: 'watermark', w: 150, h: 150, ext: 'png' },
  { kind: 'thumbnail', w: 1280, h: 720, ext: 'jpg' },
];

const only = process.argv[2];
const wanted = Object.keys(CHANNELS).filter((c) => !only || c === only);
if (!wanted.length) { console.error(`unknown channel "${only}" (have: ${Object.keys(CHANNELS).join(', ')})`); process.exit(1); }

const puppeteer = (await import('puppeteer')).default;
const exe = process.env.PUPPETEER_EXECUTABLE_PATH || undefined;
const browser = await puppeteer.launch({
  headless: true, executablePath: exe, protocolTimeout: 600000, timeout: 60000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--force-color-profile=srgb', '--disable-lcd-text', '--allow-file-access-from-files', '--enable-unsafe-swiftshader'],
});

const failures = [];
for (const ch of wanted) {
  const out = path.join(HERE, '../../channels', ch, 'brand');
  fs.mkdirSync(out, { recursive: true });
  console.log(`\n${ch}`);
  for (const spec of SPECS) {
    const page = await browser.newPage();
    await page.setViewport({ width: spec.w, height: spec.h, deviceScaleFactor: 1 });
    const url = `${pathToFileURL(path.join(HERE, 'brand.html')).href}?channel=${ch}&kind=${spec.kind}&w=${spec.w}&h=${spec.h}`;
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
    const share = await page.evaluate(() => window.YELLOW_SHARE ?? 0);
    const file = path.join(out, `${spec.kind}.${spec.ext}`);
    await page.screenshot({ path: file, type: spec.ext === 'jpg' ? 'jpeg' : 'png', ...(spec.ext === 'jpg' ? { quality: 92 } : {}) });
    await page.close();
    const pct = (share * 100).toFixed(1);
    // the drift rule is a frame rule; a thumbnail is the board, so only the field assets are held to it
    const held = spec.kind === 'avatar' || spec.kind === 'banner';
    const cfg = CHANNELS[ch];
    let verdict = '';
    if (held && cfg.minYellow != null && share < cfg.minYellow) { verdict = `  FAIL (needs >45% yellow)`; failures.push(`${ch}/${spec.kind}`); }
    if (held && cfg.maxYellow != null && share > cfg.maxYellow) { verdict = `  FAIL (needs <8% yellow)`; failures.push(`${ch}/${spec.kind}`); }
    console.log(`  ${spec.kind.padEnd(9)} ${spec.w}x${spec.h}  yellow ${pct.padStart(5)}%  ${path.relative(path.join(HERE, '../..'), file)}${verdict}`);
  }
}

await browser.close();
if (failures.length) { console.error(`\ndrift test failed: ${failures.join(', ')}`); process.exit(1); }
console.log('\nbrand assets written; field assets inside their yellow-share band');
