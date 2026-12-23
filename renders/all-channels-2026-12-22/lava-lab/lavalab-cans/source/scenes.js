// Lava Lab Short 06: "Soda Cans vs Lava". One continuous low crater take on one lava lake.
// Three soda cans go in: two sealed cans burst, one open can just sinks. No burned-in text.
// Every value is a pure function of global time T, so any frame renders alone.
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

const DROP1 = 0.12, HIT1 = 0.82;
const HIT2 = 7.25, DROP2 = HIT2 - 0.70;
const HIT3 = 12.90, DROP3 = HIT3 - 0.80;
const G_FALL = 11.4; // y = 0.62 + G_FALL * dt^2

// camera keys: [T, x, y, z, lookX, lookY, lookZ, fov]
const CAM = [
  [0.0, 1.9, 2.75, 8.8, 0.0, 1.5, 0.0, 52],
  [0.9, 1.55, 2.5, 8.1, 0.0, 1.25, 0.0, 50],
  [3.6, -0.7, 2.75, 8.3, 0.0, 1.2, 0.0, 50],
  [6.3, 1.5, 2.65, 8.2, 0.45, 1.3, 0.0, 50],
  [9.6, -1.3, 2.9, 8.0, 0.55, 1.0, 0.0, 48],
  [11.9, -1.5, 2.6, 8.2, 0.0, 1.3, 0.0, 50],
  [13.5, 1.45, 2.5, 8.1, -0.2, 1.4, 0.0, 50],
  [18.0, 0.7, 2.85, 8.9, 0.0, 1.15, 0.0, 48],
  [23.4, -0.5, 3.55, 10.9, 0.0, 1.0, 0.0, 47],
];
function camAt(T) {
  let i = 0;
  while (i < CAM.length - 2 && T > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1], k = smooth(a[0], b[0], T);
  const o = [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6], b[6], k), lerp(a[7], b[7], k)];
  return o;
}

function buildCrater(ctx, params) {
  const { THREE, scene, camera, add, mat } = ctx;
  const T0 = params.T0 ?? 0;
  ctx.post.ao = 0;
  ctx.post.bloom = 0; // no bloom pass: keeps the native 4K render short

  scene.background = new THREE.Color('#0a0504');
  scene.fog = new THREE.Fog('#0d0605', 26, 95);
  scene.add(new THREE.HemisphereLight('#4a3a34', '#120806', 0.55));
  const lavaLight = new THREE.PointLight('#ff7a22', 95, 46, 1.35);
  lavaLight.position.set(0, 1.6, 0);
  scene.add(lavaLight);
  const cool = new THREE.DirectionalLight('#5a78a8', 0.5);
  cool.position.set(-6, 9, -7);
  scene.add(cool);
  const key = new THREE.DirectionalLight('#ffe2c2', 2.4);
  key.position.set(3, 7, 9);
  scene.add(key);

  // ---- molten lava lake: cheap 2+2 octave value-noise plates, glowing seams
  const lavaMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      varying vec3 vW; uniform float uTime;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
      float fbm(vec2 p){ return 0.65*vn(p) + 0.35*vn(p*2.07 + 7.3); }
      void main(){
        vec2 p = vW.xz;
        float n1 = fbm(p * 0.42 + vec2(uTime * 0.11, -uTime * 0.07));
        float n2 = fbm(p * 1.15 + vec2(-uTime * 0.22, uTime * 0.15) + n1 * 1.4);
        float v = n1 * 0.62 + n2 * 0.38;
        float seam = smoothstep(0.052, 0.0, abs(v - 0.50));
        vec3 col = mix(vec3(0.035, 0.010, 0.007), vec3(0.50, 0.075, 0.018), smoothstep(0.34, 0.52, v));
        col = mix(col, vec3(0.90, 0.30, 0.035), smoothstep(0.53, 0.68, v) * 0.8);
        col = mix(col, vec3(1.0, 0.52, 0.08), seam * 0.9);
        col += vec3(1.0, 0.78, 0.32) * pow(seam, 3.0) * 0.45;
        float d = distance(vW.xz, cameraPosition.xz);
        col = mix(col, vec3(0.045, 0.018, 0.014), smoothstep(11.0, 40.0, d));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const lava = new THREE.Mesh(new THREE.PlaneGeometry(170, 170, 1, 1), lavaMat);
  lava.rotation.x = -Math.PI / 2;
  add(lava);

  // ---- crater rim: low-poly basalt rocks, lower at the front so the pool stays visible
  const rr = rng2(606);
  const rockCols = ['#2a1916', '#33201b', '#221310', '#3a231c'];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU + rr.range(-0.07, 0.07);
    const front = Math.cos(a) > 0.2;
    const rad = front ? rr.range(7.6, 9.0) : rr.range(6.8, 9.6);
    const size = front ? rr.range(0.55, 1.0) : rr.range(0.9, 1.9);
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), mat(rockCols[i % 4], { rough: 0.95, emit: 0.18, emitColor: '#5a1a06' }));
    m.position.set(Math.sin(a) * rad, (front ? 0.12 : 0.3) + size * (front ? 0.35 : 0.55), Math.cos(a) * rad);
    m.scale.set(1.0, rr.range(0.65, 1.15) * (front ? 0.55 : 1.25), rr.range(0.8, 1.2));
    m.rotation.set(rr.range(0, 3), rr.range(0, 3), rr.range(0, 3));
    add(m);
  }
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(rr.range(0.55, 0.95), rr.range(2.6, 4.0), 6), mat('#281712', { rough: 1, emit: 0.14, emitColor: '#5a1a06' }));
    sp.position.set(-5.5 + i * 3.7, rr.range(1.4, 1.9), -8.2 - rr.range(0, 1.4));
    sp.rotation.y = rr.range(0, 3);
    add(sp);
  }

  // ---- soda cans (real little cylinders with rims, label bands and a pull tab)
  function makeCan(labelCol, open) {
    const g = new THREE.Group();
    const silver = mat('#c9ccd1', { rough: 0.3, metal: 0.85 });
    const label = mat(labelCol, { rough: 0.45, metal: 0.25 });
    const cream = mat('#f3e7cf', { rough: 0.5 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 18), silver); g.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.432, 0.432, 0.74, 18), label); g.add(band);
    for (const yy of [-0.3, 0.3]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.436, 0.436, 0.07, 18), cream); st.position.y = yy; g.add(st); }
    const rimGeo = new THREE.TorusGeometry(0.40, 0.035, 6, 20);
    for (const yy of [-0.575, 0.575]) { const rm = new THREE.Mesh(rimGeo, silver); rm.position.y = yy; rm.rotation.x = Math.PI / 2; g.add(rm); }
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.04, 18), silver); lid.position.y = 0.59; g.add(lid);
    if (open) {
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.30, 16), mat('#100806', { rough: 0.9 }));
      hole.rotation.x = -Math.PI / 2; hole.position.y = 0.615; g.add(hole);
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.025), silver);
      tab.position.set(0.2, 0.66, 0.25); tab.rotation.x = -1.05; g.add(tab);
    } else {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.025), silver);
      tab.position.set(0.02, 0.625, 0.1); g.add(tab);
    }
    g.scale.setScalar(1.3);
    return g;
  }
  const canA = add(makeCan('#d62828', false));
  const canB = add(makeCan('#3a9d4e', true));
  const canC = add(makeCan('#f28c1e', false));
  canB.scale.set(1.3 * 0.86, 1.3, 1.3);

  // ---- burst flash rings
  const ringMatA = new THREE.MeshBasicMaterial({ color: '#ffb03a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const ringMatC = ringMatA.clone();
  const ringA = add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 36), ringMatA));
  const ringC = add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 36), ringMatC));
  ringA.rotation.x = -Math.PI / 2; ringC.rotation.x = -Math.PI / 2;

  // ---- points: embers, cola spray, steam puffs
  const NE = 130, NS = 60, NU = 46, NP = NE + 2 * NS + NU;
  const pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
  pg.setAttribute('color', new THREE.BufferAttribute(pCol, 3).setUsage(THREE.DynamicDrawUsage));
  // soft round glow sprite for every point (no square pixels)
  const sprite = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(cv); return t;
  })();
  const addMat = new THREE.PointsMaterial({ size: 0.3, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const addPts = add(new THREE.Points(pg, addMat));
  addPts.frustumCulled = false; addPts.renderOrder = 6;
  // separate smoke cloud (normal blending, dark warm grey)
  const p2Pos = new Float32Array(NU * 3), p2Col = new Float32Array(NU * 3);
  const pg2 = new THREE.BufferGeometry();
  pg2.setAttribute('position', new THREE.BufferAttribute(p2Pos, 3).setUsage(THREE.DynamicDrawUsage));
  pg2.setAttribute('color', new THREE.BufferAttribute(p2Col, 3).setUsage(THREE.DynamicDrawUsage));
  const smokeMat = new THREE.PointsMaterial({ size: 2.0, map: sprite, vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, sizeAttenuation: true });
  const smokePts = add(new THREE.Points(pg2, smokeMat));
  smokePts.frustumCulled = false; smokePts.renderOrder = 4;

  const er = rng2(31);
  const emb = Array.from({ length: NE }, () => ({ x: er.range(-7, 7), z: er.range(-6.5, 4.5), ph: er(), sp: er.range(0.35, 1.1), h: er.range(1.2, 4.2), sw: er.range(0.2, 0.9), ph2: er.range(0, TAU), r: er.range(0.6, 1.0) }));
  const sr = rng2(77);
  const spray = Array.from({ length: NS }, () => ({ vx: sr.range(-2.4, 2.4), vy: sr.range(2.0, 5.6), vz: sr.range(-2.6, 1.6), life: sr.range(0.55, 1.15), r: sr.range(0.6, 1.0) }));
  const ur = rng2(99);
  const steam = Array.from({ length: NU }, (_, i) => ({ dx: ur.range(-0.7, 0.7), dz: ur.range(-0.6, 0.6), rise: ur.range(0.45, 1.05), life: ur.range(1.6, 3.4), t0: i % 3 === 0 ? HIT1 : i % 3 === 1 ? HIT2 + 0.35 + ur.range(0, 1.6) : HIT3, w: ur.range(0.5, 1.0) }));

  function canState(T) {
    const A = { vis: false }, B = { vis: false }, C = { vis: false };
    // can A: red sealed can, falls, bursts at HIT1
    if (T >= DROP1) {
      const a = T - HIT1;
      if (a < 0) { A.vis = true; A.x = 0.05; A.y = 0.62 + G_FALL * a * a; A.z = 0.35; A.rx = a * 3.5; A.ry = T * 2.2; A.rz = 0.25; A.sy = 1; }
      else if (a < 2.0) { A.vis = true; A.x = 0.05 - 0.9 * a; A.y = 0.62 + 2.3 * a - 3.0 * a * a; A.z = 0.35 - 0.35 * a; A.rx = 2.2 * a; A.ry = 1.0 + 5.5 * a; A.rz = -3.2 * a; A.sy = 1 - 0.35 * smooth(0, 0.3, a); }
    }
    // can B: green open can, falls, tips and sinks quietly
    if (T >= DROP2) {
      const a = T - HIT2;
      if (a < 0) { B.vis = true; B.x = 0.55; B.y = 0.62 + G_FALL * a * a; B.z = 0.1; B.rx = -a * 2.2; B.ry = 0.6 + T * 1.4; B.rz = 0.2; B.tip = 0; B.sink = 0; }
      else if (a < 3.1) { B.vis = true; const s = smooth(0, 2.9, a); B.tip = smooth(0, 1.0, a); B.sink = s; B.x = 0.55 + 0.38 * s; B.y = 0.55 - 0.5 * s + 0.06 * Math.sin(a * 3); B.z = 0.1; B.rx = 0.1 * Math.sin(a * 2.2); B.ry = 0.6 + T * 1.4 - 0.8 * s; B.rz = -1.15 * B.tip + 0.08 * Math.sin(a * 2.6) * (1 - s); }
    }
    // can C: orange sealed can, falls, bursts at HIT3
    if (T >= DROP3) {
      const a = T - HIT3;
      if (a < 0) { C.vis = true; C.x = -0.5; C.y = 0.62 + G_FALL * a * a; C.z = 0.25; C.rx = a * 2.8; C.ry = -T * 2.0; C.rz = -0.2; C.sy = 1; }
      else if (a < 2.0) { C.vis = true; C.x = -0.5 + 0.85 * a; C.y = 0.62 + 2.15 * a - 3.0 * a * a; C.z = -0.35 - 0.25 * a; C.rx = -2.0 * a; C.ry = 1.4 - 6.0 * a; C.rz = 3.0 * a; C.sy = 1 - 0.35 * smooth(0, 0.3, a); }
    }
    return [A, B, C];
  }

  return (t) => {
    const T = T0 + t;
    lavaMat.uniforms.uTime.value = T;
    // camera
    const c = camAt(T);
    let sx = 0, sy = 0;
    const shakeOf = (te, amp) => { const age = T - te; if (age < 0 || age > 1.3) return; const e = amp * Math.exp(-age * 4.4) * Math.sin(age * 46); sx += e; sy += e * 0.7 * Math.cos(age * 37); };
    shakeOf(HIT1, 0.05); shakeOf(HIT1 + 0.1, 0.07); shakeOf(HIT2, 0.035); shakeOf(HIT3, 0.05); shakeOf(HIT3 + 0.1, 0.085);
    sx += Math.sin(T * 0.55) * 0.06 + Math.sin(T * 1.9 + 0.4) * 0.012; sy += Math.sin(T * 0.37 + 1.0) * 0.045 + Math.sin(T * 1.6 + 2.2) * 0.010;
    camera.position.set(c[0] + sx, c[1] + sy * 0.6, c[2]);
    camera.lookAt(c[3] + sx * 0.35, c[4] + sy * 0.35, c[5]);
    if (Math.abs(camera.fov - c[6]) > 0.01) { camera.fov = c[6]; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();

    // light flicker + burst flashes
    const flashEnv = (te) => { const a = T - te; return a < 0 ? 0 : Math.exp(-a * 2.8) * (1 - Math.exp(-a * 34)); };
    const fl = 0.88 + 0.12 * Math.sin(T * 3.1) * Math.sin(T * 1.7 + 1.0);
    lavaLight.intensity = 95 * fl + 150 * flashEnv(HIT1 + 0.08) + 180 * flashEnv(HIT3 + 0.08);
    lavaLight.color.setRGB(1.0, 0.44 + 0.12 * flashEnv(HIT3 + 0.08), 0.12);

    // cans
    const [A, B, C] = canState(T);
    canA.visible = A.vis; if (A.vis) { canA.position.set(A.x, A.y, A.z); canA.rotation.set(A.rx, A.ry, A.rz); canA.scale.set(1.3, 1.3 * A.sy, 1.3); }
    canB.visible = B.vis; if (B.vis) { canB.position.set(B.x, B.y, B.z); canB.rotation.set(B.rx, B.ry, B.rz); canB.scale.set(1.3 * 0.86, 1.3, 1.3); }
    canC.visible = C.vis; if (C.vis) { canC.position.set(C.x, C.y, C.z); canC.rotation.set(C.rx, C.ry, C.rz); canC.scale.set(1.3, 1.3 * C.sy, 1.3); }

    // flash rings
    const ring = (mesh, rm, H, ox, oz) => {
      const a = T - H;
      if (a < 0 || a > 0.75) { rm.opacity = 0; mesh.visible = false; return; }
      mesh.visible = true;
      const k = a / 0.75;
      mesh.position.set(ox, 0.25, oz);
      mesh.scale.setScalar(0.5 + 4.2 * (1 - Math.pow(1 - k, 2)));
      mesh.rotation.z = a * 0.8;
      rm.opacity = 0.42 * (1 - k);
    };
    ring(ringA, ringMatA, HIT1 + 0.08, 0.0, 0.3);
    ring(ringC, ringMatC, HIT3 + 0.08, -0.3, 0.25);

    // additive points: embers + spray
    let n = 0;
    for (let i = 0; i < NE; i++) {
      const e = emb[i];
      const ph = (T * e.sp * 0.34 + e.ph) % 1;
      const rise = ph * e.h;
      pPos[n * 3] = e.x + Math.sin(T * 0.8 + e.ph2) * e.sw + ph * e.sw * Math.sign(Math.sin(e.ph2));
      pPos[n * 3 + 1] = 0.4 + rise;
      pPos[n * 3 + 2] = e.z + Math.cos(T * 0.6 + e.ph2) * e.sw * 0.8;
      const al = Math.sin(Math.PI * ph) * 0.9 * e.r;
      pCol[n * 3] = al * 1.0; pCol[n * 3 + 1] = al * (0.35 + 0.35 * (1 - ph)); pCol[n * 3 + 2] = al * 0.08;
      n++;
    }
    const sprayBurst = (H, ox, oz) => {
      const a = T - H;
      for (let j = 0; j < NS; j++) {
        const s = spray[j];
        if (a < 0 || a > s.life) { pCol[n * 3] = pCol[n * 3 + 1] = pCol[n * 3 + 2] = 0; pPos[n * 3 + 1] = -5; n++; continue; }
        const k = a / s.life;
        pPos[n * 3] = ox + s.vx * a;
        pPos[n * 3 + 1] = 0.8 + s.vy * a - 6.4 * a * a;
        pPos[n * 3 + 2] = oz + s.vz * a;
        const al = (1 - k) * (1 - k) * s.r;
        pCol[n * 3] = al * 1.0; pCol[n * 3 + 1] = al * (0.5 - 0.22 * k); pCol[n * 3 + 2] = al * 0.14;
        n++;
      }
    };
    sprayBurst(HIT1 + 0.08, 0.0, 0.3);
    sprayBurst(HIT3 + 0.08, -0.3, 0.3);
    pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;

    // smoke puffs
    for (let i = 0; i < NU; i++) {
      const s = steam[i];
      const a = T - s.t0;
      if (a < 0 || a > s.life) { p2Pos[i * 3 + 1] = -8; p2Col[i * 3] = p2Col[i * 3 + 1] = p2Col[i * 3 + 2] = 0; continue; }
      const k = a / s.life;
      p2Pos[i * 3] = s.dx * (0.4 + k * 1.6);
      p2Pos[i * 3 + 1] = 0.9 + s.rise * a * (1 - 0.2 * k);
      p2Pos[i * 3 + 2] = s.dz * (0.4 + k * 1.4);
      const al = Math.sin(Math.PI * Math.min(1, k * 1.15)) * 0.55 * s.w;
      p2Col[i * 3] = al * 0.42; p2Col[i * 3 + 1] = al * 0.34; p2Col[i * 3 + 2] = al * 0.30;
    }
    pg2.attributes.position.needsUpdate = true; pg2.attributes.color.needsUpdate = true;
  };
}

export const scenes = { crater: buildCrater };
