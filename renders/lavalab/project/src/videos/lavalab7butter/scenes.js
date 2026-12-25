// Lava Lab Short 7: "Butter vs Lava". One continuous low, close crater take. Four new drops:
// a whole stick of butter, a block of dry ice, a jar of marshmallows, and a bag of glass marbles.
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

// soft billboard puffs: smoke/steam/fog (normal blending), glow embers/sparks/flames (additive)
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

// hand-mixed frost texture for the dry ice block
function frostTex(THREE, seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const r = rng2(seed);
  g.fillStyle = '#e8f0f3'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) {
    const x = r() * 128, y = r() * 128, s = r.range(1, 4);
    const v = Math.floor(r.range(196, 252));
    g.fillStyle = `rgba(${v},${v + 2},${Math.min(255, v + 6)},${r.range(0.15, 0.6)})`;
    g.fillRect(x, y, s, s);
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * 128, y = r() * 128, s = r.range(2, 5);
    g.fillStyle = `rgba(${Math.floor(r.range(150, 190))},${Math.floor(r.range(170, 205))},${Math.floor(r.range(190, 225))},0.5)`;
    g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// brown paper bag texture with creases
function paperTex(THREE, seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const r = rng2(seed);
  g.fillStyle = '#b58e5f'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 600; i++) {
    const x = r() * 128, y = r() * 128, s = r.range(1, 3.4);
    const v = Math.floor(r.range(130, 205));
    g.fillStyle = `rgba(${v},${Math.floor(v * 0.78)},${Math.floor(v * 0.52)},${r.range(0.12, 0.4)})`;
    g.fillRect(x, y, s, s);
  }
  for (let i = 0; i < 9; i++) {
    const x = r() * 128;
    g.strokeStyle = 'rgba(90,62,34,0.35)'; g.lineWidth = r.range(1, 2.4);
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + r.range(-14, 14), 128); g.stroke();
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
  const T_BURST = ev.dryice + 5.8;   // dry ice block blows at 17.35 s
  const T_POP = ev.bag + 5.75;       // first marble pops up at 38.6 s
  ctx.post.ao = 0;
  ctx.post.bloom = 0.26;
  ctx.post.bloomThreshold = 1.08;

  scene.fog = new THREE.Fog(0x0d0605, 34, 150);
  scene.background = new THREE.Color('#070304');

  // warm environment for glass and metals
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
    new THREE.Vector4(0.05, -0.05, ev.butter, 0.18),
    new THREE.Vector4(0.12, -0.12, ev.dryice, 0.36),
    new THREE.Vector4(0.12, -0.12, T_BURST, 0.64),
    new THREE.Vector4(0.02, 0.22, ev.jar, 0.32),
    new THREE.Vector4(-0.08, 0.08, ev.bag, 0.44),
    new THREE.Vector4(-0.08, 0.08, T_POP, 0.28),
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
    butter: makeGlow('#ffc860', 9.5, 6.4, 0), dryice: makeGlow('#cfe6ff', 10.5, 6.8, 0),
    jar: makeGlow('#ffb868', 9.5, 6.0, 0), bag: makeGlow('#ff9a4a', 10.5, 6.6, 0),
  };
  impactGlow.butter.position.set(0.05, 1.05, -0.05);
  impactGlow.dryice.position.set(0.12, 1.1, -0.12);
  impactGlow.jar.position.set(0.02, 1.05, 0.22);
  impactGlow.bag.position.set(-0.08, 1.1, 0.08);

  // impact flash lights and hot lights
  const flash = {
    butter: new THREE.PointLight(0xffc060, 0, 26, 2), dryice: new THREE.PointLight(0xbfe0ff, 0, 26, 2),
    jar: new THREE.PointLight(0xffb060, 0, 24, 2), bag: new THREE.PointLight(0xff9a3a, 0, 26, 2),
  };
  flash.butter.position.set(0.05, 1.4, -0.05); flash.dryice.position.set(0.12, 1.4, -0.12);
  flash.jar.position.set(0.02, 1.3, 0.22); flash.bag.position.set(-0.08, 1.3, 0.08);
  Object.values(flash).forEach((l) => add(l));
  const hotButter = new THREE.PointLight(0xffa030, 0, 24, 2); hotButter.position.set(0.05, 1.6, -0.05); add(hotButter);
  const coldLight = new THREE.PointLight(0x9fd0ff, 0, 20, 2); coldLight.position.set(0.12, 1.1, -0.12); add(coldLight);
  const hotJar = new THREE.PointLight(0xff8a3a, 0, 22, 2); hotJar.position.set(0.02, 1.2, 0.22); add(hotJar);
  const hotBag = new THREE.PointLight(0xff6a20, 0, 24, 2); hotBag.position.set(-0.08, 1.3, 0.08); add(hotBag);

  const frostMap = frostTex(THREE, 7101);
  const paperMap = paperTex(THREE, 7102);

  // ---- 1. a whole stick of butter: falls at frame 0, hits at 0.62 s, melts fast and flares up
  const G1 = 22;
  const btX = 0.05, btZ = -0.05, btY0 = 4.65;
  const butterG = new THREE.Group();
  let butterMat, wrapperMat, butterBody;
  {
    butterMat = new THREE.MeshStandardMaterial({ color: '#ffe38f', roughness: 0.5, metalness: 0.0, emissive: '#ff9a20', emissiveIntensity: 0 });
    wrapperMat = new THREE.MeshStandardMaterial({ color: '#efe3c8', roughness: 0.92, metalness: 0.0 });
    butterBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 1.42), butterMat);
    butterG.add(butterBody);
    // cream paper band around the middle of the stick
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.49, 0.44), wrapperMat);
    butterG.add(band);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 1.44), new THREE.MeshStandardMaterial({ color: '#f2cf6e', roughness: 0.6 }));
    seam.position.y = 0.235; butterG.add(seam);
  }
  add(butterG);

  // ---- 2. a block of dry ice: lands at 11.55 s, hisses, white fog rolls out, bursts at 17.35 s
  const G2 = 40;
  const diX = 0.12, diZ = -0.12, diY0 = 8.6;
  const diFall = Math.sqrt(2 * (diY0 - 0.5) / G2);
  const diG = new THREE.Group();
  let diMat;
  {
    diMat = new THREE.MeshStandardMaterial({ map: frostMap, color: '#f0f6f8', roughness: 0.9, metalness: 0.0, emissive: '#5f8fd0', emissiveIntensity: 0 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 1.05), diMat);
    diG.add(body);
    const fr = rng2(7111);
    for (let i = 0; i < 7; i++) {
      const lump = new THREE.Mesh(new THREE.IcosahedronGeometry(fr.range(0.08, 0.16), 0), diMat);
      lump.position.set(fr.range(-0.5, 0.5), fr.range(-0.45, 0.45), fr.range(-0.46, 0.46));
      diG.add(lump);
    }
  }
  add(diG);
  // 14 frost chunks that fly out when the dry ice blows
  const DI_N = 14, diChunks = [];
  {
    const cr = rng2(7112);
    const cg = new THREE.IcosahedronGeometry(1, 0);
    for (let i = 0; i < DI_N; i++) {
      const a = cr() * TAU, sp = cr.range(1.4, 4.0), vy = cr.range(2.6, 5.6);
      const d = {
        s: cr.range(0.10, 0.22), vx: Math.cos(a) * sp, vz: Math.sin(a) * sp * 0.8, vy,
        life: cr.range(1.0, 1.9), r0: [cr.range(0, TAU), cr.range(0, TAU), cr.range(0, TAU)], spin: cr.range(3, 9),
        mat: new THREE.MeshStandardMaterial({ map: frostMap, color: '#e6f1f5', roughness: 0.85, emissive: '#a9d6ff', emissiveIntensity: 0.35 }),
      };
      const m = new THREE.Mesh(cg, d.mat);
      m.scale.setScalar(d.s);
      m.visible = false;
      add(m);
      diChunks.push({ d, m });
    }
  }

  // ---- 3. a jar of marshmallows: tipped glass jar pours 16 marshmallows at 22.0 s; they puff, toast, char, sink
  const GJ = 16;
  const mmX = 0.02, mmZ = 0.22;
  const jarX = 0.98, jarY = 4.92, jarZ = 0.42;
  const jLipX = 0.36, jLipY = 4.60, jLipZ = 0.30;
  const jFall = Math.sqrt(2 * (jLipY - 0.42) / GJ);
  const jarG = new THREE.Group();
  {
    const glassMat = new THREE.MeshStandardMaterial({ color: '#c4e6ec', roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.52, 1.12, 22, 1, true), glassMat);
    body.renderOrder = 6; jarG.add(body);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.52, 22), glassMat);
    bottom.rotation.x = Math.PI / 2; bottom.position.y = -0.56; bottom.renderOrder = 6; jarG.add(bottom);
    const lipM = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 22), glassMat);
    lipM.rotation.x = Math.PI / 2; lipM.position.y = 0.56; lipM.renderOrder = 6; jarG.add(lipM);
    const lidMat = new THREE.MeshStandardMaterial({ color: '#c9ced2', roughness: 0.4, metalness: 0.7 });
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.10, 20), lidMat);
    lid.position.y = -0.66; jarG.add(lid);
    // a few marshmallows still inside the jar
    const inMat = new THREE.MeshStandardMaterial({ color: '#fff4e2', roughness: 0.78 });
    const ir = rng2(7121);
    for (let i = 0; i < 6; i++) {
      const mm = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.16, 4, 10), inMat);
      mm.position.set(ir.range(-0.26, 0.26), ir.range(-0.28, 0.42), ir.range(-0.26, 0.26));
      mm.rotation.set(ir.range(0, 3), ir.range(0, 3), ir.range(0, 3));
      jarG.add(mm);
    }
  }
  add(jarG);

  const MM_N = 16, mmData = [], mmMesh = [];
  {
    const mr = rng2(7131);
    const mg = new THREE.CapsuleGeometry(0.16, 0.18, 4, 10);
    for (let i = 0; i < MM_N; i++) {
      const ang = mr() * TAU, rad = mr.range(0.1, 0.95);
      const d = {
        ox: Math.cos(ang) * rad, oz: Math.sin(ang) * rad * 0.8,
        land: ev.jar + i * 0.070 + mr.range(-0.015, 0.015),
        r0: [mr.range(0, TAU), mr.range(0, TAU), mr.range(0, TAU)],
        sink0: 5.2 + mr.range(0, 2.3), sinkD: mr.range(1.5, 2.0),
        mat: new THREE.MeshStandardMaterial({ color: '#fff4e2', roughness: 0.78, metalness: 0.0, emissive: '#ff7a1e', emissiveIntensity: 0 }),
      };
      const m = new THREE.Mesh(mg, d.mat);
      m.visible = false;
      add(m);
      mmData.push(d); mmMesh.push(m);
    }
  }

  // ---- 4. a bag of glass marbles: lands at 32.85 s, bursts open, 22 marbles sink, glow orange, pop back up
  const bgX = -0.08, bgZ = 0.08, bgY0 = 8.6;
  const bgFall = Math.sqrt(2 * (bgY0 - 0.5) / G2);
  const bagG = new THREE.Group();
  let bagMat;
  {
    bagMat = new THREE.MeshStandardMaterial({ map: paperMap, color: '#b58e5f', roughness: 0.92, metalness: 0.0, emissive: '#5a2a08', emissiveIntensity: 0 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.68), bagMat);
    bagG.add(body);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.18, 0.72), new THREE.MeshStandardMaterial({ map: paperMap, color: '#caa472', roughness: 0.94 }));
    flap.position.y = 0.56; flap.rotation.x = 0.12; bagG.add(flap);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 6, 18), new THREE.MeshStandardMaterial({ color: '#d9c9a8', roughness: 0.9 }));
    tie.rotation.x = Math.PI / 2; tie.position.y = 0.44; bagG.add(tie);
    // a few marbles poking out of the open top
    const mr = rng2(7141);
    const peek = ['#2f8f9a', '#c98a2a', '#2f5fa8', '#c05a7a', '#3f8f5a'];
    for (let i = 0; i < 6; i++) {
      const pm = new THREE.Mesh(new THREE.SphereGeometry(mr.range(0.11, 0.15), 12, 10), new THREE.MeshStandardMaterial({ color: peek[i % peek.length], roughness: 0.1, metalness: 0.15 }));
      pm.position.set(mr.range(-0.3, 0.3), 0.56 + mr.range(-0.04, 0.10), mr.range(-0.2, 0.2));
      bagG.add(pm);
    }
  }
  add(bagG);

  const MB_N = 22, mbData = [], mbMesh = [];
  {
    const mr = rng2(7151);
    const palette = ['#2f8f9a', '#c98a2a', '#2f5fa8', '#3f8f5a', '#c05a7a', '#7a5ab0', '#b8c8c8', '#d4a23a'];
    const sg = new THREE.SphereGeometry(1, 14, 11);
    for (let i = 0; i < MB_N; i++) {
      const ang = (i / MB_N) * TAU + mr.range(-0.25, 0.25), rad = mr.range(0.16, 1.38);
      const s = mr.range(0.115, 0.19);
      const land = ev.bag + 0.42 + mr.range(0, 0.5);
      const fly = mr.range(0.30, 0.60);
      const apex = mr.range(1.15, 2.95);
      const v0 = Math.sqrt(2 * 9.5 * apex);
      const pop = T_POP + i * 0.135 + mr.range(-0.04, 0.04);
      const d = {
        ox: Math.cos(ang) * rad, oz: Math.sin(ang) * rad * 0.85, s,
        tSpill: land - fly, land, fly, arc: mr.range(0.22, 0.6),
        pop, v0, tUp: v0 / 9.5, vx: Math.cos(ang) * mr.range(0.15, 0.6), vz: Math.sin(ang) * mr.range(0.12, 0.45),
        r0: [mr.range(0, TAU), mr.range(0, TAU), mr.range(0, TAU)], spin: mr.range(2.0, 5.0),
        baseCol: palette[i % palette.length],
        mat: new THREE.MeshStandardMaterial({ color: palette[i % palette.length], roughness: 0.08, metalness: 0.18, emissive: '#000000', emissiveIntensity: 0 }),
      };
      const m = new THREE.Mesh(sg, d.mat);
      m.visible = false;
      add(m);
      mbData.push(d); mbMesh.push(m);
    }
  }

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

  // ---- BUTTER particles: splash on impact, then steam and yellow sparks with the flame
  {
    const t0 = ev.butter, x = btX, z = btZ;
    addSmoke(28, { t0, spread: 0.06, life0: 1.0, life1: 2.2, x, y: 0.45, z, w: 0.6, h: 0.2, v0: 0.7, v1: 2.3, u0: 1.0, u1: 2.8, s0: 0.36, s1: 1.8, c0: [0.72, 0.67, 0.58], c1: [0.3, 0.28, 0.26], a: 0.23, drag: 1.05, buoy: 0.55 });
    addGlow(44, { t0, spread: 0.05, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.55, h: 0.12, v0: 1.5, v1: 5.2, u0: 1.6, u1: 6.4, s0: 0.09, s1: 0.028, c0: [2.6, 1.7, 0.5], c1: [0.95, 0.2, 0.03], a: 0.84, g: -9.5, drag: 0.55 });
    // flare: dark greasy smoke and bright yellow sparks climbing with the flame
    addSmoke(44, { t0: t0 + 1.7, spread: 0, delay: 3.4, life0: 1.8, life1: 3.4, x, y: 0.9, z, w: 0.55, h: 0.25, radial: 0.3, v0: 0.1, v1: 0.7, u0: 1.2, u1: 3.4, s0: 0.5, s1: 2.7, c0: [0.38, 0.32, 0.26], c1: [0.15, 0.13, 0.13], a: 0.25, drag: 0.6, buoy: 0.6 });
    addGlow(34, { t0: t0 + 1.8, spread: 0, delay: 3.6, life0: 0.55, life1: 1.4, x, y: 0.8, z, w: 0.45, h: 0.2, v0: 0.4, v1: 2.0, u0: 2.0, u1: 5.6, s0: 0.08, s1: 0.024, c0: [2.7, 1.7, 0.45], c1: [1.0, 0.24, 0.04], a: 0.78, g: -5.5, drag: 0.6 });
    addSmoke(22, { t0: t0 + 4.0, spread: 0, delay: 1.8, life0: 1.6, life1: 3.0, x, y: 0.6, z, w: 0.5, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.6, u0: 1.0, u1: 2.6, s0: 0.45, s1: 2.2, c0: [0.4, 0.36, 0.32], c1: [0.16, 0.14, 0.14], a: 0.22, drag: 0.6, buoy: 0.55 });
  }

  // ---- DRY ICE particles: cold splash, rolling white fog, then the violent burst
  {
    const t0 = ev.dryice, x = diX, z = diZ;
    // impact: white cold spray
    addSmoke(42, { t0, spread: 0.06, life0: 1.1, life1: 2.4, x, y: 0.5, z, w: 0.7, h: 0.25, radial: 0.75, v0: 0.7, v1: 2.6, u0: 0.7, u1: 2.2, s0: 0.42, s1: 2.0, c0: [0.86, 0.9, 0.93], c1: [0.5, 0.54, 0.58], a: 0.26, drag: 1.0, buoy: 0.28 });
    addGlow(34, { t0, spread: 0.06, life0: 0.45, life1: 1.1, x, y: 0.35, z, w: 0.6, h: 0.14, v0: 1.5, v1: 4.8, u0: 1.6, u1: 5.6, s0: 0.085, s1: 0.028, c0: [1.0, 1.15, 1.4], c1: [0.4, 0.55, 0.85], a: 0.72, g: -9.2, drag: 0.55 });
    // thick white fog that rolls low and wide over the lava while it hisses
    addSmoke(150, { t0: t0 + 0.25, spread: 0, delay: 5.6, life0: 2.6, life1: 4.6, x, y: 0.38, z, w: 0.9, h: 0.15, radial: 1.0, v0: 0.25, v1: 1.45, u0: 0.04, u1: 0.30, s0: 0.55, s1: 3.4, c0: [0.88, 0.91, 0.94], c1: [0.58, 0.63, 0.68], a: 0.2, drag: 1.2, buoy: 0.06, wind: [0.42, 0.02, -0.3], fadeIn: 0.18 });
    addSmoke(90, { t0: t0 + 0.8, spread: 0, delay: 5.0, life0: 2.4, life1: 4.2, x, y: 0.45, z, w: 1.1, h: 0.2, radial: 0.9, v0: 0.2, v1: 1.1, u0: 0.08, u1: 0.38, s0: 0.5, s1: 2.8, c0: [0.8, 0.84, 0.88], c1: [0.5, 0.55, 0.6], a: 0.16, drag: 1.1, buoy: 0.1, wind: [-0.3, 0.03, 0.28], fadeIn: 0.2 });
    // cold fizz bubbles at the surface
    addGlow(36, { t0: t0 + 0.5, spread: 0, delay: 5.0, life0: 0.4, life1: 1.0, x, y: 0.36, z, w: 0.7, h: 0.1, v0: 0.5, v1: 1.8, u0: 1.0, u1: 3.0, s0: 0.06, s1: 0.02, c0: [0.95, 1.05, 1.3], c1: [0.5, 0.65, 0.95], a: 0.55, g: -8.2, drag: 0.7 });
    // the burst at 17.35 s: steam blast, fog surge, sparks and lava
    const tb = T_BURST;
    addSmoke(80, { t0: tb, spread: 0.08, life0: 1.5, life1: 3.4, x, y: 0.8, z, w: 0.7, h: 0.4, radial: 1.0, v0: 1.0, v1: 5.4, u0: 1.2, u1: 5.6, s0: 0.5, s1: 2.9, c0: [0.9, 0.93, 0.96], c1: [0.5, 0.55, 0.6], a: 0.24, drag: 1.0, buoy: 0.22 });
    addSmoke(50, { t0: tb + 0.15, spread: 0, delay: 2.0, life0: 2.8, life1: 4.8, x, y: 0.4, z, w: 1.2, h: 0.2, radial: 0.9, v0: 0.4, v1: 2.2, u0: 0.03, u1: 0.24, s0: 0.7, s1: 3.6, c0: [0.82, 0.86, 0.9], c1: [0.48, 0.53, 0.58], a: 0.16, drag: 1.1, buoy: 0.05, wind: [0.4, 0, -0.28], fadeIn: 0.18 });
    addGlow(70, { t0: tb, spread: 0.08, life0: 0.55, life1: 1.5, x, y: 0.5, z, w: 0.6, h: 0.3, v0: 2.0, v1: 7.8, u0: 2.2, u1: 8.2, s0: 0.11, s1: 0.032, c0: [2.6, 1.25, 0.4], c1: [0.95, 0.2, 0.04], a: 0.86, g: -9.5, drag: 0.5 });
    addGlow(38, { t0: tb, spread: 0.08, life0: 0.5, life1: 1.3, x, y: 0.5, z, w: 0.6, h: 0.3, v0: 1.8, v1: 6.4, u0: 2.0, u1: 7.0, s0: 0.095, s1: 0.03, c0: [1.05, 1.2, 1.45], c1: [0.42, 0.58, 0.9], a: 0.74, g: -9.2, drag: 0.55 });
    addSmoke(22, { t0: tb + 1.2, spread: 0, delay: 1.8, life0: 2.0, life1: 3.6, x, y: 0.55, z, w: 0.6, h: 0.2, radial: 0.35, v0: 0.1, v1: 0.6, u0: 0.9, u1: 2.4, s0: 0.6, s1: 2.9, c0: [0.42, 0.4, 0.38], c1: [0.17, 0.15, 0.15], a: 0.22, drag: 0.6, buoy: 0.5 });
  }

  // ---- MARSHMALLOW particles: little puffs as each lands, toasting smoke and crumbs
  for (let i = 0; i < MM_N; i++) {
    const d = mmData[i];
    addSmoke(2, { t0: d.land, spread: 0.05, life0: 0.5, life1: 1.1, x: mmX + d.ox, y: 0.42, z: mmZ + d.oz, w: 0.18, h: 0.06, radial: 0.3, v0: 0.1, v1: 0.6, u0: 0.6, u1: 1.8, s0: 0.24, s1: 1.0, c0: [0.62, 0.56, 0.5], c1: [0.3, 0.27, 0.25], a: 0.17, drag: 0.8, buoy: 0.5 });
  }
  {
    addSmoke(34, { t0: ev.jar + 1.5, spread: 0, delay: 3.4, life0: 1.5, life1: 3.0, x: mmX, y: 0.55, z: mmZ, w: 0.8, h: 0.15, radial: 0.35, v0: 0.1, v1: 0.6, u0: 0.9, u1: 2.5, s0: 0.35, s1: 1.8, c0: [0.52, 0.47, 0.42], c1: [0.22, 0.2, 0.19], a: 0.21, drag: 0.7, buoy: 0.55 });
    addGlow(28, { t0: ev.jar + 2.0, spread: 0, delay: 3.6, life0: 0.5, life1: 1.2, x: mmX, y: 0.55, z: mmZ, w: 0.8, h: 0.15, v0: 0.4, v1: 1.8, u0: 1.0, u1: 3.4, s0: 0.07, s1: 0.022, c0: [2.3, 1.1, 0.35], c1: [0.9, 0.2, 0.04], a: 0.68, g: -7.5, drag: 0.6 });
    // sinking splashes, one by one
    for (const tt of [27.2, 28.3, 29.2, 30.2]) {
      addSmoke(5, { t0: tt, spread: 0.35, life0: 0.8, life1: 1.8, x: mmX, y: 0.42, z: mmZ, w: 0.6, h: 0.1, radial: 0.3, v0: 0.2, v1: 1.0, u0: 0.8, u1: 2.2, s0: 0.3, s1: 1.4, c0: [0.5, 0.46, 0.42], c1: [0.22, 0.2, 0.19], a: 0.2, drag: 0.8, buoy: 0.5 });
      addGlow(5, { t0: tt, spread: 0.35, life0: 0.4, life1: 1.0, x: mmX, y: 0.38, z: mmZ, w: 0.6, h: 0.1, v0: 0.8, v1: 2.8, u0: 1.2, u1: 4.0, s0: 0.075, s1: 0.024, c0: [2.3, 1.05, 0.34], c1: [0.9, 0.2, 0.04], a: 0.72, g: -8.2, drag: 0.6 });
    }
  }

  // ---- MARBLE particles: bag hit, spill splashes, glow trail while they pop up
  {
    const t0 = ev.bag, x = bgX, z = bgZ;
    addSmoke(34, { t0, spread: 0.06, life0: 1.1, life1: 2.4, x, y: 0.5, z, w: 0.7, h: 0.25, radial: 0.65, v0: 0.8, v1: 2.5, u0: 1.1, u1: 3.0, s0: 0.4, s1: 1.95, c0: [0.64, 0.56, 0.47], c1: [0.27, 0.24, 0.22], a: 0.25, drag: 1.0, buoy: 0.5 });
    addGlow(44, { t0, spread: 0.06, life0: 0.5, life1: 1.25, x, y: 0.35, z, w: 0.6, h: 0.14, v0: 1.5, v1: 5.2, u0: 1.6, u1: 6.2, s0: 0.09, s1: 0.028, c0: [2.4, 1.2, 0.4], c1: [0.9, 0.2, 0.04], a: 0.82, g: -9.2, drag: 0.55 });
    addGlow(18, { t0, spread: 0.08, life0: 0.35, life1: 0.9, x, y: 0.6, z, w: 0.45, h: 0.3, v0: 1.4, v1: 4.2, u0: 1.4, u1: 4.6, s0: 0.075, s1: 0.024, c0: [1.1, 1.25, 1.5], c1: [0.5, 0.62, 0.9], a: 0.66, g: -9.0, drag: 0.6 });
    addSmoke(24, { t0: t0 + 2.4, spread: 0, delay: 2.6, life0: 1.6, life1: 3.0, x, y: 0.6, z, w: 0.8, h: 0.15, radial: 0.35, v0: 0.1, v1: 0.6, u0: 0.9, u1: 2.6, s0: 0.45, s1: 2.2, c0: [0.44, 0.4, 0.37], c1: [0.19, 0.17, 0.16], a: 0.22, drag: 0.6, buoy: 0.55 });
    // each marble: splash on landing, burst puff and sparks when it pops up
    for (let i = 0; i < MB_N; i++) {
      const d = mbData[i], rx = bgX + d.ox, rz = bgZ + d.oz;
      addSmoke(2, { t0: d.land, spread: 0.04, life0: 0.5, life1: 1.1, x: rx, y: 0.32, z: rz, w: 0.15, h: 0.05, radial: 0.3, v0: 0.15, v1: 0.8, u0: 0.6, u1: 1.8, s0: 0.22, s1: 0.95, c0: [0.56, 0.5, 0.44], c1: [0.26, 0.23, 0.21], a: 0.18, drag: 0.8, buoy: 0.5 });
      addSmoke(3, { t0: d.pop, spread: 0.03, life0: 0.6, life1: 1.4, x: rx, y: 0.32, z: rz, w: 0.16, h: 0.05, radial: 0.3, v0: 0.3, v1: 1.3, u0: 0.8, u1: 2.6, s0: 0.28, s1: 1.3, c0: [0.6, 0.52, 0.45], c1: [0.25, 0.21, 0.19], a: 0.22, drag: 0.8, buoy: 0.5 });
      addGlow(7, { t0: d.pop, spread: 0.03, life0: 0.45, life1: 1.15, x: rx, y: 0.28, z: rz, w: 0.15, h: 0.08, v0: 0.8, v1: 3.2, u0: 1.2, u1: 4.8, s0: 0.08, s1: 0.026, c0: [2.5, 1.25, 0.36], c1: [0.95, 0.2, 0.04], a: 0.82, g: -7.8, drag: 0.55 });
    }
  }

  const smokeP = makePuffs(THREE, 1600, 'smoke');
  const glowP = makePuffs(THREE, 1100, 'glow');
  add(smokeP.mesh, glowP.mesh);

  // ---- camera keyframes over the whole take (same low, close move as Shorts 05 and 06)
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
    shakeOf(ev.butter, 0.06); shakeOf(ev.dryice, 0.08); shakeOf(T_BURST, 0.16); shakeOf(ev.jar, 0.07); shakeOf(ev.bag, 0.085); shakeOf(T_POP, 0.035);
    for (let i = 0; i < MB_N; i += 3) shakeOf(mbData[i].pop, 0.014);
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
    const butterFlare = smooth(ev.butter + 1.3, ev.butter + 2.3, T) * (1 - smooth(ev.butter + 4.6, ev.butter + 6.4, T));
    flash.butter.intensity = 3 * flashEnv(ev.butter) + 9.5 * butterFlare * (0.82 + 0.18 * Math.sin(T * 11));
    const burstE = smooth(T_BURST - 0.02, T_BURST + 0.04, T) * Math.exp(-Math.max(0, T - T_BURST) * 1.9);
    flash.dryice.intensity = 5 * flashEnv(ev.dryice) + 3 * coldLightEnv(T, ev.dryice, T_BURST) + 26 * burstE;
    flash.jar.intensity = 5 * flashEnv(ev.jar) + 2.2 * smooth(ev.jar + 0.3, ev.jar + 1.4, T) * (1 - smooth(ev.jar + 8.4, ev.jar + 10.2, T));
    flash.bag.intensity = 6 * flashEnv(ev.bag) + 2.5 * smooth(ev.bag + 0.3, ev.bag + 1.3, T) * (1 - smooth(ev.bag + 8.2, ev.bag + 10.0, T)) + 7 * smooth(T_POP - 0.05, T_POP + 0.1, T) * (1 - smooth(ev.bag + 9.2, ev.bag + 10.4, T));
    hotButter.intensity = 13 * butterFlare * (0.84 + 0.16 * Math.sin(T * 12));
    coldLight.intensity = coldLightEnv(T, ev.dryice, T_BURST) * 4.0 * (0.85 + 0.15 * Math.sin(T * 13));
    hotJar.intensity = 3.2 * smooth(ev.jar + 1.2, ev.jar + 2.4, T) * (1 - smooth(ev.jar + 8.0, ev.jar + 9.8, T)) * (0.86 + 0.14 * Math.sin(T * 8));
    hotBag.intensity = 4.2 * smooth(ev.bag + 2.0, ev.bag + 4.0, T) * (1 - smooth(ev.bag + 8.6, ev.bag + 10.2, T)) * (0.86 + 0.14 * Math.sin(T * 7));
    // impact glow cards
    const setGlow = (m, e, peak) => { m.material.opacity = peak * e; m.quaternion.copy(camera.quaternion); };
    setGlow(impactGlow.butter, flashEnv(ev.butter) + 0.85 * butterFlare, 0.085);
    setGlow(impactGlow.dryice, flashEnv(ev.dryice) + 0.45 * coldLightEnv(T, ev.dryice, T_BURST) + 1.1 * burstE, 0.1);
    setGlow(impactGlow.jar, flashEnv(ev.jar) + 0.45 * smooth(ev.jar + 0.5, ev.jar + 1.4, T) * (1 - smooth(ev.jar + 8.4, ev.jar + 10.2, T)), 0.07);
    setGlow(impactGlow.bag, flashEnv(ev.bag) + 0.5 * smooth(ev.bag + 0.5, ev.bag + 1.4, T) * (1 - smooth(ev.bag + 8.2, ev.bag + 10.0, T)) + 0.55 * smooth(T_POP, T_POP + 0.4, T) * (1 - smooth(ev.bag + 9.2, ev.bag + 10.4, T)), 0.08);
    lavaGlow.material.opacity = 0.065 + 0.015 * Math.sin(T * 1.9);
    lavaGlow.quaternion.copy(camera.quaternion);

    // ---- 1. stick of butter: fall, melt, flare, gone
    {
      const te = ev.butter;
      if (T > te + 6.6) butterG.visible = false;
      else {
        butterG.visible = true;
        if (T < te) {
          const dt = T;
          butterG.position.set(btX + 0.42 * (1 - dt / te) * dt / te * 2, btY0 - 0.5 * G1 * dt * dt, btZ + 0.12 * (1 - dt / te));
          butterG.rotation.set(0.5 + dt * 3.6, 0.4 + dt * 2.2, 0.6 - dt * 2.8);
          butterG.scale.set(1, 1, 1);
          butterMat.emissiveIntensity = 0;
          wrapperMat.color.setRGB(0.94, 0.89, 0.78);
          wrapperMat.visible = true;
        } else {
          const a = T - te;
          const hop = 0.16 * Math.exp(-a * 3.0) * Math.abs(Math.sin(a * 6.0));
          const melt = smooth(0, 1.75, a);          // melts 0.62-2.37 s
          const flare = smooth(1.4, 2.4, a) * (1 - smooth(4.5, 6.3, a));
          const sink = smooth(3.7, 5.9, a);         // sinks from 4.3 to 6.5 s
          const charK = smooth(2.4, 5.6, a);
          butterG.position.set(btX + 0.05 * Math.sin(a * 1.9) * (1 - sink), 0.40 + hop * (1 - melt) - 0.42 * sink, btZ + 0.04 * Math.sin(a * 2.3) * (1 - sink));
          butterG.rotation.set(0.05 * Math.sin(a * 2.4) * (1 - melt) + 0.02 * Math.sin(a * 3.1) * melt, 0.32 + 0.10 * melt * Math.sin(a * 1.6), 0.04 * Math.sin(a * 2.2));
          const fs = 1 - 0.35 * sink;
          butterG.scale.set((1 + 0.42 * melt - 0.3 * sink) * fs, (1 - 0.64 * melt) * fs, (1 + 0.34 * melt - 0.25 * sink) * fs);
          const c0 = [1.0, 0.87, 0.52], c1 = [1.0, 0.72, 0.26], c2 = [0.32, 0.17, 0.08];
          const cc = mix3(mix3(c0, c1, melt), c2, charK);
          butterMat.color.setRGB(cc[0], cc[1], cc[2]);
          butterMat.roughness = lerp(0.5, 0.22, melt) + 0.4 * charK;
          butterMat.emissive.setRGB(1.0, 0.42, 0.08);
          butterMat.emissiveIntensity = (0.12 * (1 - smooth(0, 1.2, a)) + 0.28 * flare) * (0.85 + 0.15 * Math.sin(T * 10)) * (1 - 0.5 * sink);
          wrapperMat.visible = melt < 0.62;
        }
      }
    }

    // ---- 2. block of dry ice
    {
      const te = ev.dryice;
      if (T < te - diFall || T > te + 10.2) diG.visible = false;
      else {
        if (T < te) {
          diG.visible = true;
          const dt = T - (te - diFall);
          diG.position.set(diX - 0.25 * (1 - dt / diFall), diY0 - 0.5 * G2 * dt * dt, diZ);
          diG.rotation.set(0.35 + dt * 2.2, 0.25 + dt * 1.3, 0.3 - dt * 1.9);
          diG.scale.set(1, 1, 1);
          diMat.emissive.setRGB(0.66, 0.84, 1.0);
          diMat.emissiveIntensity = 0.3;
        } else {
          const a = T - te;
          if (a >= 5.8) diG.visible = false;
          else {
            diG.visible = true;
            const hop = 0.30 * Math.exp(-a * 2.6) * Math.abs(Math.sin(a * 5.0));
            const bob = 0.07 * Math.sin(a * 2.8 + 1.0) * Math.exp(-a * 0.25);
            const sub = 1 - 0.2 * smooth(0.2, 5.8, a);
            const shake = smooth(4.4, 5.8, a);
            diG.position.set(diX + 0.018 * Math.sin(T * 41) * shake, 0.50 + hop * (1 - 0.5 * smooth(0.5, 2.0, a)) + bob - 0.05 * smooth(3.6, 5.8, a), diZ + 0.014 * Math.cos(T * 37) * shake);
            diG.rotation.set(0.07 * Math.sin(a * 2.3) * (1 - shake) + 0.02 * Math.sin(T * 33) * shake, 0.3 + 0.12 * Math.sin(a * 1.4) * (1 - shake), 0.08 * Math.sin(a * 2.7) * (1 - shake) + 0.02 * Math.sin(T * 39) * shake);
            diG.scale.set(sub, sub * (1 - 0.18 * smooth(3.4, 5.8, a)), sub);
            diMat.emissive.setRGB(0.66, 0.84, 1.0);
            diMat.emissiveIntensity = 0.46 + 0.1 * smooth(1.0, 4.0, a) + 0.32 * shake * (0.7 + 0.3 * Math.sin(T * 26));
          }
        }
      }
      // flying frost chunks
      const ca = T - T_BURST;
      for (let i = 0; i < DI_N; i++) {
        const { d, m } = diChunks[i];
        const on = ca >= 0 && ca < d.life;
        m.visible = on;
        if (!on) continue;
        m.position.set(diX + d.vx * ca, 1.0 + d.vy * ca - 0.5 * 9.6 * ca * ca, diZ + d.vz * ca);
        m.rotation.set(d.r0[0] + d.spin * ca, d.r0[1] + d.spin * 0.7 * ca, d.r0[2] + d.spin * 0.4 * ca);
        m.scale.setScalar(d.s * (1 - 0.45 * smooth(d.life - 0.5, d.life, ca)));
      }
    }

    // ---- 3. glass jar and marshmallows
    {
      const jOn = T > 20.9 && T < 23.3;
      jarG.visible = jOn;
      if (jOn) {
        const come = smooth(20.95, 21.32, T);
        const go = smooth(22.25, 23.2, T);
        jarG.position.set(lerp(jarX + 1.3, jarX, come) + 0.4 * go, lerp(jarY + 1.2, jarY, come) + 2.2 * go + 0.05 * Math.sin(T * 6.1), jarZ);
        jarG.rotation.set(0.1 + 0.05 * Math.sin(T * 2.7), 0.3 + 0.06 * Math.sin(T * 2.1), lerp(1.2, 2.08, come) + 0.05 * Math.sin(T * 6.4) + 0.5 * go);
      }
      for (let i = 0; i < MM_N; i++) {
        const d = mmData[i], m = mmMesh[i];
        const sp = d.land - jFall;
        const a = T - d.land;
        if (T < sp || a > d.sink0 + d.sinkD) { m.visible = false; continue; }
        const tx = mmX + d.ox, tz = mmZ + d.oz;
        if (T < d.land) {
          const k = clamp((T - sp) / jFall);
          const dt = T - sp;
          m.visible = true;
          m.position.set(lerp(jLipX + 0.05 * Math.sin(i * 2.1), tx, k), jLipY - 0.5 * GJ * dt * dt, lerp(jLipZ + 0.04 * Math.cos(i * 1.7), tz, k));
          m.rotation.set(d.r0[0] + dt * 5.2, d.r0[1] + dt * 4.1, d.r0[2] + dt * 6.0);
          m.scale.set(1, 1, 1);
          d.mat.color.setRGB(1.0, 0.956, 0.886);
          d.mat.emissive.setRGB(1.0, 0.93, 0.82);
          d.mat.emissiveIntensity = 0.3;
          continue;
        }
        const puff = smooth(0.22, 1.15, a);
        const toast = smooth(1.0, 2.7, a);
        const char = smooth(2.3, 4.1, a);
        const sink = smooth(d.sink0, d.sink0 + d.sinkD, a);
        const bounce = 0.15 * Math.exp(-a * 3.2) * Math.abs(Math.sin(a * 5.5));
        m.visible = sink < 1;
        if (!m.visible) continue;
        const s = (1 + 0.52 * puff) * (1 - 0.55 * sink);
        m.position.set(tx + 0.05 * Math.sin(a * 2.1 + i) * (1 - 0.5 * sink), 0.40 + bounce * (1 - puff) + 0.10 * puff + 0.03 * Math.sin(T * 4.2 + i) - 0.55 * sink, tz + 0.04 * Math.cos(a * 1.8 + i * 1.3) * (1 - 0.5 * sink));
        m.rotation.set(0.22 * Math.sin(a * 1.9 + i) + 0.3 * sink * i, 0.5 * Math.sin(a * 1.3 + i * 0.7), Math.PI / 2 + 0.3 * Math.sin(a * 1.7 + i * 1.1) + 0.5 * sink);
        m.scale.set(s, s, s);
        const cW = [1.0, 0.956, 0.886], cT = [0.97, 0.72, 0.36], cD = [0.52, 0.27, 0.10], cC = [0.12, 0.08, 0.065];
                  const cc = mix3(mix3(cW, cT, toast), mix3(cD, cC, smooth(2.6, 4.4, a)), char);
        d.mat.color.setRGB(cc[0], cc[1], cc[2]);
        d.mat.roughness = 0.78 + 0.14 * char;
        const ec = mix3([1.0, 0.92, 0.8], [1.0, 0.42, 0.09], char);
        d.mat.emissive.setRGB(ec[0], ec[1], ec[2]);
        d.mat.emissiveIntensity = (0.36 * (1 - 0.45 * char) + 0.16 * (1 - smooth(0, 0.9, a))) * (0.9 + 0.1 * Math.sin(T * 8 + i)) * (1 - 0.45 * sink);
      }
    }

    // ---- 4. bag of glass marbles
    {
      const te = ev.bag;
      if (T > te + 2.1) bagG.visible = false;
      else if (T < te - bgFall) bagG.visible = false;
      else {
        bagG.visible = true;
        if (T < te) {
          const dt = T - (te - bgFall);
          bagG.position.set(bgX + 0.22 * (1 - dt / bgFall), bgY0 - 0.5 * G2 * dt * dt, bgZ);
          bagG.rotation.set(0.3 + dt * 1.9, 0.35 + dt * 1.3, 0.25 - dt * 2.1);
          bagG.scale.set(1, 1, 1);
          bagMat.emissiveIntensity = 0;
        } else {
          const a = T - te;
          const flat = smooth(0, 0.8, a);
          const sink = smooth(0.25, 1.7, a);
          bagG.position.set(bgX - 0.05 * flat, 0.50 - 0.12 * flat - 0.72 * sink, bgZ + 0.03 * flat);
          bagG.rotation.set(0.08 * Math.sin(a * 2.4), 0.4 + 0.3 * flat, lerp(0.02, 1.35, flat) + 0.2 * sink);
          bagG.scale.set(1 + 0.18 * flat, 1 - 0.55 * flat, 1 + 0.1 * flat);
          bagMat.emissive.setRGB(1.0, 0.36, 0.08);
          bagMat.emissiveIntensity = 0.28 * (1 - smooth(0, 0.9, a)) * (1 - 0.5 * sink);
        }
      }
      for (let i = 0; i < MB_N; i++) {
        const d = mbData[i], m = mbMesh[i];
        if (T < d.tSpill) { m.visible = false; continue; }
        const rx = bgX + d.ox, rz = bgZ + d.oz;
        const popA = T - d.pop;
        const total = 2 * d.tUp;
        if (popA > total + 0.85) { m.visible = false; continue; }
        m.visible = true;
        if (T < d.land) {
          const u = (T - d.tSpill) / d.fly;
          m.position.set(lerp(bgX, rx, u), lerp(0.55, 0.13, u) + 4 * d.arc * u * (1 - u), lerp(bgZ, rz, u));
          m.rotation.set(d.r0[0] + T * d.spin, d.r0[1] + T * d.spin * 0.6, d.r0[2] + T * d.spin * 0.8);
          m.scale.setScalar(d.s);
          d.mat.color.set(d.baseCol);
          d.mat.emissiveIntensity = 0;
          continue;
        }
        const a = T - d.land;
        if (popA < 0) {
          // rests, sinks a little, glows orange, shakes before it pops
          const heat = smooth(2.1, 4.2, a);
          const sinkIn = smooth(0.15, 1.5, a);
          const sh = smooth(-0.34, 0, -popA);
          const bob = 0.03 * Math.sin(a * 3.0 + i) * Math.exp(-a * 0.6);
          m.position.set(rx + 0.02 * Math.sin(T * 42 + i) * sh, 0.13 + bob - 0.17 * sinkIn + 0.02 * Math.sin(T * 38 + i) * sh, rz + 0.02 * Math.cos(T * 39 + i) * sh);
          m.rotation.set(d.r0[0] + a * 0.5 * (1 - 0.7 * sinkIn), d.r0[1] + a * 0.3, d.r0[2] + a * 0.4);
          m.scale.setScalar(d.s * (1 + 0.12 * heat));
          const cc = mix3(hexRGB(d.baseCol), [1.0, 0.42, 0.10], heat);
          d.mat.color.setRGB(cc[0], cc[1], cc[2]);
          d.mat.roughness = lerp(0.08, 0.32, heat);
          d.mat.emissive.setRGB(1.0, 0.30, 0.05);
          d.mat.emissiveIntensity = heat * (0.85 + 0.15 * Math.sin(T * 9 + i)) + 0.22 * (1 - smooth(0, 1.0, a));
        } else if (popA < total) {
          // pops back up: glowing blob of fire
          const k = popA / total;
          const heat = 1.0;
          m.position.set(rx + d.vx * popA, -0.04 + d.v0 * popA - 0.5 * 9.5 * popA * popA, rz + d.vz * popA);
          m.rotation.set(d.r0[0] + T * d.spin * 1.7, d.r0[1] + T * d.spin * 1.1, d.r0[2] + T * d.spin);
          m.scale.setScalar(d.s * (1 + 0.42 * smooth(0, 0.35, popA) - 0.1 * k));
          const cc = mix3([1.0, 0.55, 0.16], [1.0, 0.34, 0.08], k);
          d.mat.color.setRGB(cc[0], cc[1], cc[2]);
          d.mat.roughness = 0.26;
          d.mat.emissive.setRGB(1.0, 0.36, 0.06);
          d.mat.emissiveIntensity = heat * 1.5 * (0.85 + 0.15 * Math.sin(T * 13 + i));
        } else {
          // falls back in and sinks under the lava
          const sa = popA - total;
          const sinkK = smooth(0, 0.85, sa);
          m.position.set(rx + d.vx * total, -0.12 - 0.85 * sinkK, rz + d.vz * total);
          m.rotation.set(d.r0[0] + T * d.spin, d.r0[1] + T * d.spin * 0.6, d.r0[2] + T * d.spin * 0.8);
          m.scale.setScalar(d.s * (1.2 - 0.6 * sinkK));
          d.mat.color.setRGB(1.0, 0.38, 0.1);
          d.mat.emissive.setRGB(1.0, 0.32, 0.05);
          d.mat.emissiveIntensity = 1.1 * (1 - 0.7 * sinkK);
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
      // butter flare: tall yellow-orange flame tongues climbing off the puddle
      const ba = T - ev.butter;
      if (ba > 1.0 && ba < 6.5) {
        const env = smooth(1.0, 2.0, ba) * (1 - smooth(5.4, 6.5, ba));
        for (let j = 0; j < 28; j++) {
          const k = ((T * 1.25 + j * 0.137) % 1);
          const strand = j % 7;
          const layer = Math.floor(j / 7);
          const a2 = strand * 0.897 + Math.sin(T * 1.7 + strand) * 0.5;
          const rad = (0.10 + 0.40 * (1 - layer * 0.2)) * (0.35 + 0.65 * k);
          const fx = btX + Math.cos(a2) * rad;
          const fy = 0.5 + k * (2.6 + 0.9 * Math.sin(strand * 1.9 + T * 1.2));
          const fz = btZ + Math.sin(a2) * rad * 0.75;
          const size = 0.95 - 0.52 * k + 0.12 * Math.sin(j * 2.1 + T * 9);
          const al = 0.6 * (1 - 0.85 * k) * env * (0.72 + 0.28 * Math.sin(T * 21 + j * 2.3));
          const c = mix3([3.0, 2.0, 0.62], [1.15, 0.22, 0.025], k);
          glowP.push(fx, fy, fz, size, al, c);
        }
      }
      // glass marbles popping up: glowing trail behind each airborne blob
      for (let i = 0; i < MB_N; i++) {
        const d = mbData[i];
        const pa = T - d.pop;
        const total = 2 * d.tUp;
        if (pa > 0 && pa < total) {
          for (let j = 1; j <= 3; j++) {
            const pb = Math.max(0, pa - j * 0.09);
            const rx = bgX + d.ox, rz = bgZ + d.oz;
            const y = -0.04 + d.v0 * pb - 0.5 * 9.5 * pb * pb;
            if (y > 0.25) glowP.push(rx + d.vx * pb, y, rz + d.vz * pb, d.s * (2.2 + 0.6 * j), 0.22 * (1 - j * 0.25), [2.2 - 0.5 * j, 0.75 - 0.22 * j, 0.14 - 0.04 * j]);
          }
        }
      }
      glowP.commit();
    }
  };
}

function max0(x) { return Math.max(0, x); }
function coldLightEnv(T, te, tb) { return smooth(te + 0.25, te + 1.1, T) * (1 - smooth(tb - 0.25, tb + 0.02, T)); }
function hexRGB(hex) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : [1, 1, 1];
}

export const scenes = {
  crater(ctx, params) { return buildCrater(ctx, params); },
};
