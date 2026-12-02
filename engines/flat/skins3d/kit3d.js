// skins3d/kit3d.js — the pieces the three 3D sets are built from: card, sticks, shadows, lights.
// Everything is cheap geometry with flat colour, because the picture is drawn by a software renderer.

import * as THREE from 'three';
import { clamp, easeOut, rng } from '../draw2d.js';

export { THREE };

export const C = {
  paper: '#e9dfc9', paper2: '#dccfb2', ink: '#191612', red: '#b03a2e', honey: '#c9962f',
  white: '#f7f5ef', black: '#1b1d21', yellow: '#ffd23f', blue: '#2f6fed',
  night: '#0a0c11', panel: '#141a24', lime: '#b8ff3c', mag: '#ff3c8e', cyan: '#3ce0ff', dim: '#7e8aa0',
};

const matCache = new Map();
export function flat(color, o = {}) {
  const key = `${color}|${JSON.stringify(o)}`;
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(color), emissive: new THREE.Color(o.emissive ?? '#000000'), emissiveIntensity: o.emissiveIntensity ?? 1, transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide });
  matCache.set(key, m);
  return m;
}

export function box(w, h, d, color, o = {}) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color, o));
  g.castShadow = false; g.receiveShadow = false;
  return g;
}
export function cyl(rt, rb, h, seg, color, o = {}) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), flat(color, o));
}
export function sphere(r, color, o = {}) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, o.seg ?? 20, (o.seg ?? 20) / 2), flat(color, o));
}
export function plane(w, h, color, o = {}) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), flat(color, { side: THREE.DoubleSide, ...o }));
}
// a soft contact shadow: a feathered ellipse laid on the floor, so a figure reads as standing on it
// and the set reads as lit by one lamp rather than as unlit geometry
export function shadow(w, d, color = '#000', opacity = 0.16) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: shadowTexture(), color: new THREE.Color(color), transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.y = 0.01;
  return m;
}
let shadowTex = null;
function shadowTexture() {
  if (shadowTex) return shadowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const x = cv.getContext('2d');
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.95)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.5)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(cv);
  return shadowTex;
}

// ---------------------------------------------------------------- the 3D stick figure
// A stick figure built from cylinders, so it is the same drawing as the 2D skin but with real depth:
// it can be orbited, it casts a contact shadow, and it holds a pose.
export function stick(o = {}) {
  const { color = C.black, h = 3.2, lw = 0.13 } = o;
  const g = new THREE.Group();
  const mat = flat(color);
  const parts = {};
  const seg = (a, b, r = lw) => {
    const dir = new THREE.Vector3().subVectors(b, a), len = Math.max(0.001, dir.length());
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return m;
  };
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const hipY = h * 0.46, headR = h * 0.115, headY = h - headR * 1.15;
  parts.torso = seg(V(0, hipY), V(0, headY - headR * 0.85), lw * 1.2); g.add(parts.torso);
  parts.head = sphere(headR, color); parts.head.position.y = headY; g.add(parts.head);
  const pivot = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); return p; };
  const arm = (side) => {
    const p = pivot(side * lw * 0.7, headY - headR * 0.95);
    const upper = seg(V(0, 0), V(side * h * 0.055, -h * 0.2));
    const elbow = new THREE.Group(); elbow.position.set(side * h * 0.055, -h * 0.2, 0);
    const fore = seg(V(0, 0), V(side * h * 0.02, -h * 0.19));
    elbow.add(fore); p.add(upper); p.add(elbow);
    return { p, elbow, upper };
  };
  const leg = (side) => {
    const p = pivot(side * lw * 0.7, hipY);
    const upper = seg(V(0, 0), V(0, -h * 0.24));
    const knee = new THREE.Group(); knee.position.set(0, -h * 0.24, 0);
    const shin = seg(V(0, 0), V(0, -h * 0.22));
    knee.add(shin); p.add(upper); p.add(knee);
    return { p, knee, upper };
  };
  parts.armL = arm(-1); parts.armR = arm(1);
  parts.legL = leg(-1); parts.legR = leg(1);
  g.userData.parts = parts;
  g.userData.h = h;
  return g;
}
// pose: 0 = arms hanging, 1 = straight up. legs: 0 = standing, 1 = step forward. lean/turn/tilt in radians.
export function poseStick(fig, o = {}) {
  const p = fig.userData.parts; if (!p) return;
  const { armL = 0.16, armR = 0.16, legL = 0, legR = 0, lean = 0, turn = 0, tilt = 0, headTilt = 0, bendL = -0.25, bendR = -0.25 } = o;
  p.armL.p.rotation.z = -armL * Math.PI + 0.09;
  p.armR.p.rotation.z = armR * Math.PI - 0.09;
  p.armL.elbow.rotation.z = -bendL;
  p.armR.elbow.rotation.z = bendR;
  p.legL.p.rotation.x = -legL; p.legR.p.rotation.x = legR;
  fig.rotation.x = lean; fig.rotation.y = turn; fig.rotation.z = tilt;
  p.head.rotation.z = headTilt;
}
// a face, on the head itself: two eyes and a mouth, in the head's own space, so it can never drift
export function stickFace(fig, mood = 'flat', color = C.black) {
  const p = fig.userData.parts; if (!p) return;
  const r = fig.userData.h * 0.115;
  const g = new THREE.Group(); g.position.z = r * 0.55;
  const dot = (x, y, rr) => { const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 12), flat(color, { side: THREE.DoubleSide })); m.position.set(x, y, r * 0.86); return m; };
  const eyeR = r * 0.115, ey = r * 0.1;
  if (mood === 'shock' || mood === 'wide') { g.add(dot(-r * 0.33, ey, eyeR * 2.1)); g.add(dot(r * 0.33, ey, eyeR * 2.1)); }
  else if (mood === 'dead') { for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(r * 0.34, r * 0.07, 0.01), flat(color)); a.position.set(s * r * 0.33, ey, r * 0.86); a.rotation.z = s * 0.7; g.add(a); } }
  else if (mood === 'smug' || mood === 'happy') { g.add(dot(-r * 0.33, ey, eyeR)); g.add(dot(r * 0.33, ey, eyeR)); }
  else { g.add(dot(-r * 0.33, ey, eyeR)); g.add(dot(r * 0.33, ey, eyeR)); }
  const my = -r * 0.34;
  if (mood === 'shock' || mood === 'wide') {
    const o = new THREE.Mesh(new THREE.RingGeometry(r * 0.1, r * 0.2, 14), flat(color, { side: THREE.DoubleSide }));
    o.position.set(0, my, r * 0.86); g.add(o);
  } else if (mood === 'happy') {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r * 0.26, r * 0.05, 6, 14, Math.PI), flat(color, { side: THREE.DoubleSide }));
    m.position.set(0, my + r * 0.1, r * 0.86); m.rotation.z = Math.PI; g.add(m);
  } else if (mood === 'sad') {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r * 0.26, r * 0.05, 6, 14, Math.PI), flat(color, { side: THREE.DoubleSide }));
    m.position.set(0, my - r * 0.12, r * 0.86); g.add(m);
  } else if (mood === 'smug') {
    const m = new THREE.Mesh(new THREE.BoxGeometry(r * 0.42, r * 0.06, 0.01), flat(color));
    m.position.set(r * 0.1, my, r * 0.86); m.rotation.z = -0.18; g.add(m);
  } else if (mood === 'dead') {
    const m = new THREE.Mesh(new THREE.BoxGeometry(r * 0.34, r * 0.07, 0.01), flat(color));
    m.position.set(0, my, r * 0.86); g.add(m);
  } else {
    const m = new THREE.Mesh(new THREE.BoxGeometry(r * 0.5, r * 0.07, 0.01), flat(color));
    m.position.set(0, my, r * 0.86); g.add(m);
  }
  p.head.add(g);
  fig.userData.face = g;
  return g;
}

// ---------------------------------------------------------------- lights + backdrop
export function studioLight(scene, o = {}) {
  const { bg = C.white, key = '#ffffff', fill = '#dfe8ff', keyPos = [5, 10, 8], intensity = 1.5 } = o;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.Fog(new THREE.Color(bg), o.fogNear ?? 26, o.fogFar ?? 70);
  const k = new THREE.DirectionalLight(new THREE.Color(key), intensity);
  k.position.set(...keyPos); scene.add(k);
  const f = new THREE.HemisphereLight(new THREE.Color(fill), new THREE.Color(bg), 0.9);
  scene.add(f);
  // a warm rim from behind, so an edge separates the subject from the backdrop instead of
  // two flat tones meeting; every 3D set is lit with the same three lights
  const r = new THREE.DirectionalLight(new THREE.Color(o.rim ?? '#ffe6c2'), o.rimIntensity ?? 0.55);
  r.position.set(-6, 6, -9); scene.add(r);
  return { k, f, r };
}
export function cardFloor(world, color = C.white, size = 120, seamless = false) {
  // seamless: an unlit floor the same colour as the backdrop, so the set reads as a white void that
  // still catches the contact shadows
  // seamless is untone-mapped on purpose: the backdrop is a plain colour and is not tone mapped, so a
  // tone-mapped floor of the same colour would show its far edge as a horizon line across the studio
  const mat = seamless ? new THREE.MeshBasicMaterial({ color: new THREE.Color(color), toneMapped: false }) : flat(color);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.001;
  floor.userData.seamless = true;
  world.add(floor);
  return floor;
}
export function gridFloor(world, color = '#232c3a', size = 60, step = 2) {
  const pts = [];
  for (let i = -size / 2; i <= size / 2; i += step) { pts.push(-size / 2, 0, i, size / 2, 0, i, i, 0, -size / 2, i, 0, size / 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.55 }));
  world.add(l);
  return l;
}

// ---------------------------------------------------------------- framing
// The whole engine's camera move: put a subject of height h in the middle of the safe area, then push in.
// screenMid is where the subject's centre lands (in 1080x1920 pixels); the caption band starts at 1502.
export function frameSubject(camera, o = {}) {
  const { h = 3.4, w = 0, cx = 0, cz = 0, feet = 0, margin = 0.44, screenMid = 860, zoom = 1, yaw = 0, eye = 0.35, pushK = 0 } = o;
  // fit the subject by height, then by width (a wide group would otherwise crop its outer people)
  const aspect = 1920 / 1080;
  const visH = Math.max(h / margin, w ? (w / 0.86) * aspect : 0);
  const dist = (visH / 2) / Math.tan((camera.fov * Math.PI) / 360);
  const midY = feet + h / 2;
  const targetY = midY - ((960 - screenMid) / 1920) * visH;
  const d = (dist / (1 + pushK)) * zoom;
  camera.position.set(cx + Math.sin(yaw) * d, targetY + eye, cz + Math.cos(yaw) * d);
  camera.lookAt(cx, targetY, cz);
  return { dist: d, targetY };
}

// ---------------------------------------------------------------- the hit
// Ben c Studio's fourth tip, as code: "a moment before the attack matters so much" - the wind-up is
// what gives an impact its weight, and the effect around it is a quick flash plus a wave outwards,
// quiet enough that the thing you are looking at stays readable (1pT03q1Jfv8, 226-252 s).
//
// A stamp, a drill, a ball or a falling bar all read better thrown than faded: windUp() pulls the
// object back first (negative), then lands it with a small overshoot and a settle. k is 0..1.
export function windUp(k, o = {}) {
  const w = clamp(o.wind ?? 0.34, 0.02, 0.9), back = o.back ?? 0.26, over = o.over ?? 0.07;
  const kk = clamp(k, 0, 1);
  if (kk < w) return -back * easeOut(kk / w);
  const s = (kk - w) / (1 - w);
  return easeOut(s) * (1 + over * (1 - s));
}

// The wave after the hit. k is progress since the object landed; lay the ring at the contact point
// and let it run out. Nothing else is added: one flash, one ring.
export function impact(k) {
  const kk = clamp(k, 0, 1);
  return { scale: 0.4 + easeOut(kk) * 2.2, alpha: (1 - kk) * (1 - kk) * 0.7 };
}

// the mesh impact() drives: a thin ring, flat or upright as the caller rotates it
export function pulseRing(color, r = 1) {
  return new THREE.Mesh(
    new THREE.RingGeometry(r * 0.8, r, 44),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
  );
}
