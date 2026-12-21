// A red bag of crisps with a yellow label and a few crisps poking out of the top (the cousin's snack).
// Story use: "has": [{ "thing": "snack bag", "hold": true }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const red = new T.MeshStandardMaterial({ color: '#d8322c', roughness: 0.45, metalness: 0.15 })
    const yellow = new T.MeshStandardMaterial({ color: '#f2c230', roughness: 0.5 })
    const crispM = new T.MeshStandardMaterial({ color: '#f0c060', roughness: 0.6 })
    const body = new T.Mesh(new T.BoxGeometry(0.82, 1.12, 0.34), red); body.position.y = 0.56; body.castShadow = true; g.add(body)
    const band = new T.Mesh(new T.BoxGeometry(0.84, 0.36, 0.36), yellow); band.position.y = 0.56; g.add(band)
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d')
    x.fillStyle = '#f2c230'; x.fillRect(0, 0, 256, 128)
    x.fillStyle = '#8a1c14'; x.font = 'bold 62px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CRISPS', 128, 68)
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace
    const label = new T.Mesh(new T.PlaneGeometry(0.76, 0.32), new T.MeshStandardMaterial({ map: tex, roughness: 0.55 })); label.position.set(0, 0.56, 0.19); g.add(label)
    // crimped top and crisps poking out
    const top = new T.Mesh(new T.BoxGeometry(0.86, 0.12, 0.36), yellow); top.position.y = 1.14; g.add(top)
    for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.05, 14), crispM); c.position.set((i - 1) * 0.2, 1.2 + (i % 2) * 0.06, 0.02); c.rotation.set(0.5 + i * 0.3, i, 0.4 * i); g.add(c) }
    const root = new T.Group(); root.add(g)
    root.userData.parts = { g, body }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (!P) return
    P.g.rotation.z = 0.06 * Math.sin(te * 5.0)
  },
}
