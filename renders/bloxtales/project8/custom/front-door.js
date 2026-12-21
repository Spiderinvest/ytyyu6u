// A front-door wall set piece: a plain interior wall panel with baseboards, a wooden front door
// in its frame with recessed panels, a brass handle and a small house number. Origin at floor centre,
// front faces +z (toward the camera). Height ~11 studs, width 9 studs, depth 0.6.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const wallMat = new T.MeshStandardMaterial({ color: '#e3dccf', roughness: 0.92 })
    const wallDark = new T.MeshStandardMaterial({ color: '#cfc6b6', roughness: 0.92 })
    const doorMat = new T.MeshStandardMaterial({ color: '#7c4526', roughness: 0.55, metalness: 0.05 })
    const doorDark = new T.MeshStandardMaterial({ color: '#5e3119', roughness: 0.6 })
    const trim = new T.MeshStandardMaterial({ color: '#f2ede3', roughness: 0.7 })
    const brass = new T.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.3, metalness: 0.7 })
    const dark = new T.MeshStandardMaterial({ color: '#2a2622', roughness: 0.6 })
    const B = (w, h, d, mat, x, y, z, rz = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; m.receiveShadow = true; g.add(m); return m }
    // wall slab 9 wide x 11 tall, 0.6 thick; base y=0
    B(9, 11, 0.55, wallMat, 0, 5.5, -0.3)
    // subtle wainscot band
    B(9, 0.28, 0.07, wallDark, 0, 4.0, 0.0)
    // baseboards along the bottom on each side of the door
    B(2.6, 0.62, 0.14, trim, -3.1, 0.31, 0.02)
    B(2.6, 0.62, 0.14, trim, 3.1, 0.31, 0.02)
    // door frame: two side jambs, lintel, outer casing
    B(0.3, 8.3, 0.22, trim, -1.95, 4.15, 0.06)
    B(0.3, 8.3, 0.22, trim, 1.95, 4.15, 0.06)
    B(4.2, 0.32, 0.24, trim, 0, 8.28, 0.06)
    B(4.5, 0.16, 0.12, wallDark, 0, 8.52, 0.04)
    // door slab 3.6 wide x 7.9 tall
    B(3.6, 7.9, 0.22, doorMat, 0, 3.95, 0.02)
    // recessed-look panels (darker insets with lighter bevel strips)
    for (const [py, ph] of [[5.9, 2.5], [3.2, 2.3], [0.95, 1.3]]) {
      B(2.5, ph, 0.06, doorDark, 0, py, 0.15)
      B(2.2, ph - 0.3, 0.09, doorMat, 0, py, 0.18)
    }
    // brass handle: plate + lever on the right side of the door
    B(0.26, 1.05, 0.08, brass, 1.35, 4.25, 0.17)
    B(0.5, 0.16, 0.1, brass, 1.15, 4.45, 0.25)
    B(0.52, 0.16, 0.12, brass, 1.14, 4.44, 0.33)
    // peephole
    const eye = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.08, 14), brass); eye.rotation.x = Math.PI / 2; eye.position.set(0, 5.35, 0.16); g.add(eye)
    // small house number plate above the door
    B(1.0, 0.55, 0.08, dark, 0, 9.1, 0.06)
    // two coat hooks / a tiny wall lamp? keep plain: a small porch-style light box beside the door
    B(0.26, 0.42, 0.16, brass, 2.75, 5.2, 0.06)
    B(0.42, 0.2, 0.2, trim, 2.75, 5.52, 0.1)
    const root = new T.Group(); root.add(g)
    return root
  },
}
