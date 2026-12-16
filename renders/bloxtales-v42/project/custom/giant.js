// The rival champion: a giant blocky warrior, about 11 studs tall, built like a dark bronze statue.
// has: { "thing": "giant", "at": [x, z], "mood": "stand" | "shout" | "laugh" | "point" | "fall" | "down" }
const C = { iron: '#3d4048', dark: '#24262c', skin: '#b9784f', bronze: '#b0823a', gold: '#e0ad3c', red: '#8e1f1f', leather: '#4b3424', stone: '#8a8f96' }
export default {
  kind: 'thing',
  build({ T }) {
    const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.08, ...o })
    const box = (parent, w, h, d, color, x = 0, y = 0, z = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m }
    const g = new T.Group()
    const add = (parent, w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = box(parent, w, h, d, color, x, y, z); if (m?.rotation) m.rotation.set(rx, ry, rz); return m }
    const rig = {}
    // legs (two blocks each: thigh + shin + big boot)
    rig.legL = new T.Group(); rig.legL.position.set(-1.35, 4.6, 0); g.add(rig.legL)
    rig.legR = new T.Group(); rig.legR.position.set(1.35, 4.6, 0); g.add(rig.legR)
    for (const [L, sx] of [[rig.legL, -0.0], [rig.legR, 0.0]]) {
      add(L, 1.9, 3.4, 2.0, C.dark, 0, -1.7, 0)
      add(L, 2.1, 1.7, 2.5, C.leather, 0, -3.9, 0.25)
      add(L, 2.2, 0.4, 2.7, C.iron, 0, -3.1, 0.2)
    }
    // torso
    rig.torso = new T.Group(); rig.torso.position.set(0, 4.6, 0); g.add(rig.torso)
    add(rig.torso, 5.6, 3.2, 3.0, C.iron, 0, 1.6, 0)
    add(rig.torso, 5.0, 1.6, 3.2, C.dark, 0, 3.6, 0)
    add(rig.torso, 5.8, 0.65, 3.35, C.leather, 0, 0.55, 0)                 // belt
    add(rig.torso, 1.4, 1.3, 0.4, C.gold, 0, 0.55, 1.72)                   // buckle
    add(rig.torso, 1.6, 1.6, 0.35, C.bronze, 0, 2.35, 1.62)                // chest plate
    // cape
    rig.cape = add(rig.torso, 4.8, 5.6, 0.3, C.red, 0, 1.8, -1.75)
    // arms
    rig.armL = new T.Group(); rig.armL.position.set(-3.65, 3.45, 0); rig.torso.add(rig.armL)
    rig.armR = new T.Group(); rig.armR.position.set(3.65, 3.45, 0); rig.torso.add(rig.armR)
    for (const A of [rig.armL, rig.armR]) {
      add(A, 1.8, 3.3, 2.0, C.iron, 0, -1.65, 0)
      add(A, 2.0, 1.2, 2.2, C.leather, 0, -3.35, 0.15)                     // glove
      add(A, 2.15, 0.55, 2.35, C.bronze, 0, -0.55, 0)                      // shoulder guard
    }
    // spear in right hand (a pole as tall as a fence post)
    rig.spear = new T.Group(); rig.spear.position.set(0, -3.3, 0.6); rig.armR.add(rig.spear)
    add(rig.spear, 0.32, 15.5, 0.32, C.leather, 0, 4.4, 0)
    const tip = new T.Mesh(new T.ConeGeometry(0.55, 2.1, 4), mat(C.stone)); tip.position.set(0, 13.0, 0); tip.castShadow = true; rig.spear.add(tip)
    // shield on left arm (a door-sized bronze slab)
    rig.shield = new T.Group(); rig.shield.position.set(-0.2, -2.4, 1.35); rig.armL.add(rig.shield)
    add(rig.shield, 4.2, 5.4, 0.4, C.bronze, 0, 0, 0)
    add(rig.shield, 4.5, 0.5, 0.55, C.iron, 0, 2.75, 0)
    add(rig.shield, 4.5, 0.5, 0.55, C.iron, 0, -2.75, 0)
    add(rig.shield, 1.5, 1.5, 0.62, C.gold, 0, 0, 0.04)
    // head + helmet
    rig.head = new T.Group(); rig.head.position.set(0, 5.0, 0.1); rig.torso.add(rig.head)
    add(rig.head, 2.0, 1.7, 1.9, C.skin, 0, 0, 0)
    add(rig.head, 2.5, 1.5, 2.35, C.iron, 0, 0.75, -0.05)                 // helmet shell
    add(rig.head, 2.55, 0.55, 2.5, C.gold, 0, 0.30, 0.05)                 // gold brow band
    add(rig.head, 1.8, 0.55, 0.25, C.gold, 0, 1.75, 0.0)                  // gold crest
    add(rig.head, 0.55, 1.1, 0.25, C.dark, -0.55, 0.2, 0.98)              // eyes
    add(rig.head, 0.55, 1.1, 0.25, C.dark, 0.55, 0.2, 0.98)
    add(rig.head, 1.0, 0.3, 0.2, C.dark, 0, -0.45, 0.98)                  // mouth
    add(rig.head, 1.5, 1.3, 0.35, '#2b2118', 0, -1.05, 0.35)              // beard
    g.userData.rig = rig
    g.userData.height = 11.6
    return g
  },
  update(g, { t = 0, te = 0, shotTe = 0, mood = 'stand' }) {
    const R = g.userData.rig; if (!R) return
    const br = Math.sin(t * 1.7) * 0.04
    // reset
    R.torso.rotation.set(0, 0, 0); R.torso.position.set(0, 4.6 + br, 0)
    R.head.rotation.set(0, 0, 0)
    R.armL.rotation.set(0, 0, 0); R.armR.rotation.set(0, 0, 0)
    R.legL.rotation.set(0, 0, 0); R.legR.rotation.set(0, 0, 0)
    R.spear.rotation.set(0, 0, 0); R.shield.rotation.set(0, 0, 0)
    g.rotation.set(0, g.userData.baseYaw ?? 0, 0); g.position.y = g.userData.baseY ?? 0
    R.cape.rotation.set(Math.sin(t * 2.3) * 0.12, 0, Math.sin(t * 3.1) * 0.08)
    if (mood === 'shout') {
      R.torso.rotation.x = 0.16 + Math.sin(t * 6) * 0.03
      R.head.rotation.x = 0.1; R.armR.rotation.set(-2.2 + Math.sin(t * 7) * 0.12, 0, 0.25)
      R.armL.rotation.set(-1.0, 0, 0.35 + Math.sin(t * 6) * 0.06)
      R.spear.rotation.x = 0.2
    } else if (mood === 'laugh') {
      const b = Math.abs(Math.sin(t * 7.5))
      R.torso.position.y = 4.6 + b * 0.22; R.torso.rotation.x = 0.12 - b * 0.1
      R.head.rotation.x = -0.22 + Math.sin(t * 8) * 0.05
      R.armR.rotation.set(-0.7, 0, 0.3); R.armL.rotation.set(-0.7, 0, 0.3)
      R.shield.rotation.z = Math.sin(t * 15) * 0.12
    } else if (mood === 'point') {
      R.torso.rotation.x = 0.2
      R.armR.rotation.set(-1.55 + Math.sin(t * 9) * 0.08, 0, 0.15)       // spear arm forward
      R.armL.rotation.set(-0.5, 0, 0.4)
      R.head.rotation.x = 0.2
    } else if (mood === 'fall' || mood === 'down') {
      const k = mood === 'down' ? 1 : Math.min(1, Math.max(0, shotTe) / 0.65)
      const e = k * k
      g.rotation.x = e * (Math.PI / 2) * 0.98
      g.position.y = e * 1.2
      R.armL.rotation.set(-2.4 * e, 0, 0.5 * e); R.armR.rotation.set(-2.4 * e, 0, 0.4 * e)
      R.legL.rotation.x = -0.3 * e; R.legR.rotation.x = 0.25 * e
    } else {
      R.armL.rotation.z = 0.1 + Math.sin(t * 1.5) * 0.03
      R.armR.rotation.z = -0.08
      R.spear.rotation.z = Math.sin(t * 1.2) * 0.02
    }
  },
}
