// A security mirror: an oval mirror in a dark frame with a small SECURITY plaque, on a slim wall post.
// Origin at the floor centre, face toward +z. About 3.4 wide and 7.2 tall (mirror glass centre y ~ 4.6).
// Story use: "has": [{ "thing": "security mirror", "at": [x, z], "facing": "camera" }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const frameMat = new T.MeshStandardMaterial({ color: '#222a38', roughness: 0.45, metalness: 0.5 })
    const trim = new T.MeshStandardMaterial({ color: '#93a1b8', roughness: 0.3, metalness: 0.7 })
    // post from the floor
    const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 3.1, 12), trim); post.position.set(0, 1.55, 0); post.castShadow = true; g.add(post)
    const foot = new T.Mesh(new T.CylinderGeometry(0.6, 0.7, 0.16, 20), frameMat); foot.position.set(0, 0.08, 0); g.add(foot)
    // glass: a canvas drawn like a pale reflective mirror with shine streaks
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640; const x = cv.getContext('2d')
    const gr = x.createLinearGradient(0, 0, 512, 640)
    gr.addColorStop(0, '#b9d6e6'); gr.addColorStop(0.35, '#7fa5bd'); gr.addColorStop(0.62, '#9cc0d4'); gr.addColorStop(1, '#557489')
    x.fillStyle = gr; x.fillRect(0, 0, 512, 640)
    // soft dark reflection blobs (the room)
    x.fillStyle = 'rgba(28,38,52,0.35)'; x.fillRect(40, 330, 440, 260)
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.moveTo(60, 40); x.lineTo(230, 40); x.lineTo(60, 330); x.closePath(); x.fill()
    x.fillStyle = 'rgba(255,255,255,0.14)'; x.beginPath(); x.moveTo(300, 40); x.lineTo(390, 40); x.lineTo(150, 560); x.lineTo(90, 560); x.closePath(); x.fill()
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const glassMat = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.28, roughness: 0.12, metalness: 0.55 })
    const glass = new T.Mesh(new T.CircleGeometry(1.5, 48), glassMat); glass.scale.set(1, 1.28, 1); glass.position.set(0, 4.6, 0.12); g.add(glass)
    const backPlate = new T.Mesh(new T.CylinderGeometry(1.62, 1.62, 0.16, 48), frameMat); backPlate.rotation.x = Math.PI / 2; backPlate.scale.set(1, 1, 1.3); backPlate.position.set(0, 4.6, 0.0); g.add(backPlate)
    // frame ring around the oval
    const ring = new T.Mesh(new T.TorusGeometry(1.56, 0.17, 14, 48), frameMat); ring.scale.set(1, 1.28, 1); ring.position.set(0, 4.6, 0.14); ring.castShadow = true; g.add(ring)
    const ring2 = new T.Mesh(new T.TorusGeometry(1.42, 0.05, 10, 48), trim); ring2.scale.set(1, 1.28, 1); ring2.position.set(0, 4.6, 0.2); g.add(ring2)
    // SECURITY plaque above
    const cv2 = document.createElement('canvas'); cv2.width = 512; cv2.height = 128; const y = cv2.getContext('2d')
    y.fillStyle = '#18202f'; y.fillRect(0, 0, 512, 128); y.strokeStyle = '#93a1b8'; y.lineWidth = 8; y.strokeRect(6, 6, 500, 116)
    y.fillStyle = '#e8e8ea'; y.font = 'bold 70px Arial'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText('SECURITY', 256, 68)
    const tex2 = new T.CanvasTexture(cv2); tex2.colorSpace = T.SRGBColorSpace; tex2.anisotropy = 8
    const plaque = new T.Mesh(new T.PlaneGeometry(2.1, 0.52), new T.MeshStandardMaterial({ map: tex2, emissive: '#ffffff', emissiveMap: tex2, emissiveIntensity: 0.4, roughness: 0.5 }))
    plaque.position.set(0, 6.85, 0.1); g.add(plaque)
    const root = new T.Group(); root.add(g)
    root.userData.parts = { glassMat }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (P) P.glassMat.emissiveIntensity = 0.24 + 0.06 * Math.sin(te * 2.1)
  },
}
