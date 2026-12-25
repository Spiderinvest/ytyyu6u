// Lava Lab Short 6: "Cement vs Lava". One continuous low, close crater take. Four new drops:
// wet concrete poured from a bucket, a cured concrete block, a steel rebar rod, and a hollow cinder block.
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
  f.gauss = () => (f() + f() + f() + f() - 2) / 0.577;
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

// soft billboard puffs: smoke/steam (normal blending), glow embers/sparks (additive)
function makePuffs(THREE, capacity, mode) {
  const additive = mode !== 'smoke';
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
  const frag = `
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
        mv.xy += vec2(corner.x, corner.y) * aSize;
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

// hand-mixed concrete texture: mottled grey with aggregate stones
function concreteTex(THREE, seed, base = '#8e8a82') {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const r = rng2(seed);
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 950; i++) {
    const x = r() * 128, y = r() * 128, s = r.range(1, 3.2);
    const v = Math.floor(r.range(86, 196));
    g.fillStyle = `rgba(${v},${v - 3},${v - 9},${r.range(0.2, 0.65)})`;
    g.fillRect(x, y, s, s);
  }
  for (let i = 0; i < 80; i++) {
    const x = r() * 128, y = r() * 128, s = r.range(1.3, 3.4);
    const v = Math.floor(r.range(130, 215));
    g.fillStyle = `rgba(${v},${v - 6},${v - 13},0.82)`;
    g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// dark rusty steel texture
function steelTex(THREE, seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const r = rng2(seed);
  g.fillStyle = '#565a60'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) {
    const x = r() * 128, y = r() * 128, s = r.range(1, 4);
    const rust = r() < 0.34;
    g.fillStyle = rust ? `rgba(${Math.floor(r.range(96, 150))},${Math.floor(r.range(46, 78))},${Math.floor(r.range(20, 38))},0.55)` : `rgba(${Math.floor(r.range(70, 150))},${Math.floor(r.range(72, 152))},${Math.floor(r.range(78, 160))},0.4)`;
    g.fillRect(x, y, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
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

  // ---- night sky dome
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
    new THREE.Vector4(0.05, -0.05, ev.pour, 0.20),
    new THREE.Vector4(0.1, -0.15, ev.block, 0.34),
    new THREE.Vector4(0.05, 0.35, ev.rebar, 0.40),
    new THREE.Vector4(-0.05, 0.1, ev.cinder, 0.58),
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
    pour: makeGlow('#ffcf9a', 9.5, 5.8, 0), block: makeGlow('#ff9a4a', 10, 6.2, 0),
    rebar: makeGlow('#ff5a20', 10.5, 6.6, 0), cinder: makeGlow('#ffb060', 10.5, 6.6, 0),
  };
  impactGlow.pour.position.set(0.05, 1.0, -0.05);
  impactGlow.block.position.set(0.1, 1.1, -0.15);
  impactGlow.rebar.position.set(0.05, 1.1, 0.35);
  impactGlow.cinder.position.set(-0.05, 1.15, 0.1);

  // impact flash lights
  const flash = {
    pour: new THREE.PointLight(0xffc890, 0, 24, 2), block: new THREE.PointLight(0xff8a3a, 0, 24, 2),
    rebar: new THREE.PointLight(0xff5a1a, 0, 26, 2), cinder: new THREE.PointLight(0xffb060, 0, 24, 2),
  };
  flash.pour.position.set(0.05, 1.3, -0.05); flash.block.position.set(0.1, 1.3, -0.15);
  flash.rebar.position.set(0.05, 1.3, 0.35); flash.cinder.position.set(-0.05, 1.3, 0.1);
  Object.values(flash).forEach((l) => add(l));
  const hotRebar = new THREE.PointLight(0xff4a12, 0, 22, 2); hotRebar.position.set(0.05, 1.4, 0.35); add(hotRebar);
  const hotBlock = new THREE.PointLight(0xff7a2a, 0, 22, 2); hotBlock.position.set(0.1, 1.3, -0.15); add(hotBlock);
  const hotCinder = new THREE.PointLight(0xff8a3a, 0, 22, 2); hotCinder.position.set(-0.05, 1.3, 0.1); add(hotCinder);

  const cementBase = concreteTex(THREE, 6101, '#8f8b83');
  const cementDark = concreteTex(THREE, 6102, '#77736c');
  const steelMap = steelTex(THREE, 6103);

  // ---- 1. tipped steel bucket pouring wet concrete (hook: already pouring at frame 0)
  const G = 16;
  const pourX = 0.05, pourZ = -0.05;
  const bucket = new THREE.Group();
  {
    const steel = new THREE.MeshStandardMaterial({ color: '#7c848d', roughness: 0.42, metalness: 0.85 });
    const dirty = new THREE.MeshStandardMaterial({ color: '#8b877e', roughness: 0.9, metalness: 0.1 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.50, 1.0, 24, 1, true), steel); bucket.add(body);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.50, 24), steel); bottom.rotation.x = Math.PI / 2; bottom.position.y = -0.5; bucket.add(bottom);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 26), steel); rim.rotation.x = Math.PI / 2; rim.position.y = 0.5; bucket.add(rim);
    const res = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.47, 0.34, 24, 1, true), dirty); res.position.y = -0.32; bucket.add(res);
    for (const yy of [-0.34, 0.04]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.028, 6, 26), steel); band.rotation.x = Math.PI / 2; band.position.y = yy; bucket.add(band);
    }
    const bail = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 6, 22, Math.PI), steel); bail.position.y = 0.5; bucket.add(bail);
  }
  add(bucket);
  const BX = 0.98, BY = 4.78, BZ = 0.48;
  const lipX = 0.42, lipY = 4.50, lipZ = 0.42;
  const pourFall = Math.sqrt(2 * (lipY - 0.36) / G);
  const POUR_N = 56, pourSpawn = [], pourLand = [], pourJit = [];
  {
    const pc = rng2(6111);
    const s0 = ev.pour - pourFall, s1 = 4.35;
    for (let i = 0; i < POUR_N; i++) {
      pourSpawn.push(lerp(s0, s1, i / (POUR_N - 1)));
      pourLand.push(pourSpawn[i] + pourFall);
      pourJit.push([pc.range(-0.10, 0.10), pc.range(-0.16, 0.14), pc.range(0.14, 0.21), pc.range(0, TAU)]);
    }
  }
  const wetMat = new THREE.MeshStandardMaterial({ map: cementBase, color: '#c4c1b6', roughness: 0.3, metalness: 0.0 });
  const streamMesh = [];
  {
    const sg = new THREE.SphereGeometry(1, 12, 9);
    for (let i = 0; i < POUR_N; i++) {
      const m = new THREE.Mesh(sg, wetMat);
      m.visible = false;
      add(m);
      streamMesh.push(m);
    }
  }
  // the wet mound on the lava, then 8 broken chunks that sink
  const mound = new THREE.Group();
  const moundMat = new THREE.MeshStandardMaterial({ map: cementBase, color: '#b9b5a9', roughness: 0.34, metalness: 0 });
  let moundMain, moundLobes = [];
  {
    moundMain = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 12), moundMat);
    mound.add(moundMain);
    const lr = rng2(6121);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + lr.range(-0.35, 0.35);
      const lb = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 9), moundMat);
      lb.userData = { a, r: lr.range(0.55, 0.92), s: lr.range(0.32, 0.5), t: lr.range(0.7, 1.1) };
      mound.add(lb); moundLobes.push(lb);
    }
  }
  add(mound);
  const CH_N = 8, chunkData = [], chunkMesh = [];
  {
    const cr = rng2(6131);
    const cg = new THREE.IcosahedronGeometry(1, 0);
    for (let i = 0; i < CH_N; i++) {
      const a = (i / CH_N) * TAU + cr.range(-0.3, 0.3);
      const rad = cr.range(0.15, 0.95);
      const d = {
        ox: Math.cos(a) * rad * 1.05, oz: Math.sin(a) * rad * 0.85,
        s: cr.range(0.26, 0.44), sink0: 7.35 + cr.range(0, 0.85), sinkD: cr.range(1.25, 1.75),
        r0: [cr.range(0, TAU), cr.range(0, TAU), cr.range(0, TAU)],
        sp: [cr.range(-1.9, 1.9), cr.range(-1.5, 1.5), cr.range(-2.1, 2.1)],
        mat: new THREE.MeshStandardMaterial({ map: cr() < 0.5 ? cementBase : cementDark, color: '#b6b2a6', roughness: 0.5, metalness: 0 }),
      };
      const m = new THREE.Mesh(cg, d.mat);
      m.scale.set(d.s * 1.15, d.s * 0.62, d.s);
      m.visible = false;
      add(m);
      chunkData.push(d); chunkMesh.push(m);
    }
  }

  // ---- 2. cured concrete block (hits, glows, cracks, splits in two, both halves sink)
  const G2 = 40;
  const blkX = 0.1, blkZ = -0.15;
  const blkY0 = 8.6, blkFall = Math.sqrt(2 * (blkY0 - 0.60) / G2);
  const blockHalves = [];
  {
    const tex = concreteTex(THREE, 6141, '#96928a');
    const mkMat = () => new THREE.MeshStandardMaterial({ map: tex, color: '#b8b4a8', roughness: 0.86, metalness: 0.02, emissive: '#000000', emissiveIntensity: 0 });
    const bm = mkMat(), bm2 = mkMat();
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.80, 1.18, 1.06), sx < 0 ? bm : bm2);
      // bevel chips: small corner stones knocked off the edges
      g.add(m);
      const cr = rng2(6142 + (sx < 0 ? 0 : 7));
      for (let i = 0; i < 6; i++) {
        const chip = new THREE.Mesh(new THREE.IcosahedronGeometry(cr.range(0.05, 0.095), 0), sx < 0 ? bm : bm2);
        chip.position.set(cr.range(-0.38, 0.38), cr.range(0.52, 0.62) * (cr() < 0.5 ? 1 : -1), cr.range(-0.48, 0.48));
        g.add(chip);
      }
      const fm = new THREE.Mesh(new THREE.BoxGeometry(0.80, 1.18, 1.06), sx < 0 ? bm : bm2);
      g.userData = { sx, mat: sx < 0 ? bm : bm2 };
      add(g);
      blockHalves.push(g);
    }
  }
  // glowing crack line across the front face before the split
  const crackMat = new THREE.MeshBasicMaterial({ color: '#ff7a20', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const crackMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 1.18), crackMat);
  crackMesh.position.set(blkX, 0.62, blkZ + 0.538);
  add(crackMesh);
  // glowing gap between the halves after the split
  const gapMat = new THREE.MeshBasicMaterial({ color: '#ff6a18', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const gapMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.12), gapMat);
  gapMesh.position.set(blkX, 1.0, blkZ);
  add(gapMesh);

  // ---- 3. steel rebar rod (ribbed, heats red, bends, sinks)
  const rbX = 0.05, rbZ = 0.35;
  const rbY0 = 8.2, rbFall = Math.sqrt(2 * (rbY0 - 0.55) / G2);
  const rebarG = new THREE.Group();
  const RB_SEG = 12, RB_LEN = 0.29, RB_HALF = (RB_SEG * RB_LEN) / 2;
  const rbMat = new THREE.MeshStandardMaterial({ map: steelMap, color: '#9a9ca2', roughness: 0.46, metalness: 0.72, emissive: '#000000', emissiveIntensity: 0 });
  const ribMat = new THREE.MeshStandardMaterial({ color: '#8b8e94', roughness: 0.5, metalness: 0.7, emissive: '#000000', emissiveIntensity: 0 });
  const rbSegs = [];
  {
    const segGeo = new THREE.CylinderGeometry(0.135, 0.135, RB_LEN * 1.04, 12);
    segGeo.rotateZ(Math.PI / 2);
    const ribGeo = new THREE.TorusGeometry(0.145, 0.028, 5, 12);
    for (let j = 0; j < RB_SEG; j++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(segGeo, rbMat));
      for (const dx of [-0.085, 0.085]) {
        const rib = new THREE.Mesh(ribGeo, ribMat);
        rib.rotation.y = Math.PI / 2; rib.position.x = dx;
        g.add(rib);
      }
      rebarG.add(g); rbSegs.push(g);
    }
    // cut ends
    for (const sx of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.136, 12), new THREE.MeshStandardMaterial({ color: '#6f7278', roughness: 0.5, metalness: 0.7, emissive: '#000000', emissiveIntensity: 0 }));
      cap.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2; cap.position.x = sx * RB_HALF * 1.0;
      rebarG.add(cap);
      (rebarG.userData.caps ??= []).push(cap);
    }
  }
  add(rebarG);

  // ---- 4. hollow cinder block (two open cores, floats, fills with lava, tips and sinks)
  const cbX = -0.05, cbZ = 0.1;
  const cbY0 = 8.8, cbFall = Math.sqrt(2 * (cbY0 - 0.4) / G2);
  const cinderG = new THREE.Group();
  let cbMat, lavaFill = [], lavaFillMat;
  {
    cbMat = new THREE.MeshStandardMaterial({ map: cementDark, color: '#a9a59a', roughness: 0.9, metalness: 0.02, emissive: '#000000', emissiveIntensity: 0 });
    const addBox = (w, h, d, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cbMat);
      m.position.set(x, y, z); cinderG.add(m);
    };
    addBox(1.6, 0.14, 1.0, 0, -0.33, 0);        // bottom slab
    addBox(0.16, 0.8, 1.0, -0.72, 0, 0);        // left wall
    addBox(0.16, 0.8, 1.0, 0.72, 0, 0);         // right wall
    addBox(0.16, 0.8, 1.0, 0, 0, 0);            // middle web
    addBox(1.6, 0.8, 0.08, 0, 0, 0.46);         // front wall
    addBox(1.6, 0.8, 0.08, 0, 0, -0.46);        // back wall
    // dark inner floor of each core
    const dark = new THREE.MeshStandardMaterial({ color: '#141110', roughness: 1 });
    for (const cx of [-0.36, 0.36]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.82), dark);
      f.rotation.x = -Math.PI / 2; f.position.set(cx, -0.25, 0); cinderG.add(f);
    }
    // glowing lava that fills both cores
    lavaFillMat = new THREE.MeshBasicMaterial({ color: '#ff7a1e', transparent: true, opacity: 0.95, fog: false });
    for (const cx of [-0.36, 0.36]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.84), lavaFillMat);
      f.rotation.x = -Math.PI / 2; f.position.set(cx, -0.24, 0);
      cinderG.add(f); lavaFill.push(f);
    }
  }
  add(cinderG);

  // ---- particle specs
  const rr = rng2(71203);
  const smokeSpecs = [], glowSpecs = [];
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
  // ambient embers rising from the whole crater (looping)
  addGlow(120, { t0: 0, spread: 0, life0: 3.2, life1: 6.2, x: 0, y: 0.25, z: 0, w: 5.2, h: 0.3, radial: 0, v0: 0, v1: 0, u0: 0.7, u1: 2.3, s0: 0.05, s1: 0.03, c0: [1.5, 0.55, 0.1], c1: [0.65, 0.1, 0.014], a: 0.6, buoy: 0.25, drag: 0.3, wind: [0.3, 0, -0.15], loop: true, fadeIn: 0.15, flick: 1 });
  addGlow(30, { t0: 43.4, spread: 0, life0: 4.4, life1: 7.2, x: 0, y: 0.25, z: 0, w: 4.6, h: 0.3, radial: 0, v0: 0, v1: 0, u0: 0.8, u1: 2.4, s0: 0.085, s1: 0.045, c0: [1.7, 0.6, 0.1], c1: [0.7, 0.11, 0.014], a: 0.68, buoy: 0.26, drag: 0.3, wind: [0.3, 0, -0.15], loop: true, fadeIn: 0.15, flick: 1 });
  const vents = [[3.4, -2.6], [-3.8, -2.0], [-0.4, -4.3]];
  for (const [vx, vz] of vents) {
    addSmoke(16, { t0: 0, spread: 0, delay: 5.2, life0: 4.2, life1: 5.4, x: vx, y: 0.15, z: vz, w: 0.25, h: 0.1, radial: 0.2, v0: 0.05, v1: 0.3, u0: 0.6, u1: 1.05, s0: 1.2, s1: 4.6, c0: [0.13, 0.1, 0.095], c1: [0.07, 0.06, 0.06], a: 0.06, drag: 0.5, wind: [1.1, 0, -0.55], loop: true, fadeIn: 0.2 });
  }

  // POUR: a little grey steam and orange fizz for every blob that lands
  for (let i = 0; i < POUR_N; i++) {
    const land = pourLand[i];
    addSmoke(2, { t0: land, spread: 0.04, life0: 0.55, life1: 1.3, x: pourX, y: 0.42, z: pourZ, w: 0.34, h: 0.1, radial: 0.35, v0: 0.15, v1: 0.9, u0: 0.8, u1: 2.1, s0: 0.3, s1: 1.25, c0: [0.62, 0.6, 0.57], c1: [0.29, 0.28, 0.27], a: 0.21, drag: 0.85, buoy: 0.55 });
    addGlow(3, { t0: land, spread: 0.02, life0: 0.35, life1: 0.85, x: pourX, y: 0.35, z: pourZ, w: 0.4, h: 0.08, v0: 0.8, v1: 2.8, u0: 0.9, u1: 3.4, s0: 0.065, s1: 0.02, c0: [2.2, 1.15, 0.42], c1: [1.0, 0.22, 0.04], a: 0.7, g: -8.5, drag: 0.6 });
  }
  addSmoke(28, { t0: 1.4, spread: 0, delay: 3.8, life0: 1.6, life1: 3.0, x: pourX, y: 0.6, z: pourZ, w: 0.6, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.7, u0: 0.8, u1: 2.2, s0: 0.55, s1: 2.4, c0: [0.5, 0.47, 0.44], c1: [0.22, 0.2, 0.2], a: 0.2, drag: 0.6, buoy: 0.55 });
  for (let i = 0; i < CH_N; i++) {
    const d = chunkData[i], t0 = d.sink0 + 0.25;
    addSmoke(7, { t0, spread: 0.25, life0: 0.9, life1: 2.0, x: pourX + d.ox, y: 0.4, z: pourZ + d.oz, w: 0.3, h: 0.1, radial: 0.35, v0: 0.2, v1: 1.2, u0: 0.9, u1: 2.5, s0: 0.32, s1: 1.5, c0: [0.55, 0.52, 0.48], c1: [0.24, 0.22, 0.21], a: 0.22, drag: 0.8, buoy: 0.55 });
    addGlow(5, { t0, spread: 0.2, life0: 0.4, life1: 1.0, x: pourX + d.ox, y: 0.38, z: pourZ + d.oz, w: 0.3, h: 0.08, v0: 1.0, v1: 3.4, u0: 1.2, u1: 4.2, s0: 0.075, s1: 0.022, c0: [2.2, 1.05, 0.38], c1: [0.95, 0.2, 0.04], a: 0.74, g: -8.5, drag: 0.6 });
  }

  // BLOCK: hard impact, spall chips, crack burst, slow half sinks
  {
    const t0 = ev.block, x = blkX, z = blkZ;
    addSmoke(30, { t0, spread: 0.06, life0: 1.0, life1: 2.2, x, y: 0.45, z, w: 0.6, h: 0.2, v0: 0.7, v1: 2.4, u0: 1.1, u1: 3.0, s0: 0.38, s1: 1.9, c0: [0.56, 0.52, 0.48], c1: [0.22, 0.2, 0.2], a: 0.25, drag: 1.05, buoy: 0.55 });
    addGlow(42, { t0, spread: 0.05, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.55, h: 0.12, v0: 1.5, v1: 5.2, u0: 1.6, u1: 6.4, s0: 0.09, s1: 0.028, c0: [2.3, 1.1, 0.35], c1: [0.9, 0.18, 0.03], a: 0.84, g: -9.5, drag: 0.55 });
    // spall chips fly off as it cracks
    addGlow(22, { t0: t0 + 3.7, spread: 0, delay: 1.6, life0: 0.45, life1: 0.95, x, y: 1.0, z, w: 0.45, h: 0.4, v0: 0.5, v1: 1.9, u0: 0.8, u1: 3.4, s0: 0.075, s1: 0.03, c0: [2.2, 1.0, 0.32], c1: [0.9, 0.2, 0.04], a: 0.75, g: -8.5, drag: 0.7 });
    addSmoke(18, { t0: t0 + 3.8, spread: 0, delay: 1.2, life0: 1.1, life1: 2.2, x, y: 0.9, z, w: 0.5, h: 0.3, radial: 0.4, v0: 0.15, v1: 0.9, u0: 1.0, u1: 2.6, s0: 0.42, s1: 2.0, c0: [0.48, 0.45, 0.42], c1: [0.2, 0.18, 0.18], a: 0.22, drag: 0.7, buoy: 0.55 });
    addSmoke(40, { t0: t0 + 5.6, spread: 0, delay: 3.0, life0: 1.8, life1: 3.4, x, y: 0.55, z, w: 0.8, h: 0.25, radial: 0.4, v0: 0.15, v1: 0.9, u0: 1.0, u1: 2.8, s0: 0.6, s1: 2.8, c0: [0.45, 0.42, 0.4], c1: [0.19, 0.17, 0.17], a: 0.24, drag: 0.6, buoy: 0.55 });
    addGlow(18, { t0: t0 + 5.6, spread: 0, delay: 2.6, life0: 0.5, life1: 1.1, x, y: 0.4, z, w: 0.7, h: 0.1, v0: 0.8, v1: 2.8, u0: 1.2, u1: 4.0, s0: 0.08, s1: 0.026, c0: [2.2, 1.0, 0.32], c1: [0.9, 0.2, 0.04], a: 0.72, g: -8.5, drag: 0.6 });
  }

  // REBAR: orange spark fountain, then a steady steam column while it glows and sinks
  {
    const t0 = ev.rebar, x = rbX, z = rbZ;
    addSmoke(30, { t0, spread: 0.06, life0: 1.0, life1: 2.3, x, y: 0.45, z, w: 0.9, h: 0.15, v0: 0.8, v1: 2.6, u0: 1.1, u1: 3.0, s0: 0.36, s1: 1.85, c0: [0.5, 0.46, 0.44], c1: [0.2, 0.18, 0.18], a: 0.23, drag: 1.05, buoy: 0.55 });
    addGlow(56, { t0, spread: 0.06, life0: 0.55, life1: 1.35, x, y: 0.35, z, w: 1.0, h: 0.12, v0: 1.8, v1: 6.0, u0: 2.0, u1: 7.0, s0: 0.1, s1: 0.03, c0: [2.4, 0.95, 0.28], c1: [0.9, 0.16, 0.03], a: 0.86, g: -9.5, drag: 0.5 });
    addSmoke(34, { t0: t0 + 1.4, spread: 0, delay: 2.6, life0: 1.8, life1: 3.4, x, y: 0.7, z, w: 0.85, h: 0.2, radial: 0.35, v0: 0.12, v1: 0.8, u0: 1.1, u1: 3.0, s0: 0.55, s1: 2.7, c0: [0.44, 0.4, 0.38], c1: [0.18, 0.16, 0.16], a: 0.24, drag: 0.6, buoy: 0.55 });
    addSmoke(24, { t0: t0 + 4.2, spread: 0, delay: 1.8, life0: 1.6, life1: 3.0, x, y: 0.6, z, w: 0.6, h: 0.2, radial: 0.35, v0: 0.12, v1: 0.8, u0: 1.0, u1: 2.6, s0: 0.5, s1: 2.3, c0: [0.46, 0.43, 0.4], c1: [0.2, 0.18, 0.18], a: 0.22, drag: 0.6, buoy: 0.55 });
    addGlow(20, { t0: t0 + 4.0, spread: 0, delay: 2.0, life0: 0.5, life1: 1.2, x, y: 0.35, z, w: 0.6, h: 0.08, v0: 0.8, v1: 2.8, u0: 1.2, u1: 4.2, s0: 0.075, s1: 0.024, c0: [2.3, 0.9, 0.25], c1: [0.9, 0.18, 0.03], a: 0.72, g: -8.5, drag: 0.6 });
  }

  // CINDER BLOCK: big splash, steam from both cores, a rising white-grey column while it floats and tips
  {
    const t0 = ev.cinder, x = cbX, z = cbZ;
    addSmoke(42, { t0, spread: 0.07, life0: 1.1, life1: 2.5, x, y: 0.5, z, w: 0.8, h: 0.25, v0: 0.8, v1: 2.7, u0: 1.15, u1: 3.2, s0: 0.42, s1: 2.05, c0: [0.68, 0.65, 0.61], c1: [0.3, 0.28, 0.27], a: 0.26, drag: 1.0, buoy: 0.55 });
    addGlow(40, { t0, spread: 0.06, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.7, h: 0.14, v0: 1.5, v1: 5.2, u0: 1.6, u1: 6.2, s0: 0.09, s1: 0.028, c0: [2.35, 1.15, 0.4], c1: [0.9, 0.2, 0.04], a: 0.82, g: -9.2, drag: 0.55 });
    addSmoke(28, { t0: t0 + 1.3, spread: 0, delay: 2.6, life0: 1.6, life1: 3.0, x, y: 0.85, z, w: 0.55, h: 0.15, radial: 0.3, v0: 0.15, v1: 0.9, u0: 1.2, u1: 3.2, s0: 0.42, s1: 2.2, c0: [0.7, 0.67, 0.63], c1: [0.3, 0.28, 0.27], a: 0.24, drag: 0.7, buoy: 0.6 });
    addSmoke(34, { t0: t0 + 3.6, spread: 0, delay: 3.2, life0: 1.8, life1: 3.4, x, y: 0.9, z, w: 0.5, h: 0.15, radial: 0.3, v0: 0.12, v1: 0.8, u0: 1.2, u1: 3.1, s0: 0.5, s1: 2.5, c0: [0.68, 0.65, 0.61], c1: [0.29, 0.27, 0.26], a: 0.23, drag: 0.6, buoy: 0.55 });
    addGlow(20, { t0: t0 + 3.6, spread: 0, delay: 2.8, life0: 0.5, life1: 1.2, x, y: 0.7, z, w: 0.45, h: 0.1, v0: 0.9, v1: 3.0, u0: 1.4, u1: 4.2, s0: 0.075, s1: 0.024, c0: [2.3, 1.05, 0.34], c1: [0.9, 0.2, 0.04], a: 0.72, g: -8.2, drag: 0.6 });
    addSmoke(32, { t0: t0 + 5.6, spread: 0, delay: 2.6, life0: 2.2, life1: 3.8, x, y: 0.7, z, w: 0.55, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.8, u0: 1.1, u1: 2.8, s0: 0.6, s1: 2.9, c0: [0.42, 0.39, 0.37], c1: [0.17, 0.15, 0.15], a: 0.24, drag: 0.6, buoy: 0.55 });
    addSmoke(28, { t0: 38.4, spread: 0, delay: 2.2, life0: 3.6, life1: 5.6, x, y: 0.7, z, w: 0.5, h: 0.25, radial: 0.3, v0: 0.08, v1: 0.5, u0: 0.9, u1: 2.0, s0: 0.9, s1: 3.6, c0: [0.34, 0.32, 0.3], c1: [0.11, 0.1, 0.1], a: 0.2, drag: 0.5, buoy: 0.4 });
  }

  const smokeP = makePuffs(THREE, 1200, 'smoke');
  const glowP = makePuffs(THREE, 800, 'glow');
  add(smokeP.mesh, glowP.mesh);

  // ---- camera keyframes over the whole take (same low, close move as Short 05)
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

    // ---- camera
    const c = K(T);
    let sx = 0, sy = 0;
    const shakeOf = (te, amp) => {
      const age = T - te;
      if (age < 0 || age > 1.4) return;
      const e = amp * Math.exp(-age * 4.2) * Math.sin(age * 46);
      sx += e; sy += e * 0.7 * Math.cos(age * 37);
    };
    shakeOf(ev.pour, 0.05); shakeOf(ev.block, 0.085); shakeOf(ev.rebar, 0.07); shakeOf(ev.cinder, 0.09);
    for (let i = 0; i < CH_N; i++) shakeOf(chunkData[i].sink0 + 0.3, 0.014);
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
    const pourAlive = 1 - smooth(4.5, 5.6, T);
    flash.pour.intensity = 2.5 * flashEnv(ev.pour) + 0.9 * smooth(ev.pour + 0.1, ev.pour + 1.2, T) * (pourAlive + 0.35 * smooth(7.3, 8.4, T) * (1 - smooth(9.6, 10.4, T)));
    flash.block.intensity = 6 * flashEnv(ev.block) + 2.5 * smooth(ev.block + 0.3, ev.block + 1.4, T) * (1 - smooth(ev.block + 7.4, ev.block + 9.6, T));
    flash.rebar.intensity = 6 * flashEnv(ev.rebar) + 2.5 * smooth(ev.rebar + 0.25, ev.rebar + 1.2, T) * (1 - smooth(ev.rebar + 4.8, ev.rebar + 6.4, T));
    flash.cinder.intensity = 6 * flashEnv(ev.cinder) + 2.5 * smooth(ev.cinder + 0.3, ev.cinder + 1.3, T) * (1 - smooth(ev.cinder + 8.4, ev.cinder + 10.2, T));
    hotRebar.intensity = 8 * smooth(ev.rebar + 0.25, ev.rebar + 1.4, T) * (1 - smooth(ev.rebar + 4.6, ev.rebar + 6.2, T)) * (0.86 + 0.14 * Math.sin(T * 9));
    hotBlock.intensity = 3.5 * smooth(ev.block + 0.6, ev.block + 1.6, T) * (1 - smooth(ev.block + 7.6, ev.block + 9.2, T)) * (0.86 + 0.14 * Math.sin(T * 8));
    hotCinder.intensity = 3.5 * smooth(ev.cinder + 0.6, ev.cinder + 1.6, T) * (1 - smooth(ev.cinder + 8.4, ev.cinder + 10.0, T)) * (0.86 + 0.14 * Math.sin(T * 7));
    // impact glow cards
    const setGlow = (m, e, peak) => { m.material.opacity = peak * e; m.quaternion.copy(camera.quaternion); };
    setGlow(impactGlow.pour, flashEnv(ev.pour) + 0.35 * smooth(ev.pour + 0.3, ev.pour + 1.2, T) * pourAlive, 0.05);
    setGlow(impactGlow.block, flashEnv(ev.block) + 0.5 * smooth(ev.block + 0.5, ev.block + 1.4, T) * (1 - smooth(ev.block + 7.4, ev.block + 9.6, T)), 0.075);
    setGlow(impactGlow.rebar, flashEnv(ev.rebar) + 0.55 * smooth(ev.rebar + 0.5, ev.rebar + 1.4, T) * (1 - smooth(ev.rebar + 4.8, ev.rebar + 6.4, T)), 0.085);
    setGlow(impactGlow.cinder, flashEnv(ev.cinder) + 0.45 * smooth(ev.cinder + 0.5, ev.cinder + 1.4, T) * (1 - smooth(ev.cinder + 8.4, ev.cinder + 10.2, T)), 0.075);
    lavaGlow.material.opacity = 0.065 + 0.015 * Math.sin(T * 1.9);
    lavaGlow.quaternion.copy(camera.quaternion);

    // ---- 1. bucket, pouring stream, wet mound, broken chunks
    {
      const bucketOn = T < 7.2;
      bucket.visible = bucketOn;
      if (bucketOn) {
        const lift = 3.4 * smooth(5.4, 7.0, T);
        bucket.position.set(BX + 0.05 * Math.sin(T * 3.1), BY + lift + 0.04 * Math.sin(T * 5.3), BZ);
        bucket.rotation.set(0.12 * Math.sin(T * 2.2), 0.3 + 0.06 * Math.sin(T * 2.7), 2.0 + 0.06 * Math.sin(T * 6.4));
      }
      // stream
      for (let i = 0; i < POUR_N; i++) {
        const m = streamMesh[i], age = T - pourSpawn[i];
        if (age < 0 || age > pourFall) { m.visible = false; continue; }
        const k = age / pourFall, j = pourJit[i];
        const x = lerp(lipX, pourX + j[0], k), y = lipY - 0.5 * G * age * age, z = lerp(lipZ, pourZ + j[1], k);
        m.visible = true;
        m.position.set(x + 0.015 * Math.sin(age * 13 + j[3]), y, z + 0.015 * Math.cos(age * 11 + j[3]));
        const r = j[2] * (0.86 + 0.2 * (1 - k));
        m.scale.set(r, r * (1.35 + 2.9 * k), r);
        m.rotation.set(age * 2.1 + j[3], age * 1.7, j[3]);
      }
      // wet mound grows, then sets (darker, drier)
      const mOn = T >= ev.pour - 0.02 && T < 7.55;
      mound.visible = mOn;
      if (mOn) {
        const s = Math.max(0.04, smooth(ev.pour, 5.3, T));
        const wet = 1 - smooth(5.2, 7.3, T);
        moundMat.color.setRGB(lerp(0.60, 0.73, wet), lerp(0.59, 0.71, wet), lerp(0.56, 0.66, wet));
        moundMat.roughness = lerp(0.62, 0.32, wet);
        moundMain.position.set(pourX, 0.34 + 0.10 * s, pourZ);
        moundMain.scale.set(1.18 * s, 0.30 * s, 1.0 * s);
        for (let i = 0; i < moundLobes.length; i++) {
          const lb = moundLobes[i], u = lb.userData;
          const ls = Math.max(0.001, smooth(0.8 + i * 0.35, 5.2 + i * 0.15, T));
          lb.position.set(pourX + Math.cos(u.a) * u.r * 0.95 * s, 0.30 + 0.03 * ls, pourZ + Math.sin(u.a) * u.r * 0.85 * s);
          lb.scale.set(u.s * ls * 1.15, u.s * ls * 0.42, u.s * ls);
        }
      }
      // chunks
      const split = smooth(7.15, 7.65, T);
      for (let i = 0; i < CH_N; i++) {
        const d = chunkData[i], m = chunkMesh[i];
        if (T < 7.15) { m.visible = false; continue; }
        const a = T - d.sink0;
        const sink = smooth(0, d.sinkD, a);
        const lift = 0.22 * Math.sin(clamp(max0(a)) * 3.0) * Math.exp(-Math.max(a, 0) * 1.6) * (1 - sink);
        const rise = 0.34 * split;
        m.visible = sink < 1;
        if (!m.visible) continue;
        m.position.set(pourX + d.ox * split, 0.42 + rise + lift + 0.06 * Math.sin(T * 5 + i) - 1.35 * sink, pourZ + d.oz * split);
        m.rotation.set(d.r0[0] + d.sp[0] * (T - 7.15), d.r0[1] + d.sp[1] * (T - 7.15), d.r0[2] + d.sp[2] * (T - 7.15));
        const heat = 1 - smooth(0.0, 1.4, Math.max(a, 0));
        d.mat.emissive.setRGB(1.0, 0.42, 0.10);
        d.mat.emissiveIntensity = heat * 0.24 * (0.85 + 0.15 * Math.sin(T * 9 + i));
      }
    }

    // ---- 2. cured concrete block
    {
      const te = ev.block;
      if (T < te - blkFall || T > te + 10.4) {
        blockHalves[0].visible = false; blockHalves[1].visible = false; crackMesh.visible = false; gapMesh.visible = false;
      } else {
        const cfg = blockHalves[0].userData;
        if (T < te) {
          const dt = T - (te - blkFall);
          blockHalves[0].visible = blockHalves[1].visible = true; crackMesh.visible = false; gapMesh.visible = false;
          for (let i = 0; i < 2; i++) {
            const g = blockHalves[i], s = g.userData.sx;
            g.position.set(blkX + s * 0.40, blkY0 - 0.5 * G2 * dt * dt, blkZ);
            g.rotation.set(0.35 + dt * 2.0, 0.22 + dt * 1.5, 0.28 - dt * 1.6);
            g.scale.set(1, 1, 1);
            g.userData.mat.emissiveIntensity = 0;
          }
        } else {
          const a = T - te;
          const hop = 0.36 * Math.exp(-a * 2.5) * Math.abs(Math.sin(a * 5.2));
          const split = smooth(5.45, 6.2, a);           // cracks apart at ~17.0-17.75 s
          const sink = smooth(6.7, 9.6, a);             // both halves sink slowly 18.25-21.15 s (clamped at 21.0)
          const heat = smooth(0.15, 1.5, a) * (1 - 0.35 * sink);
          const rock = 0.04 * Math.sin(a * 3.4) * (1 - sink);
          blockHalves[0].visible = blockHalves[1].visible = sink < 1;
          crackMesh.visible = a > 2.9 && split < 0.05;
          gapMesh.visible = split > 0.02 && sink < 1;
          for (let i = 0; i < 2; i++) {
            const g = blockHalves[i], s = g.userData.sx;
            const sep = 0.40 + 0.46 * split;
            g.position.set(blkX + s * sep, 0.60 + 0.36 * hop - 1.72 * sink + (s > 0 ? 0.05 * split : -0.03 * split), blkZ);
            g.rotation.set(0.05 * Math.sin(a * 2.1 + i) * (1 - sink), 0.22 + 0.25 * split * s + 0.08 * smooth(6.5, 9.4, a) * s, rock + 0.30 * split * s + 0.18 * sink * s);
            g.userData.mat.emissive.setRGB(1.0, 0.38, 0.08);
            g.userData.mat.emissiveIntensity = heat * 0.14 * (0.85 + 0.15 * Math.sin(T * 7.5 + i)) * (1 - 0.5 * sink);
          }
          const crackK = smooth(2.9, 4.6, a) * (1 - smooth(5.3, 5.9, a));
          crackMat.opacity = 0.85 * crackK * (0.8 + 0.2 * Math.sin(T * 12));
          crackMesh.visible = crackMat.opacity > 0.01;
          if (crackMesh.visible) { crackMesh.position.set(blkX, 0.62 + 0.36 * hop - 1.72 * sink, blkZ + 0.538); crackMesh.scale.set(1, 1, 1); }
          gapMat.opacity = 0.8 * split * (1 - sink);
          gapMesh.position.set(blkX, 0.62 + 0.36 * hop - 1.72 * sink, blkZ);
        }
        void cfg;
      }
    }

    // ---- 3. steel rebar rod
    {
      const te = ev.rebar;
      if (T < te - rbFall || T > te + 6.15) rebarG.visible = false;
      else {
        rebarG.visible = true;
        if (T < te) {
          const dt = T - (te - rbFall);
          rebarG.position.set(rbX + 0.25 * (1 - dt / rbFall), rbY0 - 0.5 * G2 * dt * dt, rbZ);
          rebarG.rotation.set(0.25 + dt * 2.2, 0.4 + dt * 1.4, 0.5 + dt * 2.9);
          rebarG.scale.set(1, 1, 1);
          rbMat.emissiveIntensity = 0; ribMat.emissiveIntensity = 0;
          for (const cap of rebarG.userData.caps) cap.material.emissiveIntensity = 0;
          for (let j = 0; j < RB_SEG; j++) { rbSegs[j].position.set(-RB_HALF + RB_LEN * (j + 0.5), 0, 0); rbSegs[j].rotation.z = 0; }
        } else {
          const a = T - te;
          const hop = 0.30 * Math.exp(-a * 2.6) * Math.abs(Math.sin(a * 5.4));
          const bend = smooth(0.9, 3.3, a) * 0.88;
          const sink = smooth(3.6, 5.6, a);
          const heat = smooth(0.2, 1.4, a) * (1 - 0.35 * sink);
          const pulse = 0.85 + 0.15 * Math.sin(T * 9.0);
          rebarG.position.set(rbX + 0.05 * Math.sin(a * 1.7) * (1 - sink), 0.56 + hop + 0.05 * Math.sin(a * 4.2) * (1 - sink) - 1.55 * sink, rbZ);
          rebarG.rotation.set(0.12 * Math.sin(a * 3.1) * (1 - sink), 0.4 + 0.14 * Math.sin(a * 2.0) * (1 - sink), 0.10 * Math.sin(a * 2.6) * (1 - sink) + 0.34 * sink);
          // bend: centre of the rod sags while the ends stay up
          for (let j = 0; j < RB_SEG; j++) {
            const u = (-RB_HALF + RB_LEN * (j + 0.5)) / RB_HALF;
            const y = -bend * (1 - u * u);
            const slope = Math.atan(-bend * (-2 * u / RB_HALF) / 1.0) * 0.0; // segment tilt from curve
            const dy = -bend * (1 - u * u);
            const dyN = -bend * (1 - Math.pow(clamp(u + RB_LEN / RB_HALF, -1, 1), 2));
            rbSegs[j].position.set(-RB_HALF + RB_LEN * (j + 0.5), y, 0);
            rbSegs[j].rotation.z = Math.atan2(dyN - dy, RB_LEN) + slope;
          }
          rbMat.color.setRGB(lerp(0.60, 0.86, heat * 0.5), lerp(0.61, 0.36, heat * 0.6), lerp(0.64, 0.20, heat * 0.6));
          rbMat.emissive.setRGB(1.0, 0.25, 0.04);
          rbMat.emissiveIntensity = heat * 1.15 * pulse * (1 - 0.3 * sink);
          ribMat.color.setRGB(lerp(0.55, 0.9, heat * 0.5), lerp(0.56, 0.32, heat * 0.6), lerp(0.58, 0.16, heat * 0.6));
          ribMat.emissive.setRGB(1.0, 0.28, 0.05);
          ribMat.emissiveIntensity = heat * 1.35 * pulse * (1 - 0.3 * sink);
          for (const cap of rebarG.userData.caps) {
            cap.material.emissive.setRGB(1.0, 0.25, 0.04);
            cap.material.emissiveIntensity = heat * 1.2 * pulse * (1 - 0.3 * sink);
          }
        }
      }
    }

    // ---- 4. hollow cinder block: floats, fills with lava, tips and sinks
    {
      const te = ev.cinder;
      if (T < te - cbFall || T > te + 10.5) cinderG.visible = false;
      else {
        cinderG.visible = true;
        if (T < te) {
          const dt = T - (te - cbFall);
          cinderG.position.set(cbX, cbY0 - 0.5 * G2 * dt * dt, cbZ);
          cinderG.rotation.set(0.3 + dt * 1.6, 0.35 + dt * 1.2, 0.25 + dt * 1.9);
          cinderG.scale.set(1, 1, 1);
          cbMat.emissiveIntensity = 0;
          lavaFillMat.opacity = 0;
          for (const f of lavaFill) f.visible = false;
        } else {
          const a = T - te;
          const bob = 0.10 * Math.exp(-a * 0.32) * Math.sin(a * 2.6) + 0.045 * Math.sin(a * 4.3) * (0.4 + 0.6 * smooth(0.8, 2.2, a));
          const tip = smooth(4.9, 7.6, a);          // tips over at ~37.75-40.45 s
          const sink = smooth(6.0, 9.7, a);         // sinks 38.85-42.55 s
          const fill = smooth(1.6, 4.6, a);
          const heat = smooth(0.25, 1.5, a) * (1 - 0.4 * sink);
          cinderG.position.set(cbX + 0.14 * tip * (1 - sink) - 0.05 * Math.sin(a * 1.6) * (1 - sink), 0.42 + bob - 0.10 * tip - 1.75 * sink, cbZ + 0.10 * tip);
          cinderG.rotation.set(0.10 * Math.sin(a * 2.2) * (1 - tip) + 0.95 * tip + 0.25 * sink, 0.35 + 0.10 * Math.sin(a * 1.5) * (1 - tip), 0.12 * Math.sin(a * 1.9) * (1 - tip) - 0.42 * tip + 0.30 * sink);
          cbMat.emissive.setRGB(1.0, 0.40, 0.10);
          cbMat.emissiveIntensity = heat * 0.17 * (0.85 + 0.15 * Math.sin(T * 8)) * (1 - 0.45 * sink);
          lavaFillMat.opacity = 0.92 * smooth(0.05, 0.5, fill) * (1 - 0.6 * sink);
          for (const f of lavaFill) {
            f.visible = fill > 0.02;
            f.position.y = -0.25 + 0.56 * fill;
          }
        }
      }
    }

    smokeP.reset(); glowP.reset();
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
      // orange embers lift off the hot rebar while it glows
      const ra = T - ev.rebar;
      if (ra > 0.6 && ra < 5.6) {
        for (let j = 0; j < 9; j++) {
          const k = ((T * 0.85 + j * 0.137) % 1);
          const a2 = j * 0.8 + T * 1.7;
          const ex = rbX + Math.cos(a2) * (0.6 + 1.5 * k);
          glowP.push(ex, 0.95 + k * 3.0, rbZ + Math.sin(a2) * (0.45 + 0.9 * k), 0.085 * (1 - 0.4 * k), 0.62 * (1 - k) * smooth(0.6, 1.2, ra) * (1 - smooth(4.8, 5.7, ra)), [2.2 - 1.1 * k, 0.75 - 0.5 * k, 0.16 - 0.1 * k]);
        }
      }
      // steam sparks jump out of the cinder block cores while it floats
      const ca = T - ev.cinder;
      if (ca > 1.2 && ca < 7.0) {
        for (let j = 0; j < 6; j++) {
          const k = ((T * 0.7 + j * 0.161) % 1);
          const a2 = j * 1.05 + T * 1.4;
          glowP.push(cbX + Math.cos(a2) * (0.2 + 0.9 * k), 0.95 + k * 2.4, cbZ + Math.sin(a2) * (0.2 + 0.6 * k), 0.07 * (1 - 0.4 * k), 0.5 * (1 - k) * smooth(1.2, 2.0, ca) * (1 - smooth(6.0, 7.1, ca)), [2.2 - 1.0 * k, 0.95 - 0.6 * k, 0.24 - 0.14 * k]);
        }
      }
      glowP.commit();
    }
  };
}

function max0(x) { return Math.max(0, x); }

export const scenes = {
  crater(ctx, params) { return buildCrater(ctx, params); },
};
