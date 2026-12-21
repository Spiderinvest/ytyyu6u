// The Registry vault token desk: a steel counter with a sign plate and an open drawer full of glowing
// gold re-roll tokens. Origin at the floor centre, front (drawer) faces +z, toward the camera.
// Story use: "has": [{ "thing": "vault desk", "at": [x, z], "facing": "camera" }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const steel = new T.MeshStandardMaterial({ color: '#3b465c', roughness: 0.42, metalness: 0.55 })
    const steelDark = new T.MeshStandardMaterial({ color: '#252d3d', roughness: 0.5, metalness: 0.45 })
    const trim = new T.MeshStandardMaterial({ color: '#8e9bb3', roughness: 0.32, metalness: 0.65 })
    const gold = new T.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ffb300', emissiveIntensity: 1.3, roughness: 0.3, metalness: 0.5 })
    const B = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m }
    // counter body 4.4 wide x 1.9 tall x 1.5 deep
    B(4.4, 1.9, 1.5, steel, 0, 0.95, 0)
    // counter top slab
    B(4.7, 0.18, 1.75, trim, 0, 1.96, 0.05)
    B(4.5, 0.12, 1.6, steelDark, 0, 2.1, 0.02)
    // base plate
    B(4.5, 0.16, 1.6, steelDark, 0, 0.08, 0)
    // drawer opening: dark recess on the right front panel
    B(1.55, 0.55, 0.08, steelDark, 1.15, 1.15, 0.76)
    // pulled-out drawer (open toward the camera), full of tokens
    const dr = new T.Group(); dr.position.set(1.15, 1.06, 1.16); g.add(dr)
    const dB = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; dr.add(m); return m }
    dB(1.5, 0.1, 0.95, steel, 0, -0.22, 0)        // drawer bottom
    dB(1.5, 0.34, 0.08, trim, 0, 0, 0.46)         // drawer front with handle
    dB(0.5, 0.07, 0.1, steelDark, 0, 0.04, 0.52)
    for (const sx of [-0.72, 0.72]) dB(0.08, 0.34, 0.92, steel, sx, 0, 0)
    dB(1.5, 0.34, 0.08, steel, 0, 0, -0.46)
    // tokens lying in the open drawer
    for (let i = 0; i < 7; i++) {
      const t = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.07, 18), gold)
      t.position.set(-0.54 + (i % 4) * 0.36 + (i > 3 ? 0.16 : 0), -0.11 + (i % 3) * 0.03, -0.18 + Math.floor(i / 4) * 0.34); t.rotation.x = 1.1; t.rotation.z = i * 0.4; dr.add(t)
    }
    const glow = new T.PointLight('#ffc94a', 6, 8, 2); glow.position.set(1.15, 1.5, 2.0); g.add(glow)
    // sign plate on the left front: RE-ROLL TOKENS
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; const x = cv.getContext('2d')
    x.fillStyle = '#18202f'; x.fillRect(0, 0, 512, 192); x.strokeStyle = '#8e9bb3'; x.lineWidth = 10; x.strokeRect(8, 8, 496, 176)
    x.fillStyle = '#ffd23a'; x.font = 'bold 62px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'
    x.fillText('RE-ROLL', 256, 70); x.fillStyle = '#e8e8ea'; x.fillText('TOKENS', 256, 134)
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const sign = new T.Mesh(new T.PlaneGeometry(1.9, 0.72), new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.45, roughness: 0.5 }))
    sign.position.set(-1.15, 1.35, 0.765); g.add(sign)
    // a desk lamp on the left corner
    const lampArm = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.9, 8), trim); lampArm.position.set(-1.85, 2.55, -0.35); g.add(lampArm)
    const shade = new T.Mesh(new T.ConeGeometry(0.34, 0.4, 16), trim); shade.position.set(-1.8, 2.95, -0.2); shade.rotation.x = 0.5; g.add(shade)
    const bulb = new T.Mesh(new T.SphereGeometry(0.13, 12, 10), new T.MeshBasicMaterial({ color: '#ffe9a8' })); bulb.position.set(-1.78, 2.86, -0.12); g.add(bulb)
    const lampLight = new T.PointLight('#ffe2a0', 5, 9, 2); lampLight.position.set(-1.6, 2.9, 0.2); g.add(lampLight)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { glow, gold }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (!P) return
    const p = 0.85 + 0.25 * Math.sin(te * 3.5)
    P.glow.intensity = 5 * p; P.gold.emissiveIntensity = 1.0 + 0.3 * p
  },
}
