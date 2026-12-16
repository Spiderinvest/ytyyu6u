// A woodcutter's axe with a bright iron head. opts: mode: 'held' | 'river' ; head: true|false (headless handle)
export default {
  kind: 'thing',
  build({ T }) {
    const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.1, ...o })
    const box = (parent, w, h, d, color, x = 0, y = 0, z = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m }
    const g = new T.Group()
    box(g, 0.28, 3.4, 0.28, '#7a4a2a', 0, 1.7, 0)                 // handle
    box(g, 0.42, 0.3, 0.42, '#4e2e1a', 0, 3.45, 0)               // grip knob
    const head = new T.Group(); head.position.set(0.55, 2.95, 0); g.add(head)
    box(head, 1.5, 1.15, 0.34, '#a8adb5', 0, 0, 0, 0)
    box(head, 0.5, 0.7, 0.4, '#c9ced6', 0.95, 0, 0)
    box(head, 0.6, 0.85, 0.42, '#7d838c', -0.7, 0, 0)
    const iron = box(g, 0.5, 0.5, 0.5, '#a8adb5', 0.2, 0.6, 0); iron.visible = false // loose head in river
    g.userData.head = head; g.userData.iron = iron
    return g
  },
  update(g, { mode = 'held', headOn = true }) {
    const h = g.userData.head, iron = g.userData.iron
    if (mode === 'river') { h.visible = false; iron.visible = true } else { h.visible = headOn !== false; iron.visible = false }
    g.rotation.z = mode === 'river' ? 0.15 : 0
  },
}
