// Lava Lab Short 5: one continuous low, close crater take. Four new drops:
// a giant rainbow jawbreaker, a pink-and-blue ice popsicle, a tipped jar of 40 gumballs, and a big copper pipe.
// No story, no verse, no burned-in text. Every value is a pure function of time, so any frame can be rendered alone.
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
  f.gauss = () => (f() + f() + f() + f() - 2) / 0.577; // roughly -3..3, clustered at 0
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
  const T0 = params.T0 ?? 0;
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
  const rimNear = new THREE.PointLight(0xffa050, 16, 26, 2.0); rimNear.position.set(0, 4.2, 11.5); add(rimNear);

  // ---- lava surface (custom shader)
  const waveArr = [
    new THREE.Vector4(0.05, -0.05, ev.jaw, 0.18),
    new THREE.Vector4(0.1, -0.15, ev.pop, 0.32),
    new THREE.Vector4(0.05, 0.35, ev.gum, 0.38),
    new THREE.Vector4(-0.05, 0.1, ev.copper, 0.56),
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
          if (age > 0.0 && age < 5.5) {
            float d = distance(p.xz, w.xy);
            float front = d - age * 2.5;
            float env = exp(-front * front * 1.1) * exp(-age * 0.55) * smoothstep(0.0, 0.18, age);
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
    jaw: makeGlow('#ff4fd0', 9.5, 5.8, 0), pop: makeGlow('#ff7ac8', 9.5, 5.8, 0),
    gum: makeGlow('#ffe08a', 10, 6.2, 0), copper: makeGlow('#58ff9a', 10.5, 6.6, 0),
  };
  impactGlow.jaw.position.set(0.05, 1.0, -0.05);
  impactGlow.pop.position.set(0.1, 1.1, -0.15);
  impactGlow.gum.position.set(0.05, 1.1, 0.35);
  impactGlow.copper.position.set(-0.05, 1.15, 0.1);

  // impact flash lights
  const flash = {
    jaw: new THREE.PointLight(0xff4fd0, 0, 24, 2), pop: new THREE.PointLight(0xff7ac8, 0, 24, 2),
    gum: new THREE.PointLight(0xffc83b, 0, 24, 2), copper: new THREE.PointLight(0x4dff9a, 0, 28, 2),
  };
  flash.jaw.position.set(0.05, 1.3, -0.05); flash.pop.position.set(0.1, 1.3, -0.15);
  flash.gum.position.set(0.05, 1.3, 0.35); flash.copper.position.set(-0.05, 1.4, 0.1);
  Object.values(flash).forEach((l) => add(l));
  const greenL = new THREE.PointLight(0x4dff9a, 0, 30, 2); greenL.position.set(-0.05, 1.5, 0.1); add(greenL);

  // ---- 1. giant rainbow jawbreaker (drops first, hook hit in the first second)
  const jaw = new THREE.Group();
  let jawMat;
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    const pal = [[255, 59, 107], [255, 154, 46], [255, 226, 59], [79, 227, 107], [56, 200, 255], [122, 92, 255], [255, 79, 208]];
    const id = g.createImageData(256, 128);
    for (let py = 0; py < 128; py++) for (let px = 0; px < 256; px++) {
      const u = px / 256, v = py / 128;
      const w = v * 11 + 0.9 * Math.sin(u * TAU * 2.0 + 0.5) + 0.35 * Math.sin(u * TAU * 5.0);
      const idx = ((Math.floor(w) % 7) + 7) % 7;
      const q = pal[idx];
      const k = (py * 256 + px) * 4;
      id.data[k] = q[0]; id.data[k + 1] = q[1]; id.data[k + 2] = q[2]; id.data[k + 3] = 255;
    }
    g.putImageData(id, 0, 0);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    jawMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.0, emissive: '#000000', emissiveIntensity: 0 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.92, 36, 24), jawMat);
    jaw.add(ball);
  }
  add(jaw);
  const G = 40;
  const jawY0 = 5.6, jawFall = Math.sqrt(2 * (jawY0 - 0.92) / G);
  const jawState = (T) => {
    if (T < ev.jaw - jawFall) return null;
    if (T < ev.jaw) {
      const dt = T - (ev.jaw - jawFall);
      return { x: 0.05 + 0.3 * (1 - dt / jawFall), y: jawY0 - 0.5 * G * dt * dt, z: -0.05, rot: [0.5 + dt * 2.4, 0.4 + dt * 1.6, 0.3 - dt * 1.9], scale: 1, heat: 0, sink: 0 };
    }
    const a = T - ev.jaw;
    if (a > 4.9) return null;
    const sink = smooth(2.5, 4.5, a);
    const hop = 0.5 * Math.exp(-a * 2.5) * Math.abs(Math.sin(a * 5.6));
    const shrink = 1 - 0.42 * smooth(0.8, 4.4, a);
    return { x: 0.05, y: 0.90 + hop - 2.05 * sink, z: -0.05, rot: [0.5 + 0.2 * Math.sin(a * 3.1) * (1 - sink), 0.4 + a * 0.9 + 0.5 * smooth(0, 1.5, a), 0.3 + 0.15 * Math.cos(a * 2.6) * (1 - sink)], scale: shrink, heat: smooth(0.1, 1.0, a), sink };
  };

  // ---- 2. pink-and-blue ice popsicle with a wooden stick
  const pop = new THREE.Group();
  const popBody = new THREE.Group();
  let popPink, popBlue, popStick;
  {
    popPink = new THREE.MeshStandardMaterial({ color: '#ff4f9a', roughness: 0.3, metalness: 0, emissive: '#000000', emissiveIntensity: 0 });
    popBlue = new THREE.MeshStandardMaterial({ color: '#3fc8ff', roughness: 0.3, metalness: 0, emissive: '#000000', emissiveIntensity: 0 });
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.43, 0.92, 10, 20), popPink); a.position.x = -0.40;
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.43, 0.92, 10, 20), popBlue); b.position.x = 0.40;
    popBody.add(a, b);
    // white frost bands and sugar dot
    const frost = new THREE.MeshStandardMaterial({ color: '#f4fbff', roughness: 0.55, metalness: 0 });
    for (const sx of [-0.4, 0.4]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.432, 0.045, 8, 22), frost);
      band.rotation.x = Math.PI / 2; band.position.set(sx, 0.22, 0); popBody.add(band);
    }
    for (const [sx, sy, sz] of [[-0.55, 0.6, 0.3], [0.52, -0.25, 0.32], [-0.25, -0.4, 0.38]]) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), frost);
      dot.position.set(sx, sy, sz); popBody.add(dot);
    }
    popStick = new THREE.MeshStandardMaterial({ color: '#c99a5f', roughness: 0.75, metalness: 0, emissive: '#000000', emissiveIntensity: 0 });
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.95, 12), popStick);
    stick.position.y = -1.26;
    pop.add(popBody, stick);
  }
  add(pop);
  const popY0 = 9.6, popFall = Math.sqrt(2 * (popY0 - 1.6) / G);

  // ---- 3. tipped glass jar that pours 40 coloured gumballs
  const NG = 40;
  const gumCols = ['#ff4f9a', '#3fc8ff', '#65e05a', '#ffd23b', '#ff8a2e', '#a06bff', '#f5f0e6'];
  const gumData = [];
  const gumLip = { x: 0.14, y: 5.62, z: 0.58 };
  let jarGroup, jarBeam;
  {
    const jar = new THREE.Group(); jarGroup = jar;
    const glassM = new THREE.MeshStandardMaterial({ color: '#9fd6e6', roughness: 0.18, metalness: 0.15, emissive: '#0c2a33', emissiveIntensity: 0.25, side: THREE.DoubleSide });
    const rimM = new THREE.MeshStandardMaterial({ color: '#c9d7dd', roughness: 0.35, metalness: 0.7 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.78, 1.45, 24, 1, true), glassM);
    jar.add(body);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.78, 24), glassM); bottom.rotation.x = Math.PI / 2; bottom.position.y = -0.725; jar.add(bottom);
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.075, 10, 26), rimM); mouth.rotation.x = Math.PI / 2; mouth.position.y = 0.74; jar.add(mouth);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.82, 0.14, 24, 1, true), glassM); neck.position.y = 0.68; jar.add(neck);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.74, 24), new THREE.MeshBasicMaterial({ color: '#08151a' })); inner.rotation.x = Math.PI / 2; inner.position.y = 0.72; jar.add(inner);
    // plain paper label with a hand-painted stripe (no text)
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.80, 0.52, 24, 1, true, 0.6, 1.7), new THREE.MeshStandardMaterial({ color: '#f1e7d0', roughness: 0.8 }));
    jar.add(label);
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.835, 0.805, 0.08, 24, 1, true, 0.6, 1.7), new THREE.MeshStandardMaterial({ color: '#e0413a', roughness: 0.7 }));
    stripe.position.y = 0.1; jar.add(stripe);
    jar.position.set(0.86, 5.34, 0.6);
    jar.rotation.set(0, 0.1, 1.16);
    add(jar);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 6.2, 0.16), new THREE.MeshStandardMaterial({ color: '#4e3722', roughness: 0.9 }));
    beam.position.set(0.72, 8.35, 0.28); add(beam); jarBeam = beam;
    const cc = rng2(90211);
    const fallG = Math.sqrt(2 * (gumLip.y - 0.42) / G);
    for (let i = 0; i < NG; i++) {
      const jit = i === 0 ? 0 : cc.range(-0.018, 0.018);
      const hit = ev.gum + i * 0.105 + jit;
      const s = cc.range(0.15, 0.20);
      const col = gumCols[i % gumCols.length];
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.28, metalness: 0.0, emissive: '#000000', emissiveIntensity: 0 });
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat);
      m.scale.setScalar(s);
      add(m);
      gumData.push({
        rel: hit - fallG, hit, x0: gumLip.x + cc.range(-0.08, 0.08), z0: gumLip.z + cc.range(-0.1, 0.1),
        x: clamp(cc.gauss() * 1.0, -2.3, 2.3), z: 0.35 + clamp(cc.gauss() * 0.58, -1.25, 1.45),
        vx: cc.range(-0.25, 0.25), s, mat, mesh: m,
        r0: cc.range(0, TAU), r1: cc.range(0, TAU), r2: cc.range(0, TAU),
        sp1: cc.range(3, 7), sp2: cc.range(2, 6), sp3: cc.range(3, 8),
        amp: cc.range(0.45, 0.95), freq: cc.range(6.5, 9.0), decay: cc.range(1.4, 2.0),
      });
    }
  }

  // ---- 4. big copper pipe (falls, glows, green flame, bends and sinks)
  const pipe = new THREE.Group();
  let copMat, copDark;
  {
    copMat = new THREE.MeshStandardMaterial({ color: '#c56a2c', roughness: 0.27, metalness: 0.95, emissive: '#000000', emissiveIntensity: 0 });
    copDark = new THREE.MeshStandardMaterial({ color: '#8a4a1f', roughness: 0.38, metalness: 0.9, emissive: '#000000', emissiveIntensity: 0 });
    const patina = new THREE.MeshStandardMaterial({ color: '#3f8f74', roughness: 0.65, metalness: 0.4 });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 2.5, 28, 1, false), copMat); tube.rotation.z = Math.PI / 2; pipe.add(tube);
    for (const sx of [-1.18, 1.18]) {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.2, 28), copDark); fl.rotation.z = Math.PI / 2; fl.position.x = sx; pipe.add(fl);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), copDark);
        bolt.position.set(sx + (sx < 0 ? -0.11 : 0.11), Math.cos(a) * 0.46, Math.sin(a) * 0.46); pipe.add(bolt);
      }
    }
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.28, 28), copDark); col.rotation.z = Math.PI / 2; pipe.add(col);
    for (const sx of [-0.55, 0.55]) {
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.445, 0.03, 8, 26), patina); b.rotation.y = Math.PI / 2; b.position.x = sx; pipe.add(b);
    }
    for (const sx of [-1.285, 1.285]) {
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.27, 20), new THREE.MeshBasicMaterial({ color: '#120704' }));
      hole.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2; hole.position.x = sx; pipe.add(hole);
    }
  }
  add(pipe);
  const copY0 = 8.5, copFall = Math.sqrt(2 * (copY0 - 0.56) / G);
  const copState = (T) => {
    if (T < ev.copper - copFall) return null;
    if (T < ev.copper) {
      const dt = T - (ev.copper - copFall);
      return { x: -0.05 + 0.25 * (1 - dt / copFall), y: copY0 - 0.5 * G * dt * dt, z: 0.1, rot: [dt * 2.1, 0.55 + dt * 1.3, 0.5 + dt * 2.8], heat: 0, sink: 0, bend: 0 };
    }
    const a = T - ev.copper;
    if (a > 3.8) return null;
    const hop = 0.42 * Math.exp(-a * 2.3) * Math.abs(Math.sin(a * 5.0));
    const sink = smooth(1.5, 3.5, a);
    return {
      x: -0.05 + 0.15 * Math.sin(a * 1.3) * (1 - sink), y: 0.60 + hop - 2.1 * sink, z: 0.1,
      rot: [0.1 * Math.sin(a * 4.0) * (1 - sink), 0.35 + 0.25 * Math.sin(a * 2.2) * (1 - sink), 0.08 * Math.sin(a * 3.0) * (1 - sink)],
      heat: smooth(0.15, 1.2, a), sink, bend: smooth(0.8, 2.0, a) * (1 - sink),
    };
  };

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
  // bigger slow embers, a few with a green tint after the copper drop, for the outro
  addGlow(30, { t0: 43.4, spread: 0, life0: 4.4, life1: 7.2, x: 0, y: 0.25, z: 0, w: 4.6, h: 0.3, radial: 0, v0: 0, v1: 0, u0: 0.8, u1: 2.4, s0: 0.085, s1: 0.045, c0: [1.7, 0.6, 0.1], c1: [0.7, 0.11, 0.014], a: 0.68, buoy: 0.26, drag: 0.3, wind: [0.3, 0, -0.15], loop: true, fadeIn: 0.15, flick: 1 });
  addGlow(14, { t0: 43.6, spread: 0, life0: 4.6, life1: 7.4, x: -0.1, y: 0.25, z: 0.1, w: 2.4, h: 0.3, radial: 0, v0: 0, v1: 0, u0: 0.8, u1: 2.3, s0: 0.08, s1: 0.042, c0: [0.5, 1.5, 0.72], c1: [0.08, 0.42, 0.2], a: 0.6, buoy: 0.26, drag: 0.3, wind: [0.3, 0, -0.15], loop: true, fadeIn: 0.15, flick: 1 });
  // ambient smoke columns (looping)
  const vents = [[3.4, -2.6], [-3.8, -2.0], [-0.4, -4.3]];
  for (const [vx, vz] of vents) {
    addSmoke(16, { t0: 0, spread: 0, delay: 5.2, life0: 4.2, life1: 5.4, x: vx, y: 0.15, z: vz, w: 0.25, h: 0.1, radial: 0.2, v0: 0.05, v1: 0.3, u0: 0.6, u1: 1.05, s0: 1.2, s1: 4.6, c0: [0.13, 0.1, 0.095], c1: [0.07, 0.06, 0.06], a: 0.06, drag: 0.5, wind: [1.1, 0, -0.55], loop: true, fadeIn: 0.2 });
  }

  // JAWBREAKER: pink and blue sparks, fizz and sweet steam
  {
    const t0 = ev.jaw, x = 0.05, z = -0.05;
    addSmoke(26, { t0, spread: 0.06, life0: 0.9, life1: 2.0, x, y: 0.4, z, w: 0.45, h: 0.15, v0: 0.5, v1: 2.0, u0: 1.0, u1: 2.8, s0: 0.32, s1: 1.6, c0: [0.52, 0.36, 0.5], c1: [0.2, 0.16, 0.2], a: 0.24, drag: 1.1, buoy: 0.55 });
    addGlow(44, { t0, spread: 0.05, life0: 0.5, life1: 1.3, x, y: 0.35, z, w: 0.5, h: 0.12, v0: 1.4, v1: 5.0, u0: 1.4, u1: 6.2, s0: 0.09, s1: 0.028, c0: [2.3, 0.6, 1.9], c1: [0.2, 1.1, 1.3], a: 0.84, g: -9.5, drag: 0.55 });
    addGlow(34, { t0: t0 + 0.5, spread: 0, delay: 3.0, life0: 0.4, life1: 0.95, x, y: 0.55, z, w: 0.4, h: 0.15, v0: 0.3, v1: 1.3, u0: 0.9, u1: 2.6, s0: 0.07, s1: 0.02, c0: [0.25, 1.25, 1.4], c1: [1.6, 0.4, 1.2], a: 0.78, g: -4.0, drag: 0.7, buoy: 0.5 });
    addSmoke(22, { t0: t0 + 0.7, spread: 0, delay: 2.6, life0: 1.6, life1: 3.0, x, y: 0.7, z, w: 0.35, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.7, u0: 0.9, u1: 2.2, s0: 0.45, s1: 2.1, c0: [0.34, 0.25, 0.33], c1: [0.12, 0.1, 0.12], a: 0.2, drag: 0.6, buoy: 0.5 });
  }
  // POPSICLE: cold steam, pink and blue drips, a charring stick
  {
    const t0 = ev.pop, x = 0.1, z = -0.15;
    addSmoke(34, { t0, spread: 0.08, life0: 1.2, life1: 2.6, x, y: 0.5, z, w: 0.55, h: 0.3, v0: 0.5, v1: 2.2, u0: 1.1, u1: 3.2, s0: 0.4, s1: 1.95, c0: [0.78, 0.8, 0.88], c1: [0.36, 0.35, 0.42], a: 0.25, drag: 1.0, buoy: 0.55 });
    addGlow(30, { t0, spread: 0.06, life0: 0.5, life1: 1.2, x, y: 0.4, z, w: 0.5, h: 0.2, v0: 1.2, v1: 4.4, u0: 1.2, u1: 5.2, s0: 0.09, s1: 0.028, c0: [2.2, 0.7, 1.2], c1: [0.3, 1.0, 1.5], a: 0.8, g: -9.0, drag: 0.6 });
    addGlow(26, { t0: t0 + 1.0, spread: 0, delay: 2.8, life0: 0.6, life1: 1.2, x, y: 0.9, z, w: 0.55, h: 0.25, radial: 0.35, v0: 0.1, v1: 0.7, u0: -0.4, u1: 0.6, s0: 0.1, s1: 0.24, c0: [2.1, 0.5, 1.15], c1: [0.9, 0.16, 0.42], a: 0.62, g: -5.5, drag: 0.7 });
    addGlow(26, { t0: t0 + 1.3, spread: 0, delay: 2.6, life0: 0.6, life1: 1.2, x, y: 0.9, z, w: 0.55, h: 0.25, radial: 0.35, v0: 0.1, v1: 0.7, u0: -0.4, u1: 0.6, s0: 0.1, s1: 0.24, c0: [0.35, 1.3, 2.3], c1: [0.07, 0.42, 0.9], a: 0.6, g: -5.5, drag: 0.7 });
    addSmoke(26, { t0: t0 + 1.2, spread: 0, delay: 2.8, life0: 1.8, life1: 3.2, x, y: 0.8, z, w: 0.45, h: 0.3, radial: 0.35, v0: 0.1, v1: 0.7, u0: 1.0, u1: 2.5, s0: 0.5, s1: 2.3, c0: [0.62, 0.5, 0.56], c1: [0.2, 0.17, 0.2], a: 0.23, drag: 0.6, buoy: 0.55 });
  }
  // GUMBALLS: a little steam and a pair of colour sparks per hit
  for (let i = 0; i < NG; i++) {
    const c = gumData[i];
    const tint = [0.36 + 0.2 * (c.z > 0.35 ? 1 : 0), 0.28, 0.3];
    addSmoke(3, { t0: c.hit + 0.02, spread: 0.06, life0: 0.55, life1: 1.15, x: c.x, y: 0.4, z: c.z, w: 0.12, h: 0.06, radial: 0.25, v0: 0.15, v1: 0.8, u0: 0.7, u1: 1.9, s0: 0.2, s1: 0.95, c0: [0.5, 0.42, 0.46], c1: [0.2, 0.18, 0.2], a: 0.22, drag: 0.8, buoy: 0.5 });
    addGlow(2, { t0: c.hit, spread: 0.03, life0: 0.3, life1: 0.75, x: c.x, y: 0.35, z: c.z, w: 0.12, h: 0.05, v0: 0.8, v1: 2.6, u0: 0.8, u1: 3.4, s0: 0.06, s1: 0.018, c0: [2.3, 1.6, 0.7], c1: [1.4, 0.3, 0.2], a: 0.76, g: -8.5, drag: 0.6 });
  }
  // COPPER PIPE: green sparks, green flame tongues and a green-tinted smoke column
  {
    const t0 = ev.copper, x = -0.05, z = 0.1;
    addSmoke(34, { t0, spread: 0.06, life0: 1.1, life1: 2.4, x, y: 0.4, z, w: 0.7, h: 0.2, v0: 0.9, v1: 2.9, u0: 1.3, u1: 3.6, s0: 0.42, s1: 2.1, c0: [0.22, 0.26, 0.23], c1: [0.09, 0.11, 0.1], a: 0.25, drag: 1.1, buoy: 0.55 });
    addGlow(60, { t0, spread: 0.06, life0: 0.55, life1: 1.35, x, y: 0.35, z, w: 0.55, h: 0.15, v0: 1.8, v1: 6.0, u0: 2.0, u1: 7.2, s0: 0.1, s1: 0.03, c0: [0.55, 2.4, 1.05], c1: [0.06, 0.5, 0.22], a: 0.86, g: -9.5, drag: 0.5 });
    addFlame(140, { t0: t0 + 0.75, spread: 0, delay: 2.0, life0: 0.45, life1: 1.0, x, y: 0.6, z, w: 0.85, h: 0.3, radial: 0.45, v0: 0.12, v1: 0.8, u0: 1.5, u1: 4.1, s0: 0.32, s1: 0.86, c0: [0.34, 1.9, 0.82], c1: [0.04, 0.4, 0.19], a: 0.5, buoy: 1.0, drag: 1.0 });
    addSmoke(40, { t0: t0 + 0.9, spread: 0, delay: 2.2, life0: 2.2, life1: 3.8, x, y: 0.8, z, w: 0.6, h: 0.3, radial: 0.35, v0: 0.1, v1: 0.8, u0: 1.2, u1: 2.8, s0: 0.6, s1: 2.8, c0: [0.2, 0.27, 0.23], c1: [0.08, 0.12, 0.1], a: 0.26, drag: 0.6, buoy: 0.55 });
    addGlow(30, { t0: t0 + 0.2, spread: 0, delay: 2.6, life0: 0.6, life1: 1.3, x, y: 0.1, z, w: 0.85, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.3, u1: 0.95, s0: 0.15, s1: 0.34, c0: [0.5, 1.9, 0.85], c1: [0.06, 0.45, 0.22], a: 0.72, buoy: 0.45, drag: 0.2 });
    // slow green-grey column that keeps rising through the outro
    addSmoke(32, { t0: 38.4, spread: 0, delay: 2.2, life0: 3.6, life1: 5.6, x, y: 0.7, z, w: 0.5, h: 0.25, radial: 0.3, v0: 0.08, v1: 0.5, u0: 0.9, u1: 2.0, s0: 0.9, s1: 3.6, c0: [0.18, 0.2, 0.19], c1: [0.075, 0.085, 0.085], a: 0.2, drag: 0.5, buoy: 0.4 });
  }

  const smokeP = makePuffs(THREE, 1100, 'smoke');
  const glowP = makePuffs(THREE, 760, 'glow');
  const flameP = makePuffs(THREE, 260, 'flame');
  add(smokeP.mesh, glowP.mesh, flameP.mesh);

  // ---- camera keyframes over the whole take (global seconds, one continuous low, close move)
  const K = (T) => {
    const keys = [
      { T: -1.0, pos: [1.2, 2.6, 8.7], look: [0.0, 2.5, 0.5], fov: 54 },
      { T: 0.6, pos: [0.9, 2.45, 8.2], look: [0.0, 1.45, 0.55], fov: 51 },
      { T: 4.0, pos: [-0.5, 2.75, 8.0], look: [0.05, 1.15, 0.45], fov: 49 },
      { T: 10.2, pos: [1.4, 2.75, 8.3], look: [0.05, 1.7, -0.1], fov: 50 },
      { T: 10.9, pos: [1.1, 2.7, 8.4], look: [0.05, 2.15, -0.12], fov: 50 },
      { T: 11.6, pos: [0.8, 2.5, 8.2], look: [0.05, 1.4, -0.12], fov: 49 },
      { T: 15.0, pos: [-1.6, 2.9, 8.0], look: [0.05, 1.15, -0.05], fov: 48 },
      { T: 20.8, pos: [1.6, 2.75, 8.5], look: [0.02, 1.7, 0.35], fov: 50 },
      { T: 21.8, pos: [1.2, 2.75, 8.5], look: [0.0, 1.8, 0.38], fov: 51 },
      { T: 23.5, pos: [0.2, 2.8, 8.0], look: [0.0, 1.3, 0.35], fov: 48 },
      { T: 27.5, pos: [-1.5, 2.85, 7.9], look: [0.0, 1.2, 0.35], fov: 48 },
      { T: 31.8, pos: [1.6, 2.55, 9.0], look: [0.0, 2.2, 0.1], fov: 53 },
      { T: 32.3, pos: [1.8, 2.5, 8.8], look: [0.0, 2.3, 0.1], fov: 53 },
      { T: 33.0, pos: [1.4, 2.35, 8.3], look: [-0.05, 1.3, 0.1], fov: 49 },
      { T: 34.2, pos: [-1.4, 2.3, 8.1], look: [-0.05, 1.15, 0.1], fov: 48 },
      { T: 36.5, pos: [1.4, 2.6, 8.2], look: [0.0, 1.1, 0.15], fov: 47 },
      { T: 40.0, pos: [-1.2, 2.5, 8.0], look: [0.0, 1.05, 0.18], fov: 47 },
      { T: 43.8, pos: [0.6, 2.8, 8.6], look: [0.0, 1.2, 0.2], fov: 48 },
      { T: 47.2, pos: [-0.8, 2.9, 8.7], look: [0.0, 1.25, 0.25], fov: 48 },
      { T: 58.0, pos: [-0.3, 3.6, 10.8], look: [0.0, 1.1, 0.25], fov: 47 },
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

  return (t, p) => {
    const T = T0 + t;
    lavaMat.uniforms.uTime.value = T;
    const jarOn = T > 20.3 && T < 31.8;
    jarGroup.visible = jarOn; jarBeam.visible = jarOn;

    // ---- camera
    const c = K(T);
    let sx = 0, sy = 0;
    const shakeOf = (te, amp) => {
      const age = T - te;
      if (age < 0 || age > 1.4) return;
      const e = amp * Math.exp(-age * 4.2) * Math.sin(age * 46);
      sx += e; sy += e * 0.7 * Math.cos(age * 37);
    };
    shakeOf(ev.jaw, 0.05); shakeOf(ev.pop, 0.07); shakeOf(ev.gum, 0.085); shakeOf(ev.copper, 0.09); shakeOf(ev.copper + 0.8, 0.03);
    for (let i = 0; i < NG; i += 4) shakeOf(gumData[i].hit, 0.012);
    sx += Math.sin(T * 0.55) * 0.07 + Math.sin(T * 1.9 + 0.4) * 0.012; sy += Math.sin(T * 0.37 + 1.0) * 0.05 + Math.sin(T * 1.6 + 2.2) * 0.010;
    const calm = smooth(44.6, 46.2, T);
    sx += Math.sin(T * 2.05 + 0.7) * 0.05 * calm; sy += Math.sin(T * 1.72 + 1.9) * 0.038 * calm;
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
    rimNear.intensity = 15 + 2.5 * Math.sin(T * 2.1 + 0.8);
    const flashEnv = (te) => { const a = T - te; return a < 0 ? 0 : Math.exp(-a * 2.6) * (1 - Math.exp(-a * 30)); };
    flash.jaw.intensity = 10 * flashEnv(ev.jaw) + 1.6 * smooth(ev.jaw + 0.2, ev.jaw + 1.0, T) * (1 - smooth(ev.jaw + 3.2, ev.jaw + 4.6, T));
    flash.pop.intensity = 9 * flashEnv(ev.pop) + 3.5 * smooth(ev.pop + 0.8, ev.pop + 1.6, T) * (1 - smooth(ev.pop + 4.0, ev.pop + 5.8, T));
    flash.gum.intensity = 8 * flashEnv(ev.gum) + 2.5 * (1 - smooth(ev.gum + 0.3, ev.gum + 2.0, T)) * smooth(ev.gum, ev.gum + 0.2, T);
    flash.copper.intensity = 14 * flashEnv(ev.copper) + 6 * smooth(ev.copper + 0.6, ev.copper + 1.3, T) * (1 - smooth(ev.copper + 3.0, ev.copper + 4.4, T));
    greenL.intensity = 15 * smooth(ev.copper + 0.55, ev.copper + 1.25, T) * (1 - smooth(ev.copper + 3.1, ev.copper + 4.8, T)) * (0.86 + 0.14 * Math.sin(T * 9));
    // impact glow cards
    const setGlow = (m, e, peak) => { m.material.opacity = peak * e; m.quaternion.copy(camera.quaternion); };
    setGlow(impactGlow.jaw, flashEnv(ev.jaw) + 0.3 * smooth(ev.jaw + 0.3, ev.jaw + 1.0, T) * (1 - smooth(ev.jaw + 2.8, ev.jaw + 4.4, T)), 0.10);
    setGlow(impactGlow.pop, flashEnv(ev.pop) + 0.5 * smooth(ev.pop + 0.8, ev.pop + 1.5, T) * (1 - smooth(ev.pop + 3.8, ev.pop + 5.4, T)), 0.11);
    setGlow(impactGlow.gum, flashEnv(ev.gum) + 0.3 * (1 - smooth(ev.gum + 0.4, ev.gum + 2.2, T)) * smooth(ev.gum, ev.gum + 0.15, T), 0.11);
    setGlow(impactGlow.copper, flashEnv(ev.copper) + 0.6 * smooth(ev.copper + 0.6, ev.copper + 1.3, T) * (1 - smooth(ev.copper + 3.0, ev.copper + 4.4, T)), 0.13);
    lavaGlow.material.opacity = 0.065 + 0.015 * Math.sin(T * 1.9);
    lavaGlow.quaternion.copy(camera.quaternion);

    // ---- rainbow jawbreaker
    {
      const st = jawState(T);
      if (!st) jaw.visible = false;
      else {
        jaw.visible = true;
        jaw.position.set(st.x, st.y, st.z);
        jaw.rotation.set(st.rot[0], st.rot[1], st.rot[2]);
        jaw.scale.setScalar(st.scale);
        const pulse = 0.85 + 0.15 * Math.sin(T * 11);
        jawMat.emissive.setRGB(1.0, 0.18 + 0.25 * st.heat, 0.55);
        jawMat.emissiveIntensity = st.heat * 0.17 * (1 - 0.45 * st.sink) * pulse;
      }
    }

    // ---- pink and blue popsicle
    {
      const te = ev.pop;
      if (T < te - popFall || T > te + 6.5) pop.visible = false;
      else {
        pop.visible = true;
        if (T < te) {
          const dt = T - (te - popFall);
          pop.position.set(0.1, popY0 - 0.5 * G * dt * dt, -0.15);
          pop.rotation.set(0.3 + dt * 2.0, 0.2 + dt * 1.4, -0.2 + dt * 1.8);
          pop.scale.setScalar(1);
          popBody.scale.set(1, 1, 1);
          popStick.color.set('#c99a5f'); popStick.emissive.setHex(0x000000); popStick.emissiveIntensity = 0;
          popPink.emissive.setHex(0x000000); popPink.emissiveIntensity = 0;
          popBlue.emissive.setHex(0x000000); popBlue.emissiveIntensity = 0;
        } else {
          const a = T - te;
          const melt = smooth(0.8, 4.3, a), char = smooth(3.4, 5.4, a), sink = smooth(4.4, 6.2, a);
          const hop = 0.5 * Math.exp(-a * 2.4) * Math.abs(Math.sin(a * 5.4));
          pop.position.set(0.1 + 0.08 * Math.sin(a * 1.5) * (1 - sink), 1.58 + hop - 2.2 * sink, -0.15);
          pop.rotation.set(0.12 * Math.sin(a * 2.7) * (1 - sink), 0.3 + a * 0.2 * (1 - sink), 0.22 * melt + 0.1 * Math.sin(a * 1.9) * (1 - sink));
          pop.scale.setScalar(1 - 0.4 * sink);
          popBody.scale.set(1 + 0.28 * melt, Math.max(1 - 0.72 * melt, 0.16), 1 + 0.18 * melt);
          popStick.color.setRGB(lerp(0.79, 0.12, char), lerp(0.60, 0.07, char), lerp(0.37, 0.05, char));
          popStick.emissive.setRGB(1.0, 0.3, 0.05);
          popStick.emissiveIntensity = char * 0.4 * (0.85 + 0.15 * Math.sin(T * 10));
          popPink.emissive.setRGB(1.0, 0.22, 0.4);
          popPink.emissiveIntensity = melt * 0.34 * (1 - 0.5 * sink) * (0.85 + 0.15 * Math.sin(T * 9));
          popBlue.emissive.setRGB(0.2, 0.65, 1.0);
          popBlue.emissiveIntensity = melt * 0.32 * (1 - 0.5 * sink) * (0.85 + 0.15 * Math.sin(T * 8 + 1));
        }
      }
    }

    // ---- 40 gumballs: fall from the jar, hit, bounce high, char and sink
    {
      for (let i = 0; i < NG; i++) {
        const q = gumData[i], m = q.mesh, mat = q.mat;
        if (T < q.rel) { m.visible = false; continue; }
        if (T < q.hit) {
          const dt = T - q.rel, dur = q.hit - q.rel, k = dt / dur;
          m.visible = true;
          m.position.set(lerp(q.x0, q.x, k), 0.42 + 0.5 * G * (q.hit - T) * (q.hit - T), lerp(q.z0, q.z, k));
          m.rotation.set(q.r0 + dt * 6, q.r1 + dt * 5, q.r2 + dt * 7);
          m.scale.setScalar(q.s);
          mat.emissiveIntensity = 0;
        } else {
          const a = T - q.hit;
          if (a > 3.5) { m.visible = false; continue; }
          m.visible = true;
          const bounce = q.amp * Math.exp(-a * q.decay) * Math.abs(Math.sin(a * q.freq));
          const sink = smooth(1.9, 3.4, a);
          const shrink = 1 - 0.78 * smooth(1.0, 3.3, a);
          const char = smooth(0.15, 1.1, a);
          m.position.set(q.x + q.vx * 0.15 * Math.sin(a * 2.5) * (1 - sink), 0.36 + bounce + 0.05 * Math.sin(a * 13 + i) * (1 - sink) - 0.95 * sink, q.z + 0.08 * Math.sin(a * 2.1 + i) * (1 - sink));
          m.rotation.set(q.r0 + a * q.sp1, q.r1 + a * q.sp2, q.r2 + a * q.sp3);
          m.scale.setScalar(q.s * shrink);
          mat.emissive.setRGB(1.0, 0.35, 0.06);
          mat.emissiveIntensity = char * 0.55 * (1 - 0.55 * sink) * (0.85 + 0.15 * Math.sin(T * 10 + i));
        }
      }
    }

    // ---- copper pipe
    {
      const st = copState(T);
      if (!st) pipe.visible = false;
      else {
        pipe.visible = true;
        pipe.position.set(st.x, st.y, st.z);
        pipe.rotation.set(st.rot[0], st.rot[1], st.rot[2]);
        pipe.scale.set(1 + 0.04 * st.bend, 1 - 0.12 * st.bend - 0.05 * st.sink, 1 + 0.04 * st.bend);
        const pulse = 0.85 + 0.15 * Math.sin(T * 9.0);
        for (const m of [copMat, copDark]) {
          m.emissive.setRGB(0.14, 1.0, 0.44);
          m.emissiveIntensity = st.heat * (0.26 + 0.3 * smooth(ev.copper + 0.8, ev.copper + 1.8, T)) * pulse * (1 - 0.35 * st.sink);
        }
        const heat = st.heat;
        copMat.color.setRGB(lerp(0.77, 0.62, heat * 0.3), lerp(0.42, 0.72, heat * 0.5), lerp(0.17, 0.42, heat * 0.3));
      }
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
      // green sparks lift off the copper while it burns
      const ca = T - ev.copper;
      if (ca > 0.6 && ca < 3.8) {
        for (let j = 0; j < 8; j++) {
          const k = ((T * 0.9 + j * 0.137) % 1);
          const a2 = j * 0.8 + T * 1.7;
          glowP.push(-0.05 + Math.cos(a2) * (0.4 + 1.4 * k), 0.9 + k * 3.2, 0.1 + Math.sin(a2) * (0.4 + 1.2 * k), 0.09 * (1 - 0.4 * k), 0.6 * (1 - k) * smooth(0.6, 1.2, ca) * (1 - smooth(3.2, 3.9, ca)), [0.25 + 0.2 * k, 1.5 - 0.8 * k, 0.55 - 0.2 * k]);
        }
      }
      glowP.commit();
    }
    // flames (green tongues over the copper pipe)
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
        const fin = smooth(0, q.fadeIn, k), fout = 1 - smooth(0.52, 1.0, k);
        const a = q.a * fin * fout * (0.7 + 0.3 * Math.sin(age * 22 + q.seed * 3));
        const s = lerp(q.s0, q.s1, 1 - Math.pow(1 - k, 1.6));
        const sinkF = 1 - 0.85 * smooth(ev.copper + 1.5, ev.copper + 3.4, T);
        flameP.push(x, 0.58 + (y - 0.55) * sinkF, z, s, a, mix3(q.c0, q.c1, k));
      }
      flameP.commit();
    }
  };
}

export const scenes = {
  crater(ctx, params) { return buildCrater(ctx, params); },
};
