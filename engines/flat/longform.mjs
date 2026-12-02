// longform.mjs — one long-form video per channel.
//
// A long-form cut is three things joined: a new cold open, the channel's own cuts in run order as
// chapters, and a new close. The open and the close are ordinary episode stories drawn by the
// channel's own skin, so the footer, the voice and the look never change between a short and a long.
//
//   node engines/flat/longform.mjs plan  --channel channels/historycaps
//   node engines/flat/longform.mjs build --channel channels/historycaps [--res 720] [--voice-only]
//   node engines/flat/longform.mjs build --all
//   node engines/flat/longform.mjs verify longs/historycaps-the-run.mp4
//
// What a build writes:
//   channels/<ch>/longs/<slug>/intro/{story.json,voice/,out/video.mp4}
//   channels/<ch>/longs/<slug>/outro/{...}
//   longs/<ch>-<slug>.mp4            the assembled cut (720x1280, 30 fps, AAC 48k mono)
//   longs/<ch>-<slug>.json           the manifest: each chapter's start time, the packaging, the checks
//
// The spec is channels/<ch>/longform.json. The new lines in the open and the close are not allowed to
// add a fact the channel's own cuts do not already say on screen - that is what keeps a long-form from
// becoming a place to invent things (channels/HOW-WE-RUN-IT.md, rule 6 and the sources rule).

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const FF = (await import('ffmpeg-static')).default;
const VOICE = path.join(ROOT, 'roblox-shorts/voice.mjs');
const RENDER = path.join(HERE, 'render.mjs');
const NODE = process.execPath;

const argv = process.argv.slice(2);
const cmd = argv[0] ?? 'plan';
const opt = (name, dflt = null) => { const i = argv.indexOf(name); return i > 0 ? argv[i + 1] : dflt; };
const flag = (name) => argv.includes(name);
const RES = Number(opt('--res', 720)) || 720;

const rel = (p) => path.relative(ROOT, p);
const stamp = (t) => { const m = Math.floor(t / 60); const s = Math.round(t % 60); return m ? `${m}:${String(s).padStart(2, '0')}` : `0:${String(s).padStart(2, '0')}`; };

function die(msg) { console.error(msg); process.exit(1); }

function run(args, cwd, what) {
  console.log(`\n$ ${path.basename(args[0] === NODE ? args[1] : args[0])} ${args.slice(args[0] === NODE ? 2 : 1).join(' ')}   (${what})`);
  const r = spawnSync(args[0], args.slice(1), { cwd, stdio: 'inherit', env: process.env });
  if (r.status !== 0) die(`${what} failed (exit ${r.status})`);
}

const durations = new Map();
function duration(file) {
  if (durations.has(file)) return durations.get(file);
  const r = spawnSync(FF, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(r.stderr ?? '');
  if (!m) die(`cannot read the length of ${file}`);
  const d = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  durations.set(file, d);
  return d;
}

function specs() {
  const out = [];
  const only = opt('--channel');
  // --spec points at one file that is not channels/<ch>/longform.json, so a channel can carry a second
  // cut (an earlier run, a different set of chapters) without overwriting the spec it already has
  const single = opt('--spec');
  if (single) {
    const file = path.resolve(ROOT, single);
    if (!fs.existsSync(file)) die(`missing spec ${file}`);
    return [{ ch: path.basename(path.dirname(file)), spec: JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) }];
  }
  for (const ch of fs.readdirSync(path.join(ROOT, 'channels')).sort()) {
    const file = path.join(ROOT, 'channels', ch, 'longform.json');
    if (!fs.existsSync(file)) continue;
    if (only && path.resolve(ROOT, only) !== path.dirname(file)) continue;
    out.push({ ch, spec: JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) });
  }
  return out;
}

function layout(entry) {
  const { ch, spec } = entry;
  const base = path.join(ROOT, 'channels', ch, 'longs', spec.slug);
  const parts = [];
  if (spec.intro) parts.push({ name: 'intro', part: spec.intro, dir: path.join(base, 'intro') });
  if (spec.outro) parts.push({ name: 'outro', part: spec.outro, dir: path.join(base, 'outro') });
  const chapters = (spec.chapters ?? []).map((c, i) => ({ ...c, clip: path.join(ROOT, c.clip), n: i + 1 }));
  const file = path.join(ROOT, 'longs', spec.file ?? `${ch}-${spec.slug}.mp4`);
  return { base, parts, chapters, file };
}

function plan(entry) {
  const { ch, spec } = entry;
  const L = layout(entry);
  console.log(`\n## ${spec.title ?? ch}  (${rel(L.file)})`);
  let total = 0;
  for (const p of L.parts) {
    const f = path.join(p.dir, 'out/video.mp4');
    const d = fs.existsSync(f) ? duration(f) : 0;
    total += d;
    console.log(`  ${p.name.padEnd(6)} ${stamp(d).padStart(6)}  ${fs.existsSync(f) ? 'rendered' : 'not rendered yet'}`);
  }
  console.log(`  ${'---'}`);
  for (const c of L.chapters) {
    if (!fs.existsSync(c.clip)) die(`missing clip ${c.clip}`);
    const d = duration(c.clip);
    total += d;
    console.log(`  ${String(c.n).padStart(2)}. ${c.label ?? path.basename(c.clip).padEnd(40)} ${stamp(d).padStart(6)}  ${path.basename(c.clip)}`);
  }
  console.log(`  ${'---'}\n  total ${stamp(total)} (${total.toFixed(1)} s) at ${RES}p`);
  return total;
}

function chaptersBlock(rows) {
  return rows.map((r) => `${stamp(r.start)} ${r.label}`).join('\n');
}

function packaging(spec, rows) {
  const p = spec.packaging ?? {};
  const out = { ...p };
  if (typeof out.description === 'string') out.description = out.description.replace('{{chapters}}', chaptersBlock(rows));
  if (Array.isArray(out.description)) out.description = out.description.join('\n').replace('{{chapters}}', chaptersBlock(rows));
  out.chapters = rows;
  return out;
}

function build(entry) {
  const { spec } = entry;
  const L = layout(entry);
  fs.mkdirSync(path.join(ROOT, 'longs'), { recursive: true });

  for (const p of L.parts) {
    fs.mkdirSync(p.dir, { recursive: true });
    fs.writeFileSync(path.join(p.dir, 'story.json'), JSON.stringify(p.part.story, null, 2) + '\n');
    const speed = String(p.part.speed ?? spec.speed ?? 1);
    run([NODE, VOICE, 'make', '--provider', p.part.story.voice?.provider ?? 'free', '--speed', speed], p.dir, `${spec.slug}/${p.name} voice`);
    if (flag('--voice-only')) continue;
    run([NODE, RENDER, 'video', '--channel', rel(p.dir), '--res', String(RES)], ROOT, `${spec.slug}/${p.name} render`);
  }
  if (flag('--voice-only')) return null;

  // intro, then the chapters in run order, then the close - never outro before the chapters
  const part = (name) => L.parts.find((p) => p.name === name);
  const ordered = [];
  const intro = part('intro');
  if (intro) ordered.push({ label: intro.part.label ?? 'Opening', file: path.join(intro.dir, 'out/video.mp4'), kind: 'intro' });
  for (const c of L.chapters) ordered.push({ label: c.label ?? path.basename(c.clip, '.mp4'), file: c.clip, kind: 'chapter' });
  const outro = part('outro');
  if (outro) ordered.push({ label: outro.part.label ?? 'Close', file: path.join(outro.dir, 'out/video.mp4'), kind: 'outro' });
  for (const o of ordered) if (!fs.existsSync(o.file)) die(`missing ${o.file}`);

  // every chapter's start time, for the description's chapter list and the manifest
  let t = 0;
  const rows = ordered.map((o) => { const row = { label: o.label, start: Number(t.toFixed(2)), seconds: Number(duration(o.file).toFixed(2)), kind: o.kind }; t += row.seconds; return row; });

  const W = RES === 720 ? 720 : 1080, H = Math.round((W * 16) / 9);
  const args = [];
  for (const o of ordered) args.push('-i', o.file);
  const filters = [];
  ordered.forEach((_, i) => {
    filters.push(`[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p[v${i}]`);
    filters.push(`[${i}:a]aresample=48000,pan=mono|c0=c0[a${i}]`);
  });
  filters.push(ordered.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${ordered.length}:v=1:a=1[v][a]`);
  const crf = String(spec.crf ?? 25);
  run([FF, '-v', 'error', '-y', ...args, '-filter_complex', filters.join(';'), '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-crf', crf, '-preset', 'medium', '-tune', 'animation', '-pix_fmt', 'yuv420p',
    '-profile:v', 'high', '-level', '4.1', '-g', '60', '-x264-params', 'aq-mode=3',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '1',
    '-movflags', '+faststart', L.file], ROOT, `${spec.slug} assemble`);

  const seconds = duration(L.file);
  const manifest = {
    channel: spec.channel ?? entry.ch,
    slug: spec.slug,
    title: spec.packaging?.title ?? spec.title,
    file: rel(L.file),
    seconds: Number(seconds.toFixed(2)),
    resolution: `${W}x${H}`,
    fps: 30,
    made: new Date().toISOString(),
    chapters: rows,
    packaging: packaging(spec, rows),
    sources: spec.sources ?? [],
    notes: spec.notes ?? [],
  };
  fs.writeFileSync(L.file.replace(/\.mp4$/, '.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`\n${rel(L.file)}  ${stamp(seconds)}  ${(fs.statSync(L.file).size / 1048576).toFixed(1)} MB`);
  console.log(`${rel(L.file).replace(/\.mp4$/, '.json')}  (manifest: ${rows.length} chapters, ${manifest.packaging?.publish ? 'slot ' + manifest.packaging.publish : 'no slot set'})`);
  return manifest;
}

function verify(file) {
  if (!fs.existsSync(file)) die(`missing ${file}`);
  const r = spawnSync(FF, ['-v', 'error', '-i', file, '-f', 'null', '-'], { encoding: 'utf8' });
  const errs = (r.stderr ?? '').trim();
  const d = duration(file);
  const v = spawnSync(FF, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const streams = (v.stderr ?? '').split('\n').filter((l) => /Stream #/.test(l)).map((l) => l.trim());
  console.log(`${file}  ${stamp(d)}  ${(fs.statSync(file).size / 1048576).toFixed(1)} MB`);
  streams.forEach((s) => console.log('  ' + s));
  if (errs) { console.log('decode errors:\n' + errs.slice(0, 4000)); process.exitCode = 1; }
  else console.log('decode: 0 errors');
  if (d < 60) { console.log(`note: ${d.toFixed(1)} s is under a minute, which YouTube will treat as a short, not a long-form`); process.exitCode = 1; }
}

if (cmd === 'verify') { verify(path.resolve(ROOT, argv[1] ?? '')); }
else {
  const list = specs();
  if (!list.length) die('no channels/<ch>/longform.json found' + (opt('--channel') ? ` for ${opt('--channel')}` : ''));
  if (cmd === 'plan') list.forEach((e) => plan(e));
  else if (cmd === 'build') list.forEach((e) => { const m = build(e); if (m) plan(e); });
  else die('usage: node longform.mjs plan|build|verify --channel channels/<name> | --all | <file>');
}
