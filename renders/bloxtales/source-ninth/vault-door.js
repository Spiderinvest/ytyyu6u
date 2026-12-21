// A big round steel vault door on a wall frame, with bolts, a wheel handle and a REGISTRY VAULT sign.
// Origin at the floor centre, front faces +z. About 7.4 wide and 8.6 tall.
// Story use: "has": [{ "thing": "vault door", "at": [x, z], "facing": "camera" }]
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const steel = new T.MeshStandardMaterial({ color: '#4a5568', roughness: 0.42, metalness: 0.62 })
    const steelDark = new T.MeshStandardMaterial({ color: '#2c3442', roughness: 0.5, metalness: 0.5 })
    const trim = new T.MeshStandardMaterial({ color: '#9aa6bb', roughness: 0.3, metalness: 0.7 })
    const wallMat = new T.MeshStandardMaterial({ color: '#5a6274', roughness: 0.9 })
    const B = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m }
    // wall slab behind (7.6 wide x 8.8 tall, 0.4 thick), base at 0
    B(7.6, 8.8, 0.4, wallMat, 0, 4.4, -0.5)
    // outer frame ring (a ring of boxes: use torus)
    const ring = new T.Mesh(new T.TorusGeometry(3.2, 0.42, 12, 48), steelDark); ring.position.set(0, 4.2, 0.08); ring.castShadow = true; g.add(ring)
    // door disc
    const door = new T.Mesh(new T.CylinderGeometry(2.95, 2.95, 0.5, 48), steel); door.rotation.x = Math.PI / 2; door.position.set(0, 4.2, 0.0); door.castShadow = true; g.add(door)
    // inner disc detail
    const inner = new T.Mesh(new T.CylinderGeometry(2.05, 2.05, 0.14, 40), steelDark); inner.rotation.x = Math.PI / 2; inner.position.set(0, 4.2, 0.27); g.add(inner)
    // rim bolts
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2
      const b = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.16, 12), trim); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * 2.62, 4.2 + Math.sin(a) * 2.62, 0.3); g.add(b)
    }
    // wheel handle: a torus and three spokes in front of the door
    const wheel = new T.Group(); wheel.position.set(0, 4.2, 0.75); g.add(wheel)
    const wr = new T.Mesh(new T.TorusGeometry(1.05, 0.12, 12, 36), trim); wr.castShadow = true; wheel.add(wr)
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2
      const sp = new T.Mesh(new T.BoxGeometry(0.14, 2.1, 0.12), trim); sp.rotation.z = a; wheel.add(sp)
    }
    const hub = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.34, 20), steelDark); hub.rotation.x = Math.PI / 2; hub.position.z = 0.1; wheel.add(hub)
    // sign plate above the door: REGISTRY VAULT
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d')
    x.fillStyle = '#18202f'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#9aa6bb'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 116)
    x.fillStyle = '#ffd23a'; x.font = 'bold 60px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('REGISTRY VAULT', 256, 66)
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
    const sign = new T.Mesh(new T.PlaneGeometry(4.6, 1.15), new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.5 }))
    sign.position.set(0, 8.15, -0.26); g.add(sign)
    // side lamps
    for (const sx of [-3.3, 3.3]) {
      const lamp = new T.Mesh(new T.BoxGeometry(0.22, 0.7, 0.16), new T.MeshStandardMaterial({ color: '#ffe2a0', emissive: '#ffd27a', emissiveIntensity: 1.2, roughness: 0.4 })); lamp.position.set(sx, 6.2, -0.2); g.add(lamp)
    }
    const root = new T.Group(); root.add(g)
    root.userData.parts = { wheel }
    return root
  },
  update(root, { te = 0 } = {}) {
    const P = root.userData.parts; if (P) P.wheel.rotation.z = 0.04 * Math.sin(te * 0.9)
  },
}
