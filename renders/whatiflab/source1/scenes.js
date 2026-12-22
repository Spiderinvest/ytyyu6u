// What If Lab Short 01: "What if the Moon was 10 km above Earth?"
// One continuous 3D coastal take: a cliff yard with a house, a person for scale, the sea,
// and the Moon filling the sky. It cracks, breaks apart inside the Roche limit, and its
// debris settles into a giant question mark in the sky. No cuts. Every value is a pure
// function of global time T, so any frame can be rendered alone.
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

// soft billboard puffs: spray, dust (normal blend) and glow flashes (additive)
function makePuffs(THREE, capacity, mode) {
  const additive = mode === 'glow';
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
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, fog: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `
      attribute vec2 corner; attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
      varying vec2 vUv; varying float vA; varying vec3 vC;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xy += corner * aSize;
        gl_Position = projectionMatrix * mv;
        vUv = corner + 0.5; vA = aAlpha; vC = aColor;
      }`,
    fragmentShader: `
      varying vec2 vUv; varying float vA; varying vec3 vC;
      void main() {
        vec2 d = vUv - 0.5;
        float rr = length(d) * 2.0;
        float a = smoothstep(1.0, 0.0, rr);
        a = a * a;
        if (vA * a < 0.004) discard;
        gl_FragColor = vec4(vC, a * vA);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = additive ? 6 : 5;
  return {
    mesh, count: 0,
    reset() { this.count = 0; },
    push(x, y, z, s, a, c) {
      if (this.count >= capacity || a <= 0.002 || s <= 0.001) return;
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

// ---------------------------------------------------------------- coast scene
function buildCoast(ctx, params) {
  const { THREE, scene, camera, add } = ctx;
  const T0 = params.T0 ?? 0;
  ctx.post.ao = 0;
  ctx.post.bloom = 0.22;
  ctx.post.bloomThreshold = 1.05;

  scene.fog = new THREE.Fog(0xf0b184, 95, 560);
  scene.background = new THREE.Color('#3a5d8f');

  // ---- key times (global seconds)
  const QUAKE = 13.0, BREAK = 20.5, TIDE0 = 20.8, TIDE1 = 31.5, HIT_SIGN = 41.35;

  // ---- world helpers
  const groundH = (x, z) => {
    if (z < -6.1) {
      const t = clamp((-6.1 - z) / 2.7);
      const rough = 0.35 * Math.sin(x * 1.7 + z * 2.3) + 0.25 * fbmJS(x * 0.9, z * 0.9, 7, 2);
      return -7.4 * Math.pow(t, 1.35) + rough * smooth(0, 0.4, t) - 0.02;
    }
    let y = 0.18 + 0.95 * smooth(-6.1, 6.5, z) + 0.05 * (fbmJS(x * 0.35 + 3, z * 0.35 + 1, 5, 3) - 0.5);
    const dh = Math.hypot(x + 2.05, z + 3.4);
    y = lerp(y, 0.92, 1 - smooth(2.0, 3.5, dh));
    return y;
  };
  const seaLevel = (T) => {
    let y = lerp(-5.0, 0.62, smooth(TIDE0, TIDE1, T));
    if (T > TIDE1) y = 0.62 + 0.05 * Math.sin((T - TIDE1) * 1.4) + 0.03 * Math.sin((T - TIDE1) * 2.3);
    return y;
  };

  // ---- sky dome
  const sunDir = new THREE.Vector3(-0.62, 0.10, -0.78).normalize();
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: sunDir }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uSun; uniform float uTime; varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+vec2(11.7,5.3); a*=0.5; } return s; }
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 top = vec3(0.010, 0.026, 0.085);
        vec3 mid = vec3(0.075, 0.185, 0.40);
        vec3 hor = vec3(0.96, 0.42, 0.16);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.22, y));
        col = mix(col, top, smoothstep(0.14, 0.62, y));
        // low sun glow at the left horizon
        float sd = max(dot(d, uSun), 0.0);
        col += vec3(1.2, 0.55, 0.18) * pow(sd, 22.0) * 0.9 + vec3(2.2, 1.1, 0.45) * pow(sd, 160.0);
        // soft cloud bands near the horizon
        float az = atan(d.z, d.x);
        float cl = fbm(vec2(az * 2.1 + uTime * 0.085, y * 9.0 + 1.3));
        float band = smoothstep(0.48, 0.78, cl) * smoothstep(0.48, 0.08, y) * smoothstep(0.0, 0.04, y);
        col = mix(col, vec3(1.25, 0.72, 0.48), band * 0.64);
        // a few stars high up
        vec2 sp = vec2(az * 40.0, y * 55.0);
        float st = hash(floor(sp));
        float sd2 = length(fract(sp) - 0.5);
        col += vec3(0.55, 0.6, 0.8) * smoothstep(0.10, 0.0, sd2) * step(0.993, st) * smoothstep(0.30, 0.65, y) * 0.7;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  add(new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), skyMat));
  add(new THREE.HemisphereLight(0xa8c8ff, 0x5c5236, 0.72));
  const sun = new THREE.DirectionalLight(0xffe0bc, 2.15);
  sun.position.set(-28, 26, 34);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -14;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0008;
  sun.target.position.set(0, 1, -1);
  add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0x9ab7e8, 0.45);
  fill.position.set(22, 30, -34);
  add(fill);
  const coolFront = new THREE.DirectionalLight(0xd6e3ff, 0.85);
  coolFront.position.set(6, 14, 36);
  add(coolFront);

  const mk = (g, m, p, shadow = true) => { const o = new THREE.Mesh(g, m); if (p) o.position.set(p[0], p[1], p[2]); if (shadow) { o.castShadow = true; o.receiveShadow = true; } return o; };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 0, side: o.side ?? THREE.FrontSide });

  // ---- ground: grassy cliff top, rocky cliff face down to the sea
  {
    const NX = 88, NZ = 70, X0 = -24, X1 = 24, Z0 = -10, Z1 = 22;
    const verts = [], cols = [], idx = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = lerp(X0, X1, i / NX), z = lerp(Z0, Z1, j / NZ);
      const y = groundH(x, z);
      verts.push(x, y, z);
      const n = fbmJS(x * 0.6 + 4, z * 0.6 + 2, 13, 3);
      if (z < -6.05) {
        const k = 0.55 + 0.5 * n;
        cols.push(0.34 * k, 0.29 * k, 0.25 * k);
      } else {
        const g = 0.7 + 0.6 * n;
        cols.push(0.13 * g, 0.28 * g, 0.10 * g);
        if (z < -5.2) { const e = smooth(-5.2, -6.05, z); cols[cols.length - 3] = lerp(0.13 * g, 0.3, e * 0.5); cols[cols.length - 2] = lerp(0.28 * g, 0.25, e * 0.5); cols[cols.length - 1] = lerp(0.1 * g, 0.2, e * 0.5); }
      }
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, flatShading: false }));
    ground.receiveShadow = true;
    add(ground);
  }

  // ---- ocean
  const seaGeo = new THREE.PlaneGeometry(280, 300, 96, 80);
  seaGeo.rotateX(-Math.PI / 2);
  const seaMat = new THREE.ShaderMaterial({
    fog: false,
    uniforms: {
      uTime: { value: 0 }, uSwell: { value: 0 }, uSwellZ: { value: -150 },
      uSunDir: { value: sunDir.clone() }, uMoonDir: { value: new THREE.Vector3(20 - 0.5, 122 - 3, -150 - 12).normalize() },
    },
    vertexShader: `
      uniform float uTime; uniform float uSwell; uniform float uSwellZ;
      varying vec3 vWorld; varying float vSwell;
      void main(){
        vec3 p = position;
        float t = uTime;
        float w = 0.16 * sin(p.x * 0.28 + t * 1.25) * cos(p.z * 0.24 - t * 0.98)
                + 0.09 * sin(p.x * 0.65 - t * 1.75 + p.z * 0.45)
                + 0.05 * sin(p.z * 1.1 + t * 2.4 + p.x * 0.2);
        float sw = uSwell * exp(-pow((p.z - uSwellZ) / 14.0, 2.0));
        p.y += w + sw;
        vSwell = sw;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform float uTime; uniform float uSwell; uniform vec3 uSunDir; uniform vec3 uMoonDir;
      varying vec3 vWorld; varying float vSwell;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(7.3,3.1); a*=0.5; } return s; }
      void main(){
        vec2 p = vWorld.xz;
        float t = uTime;
        vec3 n = normalize(vec3(
          -0.28 * sin(p.x * 0.7 + t * 1.55) + 0.14 * sin(p.x * 2.1 + p.y * 1.3 - t * 2.7),
          1.0,
          -0.26 * cos(p.y * 0.62 - t * 1.45) + 0.14 * cos(p.y * 1.8 + p.x * 1.1 + t * 2.5)));
        vec3 V = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(V, n), 0.0), 3.0);
        vec3 deep = vec3(0.010, 0.055, 0.13);
        vec3 mid = vec3(0.025, 0.14, 0.24);
        vec3 skyR = vec3(0.22, 0.36, 0.66);
        vec3 haze = vec3(1.05, 0.52, 0.28);
        float rip = fbm(p * 0.35 + vec2(t * 0.12, -t * 0.08));
        vec3 col = mix(deep, mid, 0.35 + 0.45 * rip);
        col = mix(col, skyR, clamp(fres * 0.8 + 0.12, 0.0, 0.85));
        // sun and moon glitter paths
        vec3 R = reflect(-V, n);
        float sunSpec = pow(max(dot(R, uSunDir), 0.0), 180.0) * 2.6;
        float moonSpec = pow(max(dot(R, uMoonDir), 0.0), 90.0) * 1.1;
        float glint = step(0.72, noise(p * 2.6 + vec2(t * 0.5, t * 0.3)));
        col += vec3(1.7, 0.95, 0.45) * sunSpec * (0.5 + 0.9 * glint);
        col += vec3(0.72, 0.86, 1.15) * moonSpec * (0.45 + 0.9 * glint);
        // foam on the big swell crest and on wave tops
        float crest = smoothstep(0.55, 0.95, vSwell / max(uSwell, 0.001));
        float foamN = fbm(p * 1.4 + vec2(t * 0.3, -t * 0.2));
        float foam = crest * smoothstep(0.35, 0.72, foamN + crest * 0.35);
        foam += smoothstep(0.86, 0.98, noise(p * 3.1 + vec2(t * 0.6, 0.0))) * 0.28 * smoothstep(0.1, 0.6, rip);
        col = mix(col, vec3(0.9, 0.93, 1.0), clamp(foam, 0.0, 0.85));
        // distance haze toward the horizon
        float d = length(vWorld - cameraPosition);
        col = mix(col, haze, smoothstep(110.0, 430.0, d));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.set(0, 0, -138);
  seaMesh.renderOrder = 1;
  add(seaMesh);
  const seaGroup = new THREE.Group();
  seaGroup.add(seaMesh);
  scene.remove(seaMesh);
  add(seaGroup);

  // ---- THE MOON (texture painted on canvases once, real 3D sphere up in the sky)
  const MOON_POS = new THREE.Vector3(20, 122, -150);
  const MOON_R = 96;
  let moonMesh, moonMat, moonCrackMat, crackShell;
  {
    const MW = 1280, MH = 640;
    const c = document.createElement('canvas'); c.width = MW; c.height = MH;
    const g = c.getContext('2d');
    const img = g.createImageData(MW, MH);
    for (let y = 0; y < MH; y++) {
      const v = y / MH;
      for (let x = 0; x < MW; x++) {
        const u = x / MW;
        const n1 = fbmJS(u * 7.0, v * 7.0, 21, 4);
        const n2 = fbmJS(u * 19.0 + 5, v * 19.0 + 2, 33, 3);
        const maria = smooth(0.50, 0.70, fbmJS(u * 2.4 + 3, v * 2.4 + 1, 5, 3));
        const hi = [0.86 + 0.26 * (n1 - 0.5) + 0.16 * (n2 - 0.5), 0.87 + 0.25 * (n1 - 0.5) + 0.15 * (n2 - 0.5), 0.91 + 0.22 * (n1 - 0.5) + 0.13 * (n2 - 0.5)];
        const lo = [0.44 + 0.14 * (n1 - 0.5), 0.46 + 0.14 * (n1 - 0.5), 0.56 + 0.14 * (n1 - 0.5)];
        const k = (y * MW + x) * 4;
        img.data[k] = Math.round(clamp(lerp(hi[0], lo[0], maria)) * 255);
        img.data[k + 1] = Math.round(clamp(lerp(hi[1], lo[1], maria)) * 255);
        img.data[k + 2] = Math.round(clamp(lerp(hi[2], lo[2], maria)) * 255);
        img.data[k + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    const mr = rng2(4107);
    for (let i = 0; i < 260; i++) {
      const cx = mr() * MW, cy = mr() * MH;
      const r = 2.5 + Math.pow(mr(), 2.4) * 46;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      gr.addColorStop(0, 'rgba(30,30,40,0.48)');
      gr.addColorStop(0.62, 'rgba(28,28,38,0.26)');
      gr.addColorStop(0.82, 'rgba(250,250,255,0.52)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      // shadowed inner edge, lit far rim
      g.strokeStyle = 'rgba(28,26,30,0.20)'; g.lineWidth = Math.max(1, r * 0.08);
      g.beginPath(); g.arc(cx - r * 0.06, cy - r * 0.08, r * 0.72, 0.2, 2.6); g.stroke();
    }
    const moonMap = new THREE.CanvasTexture(c);
    moonMap.colorSpace = THREE.SRGBColorSpace;
    moonMap.anisotropy = 4;

    // glowing crack map (emissive)
    const cc = document.createElement('canvas'); cc.width = MW; cc.height = MH;
    const cg = cc.getContext('2d');
    cg.fillStyle = '#000000'; cg.fillRect(0, 0, MW, MH);
    cg.lineCap = 'round'; cg.lineJoin = 'round';
    const cr = rng2(9182);
    function crack(x0, y0, ang, len, w, depth) {
      let x = x0, y = y0, a = ang;
      cg.beginPath(); cg.moveTo(x, y);
      const steps = Math.max(5, Math.round(len / 12));
      for (let i = 0; i < steps; i++) {
        a += cr.range(-0.55, 0.55);
        x += Math.cos(a) * (len / steps); y += Math.sin(a) * (len / steps);
        cg.lineTo(x, y);
        if (depth < 2 && cr() < 0.20) crack(x, y, a + (cr() < 0.5 ? 1 : -1) * cr.range(0.5, 1.1), len * cr.range(0.25, 0.5), w * 0.65, depth + 1);
      }
      cg.strokeStyle = '#ff6a14'; cg.shadowColor = '#ff4a00'; cg.shadowBlur = 14; cg.lineWidth = w + 2.5; cg.stroke();
      cg.shadowBlur = 0; cg.strokeStyle = '#ffe2a8'; cg.lineWidth = Math.max(1, w * 0.42); cg.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const sy = MH * (0.22 + 0.66 * cr());
      crack(cr() * MW, sy, cr() * TAU, cr.range(160, 360), cr.range(2.6, 5.2), 0);
    }
    const crackMap = new THREE.CanvasTexture(cc);
    crackMap.colorSpace = THREE.SRGBColorSpace;

    moonMat = new THREE.MeshStandardMaterial({
      map: moonMap, roughness: 1.0, metalness: 0.0,
      emissive: '#2b3242', emissiveIntensity: 0.55,
      fog: false,
    });
    moonMesh = new THREE.Mesh(new THREE.SphereGeometry(MOON_R, 64, 44), moonMat);
    moonMesh.position.copy(MOON_POS);
    moonMesh.rotation.y = 2.35;
    add(moonMesh);
    moonCrackMat = new THREE.MeshBasicMaterial({
      map: crackMap, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
      depthWrite: false, fog: false,
    });
    crackShell = new THREE.Mesh(new THREE.SphereGeometry(MOON_R * 1.004, 64, 44), moonCrackMat);
    crackShell.position.copy(MOON_POS);
    crackShell.rotation.y = 2.35;
    crackShell.renderOrder = 3;
    add(crackShell);
  }

  // ---- debris chunks (curve chunks settle into a giant question mark; others fall to the sea)
  const qC = new THREE.Vector3(8, 68, -108);
  const qR = new THREE.Vector3(1, 0, -0.02).normalize();
  const qU = new THREE.Vector3(0, 0.99, 0.14).normalize();
  const qN = new THREE.Vector3().crossVectors(qR, qU).normalize();
  const qS = 34;
  const qPoint = (u, v) => new THREE.Vector3().copy(qC).addScaledVector(qR, u * qS).addScaledVector(qU, v * qS);
  const curveUV = (k) => {
    if (k < 0.62) {
      const th = (165 - 220 * (k / 0.62)) * Math.PI / 180;
      return [0.40 * Math.cos(th), 0.42 + 0.40 * Math.sin(th)];
    }
    if (k < 0.80) {
      const t = (k - 0.62) / 0.18;
      const u0 = 0.2295, v0 = 0.0924, cu = 0.31, cv = -0.19, u1 = 0.02, v1 = -0.30;
      const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, d = t * t;
      return [a * u0 + b * cu + d * u1, a * v0 + b * cv + d * v1];
    }
    const t = (k - 0.80) / 0.20;
    return [0.02, lerp(-0.30, -0.50, t)];
  };

  const rockGeos = [0, 1, 2].map((k) => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const rr = rng2(700 + k * 37);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const s = 0.80 + 0.36 * rr();
      pos.setXYZ(i, pos.getX(i) * s, pos.getY(i) * s * 0.92, pos.getZ(i) * s);
    }
    g.computeVertexNormals();
    return g;
  });
  const rockMats = ['#c9c2b4', '#aca69c', '#918d87', '#b7a992', '#77736e'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.96, metalness: 0, flatShading: true, emissive: '#181512', emissiveIntensity: 0.55 }));
  const rr = rng2(30031);

  function chunkStart() {
    const v = new THREE.Vector3(rr.range(-1, 1), rr.range(-0.85, 1), rr.range(-1, 1));
    if (v.lengthSq() < 0.05) v.set(0, -0.6, 0.5);
    v.normalize();
    return new THREE.Vector3().copy(MOON_POS).addScaledVector(v, MOON_R * (0.86 + 0.07 * rr()));
  }
  const curveChunks = [];
  for (let i = 0; i < 54; i++) {
    const k = (i + 0.5) / 54;
    const uv = curveUV(k);
    const p1 = qPoint(uv[0] + rr.range(-0.018, 0.018), uv[1] + rr.range(-0.018, 0.018)).addScaledVector(qN, rr.range(-2.4, 2.4));
    const m = mk(rockGeos[i % 3], rockMats[i % 5], null, false);
    const s = rr.range(4.0, 7.4);
    m.scale.setScalar(0.001);
    m.visible = false;
    add(m);
    curveChunks.push({
      mesh: m, s, p0: chunkStart(), p1, t0: BREAK + rr.range(0, 0.28), dur: rr.range(8.4, 11.0),
      phase: rr() * TAU, spin: rr.range(0.15, 0.5), bulge: rr.range(4, 12), side: rr.range(-4, 4),
      rot: [rr() * TAU, rr() * TAU, rr() * TAU], rsp: [rr.range(-0.6, 0.6), rr.range(-0.6, 0.6), rr.range(-0.6, 0.6)],
    });
  }
  for (let i = 0; i < 8; i++) {
    const ang = rr() * TAU, rad = rr() * 0.055;
    const uv = [0.02 + Math.cos(ang) * rad, -0.88 + Math.sin(ang) * rad * 0.8];
    const p1 = qPoint(uv[0], uv[1]).addScaledVector(qN, rr.range(-2, 2));
    const m = mk(rockGeos[i % 3], rockMats[(i + 1) % 5], null, false);
    const s = rr.range(4.2, 6.4);
    m.scale.setScalar(0.001); m.visible = false;
    add(m);
    curveChunks.push({
      mesh: m, s, p0: chunkStart(), p1, t0: BREAK + rr.range(0, 0.28), dur: rr.range(8.6, 10.6),
      phase: rr() * TAU, spin: rr.range(0.15, 0.45), bulge: rr.range(4, 12), side: rr.range(-4, 4),
      rot: [rr() * TAU, rr() * TAU, rr() * TAU], rsp: [rr.range(-0.6, 0.6), rr.range(-0.6, 0.6), rr.range(-0.6, 0.6)],
    });
  }

  // water / land impacts (times match the sound cues in make_script.py)
  const SPLASHES = [
    { t: 22.7, x: 1.2, z: -46, s: 1.6 }, { t: 24.3, x: 1.9, z: -54, s: 1.5 }, { t: 25.7, x: 0.8, z: -38, s: 1.7 },
    { t: 27.1, x: 2.4, z: -52, s: 1.5 }, { t: 29.0, x: -6.5, z: -46, s: 1.7 }, { t: 30.5, x: 4.0, z: -34, s: 1.5 },
    { t: 32.3, x: -5.0, z: -60, s: 1.6 }, { t: 33.9, x: 12.0, z: -48, s: 1.4 }, { t: 36.0, x: -8.0, z: -72, s: 1.6 },
    { t: 38.1, x: 2.0, z: -55, s: 1.5 }, { t: 39.4, x: 9.0, z: -80, s: 1.4 }, { t: 40.2, x: -13.0, z: -90, s: 1.4 },
    { t: 31.2, x: 6.0, z: -28, s: 1.3 }, { t: 34.6, x: -3.0, z: -42, s: 1.5 }, { t: 37.0, x: 10.0, z: -64, s: 1.4 },
    { t: 38.8, x: -11.0, z: -78, s: 1.4 }, { t: 42.0, x: 5.0, z: -66, s: 1.4 }, { t: 43.2, x: -6.0, z: -86, s: 1.4 },
  ];
  const fallRocks = [];
  for (let i = 0; i < SPLASHES.length; i++) {
    const sp = SPLASHES[i];
    const dur = rr.range(2.5, 3.4);
    const m = mk(rockGeos[i % 3], rockMats[(i + 2) % 5], null, i < 8);
    const s = rr.range(5.0, 10.5);
    m.visible = false;
    add(m);
    fallRocks.push({
      mesh: m, s, p0: chunkStart(), tx: sp.x, tz: sp.z, ti: sp.t, t0: sp.t - dur, dur,
      rot: [rr() * TAU, rr() * TAU, rr() * TAU], rsp: [rr.range(-3, 3), rr.range(-3, 3), rr.range(-3, 3)],
    });
  }

  // puffs: splash spray, quake dust, break glow
  const smokeP = makePuffs(THREE, 620, 'smoke');
  const glowP = makePuffs(THREE, 220, 'glow');
  add(smokeP.mesh, glowP.mesh);
  const puffSpecs = [], glowSpecs = [];
  for (const sp of SPLASHES) {
    const sy = seaLevel(sp.t);
    for (let k = 0; k < 10; k++) {
      const a = rr() * TAU, rad = rr.range(0.2, 2.1) * sp.s;
      puffSpecs.push({
        t0: sp.t, life: rr.range(1.0, 1.9), x: sp.x + Math.cos(a) * rad, y: sy + 0.5, z: sp.z + Math.sin(a) * rad,
        vx: Math.cos(a) * rr.range(1, 5) * sp.s, vy: rr.range(9, 16) * sp.s, vz: Math.sin(a) * rr.range(1, 5) * sp.s,
        s0: 1.8 * sp.s, s1: 7.0 * sp.s, c0: [0.90, 0.95, 1.0], c1: [0.66, 0.78, 0.9], a: 0.66, g: -9.5, drag: 1.25,
      });
    }
  }
  // quake dust along the yard and cliff edge
  for (const [tx, tz, tl] of [[-3.6, -1.2, 13.5], [1.0, -2.0, 13.9], [3.4, 0.4, 14.6], [-0.8, -5.0, 15.3], [-4.4, 1.2, 16.0], [2.2, -4.4, 16.7], [0.2, 2.0, 17.3]]) {
    const gy = groundH(tx, tz);
    for (let k = 0; k < 3; k++) {
      puffSpecs.push({
        t0: tl + rr.range(0, 0.2), life: rr.range(1.2, 2.1), x: tx + rr.range(-0.5, 0.5), y: gy + 0.15, z: tz + rr.range(-0.4, 0.4),
        vx: rr.range(-0.6, 0.6), vy: rr.range(0.4, 1.2), vz: rr.range(-0.4, 0.4),
        s0: 0.5, s1: 2.1, c0: [0.62, 0.53, 0.42], c1: [0.42, 0.37, 0.32], a: 0.34, g: -0.2, drag: 0.9,
      });
    }
  }
  // orange flash glows in the Moon as it breaks
  for (let i = 0; i < 18; i++) {
    glowSpecs.push({
      t0: BREAK + rr.range(0, 0.45), life: rr.range(1.0, 2.2),
      x: MOON_POS.x + rr.range(-65, 65), y: MOON_POS.y - rr.range(10, 75), z: MOON_POS.z + rr.range(-10, 25),
      vx: rr.range(-4, 4), vy: rr.range(-6, 6), vz: rr.range(-2, 8),
      s0: rr.range(10, 18), s1: rr.range(26, 44), c0: [2.2, 0.95, 0.30], c1: [0.55, 0.16, 0.05], a: 0.42, g: 0, drag: 0.8,
    });
  }
  // small amber sparkle when the pebble rings the "?" sign
  for (let i = 0; i < 4; i++) {
    glowSpecs.push({
      t0: HIT_SIGN, life: rr.range(0.3, 0.55), x: -2.55 + rr.range(-0.25, 0.25), y: groundH(-2.55, 2.7) + 1.62 + rr.range(-0.2, 0.2), z: 2.72,
      vx: rr.range(-1, 1), vy: rr.range(0.4, 1.6), vz: rr.range(0.2, 1.0),
      s0: 0.32, s1: 0.08, c0: [1.6, 1.25, 0.6], c1: [0.7, 0.4, 0.15], a: 0.55, g: -2.0, drag: 1.0,
    });
  }

  // ---- house
  const HOUSE = new THREE.Group();
  const houseBaseY = 0.92;
  HOUSE.position.set(-2.05, houseBaseY, -3.4);
  HOUSE.rotation.y = 0.22;
  {
    // siding texture
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#efe7d6'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      g.fillStyle = 'rgba(120, 105, 85, 0.20)'; g.fillRect(0, y, 256, 2);
      g.fillStyle = 'rgba(255, 255, 255, 0.28)'; g.fillRect(0, y + 2, 256, 3);
    }
    const mr = rng2(7781);
    for (let i = 0; i < 360; i++) { g.fillStyle = `rgba(140,120,95,${mr.range(0.03, 0.10)})`; g.fillRect(mr() * 256, mr() * 256, mr.range(2, 14), mr.range(1, 4)); }
    const sTex = new THREE.CanvasTexture(c); sTex.colorSpace = THREE.SRGBColorSpace; sTex.wrapS = sTex.wrapT = THREE.RepeatWrapping; sTex.repeat.set(2.4, 1.6);
    const wallM = new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.86 });
    const roofM = std('#a83a2b', { rough: 0.8 });
    const trimM = std('#f7f1e4', { rough: 0.75 });
    const tealM = std('#2e6a78', { rough: 0.7 });
    const stoneM = std('#8d857b', { rough: 0.95 });
    // main walls
    HOUSE.add(mk(new THREE.BoxGeometry(3.6, 2.4, 2.8), wallM, [0, 1.2, 0]));
    // gable triangles (front and back)
    const tri = new THREE.Shape(); tri.moveTo(-1.8, 0); tri.lineTo(1.8, 0); tri.lineTo(0, 1.5); tri.lineTo(-1.8, 0);
    for (const zz of [1.4, -1.4]) {
      const gm = new THREE.ShapeGeometry(tri);
      const mm = new THREE.Mesh(gm, wallM); mm.position.set(0, 2.4, zz); if (zz < 0) mm.rotation.y = Math.PI; mm.castShadow = mm.receiveShadow = true; HOUSE.add(mm);
    }
    // roof slabs
    for (const s of [-1, 1]) {
      const slab = mk(new THREE.BoxGeometry(2.28, 0.14, 3.2), roofM, [s * 0.93, 3.10, 0]);
      slab.rotation.z = -s * 0.66;
      HOUSE.add(slab);
    }
    HOUSE.add(mk(new THREE.BoxGeometry(0.22, 0.16, 3.28), std('#7e2c22', { rough: 0.8 }), [0, 3.76, 0])); // ridge cap
    // chimney
    HOUSE.add(mk(new THREE.BoxGeometry(0.46, 1.45, 0.46), stoneM, [-1.05, 3.65, -0.55]));
    HOUSE.add(mk(new THREE.BoxGeometry(0.58, 0.14, 0.58), std('#6d655c', { rough: 0.9 }), [-1.05, 4.40, -0.55]));
    // door + porch
    HOUSE.add(mk(new THREE.BoxGeometry(0.92, 1.62, 0.10), trimM, [0.72, 0.83, 1.43]));
    HOUSE.add(mk(new THREE.BoxGeometry(0.74, 1.46, 0.12), tealM, [0.72, 0.80, 1.455]));
    HOUSE.add(mk(new THREE.SphereGeometry(0.045, 10, 8), std('#e8c46a', { rough: 0.3, metal: 0.8 }), [0.45, 0.82, 1.53]));
    HOUSE.add(mk(new THREE.BoxGeometry(1.4, 0.14, 0.6), stoneM, [0.72, 0.01, 1.68]));
    // warm windows
    const winM = new THREE.MeshStandardMaterial({ color: '#6f4a2c', emissive: '#ffc36a', emissiveIntensity: 1.5, roughness: 0.4 });
    for (const [wx, wy, ww, wh] of [[-0.95, 1.52, 0.78, 0.82], [1.45, 1.52, 0.5, 0.82]]) {
      HOUSE.add(mk(new THREE.BoxGeometry(ww + 0.14, wh + 0.14, 0.09), trimM, [wx, wy, 1.43]));
      HOUSE.add(mk(new THREE.BoxGeometry(ww, wh, 0.10), winM, [wx, wy, 1.45], false));
      HOUSE.add(mk(new THREE.BoxGeometry(0.05, wh, 0.12), trimM, [wx, wy, 1.47]));
      HOUSE.add(mk(new THREE.BoxGeometry(ww, 0.05, 0.12), trimM, [wx, wy, 1.47]));
    }
    // side window
    HOUSE.add(mk(new THREE.BoxGeometry(0.09, 0.9, 0.86), trimM, [1.84, 1.52, -0.2]));
    HOUSE.add(mk(new THREE.BoxGeometry(0.10, 0.74, 0.68), winM, [1.86, 1.52, -0.2], false));
    // flower box under the front window
    HOUSE.add(mk(new THREE.BoxGeometry(0.9, 0.18, 0.2), std('#6b4b31', { rough: 0.9 }), [-0.95, 0.98, 1.55]));
    for (const fx of [-1.26, -1.03, -0.79, -0.62]) HOUSE.add(mk(new THREE.SphereGeometry(0.075, 8, 6), std(fx < -0.9 ? '#d8423a' : '#f0b93c', { rough: 0.6 }), [fx, 1.12, 1.57], false));
  }
  add(HOUSE);

  // ---- trees and bushes
  const treeMat = [std('#6f4a2d', { rough: 0.95 }), std('#2f5e3b', { rough: 0.9 }), std('#3c7446', { rough: 0.9 })];
  const addTree = (x, z, h, r) => {
    const gy = groundH(x, z);
    const g = new THREE.Group(); g.position.set(x, gy, z);
    g.add(mk(new THREE.CylinderGeometry(r * 0.10, r * 0.14, h * 0.42, 8), treeMat[0], [0, h * 0.21, 0]));
    for (let i = 0; i < 3; i++) {
      const rr2 = r * (1 - i * 0.24), hh = h * 0.42;
      g.add(mk(new THREE.ConeGeometry(rr2, hh, 9), treeMat[1 + (i % 2)], [0, h * 0.40 + i * h * 0.19, 0]));
    }
    add(g);
  };
  addTree(-5.4, -4.4, 4.6, 1.5);
  addTree(-4.4, -5.4, 3.6, 1.15);
  addTree(4.6, -4.8, 4.2, 1.4);
  addTree(3.8, -5.6, 3.0, 1.0);
  for (const [bx, bz, bs] of [[-4.6, 0.2, 0.6], [-1.0, -5.2, 0.55], [4.4, -2.2, 0.65], [5.4, 0.6, 0.5]]) {
    const gy = groundH(bx, bz);
    add(mk(new THREE.SphereGeometry(bs, 10, 8), treeMat[2], [bx, gy + bs * 0.55, bz]));
  }

  // ---- white fence along the cliff edge
  {
    const fenceM = std('#e9e2d2', { rough: 0.8 });
    for (let i = 0; i <= 14; i++) {
      const x = -7.2 + i * 1.03, z = -5.55 + 0.08 * Math.sin(i * 1.7);
      const gy = groundH(x, z);
      add(mk(new THREE.BoxGeometry(0.11, 0.9, 0.11), fenceM, [x, gy + 0.45, z]));
    }
    for (const hh of [0.34, 0.68]) {
      const gy = groundH(0, -5.55);
      add(mk(new THREE.BoxGeometry(14.6, 0.08, 0.06), fenceM, [0.1, gy + hh, -5.55]));
    }
  }

  // ---- the "?" yard sign (channel signature, foreshadows the sky at the end)
  let signPivot;
  {
    const sx = -2.55, sz = 2.7, gy = groundH(sx, sz);
    const woodM = std('#7d5634', { rough: 0.92 });
    add(mk(new THREE.BoxGeometry(0.13, 1.62, 0.13), woodM, [sx, gy + 0.81, sz]));
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f2e7cd'; g.fillRect(0, 0, 256, 256);
    const sr = rng2(5511);
    for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(120, 92, 60, ${sr.range(0.04, 0.12)})`; g.lineWidth = sr.range(1, 3); const y = sr() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + sr.range(-6, 6), 170, y + sr.range(-6, 6), 256, y + sr.range(-4, 4)); g.stroke(); }
    g.strokeStyle = '#16233c'; g.lineWidth = 10; g.strokeRect(10, 10, 236, 236);
    g.fillStyle = '#16233c';
    g.font = '900 200px Georgia, "Times New Roman", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('?', 128, 138);
    g.fillStyle = '#e8a52a';
    g.beginPath(); g.arc(128, 232, 12, 0, TAU); g.fill();
    const signTex = new THREE.CanvasTexture(c); signTex.colorSpace = THREE.SRGBColorSpace;
    signPivot = new THREE.Group();
    signPivot.position.set(sx, gy + 1.62, sz);
    const board = mk(new THREE.BoxGeometry(1.06, 1.06, 0.08), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.85 }), [0, 0, 0.05]);
    const back = mk(new THREE.BoxGeometry(1.06, 1.06, 0.04), woodM, [0, 0, -0.02]);
    signPivot.add(board, back);
    add(signPivot);
  }

  // ---- the person for scale (yellow raincoat and bucket hat, back to camera, pointing up at the Moon)
  const PERSON = new THREE.Group();
  const gyP = groundH(2.35, 1.0);
  PERSON.position.set(2.35, gyP, 1.0);
  PERSON.rotation.y = Math.atan2(MOON_POS.x - 2.35, MOON_POS.z - 1.0);
  let armL, armR, headG;
  {
    const coat = std('#f2b52b', { rough: 0.65 });
    const coatDark = std('#d89a1c', { rough: 0.7 });
    const navy = std('#2c3c58', { rough: 0.85 });
    const skin = std('#e4b18a', { rough: 0.65 });
    const boot = std('#30261f', { rough: 0.8 });
    const hair = std('#4a3124', { rough: 0.85 });
    // boots + legs
    for (const s of [-1, 1]) {
      PERSON.add(mk(new THREE.BoxGeometry(0.17, 0.12, 0.31), boot, [s * 0.115, 0.06, 0.035]));
      PERSON.add(mk(new THREE.CylinderGeometry(0.078, 0.070, 0.74, 10), navy, [s * 0.115, 0.47, 0]));
    }
    // raincoat body
    PERSON.add(mk(new THREE.CylinderGeometry(0.215, 0.285, 0.70, 14), coat, [0, 1.15, 0]));
    PERSON.add(mk(new THREE.SphereGeometry(0.225, 14, 10), coat, [0, 1.47, 0]));
    PERSON.add(mk(new THREE.CylinderGeometry(0.29, 0.29, 0.06, 14), coatDark, [0, 0.86, 0]));
    // arms with pivots
    const mkArm = (side) => {
      const piv = new THREE.Group(); piv.position.set(side * 0.265, 1.42, 0);
      const arm = mk(new THREE.CylinderGeometry(0.064, 0.058, 0.60, 10), coat, [0, -0.30, 0]);
      const hand = mk(new THREE.SphereGeometry(0.068, 10, 8), skin, [0, -0.63, 0]);
      piv.add(arm, hand); PERSON.add(piv); return piv;
    };
    armR = mkArm(-1); armL = mkArm(1);
    // head, hair, bucket hat
    headG = new THREE.Group(); headG.position.set(0, 1.60, 0);
    headG.add(mk(new THREE.CylinderGeometry(0.055, 0.06, 0.10, 8), skin, [0, 0.02, 0]));
    headG.add(mk(new THREE.SphereGeometry(0.14, 16, 12), skin, [0, 0.16, 0]));
    const hairCap = mk(new THREE.SphereGeometry(0.146, 16, 10, 0, TAU, 0, Math.PI * 0.58), hair, [0, 0.165, -0.01]);
    hairCap.rotation.x = -0.35; headG.add(hairCap);
    headG.add(mk(new THREE.CylinderGeometry(0.265, 0.285, 0.035, 16), coat, [0, 0.275, 0]));
    headG.add(mk(new THREE.CylinderGeometry(0.155, 0.175, 0.17, 14), coatDark, [0, 0.36, 0]));
    PERSON.add(headG);
  }
  add(PERSON);

  // ---- ground crack overlays (dark fissures with a faint warm rim, shown during the quake)
  const crackPlaneMats = [];
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    const cr = rng2(6621);
    function fissure(x, y, ang, len, w, depth) {
      g.beginPath(); g.moveTo(x, y);
      let xx = x, yy = y, a = ang;
      const n = 9;
      for (let i = 0; i < n; i++) {
        a += cr.range(-0.5, 0.5);
        xx += Math.cos(a) * len / n; yy += Math.sin(a) * len / n; g.lineTo(xx, yy);
        if (depth < 2 && cr() < 0.3) fissure(xx, yy, a + (cr() < 0.5 ? 1 : -1) * cr.range(0.5, 1.0), len * 0.42, w * 0.65, depth + 1);
      }
      g.strokeStyle = 'rgba(255, 120, 30, 0.55)'; g.lineWidth = w + 4; g.stroke();
      g.strokeStyle = 'rgba(16, 12, 10, 0.96)'; g.lineWidth = w; g.stroke();
    }
    fissure(256, 480, -Math.PI / 2 + 0.12, 400, 11, 0);
    fissure(256, 300, -0.5, 190, 7, 1);
    fissure(256, 180, -2.3, 160, 6, 1);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    for (const [px, pz, rot, sx, sz] of [[-2.4, -0.6, 0.3, 3.6, 6.6], [1.4, -1.8, -0.5, 3.2, 5.8], [3.5, 0.8, 0.9, 2.6, 5.2], [-0.6, -5.0, 1.4, 3.2, 3.2]]) {
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mat);
      m.rotation.x = -Math.PI / 2; m.rotation.z = rot;
      m.position.set(px, groundH(px, pz) + 0.035, pz);
      m.renderOrder = 2;
      add(m); crackPlaneMats.push(mat);
    }
  }

  // ---- the pebble that bonks the "?" sign near the end (rewatch detail)
  const pebble = mk(rockGeos[1], rockMats[0], null, true);
  pebble.scale.setScalar(0.20);
  pebble.visible = false;
  add(pebble);

  // ---- camera keyframes (global seconds, one continuous move)
  const K = (T) => {
    const keys = [
      { T: -1.0, pos: [0.9, 2.95, 11.6], look: [0.7, 8.2, -9.0], fov: 76 },
      { T: 0.0, pos: [0.8, 2.95, 11.8], look: [0.6, 8.0, -9.0], fov: 76 },
      { T: 4.2, pos: [0.5, 3.0, 12.2], look: [0.5, 7.0, -10.0], fov: 74 },
      { T: 6.0, pos: [0.4, 3.05, 12.4], look: [0.5, 6.8, -10.5], fov: 73 },
      { T: 12.0, pos: [-0.2, 3.15, 12.8], look: [0.3, 6.6, -11.5], fov: 72 },
      { T: 19.2, pos: [0.4, 3.1, 13.4], look: [0.4, 6.7, -12.0], fov: 72 },
      { T: 27.2, pos: [0.7, 3.0, 13.8], look: [0.4, 5.8, -15.0], fov: 72 },
      { T: 36.2, pos: [0.2, 3.0, 14.2], look: [0.3, 8.2, -13.0], fov: 74 },
      { T: 45.2, pos: [0.0, 3.0, 13.6], look: [0.3, 7.6, -12.0], fov: 74 },
    ];
    let i = 0;
    while (i < keys.length - 2 && T > keys[i + 1].T) i++;
    const a = keys[i], b = keys[i + 1];
    const k = smooth(a.T, b.T, T);
    return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], k)), look: a.look.map((v, j) => lerp(v, b.look[j], k)), fov: lerp(a.fov, b.fov, k) };
  };

  return (t) => {
    const T = T0 + t;
    skyMat.uniforms.uTime.value = T;
    seaMat.uniforms.uTime.value = T;

    // ---- sea level and the big rolling swell
    const sl = seaLevel(T);
    seaGroup.position.y = sl;
    const swellAmp = 3.6 * smooth(22.8, 27.2, T) * (0.35 + 0.65 * (1 - smooth(31.5, 37.0, T) * 0.72));
    seaMat.uniforms.uSwell.value = swellAmp;
    seaMat.uniforms.uSwellZ.value = lerp(-160, 60, smooth(23.0, 33.0, T));

    // ---- Moon: cracks glow, then the core bursts and chunks take over
    const crack = smooth(QUAKE, 19.4, T);
    const coreGone = T >= BREAK + 0.36;
    moonMesh.visible = !coreGone;
    crackShell.visible = !coreGone;
    if (!coreGone) {
      const burst = smooth(BREAK, BREAK + 0.34, T);
      const sc = lerp(1, 0.04, burst);
      moonMesh.scale.setScalar(sc); crackShell.scale.setScalar(sc);
      moonMesh.rotation.y = 2.35 + 0.075 * T;
      crackShell.rotation.y = 2.35 + 0.075 * T;
      moonCrackMat.opacity = crack * (0.40 + 0.95 * smooth(16.5, BREAK, T)) * (0.80 + 0.20 * Math.sin(T * 15.0)) * (1 - burst * 0.7);
    }

    // ---- chunks flying into the question mark
    for (const c of curveChunks) {
      if (T < c.t0) { c.mesh.visible = false; continue; }
      c.mesh.visible = true;
      const raw = clamp((T - c.t0) / c.dur);
      const e = smooth(0, 1, raw);
      const p = new THREE.Vector3().lerpVectors(c.p0, c.p1, e);
      const arc = Math.sin(Math.PI * e);
      p.addScaledVector(qU, arc * c.bulge * 0.55);
      p.addScaledVector(qR, arc * c.side);
      // after arrival: gentle float so the ring never freezes
      const settled = smooth(0.86, 1.0, raw);
      p.addScaledVector(qU, settled * 1.15 * Math.sin(T * 0.7 + c.phase));
      p.addScaledVector(qR, settled * 0.85 * Math.cos(T * 0.52 + c.phase * 1.7));
      c.mesh.position.copy(p);
      const pop = smooth(0, 0.32, T - c.t0);
      c.mesh.scale.setScalar(c.s * pop);
      c.mesh.rotation.set(c.rot[0] + (T - c.t0) * c.rsp[0] * 0.8, c.rot[1] + (T - c.t0) * c.rsp[1] * 0.8, c.rot[2] + (T - c.t0) * c.rsp[2] * 0.8);
    }
    // ---- rocks falling to the sea
    for (const r of fallRocks) {
      if (T < r.t0 || T >= r.ti) { r.mesh.visible = false; continue; }
      r.mesh.visible = true;
      const k = (T - r.t0) / r.dur;
      const x = lerp(r.p0.x, r.tx, k), z = lerp(r.p0.z, r.tz, k);
      const y = lerp(r.p0.y, sl + 0.15, Math.pow(k, 1.65)) + Math.sin(Math.PI * k) * 2.2;
      r.mesh.position.set(x, y, z);
      r.mesh.scale.setScalar(r.s);
      r.mesh.rotation.set(r.rot[0] + (T - r.t0) * r.rsp[0], r.rot[1] + (T - r.t0) * r.rsp[1], r.rot[2] + (T - r.t0) * r.rsp[2]);
    }

    // ---- house rattle, fence sway, person acting
    const quake = smooth(QUAKE, QUAKE + 0.6, T) * (1 - smooth(25.0, 27.2, T)) + 0.8 * smooth(27.8, 29.0, T) * (1 - smooth(34.0, 36.2, T));
    const hitAge = T - HIT_SIGN;
    HOUSE.position.y = houseBaseY + 0.03 * Math.sin(T * 23.0) * quake + 0.008 * Math.sin(T * 1.7);
    HOUSE.rotation.z = 0.011 * Math.sin(T * 19.0) * quake;
    HOUSE.rotation.x = 0.006 * Math.sin(T * 15.0 + 1.0) * quake;
    signPivot.rotation.z = hitAge > 0 ? 0.62 * Math.exp(-hitAge * 1.05) * Math.sin(hitAge * 9.6) : 0.012 * Math.sin(T * 1.45);
    signPivot.rotation.y = hitAge > 0 ? 0.30 * Math.exp(-hitAge * 1.15) * Math.sin(hitAge * 6.3) : 0;
    signPivot.position.y = groundH(-2.55, 2.7) + 1.62 + (hitAge > 0 ? 0.03 * Math.exp(-hitAge * 3.0) * Math.abs(Math.sin(hitAge * 12)) : 0);

    const pointUp = smooth(0.5, 1.45, T) * (1 - smooth(12.0, 13.5, T));
    const cover = smooth(13.0, 13.9, T) * (1 - smooth(26.6, 28.4, T));
    const shield = smooth(29.0, 30.2, T) * (1 - smooth(35.6, 37.6, T));
    const raiseR = Math.max(pointUp, cover, shield * 0.92);
    const raiseL = Math.max(cover * 0.96, shield * 0.55);
    armR.rotation.x = 0.08 - 2.62 * raiseR - 0.25 * shield;
    armR.rotation.z = -0.10 - 0.18 * cover;
    armL.rotation.x = 0.08 - 2.72 * raiseL;
    armL.rotation.z = 0.10 + 0.20 * cover;
    PERSON.position.y = gyP - 0.075 * quake + 0.004 * Math.sin(T * 1.9);
    PERSON.rotation.z = 0.022 * Math.sin(T * 17.0) * quake;
    PERSON.rotation.x = -0.04 * quake;
    headG.rotation.x = -0.26 - 0.10 * smooth(19.5, 21.0, T) + 0.04 * Math.sin(T * 0.9);
    headG.rotation.y = -0.62 * smooth(HIT_SIGN - 0.1, HIT_SIGN + 0.35, T) * (1 - smooth(43.0, 44.3, T));

    // ---- pebble falls, bonks the sign, bounces and settles on the grass
    {
      const t0 = 40.55, t1 = HIT_SIGN;
      if (T < t0) pebble.visible = false;
      else {
        pebble.visible = true;
        const gy = groundH(-2.55, 2.7);
        if (T < t1) {
          const k = (T - t0) / (t1 - t0);
          pebble.position.set(lerp(0.2, -2.55, k), lerp(7.2, gy + 1.62, Math.pow(k, 1.5)), lerp(4.2, 2.78, k));
          pebble.rotation.set(k * 9, k * 6, k * 4);
          pebble.scale.setScalar(0.20);
        } else {
          const a = T - t1;
          const k = clamp(a / 0.42);
          const landY = groundH(-2.05, 2.3) + 0.09;
          pebble.position.set(lerp(-2.55, -2.05, k), lerp(gy + 1.62, landY, k) + Math.sin(Math.PI * k) * 0.55, lerp(2.78, 2.3, k));
          pebble.rotation.set(9 + a * 7 * (1 - smooth(0.35, 0.6, a)), 6 + a * 4, 4 + a * 3);
          pebble.scale.setScalar(0.20);
        }
      }
    }

    // ---- ground cracks
    const crackVis = smooth(QUAKE + 0.2, QUAKE + 2.3, T);
    for (const m of crackPlaneMats) m.opacity = crackVis * 0.92 * (0.86 + 0.14 * Math.sin(T * 9.0));

    // ---- puffs
    smokeP.reset(); glowP.reset();
    for (const q of puffSpecs) {
      const age = T - q.t0;
      if (age < 0 || age > q.life) continue;
      const k = age / q.life;
      const damp = (1 - Math.exp(-q.drag * age)) / q.drag;
      const x = q.x + q.vx * damp, z = q.z + q.vz * damp;
      const y = q.y + q.vy * damp + 0.5 * q.g * age * age;
      const fin = smooth(0, 0.06, k), fout = 1 - smooth(0.45, 1.0, k);
      const s = lerp(q.s0, q.s1, 1 - Math.pow(1 - k, 1.6));
      smokeP.push(x, y, z, s, q.a * fin * fout, mix3(q.c0, q.c1, k));
    }
    smokeP.commit();
    for (const q of glowSpecs) {
      const age = T - q.t0;
      if (age < 0 || age > q.life) continue;
      const k = age / q.life;
      const damp = (1 - Math.exp(-q.drag * age)) / q.drag;
      const fin = smooth(0, 0.08, k), fout = 1 - smooth(0.4, 1.0, k);
      const s = lerp(q.s0, q.s1, 1 - Math.pow(1 - k, 1.5));
      glowP.push(q.x + q.vx * damp, q.y + q.vy * damp + 0.5 * q.g * age * age, q.z + q.vz * damp, s, q.a * fin * fout, mix3(q.c0, q.c1, k));
    }
    glowP.commit();

    // ---- camera
    const c = K(T);
    let sx = 0, sy = 0;
    const kick = (te, amp) => {
      const age = T - te;
      if (age < 0 || age > 2.0) return;
      const e = amp * Math.exp(-age * 3.4) * Math.sin(age * 38.0);
      sx += e; sy += e * 0.7 * Math.cos(age * 31.0);
    };
    kick(QUAKE, 0.06); kick(BREAK, 0.16); kick(22.7, 0.02); kick(24.3, 0.02); kick(HIT_SIGN, 0.028);
    const qShake = 0.085 * quake;
    sx += qShake * Math.sin(T * 31.0) + 0.45 * qShake * Math.sin(T * 17.0 + 0.7);
    sy += 0.75 * qShake * Math.cos(T * 27.0) + 0.35 * qShake * Math.sin(T * 19.0 + 1.9);
    sx += 0.17 * Math.sin(T * 1.62 + 0.4) + 0.055 * Math.sin(T * 2.85 + 1.1) + 0.05 * Math.sin(T * 0.55)
        + 0.045 * Math.sin(T * 4.25 + 0.3) + 0.030 * Math.sin(T * 5.6 + 1.7);
    sy += 0.13 * Math.sin(T * 1.31 + 2.0) + 0.045 * Math.sin(T * 2.35 + 0.3) + 0.04 * Math.sin(T * 0.41 + 1.0)
        + 0.036 * Math.sin(T * 4.6 + 2.1) + 0.026 * Math.sin(T * 5.9 + 0.9);
    const lx = 0.55 * Math.sin(T * 1.80 + 2.0) + 0.16 * Math.sin(T * 0.90 + 0.8) + 0.08 * Math.sin(T * 3.20 + 1.5);
    const ly = 0.55 * Math.cos(T * 1.80 + 2.0) + 0.12 * Math.sin(T * 0.80 + 0.2) + 0.06 * Math.sin(T * 2.90 + 2.4);
    // short handheld wobble around 9.2-9.4 s only (window is zero outside 9.0-10.2 s)
    const fixW = smooth(9.0, 9.12, T) * (1 - smooth(9.6, 10.2, T));
    const lxFix = fixW * (0.26 * Math.sin(T * 7.5 + 0.5) + 0.16 * Math.sin(T * 10.5 + 1.3));
    const lyFix = fixW * (0.22 * Math.cos(T * 7.5 + 0.5) + 0.13 * Math.sin(T * 9.8 + 0.2));
    camera.position.set(c.pos[0] + sx, c.pos[1] + sy * 0.7, c.pos[2]);
    camera.lookAt(c.look[0] + sx * 0.35 + lx + lxFix, c.look[1] + sy * 0.35 + ly + lyFix, c.look[2]);
    const fv = c.fov + 0.85 * Math.sin(T * 0.87 + 0.6) + 0.60 * Math.sin(T * 3.1 + 1.2) + 0.35 * Math.sin(T * 4.8 + 0.4);
    if (Math.abs(camera.fov - fv) > 0.005) { camera.fov = fv; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  };
}

export const scenes = {
  coast(ctx, params) { return buildCoast(ctx, params); },
};
