// zsSetsB.js — the evidence desk, the example chain, the age-14 test account, the feed wall,
// the signals console and the four-stage funnel.
import * as THREE from 'three';
import { Z, box, cyl, sph, plane, mat, glow, ring, glowSprite, blobShadow, labelPlane, iconPlane, iconTile, liveScreen, canvasTexture, makeCanvas, rr, setFont, person, express, poseArm, phone, lerp, clamp, smooth, ease, rng } from './zsKit.js';
import { cam, env, point, drift, bokehBackdrop } from './zsEnv.js';

// ---------------------------------------------------------------- video tiles
const CAT = {
  funny: ['#0f8f9c', '#0a4d7a', 'laugh'], game: ['#4b3bb0', '#1b1a63', 'game'], dance: ['#d0508f', '#5a2470', 'dance'],
  car: ['#d9662e', '#7a2c52', 'car'], fashion: ['#a83a8c', '#4a1f66', 'dress'], fitness: ['#1c8f6a', '#0f3f4f', 'fitness'],
  travel: ['#1f8fb5', '#123a62', 'plane'], lifestyle: ['#c98a22', '#6a2a2c', 'star'], promo: ['#b5412f', '#5a1420', 'link'],
  creator: ['#2a6fb0', '#173a66', 'user'], adult: ['#4a0f16', '#1c0408', 'lock'], music: ['#7a3bb0', '#2a1650', 'music'],
};
const tileTexCache = new Map();
export function tileTexture(kind, seed = 1, badge = null) {
  const key = `${kind}|${seed}|${badge}`; if (tileTexCache.has(key)) return tileTexCache.get(key);
  const cv = makeCanvas(320, 200); const x = cv.getContext('2d'); const [c1, c2] = CAT[kind] ?? CAT.funny; const g = x.createLinearGradient(0, 0, 320, 200); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 320, 200);
  const R = rng(seed * 31 + 3); x.globalAlpha = 0.2; for (let i = 0; i < 4; i++) { x.fillStyle = '#fff'; x.beginPath(); x.arc(R() * 320, R() * 200, 30 + R() * 60, 0, 7); x.fill(); } x.globalAlpha = 1;
  if (kind === 'adult') { x.fillStyle = 'rgba(226,75,64,0.25)'; x.fillRect(0, 0, 320, 200); }
  // simple figure glyphs
  if (kind === 'dance' || kind === 'fashion' || kind === 'lifestyle') { x.fillStyle = kind === 'lifestyle' ? '#ffe2a8' : '#ffd0e4'; x.beginPath(); x.arc(160, 62, 22, 0, 7); x.fill(); x.beginPath(); x.ellipse(160, 132, 30, 54, 0, 0, 7); x.fill(); }
  else { const ic = iconPlane; const im = iconTexCanvas(x, CAT[kind]?.[2] ?? 'star', 160, 92, 86, 'rgba(255,255,255,0.92)'); }
  x.fillStyle = 'rgba(4,8,16,0.86)'; x.fillRect(0, 158, 320, 42); x.fillStyle = '#eaf3fa'; setFont(x, 600, 20); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(({ funny: 'Funny', game: 'Gaming', dance: 'Dance', car: 'Cars', fashion: 'Fashion', fitness: 'Fitness', travel: 'Travel', lifestyle: 'Lifestyle', promo: 'Promo link', creator: 'Creator', adult: '18+ exclusive', music: 'Music' })[kind] ?? 'Video', 14, 179);
  if (kind === 'promo' || badge === 'link') { x.fillStyle = '#f0a43a'; x.beginPath(); x.arc(290, 30, 20, 0, 7); x.fill(); drawGlyph(x, 'link', 290, 30, 20, '#1c1204'); }
  if (kind === 'creator') { x.fillStyle = '#8ee9fa'; x.beginPath(); x.arc(38, 38, 22, 0, 7); x.fill(); x.fillStyle = '#173a66'; x.beginPath(); x.arc(38, 33, 9, 0, 7); x.fill(); x.beginPath(); x.ellipse(38, 54, 15, 10, 0, Math.PI, 0); x.fill(); }
  if (badge === 'play') { x.fillStyle = 'rgba(4,8,16,0.5)'; x.beginPath(); x.arc(160, 86, 28, 0, 7); x.fill(); drawGlyph(x, 'play', 164, 86, 24, '#fff'); }
  const t = canvasTexture(cv, 4); tileTexCache.set(key, t); return t;
}
function drawGlyph(x, k, cx, cy, s, color) {
  x.save(); x.translate(cx, cy); x.fillStyle = color; x.strokeStyle = color; x.lineWidth = s * 0.13; x.lineCap = 'round';
  if (k === 'link') { x.beginPath(); x.arc(-s * 0.18, 0, s * 0.2, Math.PI * 0.3, Math.PI * 1.7); x.stroke(); x.beginPath(); x.arc(s * 0.18, 0, s * 0.2, Math.PI * 1.3, Math.PI * 2.7); x.stroke(); x.beginPath(); x.moveTo(-s * 0.14, 0); x.lineTo(s * 0.14, 0); x.stroke(); }
  else if (k === 'play') { x.beginPath(); x.moveTo(-s * 0.22, -s * 0.3); x.lineTo(s * 0.34, 0); x.lineTo(-s * 0.22, s * 0.3); x.closePath(); x.fill(); }
  else if (k === 'lock') { rr(x, -s * 0.28, -s * 0.06, s * 0.56, s * 0.44, 6); x.fill(); x.beginPath(); x.arc(0, -s * 0.06, s * 0.2, Math.PI, 0); x.stroke(); }
  else if (k === 'user') { x.beginPath(); x.arc(0, -s * 0.16, s * 0.2, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, s * 0.38, s * 0.36, s * 0.28, 0, Math.PI, 0); x.fill(); }
  else if (k === 'star') { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.19 : 0.44) * s; x.lineTo(Math.cos(a) * r, Math.sin(a) * r + s * 0.02); } x.closePath(); x.fill(); }
  else if (k === 'plane') { x.beginPath(); x.moveTo(-s * 0.42, s * 0.04); x.lineTo(s * 0.44, -s * 0.28); x.lineTo(s * 0.16, s * 0.32); x.lineTo(s * 0.02, s * 0.08); x.closePath(); x.fill(); }
  else if (k === 'game') { rr(x, -s * 0.44, -s * 0.22, s * 0.88, s * 0.46, s * 0.2); x.fill(); x.fillStyle = 'rgba(20,20,40,0.85)'; x.fillRect(-s * 0.26, -s * 0.04, s * 0.24, s * 0.08); x.fillRect(-s * 0.18, -s * 0.12, s * 0.08, s * 0.24); x.beginPath(); x.arc(s * 0.2, -s * 0.08, s * 0.06, 0, 7); x.arc(s * 0.3, s * 0.08, s * 0.06, 0, 7); x.fill(); }
  else if (k === 'car') { x.beginPath(); x.moveTo(-s * 0.46, s * 0.2); x.lineTo(-s * 0.36, 0); x.lineTo(-s * 0.1, -s * 0.06); x.lineTo(s * 0.06, -s * 0.26); x.lineTo(s * 0.28, -s * 0.26); x.lineTo(s * 0.42, -s * 0.02); x.lineTo(s * 0.48, s * 0.04); x.lineTo(s * 0.48, s * 0.2); x.closePath(); x.fill(); x.fillStyle = 'rgba(10,14,26,0.9)'; x.beginPath(); x.arc(-s * 0.24, s * 0.22, s * 0.12, 0, 7); x.arc(s * 0.26, s * 0.22, s * 0.12, 0, 7); x.fill(); }
  else if (k === 'dress') { x.beginPath(); x.moveTo(-s * 0.14, -s * 0.4); x.lineTo(s * 0.14, -s * 0.4); x.lineTo(s * 0.12, -s * 0.1); x.lineTo(s * 0.4, s * 0.4); x.lineTo(-s * 0.4, s * 0.4); x.lineTo(-s * 0.12, -s * 0.1); x.closePath(); x.fill(); }
  else if (k === 'fitness') { x.fillRect(-s * 0.42, -s * 0.08, s * 0.14, s * 0.2); x.fillRect(s * 0.28, -s * 0.08, s * 0.14, s * 0.2); x.fillRect(-s * 0.24, -s * 0.16, s * 0.1, s * 0.36); x.fillRect(s * 0.14, -s * 0.16, s * 0.1, s * 0.36); x.fillRect(-s * 0.16, -s * 0.05, s * 0.32, s * 0.1); }
  else if (k === 'music') { x.beginPath(); x.ellipse(-s * 0.2, s * 0.26, s * 0.15, s * 0.11, -0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(s * 0.22, s * 0.18, s * 0.15, s * 0.11, -0.3, 0, 7); x.fill(); x.fillRect(-s * 0.12, -s * 0.28, s * 0.09, s * 0.56); x.fillRect(s * 0.3, -s * 0.36, s * 0.09, s * 0.56); }
  else if (k === 'laugh') { x.beginPath(); x.arc(0, 0, s * 0.44, 0, 7); x.fill(); x.fillStyle = 'rgba(16,24,36,0.92)'; x.beginPath(); x.arc(-s * 0.15, -s * 0.1, s * 0.06, 0, 7); x.arc(s * 0.15, -s * 0.1, s * 0.06, 0, 7); x.fill(); x.beginPath(); x.arc(0, s * 0.06, s * 0.22, 0.12, Math.PI - 0.12); x.lineWidth = s * 0.08; x.strokeStyle = 'rgba(16,24,36,0.92)'; x.stroke(); }
  else { x.beginPath(); x.arc(0, 0, s * 0.36, 0, 7); x.fill(); }
  x.restore();
}
function iconTexCanvas(x, k, cx, cy, s, color) { drawGlyph(x, k, cx, cy, s, color); }

// a 3D tile: framed card with a video face
export function videoTile(kind, { w = 1.12, h = 0.7, seed = 1, badge = 'play', border = null } = {}) {
  const g = new THREE.Group();
  const back = box(w + 0.05, h + 0.05, 0.07, '#0d1c2f', { tex: 'metal' }); g.add(back);
  const tex = tileTexture(kind, seed, badge);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = 0.04; g.add(face);
  if (border) { const b = box(w + 0.1, h + 0.1, 0.03, border, { e: border, ei: 0.8 }); b.position.z = -0.02; g.add(b); g.userData.border = b; }
  g.userData.w = w; g.userData.h = h; g.userData.kind = kind;
  return g;
}

// a shared wall of 15 tiles (5 x 3), animated by the caller
function feedWallGroup(world, kinds, { x = 0, y = 2.5, z = -1.4, cols = 5, rows = 3, gapX = 1.32, gapY = 0.9, badge = 'play', seed0 = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g); const tiles = [];
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols, r = Math.floor(i / cols); const kind = kinds[i % kinds.length];
    const t = videoTile(kind, { seed: seed0 + i, badge, border: i === 0 ? Z.cyan : null });
    t.position.set((c - (cols - 1) / 2) * gapX, ((rows - 1) / 2 - r) * gapY, 0); t.userData.c = c; t.userData.r = r; t.userData.i = i; g.add(t); tiles.push(t);
  }
  return { g, tiles };
}
// swap the face of a tile to another kind (cheap: swap material map)
function setTileKind(t, kind, badge = 'play', seed = 1) { t.children[1].material.map = tileTexture(kind, seed, badge); t.userData.kind = kind; }

function roomFloor(world, color = '#0d1d31') { const fl = box(22, 0.3, 14, color, { tex: 'tile', rep: [9, 6] }); fl.position.set(0, -0.15, 1.0); world.add(fl); }
function backWall(world, z = -3.4, color = '#0c1c30') { const b = box(22, 9, 0.3, color, { tex: 'wall', rep: [7, 3] }); b.position.set(0, 3.4, z); world.add(b); }

const artsB = {
  // =============================================================== evidence desk (with the report)
  evidenceDesk(c) {
    const { world } = c; const m = c.p.mode ?? 'wide'; env(c, '#040912', 9, 34);
    backWall(world, -3.6, '#0b1a2d');
    roomFloor(world, '#0a182a');
    const top = box(7.2, 0.14, 2.9, '#1a314a', { tex: 'wood', rep: [3, 1] }); top.position.set(0, 0.95, 0.15); world.add(top);
    for (const s of [-1, 1]) { const side = box(0.16, 0.95, 2.6, '#12243a'); side.position.set(s * 3.2, 0.48, 0.15); world.add(side); }
    blobShadow(world, 0, 0.7, 4.0, 1.3, 0.45);
    // monitor right of centre showing the report cover
    const drawRep = (ctx, W, H, t, cc, st) => {
      ctx.fillStyle = '#071322'; ctx.fillRect(0, 0, W, H); const S = W / 1000;
      ctx.fillStyle = Z.cyan; setFont(ctx, 700, 28 * S, 'Oswald'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('S O U R C E   ·   R E P O R T', 54 * S, 74 * S);
      ctx.fillStyle = '#eef5fb'; setFont(ctx, 800, 84 * S, 'Oswald'); ctx.fillText('Revealing Reality', 54 * S, 190 * S);
      ctx.fillStyle = '#d7e4ef'; setFont(ctx, 700, 50 * S, 'Oswald'); ctx.fillText('The OnlyFans Funnel', 54 * S, 274 * S); ctx.fillText('on Social Media', 54 * S, 340 * S);
      const grd = ctx.createLinearGradient(0, H - 150 * S, 0, H); grd.addColorStop(0, 'rgba(39,211,242,0)'); grd.addColorStop(1, 'rgba(39,211,242,0.18)'); ctx.fillStyle = grd; ctx.fillRect(0, H - 150 * S, W, 150 * S);
      ctx.fillStyle = Z.cyan; rr(ctx, 54 * S, H - 96 * S, 520 * S, 54 * S, 27 * S); ctx.fill(); ctx.fillStyle = '#05101c'; setFont(ctx, 700, 24 * S, 'Inter'); ctx.fillText('think.revealingreality.co.uk/onlyfansfunnel', 78 * S, H - 68 * S);
      // decorative document lines: a neutral stand-in, not quotes
      for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(160,190,215,0.28)'; rr(ctx, 640 * S, 150 * S + i * 34 * S, (290 - i * 60) * S, 10 * S, 5 * S); ctx.fill(); }
    };
    const g = new THREE.Group(); g.position.set(0.75, 2.0, -0.75); world.add(g);
    g.add(box(2.62, 1.5, 0.08, '#0a1524')); const scr = liveScreen(2.5, 1.42, 1000, 568, drawRep); scr.position.z = 0.045; g.add(scr);
    const st = box(0.16, 0.44, 0.12, '#12233a'); st.position.set(0, -0.95, -0.1); g.add(st); const ft = box(0.8, 0.05, 0.44, '#152b44'); ft.position.set(0, -1.17, -0.06); g.add(ft);
    const mg = glowSprite('#27d3f2', 3.6, 0.12); mg.position.set(0.75, 2.0, -0.6); world.add(mg);
    // printed report folder on the desk with a magnifier
    const fold = new THREE.Group(); fold.position.set(-1.35, 1.06, 0.95); fold.rotation.y = 0.28; world.add(fold);
    const f1 = box(1.7, 0.06, 2.1, '#e9eff5', { tex: 'paper' }); fold.add(f1); const f2 = box(1.74, 0.03, 0.5, Z.cyan); f2.position.set(0, 0.035, -0.78); fold.add(f2);
    const flab = labelPlane([{ s: 'REVEALING REALITY', w: 700, k: 0.62, c: Z.cyan }, { s: 'The OnlyFans Funnel', w: 700, k: 1.2 }, { s: 'on Social Media', w: 700, k: 1.2 }], { w: 1.36, h: 0.78, pxW: 640, transparent: true, color: '#12243a', align: 'left', size: 0.42 }); flab.rotation.x = -Math.PI / 2; flab.position.set(0.02, 0.04, 0.05); fold.add(flab);
    // magnifier: ring + handle
    const mag = new THREE.Group(); world.add(mag);
    const mring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 10, 36), mat(Z.cyan, { e: Z.cyan, ei: 0.5 })); mag.add(mring);
    const lensM = new THREE.Mesh(new THREE.CircleGeometry(0.34, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fe6f7'), transparent: true, opacity: 0.22, toneMapped: false, side: THREE.DoubleSide })); mag.add(lensM);
    const handle = cyl(0.05, 0.065, 0.62, 10, '#1d3b59'); handle.position.set(0.5, -0.44, 0); handle.rotation.z = -0.78; mag.add(handle);
    mag.position.set(-1.55, 1.38, 0.9); mag.rotation.set(-1.15, 0.25, 0.3);
    // lamp + mug + notes
    const lg = glowSprite('#f0a43a', 2.4, 0.3); lg.position.set(-2.8, 2.0, -0.9); world.add(lg);
    const lampShade = cyl(0.12, 0.3, 0.34, 16, '#e8c890', { e: '#f0a43a', ei: 0.5 }); lampShade.position.set(-2.75, 2.2, -1.0); world.add(lampShade);
    point(world, '#f0c48a', 7, 7, -2.5, 2.3, -0.4);
    const notes = [['#f0a43a', -2.45, 1.04, 1.2, 0.3], ['#27d3f2', -2.0, 1.04, 1.55, -0.2]].map(([col, x, y, z, ry]) => { const n = box(0.34, 0.012, 0.34, col, { tex: 'paper' }); n.position.set(x, y, z); n.rotation.y = ry; world.add(n); return n; });
    if (m === 'lens') cam(c, -0.5, 1.85, 4.3, -0.7, 1.3, 0.5, 32);
    else if (m === 'report' || m === 'report2') cam(c, 0.2, 1.9, 5.6, 0.15, 1.75, -0.4, 32);
    else cam(c, 0.2, 2.0, 7.0, 0.0, 1.55, -0.2, 33);
    world.userData = { kind: 'evidenceDesk', m, scr, mag, mg, lg };
  },

  // =============================================================== chain: TikTok -> Instagram -> link hub -> subscription
  chain(c) {
    const { world } = c; env(c, '#050a13', 10, 36);
    bokehBackdrop(world, { z: -5, y: 1.4, spots: [[200, 200, 230, '#27d3f2', 0.16], [1080, 480, 250, '#7a1f1f', 0.16]] });
    roomFloor(world, '#0c1c30');
    const steps = [['TikTok', 'music', '#27d3f2', 'MAINSTREAM ACCOUNT'], ['Instagram', 'camera', '#8ee9fa', 'ANOTHER PROFILE'], ['Link hub', 'link', '#f0a43a', 'LINK-IN-BIO PAGE'], ['Subscription platform', 'lock', '#e24b40', 'ADULT DESTINATION']];
    const xs = [-3.3, -1.1, 1.1, 3.3]; const nodes = [];
    steps.forEach(([name, ic, col, sub], i) => {
      const g = new THREE.Group(); g.position.set(xs[i], 0, 1.22); world.add(g);
      const base = box(0.92, 0.16, 0.56, '#122740', { tex: 'metal' }); base.position.y = 0.08; g.add(base);
      const post = cyl(0.06, 0.07, 0.5, 10, '#1e3d5b'); post.position.y = 0.4; g.add(post);
      const plaque = new THREE.Group(); plaque.position.y = 1.42; g.add(plaque);
      const body = box(1.72, 1.26, 0.1, '#0f2338', { tex: 'metal' }); plaque.add(body);
      const rim = box(1.78, 1.32, 0.05, col, { e: col, ei: 0.15 }); rim.position.z = -0.04; plaque.add(rim);
      const tile = iconTile(ic, col, { size: 0.5 }); tile.position.y = 0.28; tile.position.z = 0.08; plaque.add(tile);
      const nm = labelPlane([{ s: name, w: 700, k: 1.0 }], { w: 1.56, h: 0.32, pxW: 512, transparent: true, color: '#eef5fb', align: 'center', size: 0.8 }); nm.position.set(0, -0.2, 0.06); plaque.add(nm);
      const sb = labelPlane(sub, { w: 1.56, h: 0.22, pxW: 512, transparent: true, color: col, align: 'center', size: 0.68, weight: 700 }); sb.position.set(0, -0.43, 0.06); plaque.add(sb);
      const gl = glowSprite(col, 2.2, 0.0, true); gl.position.set(0, 1.42, 0.25); g.add(gl);
      blobShadow(world, xs[i], 1.22, 0.7, 0.5, 0.4, 0.02);
      nodes.push({ g, plaque, gl, col });
    });
    // connectors: glowing bars with arrow heads between the plaques
    const links = [];
    for (let i = 0; i < 3; i++) {
      const a = xs[i] + 0.9, b = xs[i + 1] - 0.9, mid = (a + b) / 2, w = b - a;
      const bar = box(w - 0.22, 0.06, 0.06, '#27d3f2', { e: '#27d3f2', ei: 1 }); bar.position.set(mid - 0.06, 1.42, 1.22); world.add(bar);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), mat('#27d3f2', { e: '#27d3f2', ei: 1 })); head.rotation.z = -Math.PI / 2; head.rotation.y = Math.PI / 4; head.position.set(b - 0.1, 1.42, 1.22); world.add(head);
      const gl = glowSprite('#27d3f2', 1.1, 0.0); gl.position.set(mid, 1.42, 1.3); world.add(gl);
      links.push({ bar, head, gl });
    }
    // a 14-year-old / a child silhouette watching at the left is NOT here; this shot is the documented example path
    cam(c, 0.0 + 0.5 * smooth(clamp(c.k * 1.05)), 1.62 + 0.5 * smooth(clamp(c.k * 1.05)), 9.0, 0.0 + 0.3 * smooth(clamp(c.k * 1.05)), 1.52, 0.6, 33);
    world.userData = { kind: 'chain', nodes, links, xs };
  },

  // =============================================================== age-14 test account and its recommendations
  age14(c) {
    const { world } = c; env(c, '#050a13', 10, 36);
    bokehBackdrop(world, { z: -5, y: 1.3, spots: [[220, 180, 220, '#27d3f2', 0.18], [1060, 520, 240, '#4b3bb0', 0.2]] });
    const top = box(8, 0.16, 3.4, '#172c44', { tex: 'wood', rep: [3, 1] }); top.position.set(0, 0.85, 0.1); world.add(top);
    const drawT = (ctx, W, H, t, cc, st) => {
      ctx.fillStyle = '#061120'; ctx.fillRect(0, 0, W, H); const S = W / 900; ctx.textBaseline = 'middle';
      // left: the registered account card
      ctx.fillStyle = '#0e2238'; rr(ctx, 30 * S, 30 * S, 300 * S, H - 60 * S, 22 * S); ctx.fill(); ctx.strokeStyle = 'rgba(39,211,242,0.5)'; ctx.lineWidth = 3 * S; rr(ctx, 30 * S, 30 * S, 300 * S, H - 60 * S, 22 * S); ctx.stroke();
      ctx.fillStyle = '#eaf3fa'; setFont(ctx, 700, 24 * S, 'Oswald'); ctx.textAlign = 'left'; ctx.fillText('ACCOUNT REGISTERED AS', 58 * S, 82 * S);
      ctx.fillStyle = Z.cyan; setFont(ctx, 800, 104 * S, 'Oswald'); ctx.fillText('AGE 14', 58 * S, 176 * S);
      ctx.fillStyle = '#8aa2b8'; setFont(ctx, 600, 22 * S, 'Inter'); ctx.fillText('interacted with the content', 58 * S, 256 * S);
      // avatar
      ctx.fillStyle = '#1b3a57'; ctx.beginPath(); ctx.arc(110 * S, 372 * S, 46 * S, 0, 7); ctx.fill(); ctx.fillStyle = '#8ee9fa'; ctx.beginPath(); ctx.arc(110 * S, 360 * S, 17 * S, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(110 * S, 404 * S, 30 * S, 20 * S, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#dbe8f2'; setFont(ctx, 600, 24 * S, 'Inter'); ctx.fillText('new user', 172 * S, 360 * S); ctx.fillStyle = '#8aa2b8'; ctx.fillText('no search history', 172 * S, 394 * S);
      ctx.fillStyle = '#0e2238'; rr(ctx, 58 * S, 448 * S, 244 * S, 54 * S, 27 * S); ctx.fill(); ctx.fillStyle = Z.amber; setFont(ctx, 700, 22 * S, 'Inter'); ctx.fillText('interacted', 58 * S + 44 * S, 476 * S);
      // right: recommended grid fills up
      ctx.fillStyle = Z.cyan; setFont(ctx, 700, 24 * S, 'Oswald'); ctx.fillText('RECOMMENDED NEXT', 372 * S, 62 * S);
      const fill = Math.round(clamp(st.k * 1.25) * 12);
      const kinds = [['dance', 0], ['dance', 0], ['promo', 1], ['dance', 0], ['adult', 2], ['promo', 1], ['promo', 1], ['adult', 2], ['dance', 0], ['promo', 1], ['adult', 2], ['adult', 2]];
      for (let i = 0; i < 12; i++) {
        const c = i % 4, r = Math.floor(i / 4), x = 372 * S + c * 126 * S, y = 96 * S + r * 126 * S, on = i < fill;
        const [kind, lv] = kinds[i]; const [c1, c2] = CAT[kind];
        ctx.globalAlpha = on ? 1 : 0.16; const g = ctx.createLinearGradient(x, y, x + 114 * S, y + 114 * S); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; rr(ctx, x, y, 114 * S, 114 * S, 14 * S); ctx.fill();
        drawGlyph(ctx, ['dance', 'link', 'lock'][lv], x + 57 * S, y + 50 * S, 44 * S, kind === 'dance' && lv === 0 ? '#ffd0e4' : 'rgba(255,255,255,0.95)');
        if (lv === 0) { ctx.fillStyle = 'rgba(255,208,228,0.9)'; ctx.beginPath(); ctx.arc(x + 57 * S, y + 32 * S, 13 * S, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 57 * S, y + 74 * S, 18 * S, 28 * S, 0, 0, 7); ctx.fill(); }
        if (on && i >= fill - 2) { ctx.strokeStyle = Z.cyan; ctx.lineWidth = 4 * S; rr(ctx, x, y, 114 * S, 114 * S, 14 * S); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    };
    const g = new THREE.Group(); g.position.set(0.0, 1.85, 0.1); g.rotation.y = -0.08; world.add(g);
    g.add(box(2.82, 1.72, 0.08, '#0a1524')); const scr = liveScreen(2.7, 1.62, 900, 540, drawT); scr.position.z = 0.045; g.add(scr);
    const stand = box(0.22, 0.62, 0.2, '#12243a'); stand.position.set(0, -1.12, -0.12); g.add(stand); const foot = box(1.2, 0.07, 0.6, '#152b44'); foot.position.set(0, -1.45, -0.05); g.add(foot);
    const gl = glowSprite('#27d3f2', 4.0, 0.14); gl.position.set(0, 1.85, 0.35); world.add(gl);
    point(world, '#9fe6f7', 5.5, 7, 0, 1.9, 1.3);
    // phone showing the same account beside it
    const mp = phone({ w: 0.5, h: 1.0, screen: { pxW: 270, pxH: 540, draw: (ctx, W, H, t, cc, st) => { ctx.fillStyle = '#07101c'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#0e2238'; rr(ctx, 24, 60, W - 48, 150, 20); ctx.fill(); ctx.fillStyle = Z.cyan; setFont(ctx, 800, 64, 'Oswald'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AGE 14', W / 2, 134); for (let i = 0; i < 6; i++) { const c1 = CAT[['dance', 'promo', 'adult'][i % 3]][0]; ctx.fillStyle = c1; ctx.globalAlpha = clamp(st.k * 1.4 - i * 0.15); rr(ctx, 24 + (i % 2) * 118, 236 + Math.floor(i / 2) * 92, 104, 80, 12); ctx.fill(); } ctx.globalAlpha = 1; } } });
    mp.position.set(-2.35, 1.42, 1.1); mp.rotation.set(-0.1, 0.38, 0); world.add(mp); blobShadow(world, -2.35, 1.1, 0.4, 0.3, 0.4, 0.94);
    cam(c, -0.35, 1.9, 5.2, -0.1, 1.8, 0.1, 32);
    world.userData = { kind: 'age14', scr, mp };
  },

  // =============================================================== the feed wall: what a recommendation system shows
  feedWall(c) {
    const { world } = c; const m = c.p.mode ?? 'pick'; env(c, '#050a13', 11, 40);
    backWall(world, -3.0, '#0a182a'); roomFloor(world, '#0b1a2d');
    const W = feedWallGroup(world, ['funny', 'game', 'dance', 'lifestyle', 'car', 'fashion', 'music', 'funny', 'travel', 'fitness', 'creator', 'lifestyle', 'game', 'dance', 'travel'], { x: 0, y: 2.55, z: -1.6 });
    const glowW = glowSprite('#27d3f2', 9, 0.12); glowW.position.set(0, 2.5, -1.3); world.add(glowW);
    // a young viewer in the foreground, seen from behind-left, looking at the wall
    const kid = person({ kid: true, top: '#d7a23c', topType: 'shirt', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', scale: 0.8 });
    kid.position.set(-0.1, 0, 2.35); kid.rotation.y = Math.PI + 0.1; world.add(kid); blobShadow(world, -0.1, 2.35, 0.5, 0.4, 0.5);
    poseArm(kid, 'L', -0.1, 0, -0.08, -0.2); poseArm(kid, 'R', -0.1, 0, 0.08, -0.2);
    // a 3D search / ask bar object (used by ask + find)
    const barG = new THREE.Group(); barG.position.set(0, 1.5, 2.9); world.add(barG);
    const barBody = box(3.6, 0.5, 0.12, '#0e2238', { tex: 'metal' }); barG.add(barBody); const barEdge = box(3.66, 0.56, 0.05, Z.cyan, { e: Z.cyan, ei: 0.5 }); barEdge.position.z = -0.05; barG.add(barEdge);
    const barIc = iconPlane('search', 0.3, Z.cyan); barIc.position.set(-1.5, 0, 0.08); barG.add(barIc);
    const barCv = makeCanvas(620, 70); const bc = barCv.getContext('2d'); bc.fillStyle = '#5d7b99'; setFont(bc, 500, 34, 'Inter'); bc.textBaseline = 'middle'; bc.fillText('Search', 10, 38); const barTex = canvasTexture(barCv); const barTxt = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.3), new THREE.MeshBasicMaterial({ map: barTex, transparent: true, toneMapped: false })); barTxt.position.set(0.15, 0, 0.08); barG.add(barTxt);
    const caret = box(0.03, 0.28, 0.02, Z.cyan, { e: Z.cyan, ei: 1 }); caret.position.set(-0.95, 0, 0.085); barG.add(caret); barG.visible = false;
    // a "never searched" empty box for the search mode
    const nix = labelPlane(['never searched'], { w: 1.5, h: 0.3, pxW: 420, transparent: true, color: Z.amber, align: 'center', size: 0.66, weight: 700 }); nix.position.set(0, 1.88, 2.9); world.add(nix); nix.visible = false;
    if (m === 'child' || m === 'drift') cam(c, 1.2, 1.75, 5.6, 0.05, 1.55, 0.6, 32);
    else if (m === 'creators') cam(c, -1.6, 2.2, 5.2, 0.0, 2.0, -0.6, 33);
    else if (m === 'ask' || m === 'find') cam(c, 0.3, 1.9, 5.6, 0.0, 1.7, 0.8, 32);
    else cam(c, 0.0, 2.05, 6.0, 0.0, 1.8, -0.4, 33);
    world.userData = { kind: 'feedWall', m, wall: W, kid, barG, caret, barTxt, nix, glowW };
  },

  // =============================================================== the signals console + the search-less path
  algo(c) {
    const { world } = c; const m = c.p.mode ?? 'signals'; env(c, '#050a13', 11, 40);
    if (m === 'search') {
      backWall(world, -3.2, '#0a182a'); roomFloor(world, '#0b1a2d');
      // feed conveyor: tiles slide from left to right and drop into a red "18+" doorway on the right
      const tiles = []; for (let i = 0; i < 7; i++) { const t = videoTile(['dance', 'promo', 'lifestyle', 'promo', 'creator', 'promo', 'adult'][i], { seed: 40 + i, badge: i > 2 ? 'link' : 'play' }); t.position.set(0, 1.9, -0.6); world.add(t); tiles.push(t); }
      const door = new THREE.Group(); door.position.set(3.7, 0, -0.2); world.add(door);
      door.add(box(0.34, 2.5, 2.2, '#12243a')); const dd = box(0.12, 2.1, 1.6, '#4a1418'); dd.position.set(-0.16, 0, 0); door.add(dd);
      const bT = labelPlane('18+', { w: 0.9, h: 0.5, pxW: 260, transparent: true, color: '#ff8a80', align: 'center', size: 0.95, weight: 800 }); bT.rotation.y = -Math.PI / 2; bT.position.set(-0.24, 1.55, 0); door.add(bT); const redGl = glowSprite('#e24b40', 3.4, 0.34); redGl.position.set(3.3, 1.5, 0); world.add(redGl); point(world, '#e24b40', 9, 7, 3.1, 1.5, 0.8);
      // the search bar stays empty in the foreground
      const barG = new THREE.Group(); barG.position.set(-0.4, 1.15, 2.6); world.add(barG);
      barG.add(box(3.8, 0.56, 0.14, '#0e2238', { tex: 'metal' })); const be = box(3.86, 0.62, 0.05, Z.cyan, { e: Z.cyan, ei: 0.6 }); be.position.z = -0.05; barG.add(be);
      const ic = iconPlane('search', 0.34, Z.cyan); ic.position.set(-1.6, 0, 0.09); barG.add(ic);
      const cv = makeCanvas(700, 80); const bc = cv.getContext('2d'); bc.fillStyle = '#6d859c'; setFont(bc, 500, 38, 'Inter'); bc.textBaseline = 'middle'; bc.fillText('Search', 8, 42); const tx = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.32), new THREE.MeshBasicMaterial({ map: canvasTexture(cv), transparent: true, toneMapped: false })); tx.position.set(0.1, 0, 0.09); barG.add(tx);
      const caret = box(0.035, 0.3, 0.02, Z.cyan, { e: Z.cyan, ei: 1 }); caret.position.set(-0.96, 0, 0.095); barG.add(caret);
      const lab = labelPlane(['no search needed'], { w: 1.9, h: 0.34, pxW: 520, transparent: true, color: Z.amber, align: 'center', size: 0.68, weight: 700 }); lab.position.set(-0.4, 1.62, 2.6); world.add(lab);
      cam(c, 0.1, 1.7, 6.2, 0.3, 1.5, 0.0, 34);
      world.userData = { kind: 'algo', m, tiles, redGl, caret, lab };
      return;
    }
    // signals: three dials on a console in front of the feed wall
    backWall(world, -3.4, '#0a182a'); roomFloor(world, '#0b1a2d');
    const W = feedWallGroup(world, ['funny', 'game', 'dance', 'lifestyle', 'car', 'fashion', 'music', 'funny', 'travel', 'fitness', 'creator', 'lifestyle', 'game', 'dance', 'travel'], { x: 0.2, y: 3.05, z: -2.2, cols: 5, rows: 2, gapX: 1.12, gapY: 0.78 });
    const con = new THREE.Group(); con.position.set(0, 0, 1.25); world.add(con);
    const desk = box(4.6, 0.22, 1.5, '#14293f', { tex: 'wood', rep: [2, 1] }); desk.position.set(0, 0.95, 0); con.add(desk);
    const face = box(4.3, 0.7, 0.16, '#0e2238', { tex: 'metal' }); face.position.set(0, 1.38, -0.5); face.rotation.x = -0.5; con.add(face);
    const dials = [['VIEWING', 'eye', Z.cyan], ['INTERESTS', 'heart', '#8ee9fa'], ['INTERACTIONS', 'user', Z.amber]].map(([lb, ic, col], i) => {
      const g = new THREE.Group(); g.position.set((i - 1) * 1.35, 1.62, -0.28); g.rotation.x = -0.5; con.add(g);
      const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 10, 34), mat('#1b3a57', { e: col, ei: 0.25 })); g.add(ringM);
      const dial = cyl(0.3, 0.3, 0.1, 28, '#12283f', { e: col, ei: 0.12 }); dial.rotation.x = Math.PI / 2; g.add(dial);
      const needle = box(0.05, 0.36, 0.05, col, { e: col, ei: 1 }); needle.position.set(0, 0, 0.09); needle.geometry.translate(0, 0.14, 0); g.add(needle);
      const ict = iconPlane(ic, 0.3, col); ict.position.set(0, 0, 0.11); g.add(ict);
      const lbl = labelPlane(lb, { w: 1.2, h: 0.26, pxW: 420, transparent: true, color: '#dbe8f2', align: 'center', size: 0.66, weight: 700 }); lbl.position.set(0, -0.58, 0.12); g.add(lbl);
      const gl = glowSprite(col, 1.7, 0.0); gl.position.set(0, 0, 0.3); g.add(gl);
      return { g, needle, gl, col };
    });
    // cables from the console up to the feed wall
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.35; const cbl = cyl(0.03, 0.03, 1.25, 6, '#27d3f2', { e: '#27d3f2', ei: 0.5 }); cbl.position.set(x, 2.42, -1.05); cbl.rotation.x = 0.62; con.add(cbl); }
    point(world, '#9fe6f7', 5, 7, 0, 2.6, 1.9);
    cam(c, 0.0, 1.95, 5.5, 0.0, 1.78, 0.4, 33);
    world.userData = { kind: 'algo', m, dials, wall: W };
  },

  // =============================================================== the four-stage funnel machine
  funnel(c) {
    const { world } = c; const stage = c.p.stage ?? 1, m = c.p.mode ?? 'intro'; env(c, '#050a13', 11, 42);
    bokehBackdrop(world, { z: -5.6, y: 2.2, spots: [[180, 200, 260, '#27d3f2', 0.15], [1100, 300, 280, '#1a5f9a', 0.16], [980, 580, 220, '#7a1f1f', 0.16]] });
    roomFloor(world, '#0b1a2d');
    // workbench
    const bench = box(7.6, 0.3, 4.4, '#152a42', { tex: 'wood', rep: [3, 2] }); bench.position.set(0, 0.86, 0.2); world.add(bench);
    blobShadow(world, 0, 0.7, 2.4, 1.7, 0.5, 0.0, '#01040a');
    const R = 1.0;
    // stage shells: each a tapered tube (open-ended cylinder), with a glowing rim ring
    const shells = [];
    const geo = new THREE.CylinderGeometry(0.86, 0.56, 0.56, 40, 1, true); // stage 4 tube
    const shellMat = (col, op) => new THREE.MeshLambertMaterial({ color: new THREE.Color(col), emissive: new THREE.Color(col), emissiveIntensity: 0.12, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false });
    const mkShell = (rTop, rBot, h, y, idx, col = '#1f4c72') => {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 44, 1, true), shellMat(col, 0.5)); sh.position.y = y; world.add(sh);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(rTop, 0.055, 10, 48), mat('#27d3f2', { e: '#27d3f2', ei: 0.5 })); rim.rotation.x = Math.PI / 2; rim.position.y = y + h / 2; world.add(rim);
      const rim2 = new THREE.Mesh(new THREE.TorusGeometry(rBot, 0.05, 10, 48), mat('#27d3f2', { e: '#27d3f2', ei: 0.4 })); rim2.rotation.x = Math.PI / 2; rim2.position.y = y - h / 2; world.add(rim2);
      const gl = glowSprite('#27d3f2', rTop * 3.0, 0.0); gl.position.y = y; world.add(gl);
      shells.push({ sh, rim, rim2, gl, idx, y, h, rTop, rBot }); return shells[shells.length - 1];
    };
    // stage 1: wide funnel top (y 3.9 -> 3.0), stage 2: drum (3.0 -> 2.3), stage 3: cone (2.3 -> 1.55), stage 4: narrow tube (1.55 -> 0.85)
    const s1 = mkShell(2.05, 1.32, 0.95, 3.45, 1); const s2 = mkShell(1.32, 1.18, 0.74, 2.62, 2, '#1a4266'); const s3 = mkShell(1.18, 0.72, 0.78, 1.94, 3, '#163a5c'); const s4 = mkShell(0.72, 0.52, 0.74, 1.2, 4, '#14324f');
    // the collection tray under stage 4: a dark red cup marked 18+
    const tray = new THREE.Group(); tray.position.set(0, 0.02, 0); world.add(tray);
    tray.add(cyl(0.78, 0.64, 0.42, 30, '#3a0f15', { tex: 'metal' })); const tr = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 8, 36), mat('#e24b40', { e: '#e24b40', ei: 0.7 })); tr.rotation.x = Math.PI / 2; tr.position.y = 0.21; tray.add(tr);
    const trayL = labelPlane('18+ EXCLUSIVE', { w: 1.3, h: 0.34, pxW: 420, transparent: true, color: '#ff9d94', align: 'center', size: 0.74, weight: 800 }); trayL.position.set(0, 0.06, 0.79); tray.add(trayL);
    const trayGl = glowSprite('#e24b40', 2.6, 0.0); trayGl.position.set(0, 0.25, 0.2); tray.add(trayGl);
    // stage plates (only the active one is lit)
    const plateDefs = ['STAGE 1  ·  ATTRACTION', 'STAGE 2  ·  FOLLOWING', 'STAGE 3  ·  REDIRECTION', 'STAGE 4  ·  MONETIZATION'];
    const plates = plateDefs.map((txt, i) => {
      const sh = shells[i]; const lp = labelPlane(txt, { w: 2.3, h: 0.4, pxW: 720, bg: 'rgba(7,17,30,0.94)', border: Z.cyan, color: '#eef5fb', align: 'left', size: 0.6, weight: 700, accent: Z.cyan });
      lp.position.set(sh.rTop + 1.55, sh.y + 0.04, 0.75); lp.rotation.y = -0.2; world.add(lp);
      const line = box(0.95, 0.035, 0.035, Z.cyan, { e: Z.cyan, ei: 0.8 }); line.position.set(sh.rTop + 0.62, sh.y + 0.02, 0.5); line.rotation.y = -0.2; world.add(line);
      return { lp, line };
    });
    // stage 1 category tiles floating over the funnel top
    const catIcons = ['dance', 'dress', 'fitness', 'car', 'plane', 'star']; const catTiles = catIcons.map((ic, i) => { const t = iconTile(ic, Z.cyan, { size: 0.52 }); const a = (i / 6) * Math.PI * 2; t.position.set(Math.cos(a) * 1.95, 4.95 + Math.sin(i * 1.3) * 0.16, Math.sin(a) * 1.15); world.add(t); const gl = glowSprite('#27d3f2', 1.2, 0.2); gl.position.copy(t.position); world.add(gl); return { t, gl, a }; });
    // falling cubes through the funnel
    const cubes = []; for (let i = 0; i < 22; i++) { const cm = box(0.2, 0.2, 0.2, i % 4 === 3 ? '#e24b40' : i % 3 === 0 ? '#f0a43a' : '#27d3f2', { e: i % 4 === 3 ? '#e24b40' : '#27d3f2', ei: 0.55 }); world.add(cm); cubes.push({ m: cm, ph: i / 22, a: i * 2.4, rr: 0.4 + (i % 5) * 0.2 }); }
    // figures for the audience beats
    const adult = person({ top: '#2a4a6a', topType: 'jacket', pants: '#1b2c44', hairStyle: 'bun', details: ['glasses'], scale: 1.0 }); adult.position.set(-3.25, 0, 1.65); adult.rotation.y = 0.55; world.add(adult); blobShadow(world, -3.25, 1.65, 0.55, 0.42, 0.45);
    const kid = person({ kid: true, top: '#d7a23c', topType: 'shirt', pants: '#2a3f58', shoes: '#eef2f6', hairStyle: 'short', details: ['freckles'], scale: 0.84 }); kid.position.set(-3.15, 0, 1.75); kid.rotation.y = 0.5; world.add(kid); blobShadow(world, -3.15, 1.75, 0.5, 0.4, 0.45);
    // two audience cards for the split beat: first video / last page
    const cardA = videoTile('lifestyle', { w: 1.5, h: 0.94, seed: 3, badge: 'play', border: Z.cyan }); cardA.position.set(-2.6, 4.1, 0.9); cardA.rotation.y = 0.3; world.add(cardA);
    const cardB = videoTile('adult', { w: 1.5, h: 0.94, seed: 4, badge: 'link', border: Z.red }); cardB.position.set(2.7, 1.55, 0.9); cardB.rotation.y = -0.3; world.add(cardB);
    const famA = person({ top: '#2f8f9a', topType: 'shirt', pants: '#22384f', hairStyle: 'bob', scale: 0.96 }); famA.position.set(-1.45, 1.0, 2.0); famA.scale.setScalar(1.25); world.add(famA);
    const famB = person({ top: '#3a2a55', topType: 'jacket', pants: '#181828', hairStyle: 'long', scale: 0.96 }); famB.position.set(1.45, -2.55 + 0.0, 2.0); world.add(famB);
    famA.visible = famB.visible = false;
    // a 3D phone with a link for the 'link' beat + chain of link icons running down to the tray
    const mp = phone({ w: 0.62, h: 1.28, screen: { pxW: 300, pxH: 620, draw: (ctx, W, H, t, cc, st) => { ctx.fillStyle = '#081426'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ff7a1a'; rr(ctx, 30, 150, W - 60, 190, 20); ctx.fill(); ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(150, 220, 36, 0, 7); ctx.fill(); ctx.fillStyle = '#eaf3fa'; setFont(ctx, 600, 24, 'Inter'); ctx.textAlign = 'center'; ctx.fillText('ordinary fun', W / 2, 400); ctx.fillStyle = Z.cyan; rr(ctx, 40, 450, W - 80, 70, 18); ctx.fill(); drawGlyph(ctx, 'link', W / 2, 486, 34, '#05101c'); } } });
    mp.position.set(-1.55, 1.78, 2.5); mp.rotation.set(-0.06, 0.42, 0.04); world.add(mp); mp.visible = false;
    const chain = []; for (let i = 0; i < 5; i++) { const ic = iconTile('link', i < 4 ? Z.cyan : Z.red, { size: 0.3 }); world.add(ic); ic.visible = false; chain.push(ic); }
    cam(c, 0.4, 2.2, 9.0, 0.1, 2.45, 0.2, 34);
    world.userData = { kind: 'funnel', stage, m, shells, plates, trayGl, cubes, catTiles, adult, kid, cardA, cardB, famA, famB, mp, chain };
  },
};

export { artsB, feedWallGroup, setTileKind, roomFloor, backWall, drawGlyph, CAT };
export function updateB(c) {
  const U = c.world.userData; if (!U.kind) return; const t = c.t, k = c.k;
  if (U.kind === 'evidenceDesk') {
    U.scr.userData.redraw(t, c, { k }, 'ev' + Math.floor(t * 10) * (U.m === 'report2' ? 1 : 0));
    const m = U.m; const lift = m === 'lens' ? 1 : 0;
    U.mag.position.set(-1.55 + 0.55 * smooth(clamp(k * 1.2)) + lift * 0.45, 1.38 + 0.05 * Math.sin(t * 2.2) - lift * 0.18, 0.9 - lift * 0.55);
    U.mag.rotation.z = 0.3 + 0.25 * Math.sin(t * 1.3) + lift * 0.3; U.mag.rotation.x = -1.15 + 0.22 * Math.sin(t * 1.1) - lift * 0.25;
    U.lg.material.opacity = 0.28 + 0.05 * Math.sin(t * 6.1); U.mg.material.opacity = 0.11 + 0.04 * Math.sin(t * 2.4);
    drift(c.camera, t, 0.02);
  } else if (U.kind === 'chain') {
    U.nodes.forEach((n, i) => { const on = clamp(k * 4.2 - i * 0.85); n.gl.material.opacity = 0.34 * on; n.plaque.position.y = 1.42 + 0.05 * Math.sin(t * 2 + i) * on; n.plaque.scale.setScalar(0.94 + 0.08 * smooth(clamp(on)) + (on > 0.6 ? 0.03 * Math.sin(t * 5 + i) : 0)); });
    U.links.forEach((l, i) => { const on = clamp(k * 4.2 - (i + 1) * 0.85 + 0.2); l.bar.material.emissiveIntensity = 0.15 + 1.1 * on; l.gl.material.opacity = 0.3 * on; l.head.position.x = (i < 2 ? [-0.1, 1.1][i] : 1.1) + 0; });
    drift(c.camera, t, 0.015);
  } else if (U.kind === 'age14') {
    U.scr.userData.redraw(t, c, { k }, 'a14' + Math.round(clamp(k * 1.25) * 12));
    U.mp.userData.scr.userData.redraw(t, c, { k }, 'a14p' + Math.round(clamp(k * 1.4) * 6));
    drift(c.camera, t, 0.015);
  } else if (U.kind === 'feedWall') {
    const m = U.m, T = U.wall.tiles, g = U.wall.g; let off = 0;
    if (m === 'rec') { off = (t * 0.9) % 1.32; }
    U.barG.visible = m === 'ask'; U.nix.visible = false; if (m === 'ask') { const bl = (t * 2) % 1 > 0.5; U.caret.position.x = -0.95 + 0.02 * Math.sin(t * 30); }
    const kid = U.kid; express(kid, { mouth: 0.04, smile: 0.1, blink: 0, brow: 0.1 });
    T.forEach((tl, i) => {
      const c0 = tl.userData.c, r0 = tl.userData.r; let x = (c0 - 2) * 1.32, y = ((2) / 2 - r0) * 0.9, z = 0, sc = 1, ry = 0;
      let kind = null, badge = 'play';
      if (m === 'pick') { const hit = (Math.floor(t * 1.4 + i * 0.37) % 5) === 0; sc = 1 + (hit ? 0.1 : 0) * (0.6 + 0.4 * Math.sin(t * 4 + i)); if (hit) tl.userData.border && (tl.userData.border.material.emissiveIntensity = 1); }
      else if (m === 'rec') { x = ((c0 - 2) * 1.32 - off + 6.6) % 6.6 - 3.3; }
      else if (m === 'spread') { const thr = k * 1.35; const hit = ((i * 7) % 15) / 15; if (hit < thr) kind = (i % 3 === 0) ? 'promo' : 'dance'; sc = 1 + (hit < thr && hit > thr - 0.12 ? 0.12 : 0); }
      else if (m === 'promo') { const hit = (i % 3 === 0); if (hit) { kind = 'promo'; badge = 'link'; sc = 1 + 0.08 * smooth(clamp(k * 3 - (i / 3) * 0.3)); } }
      else if (m === 'more') { const hit = i % 2 === 0 || i > 9; if (hit) { kind = (i % 4 === 0) ? 'promo' : 'dance'; sc = 1 + 0.06 * Math.sin(t * 3 + i); } }
      else if (m === 'creators') { kind = 'creator'; badge = 'play'; sc = 0.96 + 0.06 * Math.sin(t * 2.4 + i * 0.8); }
      else if (m === 'links') { const hit = i % 2 === 1 || i % 5 === 0; if (hit) { kind = i % 3 === 0 ? 'adult' : 'promo'; badge = 'link'; sc = 1 + 0.07 * Math.sin(t * 3.4 + i); } }
      else if (m === 'child') { if (i === 7) { const d = ease(clamp(k * 1.1)); x = -0.1 * d; y = 0.9 - 0.25 * d; z = 1.9 * d; sc = 1 + 0.25 * d; ry = 0.1 * d; } }
      else if (m === 'drift' || m === 'find') { const pick = 7; if (i === pick) { const d = ease(clamp(k * 1.1)); x = lerp(x, m === 'find' ? 0.4 : -0.2, d); y = lerp(y, 0.6, d); z = 2.2 * d; sc = 1 + 0.3 * d; ry = 0.12 * d; } kind = i === pick ? 'promo' : null; badge = i === pick ? 'link' : 'play'; }
      else if (m === 'ask') { kind = (i % 2 === 0) ? 'promo' : (i % 3 === 0 ? 'dance' : null); badge = i % 2 === 0 ? 'link' : 'play'; }
      const baseK = tl.userData.baseK ?? (tl.userData.baseK = tl.userData.kind);
      const wantK = kind ?? (m === 'spread' || m === 'more' || m === 'promo' || m === 'links' || m === 'child' || m === 'drift' || m === 'find' || m === 'ask' ? baseK : baseK);
      if (tl.userData.shownK !== wantK || tl.userData.shownBadge !== badge) { setTileKind(tl, wantK, badge, 1 + i); tl.userData.shownK = wantK; tl.userData.shownBadge = badge; }
      tl.position.set(x, y + (m === 'pick' ? 0.02 * Math.sin(t * 2 + i) : 0), z); tl.scale.setScalar(sc); tl.rotation.y = ry;
      if (tl.userData.border) tl.userData.border.material.emissiveIntensity = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3 + i));
    });
    if (m === 'creators') U.glowW.material.opacity = 0.12 + 0.04 * Math.sin(t * 2); else U.glowW.material.opacity = 0.1;
    drift(c.camera, t, 0.018);
  } else if (U.kind === 'algo') {
    if (U.m === 'search') {
      const speed = 0.115; U.tiles.forEach((tl, i) => { const u = ((t * speed + i / U.tiles.length * 1.25) % 1); const x = -4.4 + u * 7.8; const y = 2.15 + 0.25 * Math.sin(u * 5 + i) - 2.2 * Math.max(0, u - 0.86) * 6; const sc = 1 - 0.5 * Math.max(0, u - 0.86) * 7; tl.position.set(x, y, -0.5 + 0.4 * Math.sin(i * 2)); tl.rotation.y = 0.25 * Math.sin(u * 6 + i); tl.rotation.z = 0.2 * Math.sin(u * 5 + i); tl.scale.setScalar(Math.max(0.2, sc)); });
      U.redGl.material.opacity = 0.3 + 0.08 * Math.sin(t * 3); U.caret.position.x = -0.96 + (Math.floor(t * 2) % 2 ? 0.0 : 0.02 * Math.sin(t * 30));
      drift(c.camera, t, 0.02);
    } else {
      U.dials.forEach((d, i) => { const on = smooth(clamp(k * 3.4 - i * 0.95)); d.needle.rotation.z = 0.6 * Math.sin(t * 2.2 + i * 1.7) * (0.4 + 0.6 * on); d.gl.material.opacity = 0.36 * on; d.g.scale.setScalar(0.94 + 0.1 * on + 0.02 * Math.sin(t * 3 + i)); });
      U.wall.tiles.forEach((tl, i) => { const on = 0.85 + 0.15 * Math.sin(t * 2 + i * 0.7); tl.scale.setScalar(on); });
      drift(c.camera, t, 0.015);
    }
  } else if (U.kind === 'funnel') {
    const m = U.m, st = U.stage;
    // each stage shell: active is bright, earlier ones stay dim, later ones dark
    U.shells.forEach((s, i) => { const rel = i + 1; const active = rel === st, on = rel < st; s.gl.material.opacity = active ? 0.3 + 0.06 * Math.sin(t * 3.2) : on ? 0.08 : 0.0; s.rim.material.emissiveIntensity = active ? 1.3 + 0.4 * Math.sin(t * 3.4) : on ? 0.3 : 0.08; s.rim2.material.emissiveIntensity = active ? 0.9 : 0.15; s.sh.material.opacity = active ? 0.62 : 0.34; s.sh.material.emissiveIntensity = active ? 0.34 : 0.06; });
    U.plates.forEach((p, i) => { const rel = i + 1; const active = rel === st && m !== 'link'; p.lp.visible = active; p.line.visible = active; if (active) { const a = smooth(clamp(k * 2.5)); p.lp.position.x = U.shells[i].rTop + 1.55 + 0.22 * (1 - a); } });
    U.trayGl.material.opacity = (st === 4 ? 0.28 + 0.08 * Math.sin(t * 3.5) : 0.08) * (m === 'adult' ? 0.5 : 1);
    // cubes fall through whichever stages are "open" (up to st)
    const tops = [0, 4.15, 3.0, 2.3, 1.56], bots = [0, 3.02, 2.28, 1.5, 0.82];
    U.cubes.forEach((cu, i) => { const top = tops[st], bot = st === 4 ? 0.35 : bots[st]; const u = (cu.ph + t * 0.32) % 1; const y = lerp(top + 0.4, bot - 0.3, u); const rad = lerp(1.55, 0.3, Math.min(1, Math.max(0, (top - y + 0.2) / (top - bot + 0.7)))) * cu.rr * 1.2; const a = cu.a + t * 2.6 * (0.5 + u); cu.m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad * 0.5); cu.m.rotation.set(a, a * 1.3, 0); const sc = Math.sin(Math.PI * Math.min(1, u * 1.1)); cu.m.scale.setScalar(0.3 + 0.9 * sc); cu.m.visible = m !== 'split' && u < 0.96; });
    // stage 1 category tiles only for the 'tiles' beat
    U.catTiles.forEach((ct, i) => { ct.t.visible = ct.gl.visible = (m === 'tiles'); if (m === 'tiles') { const a = ct.a + t * 0.6; ct.t.position.set(Math.cos(a) * 1.95, 4.9 + Math.sin(t * 2 + i) * 0.12, Math.sin(a) * 1.0); ct.t.rotation.y = -a + 0.6; ct.gl.position.copy(ct.t.position); ct.gl.material.opacity = 0.16 + 0.06 * Math.sin(t * 3 + i); } });
    // figures
    U.adult.visible = m === 'adult'; U.kid.visible = m === 'child' || m === 'link';
    if (m === 'adult') { express(U.adult, { mouth: 0.04, smile: 0.3, blink: (t % 3.4) > 3.2 ? 1 : 0, lookX: 0.6, lookY: 0.2 }); poseArm(U.adult, 'R', -0.5 - 0.08 * Math.sin(t * 2), 0, 0.25, -0.9); }
    if (m === 'child' || m === 'link') { express(U.kid, { mouth: 0.12, smile: 0.2, blink: (t % 2.9) > 2.75 ? 1 : 0, lookX: 0.6, lookY: 0.45, nod: -0.2 }); poseArm(U.kid, 'R', m === 'link' ? -1.2 : -0.3, 0.1, 0.1, -0.8); poseArm(U.kid, 'L', -0.2, 0, -0.08, -0.3); }
    U.cardA.visible = m === 'split'; U.cardB.visible = m === 'split'; U.famA.visible = m === 'split'; U.famB.visible = m === 'split';
    if (m === 'split') { U.famA.position.set(-2.85, 1.05, 2.3); U.famB.position.set(2.95, 1.05, 2.3); express(U.famA, { smile: 0.4, mouth: 0.04 }); express(U.famB, { smile: -0.2, mouth: 0.05, brow: 0.2 }); }
    U.mp.visible = m === 'link'; if (m === 'link') U.mp.userData.scr.userData.redraw(t, c, { k }, 'flink'); U.chain.forEach((ic, i) => { ic.visible = m === 'link'; if (m === 'link') { const a = smooth(clamp(k * 2.8 - i * 0.2)); const u = i / 4; ic.position.set(-0.95 + u * 1.75, 2.15 - u * 1.05 + Math.sin(u * Math.PI) * 0.35, 2.35 - u * 0.35); ic.scale.setScalar(0.4 + 0.75 * a); } });
    // camera: intro follows the active stage; other beats get their own framing
    if (m === 'intro') { const ys = [0, 3.5, 2.62, 1.94, 1.2]; cam(c, 1.1 + 0.15 * Math.sin(t * 0.3), ys[st] + 1.15, 7.6, 1.2, ys[st] - 0.05, 0.2, 34); }
    else if (m === 'tiles') cam(c, 1.3, 4.3, 7.9, 1.32, 4.3, 0.3, 34);
    else if (m === 'adult') cam(c, 0.9, 2.15, 8.8, -0.1, 1.9, 0.8, 34);
    else if (m === 'child') cam(c, 0.8, 1.8, 8.6, 0.05, 1.65, 1.0, 34);
    else if (m === 'split') cam(c, 0.3, 2.2, 10.2, 0.6, 2.35, 0.4, 34);
    else if (m === 'link') cam(c, 0.55, 1.95, 7.3, 0.5, 1.7, 1.2, 34);
    drift(c.camera, t, 0.02);
  }
}
