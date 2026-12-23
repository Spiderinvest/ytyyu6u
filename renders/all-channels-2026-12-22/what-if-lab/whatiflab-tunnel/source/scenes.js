// What If Lab Short 02: "What if you fell down a tunnel through Earth?"
// One continuous 3D take: a cut-away Earth with its glowing core, a straight vacuum
// tunnel from pole to pole, and a small yellow pod that falls through it. A ring of
// 3D question marks circles the planet all the way through, the channel signature.
// No cuts. Every value is a pure function of global time T.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function rng2(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  return f;
}

const R_EARTH = 5.6;        // Earth radius in scene units
const ENTRY = 2.2;          // pod reaches the tunnel mouth
const ONEWAY = 15.0;        // visual time for the full one-way fall (real: 42.2 min)
const GAP = 1.10;           // cut-away wedge angle, facing the camera (+z)

// camera keys: [T, x, y, z, lookY]
const CAM = [
  [0.0, 3.4, 0.6, 30.5, 0.0],
  [5.0, 2.4, 0.4, 28.5, 0.2],
  [7.2, 1.6, 0.7, 15.0, 1.9],
  [11.0, 1.0, 0.4, 13.4, 0.4],
  [13.5, 0.8, 0.0, 12.6, -1.2],
  [16.0, 0.7, -0.3, 12.0, -3.1],
  [19.5, 0.8, -0.3, 12.6, -3.4],
  [22.5, 1.2, 0.0, 16.0, -2.8],
  [25.5, 1.8, 0.4, 21.0, -1.8],
  [28.2, 2.6, 0.8, 26.5, -0.5],
  [33.8, 3.2, 1.0, 28.0, 0.0],
  [37.5, 2.0, 0.5, 24.0, 0.0],
];
function camAt(T) {
  let i = 0;
  while (i < CAM.length - 2 && T > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1];
  const k = smooth(a[0], b[0], T);
  return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), z: lerp(a[3], b[3], k), lookY: lerp(a[4], b[4], k) };
}

function podY(T) {
  if (T < ENTRY) return R_EARTH + 2.9 * (1 - Math.pow(T / ENTRY, 1.6));
  if (T < ENTRY + ONEWAY) return R_EARTH * Math.cos(Math.PI * (T - ENTRY) / ONEWAY);
  const k = smooth(ENTRY + ONEWAY, ENTRY + ONEWAY + 1.0, T);
  return -R_EARTH + 0.15 - 0.75 * k - 0.06 * Math.sin((T - ENTRY - ONEWAY) * 2.2) * k;
}

function buildEarth(ctx, params) {
  const { THREE, scene, camera, add, G, mat } = ctx;
  const T0 = params.T0 ?? 0;
  ctx.post.ao = 0;
  ctx.post.bloom = 0;   // no bloom pass: keeps the native 4K render affordable

  scene.background = new THREE.Color('#060b19');
  scene.add(new THREE.HemisphereLight('#cfe2ff', '#24304a', 0.85));
  const sun = new THREE.DirectionalLight('#fff4dc', 2.3);
  sun.position.set(7, 10, 9);
  scene.add(sun);

  // ---- stars
  const sr = rng2(77);
  const sp = [];
  for (let i = 0; i < 520; i++) {
    const u = sr.range(-1, 1), a = sr.range(0, TAU), d = Math.sqrt(1 - u * u);
    const rad = sr.range(34, 70);
    sp.push(Math.cos(a) * d * rad, u * rad, Math.sin(a) * d * rad);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#e6eeff', size: 0.17, sizeAttenuation: true, depthWrite: false }));
  scene.add(stars);

  // ---- Earth, cut open along a wedge that faces the camera
  const phiStart = Math.PI / 2 + GAP / 2;
  const phiLen = TAU - GAP;
  const crustMat = mat('#2b82ab', { rough: 0.85, side: true });
  crustMat.emissive = new THREE.Color('#0a2233');
  crustMat.emissiveIntensity = 0.35;
  const crust = new THREE.Mesh(new THREE.SphereGeometry(R_EARTH, 44, 30, phiStart, phiLen), crustMat);
  add(crust);

  const mantleMat = mat('#8a4a2f', { rough: 0.95, side: true, emit: 0.3, emitColor: '#5a1d0c' });
  const mantle = new THREE.Mesh(new THREE.SphereGeometry(3.95, 36, 24, phiStart, phiLen), mantleMat);
  add(mantle);

  // land patches on the outer shell, never across the camera-facing gap
  const lr = rng2(21);
  const lands = [add(G.group()), add(G.group())];
  for (let i = 0; i < 22; i++) {
    const phi = (phiStart + GAP + lr.range(0.1, 1) * phiLen) % TAU;
    const th = lr.range(0.35, Math.PI - 0.35);
    if (Math.abs(Math.sin(phi)) > 0.55 && Math.cos(phi) > 0) continue; // keep the gap clear
    if (th < 1.05 || th > Math.PI - 1.05) continue; // keep the poles clear for the ice caps
    const dir = new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
    const col = i % 3 === 0 ? '#4c9a5c' : i % 3 === 1 ? '#3d8a6a' : '#6aa85a';
    const m = new THREE.Mesh(new THREE.SphereGeometry(lr.range(0.5, 0.95), 10, 7), mat(col, { rough: 0.9 }));
    m.position.copy(dir).multiplyScalar(R_EARTH - 0.09);
    m.scale.set(1.0, 0.24, 1.25);
    m.lookAt(0, 0, 0);
    lands[i % 2].add(m);
  }
  // polar ice caps, small flattened domes at the two tunnel mouths
  const ice = mat('#e8f4ff', { rough: 0.6, emit: 0.15, emitColor: '#9cc3e6' });
  const capN = G.ball(1.05, ice, [0, R_EARTH - 0.34, 0], 14); capN.scale.set(1, 0.42, 1); add(capN);
  const capS = G.ball(1.05, ice, [0, -R_EARTH + 0.34, 0], 14); capS.scale.set(1, 0.42, 1); add(capS);

  // ---- glowing core, cut open on the same wedge so the tunnel shows through it
  const coreMat = mat('#ff8a2a', { rough: 0.5, emit: 1.2, emitColor: '#ff7a1e', side: true });
  const core = add(new THREE.Mesh(new THREE.SphereGeometry(1.9, 30, 22, phiStart, phiLen), coreMat));
  const innerMat = mat('#ffe08a', { rough: 0.4, emit: 2.0, emitColor: '#ffd66b', side: true });
  const inner = add(new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18, phiStart, phiLen), innerMat));
  const glow = new THREE.PointLight('#ff9a3c', 55, 34, 1.3);
  scene.add(glow);

  // ---- tunnel shaft with glowing guide rings
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2 * R_EARTH, 14, 1, true), mat('#0a1220', { rough: 1, side: true }));
  add(shaft);
  const ringGeo = new THREE.TorusGeometry(0.27, 0.028, 6, 20);
  const ringMatA = mat('#7fe3ff', { rough: 0.4, emit: 1.1, emitColor: '#5fd0ff' });
  const ringMatB = mat('#3b8fb5', { rough: 0.5, emit: 0.6, emitColor: '#3b8fb5' });
  for (let i = 0; i <= 22; i++) {
    const y = -R_EARTH + 0.25 + i * (2 * R_EARTH - 0.5) / 22;
    const r = add(new THREE.Mesh(ringGeo, i % 2 ? ringMatA : ringMatB));
    r.position.set(0, y, 0); r.rotation.x = Math.PI / 2;
  }
  const collarMat = mat('#ffc23d', { rough: 0.35, metal: 0.3, emit: 1.5, emitColor: '#ffb01f' });
  const collarGeo = new THREE.TorusGeometry(0.52, 0.075, 8, 24);
  const collarN = add(new THREE.Mesh(collarGeo, collarMat)); collarN.position.set(0, R_EARTH - 0.02, 0); collarN.rotation.x = Math.PI / 2;
  const collarS = add(new THREE.Mesh(collarGeo, collarMat)); collarS.position.set(0, -R_EARTH + 0.02, 0); collarS.rotation.x = Math.PI / 2;

  // ---- pod (real little egg-shaped capsule, with a window and a tail fin)
  const pod = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.44, 14), mat('#ffd24a', { rough: 0.35, metal: 0.35, emit: 0.12 }));
  pod.add(body);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.32, 14), mat('#fff1c9', { rough: 0.4, emit: 0.18 }));
  top.position.y = 0.38; pod.add(top);
  const bot = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.34, 14), mat('#ff7a2f', { rough: 0.45, emit: 0.2 }));
  bot.position.y = -0.39; bot.rotation.x = Math.PI; pod.add(bot);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.035, 6, 18), mat('#1b2b45', { rough: 0.4, metal: 0.5 }));
  band.rotation.x = Math.PI / 2; pod.add(band);
  const win = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mat('#bff2ff', { rough: 0.15, emit: 0.9, emitColor: '#7fe3ff' }));
  win.position.set(0, 0.08, 0.185); win.scale.set(1, 1, 0.55); pod.add(win);
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.14), mat('#ff7a2f', { rough: 0.5 }));
    const a = i * TAU / 3;
    fin.position.set(Math.sin(a) * 0.24, -0.12, Math.cos(a) * 0.24); fin.rotation.y = a; pod.add(fin);
  }
  pod.scale.setScalar(1.4);
  add(pod);

  // ---- the '?' ring signature: a halo of twelve 3D question marks around Earth
  const qpts = [[-0.62, 0.42], [-0.5, 0.72], [-0.18, 0.92], [0.22, 0.9], [0.5, 0.68], [0.5, 0.36], [0.22, 0.12], [-0.02, -0.12], [0.0, -0.38], [0.0, -0.56]];
  const qCurve = new THREE.CatmullRomCurve3(qpts.map(([x, y]) => new THREE.Vector3(x * 1.15, y * 1.15, 0)));
  const qGeo = new THREE.TubeGeometry(qCurve, 30, 0.095, 6, false);
  const qMat = mat('#ffc23d', { rough: 0.35, metal: 0.35, emit: 0.95, emitColor: '#ff9d1c' });
  const qDotGeo = new THREE.SphereGeometry(0.145, 10, 8);
  const ring = new THREE.Group();
  const marks = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Group();
    m.add(new THREE.Mesh(qGeo, qMat));
    const dot = new THREE.Mesh(qDotGeo, qMat); dot.position.set(0, -0.98, 0); m.add(dot);
    ring.add(m); marks.push(m);
  }
  // an elliptical orbit line around the halo
  const orbitPts = [];
  for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU; orbitPts.push(new THREE.Vector3(Math.cos(a) * 6.3, Math.sin(a) * 9.6, 0)); }
  const orbit = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(orbitPts, true), 140, 0.035, 5, true), qMat);
  ring.add(orbit);
  ring.position.set(0, 0, 0);
  add(ring);
  const RX = 6.3, RY = 9.6;

  return (t) => {
    const T = T0 + t;
    // camera
    const c = camAt(T);
    camera.position.set(c.x, c.y, c.z);
    camera.lookAt(0, c.lookY, 0);
    // pod travel
    const py = podY(T);
    const px = Math.sin(T * 1.7) * 0.025;
    pod.position.set(px, py, 0);
    // gentle spin inside the tunnel, steady after landing
    pod.rotation.y = T * 0.35;
    pod.rotation.z = Math.sin(T * 2.1) * 0.05;
    // core pulse
    const pulse = 1 + 0.03 * Math.sin(T * 2.4);
    core.scale.setScalar(pulse); inner.scale.setScalar(1 + 0.05 * Math.sin(T * 2.4 + 0.7));
    glow.intensity = 55 + 8 * Math.sin(T * 2.4);
    // guide rings breathe as the pod passes
    const near = Math.exp(-Math.pow((T - ENTRY - ONEWAY * 0.5) / 3.2, 2));
    ringMatA.emissiveIntensity = 1.0 + 0.7 * near;
    // '?' halo: slow turn about Earth, then it tightens its spread and shines on the finding
    const k = smooth(33.2, 35.4, T);
    const rx = lerp(RX, 5.4, k), ry = lerp(RY, 8.6, k);
    ring.rotation.z = 0.22 * Math.sin(T * 0.45); // keep the marks mostly upright
    qMat.emissiveIntensity = 0.85 + 1.15 * k + 0.15 * Math.sin(T * 3.0);
    for (let i = 0; i < marks.length; i++) {
      const a = i * TAU / marks.length;
      const m = marks[i];
      m.position.set(Math.cos(a) * rx, Math.sin(a) * ry, Math.sin(T * 1.3 + i * 1.7) * 0.22);
      m.rotation.z = Math.sin(T * 0.9 + i) * 0.16;
      m.rotation.y = Math.sin(T * 0.6 + i * 0.8) * 0.35;
      m.scale.setScalar(lerp(0.95, 1.18, k));
    }
    orbit.scale.set(rx / RX, ry / RY, 1);
    // stars drift slowly
    stars.rotation.y = T * 0.004;
  };
}

export const scenes = { earth: buildEarth };
