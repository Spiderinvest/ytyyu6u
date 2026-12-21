// A black-market re-roll token: a dark cracked coin with a red glowing rim and RE-ROLL on its face.
// Story use: "has": [{ "thing": "black token", "hold": true }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const obs = new T.MeshStandardMaterial({ color: '#1b1622', emissive: '#3a0a0a', emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.6 })
    const red = new T.MeshStandardMaterial({ color: '#ff3b30', emissive: '#ff2d20', emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.4 })
    const body = new T.Mesh(new T.CylinderGeometry(0.58, 0.58, 0.14, 36), obs); body.rotation.x = Math.PI / 2; body.castShadow = true; g.add(body)
    const rim = new T.Mesh(new T.TorusGeometry(0.58, 0.075, 12, 40), red); rim.position.z = 0.05; g.add(rim)
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')
    const gr = x.createRadialGradient(128, 128, 12, 128, 128, 150)
    gr.addColorStop(0, '#4a1830'); gr.addColorStop(0.6, '#1e1018'); gr.addColorStop(1, '#0c070c')
    x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 128, 0, Math.PI * 2); x.fill()
    x.strokeStyle = '#ff3b30'; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 112, 0, Math.PI * 2); x.stroke()
    // crack
    x.strokeStyle = '#ff5a4a'; x.lineWidth = 6; x.beginPath(); x.moveTo(46, 62); x.lineTo(96, 104); x.lineTo(78, 140); x.lineTo(150, 168); x.lineTo(196, 208); x.stroke()
    // red star
    x.fillStyle = '#ff4b3a'; x.beginPath()
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 46, a = -Math.PI / 2 + (i * Math.PI) / 5; x.lineTo(128 + Math.cos(a) * r, 100 + Math.sin(a) * r) }
    x.closePath(); x.fill()
    x.fillStyle = '#ffd0c8'; x.font = 'bold 38px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RE-ROLL', 128, 196)
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const faceMat = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.3, metalness: 0.4 })
    const face = new T.Mesh(new T.CircleGeometry(0.54, 36), faceMat); face.position.z = 0.078; g.add(face)
    const back = new T.Mesh(new T.CircleGeometry(0.54, 36), faceMat); back.position.z = -0.078; back.rotation.y = Math.PI; g.add(back)
    const glow = new T.PointLight('#ff3b30', 4.0, 6, 2); glow.position.set(0, 0, 0.75); g.add(glow)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { obs, red, faceMat, glow, body, rim }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (!P) return
    const p = 0.5 + 0.5 * Math.sin(te * 4.0)
    P.faceMat.emissiveIntensity = 0.7 + 0.4 * p
    P.red.emissiveIntensity = 0.9 + 0.6 * p
    P.glow.intensity = 3.0 + 1.6 * p
  },
}
