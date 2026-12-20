// Lava Lab Short 3: one continuous crater take (ice block, steel tin, red apple, tiny toy with a face)
// and, at the very end, small plain verse text that fades in over the same take. No cuts.
// Every value is a pure function of time, so any frame can be rendered alone.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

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

// deterministic 2D value noise for the crater terrain
function ihash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise2(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(ihash(xi, yi, s), ihash(xi + 1, yi, s), u), lerp(ihash(xi, yi + 1, s), ihash(xi + 1, yi + 1, s), u), v);
}
function fbmJS(x, y, s, oct = 4) {
  let sum = 0, amp = 0.5, norm = 0, f = 1;
  for (let i = 0; i < oct; i++) { sum += vnoise2(x * f, y * f, s + i * 17) * amp; norm += amp; amp *= 0.5; f *= 2.03; }
  return sum / norm;
}

// soft billboard puffs: smoke/steam (normal blending), glow embers/sparks and stretched flame tongues (additive)
function makePuffs(THREE, capacity, mode) {
  const additive = mode !== 'smoke';
  const flame = mode === 'flame';
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(capacity * 4 * 3);
  const corner = new Float32Array(capacity * 4 * 2);
  const size = new Float32Array(capacity * 4);
  const alpha = new Float32Array(capacity * 4);
  const color = new Float32Array(capacity * 4 * 3);
  const index = new Uint16Array(capacity * 6);
  const cs = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
  for (let i = 0; i < capacity; i++) {
    for (let c = 0; c < 4; c++) corner.set(cs[c], (i * 4 + c) * 2);
    index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('corner', new THREE.BufferAttribute(corner, 2));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  const frag = flame ? `
      varying vec2 vUv; varying float vA; varying vec3 vC;
      void main() {
        vec2 d = vUv - 0.5;
        float y = vUv.y;
        float w = mix(0.92, 0.22, y);
        float a = smoothstep(w, 0.0, abs(d.x) * 2.0) * smoothstep(0.0, 0.16, y) * smoothstep(1.0, 0.5, y);
        a = a * a * (0.75 + 0.25 * sin(vUv.x * 14.0));
        if (vA * a < 0.004) discard;
        gl_FragColor = vec4(vC, a * vA);
      }` : `
      varying vec2 vUv; varying float vA; varying vec3 vC;
      void main() {
        vec2 d = vUv - 0.5;
        float rr = length(d) * 2.0;
        float a = smoothstep(1.0, 0.0, rr);
        a = a * a;
        if (vA * a < 0.004) discard;
        gl_FragColor = vec4(vC, a * vA);
      }`;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, fog: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `
      attribute vec2 corner; attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
      varying vec2 vUv; varying float vA; varying vec3 vC;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xy += vec2(corner.x, corner.y * ${flame ? '2.1' : '1.0'}) * aSize;
        gl_Position = projectionMatrix * mv;
        vUv = corner + 0.5; vA = aAlpha; vC = aColor;
      }`,
    fragmentShader: frag,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = additive ? 5 : 4;
  return {
    mesh, capacity, count: 0,
    reset() { this.count = 0; },
    push(x, y, z, s, a, c) {
      if (this.count >= this.capacity || a <= 0.002 || s <= 0.001) return;
      const i = this.count++;
      for (let k = 0; k < 4; k++) {
        const v = i * 4 + k;
        pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
        size[v] = s; alpha[v] = a;
        color[v * 3] = c[0]; color[v * 3 + 1] = c[1]; color[v * 3 + 2] = c[2];
      }
    },
    commit() {
      geo.setDrawRange(0, this.count * 6);
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
      geo.attributes.aColor.needsUpdate = true;
    },
  };
}

// plain small verse text on a camera-facing plane + a soft dark scrim behind it
function makeVerse(THREE, text) {
  const PX = 1000; // canvas pixels across the whole plane width
  const W = 1000, FONT = '500 60px Arial, Helvetica, sans-serif', LH = 1.46, PAD = 26;
  const cv = document.createElement('canvas');
  let g = cv.getContext('2d');
  g.font = FONT;
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (g.measureText(test).width > 880 && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  cv.width = W; cv.height = Math.ceil(lines.length * 60 * LH + PAD * 2);
  g = cv.getContext('2d');
  g.font = FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#efe5d4';
  lines.forEach((ln, i) => g.fillText(ln, W / 2, PAD + 60 * LH * (i + 0.5)));
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const pw = 2.09, ph = pw * cv.height / W;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, opacity: 0, fog: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
  mesh.renderOrder = 9; mesh.visible = false;

  // soft dark scrim so the small text stays readable over the lava glow
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 128;
  const sg = sc.getContext('2d');
  const gr = sg.createRadialGradient(128, 64, 8, 128, 64, 128);
  gr.addColorStop(0, 'rgba(6,3,3,0.78)'); gr.addColorStop(0.55, 'rgba(6,3,3,0.52)'); gr.addColorStop(1, 'rgba(6,3,3,0)');
  sg.save(); sg.translate(128, 64); sg.scale(1, 0.5); sg.translate(-128, -64);
  sg.fillStyle = gr; sg.fillRect(0, 0, 256, 128); sg.restore();
  const smat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, depthTest: false, opacity: 0, fog: false });
  const scrim = new THREE.Mesh(new THREE.PlaneGeometry(pw * 1.55, ph * 1.95 + 0.35), smat);
  scrim.renderOrder = 8; scrim.visible = false;
  return { mesh, mat, scrim, smat, pw, ph };
}

// ---------------------------------------------------------------- crater scene
function buildCrater(ctx, params) {
  const { THREE, scene, camera, add } = ctx;
  const ev = params.ev;
  const T0 = params.T0 ?? 0;
  const verseT = params.verseT ?? 1e9;
  ctx.post.ao = 0;
  ctx.post.bloom = 0.26;
  ctx.post.bloomThreshold = 1.08;

  scene.fog = new THREE.Fog(0x0d0605, 34, 150);
  scene.background = new THREE.Color('#070304');

  // warm environment for metals
  {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, '#0a0714'); gr.addColorStop(0.55, '#341208'); gr.addColorStop(0.8, '#b84410'); gr.addColorStop(1, '#ff7a22');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(ctx.renderer);
    scene.environment = pm.fromEquirectangular(tex).texture;
    scene.environmentIntensity = 0.22;
    tex.dispose(); pm.dispose();
  }

  // ---- sky dome (same night sky as the channel look)
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(11.7,5.3); a*=0.5; } return s; }
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 top = vec3(0.004, 0.004, 0.011);
        vec3 mid = vec3(0.016, 0.007, 0.011);
        vec3 hor = vec3(0.095, 0.026, 0.007);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.16, y));
        col = mix(col, top, smoothstep(0.08, 0.55, y));
        float az = atan(d.z, d.x);
        float hz = fbm(vec2(az * 3.2, y * 7.0) + 2.0);
        col += vec3(0.035, 0.010, 0.003) * smoothstep(0.42, 0.8, hz) * smoothstep(0.45, 0.02, abs(y - 0.07));
        vec2 sp = vec2(az * 58.0, y * 90.0);
        vec2 cell = floor(sp);
        float st = hash(cell);
        float sd = length(fract(sp) - 0.5);
        col += vec3(0.5, 0.55, 0.8) * smoothstep(0.11, 0.0, sd) * step(0.994, st) * smoothstep(0.12, 0.4, y) * 0.8;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  add(new THREE.Mesh(new THREE.SphereGeometry(320, 32, 20), skyMat));

  // ---- lights
  add(new THREE.HemisphereLight(0x2b3a66, 0x1a0805, 0.42));
  const moon = new THREE.DirectionalLight(0x7f95d6, 0.34); moon.position.set(-8, 20, 10); add(moon);
  const front = new THREE.DirectionalLight(0xb9cdf0, 0.42); front.position.set(4, 7, 22); add(front);
  const lavaLight = new THREE.PointLight(0xff5c16, 72, 48, 2.0); lavaLight.position.set(0, 1.4, 0.5); add(lavaLight);
  const rimL1 = new THREE.PointLight(0xff641c, 30, 32, 2.0); rimL1.position.set(-5.5, 1.6, 4.0); add(rimL1);
  const rimL2 = new THREE.PointLight(0xff5a16, 24, 30, 2.0); rimL2.position.set(5.2, 1.6, -3.5); add(rimL2);
  const rimL3 = new THREE.PointLight(0xff7a24, 18, 28, 2.0); rimL3.position.set(0.5, 2.2, -7.5); add(rimL3);
  const topL = new THREE.PointLight(0xff8a40, 26, 52, 2.0); topL.position.set(0, 11, 4); add(topL);
  // extra soft light over the near rim for the figures
  const rimNear = new THREE.PointLight(0xffa050, 14, 26, 2.0); rimNear.position.set(0, 4.2, 11.5); add(rimNear);

  // ---- lava surface (custom shader)
  const waveArr = [
    new THREE.Vector4(0, 0.7, ev.ice, 0.34),
    new THREE.Vector4(-0.5, 0.6, ev.can, 0.32),
    new THREE.Vector4(0.6, -0.1, ev.apple, 0.30),
    new THREE.Vector4(0.1, 0.2, ev.toy, 0.2),
  ];
  const lavaGeo = new THREE.PlaneGeometry(76, 76, 150, 150);
  lavaGeo.rotateX(-Math.PI / 2);
  const lavaMat = new THREE.ShaderMaterial({
    fog: false,
    uniforms: { uTime: { value: 0 }, uWaves: { value: waveArr } },
    vertexShader: `
      uniform float uTime; uniform vec4 uWaves[4];
      varying vec3 vWorld;
      void main(){
        vec3 p = position;
        float y = 0.05 * sin(p.x * 0.65 + uTime * 0.75) * cos(p.z * 0.85 - uTime * 0.55);
        for (int i = 0; i < 4; i++) {
          vec4 w = uWaves[i];
          float age = uTime - w.z;
          if (age > 0.0 && age < 4.5) {
            float d = distance(p.xz, w.xy);
            float front = d - age * 2.5;
            float env = exp(-front * front * 1.1) * exp(-age * 0.62) * smoothstep(0.0, 0.18, age);
            y += w.w * 0.6 * env * sin(front * 5.5);
            y += w.w * 0.55 * exp(-age * 1.15) * exp(-d * d * 0.55) * smoothstep(0.0, 0.12, age);
          }
        }
        p.y += y;
        vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vWorld;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(17.3,9.1); a*=0.5; } return s; }
      vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      vec3 voronoi(vec2 x, float tt){
        vec2 n = floor(x), f = fract(x);
        float F1 = 8.0, F2 = 8.0; float id = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 g = vec2(float(i), float(j));
          vec2 o = hash2(n + g);
          o = 0.5 + 0.44 * sin(tt * 0.5 + 6.2831 * o);
          vec2 r = g + o - f;
          float d = dot(r, r);
          if (d < F1) { F2 = F1; F1 = d; id = hash(n + g); } else if (d < F2) { F2 = d; }
        }
        return vec3(sqrt(F1), sqrt(F2) - sqrt(F1), id);
      }
      void main(){
        vec2 p = vWorld.xz;
        float t = uTime;
        float zone = fbm(p * 0.13 + vec2(t * 0.035, t * 0.022));
        float zone2 = fbm(p * 0.27 - vec2(t * 0.05, -t * 0.035) + 4.0);
        float heat = smoothstep(0.42, 0.74, zone) * 0.78 + smoothstep(0.45, 0.78, zone2) * 0.38;
        float w1 = fbm(p * 0.4 + vec2(t * 0.07, -t * 0.05) + 1.3);
        float w2 = fbm(p * 0.9 + vec2(-t * 0.09, t * 0.06) + 5.1);
        vec2 flow = vec2(t * 0.055, -t * 0.04);
        vec2 pw = vec2(p.x * 0.72, p.y * 1.02) * 0.95 + (w1 - 0.5) * 1.9 + (w2 - 0.5) * 0.9 + flow;
        vec3 v = voronoi(pw, t);
        float edge = v.y, cell = v.z;
        float seamW = 0.05 + 0.15 * heat;
        float seam = 1.0 - smoothstep(0.0, seamW, edge);
        float seamSoft = 1.0 - smoothstep(0.0, 0.28 + 0.25 * heat, edge);
        float fine = fbm(p * 3.2 + vec2(-t * 0.06, t * 0.04));
        float n2 = fbm(p * 1.6 + vec2(t * 0.08, t * 0.03) + w1 * 1.4);
        float pool = smoothstep(0.46, 0.78, heat * (0.72 + 0.6 * n2) + 0.2 * (1.0 - edge));
        float hot = clamp(seam * (0.34 + 0.82 * heat) + pool * 0.72 + seamSoft * 0.22 * heat, 0.0, 1.4);
        float gr = 0.55 + 0.9 * fbm(p * 6.0 + vec2(t * 0.04, 0.0));
        vec3 crust = mix(vec3(0.006, 0.006, 0.007), vec3(0.036, 0.032, 0.032) * (0.65 + 0.7 * cell), smoothstep(0.2, 0.8, n2));
        crust *= gr;
        crust += vec3(0.026, 0.007, 0.001) * heat * (0.5 + fine);
        vec3 c1 = vec3(0.28, 0.015, 0.002);
        vec3 c2 = vec3(1.0, 0.14, 0.007);
        vec3 c3 = vec3(2.15, 0.72, 0.055);
        vec3 c4 = vec3(3.3, 1.7, 0.42);
        vec3 hotc = mix(c1, c2, smoothstep(0.0, 0.32, hot));
        hotc = mix(hotc, c3, smoothstep(0.32, 0.72, hot));
        hotc = mix(hotc, c4, smoothstep(0.82, 1.15, hot));
        vec3 col = crust + hotc * smoothstep(0.03, 0.3, hot);
        col += vec3(0.42, 0.06, 0.005) * seamSoft * (0.1 + 0.8 * heat);
        col += vec3(1.1, 0.34, 0.03) * smoothstep(0.86, 0.98, fine) * (0.3 + 0.5 * heat) * seamSoft;
        col *= 0.93 + 0.07 * sin(t * 2.0 + p.x * 0.7 + p.y * 0.5);
        float d = length(vWorld - cameraPosition);
        col = mix(col, vec3(0.05, 0.016, 0.009), smoothstep(24.0, 72.0, d));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  add(new THREE.Mesh(lavaGeo, lavaMat));

  // ---- crater rim terrain
  const rimH = (x, z) => {
    const r = Math.hypot(x, z), th = Math.atan2(z, x);
    const t = smooth(7.2, 10.2, r);
    const crest = 0.95 + 0.4 * fbmJS(Math.cos(th) * 2.4 + 4.0, Math.sin(th) * 2.4 + 1.0, 9, 2);
    const inner = lerp(-0.95, crest, t);
    const outer = smooth(10.0, 26, r) * (0.8 + 1.3 * fbmJS(x * 0.07 + 2.0, z * 0.07 + 9.0, 5, 3));
    const ridge = Math.pow(1 - Math.abs(2 * fbmJS(x * 0.1 + 5.0, z * 0.1 + 1.7, 23, 4) - 1), 1.6);
    const jag = ((fbmJS(x * 0.3 + 3.1, z * 0.3 + 7.4, 11, 4) - 0.5) * 0.9 + ridge * 1.1) * smooth(9.8, 13.5, r) * (1 - 0.3 * smooth(16, 28, r));
    const peaks = Math.pow(1 - Math.abs(2 * fbmJS(x * 0.075 + 13.0, z * 0.075 + 4.0, 37, 3) - 1), 1.7) * 5.2 * smooth(20, 36, r);
    return inner + outer + jag + peaks;
  };
  {
    const TH = 150, NR = 34, R0 = 6.95, R1 = 40;
    const verts = [], cols = [], idx = [];
    for (let j = 0; j <= NR; j++) {
      const rr2 = R0 + (R1 - R0) * Math.pow(j / NR, 1.25);
      for (let i = 0; i <= TH; i++) {
        const th = (i / TH) * TAU;
        const x = Math.cos(th) * rr2, z = Math.sin(th) * rr2;
        const y = rimH(x, z);
        verts.push(x, y, z);
        const v = fbmJS(x * 0.8 + 9, z * 0.8 + 2, 31, 3);
        const k = 0.35 + v * 0.9;
        cols.push(0.085 * k, 0.075 * k, 0.078 * k);
      }
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i < TH; i++) {
      const a = j * (TH + 1) + i, b = a + 1, c = a + TH + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0.03, side: THREE.DoubleSide, flatShading: true });
    add(new THREE.Mesh(g, m));
  }
  // distant ridges
  {
    const farMat = new THREE.MeshStandardMaterial({ color: '#0d0808', roughness: 1 });
    const rr = rng2(889);
    for (let i = 0; i < 14; i++) {
      const th = (i / 14) * TAU + rr.range(-0.15, 0.15), rad = rr.range(95, 125);
      const h = rr.range(6, 13), w = rr.range(20, 34);
      const m = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7), farMat);
      m.position.set(Math.cos(th) * rad, h * 0.42, Math.sin(th) * rad);
      m.rotation.y = rr() * TAU;
      add(m);
    }
  }

  // ---- soft glow billboards (radial gradient)
  const glowC = document.createElement('canvas'); glowC.width = 128; glowC.height = 128;
  {
    const gg = glowC.getContext('2d');
    const grd = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    grd.addColorStop(0.6, 'rgba(255,255,255,0.14)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    gg.fillStyle = grd; gg.fillRect(0, 0, 128, 128);
  }
  const glowTex = new THREE.CanvasTexture(glowC);
  const makeGlow = (color, sx, sy, op) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false }));
    m.renderOrder = 2;
    add(m);
    return m;
  };
  const lavaGlow = makeGlow('#ff5a18', 17, 8, 0.075);
  lavaGlow.position.set(0, 0.5, 0.5);
  const impactGlow = {
    ice: makeGlow('#dff2ff', 9, 5.5, 0), can: makeGlow('#ffb070', 8, 5, 0),
    apple: makeGlow('#ff8a2a', 9, 6, 0), toy: makeGlow('#ffd0a0', 6, 4, 0),
  };
  impactGlow.ice.position.set(0, 1.0, 0.6); impactGlow.can.position.set(-0.5, 1.0, 0.6);
  impactGlow.apple.position.set(0.6, 1.1, -0.1); impactGlow.toy.position.set(0.1, 0.9, 0.2);

  // impact flash lights
  const flash = {
    ice: new THREE.PointLight(0xd8eeff, 0, 22, 2), can: new THREE.PointLight(0xffb070, 0, 22, 2),
    apple: new THREE.PointLight(0xff7a20, 0, 24, 2), toy: new THREE.PointLight(0xffc890, 0, 20, 2),
  };
  flash.ice.position.set(0, 1.2, 0.6); flash.can.position.set(-0.5, 1.2, 0.6);
  flash.apple.position.set(0.6, 1.4, -0.1); flash.toy.position.set(0.1, 1.1, 0.2);
  Object.values(flash).forEach((l) => add(l));

  // ---- objects
  // 1. block of ice (hand-jittered chunk)
  const ice = new THREE.Group();
  let iceMat;
  {
    iceMat = new THREE.MeshStandardMaterial({ color: '#d9f1ff', roughness: 0.22, metalness: 0.0, emissive: '#2a6fa0', emissiveIntensity: 0.22, flatShading: true });
    const g = new THREE.BoxGeometry(1.38, 1.06, 1.16, 2, 2, 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const ix = Math.round(x * 10), iy = Math.round(y * 10), iz = Math.round(z * 10);
      const j = (k) => (ihash(ix + k * 7, iy * 13 + iz * 3 + k * 5, 77 + k) - 0.5) * 0.17;
      pos.setXYZ(i, x + j(1), y + j(2) * 0.8, z + j(3));
    }
    g.computeVertexNormals();
    ice.add(new THREE.Mesh(g, iceMat));
    ice.scale.setScalar(1.15);
  }
  add(ice);

  // 2. heavy steel tin (ribbed can)
  const can = new THREE.Group();
  let canSteel, canDark;
  {
    canSteel = new THREE.MeshStandardMaterial({ color: '#b3bbc5', roughness: 0.28, metalness: 0.92, emissive: '#000000', emissiveIntensity: 0 });
    canDark = new THREE.MeshStandardMaterial({ color: '#7c848e', roughness: 0.4, metalness: 0.86, emissive: '#000000', emissiveIntensity: 0 });
    can.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.05, 22), canSteel));
    for (const y of [-0.34, 0, 0.34]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.035, 6, 22), canDark);
      ring.rotation.x = Math.PI / 2; ring.position.y = y; can.add(ring);
    }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.525, 0.525, 0.07, 22), canDark); top.position.y = 0.55; can.add(top);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.525, 0.525, 0.07, 22), canDark); bot.position.y = -0.55; can.add(bot);
    can.scale.setScalar(1.25);
  }
  add(can);

  // 3. red apple (stem and leaf)
  const apple = new THREE.Group();
  let appleMat, leafMat;
  {
    appleMat = new THREE.MeshPhysicalMaterial({ color: '#c92a1c', roughness: 0.2, metalness: 0.0, clearcoat: 0.9, clearcoatRoughness: 0.1, emissive: '#000000', emissiveIntensity: 0 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 16), appleMat); b.scale.set(1.0, 0.9, 1.0); apple.add(b);
    const dimple = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), appleMat); dimple.position.y = 0.46; dimple.scale.set(1, 0.5, 1); apple.add(dimple);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 6), new THREE.MeshStandardMaterial({ color: '#5a3a1e', roughness: 0.85 })); stem.position.y = 0.6; stem.rotation.z = 0.28; apple.add(stem);
    leafMat = new THREE.MeshStandardMaterial({ color: '#3f8f38', roughness: 0.7, side: THREE.DoubleSide, emissive: '#000000', emissiveIntensity: 0 });
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), leafMat); leaf.scale.set(1.35, 0.16, 0.72); leaf.position.set(0.21, 0.66, 0.02); leaf.rotation.set(0.15, 0, -0.5); apple.add(leaf);
    apple.scale.setScalar(1.2);
  }
  add(apple);

  // 4. tiny toy with a face and a star sticker
  const toy = new THREE.Group();
  let toyMat, toyFaceMat;
  {
    toyMat = new THREE.MeshStandardMaterial({ color: '#f2e4c8', roughness: 0.72, emissive: '#000000', emissiveIntensity: 0 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), toyMat); body.scale.set(1.0, 1.06, 0.95); toy.add(body);
    const foot1 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), toyMat); foot1.position.set(-0.2, -0.45, 0.08); toy.add(foot1);
    const foot2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), toyMat); foot2.position.set(0.2, -0.45, 0.08); toy.add(foot2);
    const arm1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), toyMat); arm1.position.set(-0.47, 0.02, 0.06); toy.add(arm1);
    const arm2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), toyMat); arm2.position.set(0.47, 0.02, 0.06); toy.add(arm2);
    toyFaceMat = new THREE.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.45 });
    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), toyFaceMat); eye1.position.set(-0.16, 0.13, 0.41); eye1.scale.set(1, 1.2, 0.55); toy.add(eye1);
    const eye2 = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), toyFaceMat); eye2.position.set(0.16, 0.13, 0.41); eye2.scale.set(1, 1.2, 0.55); toy.add(eye2);
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.024, 6, 14, Math.PI), toyFaceMat); smile.position.set(0, -0.015, 0.42); smile.rotation.z = Math.PI; toy.add(smile);
    // star sticker on the belly
    const sc = document.createElement('canvas'); sc.width = 128; sc.height = 128;
    const sg = sc.getContext('2d');
    sg.fillStyle = '#f7f1e2'; sg.beginPath(); sg.arc(64, 64, 62, 0, TAU); sg.fill();
    sg.fillStyle = '#f2a81e'; sg.beginPath(); sg.arc(64, 64, 52, 0, TAU); sg.fill();
    sg.fillStyle = '#e8562a'; sg.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? 20 : 44; const px = 64 + Math.cos(a) * rr2, py = 64 + Math.sin(a) * rr2; k ? sg.lineTo(px, py) : sg.moveTo(px, py); }
    sg.closePath(); sg.fill();
    const stex = new THREE.CanvasTexture(sc); stex.colorSpace = THREE.SRGBColorSpace;
    const sticker = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), new THREE.MeshStandardMaterial({ map: stex, roughness: 0.6, emissive: '#000000', emissiveIntensity: 0.0 }));
    sticker.position.set(0, -0.21, 0.425); sticker.rotation.x = -0.28; toy.add(sticker);
    toy.userData.sticker = sticker;
  }
  add(toy);

  // ---- the seven little figures on the near rim (clay look, seated, facing the lava)
  const figs = [];
  {
    const angles = [50, 63, 77, 90, 103, 117, 130];
    const rads = [10.05, 9.92, 10.14, 9.9, 10.1, 9.95, 10.06];
    const robes = ['#6b4a3a', '#5c4a5e', '#6a5540', '#59473b', '#63506a', '#6f4f3c', '#544b60'];
    const skins = ['#c9926b', '#b87c58', '#d09a72', '#ad7553', '#c88a62', '#bd825c', '#d4a27a'];
    const hairs = ['#2b1b14', '#3a2a1e', '#1f1712', '#33231a', '#241a15', '#3b2b22', '#2a1d17'];
    angles.forEach((deg, i) => {
      const a = deg * Math.PI / 180, x = Math.cos(a) * rads[i], z = Math.sin(a) * rads[i];
      const y = rimH(x, z) - 0.12;
      const g = new THREE.Group();
      const robeM = new THREE.MeshStandardMaterial({ color: robes[i], roughness: 0.92, metalness: 0, flatShading: true, emissive: '#000000', emissiveIntensity: 0 });
      const skinM = new THREE.MeshStandardMaterial({ color: skins[i], roughness: 0.85, metalness: 0, flatShading: true, emissive: '#000000', emissiveIntensity: 0 });
      const hairM = new THREE.MeshStandardMaterial({ color: hairs[i], roughness: 0.9, metalness: 0, flatShading: true });
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.3, 7), robeM); body.position.y = 0.65; g.add(body);
      const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), robeM); shoulders.position.y = 1.2; shoulders.scale.set(1.15, 0.72, 0.86); g.add(shoulders);
      const head = new THREE.Group(); head.position.y = 1.5;
      const hm = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), skinM); head.add(hm);
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.286, 10, 8, 0, TAU, 0, Math.PI * 0.55), hairM); hair.position.y = 0.015; head.add(hair);
      g.add(head);
      g.position.set(x, y, z);
      g.rotation.y = Math.atan2(-x, -z);
      add(g);
      figs.push({ x, y, z, head, robeM, skinM, i });
    });
  }

  // ---- particle specs
  const rr = rng2(71203);
  const smokeSpecs = [], glowSpecs = [], flameSpecs = [];
  const addSmoke = (n, o) => {
    for (let i = 0; i < n; i++) {
      const a = o.dir !== undefined ? o.dir + rr.range(-(o.cone ?? 0.8), o.cone ?? 0.8) : rr() * TAU;
      const sp = rr.range(o.v0, o.v1) * (o.radial ?? 1);
      const t0 = o.t0 + rr() * (o.spread ?? 0.15) + (o.delay ? rr() * o.delay : 0);
      smokeSpecs.push({
        t0, life: rr.range(o.life0, o.life1),
        ox: o.x + rr.range(-o.w, o.w), oy: o.y + rr.range(-o.h, o.h) * 0.4, oz: o.z + rr.range(-o.w, o.w),
        vx: Math.cos(a) * sp + (o.vx ?? 0), vy: rr.range(o.u0, o.u1), vz: Math.sin(a) * sp + (o.vz ?? 0),
        s0: o.s0 * rr.range(0.75, 1.25), s1: o.s1 * rr.range(0.8, 1.25),
        c0: o.c0, c1: o.c1, a: o.a * rr.range(0.7, 1.15), g: o.g ?? 0, buoy: o.buoy ?? 0, drag: o.drag ?? 1.0,
        wind: o.wind ?? [0.35, 0, -0.25], loop: !!o.loop, fadeIn: o.fadeIn ?? 0.12, seed: rr() * 10,
      });
    }
  };
  const addGlow = (n, o) => {
    for (let i = 0; i < n; i++) {
      const a = o.dir !== undefined ? o.dir + rr.range(-(o.cone ?? 0.6), o.cone ?? 0.6) : rr() * TAU;
      const sp = rr.range(o.v0, o.v1) * (o.radial ?? 1);
      const t0 = o.t0 + rr() * (o.spread ?? 0.15) + (o.delay ? rr() * o.delay : 0);
      glowSpecs.push({
        t0, life: rr.range(o.life0, o.life1),
        ox: o.x + rr.range(-o.w, o.w), oy: o.y + rr.range(-o.h, o.h), oz: o.z + rr.range(-o.w, o.w),
        vx: Math.cos(a) * sp + (o.vx ?? 0), vy: rr.range(o.u0, o.u1), vz: Math.sin(a) * sp + (o.vz ?? 0),
        s0: o.s0 * rr.range(0.7, 1.3), s1: o.s1 * rr.range(0.75, 1.3),
        c0: o.c0, c1: o.c1, a: o.a * rr.range(0.65, 1.15), g: o.g ?? 0, buoy: o.buoy ?? 0, drag: o.drag ?? 1.0,
        wind: o.wind ?? [0.35, 0, -0.25], loop: !!o.loop, fadeIn: o.fadeIn ?? 0.05, flick: o.flick ?? 0, seed: rr() * 10,
      });
    }
  };
  const addFlame = (n, o) => {
    for (let i = 0; i < n; i++) {
      const a = o.dir !== undefined ? o.dir + rr.range(-(o.cone ?? 0.6), o.cone ?? 0.6) : rr() * TAU;
      const sp = rr.range(o.v0, o.v1) * (o.radial ?? 1);
      const t0 = o.t0 + rr() * (o.spread ?? 0.15) + (o.delay ? rr() * o.delay : 0);
      flameSpecs.push({
        t0, life: rr.range(o.life0, o.life1),
        ox: o.x + rr.range(-o.w, o.w), oy: o.y + rr.range(-o.h, o.h), oz: o.z + rr.range(-o.w, o.w),
        vx: Math.cos(a) * sp, vy: rr.range(o.u0, o.u1), vz: Math.sin(a) * sp,
        s0: o.s0 * rr.range(0.75, 1.25), s1: o.s1 * rr.range(0.8, 1.25),
        c0: o.c0, c1: o.c1, a: o.a * rr.range(0.75, 1.15), g: 0, buoy: o.buoy ?? 0, drag: o.drag ?? 0.9,
        wind: o.wind ?? [0.3, 0, -0.2], loop: false, fadeIn: 0.06, flick: 1, seed: rr() * 10,
      });
    }
  };
  // ambient embers rising from the whole crater (looping)
  addGlow(120, { t0: 0, spread: 0, life0: 3.2, life1: 6.2, x: 0, y: 0.25, z: 0, w: 5.2, h: 0.3, radial: 0, v0: 0, v1: 0, u0: 0.7, u1: 2.3, s0: 0.05, s1: 0.03, c0: [1.5, 0.55, 0.1], c1: [0.65, 0.1, 0.014], a: 0.6, buoy: 0.25, drag: 0.3, wind: [0.3, 0, -0.15], loop: true, fadeIn: 0.15, flick: 1 });
  // ambient smoke columns (looping)
  const vents = [[3.4, -2.6], [-3.8, -2.0], [-0.4, -4.3]];
  for (const [vx, vz] of vents) {
    addSmoke(16, { t0: 0, spread: 0, delay: 5.2, life0: 4.2, life1: 5.4, x: vx, y: 0.15, z: vz, w: 0.25, h: 0.1, radial: 0.2, v0: 0.05, v1: 0.3, u0: 0.6, u1: 1.05, s0: 1.2, s1: 4.6, c0: [0.13, 0.1, 0.095], c1: [0.07, 0.06, 0.06], a: 0.06, drag: 0.5, wind: [1.1, 0, -0.55], loop: true, fadeIn: 0.2 });
  }

  // ICE BLOCK burst (white steam)
  {
    const t0 = ev.ice, x = 0, z = 0.7;
    addSmoke(110, { t0, spread: 0.12, life0: 1.4, life1: 3.0, x, y: 0.5, z, w: 0.8, h: 0.3, radial: 0.35, v0: 0.15, v1: 1.2, u0: 1.6, u1: 4.4, s0: 0.55, s1: 3.0, c0: [0.74, 0.78, 0.84], c1: [0.4, 0.4, 0.44], a: 0.34, drag: 0.8, buoy: 0.6 });
    addSmoke(54, { t0: t0 + 0.45, delay: 1.7, spread: 0.04, life0: 2.0, life1: 3.6, x, y: 0.5, z, w: 0.6, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.7, u0: 1.0, u1: 2.4, s0: 0.8, s1: 3.2, c0: [0.55, 0.55, 0.6], c1: [0.24, 0.22, 0.23], a: 0.2, drag: 0.6, buoy: 0.5 });
    addGlow(54, { t0, spread: 0.06, life0: 0.45, life1: 1.15, x, y: 0.3, z, w: 0.45, h: 0.12, v0: 1.4, v1: 5.0, u0: 1.4, u1: 5.6, s0: 0.085, s1: 0.03, c0: [1.7, 2.05, 2.6], c1: [0.6, 0.72, 0.9], a: 0.8, g: -9.5, drag: 0.55 });
    addGlow(24, { t0: t0 + 0.2, spread: 0, delay: 2.4, life0: 0.5, life1: 1.0, x, y: 0.05, z, w: 0.7, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.25, u1: 0.85, s0: 0.15, s1: 0.32, c0: [1.7, 0.6, 0.085], c1: [0.62, 0.1, 0.012], a: 0.75, buoy: 0.5, g: 0.4, drag: 0.2 });
  }
  // STEEL TIN burst
  {
    const t0 = ev.can, x = -0.5, z = 0.65;
    addSmoke(48, { t0, spread: 0.06, life0: 1.3, life1: 2.8, x, y: 0.3, z, w: 0.6, h: 0.2, v0: 0.8, v1: 3.0, u0: 1.2, u1: 3.6, s0: 0.42, s1: 2.1, c0: [0.22, 0.21, 0.21], c1: [0.09, 0.085, 0.085], a: 0.27, drag: 1.2, buoy: 0.55 });
    addGlow(74, { t0, spread: 0.06, life0: 0.55, life1: 1.35, x, y: 0.3, z, w: 0.4, h: 0.12, v0: 1.8, v1: 6.2, u0: 2.2, u1: 8.0, s0: 0.1, s1: 0.03, c0: [2.3, 0.95, 0.14], c1: [0.85, 0.12, 0.012], a: 0.86, g: -10.5, drag: 0.45 });
    addGlow(26, { t0: t0 + 0.2, spread: 0, delay: 2.2, life0: 0.5, life1: 1.0, x, y: 0.05, z, w: 0.6, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.25, u1: 0.8, s0: 0.13, s1: 0.28, c0: [1.8, 0.65, 0.09], c1: [0.65, 0.11, 0.012], a: 0.75, buoy: 0.4, drag: 0.2 });
  }
  // APPLE burst (catches fire)
  {
    const t0 = ev.apple, x = 0.6, z = -0.1;
    addFlame(120, { t0: t0 + 0.85, spread: 0, delay: 1.5, life0: 0.35, life1: 0.8, x, y: 0.45, z, w: 0.4, h: 0.2, radial: 0.4, v0: 0.12, v1: 0.85, u0: 1.5, u1: 3.9, s0: 0.34, s1: 0.78, c0: [2.7, 1.05, 0.15], c1: [1.0, 0.13, 0.012], a: 0.5, buoy: 1.0, drag: 1.0 });
    addGlow(44, { t0, spread: 0.05, life0: 0.5, life1: 1.2, x, y: 0.25, z, w: 0.45, h: 0.15, v0: 1.2, v1: 4.6, u0: 1.2, u1: 5.4, s0: 0.085, s1: 0.028, c0: [2.2, 0.75, 0.085], c1: [0.75, 0.08, 0.008], a: 0.82, g: -8.5, drag: 0.6 });
    addSmoke(36, { t0: t0 + 0.35, spread: 0, delay: 1.9, life0: 2.0, life1: 3.2, x, y: 0.6, z, w: 0.35, h: 0.25, radial: 0.35, v0: 0.1, v1: 0.8, u0: 1.3, u1: 2.8, s0: 0.5, s1: 2.4, c0: [0.2, 0.18, 0.17], c1: [0.085, 0.078, 0.075], a: 0.26, drag: 0.6, buoy: 0.5 });
  }
  // TOY burst (bounces, catches fire, small puff)
  {
    const t0 = ev.toy, x = 0.1, z = 0.2;
    addSmoke(40, { t0: t0 + 2.1, spread: 0, delay: 0.9, life0: 1.5, life1: 2.8, x, y: 0.5, z, w: 0.4, h: 0.2, radial: 0.3, v0: 0.1, v1: 0.9, u0: 1.2, u1: 3.0, s0: 0.5, s1: 2.4, c0: [0.34, 0.3, 0.28], c1: [0.14, 0.13, 0.13], a: 0.26, drag: 0.7, buoy: 0.55 });
    addGlow(40, { t0, spread: 0.05, life0: 0.5, life1: 1.2, x, y: 0.3, z, w: 0.4, h: 0.12, v0: 1.2, v1: 4.4, u0: 1.3, u1: 5.2, s0: 0.08, s1: 0.028, c0: [2.2, 0.8, 0.1], c1: [0.75, 0.085, 0.008], a: 0.82, g: -8.8, drag: 0.6 });
    addFlame(70, { t0: t0 + 1.3, spread: 0, delay: 1.3, life0: 0.35, life1: 0.75, x, y: 0.45, z, w: 0.3, h: 0.15, radial: 0.35, v0: 0.1, v1: 0.7, u0: 1.3, u1: 3.4, s0: 0.28, s1: 0.62, c0: [2.7, 1.05, 0.15], c1: [1.0, 0.13, 0.012], a: 0.5, buoy: 1.0, drag: 1.0 });
    addGlow(20, { t0: t0 + 0.2, spread: 0, delay: 2.0, life0: 0.5, life1: 1.0, x, y: 0.05, z, w: 0.45, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.3, u1: 1.0, s0: 0.11, s1: 0.24, c0: [1.8, 0.65, 0.09], c1: [0.65, 0.11, 0.012], a: 0.75, buoy: 0.45, drag: 0.2 });
  }

  const smokeP = makePuffs(THREE, 560, 'smoke');
  const glowP = makePuffs(THREE, 1000, 'glow');
  const flameP = makePuffs(THREE, 200, 'flame');
  add(smokeP.mesh, glowP.mesh, flameP.mesh);
  // the seven descending flames that come to rest on the figures
  const downFlameP = makePuffs(THREE, 40, 'flame');
  const downGlowP = makePuffs(THREE, 40, 'glow');
  add(downFlameP.mesh, downGlowP.mesh);

  // ---- the quiet verse line (camera-facing, fades in at the very end)
  const verse = makeVerse(THREE, params.verse ?? '');
  add(verse.mesh, verse.scrim);

  // ---- camera keyframes over the whole take (global seconds, one continuous move)
  const K = (T) => {
    const keys = [
      { T: -1.0, pos: [0.35, 2.45, 8.7], look: [0, 1.15, 0.7], fov: 50 },
      { T: 1.5, pos: [0.8, 2.75, 9.2], look: [0, 1.0, 0.4], fov: 49 },
      { T: 4.9, pos: [2.6, 3.3, 9.4], look: [0, 1.0, 0], fov: 47 },
      { T: ev.can - 1.1, pos: [4.4, 3.5, 8.5], look: [0, 1.0, 0], fov: 47 },
      { T: ev.can + 2.0, pos: [4.7, 3.8, 8.8], look: [0, 1.0, 0], fov: 47 },
      { T: ev.apple - 1.0, pos: [-4.2, 3.6, 8.7], look: [0, 1.0, 0], fov: 47 },
      { T: ev.apple + 2.2, pos: [-4.6, 3.9, 8.9], look: [0, 1.0, 0], fov: 47 },
      { T: ev.toy - 1.3, pos: [1.5, 3.1, 7.6], look: [0, 1.0, 0.15], fov: 45 },
      { T: ev.toy + 2.7, pos: [1.8, 3.5, 8.4], look: [0, 1.0, 0.15], fov: 45 },
      { T: 30.6, pos: [-0.8, 6.4, 17.4], look: [0, 1.6, 2.6], fov: 46 },
      { T: 36.0, pos: [0.4, 7.5, 19.4], look: [0, 1.4, 3.6], fov: 45 },
      { T: 42.5, pos: [-0.3, 8.6, 21.0], look: [0, 1.0, 5.2], fov: 44 },
      { T: 47.0, pos: [0.0, 9.2, 21.8], look: [0, 0.5, 6.6], fov: 42 },
      { T: 58.0, pos: [0.55, 9.9, 24.4], look: [0, 0.3, 7.2], fov: 42 },
    ];
    let i = 0;
    while (i < keys.length - 2 && T > keys[i + 1].T) i++;
    const a = keys[i], b = keys[i + 1];
    const k = smooth(a.T, b.T, T);
    return {
      pos: a.pos.map((v, j) => lerp(v, b.pos[j], k)),
      look: a.look.map((v, j) => lerp(v, b.look[j], k)),
      fov: lerp(a.fov, b.fov, k),
    };
  };

  // where and when each of the seven flames lifts off and lands (global seconds)
  const flights = figs.map((f, i) => {
    const tS = (params.revealT ?? 35.8) + i * 0.18;
    return { tS, tA: tS + 2.6, sx: Math.sin(i * 2.3) * 0.7, sz: Math.cos(i * 1.7) * 0.5, fx: f.x, fz: f.z, fy: f.y + 2.36 };
  });
  const bez = (p0, p1, p2, p3, u) => { const m = 1 - u; return m * m * m * p0 + 3 * m * m * u * p1 + 3 * m * u * u * p2 + u * u * u * p3; };

  return (t, p) => {
    const T = T0 + t;
    lavaMat.uniforms.uTime.value = T;

    // ---- camera
    const c = K(T);
    let sx = 0, sy = 0;
    const shakeOf = (te, amp) => {
      const age = T - te;
      if (age < 0 || age > 1.4) return;
      const e = amp * Math.exp(-age * 4.2) * Math.sin(age * 46);
      sx += e; sy += e * 0.7 * Math.cos(age * 37);
    };
    shakeOf(ev.ice, 0.05); shakeOf(ev.can, 0.06); shakeOf(ev.apple, 0.05); shakeOf(ev.toy, 0.03);
    sx += Math.sin(T * 0.55) * 0.07 + Math.sin(T * 1.9 + 0.4) * 0.012; sy += Math.sin(T * 0.37 + 1.0) * 0.05 + Math.sin(T * 1.6 + 2.2) * 0.010;
    // gentle handheld breathing that grows for the quiet verse, so the last seconds never sit still
    const calm = smooth(49.0, 50.2, T);
    sx += Math.sin(T * 2.05 + 0.7) * 0.042 * calm; sy += Math.sin(T * 1.72 + 1.9) * 0.032 * calm;
    camera.position.set(c.pos[0] + sx, c.pos[1] + sy * 0.6, c.pos[2]);
    camera.lookAt(c.look[0] + sx * 0.35, c.look[1] + sy * 0.35, c.look[2]);
    if (Math.abs(camera.fov - c.fov) > 0.01) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();

    // ---- light flicker
    const fl = 0.88 + 0.12 * Math.sin(T * 3.1) * Math.sin(T * 1.7 + 1.0);
    lavaLight.intensity = 72 * fl;
    rimL1.intensity = 30 * (0.9 + 0.1 * Math.sin(T * 2.3 + 0.5));
    rimL2.intensity = 24 * (0.9 + 0.1 * Math.sin(T * 2.7 + 2.1));
    rimL3.intensity = 18 * (0.9 + 0.1 * Math.sin(T * 3.3 + 4.0));
    rimNear.intensity = 12 + 2.5 * Math.sin(T * 2.1 + 0.8) + 10 * smooth((params.revealT ?? 35.8) + 2.6, (params.revealT ?? 35.8) + 4.2, T);
    const flashEnv = (te) => { const a = T - te; return a < 0 ? 0 : Math.exp(-a * 2.6) * (1 - Math.exp(-a * 30)); };
    flash.ice.intensity = 11 * flashEnv(ev.ice);
    flash.can.intensity = 16 * flashEnv(ev.can) + 8 * smooth(ev.can + 0.3, ev.can + 0.9, T) * (1 - smooth(ev.can + 1.4, ev.can + 2.3, T));
    flash.apple.intensity = 18 * flashEnv(ev.apple) + 10 * smooth(ev.apple + 0.6, ev.apple + 1.1, T) * (1 - smooth(ev.apple + 1.6, ev.apple + 2.6, T));
    flash.toy.intensity = 12 * flashEnv(ev.toy) + 8 * smooth(ev.toy + 1.1, ev.toy + 1.6, T) * (1 - smooth(ev.toy + 2.0, ev.toy + 2.9, T));
    // impact glow cards
    const setGlow = (m, te, peak) => { m.material.opacity = peak * flashEnv(te); m.quaternion.copy(camera.quaternion); };
    setGlow(impactGlow.ice, ev.ice, 0.075); setGlow(impactGlow.can, ev.can, 0.12);
    setGlow(impactGlow.apple, ev.apple, 0.15); setGlow(impactGlow.toy, ev.toy, 0.10);
    lavaGlow.material.opacity = 0.065 + 0.015 * Math.sin(T * 1.9);
    lavaGlow.quaternion.copy(camera.quaternion);

    // ---- 1. ice block
    {
      const te = ev.ice, G = 54;
      if (T < te) {
        const dt = te - T;
        ice.visible = true;
        ice.position.set(0, 0.95 + 0.5 * G * dt * dt, 0.7);
        ice.rotation.set(0.18 + dt * 0.55, 0.5 + dt * 0.35, 0.12 - dt * 0.6);
        ice.scale.setScalar(1.15);
        iceMat.emissive.setHex(0x2a6fa0); iceMat.emissiveIntensity = 0.22; iceMat.opacity = 0.86; iceMat.color.setHex(0xd9f1ff);
      } else if (T < te + 2.2) {
        const a = T - te, k = a / 2.2;
        ice.visible = true;
        const melt = smooth(0, 0.9, k);
        ice.position.set(0, 0.42 - 0.32 * smooth(0.1, 1, k) + Math.sin(a * 10) * 0.02 * (1 - k), 0.7);
        ice.rotation.set(0.18 + melt * 0.25, 0.5 + a * 0.12, 0.12 + melt * 0.18);
        ice.scale.set(1.15 * (1 + 0.3 * melt), 1.15 * Math.max(1 - 0.96 * melt, 0.03), 1.15 * (1 + 0.28 * melt));
        const heat = smooth(0.35, 1.3, a);
        iceMat.emissive.setRGB(lerp(0.16, 1.0, heat), lerp(0.44, 0.5, heat), lerp(0.63, 0.2, heat));
        iceMat.emissiveIntensity = 0.22 + 0.55 * heat * (1 - k * 0.6);
        iceMat.opacity = 0.86 * (1 - 0.5 * k);
      } else ice.visible = false;
    }
    // ---- 2. steel tin
    {
      const te = ev.can, G = 42;
      if (T < te) {
        const dt = te - T;
        can.visible = true;
        can.position.set(-0.5, 1.0 + 0.5 * G * dt * dt, 0.65);
        can.rotation.set(0.3 + dt * 0.5, 0.45 + dt * 0.3, 0.22 - dt * 0.55);
        can.scale.set(1.25, 1.25, 1.25);
        canSteel.emissive.setHex(0x000000); canSteel.emissiveIntensity = 0; canDark.emissive.setHex(0x000000); canDark.emissiveIntensity = 0;
        canSteel.color.setHex(0xb3bbc5); canDark.color.setHex(0x7c848e);
      } else if (T < te + 2.4) {
        const a = T - te;
        can.visible = true;
        const heat = smooth(0.0, 0.9, a);
        const fold = smooth(0.35, 1.35, a);
        const sink = smooth(1.0, 2.35, a);
        can.position.set(-0.5 + 0.1 * fold, 0.55 - 0.55 * sink + Math.sin(a * 11) * 0.02 * (1 - fold), 0.65);
        can.rotation.set(0.3 - 0.16 * fold, 0.45 + a * 0.08, 0.22 + 0.55 * fold);
        can.scale.set(1.25 * (1 + 0.22 * fold), 1.25 * (1 - 0.45 * fold), 1.25 * (1 + 0.18 * fold));
        const glow = 0.25 + 0.75 * heat;
        const setM = (m, base) => {
          m.color.setRGB(lerp(base[0], 1.0, heat * 0.75), lerp(base[1], 0.3, heat * 0.75), lerp(base[2], 0.05, heat * 0.75));
          m.emissive.setRGB(1.0, 0.36 + 0.14 * Math.sin(a * 9), 0.05);
          m.emissiveIntensity = glow * (1 - 0.55 * sink);
        };
        setM(canSteel, [0.7, 0.73, 0.77]); setM(canDark, [0.49, 0.52, 0.56]);
      } else can.visible = false;
    }
    // ---- 3. red apple
    {
      const te = ev.apple, G = 40;
      if (T < te) {
        const dt = te - T;
        apple.visible = true;
        apple.position.set(0.6, 1.0 + 0.5 * G * dt * dt, -0.1);
        apple.rotation.set(0.4 + dt * 0.35, 0.3 + dt * 0.45, 0.2 - dt * 0.5);
        apple.scale.setScalar(1.2);
        appleMat.color.setHex(0xc92a1c); appleMat.emissive.setHex(0x000000); appleMat.emissiveIntensity = 0;
        leafMat.color.setHex(0x3f8f38); leafMat.emissive.setHex(0x000000); leafMat.emissiveIntensity = 0;
      } else if (T < te + 2.9) {
        const a = T - te;
        apple.visible = true;
        const hop = Math.exp(-a * 2.4) * Math.abs(Math.sin(a * 6.2)) * 0.42;
        const sink = smooth(1.5, 2.85, a);
        apple.position.set(0.6 + 0.12 * Math.sin(a * 1.5) * (1 - sink), 0.5 + hop - 1.9 * sink, -0.1);
        apple.rotation.set(0.2 + Math.sin(a * 3.1) * 0.18 * (1 - sink), 0.3 + a * 0.22, 0.2 + Math.sin(a * 2.4) * 0.14 * (1 - sink));
        apple.scale.setScalar(1.2 * (1 - 0.4 * smooth(1.2, 2.85, a)));
        const char = smooth(0.35, 1.35, a);
        appleMat.color.setRGB(lerp(0.79, 0.1, char), lerp(0.16, 0.065, char), lerp(0.11, 0.045, char));
        appleMat.emissive.setRGB(1.0, 0.28, 0.03);
        appleMat.emissiveIntensity = char * 0.55 * (1 - 0.5 * smooth(1.8, 2.8, a));
        leafMat.color.setRGB(lerp(0.25, 0.08, char), lerp(0.56, 0.06, char), lerp(0.22, 0.03, char));
        leafMat.emissive.setRGB(1.0, 0.3, 0.03); leafMat.emissiveIntensity = char * 0.4;
      } else apple.visible = false;
    }
    // ---- 4. the tiny toy with a face
    {
      const te = ev.toy, G = 34;
      if (T < te) {
        const dt = te - T;
        toy.visible = true;
        toy.position.set(0.1, 0.9 + 0.5 * G * dt * dt, 0.2);
        toy.rotation.set(0.15 + dt * 0.5, 0.35 + dt * 0.6, 0.1 - dt * 0.45);
        toy.scale.setScalar(1.08);
        toyMat.color.setHex(0xf2e4c8); toyMat.emissive.setHex(0x000000); toyMat.emissiveIntensity = 0;
        toyFaceMat.color.setHex(0x2a1a12);
      } else if (T < te + 3.4) {
        const a = T - te;
        toy.visible = true;
        const bounce = Math.exp(-a * 1.25) * Math.abs(Math.sin(a * 5.6)) * 0.55;
        const wob = Math.sin(a * 5.6);
        const melt = smooth(1.9, 3.3, a);
        const sink = smooth(1.9, 3.35, a);
        toy.position.set(0.1 + 0.2 * Math.sin(a * 1.4) * (1 - melt), 0.5 + bounce - 0.5 * sink, 0.2 + 0.08 * Math.cos(a * 1.9) * (1 - melt));
        toy.rotation.set(0.12 + wob * 0.16 * (1 - melt), 0.35 + Math.sin(a * 1.6) * 0.4 * (1 - melt), wob * 0.14 * (1 - melt) + melt * 0.5);
        toy.scale.set(1.08 * (1 + 0.3 * melt), 1.08 * (1 - 0.86 * melt), 1.08 * (1 + 0.28 * melt));
        const heat = smooth(0.25, 1.2, a);
        toyMat.color.setRGB(lerp(0.95, 0.26, heat), lerp(0.89, 0.16, heat), lerp(0.78, 0.1, heat));
        toyMat.emissive.setRGB(1.0, 0.34, 0.05);
        toyMat.emissiveIntensity = heat * 0.42 * (1 - 0.6 * melt);
        toyFaceMat.color.setRGB(lerp(0.16, 0.05, heat), lerp(0.1, 0.03, heat), lerp(0.07, 0.02, heat));
      } else toy.visible = false;
    }

    smokeP.reset(); glowP.reset(); flameP.reset();
    // smoke
    {
      for (let i = 0; i < smokeSpecs.length; i++) {
        const q = smokeSpecs[i];
        let age;
        if (q.loop) age = ((T - q.t0) % q.life + q.life) % q.life;
        else { age = T - q.t0; if (age < 0 || age > q.life) continue; }
        const k = age / q.life;
        const damp = (1 - Math.exp(-q.drag * age)) / q.drag;
        const x = q.ox + q.vx * damp + q.wind[0] * age;
        const y = q.oy + q.vy * damp + 0.5 * q.g * age * age + q.buoy * age + q.wind[1] * age;
        const z = q.oz + q.vz * damp + q.wind[2] * age;
        const fin = smooth(0, q.fadeIn, k), fout = 1 - smooth(0.5, 1.0, k);
        const s = lerp(q.s0, q.s1, 1 - Math.pow(1 - k, 1.7));
        smokeP.push(x, y, z, s, q.a * fin * fout, mix3(q.c0, q.c1, k));
      }
      smokeP.commit();
    }
    // glow
    {
      for (let i = 0; i < glowSpecs.length; i++) {
        const q = glowSpecs[i];
        let age;
        if (q.loop) age = ((T - q.t0) % q.life + q.life) % q.life;
        else { age = T - q.t0; if (age < 0 || age > q.life) continue; }
        const k = age / q.life;
        const damp = (1 - Math.exp(-q.drag * age)) / q.drag;
        let x = q.ox + q.vx * damp + q.wind[0] * age;
        let y = q.oy + q.vy * damp + 0.5 * q.g * age * age + q.buoy * age + q.wind[1] * age;
        let z = q.oz + q.vz * damp + q.wind[2] * age;
        if (q.flick) {
          y += Math.sin(age * 4.6 + q.seed) * 0.05;
          x += Math.sin(age * 3.2 + q.seed * 2.1) * 0.07;
          if (q.loop) x += Math.sin(T * 1.1 + q.seed * 3.0) * 0.22 * Math.sin(k * Math.PI);
        }
        const fin = smooth(0, q.fadeIn, k), fout = 1 - smooth(0.55, 1.0, k);
        let a = q.a * fin * fout;
        if (q.flick) a *= 0.72 + 0.28 * Math.sin(age * 24 + q.seed * 4.0);
        const s = lerp(q.s0, q.s1, 1 - Math.pow(1 - k, 1.6));
        glowP.push(x, y, z, s, a, mix3(q.c0, q.c1, k));
      }
      glowP.commit();
    }
    // flames
    {
      for (let i = 0; i < flameSpecs.length; i++) {
        const q = flameSpecs[i];
        const age = T - q.t0;
        if (age < 0 || age > q.life) continue;
        const k = age / q.life;
        const damp = (1 - Math.exp(-q.drag * age)) / q.drag;
        const x = q.ox + q.vx * damp + Math.sin(age * 7 + q.seed) * 0.12 * k;
        const y = q.oy + q.vy * damp + q.buoy * age;
        const z = q.oz + q.vz * damp;
        const fin = smooth(0, q.fadeIn, k), fout = 1 - smooth(0.5, 1.0, k);
        const a = q.a * fin * fout * (0.7 + 0.3 * Math.sin(age * 22 + q.seed * 3));
        const s = lerp(q.s0, q.s1, 1 - Math.pow(1 - k, 1.6));
        flameP.push(x, y, z, s, a, mix3(q.c0, q.c1, k));
      }
      flameP.commit();
    }

    // ---- the quiet ending: seven flames lift off the lava, split, and come to rest on each figure
    downFlameP.reset(); downGlowP.reset();
    for (let i = 0; i < figs.length; i++) {
      const f = figs[i], q = flights[i];
      f.head.rotation.x = 0;
      f.robeM.emissiveIntensity = 0; f.skinM.emissiveIntensity = 0;
      if (T < q.tS) continue;
      if (T < q.tA) {
        const k = (T - q.tS) / (q.tA - q.tS);
        const e = k * k * (3 - 2 * k);
        const x = bez(q.sx, q.sx, q.fx * 0.8, q.fx, e);
        const y = bez(0.5, 10.2 + i * 0.35, q.fy + 5.0, q.fy, e);
        const z = bez(q.sz, q.sz * 0.9, q.fz * 0.8, q.fz, e);
        const s = 0.6 + 0.24 * Math.sin(k * Math.PI);
        const a = 0.92 * smooth(0, 0.1, k);
        downFlameP.push(x, y, z, s, a, [2.7, 1.06, 0.16]);
        downGlowP.push(x, y - 0.25, z, 0.55, 0.5 * smooth(0, 0.15, k), [2.3, 0.78, 0.11]);
      } else {
        const age = T - q.tA;
        const fl = smooth(0, 0.6, age);
        const x = q.fx + 0.03 * Math.sin(T * 2.7 + i * 1.3);
        const y = q.fy + 0.045 * Math.sin(T * 5.2 + i * 1.9);
        const sz = 0.64 + 0.06 * Math.sin(T * 8.3 + i * 2.2) + 0.28 * fl;
        downFlameP.push(x, y, q.fz, sz, 0.96, [2.8, 1.1, 0.17]);
        downGlowP.push(x, y, q.fz, 0.95, 0.6 * fl * (0.9 + 0.1 * Math.sin(T * 6.0 + i)), [2.2, 0.72, 0.1]);
        f.head.rotation.x = -0.24 * fl;
        const e = 0.55 * fl * (0.85 + 0.15 * Math.sin(T * 6.4 + i * 1.7));
        f.skinM.emissive.setRGB(1.0, 0.45, 0.12); f.skinM.emissiveIntensity = e * 0.5;
        f.robeM.emissive.setRGB(1.0, 0.38, 0.08); f.robeM.emissiveIntensity = e * 0.34;
      }
    }
    downFlameP.commit(); downGlowP.commit();

    // ---- the verse line (small, plain, quiet) at the very end
    {
      const va = smooth(verseT, verseT + 2.4, T);
      verse.mesh.visible = va > 0.004;
      verse.scrim.visible = va > 0.004;
      if (va > 0.004) {
        verse.mat.opacity = va * 0.94;
        verse.smat.opacity = va * 0.9;
        verse.mesh.position.copy(camera.position); verse.mesh.quaternion.copy(camera.quaternion);
        verse.mesh.translateY(-1.34 + 0.014 * Math.sin(T * 1.45) * calm); verse.mesh.translateZ(-6.2);
        verse.scrim.position.copy(camera.position); verse.scrim.quaternion.copy(camera.quaternion);
        verse.scrim.translateY(-1.34 + 0.014 * Math.sin(T * 1.45) * calm); verse.scrim.translateZ(-6.28);
      }
    }
  };
}

export const scenes = {
  crater(ctx, params) { return buildCrater(ctx, params); },
};
