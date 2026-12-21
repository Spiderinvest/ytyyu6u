// The officer's glasses, folded in his hand after he takes them off.
// Story use: "has": [{ "thing": "officer glasses", "hold": true }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const frame = new T.MeshStandardMaterial({ color: '#3b2c1e', roughness: 0.35, metalness: 0.3 })
    const lensM = new T.MeshStandardMaterial({ color: '#cfe9ff', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.8 })
    for (const sx of [-1, 1]) {
      const rim = new T.Mesh(new T.TorusGeometry(0.2, 0.035, 8, 24), frame); rim.position.set(sx * 0.23, 0, 0); g.add(rim)
      const lens = new T.Mesh(new T.CircleGeometry(0.19, 24), new T.MeshBasicMaterial({ color: '#cfe9ff' })); lens.position.set(sx * 0.23, 0, 0.005); g.add(lens)
    }
    const bridge = new T.Mesh(new T.BoxGeometry(0.14, 0.04, 0.04), frame); bridge.position.set(0, 0.04, 0); g.add(bridge)
    // folded arms
    for (const sx of [-1, 1]) { const arm = new T.Mesh(new T.BoxGeometry(0.06, 0.9, 0.06), frame); arm.position.set(sx * 0.3, -0.38, -0.12); arm.rotation.x = 0.2; g.add(arm) }
    g.scale.setScalar(1.3)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { g, lensM }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (!P) return
    P.g.rotation.z = 0.08 * Math.sin(te * 2.0)
  },
}
