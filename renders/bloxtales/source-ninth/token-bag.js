// A dark duffel bag with an open top full of glowing gold tokens. "full": 1..5 sets how many tokens show.
// Story use: "has": [{ "thing": "token bag", "hold": true, "full": 3 }] or { "at": "front", "full": 2 } or { "at": "dining", "full": 5 }.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const bagMat = new T.MeshStandardMaterial({ color: '#232833', roughness: 0.8 })
    const bagDark = new T.MeshStandardMaterial({ color: '#171b23', roughness: 0.85 })
    const strapMat = new T.MeshStandardMaterial({ color: '#3a4150', roughness: 0.7 })
    const goldMat = new T.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ffb300', emissiveIntensity: 1.3, roughness: 0.3, metalness: 0.5 })
    const B = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m }
    // body and rounded end caps
    B(1.7, 1.25, 0.95, bagMat, 0, 0.72, 0)
    for (const sx of [-1, 1]) { const cap = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.2, 20), bagMat); cap.rotation.z = Math.PI / 2; cap.position.set(sx * 0.85, 0.72, 0); cap.castShadow = true; g.add(cap) }
    // bottom
    B(1.6, 0.14, 0.85, bagDark, 0, 0.08, 0)
    // front pocket and flap
    B(1.0, 0.5, 0.14, bagDark, 0, 0.62, 0.5)
    B(1.0, 0.08, 0.18, strapMat, 0, 0.86, 0.5)
    // open dark mouth on top
    B(1.5, 0.08, 0.78, bagDark, 0, 1.36, 0)
    // straps arching over the top
    for (const sx of [-0.42, 0.42]) {
      const s = new T.Mesh(new T.TorusGeometry(0.56, 0.06, 8, 20, Math.PI), strapMat); s.position.set(sx, 1.38, 0); s.rotation.y = Math.PI / 2; g.add(s)
    }
    // shoulder strap hanging on the side
    const ss = new T.Mesh(new T.TorusGeometry(0.75, 0.055, 8, 24, Math.PI * 0.9), strapMat); ss.position.set(0, 0.95, -0.5); ss.rotation.set(0, 0, -0.2); g.add(ss)
    // glowing tokens in the mouth
    const toks = []
    const spots = [[-0.52, 0], [-0.26, 0.12], [0, -0.04], [0.26, 0.12], [0.52, 0]]
    for (let i = 0; i < 5; i++) {
      const t = new T.Mesh(new T.CylinderGeometry(0.21, 0.21, 0.07, 18), goldMat)
      t.position.set(spots[i][0], 1.44 + (i % 2) * 0.05, spots[i][1] + 0.05); t.rotation.x = 1.15; t.castShadow = true; g.add(t); toks.push(t)
    }
    const glow = new T.PointLight('#ffc94a', 4, 7, 2); glow.position.set(0, 1.7, 0.2); g.add(glow)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { toks, glow, goldMat }
    return root
  },
  update(root, { te = 0, full = 3 } = {}) {
    const P = root.userData.parts; if (!P) return
    const n = Math.max(0, Math.min(5, Math.round(Number(full) || 0)))
    P.toks.forEach((t, i) => { t.visible = i < n })
    const p = 0.85 + 0.25 * Math.sin(te * 4)
    P.glow.intensity = (n ? 2.2 + n * 0.55 : 0.8) * p
    P.goldMat.emissiveIntensity = 1.0 + 0.3 * p
  },
}
