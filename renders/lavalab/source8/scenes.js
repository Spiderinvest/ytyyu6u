// Lava Lab Short 8: "Fire Extinguisher vs Lava". One continuous low, close crater take. Four new drops:
// a red fire extinguisher canister, a bag of dry rice, a stack of ceramic dinner plates, and a car tyre.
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

// soft billboard puffs: smoke/steam/fog/powder (normal blending), glow embers/sparks/flames (additive)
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

// hand-mixed woven cloth texture for the rice sack
function sackTex(THREE, seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const r = rng2(seed);
  g.fillStyle = '#d8c9a6'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) {
    g.fillStyle = `rgba(120,104,74,${0.10 + r() * 0.12})`;
    g.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 3) {
    g.fillStyle = `rgba(235,224,196,${0.10 + r() * 0.12})`;
    g.fillRect(x, 0, 1, 128);
  }
  for (let i = 0; i < 500; i++) {
    const x = r() * 128, y = r() * 128, s = r.range(1, 3.4);
    const v = Math.floor(r.range(150, 225));
    g.fillStyle = `rgba(${v},${Math.floor(v * 0.9)},${Math.floor(v * 0.7)},${r.range(0.1, 0.35)})`;
    g.fillRect(x, y, s, s);
  }
  // a rough stitched patch on the front
  g.fillStyle = 'rgba(150,128,92,0.75)'; g.fillRect(38, 46, 52, 36);
  g.strokeStyle = 'rgba(92,74,48,0.85)'; g.lineWidth = 2;
  g.setLineDash([4, 3]); g.strokeRect(40, 48, 48, 32);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// plain cream label with red blocks (no readable text) for the extinguisher
function labelTex(THREE, seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const r = rng2(seed);
  g.fillStyle = '#efe7d4'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#b8231f'; g.fillRect(10, 12, 108, 22);
  g.fillStyle = '#2c2c30'; g.fillRect(14, 44, 70, 8);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = `rgba(52,52,58,${r.range(0.5, 0.8)})`;
    g.fillRect(14, 60 + i * 11, r.range(60, 98), 4);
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
  const T_VENT = ev.ext + 0.5;        // powder burst at 1.12 s
  const T_RICE_POP = ev.rice + 3.7;   // lava pops and spits at 15.25 s
  const T_SHATTER = ev.plates + 1.6;  // plates shatter at 23.6 s
  const T_BURN = ev.tyre + 3.0;       // tyre rubber ignites at 35.85 s
  ctx.post.ao = 0;
  ctx.post.bloom = 0.26;
  ctx.post.bloomThreshold = 1.08;

  scene.fog = new THREE.Fog(0x0d0605, 34, 150);
  scene.background = new THREE.Color('#070304');

  // warm environment for metals and glossy things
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
    new THREE.Vector4(0.05, -0.05, ev.ext, 0.24),
    new THREE.Vector4(0.12, -0.12, ev.rice, 0.38),
    new THREE.Vector4(0.12, -0.12, T_RICE_POP, 0.56),
    new THREE.Vector4(0.02, 0.22, ev.plates, 0.36),
    new THREE.Vector4(0.02, 0.22, T_SHATTER, 0.30),
    new THREE.Vector4(-0.08, 0.08, ev.tyre, 0.52),
  ];
  const lavaGeo = new THREE.PlaneGeometry(76, 76, 150, 150);
  lavaGeo.rotateX(-Math.PI / 2);
  const lavaMat = new THREE.ShaderMaterial({
    fog: false,
    uniforms: { uTime: { value: 0 }, uWaves: { value: waveArr } },
    vertexShader: `
      uniform float uTime; uniform vec4 uWaves[6];
      varying vec3 vWorld;
      void main(){
        vec3 p = position;
        float y = 0.05 * sin(p.x * 0.65 + uTime * 0.75) * cos(p.z * 0.85 - uTime * 0.55);
        for (int i = 0; i < 6; i++) {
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
    ext: makeGlow('#eef2ff', 10.2, 6.6, 0), rice: makeGlow('#ffc070', 9.5, 6.2, 0),
    plates: makeGlow('#ffe8c8', 9.8, 6.2, 0), tyre: makeGlow('#ff9444', 11.0, 7.0, 0),
  };
  impactGlow.ext.position.set(0.05, 1.08, -0.05);
  impactGlow.rice.position.set(0.12, 1.05, -0.12);
  impactGlow.plates.position.set(0.02, 1.05, 0.22);
  impactGlow.tyre.position.set(-0.08, 1.15, 0.08);

  // impact flash lights and hot lights
  const flash = {
    ext: new THREE.PointLight(0xe6eeff, 0, 26, 2), rice: new THREE.PointLight(0xffb060, 0, 24, 2),
    plates: new THREE.PointLight(0xffd8a8, 0, 26, 2), tyre: new THREE.PointLight(0xff9238, 0, 28, 2),
  };
  flash.ext.position.set(0.05, 1.4, -0.05); flash.rice.position.set(0.12, 1.3, -0.12);
  flash.plates.position.set(0.02, 1.4, 0.22); flash.tyre.position.set(-0.08, 1.4, 0.08);
  Object.values(flash).forEach((l) => add(l));
  const hotExt = new THREE.PointLight(0xff7a30, 0, 22, 2); hotExt.position.set(0.05, 1.3, -0.05); add(hotExt);
  const hotRice = new THREE.PointLight(0xff8436, 0, 24, 2); hotRice.position.set(0.12, 1.2, -0.12); add(hotRice);
  const hotPlates = new THREE.PointLight(0xff9448, 0, 24, 2); hotPlates.position.set(0.02, 1.3, 0.22); add(hotPlates);
  const hotTyre = new THREE.PointLight(0xff6a20, 0, 30, 2); hotTyre.position.set(-0.08, 1.7, 0.08); add(hotTyre);

  const labelMap = labelTex(THREE, 8101);
  const sackMap = sackTex(THREE, 8102);

  // ---- 1. a red fire extinguisher canister: falls at frame 0, hits at 0.62 s, vents white powder and steam, scorches, sinks
  const G1 = 22;
  const exX = 0.05, exZ = -0.05, exY0 = 4.65;
  const exG = new THREE.Group();
  let exRedMat, exDarkMat, exSteelMat, exLabelMat;
  {
    exRedMat = new THREE.MeshStandardMaterial({ color: '#a91512', roughness: 0.5, metalness: 0.06, emissive: '#ff4a10', emissiveIntensity: 0 });
    exDarkMat = new THREE.MeshStandardMaterial({ color: '#1b1b1f', roughness: 0.55, metalness: 0.25 });
    exSteelMat = new THREE.MeshStandardMaterial({ color: '#9aa0a6', roughness: 0.35, metalness: 0.75 });
    exLabelMat = new THREE.MeshStandardMaterial({ map: labelMap, color: '#d4c7ae', roughness: 0.9, metalness: 0.0 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.12, 20), exRedMat);
    exG.add(body);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2), exRedMat);
    bot.scale.y = 0.5; bot.position.y = -0.56; exG.add(bot);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 8, 0, TAU, 0, Math.PI / 2), exRedMat);
    top.scale.y = 0.42; top.position.y = 0.56; exG.add(top);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.09, 20), exDarkMat);
    foot.position.y = -0.63; exG.add(foot);
    // label band
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.334, 0.334, 0.46, 20, 1, true), exLabelMat);
    label.position.y = -0.02; exG.add(label);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.336, 0.336, 0.06, 20, 1, true), exDarkMat);
    band.position.y = 0.25; exG.add(band);
    // valve, gauge and handles
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.24, 12), exDarkMat);
    neck.position.y = 0.72; exG.add(neck);
    const valve = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.22), exDarkMat);
    valve.position.y = 0.88; exG.add(valve);
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 14), exSteelMat);
    gauge.rotation.x = Math.PI / 2; gauge.position.set(0, 0.88, 0.12); exG.add(gauge);
    const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), new THREE.MeshStandardMaterial({ color: '#f4f0e2', roughness: 0.5 }));
    gaugeFace.position.set(0, 0.88, 0.142); exG.add(gaugeFace);
    const handleUp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.09), exDarkMat);
    handleUp.position.set(0.16, 1.02, 0); handleUp.rotation.z = -0.16; exG.add(handleUp);
    const handleLow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.08), exDarkMat);
    handleLow.position.set(0.12, 0.83, 0); handleLow.rotation.z = 0.1; exG.add(handleLow);
    // hose curving down to a cone nozzle
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14, 0.84, 0.02), new THREE.Vector3(0.44, 0.66, 0.12),
      new THREE.Vector3(0.52, 0.18, 0.28), new THREE.Vector3(0.42, -0.26, 0.42),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 24, 0.042, 8), exDarkMat);
    exG.add(hose);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.135, 0.28, 12), exDarkMat);
    nozzle.position.set(0.385, -0.4, 0.455); nozzle.rotation.set(0.45, 0, 0.42); exG.add(nozzle);
    const nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.03, 12), exSteelMat);
    nozzleTip.position.set(0.33, -0.52, 0.515); nozzleTip.rotation.set(0.45, 0, 0.42); exG.add(nozzleTip);
  }
  add(exG);
  const EX_NOZ = new THREE.Vector3(0.33, -0.52, 0.515);   // nozzle tip in the canister's own frame

  // ---- 2. a bag of dry rice: lands at 11.55 s, splits at 13.25 s, 84 grains spill out and scorch; lava pops and spits
  const G2 = 40;
  const rcX = 0.12, rcZ = -0.12, rcY0 = 8.6;
  const rcFall = Math.sqrt(2 * (rcY0 - 0.5) / G2);
  const T_SPLIT = ev.rice + 1.7;
  const rcG = new THREE.Group();
  let rcWhole, rcHalfL, rcHalfR, rcClothMat, rcClothMat2;
  {
    rcClothMat = new THREE.MeshStandardMaterial({ map: sackMap, color: '#e6d8b6', roughness: 0.94, metalness: 0.0, emissive: '#5a2c10', emissiveIntensity: 0 });
    rcClothMat2 = new THREE.MeshStandardMaterial({ map: sackMap, color: '#d6c6a0', roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide });
    rcWhole = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.92, 16), rcClothMat);
    body.position.y = 0.0; rcWhole.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.47, 16, 10), rcClothMat);
    belly.scale.set(1.0, 0.52, 1.0); belly.position.y = -0.06; rcWhole.add(belly);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.26, 14), rcClothMat);
    neck.position.y = 0.56; rcWhole.add(neck);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 6, 16), new THREE.MeshStandardMaterial({ color: '#8a6a3c', roughness: 0.9 }));
    tie.rotation.x = Math.PI / 2; tie.position.y = 0.64; rcWhole.add(tie);
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 8), rcClothMat);
    tuft.scale.set(1.0, 0.75, 1.0); tuft.position.y = 0.76; rcWhole.add(tuft);
    rcG.add(rcWhole);
    // two open half shells for the split
    rcHalfL = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.92, 16, 1, true, 0, Math.PI), rcClothMat2);
    rcHalfR = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.92, 16, 1, true, Math.PI, Math.PI), rcClothMat2);
    rcHalfL.visible = false; rcHalfR.visible = false;
    rcG.add(rcHalfL, rcHalfR);
  }
  add(rcG);

  const GR_N = 84, grData = [], grMesh = [];
  {
    const gr2 = rng2(8121);
    const gg = new THREE.SphereGeometry(1, 8, 6);
    for (let i = 0; i < GR_N; i++) {
      const ang = (i / GR_N) * TAU + gr2.range(-0.2, 0.2), rad = gr2.range(0.12, 1.5);
      const fly = gr2.range(0.28, 0.62);
      const land = T_SPLIT + 0.10 + fly + gr2.range(0, 0.18);
      const d = {
        ox: Math.cos(ang) * rad, oz: Math.sin(ang) * rad * 0.85, rad,
        tSpill: land - fly, land, fly, arc: gr2.range(0.14, 0.5),
        s: gr2.range(0.85, 1.35),
        r0: [gr2.range(0, TAU), gr2.range(0, TAU), gr2.range(0, TAU)], spin: gr2.range(1.5, 4.0),
        sink0: 2.7 + gr2.range(0, 1.9), sinkD: gr2.range(1.5, 2.1),
        base: i % 4 === 0 ? [0.88, 0.82, 0.64] : [0.95, 0.9, 0.72],
        mat: new THREE.MeshStandardMaterial({ color: '#f2e8bf', roughness: 0.72, metalness: 0.0, emissive: '#ff8a2a', emissiveIntensity: 0 }),
      };
      const m = new THREE.Mesh(gg, d.mat);
      m.scale.set(0.05 * d.s, 0.03 * d.s, 0.085 * d.s);
      m.visible = false;
      add(m);
      grData.push(d); grMesh.push(m);
    }
  }

  // ---- 3. a stack of ceramic dinner plates: lands at 22.0 s, cracks, shatters into 40 shards at 23.6 s, shards sink
  const PL_N = 5, PL_SH = 8, SH_N = PL_N * PL_SH;
  const plX = 0.02, plZ = 0.22, plY0 = 8.6;
  const plFall = Math.sqrt(2 * (plY0 - 0.5) / G2);
  // lathe profile of one dinner plate (radius 0.74, shallow dish)
  const plateProf = [
    [0.0, 0.0], [0.28, 0.0], [0.38, 0.032], [0.64, 0.11], [0.725, 0.132], [0.735, 0.165], [0.70, 0.178],
    [0.60, 0.152], [0.36, 0.075], [0.0, 0.07],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const plateGeo = new THREE.LatheGeometry(plateProf, 30);
  const rimGeo = new THREE.TorusGeometry(0.705, 0.03, 6, 30);
  const plG = new THREE.Group();
  const plPlates = [];
  let plMat, plRimMat;
  {
    plMat = new THREE.MeshStandardMaterial({ color: '#f2ede1', roughness: 0.26, metalness: 0.0, emissive: '#ff7a26', emissiveIntensity: 0, side: THREE.DoubleSide });
    plRimMat = new THREE.MeshStandardMaterial({ color: '#2f4f9e', roughness: 0.3, metalness: 0.0, emissive: '#ff7a26', emissiveIntensity: 0 });
    const pr = rng2(8131);
    for (let i = 0; i < PL_N; i++) {
      const pg = new THREE.Group();
      const dish = new THREE.Mesh(plateGeo, plMat);
      dish.material = plMat; pg.add(dish);
      const rim = new THREE.Mesh(rimGeo, plRimMat);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.158; pg.add(rim);
      pg.position.set(pr.range(-0.07, 0.07), i * 0.082, pr.range(-0.06, 0.06));
      pg.rotation.y = pr.range(-0.5, 0.5);
      plG.add(pg);
      plPlates.push(pg);
    }
  }
  add(plG);

  // ceramic shards
  const shData = [], shMesh = [];
  {
    const sr = rng2(8141);
    const sg = new THREE.CylinderGeometry(0.31, 0.31, 0.07, 3);
    const ws = [0.75, 0.95, 1.1, 0.85, 1.2, 0.7, 1.0, 0.9];
    for (let pi = 0; pi < PL_N; pi++) {
      for (let j = 0; j < PL_SH; j++) {
        const a = (j / PL_SH) * TAU + sr.range(-0.3, 0.3) + pi * 0.4;
        const rad = sr.range(0.18, 0.62);
        const isRim = j % 3 === 2;
        const vx = Math.cos(a) * sr.range(0.7, 2.5) * (0.6 + rad), vz = Math.sin(a) * sr.range(0.5, 2.0) * (0.6 + rad);
        const vy = sr.range(2.4, 4.8) - 0.2 * rad;
        const y0 = 0.55 + pi * 0.082;
        const d = {
          x0: plX + Math.cos(a) * rad * 0.9, y0, z0: plZ + Math.sin(a) * rad * 0.68,
          vx, vy, vz, rad,
          tl: (vy + Math.sqrt(vy * vy + 2 * 9.8 * (y0 - 0.16))) / 9.8,
          r0: [sr.range(0, TAU), sr.range(0, TAU), sr.range(0, TAU)],
          spin: [sr.range(2.5, 7.0), sr.range(2.0, 6.0), sr.range(2.5, 7.0)],
          s: sr.range(0.62, 1.18) * ws[j],
          mat: new THREE.MeshStandardMaterial({ color: isRim ? '#3a5aa8' : '#f2ede1', roughness: 0.28, metalness: 0.0, emissive: '#ff7a26', emissiveIntensity: 0 }),
        };
        const m = new THREE.Mesh(sg, d.mat);
        m.scale.set(d.s, sr.range(0.9, 1.5), d.s * sr.range(0.7, 1.1));
        m.visible = false;
        add(m);
        shData.push(d); shMesh.push(m);
      }
    }
  }

  // ---- 4. a car tyre: lands at 32.85 s, rubber softens and curls, thick black smoke, steel wire beads stay glowing
  const TY_N = 22, TY_R = 0.68;
  const tyX = -0.08, tyZ = 0.08, tyY0 = 8.6;
  const tyFall = Math.sqrt(2 * (tyY0 - 0.5) / G2);
  const tyG = new THREE.Group();
  const tySeg = [], tyBead = [];
  let tyRubberMat, tyLugMat, tyBeadMat;
  {
    tyRubberMat = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.86, metalness: 0.0, emissive: '#ff4a10', emissiveIntensity: 0 });
    tyLugMat = new THREE.MeshStandardMaterial({ color: '#1d1d20', roughness: 0.9, metalness: 0.0, emissive: '#ff4a10', emissiveIntensity: 0 });
    tyBeadMat = new THREE.MeshStandardMaterial({ color: '#73757c', roughness: 0.34, metalness: 0.78, emissive: '#ff5a14', emissiveIntensity: 0 });
    const treadGeo = new THREE.BoxGeometry(0.34, 0.46, 0.205);
    const lugGeo = new THREE.BoxGeometry(0.10, 0.48, 0.105);
    const beadGeo = new THREE.BoxGeometry(0.125, 0.15, 0.19);
    for (let i = 0; i < TY_N; i++) {
      const a0 = (i / TY_N) * TAU;
      const sg2 = new THREE.Group();
      const tread = new THREE.Mesh(treadGeo, tyRubberMat);
      sg2.add(tread);
      const lug = new THREE.Mesh(lugGeo, tyLugMat);
      lug.position.x = 0.185; sg2.add(lug);
      const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.205), tyLugMat);
      shoulder.position.set(0.02, 0.25, 0); sg2.add(shoulder);
      const shoulder2 = shoulder.clone(); shoulder2.position.y = -0.25; sg2.add(shoulder2);
      sg2.position.set(Math.cos(a0) * TY_R, 0, Math.sin(a0) * TY_R);
      sg2.rotation.y = -a0;
      tyG.add(sg2);
      tySeg.push({ g: sg2, a0 });
      const bg = new THREE.Group();
      const bead = new THREE.Mesh(beadGeo, tyBeadMat);
      bg.add(bead);
      bg.position.set(Math.cos(a0) * 0.45, 0, Math.sin(a0) * 0.45);
      bg.rotation.y = -a0;
      tyG.add(bg);
      tyBead.push({ g: bg, a0 });
    }
  }
  add(tyG);

  // ---- particle specs
  const rr = rng2(81203);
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

  // ---- EXTINGUISHER particles: impact splash, powder blast and steam puff at the vent
  {
    const t0 = ev.ext, x = exX, z = exZ;
    addSmoke(28, { t0, spread: 0.06, life0: 1.0, life1: 2.2, x, y: 0.45, z, w: 0.6, h: 0.2, v0: 0.7, v1: 2.3, u0: 1.0, u1: 2.8, s0: 0.36, s1: 1.8, c0: [0.62, 0.6, 0.58], c1: [0.28, 0.27, 0.26], a: 0.22, drag: 1.05, buoy: 0.55 });
    addGlow(44, { t0, spread: 0.05, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.55, h: 0.12, v0: 1.5, v1: 5.2, u0: 1.6, u1: 6.4, s0: 0.09, s1: 0.028, c0: [2.6, 1.5, 0.7], c1: [0.95, 0.2, 0.03], a: 0.84, g: -9.5, drag: 0.55 });
    // the vent at 1.12 s: a hard white cone of powder blasting out low across the crater
    const tv = T_VENT;
    addSmoke(76, { t0: tv, spread: 0.10, life0: 1.0, life1: 2.3, x, y: 0.62, z, w: 0.5, h: 0.22, dir: 0.35, cone: 0.55, radial: 1, v0: 1.6, v1: 5.6, u0: 0.5, u1: 2.3, s0: 0.4, s1: 2.2, c0: [0.97, 0.97, 0.99], c1: [0.78, 0.8, 0.84], a: 0.34, drag: 1.15, buoy: 0.16, wind: [0.55, 0, -0.32], fadeIn: 0.06 });
    addSmoke(40, { t0: tv + 0.06, spread: 0.12, life0: 1.4, life1: 3.0, x, y: 0.72, z, w: 0.55, h: 0.3, dir: 1.25, cone: 0.6, radial: 1, v0: 0.6, v1: 2.4, u0: 0.5, u1: 2.0, s0: 0.42, s1: 2.0, c0: [0.95, 0.96, 0.98], c1: [0.7, 0.73, 0.78], a: 0.22, drag: 1.0, buoy: 0.3, wind: [0.35, 0.02, -0.2], fadeIn: 0.08 });
    // fine powder sparkle
    addGlow(46, { t0: tv, spread: 0.12, life0: 0.4, life1: 1.1, x, y: 0.55, z, w: 0.45, h: 0.2, dir: 0.35, cone: 0.6, radial: 1, v0: 2.0, v1: 6.6, u0: 0.8, u1: 3.4, s0: 0.075, s1: 0.022, c0: [1.25, 1.3, 1.4], c1: [0.7, 0.76, 0.9], a: 0.6, g: -5.5, drag: 0.7 });
    // steam puff that lifts off the wet patch after the powder
    addSmoke(54, { t0: tv + 0.35, spread: 0.4, life0: 1.6, life1: 3.0, x, y: 0.55, z, w: 0.7, h: 0.18, radial: 0.65, v0: 0.2, v1: 1.1, u0: 0.8, u1: 2.3, s0: 0.45, s1: 1.85, c0: [0.84, 0.86, 0.89], c1: [0.52, 0.55, 0.6], a: 0.17, drag: 0.8, buoy: 0.65, wind: [0.4, 0.03, -0.25], fadeIn: 0.2 });
    // scorching: pale smoke and small sparks as the canister heats up
    addSmoke(26, { t0: t0 + 2.6, spread: 0, delay: 2.4, life0: 1.5, life1: 2.9, x, y: 0.6, z, w: 0.5, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.5, u0: 0.9, u1: 2.5, s0: 0.42, s1: 2.1, c0: [0.36, 0.34, 0.33], c1: [0.15, 0.14, 0.14], a: 0.2, drag: 0.6, buoy: 0.55 });
    addGlow(22, { t0: t0 + 2.8, spread: 0, delay: 2.6, life0: 0.5, life1: 1.3, x, y: 0.55, z, w: 0.45, h: 0.15, v0: 0.4, v1: 2.0, u0: 1.2, u1: 3.8, s0: 0.075, s1: 0.024, c0: [2.5, 1.3, 0.45], c1: [0.95, 0.22, 0.04], a: 0.7, g: -6.5, drag: 0.6 });
  }

  // ---- RICE particles: bag hit, split dust, scorching smoke, and four lava pops that spit
  const RICE_POPS = [T_RICE_POP, T_RICE_POP + 0.45, T_RICE_POP + 1.05, T_RICE_POP + 1.75];
  {
    const t0 = ev.rice, x = rcX, z = rcZ;
    addSmoke(34, { t0, spread: 0.06, life0: 1.1, life1: 2.4, x, y: 0.5, z, w: 0.7, h: 0.25, radial: 0.7, v0: 0.8, v1: 2.6, u0: 0.9, u1: 2.6, s0: 0.4, s1: 2.0, c0: [0.66, 0.6, 0.48], c1: [0.28, 0.25, 0.22], a: 0.26, drag: 1.0, buoy: 0.45 });
    addGlow(40, { t0, spread: 0.06, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.6, h: 0.14, v0: 1.5, v1: 5.2, u0: 1.6, u1: 6.2, s0: 0.09, s1: 0.028, c0: [2.5, 1.35, 0.45], c1: [0.9, 0.2, 0.04], a: 0.84, g: -9.2, drag: 0.55 });
    // the sack splits at 13.25 s: a puff of cloth dust and grain husks out to the sides
    const ts = T_SPLIT;
    addSmoke(40, { t0: ts, spread: 0.10, life0: 0.9, life1: 2.0, x, y: 0.55, z, w: 0.5, h: 0.3, radial: 1, v0: 1.2, v1: 4.2, u0: 0.8, u1: 2.8, s0: 0.32, s1: 1.7, c0: [0.86, 0.8, 0.66], c1: [0.42, 0.38, 0.32], a: 0.28, drag: 1.1, buoy: 0.3, fadeIn: 0.06 });
    // scorching grains: light smoke rising from the scatter
    addSmoke(46, { t0: ts + 0.7, spread: 0, delay: 3.2, life0: 1.5, life1: 3.0, x, y: 0.5, z, w: 0.9, h: 0.15, radial: 0.35, v0: 0.1, v1: 0.6, u0: 0.9, u1: 2.6, s0: 0.4, s1: 2.1, c0: [0.74, 0.68, 0.56], c1: [0.36, 0.32, 0.28], a: 0.24, drag: 0.7, buoy: 0.6, fadeIn: 0.2 });
    addGlow(30, { t0: ts + 1.2, spread: 0, delay: 3.4, life0: 0.5, life1: 1.2, x, y: 0.45, z, w: 0.9, h: 0.12, v0: 0.5, v1: 2.4, u0: 1.0, u1: 4.0, s0: 0.07, s1: 0.022, c0: [2.4, 1.05, 0.32], c1: [0.9, 0.2, 0.04], a: 0.72, g: -8.2, drag: 0.6 });
    // the lava pops and spits: four bursts, each throws orange sparks, white-hot droplets and a white flash puff
    for (let j = 0; j < RICE_POPS.length; j++) {
      const tp = RICE_POPS[j];
      const big = j === 0 ? 1.0 : 0.62;
      addSmoke(18, { t0: tp, spread: 0.06, life0: 0.7, life1: 1.7, x: x + 0.05, y: 0.42, z, w: 0.7, h: 0.1, radial: 0.4, v0: 0.5, v1: 2.0, u0: 1.0, u1: 3.2, s0: 0.3, s1: 1.5, c0: [0.9, 0.82, 0.68], c1: [0.4, 0.36, 0.32], a: 0.26 * big, drag: 0.85, buoy: 0.5 });
      addGlow(30, { t0: tp, spread: 0.05, life0: 0.5, life1: 1.4, x: x + 0.05, y: 0.36, z, w: 0.7, h: 0.1, radial: 0.45, v0: 1.0, v1: 4.6, u0: 2.2, u1: 6.6, s0: 0.095, s1: 0.026, c0: [2.7, 1.35, 0.4], c1: [0.95, 0.22, 0.04], a: 0.86 * big, g: -9.4, drag: 0.5 });
      addGlow(14, { t0: tp, spread: 0.05, life0: 0.45, life1: 1.15, x: x + 0.05, y: 0.36, z, w: 0.7, h: 0.1, radial: 0.45, v0: 0.9, v1: 3.6, u0: 1.8, u1: 5.2, s0: 0.085, s1: 0.026, c0: [2.9, 2.3, 1.1], c1: [1.2, 0.5, 0.12], a: 0.8 * big, g: -8.8, drag: 0.55 });
    }
  }

  // ---- PLATES particles: stack landing splash, ceramic dust, then the shatter burst and sinking splashes
  {
    const t0 = ev.plates, x = plX, z = plZ;
    addSmoke(30, { t0, spread: 0.06, life0: 1.0, life1: 2.2, x, y: 0.45, z, w: 0.7, h: 0.2, v0: 0.7, v1: 2.3, u0: 1.0, u1: 2.8, s0: 0.38, s1: 1.8, c0: [0.7, 0.68, 0.64], c1: [0.3, 0.29, 0.28], a: 0.24, drag: 1.05, buoy: 0.5 });
    addGlow(40, { t0, spread: 0.05, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.6, h: 0.12, v0: 1.5, v1: 5.0, u0: 1.6, u1: 6.2, s0: 0.09, s1: 0.028, c0: [2.5, 1.4, 0.55], c1: [0.9, 0.2, 0.04], a: 0.82, g: -9.4, drag: 0.55 });
    // first crack: little chips and dust puffs
    for (const tc of [t0 + 0.62, t0 + 0.98, t0 + 1.3]) {
      addSmoke(6, { t0: tc, spread: 0.05, life0: 0.6, life1: 1.3, x, y: 0.62, z, w: 0.5, h: 0.2, radial: 0.45, v0: 0.4, v1: 1.6, u0: 0.8, u1: 2.2, s0: 0.2, s1: 0.95, c0: [0.82, 0.8, 0.76], c1: [0.42, 0.4, 0.38], a: 0.2, drag: 0.9, buoy: 0.35 });
      addGlow(5, { t0: tc, spread: 0.05, life0: 0.35, life1: 0.9, x, y: 0.55, z, w: 0.45, h: 0.15, radial: 0.4, v0: 1.0, v1: 3.4, u0: 1.4, u1: 4.2, s0: 0.07, s1: 0.022, c0: [2.6, 1.5, 0.6], c1: [0.95, 0.25, 0.05], a: 0.74, g: -8.6, drag: 0.6 });
    }
    // the shatter at 23.6 s
    const tb = T_SHATTER;
    addSmoke(46, { t0: tb, spread: 0.08, life0: 1.0, life1: 2.3, x, y: 0.6, z, w: 0.6, h: 0.3, radial: 0.95, v0: 1.0, v1: 3.8, u0: 0.7, u1: 2.6, s0: 0.36, s1: 1.9, c0: [0.9, 0.88, 0.84], c1: [0.46, 0.44, 0.41], a: 0.3, drag: 1.1, buoy: 0.3, fadeIn: 0.06 });
    addGlow(54, { t0: tb, spread: 0.08, life0: 0.5, life1: 1.35, x, y: 0.4, z, w: 0.55, h: 0.2, v0: 1.6, v1: 5.8, u0: 1.8, u1: 6.8, s0: 0.095, s1: 0.028, c0: [2.8, 1.55, 0.55], c1: [0.95, 0.22, 0.04], a: 0.86, g: -9.4, drag: 0.52 });
    // splashes while the pieces land and sink
    for (const tt of [24.35, 25.0, 25.7, 26.4, 27.2, 28.2, 29.4]) {
      addSmoke(5, { t0: tt, spread: 0.3, life0: 0.7, life1: 1.6, x, y: 0.4, z, w: 0.7, h: 0.1, radial: 0.35, v0: 0.3, v1: 1.2, u0: 0.8, u1: 2.2, s0: 0.28, s1: 1.3, c0: [0.56, 0.53, 0.5], c1: [0.24, 0.23, 0.22], a: 0.2, drag: 0.8, buoy: 0.5 });
      addGlow(5, { t0: tt, spread: 0.3, life0: 0.4, life1: 1.0, x, y: 0.36, z, w: 0.7, h: 0.1, radial: 0.35, v0: 0.8, v1: 2.8, u0: 1.2, u1: 3.8, s0: 0.075, s1: 0.024, c0: [2.4, 1.25, 0.4], c1: [0.9, 0.2, 0.04], a: 0.72, g: -8.2, drag: 0.6 });
    }
  }

  // ---- TYRE particles: heavy hit, small flames, and a thick black smoke column from the burning rubber
  {
    const t0 = ev.tyre, x = tyX, z = tyZ;
    addSmoke(30, { t0, spread: 0.06, life0: 1.0, life1: 2.2, x, y: 0.45, z, w: 0.7, h: 0.2, v0: 0.8, v1: 2.5, u0: 1.0, u1: 2.9, s0: 0.4, s1: 1.9, c0: [0.6, 0.56, 0.52], c1: [0.26, 0.24, 0.23], a: 0.24, drag: 1.05, buoy: 0.5 });
    addGlow(46, { t0, spread: 0.06, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.65, h: 0.14, v0: 1.6, v1: 5.4, u0: 1.6, u1: 6.4, s0: 0.09, s1: 0.028, c0: [2.5, 1.3, 0.42], c1: [0.9, 0.22, 0.04], a: 0.84, g: -9.4, drag: 0.55 });
    // rubber starts to fry: thin grey-brown smoke before it lights
    addSmoke(26, { t0: t0 + 0.9, spread: 0, delay: 1.9, life0: 1.2, life1: 2.4, x, y: 0.55, z, w: 0.7, h: 0.15, radial: 0.4, v0: 0.1, v1: 0.6, u0: 0.9, u1: 2.6, s0: 0.4, s1: 2.0, c0: [0.24, 0.22, 0.21], c1: [0.1, 0.1, 0.1], a: 0.22, drag: 0.6, buoy: 0.55 });
    // thick black smoke column from 35.85 s: heavy, tall, slow-rolling
    const tf = T_BURN;
    addSmoke(90, { t0: tf, spread: 0, delay: 4.6, life0: 2.4, life1: 4.4, x, y: 0.95, z, w: 0.5, h: 0.3, radial: 0.3, v0: 0.15, v1: 0.7, u0: 1.6, u1: 4.4, s0: 0.75, s1: 3.6, c0: [0.105, 0.098, 0.1], c1: [0.04, 0.04, 0.045], a: 0.5, drag: 0.55, buoy: 0.85, wind: [0.45, 0.02, -0.3], fadeIn: 0.12 });
    addSmoke(72, { t0: tf + 0.25, spread: 0, delay: 4.2, life0: 2.6, life1: 4.8, x, y: 0.8, z, w: 0.75, h: 0.25, radial: 0.4, v0: 0.12, v1: 0.55, u0: 1.2, u1: 3.8, s0: 0.65, s1: 3.1, c0: [0.11, 0.1, 0.105], c1: [0.042, 0.042, 0.048], a: 0.46, drag: 0.6, buoy: 0.72, wind: [0.55, 0.02, -0.35], fadeIn: 0.14 });
    addSmoke(56, { t0: tf + 0.6, spread: 0, delay: 3.0, life0: 2.0, life1: 3.6, x, y: 0.45, z, w: 0.95, h: 0.15, radial: 0.5, v0: 0.2, v1: 0.9, u0: 0.3, u1: 1.4, s0: 0.75, s1: 3.0, c0: [0.1, 0.092, 0.096], c1: [0.04, 0.04, 0.045], a: 0.34, drag: 0.8, buoy: 0.35, wind: [0.5, 0.02, -0.32], fadeIn: 0.2 });
    // flames and orange sparks off the burning rubber
    addGlow(46, { t0: tf, spread: 0, delay: 3.6, life0: 0.5, life1: 1.3, x, y: 0.75, z, w: 0.55, h: 0.2, v0: 0.4, v1: 2.2, u0: 1.8, u1: 5.4, s0: 0.085, s1: 0.026, c0: [2.7, 1.55, 0.42], c1: [1.0, 0.24, 0.04], a: 0.8, g: -5.5, drag: 0.6 });
    // embers trailing off the bead ring while it glows
    addGlow(30, { t0: t0 + 4.2, spread: 0, delay: 2.6, life0: 0.7, life1: 1.7, x, y: 0.34, z, w: 0.55, h: 0.06, radial: 0.3, v0: 0.2, v1: 1.0, u0: 0.7, u1: 2.4, s0: 0.06, s1: 0.02, c0: [1.9, 0.85, 0.22], c1: [0.75, 0.2, 0.03], a: 0.62, buoy: 0.35, drag: 0.6 });
  }

  const smokeP = makePuffs(THREE, 2400, 'smoke');
  const glowP = makePuffs(THREE, 1400, 'glow');
  add(smokeP.mesh, glowP.mesh);

  // ---- camera keyframes over the whole take (same low, close move as Shorts 05, 06 and 07)
  const K = (T) => {
    const keys = [
      { T: -1.0, pos: [1.2, 2.6, 8.7], look: [0.0, 2.5, 0.5], fov: 54 },
      { T: 0.6, pos: [0.9, 2.45, 8.2], look: [0.0, 1.45, 0.55], fov: 51 },
      { T: 4.0, pos: [-0.5, 2.75, 8.0], look: [0.05, 1.15, 0.45], fov: 49 },
      { T: 10.2, pos: [1.4, 2.75, 8.3], look: [0.05, 1.7, -0.1], fov: 50 },
      { T: 10.9, pos: [1.1, 2.7, 8.4], look: [0.05, 2.15, -0.12], fov: 50 },
      { T: 11.6, pos: [0.8, 2.5, 8.2], look: [0.05, 1.4, -0.12], fov: 49 },
      { T: 15.0, pos: [-1.6, 2.9, 8.0], look: [0.05, 1.15, -0.05], fov: 48 },
      { T: 17.3, pos: [0.6, 2.55, 7.8], look: [0.1, 1.5, -0.1], fov: 47 },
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
  const ricePopEnv = (T) => {
    let e = 0;
    for (let j = 0; j < RICE_POPS.length; j++) {
      const tp = RICE_POPS[j], a = T - tp;
      if (a > -0.02) e += (j === 0 ? 1 : 0.6) * smooth(tp - 0.03, tp + 0.05, T) * Math.exp(-Math.max(0, a) * 2.5);
    }
    return e;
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
    shakeOf(ev.ext, 0.07); shakeOf(T_VENT, 0.10); shakeOf(ev.rice, 0.07); shakeOf(T_RICE_POP, 0.055);
    for (let j = 1; j < RICE_POPS.length; j++) shakeOf(RICE_POPS[j], 0.035);
    shakeOf(ev.plates, 0.085); shakeOf(T_SHATTER, 0.13); shakeOf(ev.tyre, 0.10); shakeOf(T_BURN, 0.05);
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
    const powderE = smooth(T_VENT - 0.02, T_VENT + 0.04, T) * Math.exp(-Math.max(0, T - T_VENT) * 2.3);
    const extHot = smooth(ev.ext + 1.1, ev.ext + 2.6, T) * (1 - smooth(ev.ext + 5.2, ev.ext + 6.8, T));
    flash.ext.intensity = 3 * flashEnv(ev.ext) + 12 * powderE + 2.6 * extHot;
    hotExt.intensity = 6.5 * extHot * (0.85 + 0.15 * Math.sin(T * 11));
    const popE = ricePopEnv(T);
    const riceHot = smooth(ev.rice + 0.3, ev.rice + 1.4, T) * (1 - smooth(ev.rice + 8.0, ev.rice + 9.8, T));
    flash.rice.intensity = 5 * flashEnv(ev.rice) + 2.2 * riceHot + 18 * popE;
    hotRice.intensity = 4.2 * smooth(ev.rice + 1.0, ev.rice + 2.4, T) * (1 - smooth(ev.rice + 8.2, ev.rice + 9.8, T)) * (0.84 + 0.16 * Math.sin(T * 9)) + 4 * popE;
    const platesHot = smooth(ev.plates + 0.3, ev.plates + 1.5, T) * (1 - smooth(T_SHATTER - 0.02, T_SHATTER + 0.1, T));
    const shatterE = flashEnv(T_SHATTER);
    flash.plates.intensity = 4 * flashEnv(ev.plates) + 1.7 * platesHot + 16 * shatterE;
    hotPlates.intensity = 3.4 * smooth(ev.plates + 0.8, ev.plates + 2.0, T) * (1 - smooth(T_SHATTER, T_SHATTER + 1.8, T)) * (0.86 + 0.14 * Math.sin(T * 8));
    const burnFlare = smooth(ev.tyre + 2.3, ev.tyre + 3.4, T) * (1 - smooth(ev.tyre + 7.4, ev.tyre + 8.8, T));
    flash.tyre.intensity = 6 * flashEnv(ev.tyre) + 2.6 * smooth(ev.tyre + 0.3, ev.tyre + 1.3, T) * (1 - smooth(ev.tyre + 8.0, ev.tyre + 9.6, T)) + 12 * burnFlare * (0.82 + 0.18 * Math.sin(T * 10));
    hotTyre.intensity = 15 * burnFlare * (0.84 + 0.16 * Math.sin(T * 12));
    // impact glow cards
    const setGlow = (m, e, peak) => { m.material.opacity = peak * e; m.quaternion.copy(camera.quaternion); };
    setGlow(impactGlow.ext, flashEnv(ev.ext) + 1.3 * powderE + 0.55 * extHot, 0.09);
    setGlow(impactGlow.rice, flashEnv(ev.rice) + 0.45 * riceHot + 1.0 * popE, 0.08);
    setGlow(impactGlow.plates, flashEnv(ev.plates) + 0.6 * platesHot + 1.1 * shatterE, 0.085);
    setGlow(impactGlow.tyre, flashEnv(ev.tyre) + 0.5 * smooth(ev.tyre + 0.5, ev.tyre + 1.4, T) * (1 - smooth(ev.tyre + 8.0, ev.tyre + 9.6, T)) + 0.9 * burnFlare, 0.095);
    lavaGlow.material.opacity = 0.065 + 0.015 * Math.sin(T * 1.9);
    lavaGlow.quaternion.copy(camera.quaternion);

    // ---- 1. fire extinguisher canister: fall, hit, vent powder, scorch, sink
    {
      const te = ev.ext;
      if (T > te + 6.8) exG.visible = false;
      else {
        exG.visible = true;
        if (T < te) {
          const dt = T;
          exG.position.set(exX + 0.42 * (1 - dt / te) * dt / te * 2, exY0 - 0.5 * G1 * dt * dt, exZ + 0.12 * (1 - dt / te));
          exG.rotation.set(0.42 + dt * 3.4, 0.35 + dt * 2.2, 0.55 - dt * 2.9);
          exG.scale.set(1, 1, 1);
          exRedMat.color.setRGB(0.66, 0.082, 0.07);
          exRedMat.emissiveIntensity = 0;
          exLabelMat.color.setRGB(0.83, 0.78, 0.68);
        } else {
          const a = T - te;
          const hop = 0.2 * Math.exp(-a * 3.0) * Math.abs(Math.sin(a * 6.0));
          const tip = smooth(0.06, 1.05, a);          // topples onto its side as it vents
          const whip = smooth(T_VENT - te - 0.05, T_VENT - te + 0.12, T) * Math.exp(-Math.max(0, a - 0.5) * 1.9);
          const char = smooth(1.3, 5.2, a);
          const sink = smooth(3.7, 6.0, a);
          exG.position.set(exX + 0.05 * Math.sin(a * 1.9) * (1 - sink), 0.44 + hop * (1 - smooth(0, 0.55, a)) - 0.46 * sink, exZ + 0.04 * Math.sin(a * 2.3) * (1 - sink));
          exG.rotation.set(0.05 * Math.sin(a * 2.4) * (1 - tip), 0.35 + 0.1 * Math.sin(a * 1.6) + 2.6 * smooth(0.42, 1.5, a), tip * 1.18 + 0.1 * whip * Math.sin(T * 38));
          const fs = 1 - 0.36 * sink;
          exG.scale.set((1 + 0.05 * char - 0.26 * sink) * fs, (1 - 0.32 * char - 0.3 * sink) * fs, (1 + 0.06 * char - 0.24 * sink) * fs);
          const cc = mix3([0.66, 0.082, 0.07], [0.2, 0.075, 0.05], char);
          exRedMat.color.setRGB(cc[0], cc[1], cc[2]);
          exRedMat.roughness = lerp(0.5, 0.86, char);
          exRedMat.emissive.setRGB(1.0, 0.34, 0.07);
          exRedMat.emissiveIntensity = (0.4 * char * (1 - 0.45 * sink) + 0.2 * whip) * (0.85 + 0.15 * Math.sin(T * 10));
          const lc = mix3([0.83, 0.78, 0.68], [0.2, 0.16, 0.13], char);
          exLabelMat.color.setRGB(lc[0], lc[1], lc[2]);
        }
      }
    }

    // ---- 2. bag of dry rice and the spilling grains
    {
      const te = ev.rice;
      if (T < te - rcFall || T > T_SPLIT + 2.2) rcG.visible = false;
      else {
        rcG.visible = true;
        if (T < te) {
          const dt = T - (te - rcFall);
          rcWhole.visible = true; rcHalfL.visible = false; rcHalfR.visible = false;
          rcG.position.set(rcX - 0.25 * (1 - dt / rcFall), rcY0 - 0.5 * G2 * dt * dt, rcZ);
          rcG.rotation.set(0.3 + dt * 2.1, 0.3 + dt * 1.3, 0.3 - dt * 1.8);
          rcG.scale.set(1, 1, 1);
          rcClothMat.emissiveIntensity = 0;
        } else if (T < T_SPLIT) {
          const a = T - te;
          rcWhole.visible = true; rcHalfL.visible = false; rcHalfR.visible = false;
          const hop = 0.22 * Math.exp(-a * 2.8) * Math.abs(Math.sin(a * 5.2));
          const swell = smooth(0, 1.5, a);
          rcG.position.set(rcX + 0.03 * Math.sin(a * 2.0), 0.46 + hop * (1 - smooth(0, 0.5, a)) + 0.06 * swell, rcZ + 0.02 * Math.cos(a * 2.4));
          rcG.rotation.set(0.07 * Math.sin(a * 2.3) * (1 - swell * 0.5), 0.3 + 0.1 * Math.sin(a * 1.4), 0.08 * Math.sin(a * 2.7) + 0.14 * swell * Math.sin(a * 9));
          rcG.scale.set(1 + 0.16 * swell, 1 - 0.12 * swell, 1 + 0.14 * swell);
          rcClothMat.emissive.setRGB(1.0, 0.36, 0.09);
          rcClothMat.emissiveIntensity = 0.17 * smooth(0.1, 1.4, a) * (0.85 + 0.15 * Math.sin(T * 10));
        } else {
          const sa = T - T_SPLIT;
          rcWhole.visible = false; rcHalfL.visible = true; rcHalfR.visible = true;
          const sp = smooth(0, 0.42, sa);
          const sink = smooth(0.25, 2.0, sa);
          rcG.position.set(rcX, 0.52 - 0.12 * sp - 0.75 * sink, rcZ);
          rcG.rotation.set(0, 0, 0);
          rcG.scale.set(1, 1, 1);
          rcClothMat2.emissive.setRGB(1.0, 0.36, 0.09);
          rcClothMat2.emissiveIntensity = 0.15 * (1 - smooth(0, 0.9, sa)) * (1 - 0.5 * sink);
          rcHalfL.position.set(-0.34 * sp, 0.05 * sp, 0); rcHalfL.rotation.set(0.1 * sp, 0, 1.15 * sp);
          rcHalfR.position.set(0.34 * sp, 0.05 * sp, 0); rcHalfR.rotation.set(-0.1 * sp, 0, -1.15 * sp);
          if (sink >= 1) rcG.visible = false;
        }
      }
      // grains
      for (let i = 0; i < GR_N; i++) {
        const d = grData[i], m = grMesh[i];
        if (T < d.tSpill) { m.visible = false; continue; }
        const rx = rcX + d.ox, rz = rcZ + d.oz;
        if (T < d.land) {
          const u = (T - d.tSpill) / d.fly;
          m.visible = true;
          m.position.set(lerp(rcX, rx, u), lerp(0.5, 0.14, u) + 4 * d.arc * u * (1 - u), lerp(rcZ, rz, u));
          m.rotation.set(d.r0[0] + T * d.spin, d.r0[1] + T * d.spin * 1.3, d.r0[2] + T * d.spin * 0.7);
          d.mat.color.setRGB(d.base[0], d.base[1], d.base[2]);
          d.mat.emissiveIntensity = 0;
          continue;
        }
        const a = T - d.land;
        const toast = smooth(0.25, 1.6, a);
        const char = smooth(1.5, 3.1, a);
        const sink = smooth(d.sink0, d.sink0 + d.sinkD, a);
        if (sink >= 1) { m.visible = false; continue; }
        // grains near the middle get tossed up by the lava pops
        let lift = 0, out = 0;
        if (d.rad < 1.3) {
          for (let j = 0; j < RICE_POPS.length; j++) {
            const pa = T - RICE_POPS[j];
            if (pa > 0 && pa < 0.72) {
              const u = pa / 0.72;
              const h = (j === 0 ? 0.62 : 0.42) * (1 - d.rad / 1.6) * Math.sin(Math.PI * u);
              lift += h; out += h * 0.5;
            }
          }
        }
        m.visible = true;
        const sc = d.s * (1 + 0.22 * smooth(0, 1.2, a)) * (1 - 0.55 * sink);
        m.scale.set(0.05 * sc, (0.03 + 0.022 * toast) * sc, (0.085 + 0.01 * toast) * sc);
        m.position.set(rx + (d.ox / (d.rad + 1e-4)) * out + 0.012 * Math.sin(a * 9 + i), 0.145 + lift + 0.015 * Math.sin(T * 5 + i) - 0.5 * sink, rz + (d.oz / (d.rad + 1e-4)) * out);
        m.rotation.set(d.r0[0] + a * 0.35 * (1 - 0.6 * sink) + lift * 4.0, d.r0[1] + a * 0.25, d.r0[2] + a * 0.3);
        const cc = mix3(mix3(d.base, [0.58, 0.36, 0.15], toast), [0.085, 0.07, 0.062], char);
        d.mat.color.setRGB(cc[0], cc[1], cc[2]);
        d.mat.roughness = lerp(0.72, 0.9, char);
        d.mat.emissive.setRGB(1.0, 0.4, 0.08);
        d.mat.emissiveIntensity = (0.34 * toast * (1 - 0.45 * char) + 0.22 * (1 - smooth(0, 0.5, a))) * (0.9 + 0.1 * Math.sin(T * 8 + i)) * (1 - 0.4 * sink);
      }
    }

    // ---- 3. stack of ceramic plates and its shards
    {
      const te = ev.plates;
      if (T < te - plFall || T >= T_SHATTER) plG.visible = false;
      else {
        plG.visible = true;
        if (T < te) {
          const dt = T - (te - plFall);
          plG.position.set(plX + 0.22 * (1 - dt / plFall), plY0 - 0.5 * G2 * dt * dt, plZ);
          plG.rotation.set(0.28 + dt * 1.7, 0.25 + dt * 1.1, 0.22 - dt * 1.9);
          plG.scale.set(1, 1, 1);
          plMat.emissiveIntensity = 0; plRimMat.emissiveIntensity = 0;
          for (let i = 0; i < PL_N; i++) { plPlates[i].rotation.set(0, 0.3, 0); }
        } else {
          const a = T - te;
          const hop = 0.26 * Math.exp(-a * 2.9) * Math.abs(Math.sin(a * 5.4));
          const hot = smooth(0.35, 1.5, a);
          const shake = smooth(0.9, 1.55, a);
          plG.position.set(plX + 0.025 * Math.sin(T * 39) * shake, 0.42 + hop * (1 - smooth(0, 0.45, a)) - 0.06 * hot, plZ + 0.02 * Math.cos(T * 35) * shake);
          plG.rotation.set(0.05 * Math.sin(a * 2.4) * (1 - shake) + 0.018 * Math.sin(T * 37) * shake, 0.35 + 0.07 * Math.sin(a * 1.7), 0.04 * Math.sin(a * 2.2) + 0.015 * Math.sin(T * 41) * shake);
          // plates jolt apart a little, stack leans, and each one cracks with a hot glow
          for (let i = 0; i < PL_N; i++) {
            const pg = plPlates[i];
            const tilt = 0.045 * i * hot + 0.03 * Math.sin(a * 22 + i * 1.3) * shake;
            pg.position.y = i * 0.082 + 0.012 * Math.sin(a * 16 + i) * smooth(0, 0.5, a);
            pg.rotation.set(tilt * 0.7 * Math.sin(i * 2.1 + 0.4), 0.3 + 0.2 * i * hot, tilt * Math.sin(i * 1.4 + 1.0));
            const dep = smooth(0.5, 1.5, a - i * 0.05);
            pg.scale.set(1 + 0.012 * dep * Math.sin(T * 44 + i), 1, 1 + 0.012 * dep * Math.cos(T * 40 + i));
          }
          plMat.emissive.setRGB(1.0, 0.36, 0.08);
          plRimMat.emissive.setRGB(1.0, 0.36, 0.08);
          plMat.emissiveIntensity = hot * 0.28 * (0.8 + 0.2 * Math.sin(T * 13));
          plRimMat.emissiveIntensity = hot * 0.34 * (0.8 + 0.2 * Math.sin(T * 13));
        }
      }
      // shards
      const sa = T - T_SHATTER;
      for (let i = 0; i < SH_N; i++) {
        const d = shData[i], m = shMesh[i];
        if (sa < 0) { m.visible = false; continue; }
        if (sa < d.tl) {
          // flying out
          m.visible = true;
          m.position.set(d.x0 + d.vx * sa, d.y0 + d.vy * sa - 0.5 * 9.8 * sa * sa, d.z0 + d.vz * sa);
          m.rotation.set(d.r0[0] + d.spin[0] * sa, d.r0[1] + d.spin[1] * sa, d.r0[2] + d.spin[2] * sa);
          d.mat.emissive.setRGB(1.0, 0.36, 0.08);
          d.mat.emissiveIntensity = 0.5 * (1 - 0.5 * smooth(0, 0.6, sa)) * (0.8 + 0.2 * Math.sin(T * 12 + i));
        } else {
          const la = sa - d.tl;
          const sink = smooth(0.9, 2.7, la);
          if (sink >= 1) { m.visible = false; continue; }
          m.visible = true;
          const lx = d.x0 + d.vx * d.tl, lz = d.z0 + d.vz * d.tl;
          m.position.set(lx, 0.155 - 0.04 * Math.exp(-la * 3) * Math.abs(Math.sin(la * 10)) + 0.012 * Math.sin(T * 6 + i) - 0.42 * sink, lz);
          m.rotation.set(lerp(d.r0[0] + d.spin[0] * d.tl, Math.PI / 2 + 0.25 * Math.sin(i * 2.3), smooth(0, 0.35, la)), d.r0[1] + d.spin[1] * d.tl, Math.PI / 2 + d.spin[2] * d.tl * 0.2 + Math.sin(i * 1.7));
          const fade = 1 - 0.5 * sink;
          m.scale.set(d.s * fade, 1.2 * fade * 1.2, d.s * fade);
          d.mat.emissive.setRGB(1.0, 0.36, 0.08);
          d.mat.emissiveIntensity = 0.42 * (1 - 0.5 * sink) * (0.8 + 0.2 * Math.sin(T * 11 + i)) * (1 - 0.5 * smooth(0, 0.8, la));
        }
      }
    }

    // ---- 4. car tyre and the glowing wire bead ring
    {
      const te = ev.tyre;
      if (T < te - tyFall || T > te + 10.6) tyG.visible = false;
      else {
        tyG.visible = true;
        let rx, ry, rz, py;
        if (T < te) {
          const dt = T - (te - tyFall);
          py = tyY0 - 0.5 * G2 * dt * dt;
          rx = 0.5 + dt * 2.4; ry = 0.3 + dt * 1.5; rz = 0.45 - dt * 2.0;
          tyG.position.set(tyX - 0.22 * (1 - dt / tyFall), py, tyZ);
          tyG.rotation.set(rx, ry, rz);
          tyG.scale.set(1, 1, 1);
        } else {
          const a = T - te;
          const settle = smooth(0, 0.42, a);
          const hop = 0.27 * Math.exp(-a * 2.6) * Math.abs(Math.sin(a * 5.0));
          const sinkG = smooth(6.9, 9.9, a);
          const RX0 = 0.5 + tyFall * 2.4, RY0 = 0.3 + tyFall * 1.5, RZ0 = 0.45 - tyFall * 2.0;
          tyG.position.set(tyX + 0.03 * Math.sin(a * 1.9), 0.33 + hop * (1 - smooth(0, 0.7, a)) - 0.62 * sinkG, tyZ + 0.02 * Math.sin(a * 2.3));
          tyG.rotation.set(RX0 * (1 - settle) + 0.07 * Math.sin(a * 2.1) * settle, RY0 * (1 - settle) + 0.42 * settle, RZ0 * (1 - settle) + 0.05 * Math.sin(a * 1.7) * settle);
          tyG.scale.set(1, 1, 1);
        }
        const a = Math.max(0, T - te);
        const reduced = T >= te;
        const curl = reduced ? smooth(0.9, 4.6, a) : 0;
        const rubK = reduced ? smooth(2.6, 5.4, a) : 0;
        const beadGlow = reduced ? smooth(2.8, 5.2, a) : 0;
        const beadSink = reduced ? smooth(7.2, 9.9, a) : 0;
        // rubber segments: curl, char, glow, burn away
        tyRubberMat.emissive.setRGB(1.0, 0.34, 0.06);
        tyLugMat.emissive.setRGB(1.0, 0.34, 0.06);
        const heat = reduced ? smooth(1.4, 3.0, a) * (1 - 0.55 * rubK) : 0;
        tyRubberMat.emissiveIntensity = heat * 0.95 * (0.8 + 0.2 * Math.sin(T * 12));
        tyLugMat.emissiveIntensity = heat * 1.0 * (0.8 + 0.2 * Math.sin(T * 12 + 1.3));
        for (let i = 0; i < TY_N; i++) {
          const { g, a0 } = tySeg[i];
          const on = rubK < 0.92 && !(beadSink >= 1);
          g.visible = on;
          if (!on) continue;
          const wob = Math.sin(a0 * 2.0 + T * 1.3);
          const R = TY_R * (1 - 0.15 * curl) * (1 + 0.045 * Math.sin(a0 * 3.0 + T * 0.8) * curl);
          const lift = curl * 0.72 * Math.max(0, Math.sin(a0 - 0.45)) * (0.62 + 0.38 * wob) + 0.035 * Math.sin(a0 * 2.0 + T * 1.1);
          g.position.set(Math.cos(a0) * R * (1 + 0.04 * curl), lift, Math.sin(a0) * R * (1 - 0.1 * curl));
          g.rotation.set(curl * 0.32 * Math.sin(a0 + T * 1.2), -a0, curl * 0.2 * wob);
          const rs = Math.max(0.02, 1 - 0.84 * rubK);
          g.scale.set(rs, rs * (1 - 0.2 * curl), rs);
        }
        // steel wire bead ring: stays behind, glows orange, sinks last
        tyBeadMat.emissive.setRGB(1.0, 0.36, 0.06);
        tyBeadMat.emissiveIntensity = beadGlow * 2.0 * (0.82 + 0.18 * Math.sin(T * 9));
        const bc = mix3([0.45, 0.46, 0.5], [1.0, 0.5, 0.18], beadGlow);
        tyBeadMat.color.setRGB(bc[0], bc[1], bc[2]);
        const beadOn = reduced && beadSink < 1;
        for (let i = 0; i < TY_N; i++) {
          const { g } = tyBead[i];
          g.visible = beadOn;
          if (!beadOn) continue;
          const bs = 1 - 0.3 * beadSink;
          g.scale.set(bs, bs, bs);
          g.position.y = 0.12 * curl + 0.03 * Math.sin(T * 3 + i * 1.1) - 0.52 * beadSink;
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
      // burning tyre: orange flame tongues climbing off the rubber with the black smoke
      const ta = T - T_BURN;
      if (ta > 0 && ta < 4.8) {
        const env = smooth(0.0, 0.7, ta) * (1 - smooth(3.6, 4.8, ta));
        for (let j = 0; j < 26; j++) {
          const k = ((T * 1.3 + j * 0.137) % 1);
          const strand = j % 6;
          const a2 = strand * 0.897 + Math.sin(T * 1.7 + strand) * 0.5;
          const rad = 0.26 + 0.34 * k;
          const fx = tyX + Math.cos(a2) * rad * 1.25;
          const fy = 0.55 + k * (2.3 + 0.8 * Math.sin(strand * 1.9 + T * 1.2));
          const fz = tyZ + Math.sin(a2) * rad * 0.8;
          const size = 0.92 - 0.5 * k + 0.12 * Math.sin(j * 2.1 + T * 9);
          const al = 0.58 * (1 - 0.86 * k) * env * (0.72 + 0.28 * Math.sin(T * 21 + j * 2.3));
          const c = mix3([3.0, 1.95, 0.56], [1.1, 0.2, 0.022], k);
          glowP.push(fx, fy, fz, size, al, c);
        }
      }
      glowP.commit();
    }
  };
}

export const scenes = {
  crater(ctx, params) { return buildCrater(ctx, params); },
};
