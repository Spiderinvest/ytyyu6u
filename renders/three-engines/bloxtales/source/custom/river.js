// A wide blue river strip behind the work site, with moving ripples and glints.
export default {
  kind: 'thing',
  build({ T }) {
    const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.1, ...o })
    const g = new T.Group()
    const water = new T.Mesh(new T.PlaneGeometry(90, 16), new T.MeshStandardMaterial({ color: '#2f86d6', roughness: 0.18, metalness: 0.35 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.06; g.add(water)
    const bank = new T.Mesh(new T.BoxGeometry(90, 0.5, 2.4), mat('#c9b07c')); bank.position.set(0, 0.05, 8.4); g.add(bank)
    const bank2 = new T.Mesh(new T.BoxGeometry(90, 0.5, 2.4), mat('#c9b07c')); bank2.position.set(0, 0.05, -8.4); g.add(bank2)
    g.userData.glints = []
    for (let i = 0; i < 16; i++) { const m = new T.Mesh(new T.PlaneGeometry(2.2 + (i % 3) * 0.8, 0.22), new T.MeshBasicMaterial({ color: '#dff2ff', transparent: true, opacity: 0.5 })); m.rotation.x = -Math.PI / 2; m.position.set(-18 + i * 2.4, 0.1, -5 + (i * 3) % 9); g.add(m); g.userData.glints.push(m) }
    return g
  },
  update(g, { t = 0 }) {
    for (let i = 0; i < g.userData.glints.length; i++) { const m = g.userData.glints[i]; m.position.x += Math.sin(t * 1.7 + i) * 0.008; m.material.opacity = 0.25 + 0.35 * Math.pow(Math.sin(t * 2.3 + i * 1.3), 2) }
  },
}
