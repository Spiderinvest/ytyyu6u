// Two small camps of blocky tents on the valley floor, with banners and a flapping tent flap that the wind moves.
// has: { "thing": "camp tents", "at": [x, z] }
export default {
  kind: 'thing',
  build({ T }) {
    const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.08, ...o })
    const box = (parent, w, h, d, color, x = 0, y = 0, z = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m }
    const g = new T.Group()
    const rand = (() => { let s = 77; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } })()
    const cols = ['#e7dcc3', '#b33a2e', '#365a8a', '#e7dcc3', '#7d6a4a', '#b33a2e']
    const spots = [[-16, -11], [-23, -4], [-15, 3], [16, -11], [23, -4], [15, 3]]
    const flaps = []
    spots.forEach(([x, z], i) => {
      const t = new T.Group()
      const h = 5.2 + rand() * 1.0, r = 3.4 + rand() * 0.6
      const cone = new T.Mesh(new T.ConeGeometry(r, h, 4), mat(cols[i % cols.length])); cone.rotation.y = Math.PI / 4; cone.position.y = h / 2; cone.castShadow = true; t.add(cone)
      const door = box(t, 1.7, 2.6, 0.3, '#2a211b', 0, 1.3, r * 0.62)
      if (i % 2 === 0) { const flap = box(t, 0.9, 2.5, 0.12, '#f1e8d4', -0.45, 1.3, r * 0.66); flap.geometry.translate(0.45, 0, 0); flap.position.x = -0.9; flaps.push(flap) }
      // pole + pennant
      const pole = box(t, 0.14, h + 2.2, 0.14, '#4b3424', 0, (h + 2.2) / 2, 0)
      const flag = box(pole, 1.5, 0.8, 0.08, i < 3 ? '#2f6fb3' : '#a52c2c', 0.85, (h + 2.2) / 2 - 0.2, 0)
      flag.userData.flag = true
      t.position.set(x, 0, z + 0)
      t.rotation.y = Math.atan2(-x, -z) * 0.25
      g.add(t)
    })
    // a low campfire with logs between the tents (behind the actors)
    for (let k = 0; k < 5; k++) { const l = box(g, 0.35, 0.35, 2.2, '#5a3a22', 0, 0.2, -13); l.rotation.y = (k / 5) * Math.PI; l.position.set(Math.cos(k * 1.3) * 0.4, 0.2, -13 + Math.sin(k * 1.3) * 0.4) }
    g.userData.flaps = flaps
    g.userData.flags = []
    g.traverse((o) => { if (o.userData?.flag) g.userData.flags.push(o) })
    return g
  },
  update(g, { t = 0 }) {
    for (let i = 0; i < (g.userData.flaps ?? []).length; i++) {
      const f = g.userData.flaps[i]; f.rotation.y = Math.sin(t * 6.3 + i * 1.7) * 0.5 + 0.25
    }
    for (let i = 0; i < (g.userData.flags ?? []).length; i++) {
      const f = g.userData.flags[i]; f.rotation.y = Math.sin(t * 5.1 + i) * 0.35
    }
  },
}
