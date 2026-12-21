// Four dinner plates set out on a table: white plates with a blue rim and a little food on each.
// Built flat around the origin (rest it with "at": "dining"). About 2.6 x 2.0 studs.
// Story use: "has": [{ "thing": "plates", "at": "dining" }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const plateMat = new T.MeshStandardMaterial({ color: '#f4f1e8', roughness: 0.45 })
    const rimMat = new T.MeshStandardMaterial({ color: '#3f6fb0', roughness: 0.4 })
    const foodMat = new T.MeshStandardMaterial({ color: '#b5652c', roughness: 0.8 })
    const peaMat = new T.MeshStandardMaterial({ color: '#5fae4a', roughness: 0.7 })
    const spots = [[-0.62, -0.42], [0.62, -0.42], [-0.62, 0.46], [0.62, 0.46]]
    for (const [px, pz] of spots) {
      const p = new T.Mesh(new T.CylinderGeometry(0.56, 0.46, 0.08, 28), plateMat); p.position.set(px, 0.04, pz); p.castShadow = true; p.receiveShadow = true; g.add(p)
      const r = new T.Mesh(new T.TorusGeometry(0.54, 0.035, 8, 28), rimMat); r.rotation.x = Math.PI / 2; r.position.set(px, 0.085, pz); g.add(r)
      const food = new T.Mesh(new T.SphereGeometry(0.2, 12, 10), foodMat); food.scale.set(1.3, 0.55, 1.0); food.position.set(px, 0.13, pz); g.add(food)
      for (const [dx, dz] of [[-0.24, 0.16], [0.22, 0.2], [0.05, -0.24]]) { const pea = new T.Mesh(new T.SphereGeometry(0.055, 8, 8), peaMat); pea.position.set(px + dx, 0.11, pz + dz); g.add(pea) }
    }
    return g
  },
  update() {},
}
