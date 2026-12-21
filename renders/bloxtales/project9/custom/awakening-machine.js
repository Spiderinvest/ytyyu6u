// The Awakening machine: a tall kiosk with a scanner pad and a big screen that shows the Roll result.
// Story use: "has": [{ "thing": "awakening machine", "word": "NPC", "color": "#e8e8ea" }]
// word: LEGENDARY | RARE | COMMON | NPC | GLITCH | SCANNING. color: the screen text colour.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const bodyMat = new T.MeshStandardMaterial({ color: '#2b3346', roughness: 0.42, metalness: 0.5 })
    const darkMat = new T.MeshStandardMaterial({ color: '#151b28', roughness: 0.5, metalness: 0.3 })
    const trimMat = new T.MeshStandardMaterial({ color: '#5b6c8c', roughness: 0.35, metalness: 0.6 })
    const B = (w, h, d, mat, x, y, z, rx = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; m.receiveShadow = true; g.add(m); return m }
    // pedestal
    B(2.0, 2.2, 1.4, bodyMat, 0, 1.1, 0)
    B(2.3, 0.22, 1.6, trimMat, 0, 2.28, 0)
    B(2.1, 0.3, 1.5, darkMat, 0, 0.15, 0)
    // screen housing, tilted slightly back
    const head = new T.Group(); head.position.set(0, 3.55, 0.05); head.rotation.x = -0.1; g.add(head)
    const frame = new T.Mesh(new T.BoxGeometry(2.6, 1.75, 0.38), darkMat); frame.castShadow = true; head.add(frame)
    const frameLip = new T.Mesh(new T.BoxGeometry(2.75, 0.16, 0.42), trimMat); frameLip.position.y = -0.9; head.add(frameLip)
    // screen canvas
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const x = cv.getContext('2d')
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const screenMat = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.4 })
    const screen = new T.Mesh(new T.PlaneGeometry(2.3, 1.3), screenMat); screen.position.z = 0.2; head.add(screen)
    // window collar
    const top = new T.Mesh(new T.BoxGeometry(2.7, 0.18, 0.5), bodyMat); top.position.set(0, 4.55, 0.05); g.add(top)
    // scanner pad on the pedestal front
    const padBase = new T.Mesh(new T.BoxGeometry(1.15, 0.75, 0.16), darkMat); padBase.position.set(0, 1.55, 0.75); g.add(padBase)
    const padMat = new T.MeshStandardMaterial({ color: '#39c6ff', emissive: '#39c6ff', emissiveIntensity: 1.6, roughness: 0.3 })
    const pad = new T.Mesh(new T.BoxGeometry(0.85, 0.48, 0.06), padMat); pad.position.set(0, 1.55, 0.85); g.add(pad)
    // side tubes with glowing strips
    for (const sx of [-1, 1]) {
      const tube = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 2.6, 12), trimMat); tube.position.set(sx * 1.15, 1.3, -0.45); g.add(tube)
      const stripMat = new T.MeshStandardMaterial({ color: '#39c6ff', emissive: '#39c6ff', emissiveIntensity: 1.2, roughness: 0.3 })
      const strip = new T.Mesh(new T.BoxGeometry(0.06, 1.6, 0.06), stripMat); strip.position.set(sx * 1.12, 3.0, 0.25); g.add(strip)
      g.userData['strip' + (sx < 0 ? 'L' : 'R')] = strip
    }
    // antenna with a ball on top
    const ant = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.0, 8), trimMat); ant.position.set(0.85, 4.9, -0.1); g.add(ant)
    const ball = new T.Mesh(new T.SphereGeometry(0.16, 14, 12), new T.MeshStandardMaterial({ color: '#ffd21f', emissive: '#ffc61a', emissiveIntensity: 1.4, roughness: 0.3 })); ball.position.set(0.85, 5.45, -0.1); g.add(ball)
    const light = new T.PointLight('#4ab6ff', 7, 12, 1.8); light.position.set(0, 3.5, 1.8); g.add(light)
    const root = new T.Group(); root.add(g)
    root.userData.g = g; root.userData.head = head
    root.userData.parts = { cv, tex, screenMat, pad, padMat, light, ball, lastWord: null, lastColor: null }
    return root
  },
  update(root, { te = 0, word = 'SCANNING', color = '#e8e8ea' } = {}) {
    const P = root.userData.parts; if (!P) return
    const w = String(word).toUpperCase()
    const c = color || (w === 'LEGENDARY' ? '#ffd21f' : w === 'RARE' ? '#49b6ff' : w === 'COMMON' ? '#7ee08a' : w === 'GLITCH' ? '#ff4b3a' : w === 'NPC' ? '#e8e8ea' : '#49b6ff')
    const glitch = w === 'GLITCH' || w === 'SCANNING'
    if (P.lastWord !== w || P.lastColor !== c) {
      P.lastWord = w; P.lastColor = c
      const x = P.cv.getContext('2d'), W = P.cv.width, H = P.cv.height
      x.fillStyle = '#0c1322'; x.fillRect(0, 0, W, H)
      // scan lines
      x.fillStyle = 'rgba(80,130,200,0.09)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2)
      x.strokeStyle = 'rgba(120,160,220,0.55)'; x.lineWidth = 6; x.strokeRect(10, 10, W - 20, H - 20)
      x.textAlign = 'center'; x.textBaseline = 'middle'
      x.fillStyle = 'rgba(160,186,220,0.9)'; x.font = 'bold 30px Arial'; x.fillText('THE ROLL', W / 2, 56)
      x.fillStyle = c; x.font = 'bold 118px Arial'
      const tw = x.measureText(w).width, sc = Math.min(1, (W - 80) / Math.max(1, tw))
      x.save(); x.translate(W / 2, H / 2 + 14); x.scale(sc, sc); x.fillText(w, 0, 0); x.restore()
      if (glitch) { x.fillStyle = 'rgba(255,75,58,0.35)'; for (let k = 0; k < 5; k++) x.fillRect(20 + ((k * 97) % 500), 110 + k * 42, 60 + (k * 53) % 150, 6) }
      P.tex.needsUpdate = true
    }
    const pulse = 0.8 + 0.35 * Math.sin(te * 6)
    P.screenMat.emissiveIntensity = w === 'NPC' ? 0.75 + 0.12 * Math.sin(te * 2) : pulse
    P.screenMat.emissive.set(c)
    const padCol = w === 'NPC' ? '#8a919c' : w === 'GLITCH' ? '#ff4b3a' : '#39c6ff'
    P.padMat.color.set(padCol); P.padMat.emissive.set(padCol); P.padMat.emissiveIntensity = 1.2 + 0.5 * Math.sin(te * 5)
    P.light.color.set(w === 'NPC' ? '#9aa4b2' : w === 'GLITCH' ? '#ff4b3a' : '#4ab6ff')
    P.light.intensity = 6 + 2 * Math.sin(te * 3)
    if (glitch) { P.light.intensity *= 0.5 + 0.5 * Math.abs(Math.sin(te * 17)) }
    P.ball.material.emissiveIntensity = 1.0 + 0.6 * Math.sin(te * 4)
  },
}
