// The golden Legendary character the machine rolls: a glowing golden hero with a crown, a red cape and a star on the chest.
// It hovers above its mark, bobs gently and throws small golden sparkles round itself.
// Story use: "has": [{ "thing": "legendary hero", "at": [x, z], "facing": "camera" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group()
    const g = new T.Group(); root.add(g)
    const gold = new T.MeshStandardMaterial({ color: '#ffcf3a', emissive: '#ffae00', emissiveIntensity: 0.95, roughness: 0.26, metalness: 0.55 })
    const goldL = new T.MeshStandardMaterial({ color: '#fff0a8', emissive: '#ffe066', emissiveIntensity: 1.25, roughness: 0.25, metalness: 0.3 })
    const capeM = new T.MeshStandardMaterial({ color: '#d8322c', emissive: '#7a120e', emissiveIntensity: 0.35, roughness: 0.7, side: T.DoubleSide })
    const eyeM = new T.MeshBasicMaterial({ color: '#2a1a04' })
    const B = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m }
    // legs and boots
    for (const sx of [-1, 1]) { B(0.56, 1.05, 0.6, gold, sx * 0.4, 0.62, 0); B(0.64, 0.42, 0.72, goldL, sx * 0.4, 0.22, 0.06) }
    // torso, belt, star emblem
    B(1.5, 1.4, 0.82, gold, 0, 1.85, 0)
    B(1.56, 0.22, 0.88, capeM, 0, 1.2, 0)
    const star = new T.Mesh(new T.OctahedronGeometry(0.34, 0), goldL); star.position.set(0, 2.0, 0.5); star.rotation.z = Math.PI / 4; g.add(star)
    // arms: one up in a hero pose, one down
    B(0.5, 1.22, 0.52, gold, -1.02, 1.95, 0)
    const armR = new T.Group(); armR.position.set(1.0, 2.45, 0); armR.rotation.z = -0.5
    const armRbox = new T.Mesh(new T.BoxGeometry(0.5, 1.25, 0.52), gold); armRbox.position.y = -0.55; armR.add(armRbox); g.add(armR)
    const fist = new T.Mesh(new T.BoxGeometry(0.56, 0.5, 0.58), goldL); fist.position.set(0, -1.2, 0); armR.add(fist)
    // head with simple eyes and a smile line
    B(1.16, 1.04, 1.04, gold, 0, 3.1, 0)
    for (const sx of [-1, 1]) B(0.18, 0.3, 0.06, eyeM, sx * 0.28, 3.16, 0.53)
    B(0.46, 0.09, 0.06, eyeM, 0, 2.88, 0.53)
    // crown: a golden band with five points
    const crown = new T.Group(); crown.position.set(0, 3.86, 0)
    const band = new T.Mesh(new T.CylinderGeometry(0.56, 0.6, 0.26, 20), goldL); band.position.y = 0.05; crown.add(band)
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, sp = new T.Mesh(new T.ConeGeometry(0.14, 0.46, 8), goldL); sp.position.set(Math.sin(a) * 0.46, 0.38, Math.cos(a) * 0.46); crown.add(sp) }
    g.add(crown)
    // cape behind the shoulders
    const cape = new T.Group(); cape.position.set(0, 2.55, -0.5)
    const capeM2 = new T.Mesh(new T.BoxGeometry(1.72, 2.35, 0.07), capeM); capeM2.position.y = -1.15; cape.add(capeM2)
    g.add(cape)
    // floor glow ring and point light
    const ringM = new T.MeshStandardMaterial({ color: '#ffd76a', emissive: '#ffb300', emissiveIntensity: 1.2, roughness: 0.35 })
    const ring = new T.Mesh(new T.TorusGeometry(1.55, 0.08, 10, 48), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; root.add(ring)
    const light = new T.PointLight('#ffd04a', 8, 12, 1.8); light.position.set(0, 2.6, 1.2); root.add(light)
    // sparkles
    const sparks = []
    for (let i = 0; i < 8; i++) { const s = new T.Mesh(new T.OctahedronGeometry(0.11, 0), goldL); root.add(s); sparks.push(s) }
    root.scale.setScalar(size)
    root.userData.parts = { g, armR, cape, crown, star, sparks, light, gold, goldL, ringM }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (!P) return
    P.g.position.y = 0.22 + 0.12 * Math.sin(te * 2.4)
    P.crown.rotation.y = te * 0.5
    P.armR.rotation.z = -0.5 + 0.16 * Math.sin(te * 2.4 + 0.6)
    P.cape.rotation.x = -0.12 + 0.07 * Math.sin(te * 1.8)
    P.star.rotation.y = te * 1.4
    const p = 0.5 + 0.5 * Math.sin(te * 3.6)
    P.light.intensity = 6.5 + 2.5 * p
    P.gold.emissiveIntensity = 0.85 + 0.35 * p
    P.goldL.emissiveIntensity = 1.05 + 0.45 * p
    P.ringM.emissiveIntensity = 0.9 + 0.5 * p
    P.sparks.forEach((s, i) => { const a = te * 0.9 + i * (Math.PI * 2 / P.sparks.length), r = 1.5 + 0.25 * Math.sin(te * 2 + i); s.position.set(Math.cos(a) * r, 1.3 + 0.9 * Math.sin(te * 1.7 + i * 1.3), Math.sin(a) * r); s.rotation.y = te * 2 + i })
  },
}
