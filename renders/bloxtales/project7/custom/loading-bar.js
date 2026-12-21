// A floating 3D loading bar (the game loading screen above the narrator): a dark frame, a glowing fill bar,
// progress pips and a spinning ring. Turns gold at 100.
// Story use: "has": [{ "thing": "loading bar", "pct": 37 }] (pct 0-100; the bar fills to it).
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group();
    const W = 3.3, H = 0.7;
    // frame
    const frame = new T.Mesh(new T.BoxGeometry(W + 0.34, H + 0.34, 0.3), new T.MeshStandardMaterial({ color: '#1c2334', roughness: 0.35, metalness: 0.45 }))
    g.add(frame)
    const edge = new T.Mesh(new T.BoxGeometry(W + 0.44, H + 0.44, 0.2), new T.MeshStandardMaterial({ color: '#4a5878', roughness: 0.3, metalness: 0.6 }))
    edge.position.z = -0.06; g.add(edge)
    // dark track
    const track = new T.Mesh(new T.PlaneGeometry(W, H * 0.62), new T.MeshBasicMaterial({ color: '#0d1322' }))
    track.position.z = 0.155; g.add(track)
    // fill bar, anchored on the left so scale.x fills it
    const pivot = new T.Group(); pivot.position.set(-W / 2, 0, 0.17); g.add(pivot)
    const fillMat = new T.MeshStandardMaterial({ color: '#39c6ff', emissive: '#39c6ff', emissiveIntensity: 1.5, roughness: 0.35 })
    const fill = new T.Mesh(new T.BoxGeometry(W, H * 0.58, 0.06), fillMat); fill.position.x = W / 2; pivot.add(fill)
    // glossy highlight strip above the fill
    const shine = new T.Mesh(new T.BoxGeometry(W, 0.07, 0.07), new T.MeshBasicMaterial({ color: '#bfeeff', transparent: true, opacity: 0.5 }))
    shine.position.set(W / 2, H * 0.2, 0.02); pivot.add(shine)
    // progress pips under the bar
    const pipMat = new T.MeshStandardMaterial({ color: '#3a4866', roughness: 0.4, metalness: 0.4 })
    for (let k = 0; k < 10; k++) {
      const pip = new T.Mesh(new T.BoxGeometry(0.22, 0.1, 0.12), pipMat)
      pip.position.set(-W / 2 + 0.12 + k * (W - 0.24) / 9, -H / 2 - 0.12, 0.14); g.add(pip)
    }
    // spinning ring to the left of the bar, with a bright dot riding it
    const ring = new T.Group(); ring.position.set(-W / 2 - 0.95, 0, 0.1); g.add(ring)
    const ringMat = new T.MeshStandardMaterial({ color: '#ffd21f', emissive: '#ffc61a', emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.3 })
    const torus = new T.Mesh(new T.TorusGeometry(0.44, 0.1, 10, 30), ringMat); ring.add(torus)
    const spin = new T.Group(); ring.add(spin)
    const dot = new T.Mesh(new T.SphereGeometry(0.15, 12, 10), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 2.0 }))
    dot.position.set(0.44, 0, 0.14); spin.add(dot)
    // soft light
    const glow = new T.PointLight('#4ab6ff', 9, 10, 1.8); glow.position.set(0, 0, 1.2); g.add(glow)
    const root = new T.Group(); root.add(g)
    root.userData.g = g; root.userData.parts = { pivot, fillMat, ringMat, spin, glow }
    return root
  },
  update(root, { te, pct = 0 }) {
    const P = root.userData.parts; if (!P) return
    const k = Math.max(0, Math.min(1, Number(pct) / 100))
    P.pivot.scale.x = Math.max(0.04, k)
    P.spin.rotation.z = -te * 5.2
    P.ringMat.emissiveIntensity = 1.2 + 0.35 * Math.sin(te * 6)
    const gold = Number(pct) >= 100
    P.fillMat.color.set(gold ? '#ffd21f' : '#39c6ff')
    P.fillMat.emissive.set(gold ? '#ffc61a' : '#39c6ff')
    P.fillMat.emissiveIntensity = gold ? 2.0 + 0.4 * Math.sin(te * 8) : 1.5
    P.ringMat.color.set(gold ? '#fff2b0' : '#ffd21f')
    P.glow.color.set(gold ? '#ffd21f' : '#4ab6ff')
    P.glow.intensity = gold ? 16 : 9
    root.userData.g.rotation.y = 0.1 * Math.sin(te * 1.3)
  },
}
