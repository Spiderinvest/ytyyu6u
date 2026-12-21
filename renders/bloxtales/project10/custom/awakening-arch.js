// The Registry Awakening arch: two navy pillars, one big golden ring, a screen that shows the Roll word, a scanner pad.
// Story use: "has": [{ "thing": "awakening arch", "word": "LEGENDARY", "color": "#ffd21f" }]
// word: SCANNING | LEGENDARY | RARE | COMMON | NPC | GLITCH. color: the screen text colour.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const navy = new T.MeshStandardMaterial({ color: '#2a3550', roughness: 0.5, metalness: 0.35 })
    const trim = new T.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.32, metalness: 0.7 })
    const dark = new T.MeshStandardMaterial({ color: '#11172a', roughness: 0.55, metalness: 0.3 })
    const B = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m }
    for (const sx of [-1, 1]) {
      B(0.95, 5.0, 1.0, navy, sx * 2.75, 2.5, 0)
      B(1.15, 0.3, 1.2, trim, sx * 2.75, 5.05, 0)
      B(1.2, 0.35, 1.25, dark, sx * 2.75, 0.18, 0)
      B(0.16, 4.2, 0.16, trim, sx * 2.24, 2.5, 0.52)
      const lamp = new T.Mesh(new T.SphereGeometry(0.22, 16, 12), new T.MeshStandardMaterial({ color: '#ffe38a', emissive: '#ffd24a', emissiveIntensity: 1.6, roughness: 0.3 }))
      lamp.position.set(sx * 2.75, 5.45, 0.2); g.add(lamp)
    }
    B(6.7, 0.8, 1.15, navy, 0, 5.45, 0)
    B(6.9, 0.16, 1.25, trim, 0, 5.9, 0)
    // header sign: THE ROLL
    {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d')
      x.fillStyle = '#11172a'; x.fillRect(0, 0, 512, 128)
      x.strokeStyle = '#c9a24a'; x.lineWidth = 8; x.strokeRect(8, 8, 496, 112)
      x.fillStyle = '#ffd76a'; x.font = 'bold 74px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE ROLL', 256, 68)
      const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
      const sign = new T.Mesh(new T.PlaneGeometry(2.6, 0.62), new T.MeshStandardMaterial({ map: tx, roughness: 0.6, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.35 }))
      sign.position.set(0, 5.45, 0.6); g.add(sign)
    }
    // the ring: two golden rings round a dark port
    const ringMat = new T.MeshStandardMaterial({ color: '#ffcf3a', emissive: '#ffb300', emissiveIntensity: 1.1, roughness: 0.28, metalness: 0.6 })
    const ring2Mat = new T.MeshStandardMaterial({ color: '#fff3b0', emissive: '#ffe066', emissiveIntensity: 1.5, roughness: 0.3, metalness: 0.3 })
    const ring = new T.Mesh(new T.TorusGeometry(2.0, 0.22, 18, 56), ringMat); ring.position.set(0, 3.05, 0.0); g.add(ring)
    const ring2 = new T.Mesh(new T.TorusGeometry(1.76, 0.07, 12, 48), ring2Mat); ring2.position.set(0, 3.05, 0.12); g.add(ring2)
    const port = new T.Mesh(new T.CircleGeometry(1.8, 48), new T.MeshStandardMaterial({ color: '#0d1426', roughness: 0.6 })); port.position.set(0, 3.05, -0.1); g.add(port)
    // the screen inside the ring
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const screenMat = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.95, roughness: 0.4 })
    const screen = new T.Mesh(new T.PlaneGeometry(2.35, 1.15), screenMat); screen.position.set(0, 3.05, 0.34); g.add(screen)
    // scanner pedestal in front of the arch
    B(1.9, 1.12, 1.1, dark, 0, 0.56, 1.3)
    B(2.05, 0.16, 1.25, trim, 0, 1.16, 1.3)
    const padMat = new T.MeshStandardMaterial({ color: '#39c6ff', emissive: '#39c6ff', emissiveIntensity: 1.5, roughness: 0.3 })
    B(1.15, 0.08, 0.68, padMat, 0, 1.28, 1.3)
    // floor glow ring under the arch
    const floorMat = new T.MeshStandardMaterial({ color: '#ffcf3a', emissive: '#ffb300', emissiveIntensity: 0.9, roughness: 0.4 })
    const floor = new T.Mesh(new T.TorusGeometry(1.35, 0.07, 10, 48), floorMat); floor.rotation.x = Math.PI / 2; floor.position.set(0, 0.07, 1.3); g.add(floor)
    const light = new T.PointLight('#ffcf4a', 7, 15, 1.8); light.position.set(0, 3.2, 2.2); g.add(light)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { cv, tex, screenMat, ringMat, ring2Mat, padMat, floorMat, light, lastWord: null, lastColor: null }
    return root
  },
  update(root, { te = 0, word = 'SCANNING', color = '#ffd21f' } = {}) {
    const P = root.userData.parts; if (!P) return
    const w = String(word).toUpperCase()
    const c = color || (w === 'LEGENDARY' ? '#ffd21f' : w === 'RARE' ? '#49b6ff' : w === 'COMMON' ? '#7ee08a' : w === 'GLITCH' ? '#ff4b3a' : w === 'NPC' ? '#e8e8ea' : '#49b6ff')
    if (P.lastWord !== w || P.lastColor !== c) {
      P.lastWord = w; P.lastColor = c
      const x = P.cv.getContext('2d'), W = P.cv.width, H = P.cv.height
      x.fillStyle = '#0c1322'; x.fillRect(0, 0, W, H)
      x.fillStyle = 'rgba(80,130,200,0.09)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2)
      x.strokeStyle = 'rgba(201,162,74,0.7)'; x.lineWidth = 6; x.strokeRect(8, 8, W - 16, H - 16)
      x.textAlign = 'center'; x.textBaseline = 'middle'
      if (w === 'SCANNING') {
        x.fillStyle = 'rgba(160,186,220,0.9)'; x.font = 'bold 30px Arial'; x.fillText('SCANNING', W / 2, 56)
        x.fillStyle = c; x.font = 'bold 74px Arial'
        for (let i = 0; i < 3; i++) x.fillText('•', W / 2 + (i - 1) * 74, H / 2 + 14)
      } else {
        let size = 116; x.font = `bold ${size}px Arial`
        while (x.measureText(w).width > W * 0.86 && size > 40) { size -= 6; x.font = `bold ${size}px Arial` }
        x.fillStyle = c; x.fillText(w, W / 2, H / 2 + 10)
      }
      P.tex.needsUpdate = true
    }
    const p = 0.5 + 0.5 * Math.sin(te * 3.4)
    P.ringMat.emissiveIntensity = 0.9 + 0.5 * p
    P.ring2Mat.emissiveIntensity = 1.2 + 0.6 * p
    P.padMat.emissiveIntensity = 1.1 + 0.7 * (0.5 + 0.5 * Math.sin(te * 4.6))
    P.floorMat.emissiveIntensity = 0.7 + 0.4 * p
    P.light.intensity = 5.5 + 2.0 * p
  },
}
