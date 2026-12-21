// A leather pouch with smooth stones. count = how many stones are inside (default 5; 4 after the first shot).
// has: { "thing": "stone pouch", "count": 5, "at": "front" }
export default {
  kind: 'thing',
  build({ T }) {
    const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.08, ...o })
    const box = (parent, w, h, d, color, x = 0, y = 0, z = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m }
    const g = new T.Group()
    const leather = mat('#7a4a2a'), dark = mat('#4e2e1a'), stone = mat('#a8adb5'), shine = mat('#d9dde2')
    // pouch body: a squat rounded bag with a folded open mouth
    const bag = box(g, 2.0, 1.5, 1.5, '#7a4a2a', 0, 0.85, 0); bag.castShadow = true
    box(g, 1.7, 0.7, 1.25, '#4e2e1a', 0, 1.65, 0)
    box(g, 2.25, 0.28, 1.7, '#4e2e1a', 0, 1.25, 0)
    box(g, 0.3, 1.9, 0.16, '#e0ad3c', 0.75, 1.3, 0.78)     // strap
    // five smooth stones peeking out of the mouth
    const spots = [[-0.62, 0, 0.2], [-0.15, 0.08, 0.42], [0.36, 0, 0.34], [0.66, -0.04, 0.05], [0.02, 0.1, 0.0]]
    g.userData.stones = spots.map(([x, y, z], i) => {
      const s = new T.Mesh(new T.SphereGeometry(0.34, 18, 14), i === 2 ? shine : stone); s.position.set(x, 1.82 + y, z); s.scale.y = 0.82; s.castShadow = true; g.add(s); return s
    })
    g.userData.count = 5
    return g
  },
  update(g, { count }) {
    const n = Number.isFinite(+count) ? Math.max(0, Math.min(5, Math.round(+count))) : g.userData.count
    g.userData.count = n
    ;(g.userData.stones ?? []).forEach((s, i) => { s.visible = i < n })
  },
}
