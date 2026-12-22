// zsEnv.js — camera, light and frame helpers shared by the Zero Shot sets.
import * as THREE from 'three';
export function cam(c, px, py, pz, tx, ty, tz, fov = 34) {
  c.camera.fov = fov; c.camera.updateProjectionMatrix();
  c.camera.position.set(px, py, pz); c.camera.lookAt(tx, ty, tz);
}
export function env(c, bg = '#050a13', near = 12, far = 46) {
  c.scene.background = new THREE.Color(bg); c.scene.fog = new THREE.Fog(new THREE.Color(bg), near, far);
}
export function point(world, color, intensity, dist, x, y, z, decay = 1.6) {
  const l = new THREE.PointLight(new THREE.Color(color), intensity, dist, decay); l.position.set(x, y, z); world.add(l); return l;
}
// tiny hand-held drift so no two frames are identical
export function drift(camera, t, amp = 0.012) {
  camera.position.x += Math.sin(t * 0.37) * amp; camera.position.y += Math.sin(t * 0.29 + 1.3) * amp * 0.8;
}
// a blurred dark backdrop with soft bokeh lights (room behind the phone)
export function bokehBackdrop(world, o = {}) {
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1280, 720); g.addColorStop(0, o.c1 ?? '#07111f'); g.addColorStop(0.55, o.c2 ?? '#0b1d33'); g.addColorStop(1, o.c3 ?? '#050b15'); x.fillStyle = g; x.fillRect(0, 0, 1280, 720);
  const spots = o.spots ?? [[170, 220, 150, '#f0a43a', 0.2], [1080, 180, 190, '#27d3f2', 0.2], [1010, 560, 130, '#27d3f2', 0.14], [330, 600, 170, '#1a6fb0', 0.18], [700, 110, 120, '#2a6fa8', 0.12], [900, 330, 90, '#f0a43a', 0.1]];
  for (const [sx, sy, r, col, a] of spots) { const rg = x.createRadialGradient(sx, sy, 0, sx, sy, r); rg.addColorStop(0, col); rg.addColorStop(0.5, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = rg; x.fillRect(sx - r, sy - r, r * 2, r * 2); }
  x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 11.25), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }));
  m.position.set(o.x ?? 0, o.y ?? 1.4, o.z ?? -6); world.add(m);
  return m;
}
