// An old cracked Registry card: a photograph of the golden Legendary character with LEGENDARY on it.
// Story use: "has": [{ "thing": "old card", "hold": true }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 512; const x = cv.getContext('2d')
    // aged paper
    x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 384, 512)
    const gr = x.createLinearGradient(0, 0, 384, 512); gr.addColorStop(0, 'rgba(120,90,40,0.28)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,60,20,0.4)')
    x.fillStyle = gr; x.fillRect(0, 0, 384, 512)
    x.strokeStyle = '#8a6a2a'; x.lineWidth = 10; x.strokeRect(10, 10, 364, 492)
    // photo window
    x.fillStyle = '#1a2238'; x.fillRect(52, 70, 280, 250)
    x.strokeStyle = '#c9a24a'; x.lineWidth = 6; x.strokeRect(52, 70, 280, 250)
    // golden hero icon in the photo
    x.fillStyle = '#ffcf3a'
    x.fillRect(162, 110, 60, 52); x.fillRect(120, 162, 144, 92); x.fillRect(126, 254, 44, 54); x.fillRect(214, 254, 44, 54)
    x.fillStyle = '#fff0a8'
    x.beginPath(); x.moveTo(150, 112); x.lineTo(166, 80); x.lineTo(184, 104); x.lineTo(192, 74); x.lineTo(208, 102); x.lineTo(226, 80); x.lineTo(234, 112); x.closePath(); x.fill()
    x.fillStyle = '#d8322c'; x.fillRect(118, 160, 148, 16)
    x.fillStyle = '#2a1a04'; x.fillRect(176, 130, 8, 12); x.fillRect(200, 130, 8, 12); x.fillRect(180, 146, 24, 6)
    // text
    x.fillStyle = '#7a1f18'; x.textAlign = 'center'; x.textBaseline = 'middle'
    x.font = 'bold 58px Arial'; x.fillText('LEGENDARY', 192, 372)
    x.fillStyle = '#4a3a24'; x.font = 'bold 26px Arial'; x.fillText('THE REGISTRY', 192, 420)
    x.font = '22px Arial'; x.fillText('OFFICER  ·  DO NOT LOSE', 192, 456)
    // cracks
    x.strokeStyle = 'rgba(60,40,20,0.55)'; x.lineWidth = 3
    x.beginPath(); x.moveTo(30, 60); x.lineTo(92, 128); x.lineTo(70, 190); x.stroke()
    x.beginPath(); x.moveTo(360, 470); x.lineTo(300, 420); x.lineTo(318, 386); x.stroke()
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const front = new T.Mesh(new T.BoxGeometry(1.5, 2.0, 0.07), new T.MeshStandardMaterial({ color: '#e0d2b0', roughness: 0.8 }))
    const face = new T.Mesh(new T.PlaneGeometry(1.46, 1.96), new T.MeshStandardMaterial({ map: tex, roughness: 0.75, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.12 }))
    face.position.z = 0.04; front.add(face)
    g.add(front)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { faceMat: face.material, front }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (!P) return
    P.faceMat.emissiveIntensity = 0.1 + 0.08 * (0.5 + 0.5 * Math.sin(te * 3.0))
  },
}
