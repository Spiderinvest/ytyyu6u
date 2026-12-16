// A plain cut stick with a small branch, used at the river.
export default {
  kind: 'thing',
  build({ T }) {
    const mat = (color) => new T.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05 })
    const g = new T.Group()
    const add = (w, h, d, color, x = 0, y = 0, z = 0, rz = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; g.add(m); return m }
    add(0.22, 3.0, 0.22, '#8a5a32', 0, 1.5, 0)
    add(0.16, 0.9, 0.16, '#8a5a32', 0.38, 2.1, 0, -0.75)
    add(0.28, 0.14, 0.28, '#6b4425', 0, 3.02, 0)
    return g
  },
  update(g, { t = 0, float = false }) {
    if (float) { g.position.y += Math.sin(t * 2.4) * 0.0015; g.rotation.y += 0.01 }
  },
}
