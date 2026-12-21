// A glowing gold re-roll token: a coin with a star and RE-ROLL on its face, with a soft gold glow.
// Story use: "has": [{ "thing": "token", "hold": true }] (or { "at": "front" } / { "at": "dining" }).
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const gold = new T.MeshStandardMaterial({ color: '#ffc82e', emissive: '#ffb300', emissiveIntensity: 1.0, roughness: 0.28, metalness: 0.65 })
    const goldRim = new T.MeshStandardMaterial({ color: '#e09a14', emissive: '#c97f00', emissiveIntensity: 0.7, roughness: 0.32, metalness: 0.7 })
    const body = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.14, 36), gold); body.rotation.x = Math.PI / 2; body.castShadow = true; g.add(body)
    const rim = new T.Mesh(new T.TorusGeometry(0.6, 0.075, 12, 40), goldRim); rim.position.z = 0.05; g.add(rim)
    // face canvas: coin design
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')
    const gr = x.createRadialGradient(128, 108, 10, 128, 128, 150)
    gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.55, '#ffd23a'); gr.addColorStop(1, '#d9950c')
    x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 128, 0, Math.PI * 2); x.fill()
    x.strokeStyle = '#a86e06'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, Math.PI * 2); x.stroke()
    // star
    x.fillStyle = '#a86e06'; x.beginPath()
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 58, a = -Math.PI / 2 + (i * Math.PI) / 5; x.lineTo(128 + Math.cos(a) * r, 104 + Math.sin(a) * r) }
    x.closePath(); x.fill()
    x.fillStyle = '#7a4c02'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RE-ROLL', 128, 196)
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const faceMat = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.35 })
    const face = new T.Mesh(new T.CircleGeometry(0.56, 36), faceMat); face.position.z = 0.078; g.add(face)
    const back = new T.Mesh(new T.CircleGeometry(0.56, 36), faceMat); back.position.z = -0.078; back.rotation.y = Math.PI; g.add(back)
    const glow = new T.PointLight('#ffc94a', 4.5, 6, 2); glow.position.set(0, 0, 0.75); g.add(glow)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { gold, faceMat, glow, body, rim }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (!P) return
    const p = 0.85 + 0.3 * Math.sin(te * 4.2)
    P.faceMat.emissiveIntensity = 0.7 + 0.35 * p
    P.gold.emissiveIntensity = 0.8 + 0.35 * p
    P.glow.intensity = 3.2 + 1.3 * p
  },
}
