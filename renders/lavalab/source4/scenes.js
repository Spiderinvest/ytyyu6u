// Lava Lab Short 4: one continuous low, close crater take. A crate of 100 small ice cubes pours them
// into the lava one by one, then a big steel bearing rolls in, then a whole watermelon drops.
// No story, no verse, no text. Every value is a pure function of time, so any frame can be rendered alone.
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
    new THREE.Vector4(0.0, 0.55, ev.cubes, 0.16),
    new THREE.Vector4(4.1, -0.85, ev.bearing, 0.36),
    new THREE.Vector4(1.0, 0.45, ev.bearingRest, 0.34),
    new THREE.Vector4(0.05, -0.1, ev.melon, 0.5),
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
    cubes: makeGlow('#dff2ff', 9, 5.5, 0), bearing: makeGlow('#ffb070', 9, 5.5, 0), melon: makeGlow('#ff8a2a', 10, 6.5, 0),
  };
  impactGlow.cubes.position.set(0, 1.0, 0.6);
  impactGlow.bearing.position.set(1.0, 1.1, 0.45);
  impactGlow.melon.position.set(0.05, 1.2, -0.1);

  // impact flash lights
  const flash = {
    cubes: new THREE.PointLight(0xcfe8ff, 0, 22, 2), bearing: new THREE.PointLight(0xffb070, 0, 24, 2), melon: new THREE.PointLight(0xff7a20, 0, 26, 2),
  };
  flash.cubes.position.set(0, 1.3, 0.6); flash.bearing.position.set(1.0, 1.4, 0.45); flash.melon.position.set(0.05, 1.5, -0.1);
  Object.values(flash).forEach((l) => add(l));

  // ---- 1. wooden crate that pours the ice cubes (tipped box held by a beam from above)
  const crate = new THREE.Group();
  {
    const wood = new THREE.MeshStandardMaterial({ color: '#7a5636', roughness: 0.85, metalness: 0.0, flatShading: true });
    const woodD = new THREE.MeshStandardMaterial({ color: '#4e3722', roughness: 0.9, metalness: 0.0, flatShading: true });
    const W = 2.1, H = 1.2, D = 1.35, t = 0.09;
    const bx = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); crate.add(o); };
    bx(W, t, D, wood, 0, H / 2, 0); bx(W, t, D, woodD, 0, -H / 2, 0);
    bx(W, H, t, woodD, 0, 0, -D / 2); bx(t, H, D, wood, -W / 2, 0, 0); bx(t, H, D, wood, W / 2, 0, 0);
    bx(W, 0.24, t, woodD, 0, -H / 2 + 0.12, D / 2);
    // slats for the hand-made plank look
    for (const sx of [-0.7, 0, 0.7]) bx(0.07, H, 0.06, woodD, sx, 0, -D / 2 - 0.03);
    // dark opening
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, H - 0.34), new THREE.MeshBasicMaterial({ color: '#0a0605' }));
    inner.position.set(0, -0.03, D / 2 - 0.075); crate.add(inner);
    // a small pile of cubes sitting at the lip
    crate.position.set(0.05, 6.05, 0.52);
    crate.rotation.set(0.42, 0.06, -0.06);
    // support beam going up out of frame
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.17, 6.0, 0.17), woodD);
    beam.position.set(0.02, 8.8, -0.32); add(beam);
  }
  add(crate);

  // ---- 100 small ice cubes
  const NC = 100;
  const cubeData = [];
  const cubeGeos = [];
  let iceMat;
  {
    iceMat = new THREE.MeshStandardMaterial({ color: '#d4ecff', roughness: 0.24, metalness: 0.0, emissive: '#2a6fa0', emissiveIntensity: 0.2, flatShading: true });
    for (let k = 0; k < 4; k++) {
      const g = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const ix = Math.round(x * 10), iy = Math.round(y * 10), iz = Math.round(z * 10);
        const j = (q) => (ihash(ix + q * 7 + k * 13, iy * 13 + iz * 3 + q * 5, 91 + k * 7 + q) - 0.5) * 0.16;
        pos.setXYZ(i, x + j(1), y + j(2), z + j(3));
      }
      g.computeVertexNormals();
      cubeGeos.push(g);
    }
  }
  const cubes = new THREE.Group();
  const cc = rng2(44117);
  for (let i = 0; i < NC; i++) {
    const rel = 0.25 + i * 0.2733 + cc.range(-0.02, 0.02);
    const tallF = Math.sqrt(2 * (5.15 - 0.36) / 40); // fall time to the lava
    const hit = rel + tallF;
    const rx = clamp(cc.gauss() * 1.05, -2.3, 2.3), rz = 0.45 + clamp(cc.gauss() * 0.72, -1.5, 1.6);
    const m = new THREE.Mesh(cubeGeos[i % 4], iceMat);
    const s = cc.range(0.25, 0.35);
    m.scale.setScalar(s);
    cubes.add(m);
    cubeData.push({
      rel, hit, x: rx, z: rz, y0: 5.15, sx: 0.05 + cc.range(-0.55, 0.55), sz: 0.92 + cc.range(-0.22, 0.18),
      vx: cc.range(-0.28, 0.28), vz: cc.range(-0.3, 0.12), s,
      r0: cc.range(0, TAU), r1: cc.range(0, TAU), r2: cc.range(0, TAU),
      s1: cc.range(-0.5, 0.5), s2: cc.range(0.4, 1.1), mesh: m,
    });
  }
  add(cubes);

  // ---- 2. big steel bearing (rolls in from the right rim, then sinks glowing)
  const bearing = new THREE.Group();
  let bearSteel, bearDark;
  {
    bearSteel = new THREE.MeshStandardMaterial({ color: '#b9c0ca', roughness: 0.2, metalness: 0.92, emissive: '#000000', emissiveIntensity: 0 });
    bearDark = new THREE.MeshStandardMaterial({ color: '#6a727c', roughness: 0.34, metalness: 0.86, emissive: '#000000', emissiveIntensity: 0 });
    bearing.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), bearSteel));
    const g1 = new THREE.Mesh(new THREE.TorusGeometry(0.935, 0.05, 8, 32), bearDark); g1.rotation.x = Math.PI / 2; bearing.add(g1);
    const g2 = new THREE.Mesh(new THREE.TorusGeometry(0.935, 0.05, 8, 32), bearDark); g2.rotation.y = Math.PI / 2; bearing.add(g2);
    // small dark hub dimples on the poles (bearing look)
    for (const s of [-1, 1]) {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), bearDark);
      hub.position.y = s * 0.93; bearing.add(hub);
    }
  }
  add(bearing);
  const bEnter = 29.7, bRest = ev.bearingRest, bSink = 39.4;
  const bAxis = new THREE.Vector3(0.47, 0, -0.88).normalize();
  const bearingState = (T) => {
    if (T < bEnter || T >= bSink + 0.2) return null;
    if (T < ev.bearing) {
      const k = (T - bEnter) / (ev.bearing - bEnter), e = smooth(0, 1, k);
      const x = lerp(8.9, 4.1, e), z = lerp(-3.4, -0.85, e);
      return { x, y: Math.max(0.42, rimH(x, z) + 0.95), z, dist: 5.4 * e, heat: 0, sink: 0 };
    }
    if (T < bRest) {
      const a = T - ev.bearing;
      const k = a / (bRest - ev.bearing), e = smooth(0, 1, k);
      const x = lerp(4.1, 1.0, e), z = lerp(-0.85, 0.45, e);
      const hop = 0.5 * Math.exp(-a * 2.2) * Math.abs(Math.sin(a * 5.0));
      return { x, y: 0.42 + hop, z, dist: 5.4 + 3.6 * e, heat: smooth(0.1, 1.6, a), sink: 0 };
    }
    const a = T - bRest;
    const sink = smooth(0, bSink - bRest - 0.2, a);
    return { x: 1.0 - 0.08 * smooth(0, 2, a), y: 0.42 - 1.08 * sink + 0.03 * Math.sin(T * 9) * Math.exp(-a * 0.8), z: 0.45, dist: 9.0 + 0.25 * a, heat: 1, sink };
  };

  // ---- 3. whole watermelon (drops, splits, catches fire, sinks)
  const melon = new THREE.Group();
  let wholeMesh, halfA, halfB, fleshMat, rindMat;
  {
    const sc = document.createElement('canvas'); sc.width = 256; sc.height = 128;
    const sg = sc.getContext('2d');
    sg.fillStyle = '#1c4a20'; sg.fillRect(0, 0, 256, 128);
    for (let k = 0; k < 12; k++) {
      const x0 = k * (256 / 12) + 6;
      sg.strokeStyle = '#7ea146'; sg.lineWidth = 10; sg.beginPath();
      for (let y = 0; y <= 128; y += 8) {
        const x = x0 + Math.sin(y * 0.11 + k * 1.7) * 5;
        y ? sg.lineTo(x, y) : sg.moveTo(x, y);
      }
      sg.stroke();
      sg.strokeStyle = '#2c5c26'; sg.lineWidth = 3; sg.beginPath();
      for (let y = 0; y <= 128; y += 8) {
        const x = x0 + 5 + Math.sin(y * 0.11 + k * 1.7) * 5;
        y ? sg.lineTo(x, y) : sg.moveTo(x, y);
      }
      sg.stroke();
    }
    const stripeTex = new THREE.CanvasTexture(sc); stripeTex.colorSpace = THREE.SRGBColorSpace;
    rindMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.55, metalness: 0.0, emissive: '#000000', emissiveIntensity: 0 });
    // cut face: green rind ring, pale ring, red flesh, dark seeds
    const fc = document.createElement('canvas'); fc.width = 256; fc.height = 256;
    const fg = fc.getContext('2d');
    fg.fillStyle = '#2a5f27'; fg.beginPath(); fg.arc(128, 128, 128, 0, TAU); fg.fill();
    fg.fillStyle = '#cfe0a8'; fg.beginPath(); fg.arc(128, 128, 112, 0, TAU); fg.fill();
    fg.fillStyle = '#d8322a'; fg.beginPath(); fg.arc(128, 128, 100, 0, TAU); fg.fill();
    fg.fillStyle = '#e8564a'; fg.beginPath(); fg.arc(128, 128, 70, 0, TAU); fg.fill();
    fg.fillStyle = '#2a1410';
    for (let k = 0; k < 14; k++) {
      const a = k * 0.9 + 0.3, rr2 = 46 + (k % 3) * 16;
      fg.save(); fg.translate(128 + Math.cos(a) * rr2, 128 + Math.sin(a) * rr2); fg.rotate(a);
      fg.beginPath(); fg.ellipse(0, 0, 7, 4, 0, 0, TAU); fg.fill(); fg.restore();
    }
    const fleshTex = new THREE.CanvasTexture(fc); fleshTex.colorSpace = THREE.SRGBColorSpace;
    fleshMat = new THREE.MeshStandardMaterial({ map: fleshTex, roughness: 0.5, metalness: 0.0, emissive: '#000000', emissiveIntensity: 0 });
    const stemM = new THREE.MeshStandardMaterial({ color: '#4a5e22', roughness: 0.8 });
    wholeMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), rindMat);
    wholeMesh.scale.set(1.2, 0.97, 1.04);
    wholeMesh.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.26, 6), stemM)).position.set(0, 1.0, 0);
    melon.add(wholeMesh);
    // halves are cut left/right so the split opens toward the camera
    const mkHalf = (phiStart, capRotY) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14, phiStart, Math.PI), rindMat);
      body.rotation.y = Math.PI / 2;
      g.add(body);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.992, 28), fleshMat);
      cap.rotation.y = capRotY; cap.position.x = -0.004 * Math.sign(Math.sin(capRotY) || 1); g.add(cap);
      melon.add(g);
      return g;
    };
    halfA = mkHalf(0, Math.PI * 1.5);      // x >= 0 half, cut faces -x
    halfB = mkHalf(Math.PI, Math.PI / 2);   // x <= 0 half, cut faces +x
    halfA.visible = false; halfB.visible = false;
    melon.scale.set(1.2, 0.97, 1.04);
  }
  add(melon);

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
  // bigger slow embers for the outro
  addGlow(36, { t0: 44.0, spread: 0, life0: 4.4, life1: 7.2, x: 0, y: 0.25, z: 0, w: 4.6, h: 0.3, radial: 0, v0: 0, v1: 0, u0: 0.8, u1: 2.4, s0: 0.085, s1: 0.045, c0: [1.7, 0.6, 0.1], c1: [0.7, 0.11, 0.014], a: 0.68, buoy: 0.26, drag: 0.3, wind: [0.3, 0, -0.15], loop: true, fadeIn: 0.15, flick: 1 });
  // ambient smoke columns (looping)
  const vents = [[3.4, -2.6], [-3.8, -2.0], [-0.4, -4.3]];
  for (const [vx, vz] of vents) {
    addSmoke(16, { t0: 0, spread: 0, delay: 5.2, life0: 4.2, life1: 5.4, x: vx, y: 0.15, z: vz, w: 0.25, h: 0.1, radial: 0.2, v0: 0.05, v1: 0.3, u0: 0.6, u1: 1.05, s0: 1.2, s1: 4.6, c0: [0.13, 0.1, 0.095], c1: [0.07, 0.06, 0.06], a: 0.06, drag: 0.5, wind: [1.1, 0, -0.55], loop: true, fadeIn: 0.2 });
  }

  // 100 ICE CUBES: a little steam and a few cold sparks per hit
  for (let i = 0; i < NC; i++) {
    const c = cubeData[i];
    addSmoke(7, { t0: c.hit + 0.02, spread: 0.10, life0: 0.85, life1: 1.9, x: c.x, y: 0.42, z: c.z, w: 0.16, h: 0.08, radial: 0.28, v0: 0.08, v1: 0.5, u0: 0.9, u1: 2.3, s0: 0.26, s1: 1.3, c0: [0.76, 0.8, 0.86], c1: [0.42, 0.42, 0.46], a: 0.24, drag: 0.8, buoy: 0.5 });
    addGlow(3, { t0: c.hit, spread: 0.04, life0: 0.35, life1: 0.8, x: c.x, y: 0.3, z: c.z, w: 0.14, h: 0.05, v0: 0.6, v1: 2.2, u0: 0.8, u1: 3.0, s0: 0.045, s1: 0.015, c0: [1.6, 1.9, 2.4], c1: [0.6, 0.72, 0.9], a: 0.7, g: -8.5, drag: 0.6 });
  }
  // STEEL BEARING burst when it drops onto the lava, and its sink burst
  {
    const t0 = ev.bearing, x = 4.1, z = -0.85;
    addSmoke(34, { t0, spread: 0.06, life0: 1.2, life1: 2.5, x, y: 0.35, z, w: 0.6, h: 0.2, v0: 0.8, v1: 2.8, u0: 1.2, u1: 3.4, s0: 0.4, s1: 2.0, c0: [0.2, 0.19, 0.19], c1: [0.09, 0.085, 0.085], a: 0.24, drag: 1.2, buoy: 0.55 });
    addGlow(56, { t0, spread: 0.06, life0: 0.55, life1: 1.35, x, y: 0.3, z, w: 0.5, h: 0.12, v0: 1.8, v1: 6.0, u0: 2.2, u1: 7.6, s0: 0.1, s1: 0.03, c0: [2.3, 0.95, 0.14], c1: [0.85, 0.12, 0.012], a: 0.84, g: -10.0, drag: 0.5 });
    addSmoke(46, { t0: bRest + 0.2, spread: 0, delay: 3.6, life0: 2.2, life1: 3.8, x: 1.0, y: 0.5, z: 0.45, w: 0.6, h: 0.25, radial: 0.3, v0: 0.1, v1: 0.7, u0: 1.0, u1: 2.6, s0: 0.7, s1: 3.0, c0: [0.6, 0.56, 0.55], c1: [0.24, 0.22, 0.23], a: 0.22, drag: 0.6, buoy: 0.55 });
    addGlow(30, { t0: bRest + 0.2, spread: 0, delay: 2.8, life0: 0.6, life1: 1.2, x: 1.0, y: 0.1, z: 0.45, w: 0.7, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.3, u1: 1.0, s0: 0.15, s1: 0.32, c0: [1.8, 0.65, 0.09], c1: [0.65, 0.11, 0.012], a: 0.72, buoy: 0.45, drag: 0.2 });
  }
  // WATERMELON drop, split, fire and sink
  {
    const t0 = ev.melon, x = 0.05, z = -0.1;
    addSmoke(40, { t0, spread: 0.06, life0: 1.2, life1: 2.6, x, y: 0.4, z, w: 0.7, h: 0.2, v0: 0.9, v1: 3.0, u0: 1.3, u1: 3.8, s0: 0.45, s1: 2.2, c0: [0.3, 0.28, 0.26], c1: [0.12, 0.11, 0.11], a: 0.26, drag: 1.1, buoy: 0.55 });
    addGlow(52, { t0, spread: 0.05, life0: 0.55, life1: 1.3, x, y: 0.3, z, w: 0.5, h: 0.15, v0: 1.4, v1: 5.4, u0: 1.6, u1: 6.2, s0: 0.1, s1: 0.03, c0: [2.3, 0.82, 0.1], c1: [0.8, 0.09, 0.01], a: 0.84, g: -9.5, drag: 0.55 });
    addFlame(130, { t0: t0 + 1.35, spread: 0, delay: 1.7, life0: 0.35, life1: 0.85, x, y: 0.5, z, w: 0.75, h: 0.25, radial: 0.45, v0: 0.12, v1: 0.8, u0: 1.5, u1: 4.0, s0: 0.36, s1: 0.84, c0: [2.7, 1.05, 0.15], c1: [1.0, 0.13, 0.012], a: 0.52, buoy: 1.0, drag: 1.0 });
    addSmoke(44, { t0: t0 + 1.5, spread: 0, delay: 2.0, life0: 2.2, life1: 3.8, x, y: 0.7, z, w: 0.6, h: 0.3, radial: 0.35, v0: 0.1, v1: 0.8, u0: 1.3, u1: 2.9, s0: 0.6, s1: 2.8, c0: [0.22, 0.2, 0.19], c1: [0.09, 0.082, 0.08], a: 0.28, drag: 0.6, buoy: 0.55 });
    addGlow(24, { t0: t0 + 0.2, spread: 0, delay: 2.4, life0: 0.5, life1: 1.0, x, y: 0.05, z, w: 0.7, h: 0.02, radial: 0, v0: 0, v1: 0, u0: 0.25, u1: 0.85, s0: 0.14, s1: 0.3, c0: [1.7, 0.6, 0.085], c1: [0.62, 0.1, 0.012], a: 0.75, buoy: 0.5, g: 0.4, drag: 0.2 });
    // slow column of smoke that keeps rising through the outro
    addSmoke(32, { t0: 44.7, spread: 0, delay: 2.2, life0: 3.6, life1: 5.6, x, y: 0.7, z, w: 0.5, h: 0.25, radial: 0.3, v0: 0.08, v1: 0.5, u0: 0.9, u1: 2.0, s0: 0.9, s1: 3.6, c0: [0.2, 0.18, 0.17], c1: [0.08, 0.075, 0.075], a: 0.2, drag: 0.5, buoy: 0.4 });
  }

  const smokeP = makePuffs(THREE, 1000, 'smoke');
  const glowP = makePuffs(THREE, 720, 'glow');
  const flameP = makePuffs(THREE, 240, 'flame');
  add(smokeP.mesh, glowP.mesh, flameP.mesh);

  // ---- camera keyframes over the whole take (global seconds, one continuous low, close move)
  const K = (T) => {
    const keys = [
      { T: -1.0, pos: [1.6, 2.5, 9.2], look: [0.0, 2.65, 0.6], fov: 54 },
      { T: 1.7, pos: [1.4, 2.55, 8.7], look: [0.0, 1.75, 0.55], fov: 52 },
      { T: 5.0, pos: [0.4, 2.8, 8.2], look: [0.05, 1.35, 0.5], fov: 50 },
      { T: 12.0, pos: [-1.7, 2.9, 8.1], look: [0.0, 1.25, 0.4], fov: 49 },
      { T: 20.0, pos: [1.5, 2.75, 7.7], look: [0.0, 1.2, 0.5], fov: 48 },
      { T: 27.5, pos: [-0.6, 2.6, 7.6], look: [0.0, 1.15, 0.5], fov: 48 },
      { T: 29.6, pos: [4.4, 2.5, 9.0], look: [3.9, 0.95, -1.3], fov: 54 },
      { T: 31.0, pos: [5.0, 2.45, 9.0], look: [4.2, 0.9, -1.0], fov: 53 },
      { T: 32.6, pos: [4.0, 2.3, 8.2], look: [3.0, 0.8, -0.5], fov: 50 },
      { T: 34.2, pos: [3.0, 2.25, 7.9], look: [1.4, 0.72, 0.3], fov: 48 },
      { T: 36.0, pos: [2.2, 2.4, 7.8], look: [1.05, 0.85, 0.45], fov: 47 },
      { T: 39.8, pos: [1.2, 2.7, 8.4], look: [0.3, 1.2, 0.3], fov: 48 },
      { T: 41.7, pos: [0.4, 2.75, 8.3], look: [0.05, 1.25, 0.2], fov: 47 },
      { T: 44.6, pos: [-0.8, 2.6, 8.0], look: [0.0, 1.05, 0.3], fov: 47 },
      { T: 47.2, pos: [0.8, 2.9, 8.6], look: [0.0, 1.25, 0.25], fov: 48 },
      { T: 58.0, pos: [-0.4, 3.6, 10.8], look: [0.0, 1.1, 0.25], fov: 47 },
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

    // ---- camera
    const c = K(T);
    let sx = 0, sy = 0;
    const shakeOf = (te, amp) => {
      const age = T - te;
      if (age < 0 || age > 1.4) return;
      const e = amp * Math.exp(-age * 4.2) * Math.sin(age * 46);
      sx += e; sy += e * 0.7 * Math.cos(age * 37);
    };
    for (let i = 0; i < NC; i += 7) shakeOf(cubeData[i].hit, 0.016);
    shakeOf(ev.bearing, 0.07); shakeOf(bRest, 0.03); shakeOf(ev.melon, 0.075); shakeOf(ev.melon + 1.25, 0.035);
    sx += Math.sin(T * 0.55) * 0.07 + Math.sin(T * 1.9 + 0.4) * 0.012; sy += Math.sin(T * 0.37 + 1.0) * 0.05 + Math.sin(T * 1.6 + 2.2) * 0.010;
    const calm = smooth(46.6, 48.2, T);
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
    let cubeFlash = 0;
    for (let i = 0; i < NC; i++) cubeFlash += flashEnv(cubeData[i].hit);
    flash.cubes.intensity = 1.6 * cubeFlash;
    flash.bearing.intensity = 14 * flashEnv(ev.bearing) + 4 * smooth(ev.bearing, bRest, T) * (1 - smooth(bSink - 1.0, bSink + 0.2, T));
    flash.melon.intensity = 7 * flashEnv(ev.melon) + 4.5 * smooth(ev.melon + 1.2, ev.melon + 1.7, T) * (1 - smooth(ev.melon + 2.6, ev.melon + 4.2, T));
    // impact glow cards
    const setGlow = (m, e, peak) => { m.material.opacity = peak * e; m.quaternion.copy(camera.quaternion); };
    setGlow(impactGlow.cubes, Math.min(cubeFlash, 3) / 3, 0.12);
    setGlow(impactGlow.bearing, flashEnv(ev.bearing), 0.1);
    setGlow(impactGlow.melon, flashEnv(ev.melon), 0.11);
    lavaGlow.material.opacity = 0.065 + 0.015 * Math.sin(T * 1.9);
    lavaGlow.quaternion.copy(camera.quaternion);

    // ---- 100 ice cubes: fall, hit, bob, melt away
    {
      const G = 40;
      for (let i = 0; i < NC; i++) {
        const q = cubeData[i], m = q.mesh;
        if (T < q.rel) { m.visible = false; continue; }
        const a = T - q.hit;
        if (a < 0) {
          const dt = T - q.rel;
          m.visible = true;
          m.position.set(q.sx + q.vx * dt, q.y0 - 0.5 * G * dt * dt, q.sz + q.vz * dt);
          m.rotation.set(q.r0 + dt * 4.5, q.r1 + dt * q.s2 * 4.0, q.r2 + dt * q.s1 * 3.0);
          m.scale.setScalar(q.s);
        } else if (a < 2.6) {
          m.visible = true;
          const sink = smooth(0.85, 2.35, a);
          const bob = Math.sin(a * 14 + i * 1.3) * 0.045 * Math.exp(-a * 1.5) * (1 - sink);
          const melt = smooth(0.8, 2.4, a);
          m.position.set(q.x, 0.36 - 0.34 * sink + bob, q.z);
          m.rotation.set(q.r0 + q.s1 * 0.9 + Math.sin(a * 3.1 + i) * 0.1, q.r1 + a * 0.35, q.r2 + q.s2 * 0.7 + Math.cos(a * 2.6 + i) * 0.1);
          m.scale.set(q.s * (1 + 0.26 * melt), q.s * Math.max(1 - 0.93 * melt, 0.03), q.s * (1 + 0.24 * melt));
        } else m.visible = false;
      }
    }
    iceMat.emissiveIntensity = 0.2 + 0.05 * Math.sin(T * 2.3);

    // ---- big steel bearing
    {
      const st = bearingState(T);
      if (!st) bearing.visible = false;
      else {
        bearing.visible = true;
        bearing.position.set(st.x, st.y, st.z);
        bearing.quaternion.setFromAxisAngle(bAxis, -st.dist / 0.95);
        bearing.scale.set(1 + 0.05 * st.sink, 1 - 0.09 * st.sink, 1 + 0.05 * st.sink);
        const heat = st.heat;
        const pulse = 0.85 + 0.15 * Math.sin(T * 9.0);
        for (const m of [bearSteel, bearDark]) {
          m.emissive.setRGB(1.0, 0.28 + 0.12 * heat, 0.035);
          m.emissiveIntensity = heat * (0.24 + 0.26 * smooth(ev.bearing + 1.0, bRest + 1.6, T)) * pulse * (1 - 0.35 * st.sink);
        }
        bearSteel.color.setRGB(lerp(0.73, 0.95, heat * 0.25), lerp(0.75, 0.52, heat * 0.25), lerp(0.79, 0.25, heat * 0.25));
      }
    }

    // ---- whole watermelon
    {
      const te = ev.melon, G = 40;
      if (T < te - 0.9) { melon.visible = false; }
      else if (T < te) {
        const dt = T - (te - Math.sqrt(2 * (10.0 - 0.95) / G));
        melon.visible = true;
        wholeMesh.visible = true; halfA.visible = false; halfB.visible = false;
        melon.position.set(0.05, 10.0 - 0.5 * G * dt * dt, -0.1);
        melon.rotation.set(0.5 + dt * 2.2, 0.4 + dt * 1.3, 0.25 - dt * 1.7);
        melon.scale.setScalar(1);
        rindMat.emissive.setHex(0x000000); rindMat.emissiveIntensity = 0;
        fleshMat.emissive.setHex(0x000000); fleshMat.emissiveIntensity = 0;
      } else if (T < te + 4.4) {
        const a = T - te;
        melon.visible = true;
        const split = smooth(0.95, 1.35, a);
        const hop = Math.exp(-a * 2.2) * Math.abs(Math.sin(a * 5.2)) * 0.4;
        const sink = smooth(2.7, 4.25, a);
        const char = smooth(0.9, 2.1, a);
        melon.position.set(0.05 + 0.1 * Math.sin(a * 1.4) * (1 - sink), 0.92 + hop - 2.2 * sink, -0.1);
        melon.rotation.set(0.15 * Math.sin(a * 2.8) * (1 - sink), 0.4 + a * 0.16 * (1 - split), 0.2 * Math.cos(a * 2.3) * (1 - sink));
        wholeMesh.visible = split < 0.02;
        halfA.visible = split >= 0.02; halfB.visible = split >= 0.02;
        // the halves fall apart left and right and swing their red faces toward the camera
        const sep = 0.36 * split + 0.24 * smooth(1.35, 2.4, a);
        halfA.position.set(sep, -0.06 * split, 0.04 * split);
        halfB.position.set(-sep, -0.06 * split, -0.03 * split);
        halfA.rotation.set(0.08 * split, 0.78 * split, -0.42 * split);
        halfB.rotation.set(0.08 * split, -0.62 * split, 0.36 * split);
        const sc = 1 - 0.18 * sink;
        if (split < 0.02) melon.scale.setScalar(1);
        else melon.scale.set(1.2 * sc, 0.97 * sc, 1.04 * sc);
        rindMat.emissive.setRGB(1.0, 0.3, 0.04);
        rindMat.emissiveIntensity = char * 0.1 * (1 - 0.6 * sink);
        fleshMat.emissive.setRGB(1.0, 0.26, 0.03);
        fleshMat.emissiveIntensity = char * 0.18 * (1 - 0.55 * sink);
      } else melon.visible = false;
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
      // bearing rolling trail + sink steam (follows the ball)
      for (let j = 1; j <= 10; j++) {
        const Td = T - 0.09 * j;
        const bp = Td >= bEnter ? bearingState(Td) : null;
        if (!bp) continue;
        const k = 1 - j / 11;
        glowP.push(bp.x + Math.sin(j * 2.1 + T * 3) * 0.14, bp.y + 0.2 + 0.05 * j, bp.z + Math.cos(j * 1.7) * 0.14, 0.12 * (0.6 + 0.4 * k), 0.55 * k, [2.4, 0.85, 0.12]);
        if (j % 2 === 0) smokeP.push(bp.x + 0.2 * Math.sin(j + T), bp.y + 0.35 + 0.1 * j, bp.z, 0.55 + 0.12 * j, 0.2 * k, [0.3, 0.26, 0.24]);
      }
      glowP.commit(); smokeP.commit();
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
        const fin = smooth(0, q.fadeIn, k), fout = 1 - smooth(0.52, 1.0, k);
        const a = q.a * fin * fout * (0.7 + 0.3 * Math.sin(age * 22 + q.seed * 3));
        const s = lerp(q.s0, q.s1, 1 - Math.pow(1 - k, 1.6));
        // the flames sit on the melon and sink with it
        const sinkF = 1 - 0.9 * smooth(ev.melon + 2.7, ev.melon + 4.1, T);
        flameP.push(x, 0.55 + (y - 0.5) * sinkF, z, s, a, mix3(q.c0, q.c1, k));
      }
      flameP.commit();
    }
  };
}

export const scenes = {
  crater(ctx, params) { return buildCrater(ctx, params); },
};
