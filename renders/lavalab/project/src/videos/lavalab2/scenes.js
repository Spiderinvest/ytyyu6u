// Lava Lab Short 2: one continuous crater take (glass bottle, phone, whole watermelon, giant diamond) and a plain end card.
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

// ---------------------------------------------------------------- crater scene
function buildCrater(ctx, params) {
  const { THREE, scene, camera, add } = ctx;
  const ev = params.ev;
  const W = ctx.W, H = ctx.H;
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

  // ---- sky dome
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
        // smoky haze bands lit from below
        float az = atan(d.z, d.x);
        float hz = fbm(vec2(az * 3.2, y * 7.0) + 2.0);
        col += vec3(0.035, 0.010, 0.003) * smoothstep(0.42, 0.8, hz) * smoothstep(0.45, 0.02, abs(y - 0.07));
        // faint stars
        vec2 sp = vec2(az * 58.0, y * 90.0);
        vec2 cell = floor(sp);
        float st = hash(cell);
        float sd = length(fract(sp) - 0.5);
        col += vec3(0.5, 0.55, 0.8) * smoothstep(0.11, 0.0, sd) * step(0.994, st) * smoothstep(0.12, 0.4, y) * 0.8;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 20), skyMat);
  add(sky);

  // ---- lights
  const hemi = new THREE.HemisphereLight(0x2b3a66, 0x1a0805, 0.42);
  add(hemi);
  const moon = new THREE.DirectionalLight(0x7f95d6, 0.34);
  moon.position.set(-8, 20, 10);
  add(moon);
  const front = new THREE.DirectionalLight(0xb9cdf0, 0.42);
  front.position.set(4, 7, 22);
  add(front);
  const lavaLight = new THREE.PointLight(0xff5c16, 72, 48, 2.0);
  lavaLight.position.set(0, 1.4, 0.5);
  add(lavaLight);
  const rimL1 = new THREE.PointLight(0xff641c, 30, 32, 2.0); rimL1.position.set(-5.5, 1.6, 4.0); add(rimL1);
  const rimL2 = new THREE.PointLight(0xff5a16, 24, 30, 2.0); rimL2.position.set(5.2, 1.6, -3.5); add(rimL2);
  const rimL3 = new THREE.PointLight(0xff7a24, 18, 28, 2.0); rimL3.position.set(0.5, 2.2, -7.5); add(rimL3);
  const topL = new THREE.PointLight(0xff8a40, 26, 52, 2.0); topL.position.set(0, 11, 4); add(topL);

  // ---- lava surface (custom shader)
  const waveArr = [
    new THREE.Vector4(0, 0.7, ev.bottle, 0.32),
    new THREE.Vector4(-0.4, 0.65, ev.phone, 0.34),
    new THREE.Vector4(0.6, -0.2, ev.melon, 0.34),
    new THREE.Vector4(0, 0, ev.diamond, 1.15),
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
  const lava = new THREE.Mesh(lavaGeo, lavaMat);
  add(lava);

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
    bottle: makeGlow('#ffd0a0', 8, 5, 0), phone: makeGlow('#ffb070', 8, 5, 0),
    melon: makeGlow('#ff8a2a', 11, 7, 0), diamond: makeGlow('#bfe6ff', 22, 13, 0),
  };
  impactGlow.bottle.position.set(0, 1.0, 0.6); impactGlow.phone.position.set(-0.4, 1.0, 0.6);
  impactGlow.melon.position.set(0.6, 1.2, -0.2); impactGlow.diamond.position.set(0, 2.2, 0);

  // impact flash lights
  const flash = {
    bottle: new THREE.PointLight(0xffc890, 0, 20, 2), phone: new THREE.PointLight(0xffb070, 0, 20, 2),
    melon: new THREE.PointLight(0xff7a20, 0, 24, 2), diamond: new THREE.PointLight(0xbfe0ff, 0, 50, 2),
  };
  flash.bottle.position.set(0, 1.2, 0.6); flash.phone.position.set(-0.4, 1.2, 0.6);
  flash.melon.position.set(0.6, 1.5, -0.2); flash.diamond.position.set(0, 2.5, 0);
  Object.values(flash).forEach((l) => add(l));

  // ---- objects
  // glass bottle
  const bottle = new THREE.Group();
  const bottleMats = [];
  {
    const mk = (color, o = {}) => {
      const m = new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? 0.12, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.08, transparent: true, opacity: o.op ?? 0.92, emissive: o.em ?? '#0b2e14', emissiveIntensity: o.ei ?? 0.38, flatShading: !!o.flat });
      m.userData = { baseOp: o.op ?? 0.92, glass: !!o.glass, baseEm: o.em ?? '#0b2e14', baseEi: o.ei ?? 0.38 };
      bottleMats.push(m); return m;
    };
    const glass = mk('#2f8a44', { op: 0.9, glass: true });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 1.3, 18), glass); body.position.y = 0; bottle.add(body);
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.44, 0.42, 18), glass); shoulder.position.y = 0.86; bottle.add(shoulder);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.62, 14), glass); neck.position.y = 1.38; bottle.add(neck);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.16, 14), mk('#f2c12e', { op: 1, rough: 0.35, em: '#3a2604', ei: 0.4 })); cap.position.y = 1.77; bottle.add(cap);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.468, 0.476, 0.52, 18), mk('#efe3c6', { op: 1, rough: 0.6, em: '#2a2418', ei: 0.2 })); label.position.y = 0.06; bottle.add(label);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.472, 0.478, 0.16, 18), mk('#d8402e', { op: 1, rough: 0.55, em: '#3a0d08', ei: 0.3 })); band.position.y = 0.14; bottle.add(band);
    bottle.scale.setScalar(1.25);
  }
  add(bottle);

  // smartphone
  const phone = new THREE.Group();
  {
    const bodyM = new THREE.MeshStandardMaterial({ color: '#23262f', roughness: 0.35, metalness: 0.45, emissive: '#0a0d18', emissiveIntensity: 0.4 });
    phone.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.95, 0.12), bodyM));
    const screenM = new THREE.MeshStandardMaterial({ color: '#0b1220', roughness: 0.2, metalness: 0.1, emissive: '#39a8ff', emissiveIntensity: 1.5 });
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.76, 0.03), screenM); screen.position.z = 0.07; phone.add(screen);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), new THREE.MeshStandardMaterial({ color: '#9fb4cc', metalness: 0.5, roughness: 0.2, emissive: '#2a3a55', emissiveIntensity: 0.5 }));
    lens.rotation.x = Math.PI / 2; lens.position.set(0.28, -0.86, 0.075); phone.add(lens);
    phone.userData.body = bodyM; phone.userData.screen = screenM;
  }
  add(phone);

  // whole watermelon (two halves with a red flesh face, split on impact)
  const melon = new THREE.Group();
  const melonMats = [];
  {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#2e7d32'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 2 ? '#174a1c' : '#3f9c3a';
      g.beginPath();
      const x = i * 12.8;
      g.moveTo(x, 0);
      for (let y = 0; y <= 128; y += 8) g.lineTo(x + Math.sin(y * 0.05 + i) * 5 + 6, y);
      g.lineTo(x + 12.8, 128);
      for (let y = 128; y >= 0; y -= 8) g.lineTo(x + Math.sin(y * 0.05 + i) * 5 + 6, y);
      g.closePath(); g.fill();
    }
    const stripeTex = new THREE.CanvasTexture(c);
    const rc = document.createElement('canvas'); rc.width = 128; rc.height = 128;
    const rg = rc.getContext('2d');
    rg.fillStyle = '#e8e2c8'; rg.beginPath(); rg.arc(64, 64, 64, 0, TAU); rg.fill();
    rg.fillStyle = '#3f9c3a'; rg.beginPath(); rg.arc(64, 64, 59, 0, TAU); rg.fill();
    rg.fillStyle = '#e84a3c'; rg.beginPath(); rg.arc(64, 64, 52, 0, TAU); rg.fill();
    const rrS = rng2(4421);
    for (let i = 0; i < 14; i++) {
      const a = rrS() * TAU, rad = rrS.range(8, 42);
      rg.fillStyle = '#3a1410';
      rg.beginPath(); rg.ellipse(64 + Math.cos(a) * rad, 64 + Math.sin(a) * rad, 3.4, 5.2, a, 0, TAU); rg.fill();
    }
    const fleshTex = new THREE.CanvasTexture(rc);
    const outerM = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
    const innerM = new THREE.MeshStandardMaterial({ map: fleshTex, roughness: 0.5, metalness: 0, side: THREE.DoubleSide });
    melonMats.push(outerM, innerM);
    const R = 0.92;
    const mkHalf = (dir) => {
      const h = new THREE.Group();
      const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16, 0, TAU, 0, Math.PI / 2), outerM);
      dome.scale.set(1.18, 0.92, 1.0);
      const face = new THREE.Mesh(new THREE.CircleGeometry(R * 0.995, 28), innerM);
      face.scale.set(1.18, 1.0, 1);
      if (dir > 0) { face.rotation.x = Math.PI / 2; h.add(dome); h.add(face); }
      else { dome.rotation.x = Math.PI; dome.position.y = -0.001; face.rotation.x = -Math.PI / 2; h.add(dome); h.add(face); }
      return h;
    };
    const top = mkHalf(1), bot = mkHalf(-1);
    top.position.y = 0.02; bot.position.y = -0.02;
    melon.add(top); melon.add(bot);
    melon.userData.top = top; melon.userData.bot = bot;
  }
  add(melon);

  // giant diamond
  const diamond = new THREE.Group();
  const diamondMat = new THREE.MeshPhysicalMaterial({ color: '#bfe9ff', emissive: '#2f8fe8', emissiveIntensity: 0.55, metalness: 0.2, roughness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.05, flatShading: true, transparent: true, opacity: 0.96 });
  {
    const g = diamond;
    const pav = new THREE.Mesh(new THREE.ConeGeometry(3.9, 3.5, 12), diamondMat); pav.rotation.x = Math.PI; pav.position.y = 1.75; g.add(pav);
    const girdle = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.9, 0.3, 12), diamondMat); girdle.position.y = 3.5; g.add(girdle);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 3.9, 2.1, 12), diamondMat); crown.position.y = 4.55; g.add(crown);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.14, 12), diamondMat); table.position.y = 5.64; g.add(table);
    g.scale.setScalar(0.95);
  }
  add(diamond);

  // ---- particle specs
  const rr = rng2(99173);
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
        wind: o.wind ?? [0.35, 0, -0.25], loop: !!o.loop,
        fadeIn: o.fadeIn ?? 0.12, seed: rr() * 10,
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

  // GLASS BOTTLE burst
  {
    const t0 = ev.bottle, x = 0, z = 0.7;
    addSmoke(70, { t0, spread: 0.07, life0: 1.3, life1: 2.6, x, y: 0.3, z, w: 0.7, h: 0.2, v0: 0.8, v1: 3.4, u0: 1.4, u1: 4.2, s0: 0.38, s1: 1.9, c0: [0.5, 0.52, 0.58], c1: [0.2, 0.2, 0.23], a: 0.24, drag: 1.2, buoy: 0.5, wind: [0.35, 0, -0.25] });
    addSmoke(30, { t0: t0 + 0.5, delay: 2.6, spread: 0.05, life0: 2.2, life1: 3.6, x, y: 0.4, z, w: 0.5, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.7, u0: 0.9, u1: 1.9, s0: 0.7, s1: 2.7, c0: [0.33, 0.33, 0.36], c1: [0.14, 0.13, 0.14], a: 0.16, drag: 0.6, wind: [0.4, 0, -0.25] });
    addGlow(60, { t0, spread: 0.05, life0: 0.5, life1: 1.25, x, y: 0.2, z, w: 0.35, h: 0.1, v0: 1.6, v1: 5.6, u0: 1.5, u1: 6.4, s0: 0.09, s1: 0.035, c0: [2.1, 0.72, 0.09], c1: [0.75, 0.08, 0.008], a: 0.85, g: -9.5, drag: 0.5 });
    addGlow(34, { t0, spread: 0.05, life0: 0.45, life1: 1.0, x, y: 0.3, z, w: 0.6, h: 0.15, v0: 0.6, v1: 3.2, u0: 0.8, u1: 3.6, s0: 0.06, s1: 0.018, c0: [0.65, 0.9, 1.35], c1: [0.12, 0.24, 0.36], a: 0.8, g: -4.0, drag: 1.2 });
    // bubbling where the ice boils
    addGlow(26, { t0: t0 + 0.15, spread: 0, delay: 2.8, life0: 0.5, life1: 1.0, x, y: 0.05, z, w: 0.7, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.25, u1: 0.85, s0: 0.14, s1: 0.3, c0: [1.7, 0.6, 0.085], c1: [0.62, 0.1, 0.012], a: 0.75, buoy: 0.5, g: 0.4, drag: 0.2 });
  }
  // PHONE burst
  {
    const t0 = ev.phone, x = -0.4, z = 0.65;
    addSmoke(52, { t0, spread: 0.06, life0: 1.3, life1: 2.8, x, y: 0.25, z, w: 0.7, h: 0.2, v0: 0.8, v1: 3.4, u0: 1.2, u1: 3.8, s0: 0.45, s1: 2.3, c0: [0.23, 0.22, 0.22], c1: [0.09, 0.085, 0.085], a: 0.28, drag: 1.2, buoy: 0.6 });
    addGlow(70, { t0, spread: 0.06, life0: 0.55, life1: 1.3, x, y: 0.25, z, w: 0.35, h: 0.1, v0: 1.8, v1: 6.0, u0: 2.0, u1: 7.5, s0: 0.095, s1: 0.03, c0: [2.2, 0.75, 0.085], c1: [0.78, 0.085, 0.008], a: 0.85, g: -10.5, drag: 0.45 });
    addGlow(80, { t0, spread: 1.8, life0: 0.5, life1: 1.5, x, y: 0.3, z, w: 0.6, h: 0.3, v0: 1.2, v1: 5.4, u0: 0.6, u1: 3.4, s0: 0.06, s1: 0.017, c0: [2.5, 1.1, 0.18], c1: [0.95, 0.18, 0.012], a: 0.85, g: -6.5, drag: 0.9 });
    addGlow(36, { t0: t0 + 0.3, spread: 0, delay: 1.6, life0: 0.4, life1: 0.9, x, y: 0.25, z, w: 0.5, h: 0.05, radial: 0, v0: 0, v1: 0, u0: 0.7, u1: 2.2, s0: 0.055, s1: 0.017, c0: [2.4, 1.0, 0.15], c1: [0.85, 0.14, 0.012], a: 0.8, g: -2.0, drag: 0.6, wind: [0.5, 0, -0.3] });
    addGlow(20, { t0: t0 + 0.2, spread: 0, delay: 2.2, life0: 0.5, life1: 1.0, x, y: 0.05, z, w: 0.6, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.25, u1: 0.8, s0: 0.12, s1: 0.26, c0: [1.8, 0.65, 0.09], c1: [0.65, 0.11, 0.012], a: 0.75, buoy: 0.4, drag: 0.2 });
  }
  // WATERMELON burst
  {
    const t0 = ev.melon, x = 0.6, z = -0.2;
        addFlame(150, { t0, spread: 0, delay: 1.3, life0: 0.35, life1: 0.8, x, y: 0.45, z, w: 0.58, h: 0.2, radial: 0.4, v0: 0.12, v1: 0.95, u0: 1.7, u1: 4.4, s0: 0.42, s1: 0.95, c0: [2.7, 1.05, 0.15], c1: [1.0, 0.13, 0.012], a: 0.5, buoy: 1.1, drag: 1.0 });
    addGlow(46, { t0, spread: 0.05, life0: 0.5, life1: 1.2, x, y: 0.25, z, w: 0.5, h: 0.15, v0: 1.2, v1: 4.8, u0: 1.2, u1: 5.6, s0: 0.085, s1: 0.028, c0: [2.2, 0.75, 0.085], c1: [0.75, 0.08, 0.008], a: 0.82, g: -8.5, drag: 0.6 });
    addSmoke(38, { t0: t0 + 0.25, spread: 0, delay: 1.9, life0: 2.0, life1: 3.4, x, y: 0.6, z, w: 0.45, h: 0.25, radial: 0.35, v0: 0.1, v1: 0.8, u0: 1.3, u1: 2.8, s0: 0.6, s1: 2.6, c0: [0.2, 0.18, 0.17], c1: [0.085, 0.078, 0.075], a: 0.28, drag: 0.6, buoy: 0.5 });
  }
  // DIAMOND burst
  {
    const t0 = ev.diamond, x = 0, z = 0;
    addSmoke(96, { t0, spread: 0.08, life0: 1.5, life1: 3.2, x, y: 0.4, z, w: 1.6, h: 0.3, v0: 1.4, v1: 5.4, u0: 1.8, u1: 6.2, s0: 0.55, s1: 3.1, c0: [0.42, 0.39, 0.37], c1: [0.19, 0.17, 0.16], a: 0.3, drag: 1.05, buoy: 0.7 });
    addSmoke(76, { t0: t0 + 0.15, spread: 0, delay: 3.2, life0: 3.0, life1: 5.0, x, y: 0.7, z, w: 1.1, h: 0.3, radial: 0.3, v0: 0.1, v1: 1.1, u0: 1.1, u1: 2.6, s0: 1.1, s1: 4.2, c0: [0.21, 0.18, 0.175], c1: [0.09, 0.082, 0.08], a: 0.26, drag: 0.45, buoy: 0.4, wind: [0.55, 0, -0.35] });
    addGlow(120, { t0, spread: 0.08, life0: 0.7, life1: 1.8, x, y: 0.3, z, w: 1.0, h: 0.2, v0: 2.2, v1: 8.2, u0: 3.0, u1: 10.5, s0: 0.2, s1: 0.05, c0: [2.0, 1.8, 2.3], c1: [0.78, 0.085, 0.008], a: 0.9, g: -11.5, drag: 0.4 });
    addGlow(110, { t0, spread: 2.4, life0: 0.6, life1: 1.9, x, y: 0.5, z, w: 0.9, h: 0.4, v0: 1.2, v1: 7.2, u0: 0.8, u1: 4.8, s0: 0.07, s1: 0.018, c0: [2.3, 2.0, 2.6], c1: [0.95, 0.18, 0.012], a: 0.85, g: -7.5, drag: 0.8 });
    addGlow(34, { t0: t0 + 0.3, spread: 0, delay: 2.6, life0: 0.5, life1: 1.1, x, y: 0.05, z, w: 1.4, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.3, u1: 1.1, s0: 0.18, s1: 0.4, c0: [1.8, 0.65, 0.09], c1: [0.65, 0.11, 0.012], a: 0.75, buoy: 0.45, drag: 0.2 });
  }

  const smokeP = makePuffs(THREE, 560, 'smoke');
  const glowP = makePuffs(THREE, 1000, 'glow');
  const flameP = makePuffs(THREE, 200, 'flame');
  add(smokeP.mesh, glowP.mesh, flameP.mesh);

  const fillPuffs = (arr, puffs, T) => {
    puffs.reset();
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      let age;
      if (p.loop) age = ((T - p.t0) % p.life + p.life) % p.life;
      else { age = T - p.t0; if (age < 0 || age > p.life) continue; }
      const k = age / p.life;
      const damp = (1 - Math.exp(-p.drag * age)) / p.drag;
      let x = p.ox + p.vx * damp + p.wind[0] * age;
      let y = p.oy + p.vy * damp + 0.5 * p.g * age * age + p.buoy * age + p.wind[1] * age;
      let z = p.oz + p.vz * damp + p.wind[2] * age;
      if (p.flick) { y += Math.sin(age * 5 + p.seed) * 0.06; x += Math.sin(age * 3.1 + p.seed * 2) * 0.08; }
      if (p.flick && p.loop) { x += Math.sin(T * 1.3 + p.seed * 3) * 0.25 * Math.sin(k * Math.PI); }
      const fin = smooth(0, p.fadeIn, k);
      const fout = 1 - smooth(0.55, 1.0, k);
      let a = p.a * fin * fout;
      if (p.flick && !p.loop) a *= 0.75 + 0.25 * Math.sin(age * 26 + p.seed * 4);
      const s = lerp(p.s0, p.s1, 1 - Math.pow(1 - k, 1.8));
      const c = mix3(p.c0, p.c1, k);
      puffs.push(x, y, z, s, a, c);
    }
    puffs.commit();
  };

  // ---- camera keyframes over the whole crater take (global seconds)
  const K = (T) => {
    const keys = [
      { T: -1.0, pos: [0.35, 2.45, 8.7], look: [0, 1.15, 0.7], fov: 50 },
      { T: 1.5, pos: [0.8, 2.75, 9.2], look: [0, 1.0, 0.4], fov: 49 },
      { T: 4.9, pos: [2.6, 3.4, 10.6], look: [0, 1.0, 0], fov: 47 },
      { T: ev.phone - 1.1, pos: [5.2, 3.6, 10.8], look: [0, 1.0, 0], fov: 46 },
      { T: ev.phone + 2.0, pos: [5.6, 3.9, 11.2], look: [0, 1.0, 0], fov: 46 },
      { T: ev.melon - 1.0, pos: [-4.8, 3.7, 11.0], look: [0, 1.0, 0], fov: 46 },
      { T: ev.melon + 2.2, pos: [-5.2, 4.0, 11.4], look: [0, 1.0, 0], fov: 46 },
      { T: ev.diamond - 2.0, pos: [2.0, 3.8, 11.6], look: [0, 1.8, 0], fov: 46 },
      { T: ev.diamond - 1.5, pos: [1.9, 4.0, 18.6], look: [0, 8.2, 0], fov: 54 },
      { T: ev.diamond - 0.5, pos: [2.3, 4.3, 18.2], look: [0, 5.4, 0], fov: 52 },
      { T: ev.diamond + 0.45, pos: [3.4, 5.0, 17.8], look: [0, 2.4, 0], fov: 48 },
      { T: ev.diamond + 3.2, pos: [4.2, 5.8, 17.2], look: [0, 1.4, 0], fov: 46 },
      { T: 34.5, pos: [4.4, 8.4, 15.6], look: [0, 2.2, 0], fov: 46 },
      { T: 49.0, pos: [2.8, 12.6, 17.6], look: [0, 1.2, 0], fov: 45 },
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

  const tmpColor = new THREE.Color();
  return (t, p) => {
    const T = (params.T0 ?? 0) + t;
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
    shakeOf(ev.bottle, 0.05); shakeOf(ev.phone, 0.05); shakeOf(ev.melon, 0.06); shakeOf(ev.diamond, 0.42);
    sx += Math.sin(T * 0.55) * 0.07; sy += Math.sin(T * 0.37 + 1.0) * 0.05;
    camera.position.set(c.pos[0] + sx, c.pos[1] + sy * 0.6, c.pos[2]);
    camera.lookAt(c.look[0] + sx * 0.35, c.look[1] + sy * 0.35, c.look[2]);
    if (Math.abs(camera.fov - c.fov) > 0.01) { camera.fov = c.fov; camera.updateProjectionMatrix(); }

    // ---- light flicker
    const fl = 0.88 + 0.12 * Math.sin(T * 3.1) * Math.sin(T * 1.7 + 1.0);
    lavaLight.intensity = 72 * fl;
    rimL1.intensity = 30 * (0.9 + 0.1 * Math.sin(T * 2.3 + 0.5));
    rimL2.intensity = 24 * (0.9 + 0.1 * Math.sin(T * 2.7 + 2.1));
    rimL3.intensity = 18 * (0.9 + 0.1 * Math.sin(T * 3.3 + 4.0));
    const flashEnv = (te) => { const a = T - te; return a < 0 ? 0 : Math.exp(-a * 2.6) * (1 - Math.exp(-a * 30)); };
    flash.bottle.intensity = 14 * flashEnv(ev.bottle);
    flash.phone.intensity = 20 * flashEnv(ev.phone) + 7 * smooth(ev.phone + 0.3, ev.phone + 0.9, T) * (1 - smooth(ev.phone + 1.6, ev.phone + 2.6, T));
    flash.melon.intensity = 24 * flashEnv(ev.melon) + 9 * smooth(ev.melon, ev.melon + 0.5, T) * (1 - smooth(ev.melon + 1.0, ev.melon + 2.0, T));
    flash.diamond.intensity = 46 * flashEnv(ev.diamond);
    // impact glow cards
    const setGlow = (m, te, peak) => { m.material.opacity = peak * flashEnv(te); m.quaternion.copy(camera.quaternion); };
    setGlow(impactGlow.bottle, ev.bottle, 0.085); setGlow(impactGlow.phone, ev.phone, 0.13);
    setGlow(impactGlow.melon, ev.melon, 0.16); setGlow(impactGlow.diamond, ev.diamond, 0.18);
    // lava glow hum
    lavaGlow.material.opacity = 0.065 + 0.015 * Math.sin(T * 1.9);
    lavaGlow.quaternion.copy(camera.quaternion);

    // ---- glass bottle
    {
      const te = ev.bottle, G = 55;
      if (T < te) {
        const dt = te - T;
        bottle.visible = true;
        bottle.rotation.set(0.25 + dt * 0.5, 0.5, 0.15 - dt * 0.7);
        bottle.position.set(0, 1.0 + 0.5 * G * dt * dt, 0.7);
        bottle.scale.setScalar(1.25);
        bottleMats.forEach((m) => { m.emissive.setHex(m.userData.baseEm); m.emissiveIntensity = m.userData.baseEi; m.opacity = m.userData.baseOp; });
      } else if (T < te + 2.0) {
        const a = T - te, k = a / 2.0;
        const soft = smooth(0, 1, k);
        bottle.visible = true;
        bottle.position.set(0, 0.86 - 0.55 * soft + Math.sin(a * 9) * 0.03 * (1 - k), 0.7);
        bottle.rotation.set(0.25 + a * 0.15, 0.5 + a * 0.2, 0.15 + soft * 1.3);
        bottle.scale.set(1.25 * (1 + 0.34 * soft), 1.25 * (1 - 0.74 * smooth(0.1, 1, k)), 1.25 * (1 + 0.28 * soft));
        const heat = smooth(0.0, 0.9, a);
        bottleMats.forEach((m) => {
          const glass = m.userData.glass;
          if (glass) {
            m.emissive.setHex(heat > 0.45 ? 0xff6a20 : m.userData.baseEm);
            m.emissiveIntensity = m.userData.baseEi + heat * 1.3;
            m.opacity = m.userData.baseOp * lerp(1, 0.28, k);
          } else {
            m.emissiveIntensity = m.userData.baseEi + heat * 0.4;
          }
        });
      } else bottle.visible = false;
    }
    // ---- phone
    {
      const te = ev.phone, G = 40;
      const body = phone.userData.body, scr = phone.userData.screen;
      if (T < te) {
        const dt = te - T;
        phone.visible = true;
        phone.position.set(-0.4, 1.05 + 0.5 * G * dt * dt, 0.65);
        phone.rotation.set(0.35 + dt * 0.4, 0.65, 0.18 - dt * 0.2);
        phone.scale.setScalar(1.35);
        scr.emissive.setHex(0x39a8ff); scr.emissiveIntensity = 1.5;
        body.emissive.setHex(0x0a0d18); body.emissiveIntensity = 0.4;
      } else if (T < te + 3.0) {
        const a = T - te;
        phone.visible = true;
        const sink = smooth(0.25, 2.7, a);
        phone.position.set(-0.4, 0.86 - 2.5 * sink, 0.65);
        phone.rotation.set(0.35 - smooth(0, 0.5, a) * 0.3, 0.65 - a * 0.16, 0.18 - a * 0.06);
        phone.scale.setScalar(1.35 * (1 - 0.18 * sink));
        const flick = a < 1.3 ? (Math.sin(a * 55) > 0.2 ? 1 : 0.15) * (1 - smooth(1.0, 1.3, a)) : 0;
        const dead = smooth(0.1, 0.7, a);
        scr.emissive.setRGB(0.22 * flick + 0.85 * (1 - flick) * dead, 0.65 * flick + 0.22 * (1 - flick) * dead, 1.0 * flick + 0.03 * (1 - flick));
        scr.emissiveIntensity = 1.5 * flick + 0.18;
        const heat = smooth(0.15, 0.9, a);
        body.emissive.setRGB(lerp(0.04, 1.0, heat), lerp(0.05, 0.3, heat), lerp(0.09, 0.03, heat));
        body.emissiveIntensity = lerp(0.4, 1.7, heat) * (1 - 0.5 * smooth(1.8, 2.9, a));
      } else phone.visible = false;
    }
    // ---- watermelon
    {
      const te = ev.melon, G = 38;
      const top = melon.userData.top, bot = melon.userData.bot;
      if (T < te) {
        const dt = te - T;
        melon.visible = true;
        melon.position.set(0.6, 0.95 + 0.5 * G * dt * dt, -0.2);
        melon.rotation.set(0.5 + dt * 0.25, 0.25 + dt * 0.45, 0.2);
        melon.scale.setScalar(1.25);
        top.position.set(0, 0.02, 0); top.rotation.set(0, 0, 0);
        bot.position.set(0, -0.02, 0); bot.rotation.set(0, 0, 0);
        melonMats.forEach((m) => { m.emissive.setHex(0x000000); m.emissiveIntensity = 0; m.color.setRGB(1, 1, 1); });
      } else if (T < te + 2.7) {
        const a = T - te;
        melon.visible = true;
        const split = smooth(0, 0.55, a);
        const sink = smooth(0.65, 2.6, a);
        melon.position.set(0.6, 0.58 - 1.5 * sink, -0.2);
        melon.rotation.set(0.2 - 0.3 * smooth(0, 0.5, a), 0.25 + a * 0.16, 0.2 + Math.sin(a * 3) * 0.05);
        melon.scale.setScalar(1.25 * (1 - 0.42 * smooth(1.2, 2.65, a)));
        top.position.set(-0.42 * split, 0.02 + 0.98 * split, 0.14 * split); top.rotation.set(-0.62 * split, 0, 0.5 * split);
        bot.position.set(0.42 * split, -0.02 - 0.42 * split, 0.0); bot.rotation.set(0.5 * split, 0, -0.42 * split);
        const char = smooth(0.75, 1.7, a);
        melonMats.forEach((m) => {
          m.color.setRGB(1 - 0.82 * char, 1 - 0.86 * char, 1 - 0.9 * char);
          m.emissive.setRGB(1.0, 0.28, 0.03);
          m.emissiveIntensity = char * 0.42 * (1 - smooth(1.5, 2.6, a));
        });
      } else melon.visible = false;
    }
    // ---- giant diamond
    {
      const te = ev.diamond, G = 10.4;
      if (T < te) {
        const dt = te - T;
        const y = 0.5 * G * dt * dt;
        diamond.visible = dt < 3.0;
        diamond.position.set(0, y, 0);
        diamond.rotation.set(0.1 + dt * 0.06, dt * 0.22, 0.03 + dt * 0.04);
        diamondMat.emissive.setHex(0x2f8fe8); diamondMat.emissiveIntensity = 0.55; diamondMat.opacity = 0.98;
      } else if (T < te + 2.4) {
        const a = T - te;
        diamond.visible = true;
        const sink = Math.pow(smooth(0, 2.2, a), 1.25);
        diamond.position.set(0, -9.2 * sink, 0);
        diamond.rotation.set(0.1 + 0.32 * sink, 0.2 + a * 0.1, 0.03 + 0.14 * sink);
        const heat = smooth(0, 0.9, a);
        diamondMat.emissive.setRGB(lerp(0.25, 1.0, heat), lerp(0.62, 0.36, heat), lerp(0.88, 0.06, heat));
        diamondMat.emissiveIntensity = 0.55 + 0.35 * heat;
        diamondMat.opacity = lerp(0.98, 0.5, heat);
      } else diamond.visible = false;
    }

    smokeP.reset(); glowP.reset();
    // smoke
    {
      smokeP.reset();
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
      glowP.reset();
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
      flameP.reset();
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
  };
}

// ---------------------------------------------------------------- plain end card
function buildCard(ctx) {
  const { THREE, scene, camera, add } = ctx;
  ctx.post.ao = 0;
  ctx.post.bloom = 0.28;
  ctx.post.bloomThreshold = 0.85;
  scene.background = new THREE.Color('#2b1812');

  const GOLD = '#eeb04a';
  const CREAM = '#f3eee4';
  const DIM = '#c9b9a2';
  const PX = 232; // canvas pixels per world unit

  const wrapLines = (g, text, maxW) => {
    const words = text.split(' ');
    const lines = []; let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  };

  const makeBlock = (text, { font, color, maxW = 1000, lh = 1.36, pad = 26, spacing = 0, align = 'center', upper = false }) => {
    const cv = document.createElement('canvas');
    const g0 = cv.getContext('2d');
    g0.font = font;
    if (spacing && 'letterSpacing' in g0) g0.letterSpacing = spacing + 'px';
    const src = upper ? text.toUpperCase() : text;
    const lines = wrapLines(g0, src, maxW);
    const size = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]);
    cv.width = 1100;
    cv.height = Math.ceil(lines.length * size * lh + pad * 2);
    const g = cv.getContext('2d');
    g.font = font;
    if (spacing && 'letterSpacing' in g) g.letterSpacing = spacing + 'px';
    g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color;
    lines.forEach((ln, i) => {
      const x = align === 'center' ? cv.width / 2 : pad;
      g.fillText(ln, x, pad + size * lh * (i + 0.5));
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const w = cv.width / PX, h = cv.height / PX;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, opacity: 0 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.renderOrder = 3;
    add(mesh);
    return { mesh, mat, h, lines: lines.length };
  };

  // background warm glow
  const bgC = document.createElement('canvas'); bgC.width = 256; bgC.height = 256;
  {
    const g = bgC.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 4, 128, 128, 128);
    grd.addColorStop(0, 'rgba(255,110,35,0.55)'); grd.addColorStop(0.45, 'rgba(190,55,15,0.22)'); grd.addColorStop(1, 'rgba(60,15,5,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  }
  const bgGlow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bgC), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, opacity: 0.55 }));
  bgGlow.position.set(0, -2.6, -3);
  bgGlow.renderOrder = 0;
  add(bgGlow);

  // text blocks
  const label = makeBlock('1 KINGS 18:38', { font: 'bold 58px Arial, Helvetica, sans-serif', color: GOLD, maxW: 1000, lh: 1.2, pad: 16, spacing: 12 });
  const verse = makeBlock("Then the fire of the Lord fell and burned up the sacrifice, the wood, the stones and the soil, and also licked up the water in the trench.", { font: 'bold 48px Arial, Helvetica, sans-serif', color: CREAM, maxW: 1010, lh: 1.38, pad: 20 });
  const divider = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.018), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  divider.renderOrder = 3;
  add(divider);
  const gospel = makeBlock('We all stand far from God. Jesus took the fire we deserved, rose again, and everyone who calls on him is answered.', { font: 'bold 48px Arial, Helvetica, sans-serif', color: '#fbf3e2', maxW: 1010, lh: 1.4, pad: 20 });
  const ask = makeBlock('Would you wait all day for a fire that never comes, or pray once to the one who answers?', { font: 'bold 56px Arial, Helvetica, sans-serif', color: '#ffd27a', maxW: 1010, lh: 1.28, pad: 18 });
  const foot = makeBlock('Y O U R   T U R N   ·   C O M M E N T', { font: 'bold 32px Arial, Helvetica, sans-serif', color: GOLD, maxW: 1000, lh: 1.2, pad: 12, spacing: 2 });

  // vertical layout: centre the whole stack a little above the middle (Shorts UI sits at the bottom)
  const g1 = 0.36, g2 = 0.26, g3 = 0.34, g4 = 0.44, g5 = 0.5;
  const total = label.h + g1 + verse.h + g2 + 0.018 + g3 + gospel.h + g4 + ask.h + g5 + foot.h;
  let yTop = 0.22 + total / 2;
  const yLabel = yTop - label.h / 2; yTop -= label.h + g1;
  const vTop = yTop; yTop -= verse.h + g2;
  const dY = yTop; yTop -= 0.018 + g3;
  const gTop = yTop; yTop -= gospel.h + g4;
  const aTop = yTop; yTop -= ask.h + g5;
  const fTop = yTop;
  label.mesh.position.set(0, yLabel, 0);
  verse.mesh.position.set(0, vTop - verse.h / 2, 0);
  divider.position.set(0, dY, 0);
  gospel.mesh.position.set(0, gTop - gospel.h / 2, 0);
  ask.mesh.position.set(0, aTop - ask.h / 2, 0);
  foot.mesh.position.set(0, fTop - foot.h / 2, 0);

  // drifting embers behind the text
  const puffs = makePuffs(THREE, 90, true);
  add(puffs.mesh);
  const rr = rng2(5511);
  const embers = Array.from({ length: 200 }, () => ({
    x: rr.range(-2.8, 2.8), y0: rr.range(-4.6, 4.4), v: rr.range(0.7, 1.8), s: rr.range(0.05, 0.15),
    a: rr.range(0.5, 1.0), ph: rr() * 6, f: rr.range(0.6, 1.8), z: rr.range(-2.0, -0.6),
  }));
  const haze = Array.from({ length: 14 }, () => ({
    x0: rr.range(-3.2, 3.2), y: rr.range(-4.2, 4.2), v: rr.range(0.18, 0.45) * (rr() > 0.5 ? 1 : -1), s: rr.range(2.0, 3.6),
    a: rr.range(0.035, 0.075), ph: rr() * 6, z: rr.range(-2.4, -1.4),
  }));

  return (t, p) => {
    const T = t;
    // slow push-in with a gentle drift so the card never sits still
    camera.position.set(0.12 * Math.sin(T * 0.55), 0.08 * Math.sin(T * 0.72 + 1.0), 12.6 - 1.8 * smooth(0, 13.0, T) + 0.07 * Math.sin(T * 0.9));
    camera.lookAt(0, 0, 0);
    camera.fov = 40; camera.updateProjectionMatrix();

    bgGlow.material.opacity = 0.4 + 0.16 * Math.sin(T * 1.9) + 0.06 * Math.sin(T * 4.3);
    const rev = (delay) => smooth(delay, delay + 0.45, T);
    const fl = (ph) => 0.03 * Math.sin(T * 0.85 + ph);
    label.mat.opacity = rev(0.05); label.mesh.position.y = yLabel - 0.05 * (1 - rev(0.05)) + fl(0);
    verse.mat.opacity = rev(0.12); verse.mesh.position.y = vTop - verse.h / 2 - 0.05 * (1 - rev(0.12)) + fl(1.1);
    divider.material.opacity = rev(0.30);
    divider.scale.x = 0.3 + 0.7 * rev(0.30);
    gospel.mat.opacity = rev(0.42); gospel.mesh.position.y = gTop - gospel.h / 2 - 0.05 * (1 - rev(0.42)) + fl(2.3);
    ask.mat.opacity = rev(0.72); ask.mesh.position.y = aTop - ask.h / 2 - 0.05 * (1 - rev(0.72)) + fl(3.4);
    foot.mat.opacity = rev(0.95); foot.mesh.position.y = fTop - foot.h / 2 + fl(4.2);

    // drifting warm haze + embers
    puffs.reset();
    for (const h of haze) {
      const span = 7.2;
      const x = ((h.x0 + h.v * T + 3.6) % span + span) % span - 3.6;
      const y = h.y + Math.sin(T * 0.5 + h.ph) * 0.25;
      puffs.push(x, y, h.z, h.s, h.a * (0.7 + 0.3 * Math.sin(T * 1.1 + h.ph)), [1.0, 0.38, 0.1]);
    }
    for (const e of embers) {
      const span = 9.2;
      const y = ((e.y0 + 4.6 + e.v * T + 4.6) % span) - 4.6;
      const x = e.x + Math.sin(T * e.f + e.ph) * 0.38;
      const k = (y + 4.6) / span;
      const env = smooth(0, 0.1, k) * (1 - smooth(0.82, 1.0, k));
      const fl = 0.65 + 0.35 * Math.sin(T * 3.1 + e.ph * 3);
      puffs.push(x, y, e.z, e.s, e.a * env * fl, [3.0, 1.15, 0.24]);
    }
    puffs.commit();
  };
}

export const scenes = {
  crater(ctx, params) { return buildCrater(ctx, params); },
  card(ctx, params) { return buildCard(ctx, params); },
};
