// render.mjs — draws a channel script into a picture sequence and an mp4.
//
//   node render.mjs stills --channel channels/historycaps            one still per shot + a contact sheet
//   node render.mjs stills --channel channels/historycaps 3,7.5,12   stills at those seconds
//   node render.mjs video  --channel channels/historycaps            out/video.mp4 (voice + bed)
//        --res 720        smaller (default 1080x1920, 30 fps from the script)
//        --silent         picture only
//        --until 12       the first 12 seconds
//        --noindex        keep the frames out of stills/ (a video run)
//   node render.mjs check  --channel channels/historycaps            the beat/shot plan and total length
//   node render.mjs stills --channel channels/sticklabs --story story3d.json    the 3D cut of the same episode
//
// A script with "view": "3d" is drawn by player3d.html instead of player.html, and its output goes to
// stills-3d/ and out-3d/ so the 2D cut of the channel is left alone.
//
// The voice is made by the roblox-shorts voice tool (same timing.json format), so a channel can borrow it:
//   cd channels/<name> && node ../../../roblox-shorts/voice.mjs make --provider free --speed 2.1

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');   // the workspace: served, so the page can fetch channels/ and fonts/
const FF = (await import('ffmpeg-static')).default;

const argv = process.argv.slice(2);
const cmd = argv[0] ?? 'help';
const opt = (name, dflt = null) => { const i = argv.indexOf(name); return i > 0 ? argv[i + 1] : dflt; };
const flag = (name) => argv.includes(name);
const CH = opt('--channel');
if (cmd === 'help' || !CH) {
  console.log('usage: node render.mjs stills|video|check --channel channels/<name> [--res 720] [--until 12] [--silent]');
  process.exit(cmd === 'help' ? 0 : 1);
}
const CHDIR = path.resolve(ROOT, CH);
const STORY = opt('--story', 'story.json');
const storyFile = path.join(CHDIR, STORY);
if (!fs.existsSync(storyFile)) {
  const subs = fs.existsSync(path.join(CHDIR, 'episodes'))
    ? fs.readdirSync(path.join(CHDIR, 'episodes')).filter((d) => fs.existsSync(path.join(CHDIR, 'episodes', d, 'story.json')))
    : [];
  console.error(`no ${STORY} in ${CH}` + (subs.length ? ` - a channel folder holds the demo; the episodes are:\n  ${subs.map((d) => `${CH}/episodes/${d}`).join('\n  ')}` : ''));
  process.exit(1);
}
const script = JSON.parse(fs.readFileSync(path.join(CHDIR, STORY), 'utf8').replace(/^\uFEFF/, ''));
const SUFFIX = STORY === 'story.json' ? '' : '-' + STORY.replace(/^story\.?|\.json$/g, '').replace(/[^a-z0-9]+/gi, '');
const FPS = Number(script.fps ?? 30);
const RES = Number(opt('--res', 0)) || 0;
const Wpx = [540, 720, 1080, 1440, 2160].includes(RES) ? RES : (RES ? Math.round(RES) : 1080);
const Hpx = Math.round((Wpx * 16) / 9);
const ULTRA = Wpx > 1080;
if (script.size && !RES) console.log(`note: script.size ${script.size.join('x')} ignored; the engine draws 1080x1920 (--res 720 for a quick look, --res 2160 for 4K)`);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const file = path.join(ROOT, decodeURIComponent(url.pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(buf);
  });
});

if (cmd === 'check') {
  const timing = (() => { try { return JSON.parse(fs.readFileSync(path.join(CHDIR, 'voice/timing.json'), 'utf8')); } catch { return null; } })();
  const L = timing?.lines;
  let total = 0;
  (script.beats ?? []).forEach((b, i) => {
    const t = L?.[i];
    const s = t?.start ?? 0, e = t?.end ?? s + 2;
    total = (L?.[i + 1]?.start ?? e + (script.tail ?? 1.1));
    const shots = Array.isArray(b.shots) && b.shots.length ? b.shots : [{ on: 0, art: b.art }];
    console.log(`${String(i + 1).padStart(2)}  ${s.toFixed(2)}s +${(total - s).toFixed(2)}s  ${String(shots.length).padStart(2)} shots  ${(b.line ?? '').slice(0, 64)}`);
  });
  const run = script.run ?? script.ep ?? null;
  const title = script.title ?? null;
  const thumb = fs.existsSync(path.join(CHDIR, 'thumbnail.jpg'));
  console.log(`total ${total.toFixed(2)}s at ${FPS} fps · skin ${script.skin} · ${script.captions ?? 'karaoke'} captions`);
  console.log(`packaging: run ${run ?? 'NONE'} · title ${title ? `${title.length} chars, "${title}"` : 'NONE'} · thumbnail ${thumb ? 'present' : 'missing'}`);
  // hook gate. A Short is already playing when it lands in the feed, so the first frame has to be the
  // story's most arresting still - never a card announcing the video. See channels/RESEARCH-2026-12-02.md.
  const CARDS = ['headline', 'title', 'word', 'brand', 'card'];
  const first = script.beats?.[0]?.shots?.[0] ?? { art: script.beats?.[0]?.art };
  const named = first.headline && title && first.headline.trim().toLowerCase() === title.trim().toLowerCase();
  if (CARDS.includes(first.art)) console.log(`hook: FAIL first frame is a "${first.art}" card - open on the arrest still instead`);
  else if (named) console.log('hook: FAIL first frame says the title back to the viewer - open on the arrest still instead');
  else console.log(`hook: ok first frame is "${first.art}"${first.headline ? ` / ${first.headline}` : ''}`);
  if (!run) console.log('note: no "run" in this script, so the footer has no series number - see channels/HOW-WE-RUN-IT.md, rule 3');
  if (!title) console.log('note: no "title" in this script - see channels/HOW-WE-RUN-IT.md, rule 4');
  else if (title.length > 60) console.log(`note: title is ${title.length} characters; mobile truncates around 60 - see channels/HOW-WE-RUN-IT.md, rule 4`);
  process.exit(0);
}

// ---------------------------------------------------------------- browser
let puppeteer;
try { puppeteer = (await import('puppeteer')).default; } catch { console.error('Missing packages: run npm install in engines/flat'); process.exit(1); }
const exe = process.env.PUPPETEER_EXECUTABLE_PATH || undefined;
const browser = await puppeteer.launch({
  headless: true, executablePath: exe, protocolTimeout: 600000, timeout: 60000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--force-color-profile=srgb', '--disable-lcd-text', '--allow-file-access-from-files', '--enable-unsafe-swiftshader'],
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.error('[page]', m.text()); });
page.on('pageerror', (e) => console.error('[page]', e.message));
await page.setViewport({ width: Wpx, height: Hpx, deviceScaleFactor: 1 });
const PAGE = script.view === '3d' ? 'player3d.html' : 'player.html';
const url = `http://127.0.0.1:${port}/engines/flat/${PAGE}?channel=${encodeURIComponent(CH)}&story=${encodeURIComponent(STORY)}&scale=${(Wpx / 1080).toFixed(4)}&gl=${opt('--gl', '1')}`;
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.READY || window.FAILED, { timeout: 120000 });
const failed = await page.evaluate(() => window.FAILED);
if (failed) { console.error(failed); await browser.close(); server.close(); process.exit(1); }
const DUR = await page.evaluate(() => window.DUR);
const BEATS = await page.evaluate(() => window.BEATS);
const HAS_GRAB = await page.evaluate(() => typeof window.grab === 'function');
const frame = async (t) => {
  if (HAS_GRAB) { const b64 = await page.evaluate((v, q) => window.grab(v, q), t, 0.85); return Buffer.from(b64, 'base64'); }
  await page.evaluate((v) => window.frame(v), t);
  return page.screenshot({ type: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: Wpx, height: Hpx } });
};
const close = async () => { try { await browser.close(); } catch {} server.close(); };

// ---------------------------------------------------------------- stills
if (cmd === 'stills') {
  const dir = path.join(CHDIR, 'stills' + SUFFIX);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const arg = argv.slice(1).find((a, i, A) => /^[\d.,]+$/.test(a) && A[i - 1] !== '--res' && A[i - 1] !== '--channel');
  let times;
  if (arg) times = arg.split(',').map(Number).filter((x) => Number.isFinite(x));
  else {
    times = [];
    for (const b of BEATS) {
      // one still in the middle of every plan: the shot list of the beat
      const n = b.shots ?? 1, len = b.dur;
      for (let j = 0; j < n; j++) times.push(b.start + (len * (j + 0.55)) / n);
    }
  }
  times.sort((a, b) => a - b);
  const made = [];
  for (const t of times) {
    const buf = await frame(Math.min(t, DUR - 0.05));
    const name = `t${t.toFixed(2).padStart(6, '0')}.jpg`;
    fs.writeFileSync(path.join(dir, name), buf); made.push(name);
    console.log(`stills/${name}`);
  }
  // contact sheet: one picture of every still (a glob, so a missing file can never shift the grid)
  const cols = Math.min(made.length, 5), rows = Math.ceil(made.length / cols);
  const r = spawnSync(FF, ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', `${dir}/t*.jpg`, '-vf', `scale=300:-1,tile=${cols}x${rows}:padding=8:color=0x111111`, '-frames:v', '1', path.join(dir, 'sheet.jpg')], { encoding: 'utf8' });
  if (r.status) console.error('sheet failed:', (r.stderr || '').slice(0, 200)); else console.log(`stills/sheet.jpg (${made.length} pictures on one)`);
  await close(); process.exit(0);
}

// ---------------------------------------------------------------- video
if (cmd !== 'video') { await close(); process.exit(0); }
const until = Math.min(DUR, Number(opt('--until', DUR)));
const from = Math.max(0, Number(opt('--from', 0)) || 0);
const silent = flag('--silent');
const CRF = Number(opt('--crf', ULTRA ? 19 : 17));
const outDir = path.join(CHDIR, 'out' + SUFFIX); fs.mkdirSync(outDir, { recursive: true });
const outFile = opt('--out') ? path.resolve(opt('--out')) : path.join(outDir, 'video.mp4');
const picFile = outFile.replace(/\.mp4$/, '.picture.mp4');

// 1. sound: the voice, plus a bed made for this channel's mood (bed.mjs), mixed under it
const voice = path.join(CHDIR, 'voice/voice.mp3');
let base = null;
if (!silent && fs.existsSync(voice)) {
  const bedFile = path.join(outDir, 'bed.wav');
  const { makeBed } = await import('./bed.mjs');
  const haveBed = makeBed(bedFile, script.mood ?? 'paper', until + 1, FF);
  const mv = script.bedLevel ?? 0.16;
  base = path.join(outDir, 'base.wav');
  const a = ['-i', voice]; if (haveBed) a.push('-stream_loop', '-1', '-i', bedFile);
  const f = haveBed ? `[0:a]aresample=48000[v];[1:a]aresample=48000,volume=${mv}[m];[v][m]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]` : '[0:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11[a]';
  const r = spawnSync(FF, ['-v', 'error', '-y', ...a, '-filter_complex', f, '-map', '[a]', '-t', until.toFixed(3), base], { encoding: 'utf8' });
  if (r.status) { console.error('mix failed:', (r.stderr || '').slice(0, 300)); base = null; }
}
// 2. picture
const nStart = Math.round(from * FPS), nEnd = Math.round(until * FPS), N = nEnd - nStart;
const t0 = Date.now();
// the encode is part of the look: lanczos downscale, bt709 tags so a phone shows the same colour
// it was graded in, a higher quality target and a tune for flat graphics, still keyframe-aligned at 2 s
const ff = spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
  '-vf', 'scale=in_range=pc:out_range=tv:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(CRF), '-preset', 'medium', '-tune', 'animation',
  '-profile:v', 'high', '-level', ULTRA ? '5.1' : '4.2', '-g', String(Math.round(FPS * 2)), '-x264-params', 'aq-mode=3',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-movflags', '+faststart', picFile], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let n = nStart; n < nEnd; n++) {
  const buf = await frame(n / FPS);
  if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  if ((n - nStart) % 30 === 0) process.stdout.write(`\rframe ${n - nStart}/${N} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
ff.stdin.end(); await once(ff, 'close');
process.stdout.write('\n');
if (base) {
  // loudnorm upsamples the mix, so the AAC has to be pulled back to 48 kHz by hand or the file ships 96 kHz mono
  const r = spawnSync(FF, ['-v', 'error', '-y', '-i', picFile, '-i', base, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outFile], { encoding: 'utf8' });
  if (r.status) { console.error('mux failed:', (r.stderr || '').slice(0, 300)); fs.renameSync(picFile, outFile); }
  else fs.rmSync(picFile, { force: true });
} else fs.renameSync(picFile, outFile);
const mb = (fs.statSync(outFile).size / 1e6).toFixed(1);
console.log(`${outFile}  ${(until - from).toFixed(1)}s ${Wpx}x${Hpx} ${FPS}fps ${mb} MB  drawn in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
if (HAS_GRAB) console.log('grab ms', JSON.stringify(await page.evaluate(() => window.PROF)));
await close();
