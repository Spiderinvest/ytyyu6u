// A packed 3D suitcase standing upright: hard shell with ribs, corner bumpers, top handle, side handle,
// zipper line, wheels and a yellow luggage tag. Origin at the floor centre (y = 0).
// Story use: "has": [{ "thing": "suitcase" }]  (or { "at": "front", "owner": "husband" })
export default {
  kind: 'thing',
  build({ T, color = '#2e5a88' }) {
    const g = new T.Group()
    const shell = new T.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.18 })
    const shellDark = new T.MeshStandardMaterial({ color: '#1e3d5e', roughness: 0.5, metalness: 0.2 })
    const trim = new T.MeshStandardMaterial({ color: '#c9a35a', roughness: 0.5, metalness: 0.15 })
    const dark = new T.MeshStandardMaterial({ color: '#1b1f27', roughness: 0.6 })
    const steel = new T.MeshStandardMaterial({ color: '#b9c0c9', roughness: 0.3, metalness: 0.6 })
    const tagMat = new T.MeshStandardMaterial({ color: '#ffd21f', roughness: 0.5 })
    const add = (mesh, x, y, z, rx = 0, rz = 0) => { mesh.position.set(x, y, z); mesh.rotation.x = rx; mesh.rotation.z = rz; mesh.castShadow = true; g.add(mesh); return mesh }
    const B = (w, h, d, mat, x, y, z, rx, rz) => add(new T.Mesh(new T.BoxGeometry(w, h, d), mat), x, y, z, rx, rz)
    // main shell: 1.9 wide, 2.5 tall, 0.95 deep, sitting on wheels at y ~ 0.35
    B(1.9, 2.5, 0.95, shell, 0, 1.6, 0)
    // rounded look: front/back panels a touch smaller and proud
    B(1.72, 2.3, 0.06, shellDark, 0, 1.6, 0.5)
    B(1.72, 2.3, 0.06, shellDark, 0, 1.6, -0.5)
    // vertical ribs on the front
    for (const x of [-0.62, -0.31, 0, 0.31, 0.62]) B(0.1, 2.1, 0.08, shell, x, 1.6, 0.54)
    // corner bumpers
    for (const sx of [-1, 1]) for (const sy of [0.42, 2.78]) B(0.26, 0.24, 1.0, dark, sx * 0.86, sy, 0)
    // zipper line around the middle
    B(1.94, 0.06, 0.98, trim, 0, 1.62, 0)
    // tan straps down the front
    for (const x of [-0.45, 0.45]) B(0.16, 2.5, 0.04, trim, x, 1.6, 0.52)
    // top carry handle (arch of three pieces)
    B(0.7, 0.1, 0.14, dark, 0, 3.02, 0)
    for (const sx of [-1, 1]) B(0.1, 0.22, 0.14, dark, sx * 0.34, 2.9, 0)
    // side carry handle
    B(0.14, 0.55, 0.14, dark, 1.0, 1.9, 0)
    for (const sy of [-1, 1]) B(0.14, 0.1, 0.32, dark, 1.0, 1.9 + sy * 0.28, 0)
    // telescopic handle posts folded down behind the top handle
    for (const sx of [-0.22, 0.22]) B(0.06, 0.1, 0.06, steel, sx, 2.88, -0.3)
    // wheels
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const w = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.12, 16), dark)
      w.rotation.z = Math.PI / 2; w.position.set(sx * 0.72, 0.17, sz * 0.32); w.castShadow = true; g.add(w)
    }
    // yellow luggage tag tied to the top handle
    B(0.04, 0.3, 0.04, trim, 0.42, 2.74, 0.14, 0, 0.25)
    const tag = B(0.34, 0.44, 0.05, tagMat, 0.5, 2.53, 0.16, 0, 0.2)
    B(0.2, 0.05, 0.02, dark, 0.5, 2.6, 0.2, 0, 0.2)
    B(0.2, 0.05, 0.02, dark, 0.5, 2.5, 0.2, 0, 0.2)
    tag.castShadow = true
    const root = new T.Group(); root.add(g)
    root.userData.g = g
    return root
  },
  update(root, { te }) { if (root.userData.g) root.userData.g.rotation.y = 0.03 * Math.sin(te * 0.8) },
}
