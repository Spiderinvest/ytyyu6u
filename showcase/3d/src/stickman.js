// stickman.js — Sticky, the Sticklabs hero, rebuilt as one real 3D body.
//
// The 2D cut draws him with a marker. This file keeps that drawing and gives it clay thickness: round
// capsule limbs, a small round head, two triangular cat ears, two eyes, a cat mouth and a tail. Nothing
// here is a picture of a stickman — every part is geometry with a pivot, so a skeleton can stand, walk,
// turn, wave, fall over and look up.
//
// The rig, from the floor up:
//   root (x, y, z)  →  turn (heading)  →  fall (topples around the feet)  →  body (lean, squash)
//     hips → legs (hip → knee → foot)
//     torso → shoulders (shoulder → elbow → hand), neck → head (face, ears, tail)
//
// A pose is one plain object of numbers and two words (mouth, eyes). pose() applies it. Nothing in this
// file knows about time, cameras or the story, so another channel can reuse it with its own numbers.

import * as THREE from 'three';

const DIMS = {
  hipY: 0.92,
  shoulderY: 1.47,
  neckY: 1.53,
  headR: 0.215,
  thigh: 0.45,
  shin: 0.40,
  upperArm: 0.30,
  foreArm: 0.29,
  legR: 0.083,
  armR: 0.068,
  hipGap: 0.098,
  shoulderGap: 0.128,
};

// Every pose a person can set. Missing keys fall back to this, so a pose can be three numbers.
export const REST = {
  x: 0, y: 0, z: 0,
  ry: 0,
  fall: 0, tilt: 0,
  lean: 0, squash: 0,
  armL: 0.12, armR: 0.12,     // swing, positive = forward
  armLz: 0.20, armRz: 0.20,   // raise, positive = out to the side
  elbowL: 0.10, elbowR: 0.10,
  legL: 0, legR: 0,
  kneeL: 0.05, kneeR: 0.05,
  footL: 0, footR: 0,
  headPitch: 0, headYaw: 0, headRoll: 0,
  tailYaw: 0, tailPitch: 0.15,
  blink: 0,
  mouth: 'smile',
  eyes: 'normal',
};

const MOUTHS = ['smile', 'flat', 'open', 'sad', 'chew'];

// A hand-pressed surface: displace each vertex along itself by a slow noise, so a limb is clay rather
// than a perfect tube. Small numbers only - it must read as one marker line, not as a lumpy worm.
function clay(geo, amp) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 7.3 + y * 4.1) * Math.cos(z * 5.7 - y * 3.3) + 0.5 * Math.sin(x * 13.1 + z * 9.7);
    const d = 1 + n * amp;
    pos.setXYZ(i, x * d, y * d, z * d);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function buildStickman(opts = {}) {
  const o = {
    height: 1.8, ink: '#191811', edge: '#0f0e09', paper: '#fdf7e9', inner: '#efcdab', outline: true,
    ...opts,
  };
  const S = o.height / 1.8;                 // the dimensions below are written for a 1.8 m figure
  const D = Object.fromEntries(Object.entries(DIMS).map(([k, v]) => [k, k.endsWith('R') || k === 'headR' ? v * S : v * S]));

  const ink = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.ink), roughness: 0.66, metalness: 0 });
  const edge = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.edge), side: THREE.BackSide });
  const paper = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.paper), roughness: 0.5, metalness: 0 });
  const inner = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.inner), roughness: 0.7, metalness: 0 });

  const cast = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  // a limb between two joints: a clay capsule that hangs from y = 0 down to y = -len
  function tube(r, len, mat = ink) {
    const g = new THREE.CapsuleGeometry(r, Math.max(0.002, len - 2 * r), 6, 16);
    clay(g, 0.028);
    g.translate(0, -len / 2, 0);
    const m = cast(new THREE.Mesh(g, mat));
    if (o.outline) {
      const og = g.clone();
      og.scale(1.05, 1.005, 1.05);
      const shell = new THREE.Mesh(og, edge);
      m.add(shell);
    }
    return m;
  }
  function ball(r, mat = ink, seg = 18) {
    const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7));
    clay(g, 0.03);
    return cast(new THREE.Mesh(g, mat));
  }
  const joint = (parent, x, y, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const root = new THREE.Group();          // floor position
  const turn = new THREE.Group();          // heading
  const fall = new THREE.Group();          // topples around the feet
  root.add(turn); turn.add(fall);
  const body = new THREE.Group();          // lean and squash, still around the feet
  fall.add(body);

  // ---- torso: one thick capsule from the hips to the shoulders, wider at the top like a toy
  const hips = joint(body, 0, D.hipY, 0);
  // the torso hangs from the shoulders down to the hips (tube() always grows downwards from its pivot)
  const torso = tube(D.armR * 1.45, D.shoulderY - D.hipY + 0.22, ink);
  torso.scale.set(1.0, 1.0, 0.86);
  torso.position.y = D.shoulderY + 0.10;
  body.add(torso);
  const chest = ball(D.armR * 1.55, ink);
  chest.position.set(0, D.shoulderY + 0.01, 0); chest.scale.set(1.2, 0.7, 0.92);
  body.add(chest);

  // ---- legs
  const leg = (side) => {
    const hip = joint(body, side * D.hipGap, D.hipY, 0);
    hip.add(tube(D.legR, D.thigh));
    const knee = joint(hip, 0, -D.thigh, 0);
    knee.add(tube(D.legR * 0.92, D.shin));
    const ankle = joint(knee, 0, -D.shin, 0);
    const foot = ball(D.legR * 1.15, ink);
    foot.scale.set(0.9, 0.72, 1.55);
    foot.position.set(0, 0, 0.045);
    ankle.add(foot);
    return { hip, knee, ankle, foot };
  };
  const legL = leg(-1), legR = leg(1);

  // ---- arms
  const arm = (side) => {
    const shoulder = joint(body, side * D.shoulderGap, D.shoulderY - 0.03, 0);
    shoulder.add(tube(D.armR, D.upperArm));
    const elbow = joint(shoulder, 0, -D.upperArm, 0);
    elbow.add(tube(D.armR * 0.92, D.foreArm));
    const wrist = joint(elbow, 0, -D.foreArm, 0);
    const hand = ball(D.armR * 1.28, ink, 14);
    hand.scale.set(1, 1.1, 1);
    wrist.add(hand);
    return { shoulder, elbow, wrist, hand };
  };
  const armL = arm(-1), armR = arm(1);

  // ---- tail: three tapering segments off the back of the hips, so the silhouette says "cat"
  const tailBase = joint(body, 0, D.hipY + 0.02, -0.09);
  const seg = (parent, r, len, z) => {
    const m = tube(r, len);
    m.rotation.x = Math.PI / 2;             // the segment leaves the joint backwards, not downwards
    parent.add(m);
    return joint(parent, 0, 0, z);
  };
  const tail1 = seg(tailBase, D.legR * 0.62, 0.20, -0.20);
  const tail2 = seg(tail1, D.legR * 0.48, 0.18, -0.18);
  const tail3 = seg(tail2, D.legR * 0.34, 0.16, -0.16);

  // ---- head: a small round head with a cat face, on a short neck
  // a short thick neck, so a head tipped up never shows daylight between the chin and the chest
  const neck = joint(body, 0, D.neckY, 0);
  const neckTube = tube(D.armR * 0.86, 0.30, ink);
  neckTube.rotation.x = Math.PI;
  neckTube.position.y = D.neckY - 0.06;
  body.add(neckTube);
  const head = joint(neck, 0, 0, 0);
  const skull = ball(D.headR, ink, 24);
  skull.position.y = D.headR + 0.02;
  skull.scale.set(1, 0.98, 0.96);
  head.add(skull);

  const face = new THREE.Group();
  face.position.y = D.headR + 0.02;
  head.add(face);
  const R = D.headR;

  // ears: two triangles on the top of the head, with a warm inside, so the head reads as a cat's
  const earGeo = new THREE.ConeGeometry(R * 0.40, R * 0.86, 4, 1);
  for (const side of [-1, 1]) {
    const ear = cast(new THREE.Mesh(clay(earGeo.clone(), 0.02), ink));
    ear.position.set(side * R * 0.48, R * 0.98, -R * 0.02);
    ear.rotation.set(-0.08, Math.PI / 4, side * 0.26);
    face.add(ear);
    const inGeo = new THREE.ConeGeometry(R * 0.21, R * 0.46, 4, 1);
    const earIn = new THREE.Mesh(inGeo, inner);
    earIn.position.set(side * R * 0.50, R * 0.99, R * 0.06);
    earIn.rotation.set(-0.08, Math.PI / 4, side * 0.26);
    face.add(earIn);
  }

  // eyes: paper-white, with the pupil sitting a little proud of the white, so a close shot has depth
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * R * 0.40, R * 0.22, R * 0.80);
    const white = ball(R * 0.30, paper, 16);
    white.scale.set(1, 1.12, 0.55);
    white.castShadow = false;
    eye.add(white);
    const pupil = ball(R * 0.135, ink, 12);
    pupil.position.set(side * R * 0.03, 0, R * 0.13);
    pupil.scale.set(1, 1.15, 0.5);
    pupil.castShadow = false;
    eye.add(pupil);
    eye.userData.pupil = pupil;
    eye.rotation.y = side * 0.22;
    face.add(eye);
    eyes.push(eye);
  }

  // nose: a small warm triangle, then a cat mouth under it
  // the whole muzzle sits a little proud of the skull, so a mouth is never swallowed by the head
  const nose = new THREE.Mesh(new THREE.ConeGeometry(R * 0.12, R * 0.17, 3), inner);
  nose.position.set(0, R * 0.02, R * 1.00);
  nose.rotation.set(Math.PI, 0, Math.PI);
  face.add(nose);

  const mouths = {};
  const arc = (radius, tubeR, from, to) => {
    const g = new THREE.TorusGeometry(radius, tubeR, 6, 14, to - from);
    g.rotateZ(from);
    return new THREE.Mesh(g, paper);
  };
  {
    const g = new THREE.Group();
    for (const side of [-1, 1]) {
      const a = arc(R * 0.20, R * 0.033, Math.PI, Math.PI * 2);   // a half ring opening upward
      a.position.set(side * R * 0.20, R * -0.10, R * 1.01);
      a.rotation.z = Math.PI;
      g.add(a);
    }
    g.userData.kind = 'smile';
    mouths.smile = g;
  }
  {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(R * 0.42, R * 0.05, R * 0.06), paper);
    m.position.set(0, R * -0.16, R * 1.01);
    g.add(m);
    g.userData.kind = 'flat';
    mouths.flat = g;
  }
  {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.15, R * 0.035, 6, 16), paper);
    ring.position.set(0, R * -0.17, R * 1.01);
    ring.scale.set(1, 1.2, 1);
    g.add(ring);
    g.userData.kind = 'open';
    mouths.open = g;
  }
  {
    const g = new THREE.Group();
    for (const side of [-1, 1]) {
      const a = arc(R * 0.20, R * 0.033, Math.PI, Math.PI * 2);
      a.position.set(side * R * 0.20, R * -0.26, R * 1.01);
      g.add(a);
    }
    g.userData.kind = 'sad';
    mouths.sad = g;
  }
  {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.13, R * 0.045, 6, 14), paper);
    ring.position.set(R * 0.02, R * -0.17, R * 1.01);
    g.add(ring);
    g.userData.kind = 'chew';
    mouths.chew = g;
  }
  for (const k of MOUTHS) face.add(mouths[k]);

  // whiskers: two per cheek, thin, paper coloured, so a black head still reads as a cat's face
  for (const side of [-1, 1]) {
    for (const [i, tilt] of [[0, 0.10], [1, -0.14]].entries()) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(R * 0.52, R * 0.028, R * 0.028), paper);
      w.position.set(side * R * 0.74, R * (-0.06 + tilt * 0.9) + (i ? R * 0.11 : 0), R * 0.86);
      w.rotation.z = side * (i ? -0.16 : 0.06);
      face.add(w);
    }
  }

  const model = {
    root, turn, fall, body, hips, chest,
    legL, legR, armL, armR, tail: [tailBase, tail1, tail2, tail3],
    neck, head, face, mouths, eyes, skull,
    dims: D, opts: o, jitterSeed: Math.random() * 100,
  };

  root.userData.stickman = model;
  setFace(model, REST.mouth, REST.eyes, 0);
  pose(model, REST);
  return model;
}

// mouth and eyes: one word each, so a pose stays a plain object
export function setFace(model, mouth = 'smile', eyes = 'normal', blink = 0) {
  for (const k of MOUTHS) if (model.mouths[k]) model.mouths[k].visible = k === mouth;
  for (const e of model.eyes) {
    e.visible = eyes !== 'closed';
    e.scale.set(1, 1 - Math.min(0.92, blink), 1);
    const pupil = e.userData.pupil;
    if (pupil) pupil.scale.set(eyes === 'wide' ? 0.8 : 1, eyes === 'wide' ? 0.9 : 1.15, 0.5);
    e.userData.pupil.position.y = eyes === 'up' ? 0.016 : eyes === 'down' ? -0.016 : 0;
  }
}

// apply one pose. Every field is optional; anything left out keeps its REST value.
export function pose(model, p = {}) {
  const q = { ...REST, ...p };
  const D = model.dims;
  model.root.position.set(q.x, q.y, q.z);
  model.turn.rotation.y = q.ry;
  model.fall.rotation.set(q.fall, 0, q.tilt);
  model.body.rotation.x = q.lean;
  model.body.scale.set(1 + q.squash * 0.5, 1 - q.squash, 1 + q.squash * 0.5);

  // arms: positive swing is forward (+Z, the way he faces), positive raise is out to the side
  model.armL.shoulder.rotation.set(-q.armL, 0, -q.armLz);
  model.armR.shoulder.rotation.set(-q.armR, 0, q.armRz);
  model.armL.elbow.rotation.x = -q.elbowL;
  model.armR.elbow.rotation.x = -q.elbowR;
  model.legL.hip.rotation.x = q.legL;
  model.legR.hip.rotation.x = q.legR;
  model.legL.knee.rotation.x = q.kneeL;
  model.legR.knee.rotation.x = q.kneeR;
  model.legL.ankle.rotation.x = q.footL;
  model.legR.ankle.rotation.x = q.footR;

  model.neck.rotation.set(q.headPitch, q.headYaw, q.headRoll);
  model.tail[1].rotation.set(q.tailPitch * 0.5, q.tailYaw, 0);
  model.tail[2].rotation.set(q.tailPitch, q.tailYaw * 0.8, 0);
  model.tail[3].rotation.set(q.tailPitch * 0.8, q.tailYaw * 0.6, 0);

  setFace(model, q.mouth, q.eyes, q.blink);
  return model;
}

// the world position of a hand, so a prop can be held instead of parented (no reparenting = no popping)
export function handWorld(model, side = 'R', out = new THREE.Vector3()) {
  return model[`arm${side}`].hand.getWorldPosition(out);
}
