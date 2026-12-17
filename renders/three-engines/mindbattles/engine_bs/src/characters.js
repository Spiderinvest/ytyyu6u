// characters.js — original procedural 3D character models and an animation pose library.
// Every model is built from real 3D geometry (capsules, rounded limbs, armor, faces, capes,
// weapons) with inverted-hull ink outlines. No flat cutouts and no external model files.
import * as THREE from 'three';

const INK = '#05070d';
const gradData = new Uint8Array([40, 40, 40, 255, 105, 105, 105, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
const toonGradient = new THREE.DataTexture(gradData, 4, 1, THREE.RGBAFormat);
toonGradient.minFilter = THREE.NearestFilter;
toonGradient.magFilter = THREE.NearestFilter;
toonGradient.generateMipmaps = false;
toonGradient.needsUpdate = true;

const matCache = new Map();
export function toonMat(color, { emissive = null, emissiveIntensity = 0.35, transparent = false, opacity = 1 } = {}) {
  const key = `${color}|${emissive}|${emissiveIntensity}|${transparent}|${opacity}`;
  if (matCache.has(key)) return matCache.get(key);
  const mat = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient, transparent, opacity });
  if (emissive) { mat.emissive = new THREE.Color(emissive); mat.emissiveIntensity = emissiveIntensity; }
  matCache.set(key, mat);
  return mat;
}

const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
function ink(mesh, scale = 1.055) {
  const m = mesh.clone();
  m.geometry = mesh.geometry;
  m.material = inkMat;
  m.scale.multiplyScalar(scale);
  m.castShadow = false;
  m.receiveShadow = false;
  m.raycast = () => {};
  mesh.add(m);
  return mesh;
}
export function part(geometry, color, { scale = 1.055, outline = true, pos = null, rot = null, mat = null, shadow = true } = {}) {
  const mesh = new THREE.Mesh(geometry, mat || toonMat(color));
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (outline) ink(mesh, scale);
  return mesh;
}

function capsule(r, len, seg = 8) {
  return new THREE.CapsuleGeometry(r, len, 4, seg);
}

// ---------------------------------------------------------------- detailed fighter model
export function createFighter(kind = 'hero') {
  const hero = kind === 'hero';
  const S = hero ? 1.0 : 1.12; // rival is larger and heavier
  const C = hero
    ? {
        skin: '#c98d63', skinDark: '#9b6142', hair: '#2c211c', beard: '#cfc8bc',
        cloth: '#2d6cdf', clothDark: '#16284f', accent: '#f2b84b', metal: '#f6cf72',
        leather: '#5b3b26', boot: '#36261b', cape: '#efe4c4', capeTrim: '#2d6cdf',
        eye: '#1b2533', glow: '#63d5ff', glove: '#22314e'
      }
    : {
        skin: '#8a5642', skinDark: '#68392e', hair: '#161017', beard: '#161017',
        cloth: '#7c1628', clothDark: '#2a0f18', accent: '#ffb14a', metal: '#3a3d48',
        leather: '#2a171d', boot: '#1c1116', cape: '#a11a2b', capeTrim: '#ff5748',
        eye: '#ffd66b', glow: '#ff4a4a', glove: '#311219'
      };

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // -------- legs
  const hips = new THREE.Group();
  hips.position.y = 0.98 * S;
  body.add(hips);
  const pelvis = part(capsule(0.20, 0.22, 10), C.clothDark, { scale: 1.06 });
  pelvis.scale.set(1.18, 0.8, 0.82);
  hips.add(pelvis);
  const belt = part(new THREE.CylinderGeometry(0.30, 0.31, 0.11, 12), C.leather, { outline: true });
  belt.scale.z = 0.78;
  belt.position.y = 0.09;
  hips.add(belt);
  const buckle = part(new THREE.BoxGeometry(0.16, 0.15, 0.06), C.metal, { scale: 1.12 });
  buckle.position.set(0, 0.09, 0.25);
  hips.add(buckle);
  if (hero) {
    // gold sash hanging from the belt
    const sash = part(new THREE.BoxGeometry(0.18, 0.62, 0.05), C.accent, { scale: 1.06 });
    sash.position.set(0.17, -0.27, 0.26);
    sash.rotation.z = -0.12;
    hips.add(sash);
  }

  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.17, -0.02, 0);
    hips.add(hip);
    const thigh = part(capsule(0.115, 0.28, 9), side > 0 ? C.clothDark : C.clothDark, { scale: 1.07 });
    thigh.position.y = -0.24;
    thigh.scale.set(1.05, 1, 1.0);
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.47;
    hip.add(knee);
    const kneePad = part(new THREE.SphereGeometry(0.115, 10, 8), hero ? C.accent : C.metal, { scale: 1.09 });
    kneePad.scale.set(1, 1.05, 1.05);
    knee.add(kneePad);
    const shin = part(capsule(0.095, 0.25, 9), hero ? C.leather : C.metal, { scale: 1.07 });
    shin.position.y = -0.22;
    knee.add(shin);
    if (!hero) {
      const greave = part(new THREE.CylinderGeometry(0.12, 0.09, 0.26, 8), C.cloth, { scale: 1.08 });
      greave.position.set(0, -0.22, 0.02);
      knee.add(greave);
    }
    const boot = part(new THREE.BoxGeometry(0.22, 0.17, 0.36), C.boot, { scale: 1.07 });
    boot.position.set(0, -0.46, 0.07);
    knee.add(boot);
    const toe = part(new THREE.BoxGeometry(0.21, 0.10, 0.16), C.metal, { scale: 1.08 });
    toe.position.set(0, -0.48, 0.25);
    knee.add(toe);
    return { hip, knee };
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // -------- torso
  const torso = new THREE.Group();
  torso.position.y = 0.10 * S;
  hips.add(torso);
  const waist = part(capsule(0.235, 0.26, 10), C.cloth, { scale: 1.055 });
  waist.scale.set(1.08, 1, 0.8);
  waist.position.y = 0.20;
  torso.add(waist);
  const chest = part(capsule(0.30, 0.26, 12), hero ? C.cloth : C.clothDark, { scale: 1.045 });
  chest.scale.set(1.12, 1.0, 0.82);
  chest.position.y = 0.54;
  torso.add(chest);
  if (hero) {
    const tunicTrim = part(new THREE.CylinderGeometry(0.365, 0.335, 0.10, 12), C.accent, { scale: 1.07 });
    tunicTrim.scale.z = 0.8;
    tunicTrim.position.y = 0.68;
    torso.add(tunicTrim);
    const chestStripe = part(new THREE.BoxGeometry(0.11, 0.52, 0.06), C.accent, { scale: 1.1 });
    chestStripe.position.set(0, 0.48, 0.245);
    torso.add(chestStripe);
    const emblem = part(new THREE.OctahedronGeometry(0.105, 0), C.glow, { scale: 1.12, mat: toonMat(C.glow, { emissive: C.glow, emissiveIntensity: 0.65 }) });
    emblem.position.set(0, 0.50, 0.29);
    torso.add(emblem);
  } else {
    // heavy chest armor + rib plates
    const plate = part(new THREE.BoxGeometry(0.62, 0.42, 0.15), C.cloth, { scale: 1.055 });
    plate.position.set(0, 0.54, 0.20);
    torso.add(plate);
    const plateTop = part(new THREE.CylinderGeometry(0.40, 0.34, 0.16, 8), C.metal, { scale: 1.07 });
    plateTop.scale.z = 0.82;
    plateTop.position.y = 0.70;
    torso.add(plateTop);
    const chestGlow = part(new THREE.OctahedronGeometry(0.11, 0), C.glow, { scale: 1.14, mat: toonMat(C.glow, { emissive: C.glow, emissiveIntensity: 0.8 }) });
    chestGlow.position.set(0, 0.56, 0.285);
    torso.add(chestGlow);
    for (let i = 0; i < 3; i++) {
      const rib = part(new THREE.BoxGeometry(0.42 - i * 0.04, 0.055, 0.05), C.metal, { scale: 1.1 });
      rib.position.set(0, 0.36 - i * 0.09, 0.235);
      torso.add(rib);
    }
  }

  // tunic skirt / tabard
  const skirt = part(new THREE.CylinderGeometry(0.29, hero ? 0.4 : 0.44, 0.42, 10, 1, true), hero ? C.cloth : C.clothDark, { scale: 1.045, mat: toonMat(hero ? C.cloth : C.clothDark) });
  skirt.material.side = THREE.DoubleSide;
  skirt.position.y = -0.09;
  torso.add(skirt);
  const tabard = part(new THREE.BoxGeometry(0.20, 0.56, 0.045), hero ? C.cape : C.cloth, { scale: 1.07 });
  tabard.position.set(0, -0.18, 0.28);
  torso.add(tabard);
  if (!hero) {
    const skull = part(new THREE.OctahedronGeometry(0.075, 0), C.accent, { scale: 1.14 });
    skull.position.set(0, -0.18, 0.31);
    torso.add(skull);
  }

  // shoulder caps
  for (const side of [-1, 1]) {
    const pad = part(new THREE.SphereGeometry(hero ? 0.185 : 0.235, 12, 10), hero ? C.accent : C.metal, { scale: 1.07 });
    pad.position.set(side * (hero ? 0.39 : 0.45), 0.70, 0);
    pad.scale.set(1.12, 0.86, 1.06);
    torso.add(pad);
    if (!hero) {
      const spike = part(new THREE.ConeGeometry(0.085, 0.30, 6), C.accent, { scale: 1.1 });
      spike.position.set(side * 0.51, 0.86, 0);
      spike.rotation.z = -side * 0.55;
      torso.add(spike);
    }
  }

  // -------- cape (real cloth panel behind the body)
  const capeMat = toonMat(C.cape);
  capeMat.side = THREE.DoubleSide;
  const cape = new THREE.Group();
  cape.position.set(0, 0.74, -0.26);
  torso.add(cape);
  const capeMain = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.35, 0.06), capeMat);
  capeMain.position.y = -0.66;
  capeMain.castShadow = true;
  ink(capeMain, 1.035);
  cape.add(capeMain);
  const capeEdging = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.075), toonMat(C.capeTrim));
  capeEdging.position.set(0, -1.30, 0.01);
  ink(capeEdging, 1.05);
  cape.add(capeEdging);
  const collar = part(new THREE.CylinderGeometry(0.34, 0.40, 0.15, 12, 1, true), hero ? C.cape : C.capeDark || C.cape, { scale: 1.04 });
  collar.material.side = THREE.DoubleSide;
  collar.position.y = 0.79;
  torso.add(collar);
  if (hero) {
    const clasp = part(new THREE.SphereGeometry(0.085, 10, 8), C.accent, { scale: 1.14 });
    clasp.position.set(0, 0.80, 0.26);
    torso.add(clasp);
  }

  // -------- arms
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * (hero ? 0.42 : 0.48), 0.66, 0);
    torso.add(arm);
    const upper = part(capsule(0.105, 0.23, 9), hero ? C.cloth : C.clothDark, { scale: 1.075 });
    upper.position.y = -0.19;
    arm.add(upper);
    if (!hero) {
      const band = part(new THREE.CylinderGeometry(0.12, 0.115, 0.09, 8), C.metal, { scale: 1.09 });
      band.position.y = -0.10;
      arm.add(band);
    }
    const elbow = new THREE.Group();
    elbow.position.y = -0.38;
    arm.add(elbow);
    const fore = part(capsule(0.085, 0.22, 9), hero ? C.skin : C.cloth, { scale: 1.08 });
    fore.position.y = -0.17;
    elbow.add(fore);
    const bracer = part(new THREE.CylinderGeometry(0.105, 0.092, 0.20, 8), hero ? C.leather : C.metal, { scale: 1.09 });
    bracer.position.y = -0.23;
    elbow.add(bracer);
    const hand = new THREE.Group();
    hand.position.y = -0.35;
    elbow.add(hand);
    const palm = part(new THREE.BoxGeometry(0.17, 0.18, 0.15), hero ? C.skin : C.glove, { scale: 1.09 });
    palm.position.y = -0.05;
    hand.add(palm);
    const thumb = part(new THREE.BoxGeometry(0.07, 0.11, 0.07), hero ? C.skin : C.glove, { scale: 1.1 });
    thumb.position.set(-side * 0.09, -0.03, 0.05);
    thumb.rotation.z = side * 0.45;
    hand.add(thumb);
    return { arm, elbow, hand };
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // -------- weapon (original design: hero staff with gold ring, rival jagged war mace)
  const weapon = new THREE.Group();
  armR.hand.add(weapon);
  weapon.position.set(0, -0.08, 0.03);
  if (hero) {
    const shaft = part(new THREE.CylinderGeometry(0.035, 0.045, 2.05, 9), '#6d4a2a', { scale: 1.13 });
    shaft.position.y = 0.52;
    weapon.add(shaft);
    const wrap = part(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 9), C.leather, { scale: 1.12 });
    wrap.position.y = 0.0;
    weapon.add(wrap);
    const ring = part(new THREE.TorusGeometry(0.17, 0.045, 8, 18), C.metal, { scale: 1.1, mat: toonMat(C.metal, { emissive: C.accent, emissiveIntensity: 0.35 }) });
    ring.position.y = 1.58;
    weapon.add(ring);
    const gem = part(new THREE.OctahedronGeometry(0.085, 0), C.glow, { scale: 1.15, mat: toonMat(C.glow, { emissive: C.glow, emissiveIntensity: 0.9 }) });
    gem.position.y = 1.58;
    weapon.add(gem);
    const cap = part(new THREE.ConeGeometry(0.075, 0.2, 8), C.metal, { scale: 1.12 });
    cap.position.y = 1.41;
    weapon.add(cap);
  } else {
    const shaft = part(new THREE.CylinderGeometry(0.045, 0.055, 1.65, 9), C.metal, { scale: 1.12 });
    shaft.position.y = 0.42;
    weapon.add(shaft);
    const grip = part(new THREE.CylinderGeometry(0.065, 0.065, 0.30, 9), C.leather, { scale: 1.11 });
    grip.position.y = 0.0;
    weapon.add(grip);
    const head = part(new THREE.DodecahedronGeometry(0.26, 0), C.metal, { scale: 1.08 });
    head.position.y = 1.28;
    head.scale.set(1.15, 0.95, 1.15);
    weapon.add(head);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = part(new THREE.ConeGeometry(0.075, 0.33, 6), C.accent, { scale: 1.12 });
      spike.position.set(Math.cos(a) * 0.26, 1.28 + Math.sin(a) * 0.10, Math.sin(a) * 0.26);
      spike.rotation.z = -Math.cos(a) * 1.15;
      spike.rotation.x = Math.sin(a) * 1.15;
      weapon.add(spike);
    }
    const core = part(new THREE.OctahedronGeometry(0.11, 0), C.glow, { scale: 1.15, mat: toonMat(C.glow, { emissive: C.glow, emissiveIntensity: 0.9 }) });
    core.position.y = 1.28;
    core.position.z = 0.06;
    weapon.add(core);
  }

  // -------- neck + head
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.80;
  torso.add(headGroup);
  const neck = part(capsule(0.10, 0.10, 8), C.skinDark, { scale: 1.06 });
  neck.position.y = 0.06;
  headGroup.add(neck);
  const skull = part(new THREE.SphereGeometry(0.245, 18, 14), C.skin, { scale: 1.045 });
  skull.position.y = 0.32;
  skull.scale.set(1.0, 1.08, 0.94);
  headGroup.add(skull);
  const jaw = part(new THREE.BoxGeometry(0.34, 0.20, 0.33), C.skin, { scale: 1.055 });
  jaw.position.set(0, 0.20, 0.035);
  headGroup.add(jaw);
  const nose = part(new THREE.ConeGeometry(0.055, 0.15, 6), C.skin, { scale: 1.12 });
  nose.position.set(0, 0.30, 0.255);
  nose.rotation.x = Math.PI / 2;
  headGroup.add(nose);
  for (const side of [-1, 1]) {
    const ear = part(new THREE.SphereGeometry(0.065, 8, 6), C.skinDark, { scale: 1.12 });
    ear.position.set(side * 0.245, 0.30, 0);
    ear.scale.set(0.7, 1.15, 0.8);
    headGroup.add(ear);
    // eyes: white + iris + pupil
    const white = part(new THREE.SphereGeometry(0.062, 10, 8), '#f5f1e8', { scale: 1.04 });
    white.position.set(side * 0.093, 0.345, 0.215);
    white.scale.set(1.1, 0.86, 0.55);
    headGroup.add(white);
    const iris = part(new THREE.SphereGeometry(0.037, 8, 6), C.eye, { scale: 1.06 });
    iris.position.set(side * 0.093, 0.345, 0.243);
    iris.scale.set(1, 1, 0.55);
    headGroup.add(iris);
    if (!hero) {
      const glow = part(new THREE.SphereGeometry(0.017, 6, 5), C.glow, { scale: 1.3, mat: toonMat(C.glow, { emissive: C.glow, emissiveIntensity: 1.2 }) });
      glow.position.set(side * 0.093, 0.345, 0.262);
      headGroup.add(glow);
    }
    // eyebrow
    const brow = part(new THREE.BoxGeometry(0.115, 0.035, 0.045), C.hair, { scale: 1.12 });
    brow.position.set(side * 0.095, 0.425, 0.232);
    brow.rotation.z = hero ? side * 0.12 : -side * 0.26;
    headGroup.add(brow);
  }
  const mouth = part(new THREE.BoxGeometry(0.14, 0.032, 0.04), hero ? '#5b2f26' : '#2a0e12', { scale: 1.12 });
  mouth.position.set(0, 0.195, 0.235);
  headGroup.add(mouth);

  if (hero) {
    // swept hair + beard + headband
    const hairCap = part(new THREE.SphereGeometry(0.263, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), C.hair, { scale: 1.045 });
    hairCap.position.y = 0.36;
    hairCap.rotation.x = -0.12;
    headGroup.add(hairCap);
    for (let i = 0; i < 4; i++) {
      const lock = part(new THREE.BoxGeometry(0.11, 0.24, 0.13), C.hair, { scale: 1.09 });
      lock.position.set(-0.15 + i * 0.1, 0.22, -0.20);
      lock.rotation.x = 0.25;
      lock.rotation.z = (i - 1.5) * 0.12;
      headGroup.add(lock);
    }
    const fringe = part(new THREE.BoxGeometry(0.32, 0.09, 0.10), C.hair, { scale: 1.09 });
    fringe.position.set(0, 0.485, 0.185);
    fringe.rotation.x = 0.28;
    headGroup.add(fringe);
    const band = part(new THREE.TorusGeometry(0.245, 0.032, 7, 20), C.accent, { scale: 1.07 });
    band.position.y = 0.445;
    band.rotation.x = Math.PI / 2 - 0.10;
    headGroup.add(band);
    const bandGem = part(new THREE.OctahedronGeometry(0.055, 0), C.glow, { scale: 1.15, mat: toonMat(C.glow, { emissive: C.glow, emissiveIntensity: 0.8 }) });
    bandGem.position.set(0, 0.455, 0.255);
    headGroup.add(bandGem);
    // full beard built from layered geometry
    const beardMain = part(new THREE.ConeGeometry(0.24, 0.42, 9), C.beard, { scale: 1.05 });
    beardMain.position.set(0, 0.055, 0.115);
    beardMain.rotation.x = 0.18;
    headGroup.add(beardMain);
    const moustache = part(new THREE.BoxGeometry(0.26, 0.07, 0.08), C.beard, { scale: 1.1 });
    moustache.position.set(0, 0.235, 0.245);
    headGroup.add(moustache);
    for (const side of [-1, 1]) {
      const cheek = part(new THREE.BoxGeometry(0.10, 0.24, 0.16), C.beard, { scale: 1.08 });
      cheek.position.set(side * 0.175, 0.16, 0.12);
      cheek.rotation.z = side * 0.14;
      headGroup.add(cheek);
    }
  } else {
    // horned war helm with face guard
    const helm = part(new THREE.SphereGeometry(0.278, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), C.metal, { scale: 1.04 });
    helm.position.y = 0.37;
    headGroup.add(helm);
    const helmRim = part(new THREE.TorusGeometry(0.258, 0.045, 8, 20), C.cloth, { scale: 1.08 });
    helmRim.position.y = 0.42;
    helmRim.rotation.x = Math.PI / 2;
    headGroup.add(helmRim);
    const crest = part(new THREE.BoxGeometry(0.075, 0.22, 0.42), C.accent, { scale: 1.12 });
    crest.position.set(0, 0.60, -0.02);
    headGroup.add(crest);
    const faceGuard = part(new THREE.BoxGeometry(0.10, 0.34, 0.08), C.metal, { scale: 1.12 });
    faceGuard.position.set(0, 0.25, 0.265);
    headGroup.add(faceGuard);
    for (const side of [-1, 1]) {
      const horn = new THREE.Group();
      horn.position.set(side * 0.24, 0.50, 0.02);
      headGroup.add(horn);
      const h1 = part(new THREE.ConeGeometry(0.10, 0.34, 8), '#e6d8bf', { scale: 1.09 });
      h1.position.set(side * 0.10, 0.12, 0);
      h1.rotation.z = -side * 0.65;
      horn.add(h1);
      const h2 = part(new THREE.ConeGeometry(0.07, 0.30, 8), '#e6d8bf', { scale: 1.09 });
      h2.position.set(side * 0.28, 0.31, 0.01);
      h2.rotation.z = -side * 0.22;
      horn.add(h2);
    }
    const mouthGuard = part(new THREE.BoxGeometry(0.30, 0.085, 0.09), C.cloth, { scale: 1.12 });
    mouthGuard.position.set(0, 0.185, 0.24);
    headGroup.add(mouthGuard);
  }

  // chin/body scale
  root.scale.setScalar(S);
  return {
    kind, hero, S, root, body, hips, torso, head: headGroup, cape, collar, weapon,
    armL: armL.arm, armR: armR.arm, elbowL: armL.elbow, elbowR: armR.elbow, handL: armL.hand, handR: armR.hand,
    legL: legL.hip, legR: legR.hip, kneeL: legL.knee, kneeR: legR.knee,
    faceParts: { mouth },
  };
}

// ---------------------------------------------------------------- pose library
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const easeIn = (t) => t * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const pulse = (p, a = 0.12, b = 0.88) => Math.sin(Math.PI * clamp((p - a * 0.25) / (b - a * 0.25), 0, 1));

export const ACTIONS = ['idle', 'ready', 'charge', 'strike', 'block', 'dodge', 'fall', 'victory', 'taunt', 'work', 'cast', 'pour', 'guard'];
export const BATTLE_ACTIONS = ['charge', 'strike', 'block', 'dodge', 'fall', 'victory'];

/**
 * Apply one animation action to a fighter. p is 0..1 inside the beat, t is global seconds.
 * The pose is computed fresh each frame from joint rotations, so every action loops cleanly.
 */
export function poseFighter(m, action, p, t, side) {
  const { root, body, hips, torso, head, cape } = m;
  const S = m.S;
  const yaw0 = side < 0 ? 1.02 : -1.02;
  const baseX = side * 2.15;
  const baseZ = 0.28;

  // joint values that each action edits
  const J = {
    armLx: -0.10, armLy: 0, armLz: -0.16,
    armRx: -0.10, armRy: 0, armRz: 0.16,
    elbLx: -0.24, elbLy: 0, elbLz: 0,
    elbRx: -0.24, elbRy: 0, elbRz: 0,
    hipLx: 0.02, hipLz: 0.04, hipRx: -0.02, hipRz: -0.04,
    kneeLx: 0.06, kneeRx: 0.06,
    torsox: 0.02, torsoy: 0, torsoz: 0,
    headx: 0, heady: 0, headz: 0,
    bodyx: 0, bodyz: 0,
    rootx: 0, rooty: 0, rootz: 0, yaw: yaw0,
    crouch: 0, capex: 0.10,
  };
  const ph = t * 1.7 + (side > 0 ? 1.4 : 0);
  const breathe = Math.sin(ph) * 2.2;
  J.armLx += Math.sin(ph) * 0.035; J.armRx -= Math.sin(ph) * 0.035;
  J.rooty += Math.abs(Math.sin(ph)) * 0.012;

  if (action === 'ready' || action === 'guard') {
    J.crouch = -0.10; J.torsox = -0.10 + Math.sin(ph) * 1.2 * 0.01;
    J.armLx = -0.72; J.elbLx = -1.05; J.armLz = -0.22;
    J.armRx = -0.60; J.elbRx = -0.95; J.armRz = 0.20;
    J.hipLx = -0.22; J.kneeLx = 0.42; J.hipRx = 0.16; J.kneeRx = 0.34;
    J.headx = -0.04;
    if (action === 'guard') { J.armLx = -1.05; J.elbLx = -1.2; J.armRx = -0.95; J.elbRx = -1.1; J.crouch = -0.14; }
  } else if (action === 'charge') {
    const dash = ease(clamp(p / 0.72, 0, 1));
    J.rootx = -side * 1.25 * dash;
    J.rooty = Math.abs(Math.sin(t * 15)) * 0.075;
    J.torsox = -0.34 - 0.10 * dash; J.headx = -0.16;
    const run = Math.sin(t * 15.5);
    J.armLx = -0.9 + run * 0.7; J.elbLx = -0.9;
    J.armRx = -1.55 - run * 0.25; J.elbRx = -0.75; J.armRz = 0.28;
    J.hipLx = -0.35 + run * 0.72; J.kneeLx = 0.55 + Math.max(0, -run) * 0.55;
    J.hipRx = -0.35 - run * 0.72; J.kneeRx = 0.55 + Math.max(0, run) * 0.55;
    J.capex = 0.42 + Math.abs(run) * 0.10;
    if (p > 0.72) {
      const br = ease(clamp((p - 0.72) / 0.28, 0, 1));
      J.rootx = -side * (1.25 + 0.22 * br);
      J.torsox = lerp(-0.44, -0.12, br);
      J.armRx = lerp(-1.8, -2.35, br); // raise weapon for a slam
      J.elbRx = -0.35;
      J.crouch = -0.10 * br;
    }
  } else if (action === 'strike') {
    const wind = clamp(p / 0.34, 0, 1);
    const swing = clamp((p - 0.34) / 0.22, 0, 1);
    const rec = clamp((p - 0.62) / 0.38, 0, 1);
    const sw = easeOut(swing);
    J.rootx = -side * (0.15 + 0.62 * sw) + side * 0.12 * rec;
    J.torsoy = (side < 0 ? 1 : -1) * (0.42 * ease(wind) - 0.82 * sw + 0.18 * rec);
    J.torsox = -0.10 - 0.22 * sw + 0.12 * wind;
    J.armRx = lerp(-0.55, -2.85, ease(wind)) * (1 - sw) + lerp(-2.85, -0.42, sw) * sw;
    J.armRz = lerp(0.22, 0.42, sw) * (1 - rec * 0.5);
    J.elbRx = lerp(-0.95, -0.22, sw);
    J.armLx = -0.85 - 0.5 * sw; J.elbLx = -0.9; J.armLz = -0.28;
    J.hipLx = -0.28 - 0.25 * sw; J.kneeLx = 0.42 + 0.22 * sw;
    J.hipRx = 0.18; J.kneeRx = 0.34;
    J.headx = -0.08 - 0.12 * sw;
    J.crouch = -0.06 - 0.06 * sw;
    J.capex = 0.15 + 0.35 * sw;
  } else if (action === 'block') {
    const hit = Math.exp(-Math.pow((p - 0.42) / 0.12, 2));
    J.crouch = -0.22 - hit * 0.06;
    J.torsox = 0.16 - hit * 0.10;
    J.rootx = side * (0.16 + hit * 0.22);
    J.armLx = -1.38; J.elbLx = -1.55; J.armLz = 0.34;
    J.armRx = -1.28; J.elbRx = -1.62; J.armRz = -0.32;
    J.hipLx = -0.42; J.kneeLx = 0.78; J.hipRx = -0.12; J.kneeRx = 0.62;
    J.headx = 0.12; J.capex = -0.04 + hit * 0.12;
  } else if (action === 'dodge') {
    const q = clamp(p / 0.58, 0, 1);
    const a = Math.sin(Math.PI * q);
    J.rootx = side * (1.05 * a);
    J.rooty = 0.42 * a;
    J.bodyx = side * -0.35 * a; // lean away from the attacker
    J.bodyz = side * 0.25 * a;
    J.torsox = 0.10 * a;
    J.armLx = -0.6 - 0.8 * a; J.armLz = -0.85 * a - 0.16; J.elbLx = -0.7;
    J.armRx = -0.5 - 0.6 * a; J.armRz = 0.85 * a + 0.16; J.elbRx = -0.7;
    J.hipLx = -0.35 - 0.45 * a; J.kneeLx = 0.55 + 0.65 * a;
    J.hipRx = -0.10 - 0.35 * a; J.kneeRx = 0.45 + 0.5 * a;
    J.headx = -0.10 * a; J.capex = 0.2 + 0.55 * a;
  } else if (action === 'fall') {
    const e = ease(clamp(p / 0.52, 0, 1));
    const settle = clamp((p - 0.52) / 0.48, 0, 1);
    const twitch = Math.sin(t * 2.1 + (side > 0 ? 0.7 : 0)) * 0.02 * settle;
    J.bodyx = -1.40 * e - twitch;
    J.rootx = -side * (0.15 + 0.35 * e);
    J.rooty = 0.10 * e;
    J.rootz = side * 0.12 * e;
    J.armLx = lerp(-0.1, -0.35, e); J.armLz = lerp(-0.16, -1.45, e); J.elbLx = -0.35;
    J.armRx = lerp(-0.1, -0.15, e); J.armRz = lerp(0.16, 1.5, e); J.elbRx = -0.30;
    J.hipLx = -0.18 * e; J.kneeLx = 0.28 * e; J.hipRx = 0.15 * e; J.kneeRx = 0.42 * e;
    J.headx = 0.28 * e; J.heady = Math.sin(t * 1.3) * 0.03;
    J.capex = -0.35 * e;
  } else if (action === 'victory') {
    const turn = ease(clamp(p / 0.35, 0, 1));
    J.yaw = lerp(yaw0, side < 0 ? 0.24 : -0.24, turn);
    const jump = Math.abs(Math.sin(t * 5.6));
    J.rooty = 0.05 + jump * 0.20;
    J.rootx = -side * 0.15;
    J.torsox = 0.12 - jump * 0.04;
    J.armLx = -2.88 - Math.sin(t * 5.6 + 0.4) * 0.12; J.armLz = -0.42; J.elbLx = -0.22;
    J.armRx = -2.86 - Math.sin(t * 5.6 + 1.3) * 0.12; J.armRz = 0.42; J.elbRx = -0.18;
    J.headx = -0.22; J.heady = Math.sin(t * 2.2) * 0.15;
    J.hipLx = -0.20; J.kneeLx = 0.25 + jump * 0.15; J.hipRx = 0.20; J.kneeRx = 0.20 + jump * 0.15;
    J.crouch = -0.04 - jump * 0.06;
    J.capex = 0.28 + Math.sin(t * 5.6) * 0.09;
  } else if (action === 'taunt') {
    const laugh = Math.sin(t * 9.2);
    J.torsox = 0.06 + laugh * 0.055;
    J.headx = -0.30 + laugh * 0.09;
    J.heady = Math.sin(t * 2.4) * 0.18;
    J.armLx = -0.8 - 0.35 * Math.max(0, laugh); J.elbLx = -1.55; J.armLz = -0.55;
    J.armRx = -0.68 + Math.sin(t * 4.6) * 0.22; J.elbRx = -0.85; J.armRz = 0.42;
    J.rootx = -side * 0.08;
    J.rooty += Math.abs(laugh) * 0.03;
    J.hipLx = -0.15; J.kneeLx = 0.25; J.hipRx = 0.12; J.kneeRx = 0.22;
    J.crouch = -0.04;
  } else if (action === 'work') {
    const bob = Math.sin(t * 3.8);
    J.crouch = -0.36 + bob * 0.025;
    J.torsox = 0.42 + bob * 0.05;
    J.headx = 0.20;
    J.armLx = -1.15 + bob * 0.28; J.elbLx = -0.85; J.armLz = -0.18;
    J.armRx = -1.05 - bob * 0.28; J.elbRx = -0.78; J.armRz = 0.18;
    J.hipLx = -1.15; J.kneeLx = 1.75; J.hipRx = -0.55; J.kneeRx = 1.45;
    J.yaw = lerp(yaw0, side * 0.30, 0.35);
    J.capex = 0.30;
  } else if (action === 'pour') {
    const sway = Math.sin(t * 4.4);
    J.crouch = -0.22;
    J.torsox = 0.22 + sway * 0.04;
    J.headx = 0.14;
    J.armLx = -1.38 + sway * 0.22; J.elbLx = -0.42; J.armLz = 0.26;
    J.armRx = -1.34 - sway * 0.22; J.elbRx = -0.38; J.armRz = -0.26;
    J.hipLx = -0.55; J.kneeLx = 0.95; J.hipRx = -0.30; J.kneeRx = 0.80;
    J.yaw = lerp(yaw0, side * 0.26, 0.45);
    J.capex = 0.18;
  } else if (action === 'cast') {
    // arms thrust to the sky, chest open, head back
    const sh = Math.sin(t * 3.1);
    const up = clamp(p / 0.28, 0, 1);
    J.yaw = lerp(yaw0, side < 0 ? 0.18 : -0.18, ease(up));
    J.armLx = -2.98 - sh * 0.08; J.armLz = -0.34;
    J.armRx = -2.96 + sh * 0.08; J.armRz = 0.34;
    J.elbLx = -0.14; J.elbRx = -0.12;
    J.torsox = 0.18 - sh * 0.04;
    J.headx = -0.36 + sh * 0.04;
    J.rooty = 0.04 + Math.abs(Math.sin(t * 3.1)) * 0.05;
    J.hipLx = -0.12; J.kneeLx = 0.18; J.hipRx = 0.12; J.kneeRx = 0.16;
    J.crouch = -0.05;
    J.capex = 0.24 + Math.sin(t * 3.1) * 0.10;
  } else {
    // idle / face-off
    J.torsox = 0.02 + Math.sin(ph) * 0.015;
    J.heady = Math.sin(t * 0.8 + (side > 0 ? 0.8 : 0)) * 0.22;
    J.hipLx = -0.08; J.kneeLx = 0.14; J.hipRx = 0.06; J.kneeRx = 0.12;
    J.armLx = -0.10 + Math.sin(ph) * 0.045;
    J.armRx = -0.10 - Math.sin(ph) * 0.045;
    J.capex = 0.12 + Math.sin(t * 1.9) * 0.055;
    J.crouch = -0.015;
  }

  // breathing/wind overlays on cape and torso
  J.capex += Math.sin(t * 2.3 + (side > 0 ? 0.8 : 0)) * 0.045;

  root.position.set(baseX + J.rootx, J.rooty + (side > 0 ? 0.0 : 0.0), baseZ + J.rootz);
  root.rotation.set(0, J.yaw, 0);
  body.rotation.set(J.bodyx, 0, J.bodyz);
  hips.position.y = 0.98 * S + J.crouch;
  torso.rotation.set(J.torsox, J.torsoy, J.torsoz);
  head.rotation.set(J.headx, J.heady, J.headz);
  m.armL.rotation.set(J.armLx, J.armLy, J.armLz);
  m.armR.rotation.set(J.armRx, J.armRy, J.armRz);
  m.elbowL.rotation.set(J.elbLx, J.elbLy, J.elbLz);
  m.elbowR.rotation.set(J.elbRx, J.elbRy, J.elbRz);
  m.legL.rotation.set(J.hipLx, 0, J.hipLz);
  m.legR.rotation.set(J.hipRx, 0, J.hipRz);
  m.kneeL.rotation.set(J.kneeLx, 0, 0);
  m.kneeR.rotation.set(J.kneeRx, 0, 0);
  cape.rotation.x = J.capex;
  cape.rotation.z = Math.sin(t * 1.6 + side) * 0.055;
}

// ---------------------------------------------------------------- the crowd of 450 (3D instanced robed fighters)
export function createCrowd(count = 450) {
  const root = new THREE.Group();
  const robeGeo = new THREE.CylinderGeometry(0.17, 0.37, 1.25, 7, 1);
  const shoulderGeo = new THREE.SphereGeometry(0.255, 8, 6);
  const headGeo = new THREE.SphereGeometry(0.185, 10, 8);
  const hoodGeo = new THREE.ConeGeometry(0.215, 0.36, 8, 1, true);
  const armGeo = new THREE.BoxGeometry(0.11, 0.58, 0.12);
  const mats = {
    robe: toonMat('#7a1628'),
    shoulder: toonMat('#5c0f1c'),
    head: toonMat('#6b2a20'),
    hood: toonMat('#4a0c17'),
    arm: toonMat('#8f1d2f'),
  };
  const inkRobe = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const meshes = {};
  const mkInst = (geo, mat, n, outlineGeo = null) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.frustumCulled = false;
    m.castShadow = false;
    m.receiveShadow = false;
    root.add(m);
    let o = null;
    if (outlineGeo) {
      o = new THREE.InstancedMesh(outlineGeo, inkRobe, n);
      o.frustumCulled = false;
      root.add(o);
    }
    return { m, o };
  };
  meshes.robe = mkInst(robeGeo, mats.robe, count, robeGeo);
  meshes.shoulder = mkInst(shoulderGeo, mats.shoulder, count, null);
  meshes.head = mkInst(headGeo, mats.head, count, headGeo);
  meshes.hood = mkInst(hoodGeo, mats.hood, count, null);
  meshes.armL = mkInst(armGeo, mats.arm, count, null);
  meshes.armR = mkInst(armGeo, mats.arm, count, null);

  // deterministic scatter across the right/back tiered stands
  const info = [];
  let seed = 1839;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 30);
    const col = i % 30;
    const theta = 0.05 + (col / 29) * 2.18 + (rand() - 0.5) * 0.035 + (row % 2) * 0.05;
    const radius = 6.55 + row * 0.495 + (rand() - 0.5) * 0.16;
    const x = Math.cos(theta) * radius;
    const z = -Math.sin(theta) * radius;
    const y = 0.30 + row * 0.355;
    const scale = 0.92 + row * 0.012 + rand() * 0.08;
    const yaw = Math.atan2(-x, -z) + (rand() - 0.5) * 0.25;
    info.push({
      x, y, z, scale, yaw,
      phase: rand() * Math.PI * 2,
      delay: rand() * 0.30 + (row / 15) * 0.12,
      tone: rand(),
      horn: rand() > 0.78 ? 1 : 0,
      lean: (rand() - 0.5) * 0.12,
    });
  }
  const dummy = new THREE.Object3D();
  const tmpQ = new THREE.Quaternion();
  const tmpE = new THREE.Euler();
  const tmpV = new THREE.Vector3();
  const col = new THREE.Color();
  const palette = ['#7a1628', '#64101e', '#92202f', '#55101d', '#811a28'];
  for (const k of ['robe', 'shoulder', 'hood', 'armL', 'armR']) {
    for (let i = 0; i < count; i++) {
      const c = palette[Math.floor(info[i].tone * palette.length) % palette.length];
      col.set(k === 'hood' ? '#3f0a14' : c);
      meshes[k].m.setColorAt(i, col);
    }
    meshes[k].m.instanceColor.needsUpdate = true;
  }

  function update(t, action, p, side) {
    const fallP = action === 'fall' ? p : 0;
    const cheerAmt = ['taunt', 'cast', 'strike', 'charge'].includes(action) ? 1 : action === 'victory' ? 0.7 : action === 'dodge' ? 0.35 : 0.25;
    const chargeShift = action === 'charge' ? -side * 0.45 * ease(clamp(p / 0.72, 0, 1)) : 0;
    for (let i = 0; i < count; i++) {
      const d = info[i];
      let tilt = 0, drop = 0, fallE = 0;
      if (fallP > 0) {
        const local = clamp((fallP - d.delay * 0.85) / 0.42, 0, 1);
        fallE = ease(local);
        tilt = 1.32 * fallE;
        drop = 0.06 * fallE;
      }
      const hop = Math.abs(Math.sin(t * 6.4 + d.phase)) * 0.13 * cheerAmt * (1 - fallE);
      const sway = Math.sin(t * 2.7 + d.phase) * 0.08 * (0.5 + cheerAmt * 0.6) * (1 - fallE);
      const x = d.x + chargeShift * (0.35 + 0.65 * (1 - d.scale)) + sway * 0.3;
      const z = d.z;
      const y = d.y + hop - drop;
      // body
      tmpE.set(tilt * -1.05 + Math.sin(t * 2.0 + d.phase) * 0.02, d.yaw, d.lean + tilt * 0.35);
      tmpQ.setFromEuler(tmpE);
      dummy.position.set(x, y + 0.66 * d.scale, z);
      dummy.quaternion.copy(tmpQ);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      meshes.robe.m.setMatrixAt(i, dummy.matrix);
      if (meshes.robe.o) {
        // inverted hull: slightly bigger around the same origin
        tmpV.copy(dummy.position);
        const s = d.scale * 1.07;
        dummy.scale.set(s, s * 1.02, s);
        dummy.updateMatrix();
        meshes.robe.o.setMatrixAt(i, dummy.matrix);
      }
      // shoulders
      dummy.position.set(x, y + 1.12 * d.scale, z);
      dummy.quaternion.copy(tmpQ);
      dummy.scale.set(d.scale * 1.0, d.scale * 1.0, d.scale * 1.0);
      dummy.updateMatrix();
      meshes.shoulder.m.setMatrixAt(i, dummy.matrix);
      // head
      dummy.position.set(x, y + 1.48 * d.scale, z + 0.02);
      dummy.quaternion.copy(tmpQ);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      meshes.head.m.setMatrixAt(i, dummy.matrix);
      if (meshes.head.o) {
        dummy.scale.setScalar(d.scale * 1.075);
        dummy.updateMatrix();
        meshes.head.o.setMatrixAt(i, dummy.matrix);
      }
      // hood
      dummy.position.set(x, y + 1.57 * d.scale, z - 0.01);
      dummy.quaternion.copy(tmpQ);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      meshes.hood.m.setMatrixAt(i, dummy.matrix);
      // arms: raise on cheer, splay on fall
      const raise = (0.25 + 0.75 * cheerAmt) * (1 - fallE);
      const wave = Math.sin(t * 7.8 + d.phase) * 0.35 * cheerAmt * (1 - fallE);
      const armLx = Math.cos(d.yaw) * 0; // keep local; built below with local offsets
      // left arm local offset from body center
      const lx = -0.34 * d.scale, rx = 0.34 * d.scale;
      const armAngleL = (fallE > 0.02 ? fallE * 1.2 : 0) + raise * 2.55 + wave;
      const armAngleR = (fallE > 0.02 ? fallE * 1.2 : 0) + raise * 2.55 - wave;
      // left arm: shoulder centre + local rotated offset (local x -> world via yaw)
      const c = Math.cos(d.yaw), s = Math.sin(d.yaw);
      const placeArm = (mesh, localX, angle) => {
        const upY = 0.62;
        const offY = (1 - Math.cos(angle)) * 0.30 + 0.08;
        const offZ = Math.sin(angle) * 0.0 + Math.sin(angle) * 0.16;
        const wx = x + (localX * c + offZ * s) * d.scale;
        const wz = z + (-localX * s + offZ * c) * d.scale;
        dummy.position.set(wx, y + (1.28 + upY * 0.35) * d.scale + offY * d.scale - fallE * 0.1, wz);
        tmpE.set(-angle, d.yaw, (localX < 0 ? -1 : 1) * (0.22 + 0.35 * (1 - raise) * 0), 'YXZ');
        tmpQ.setFromEuler(tmpE);
        dummy.quaternion.copy(tmpQ);
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      };
      placeArm(meshes.armL.m, lx, armAngleL);
      placeArm(meshes.armR.m, rx, armAngleR);
    }
    for (const k of ['robe', 'shoulder', 'head', 'hood', 'armL', 'armR']) {
      meshes[k].m.instanceMatrix.needsUpdate = true;
      if (meshes[k].o) meshes[k].o.instanceMatrix.needsUpdate = true;
    }
  }
  return { root, update, count, meshes };
}
