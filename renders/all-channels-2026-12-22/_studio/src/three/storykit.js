// Shared helpers for the Dec 19 other-channels batch (LOW-POLY look).
export const GOLD = '#e3b34a';
export const IVORY = '#f3efe6';
export const BG0 = '#0a0c12';

export function textPlane(ctx, text, { w = 900, h = 104, bg = BG0, fg = IVORY, font = 'bold 60px sans-serif', pw = 5.4, ph = 0.62 } = {}) {
  const { THREE, tex, add } = ctx;
  try {
    const cv = document.createElement('canvas'); const g = cv.getContext('2d'); g.font = font;
    const m = /(\d+)px/.exec(font); const px = m ? Number(m[1]) : 40;
    const tw = g.measureText(text).width;
    if (tw > w * 0.93) { const npx = Math.max(14, Math.floor(px * (w * 0.93) / tw)); font = font.replace(/\d+px/, npx + 'px'); }
  } catch (e) {}
  const t = tex.label(text, { w, h, bg, fg, font });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t }));
  add(mesh);
  return mesh;
}

// Plain dark end card: story name, verse reference, verse text, divider, gospel lines, question, footer.
// No cross, no "Bible" label, no story picture. Long lines wrap at word boundaries on a 2D canvas
// measured with the same font; the layout compresses slightly if a card runs tall.
export function revealCard(ctx, cfg) {
  const { cam, add, G, THREE } = ctx;
  ctx.LOC.space();
  ctx.post.bloom = 0.1;
  const BG = cfg.bg || BG0;
  const ACC = cfg.accent || GOLD;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), new THREE.MeshBasicMaterial({ color: BG }));
  bg.position.set(0, 0, -1.2); add(bg);
  const mg = document.createElement('canvas').getContext('2d');
  const wrapLines = (text, font, maxW = 1000) => {
    mg.font = font;
    const words = String(text).split(/\s+/);
    const lines = []; let line = '';
    for (const w of words) {
      const next = line ? line + ' ' + w : w;
      if (line && mg.measureText(next).width > maxW) { lines.push(line); line = w; } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const items = [];
  const push = (text, o, maxW = 1000) => { for (const ln of wrapLines(text, o.font, maxW)) items.push({ text: ln, ...o }); };
  push(cfg.story, { fg: ACC, font: 'bold 44px sans-serif', pw: 5.6, ph: 0.52, w: 1040, h: 96, step: 0.72, gap: 0 });
  push(cfg.ref, { fg: ACC, font: 'bold 52px sans-serif', pw: 4.8, ph: 0.58, w: 900, h: 88, step: 0.72, gap: 0 });
  for (const l of cfg.verse) push(l, { fg: '#e8e4d8', font: 'bold 37px sans-serif', pw: 5.8, ph: 0.54, w: 1040, h: 96, step: 0.56, gap: 0 });
  items.push({ divider: true, gap: 0.67 });
  for (const l of cfg.gospel) push(l, { fg: IVORY, font: 'bold 35px sans-serif', pw: 5.9, ph: 0.52, w: 1040, h: 96, step: 0.54, gap: 0 });
  items.push({ gap: 0.25 });
  for (const l of cfg.question) push(l, { fg: IVORY, font: 'bold 44px sans-serif', pw: 5.9, ph: 0.64, w: 1040, h: 96, step: 0.64, gap: 0 });
  items.push({ gap: 0.16 });
  push(cfg.footer || 'Y O U R   T U R N   ·   C O M M E N T', { fg: ACC, font: 'bold 30px sans-serif', pw: 5.0, ph: 0.36, w: 900, h: 64, step: 0.5, gap: 0 });
  const total = items.reduce((a, it) => a + (it.step ?? 0) + (it.gap ?? 0), 0) + 0.35;
  const k = Math.min(1, 8.35 / total);
  let y = 4.35 - (8.35 - total * k) / 2;
  for (const it of items) {
    if (it.divider) { y -= 0.12; add(G.box(1.1, 0.035, 0.02, new THREE.MeshBasicMaterial({ color: ACC }), [0, y + 0.05, 0.02])); y -= (0.55) * k; continue; }
    if (it.text === undefined) { y -= (it.gap ?? 0) * k; continue; }
    const p = textPlane(ctx, it.text, { w: it.w, h: it.h, bg: BG, fg: it.fg, font: it.font, pw: it.pw, ph: it.ph });
    p.position.set(0, y, 0);
    y -= it.step * k;
  }
  const dm = ctx.particles({ count: 70, area: [7, 9, 2], center: [0, 0, 1.5], velocity: [0.04, 0.12, 0], color: cfg.dust || '#ffe6a8', size: 0.025, opacity: 0.35, additive: true });
  return (t, p) => { dm(t); cam.move(p, [0, 0.15, 15.5], [0, -0.1, 14.2], [0, 0, 0], [0, 0, 0]); };
}

// Sticklabs: 3D stick figure with a big round smiley head (copied look from the Dec 18 Short).
export function makeStick(ctx, { body = '#232b3c', head = '#ffd83d', scale = 0.64, flip = false } = {}) {
  const { G, mat, add, THREE } = ctx;
  const root = new THREE.Group();
  const dark = mat(body, { rough: 0.65 });
  const headMat = mat(head, { rough: 0.5, emit: 0.08 });
  const black = mat('#14151a', { rough: 0.5 });
  const legs = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.17, 1.0, 0);
    pivot.add(G.cyl(0.085, 0.075, 0.98, dark, [0, -0.49, 0], 8));
    pivot.add(G.box(0.22, 0.1, 0.34, black, [0, -1.0, 0.08]));
    root.add(pivot); legs.push(pivot);
  }
  root.add(G.cyl(0.12, 0.13, 1.0, dark, [0, 1.5, 0], 8));
  const arms = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.2, 1.92, 0);
    pivot.add(G.cyl(0.075, 0.07, 0.86, dark, [0, -0.43, 0], 8));
    pivot.add(G.ball(0.11, dark, [0, -0.88, 0], 8));
    root.add(pivot); arms.push(pivot);
  }
  const headGrp = new THREE.Group(); headGrp.position.set(0, 2.62, 0);
  headGrp.add(G.ball(0.58, headMat, [0, 0, 0], 18));
  for (const sx of [-1, 1]) {
    const eye = G.ball(0.082, black, [sx * 0.2, 0.14, 0.5], 10); eye.scale.z = 0.6; headGrp.add(eye);
  }
  for (let i = 0; i < 7; i++) {
    const x = -0.26 + i * (0.52 / 6);
    const y = -0.09 - 0.115 * (1 - Math.pow(x / 0.27, 2));
    const z = Math.sqrt(Math.max(0.05, 0.58 * 0.58 - x * x - y * y));
    headGrp.add(G.box(0.085, 0.055, 0.05, black, [x, y, z]));
  }
  root.add(headGrp);
  root.scale.setScalar(scale);
  if (flip) root.scale.x *= -1;
  add(root);
  root.userData = { root, headGrp, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1] };
  return root;
}

export function poseStick(s, t, o = {}) {
  const u = s.userData; const walk = o.walk ?? 0;
  u.legL.rotation.x = (o.legL ?? 0) + Math.sin(walk) * 0.55;
  u.legR.rotation.x = (o.legR ?? 0) - Math.sin(walk) * 0.55;
  u.armL.rotation.z = -(o.armL ?? 0.22);
  u.armR.rotation.z = (o.armR ?? 0.22);
  u.armL.rotation.x = o.armLx ?? Math.sin(walk + Math.PI) * 0.35;
  u.armR.rotation.x = o.armRx ?? Math.sin(walk) * 0.35;
  u.headGrp.rotation.x = (o.lookX ?? 0) + Math.sin(t * 0.8) * 0.03;
  u.headGrp.rotation.y = (o.lookY ?? 0) + Math.sin(t * 0.6 + 1) * 0.05;
  u.root.position.y = (o.y ?? 0) + Math.abs(Math.sin(walk)) * 0.06 + (o.lift ?? 0);
}

export function actor(ctx, look, x, z, ry = Math.PI, y = 0) {
  const p = ctx.add(ctx.person(look)); p.position.set(x, y, z); p.rotation.y = ry; return p;
}

// Blitz Labs: Bolt the lab bot (mint body, dark visor, two bright eyes, antenna, little wheels).
export function makeBolt(ctx, { x = 0, z = 0, s = 1, ry = 0 } = {}) {
  const { G, mat, add, THREE } = ctx;
  const MINT = '#3df0c0', MINT2 = '#b7ff3a', GRAPH = '#1a2220';
  const root = new THREE.Group();
  root.add(G.box(0.72, 0.62, 0.55, mat('#e8f5f0', { rough: 0.4, coat: 0.5 }), [0, 0.72, 0]));
  root.add(G.box(0.74, 0.12, 0.57, mat(MINT, { rough: 0.35, emit: 0.45 }), [0, 0.42, 0]));
  root.add(G.box(0.56, 0.3, 0.08, mat(GRAPH, { rough: 0.25, coat: 0.6 }), [0, 0.82, 0.3]));
  for (const sx of [-1, 1]) root.add(G.box(0.11, 0.1, 0.04, mat(sx < 0 ? MINT : MINT2, { emit: 2.4 }), [sx * 0.14, 0.83, 0.35]));
  root.add(G.cyl(0.025, 0.025, 0.3, mat('#5d6b66', { metal: 0.6 }), [0, 1.18, 0], 6), G.ball(0.075, mat(MINT2, { emit: 2.2 }), [0, 1.36, 0], 10));
  for (const sx of [-1, 1]) {
    root.add(G.cyl(0.07, 0.07, 0.34, mat('#c9d8d2', { rough: 0.4 }), [sx * 0.5, 0.76, 0], 8));
    root.add(G.ball(0.1, mat(MINT, { rough: 0.4, emit: 0.5 }), [sx * 0.5, 0.57, 0], 8));
    const w = G.cyl(0.19, 0.19, 0.14, mat('#222b29', { rough: 0.7 }), [sx * 0.28, 0.19, 0], 12); w.rotation.z = Math.PI / 2; root.add(w);
  }
  root.position.set(x, 0, z); root.rotation.y = ry; root.scale.setScalar(s);
  add(root);
  return root;
}

// Small bread loaf and a clay jar, reused in the loaves / jars / wedding stories.
export function makeLoaf(ctx, p = [0, 0, 0], s = 1) {
  const { G, mat, add, THREE } = ctx;
  const g = new THREE.Group();
  g.add(G.ball(0.2 * s, mat('#b97a3c', { rough: 0.8 }), [0, 0.1 * s, 0], 10));
  g.children[0].scale.set(1.45, 0.72, 0.85);
  for (const dx of [-0.1, 0.05]) g.add(G.box(0.16 * s, 0.02 * s, 0.03 * s, mat('#e2b070', { rough: 0.8 }), [dx * s, 0.215 * s, 0.08 * s]));
  g.position.set(...p); add(g); return g;
}

export function makeJar(ctx, p = [0, 0, 0], s = 1, c = '#b56a3c') {
  const { G, mat, add, THREE } = ctx;
  const g = new THREE.Group();
  g.add(G.lathe([[0.05, 0], [0.2, 0.03], [0.26, 0.22], [0.22, 0.46], [0.12, 0.56], [0.15, 0.62]].map(([x, y]) => [x * s, y * s]), mat(c, { rough: 0.75 }), null, 12));
  g.position.set(...p); add(g); return g;
}

export function makeBasket(ctx, p = [0, 0, 0], s = 1) {
  const { G, mat, add, THREE } = ctx;
  const g = new THREE.Group();
  g.add(G.cyl(0.3 * s, 0.22 * s, 0.3 * s, mat('#a9854a', { rough: 0.9 }), [0, 0.15 * s, 0], 12));
  g.position.set(...p); add(g); return g;
}

export function dust(ctx, color = '#fff2b0', n = 36) {
  return ctx.particles({ count: n, area: [12, 4, 8], center: [0, 2, 0], velocity: [0.1, 0.08, 0], color, size: 0.03, opacity: 0.35, additive: true });
}
