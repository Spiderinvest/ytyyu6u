// studio.js — the one set: a white studio room, one warm lamp, a tall box with the biscuit tin on it,
// and a small crate. Nothing is fetched: every texture is made in code or is not there at all.

import * as THREE from 'three';
import { WORLD } from './config.js';

export const STAGE = {
  pedestal: { x: 1.55, z: -0.60, w: 0.92, h: 2.35, d: 0.92 },
  tin: { y: 2.35, z: -0.26, r: 0.30, h: 0.34 },
  crate: { x: -1.35, y: 0, z: 0.75, w: 0.76, pushedX: 1.55, pushedZ: 0.30 },
  lamp: { x: -0.78, y: 0, z: -0.55 },
};

function woodTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const x = cv.getContext('2d');
  x.fillStyle = '#d8b483'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 320; i++) {
    x.strokeStyle = `rgba(${110 + Math.random() * 40}, ${72 + Math.random() * 30}, ${30 + Math.random() * 20}, ${0.05 + Math.random() * 0.12})`;
    x.lineWidth = 1 + Math.random() * 2;
    const y = Math.random() * 256;
    x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(80, y + 6, 170, y - 6, 256, y + 2); x.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.4, 1.4);
  return t;
}

export function buildStudio(scene, opts = {}) {
  const studio = new THREE.Color(opts.studio ?? WORLD.studio);
  const paper = new THREE.Color(opts.paper ?? WORLD.paper);

  scene.background = studio.clone();
  scene.fog = new THREE.Fog(studio.clone(), 14, 46);

  // ---- room: a floor that receives the lamp's shadow, and a back wall, both white
  const floorMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#ffffff'), roughness: 0.95, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // the back wall is an unlit white card: a studio backdrop is lit separately from the floor, and it
  // keeps the top of a vertical frame clean white instead of lamp-grey
  const wallMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#f9f7f2') });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), wallMat);
  wall.position.set(0, 8, -4.2);
  wall.receiveShadow = true;
  scene.add(wall);

  // no swept seam: a lit curve between two white surfaces reads as a grey band across the frame.
  // The wall is a plain white card and the floor is lit, which is how a real paper backdrop looks.

  // ---- light: soft white room light, plus one warm lamp that is actually in the shot and casts
  //      the long shadow on the floor. This is the whole lighting design.
  const hemi = new THREE.HemisphereLight(new THREE.Color('#ffffff'), new THREE.Color('#f6f2ea'), 1.15);
  scene.add(hemi);
  scene.add(new THREE.AmbientLight(new THREE.Color('#ffffff'), 0.18));

  const fill = new THREE.DirectionalLight(new THREE.Color('#f7f9ff'), 0.72);
  fill.position.set(-4, 5, 6);
  scene.add(fill);

  const lampSpot = new THREE.SpotLight(new THREE.Color(opts.lamp ?? WORLD.lamp), 95, 24, 0.82, 0.62, 1.5);
  lampSpot.position.set(STAGE.lamp.x, 2.62, STAGE.lamp.z);
  lampSpot.target.position.set(0.9, 0, 0.1);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(1024, 1024);
  lampSpot.shadow.bias = -0.0006;
  lampSpot.shadow.normalBias = 0.02;
  lampSpot.shadow.camera.near = 0.4;
  lampSpot.shadow.camera.far = 16;
  scene.add(lampSpot, lampSpot.target);

  const glow = new THREE.PointLight(new THREE.Color(opts.lamp ?? WORLD.lamp), 4, 5, 2);
  glow.position.set(STAGE.lamp.x, 2.62, STAGE.lamp.z);
  scene.add(glow);

  // ---- the lamp itself: a round base, a thin pole, a cone shade that opens downwards
  const lamp = new THREE.Group();
  lamp.position.set(STAGE.lamp.x, 0, STAGE.lamp.z);
  const metal = new THREE.MeshStandardMaterial({ color: new THREE.Color('#2b2a24'), roughness: 0.5, metalness: 0.15 });
  const cream = new THREE.MeshStandardMaterial({ color: new THREE.Color('#f4e6cc'), roughness: 0.75, metalness: 0 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.07, 24), metal);
  base.position.y = 0.035; base.castShadow = true; base.receiveShadow = true;
  lamp.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.3, 12), metal);
  pole.position.y = 1.15; pole.castShadow = true;
  lamp.add(pole);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.5, 10), metal);
  arm.position.set(0.2, 2.5, 0); arm.rotation.z = -Math.PI / 2.6;
  lamp.add(arm);

  const shadePivot = new THREE.Group();
  shadePivot.position.set(0.41, 2.62, 0);
  shadePivot.rotation.z = -0.85;
  lamp.add(shadePivot);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.44, 30, 1, false), cream);
  shade.position.y = -0.1; shade.castShadow = true;
  shade.material.side = THREE.DoubleSide;
  shadePivot.add(shade);

  const shadeRim = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.024, 8, 30), metal);
  shadeRim.position.y = -0.31; shadeRim.rotation.x = Math.PI / 2;
  shadePivot.add(shadeRim);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 16, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a6') }),
  );
  bulb.position.y = -0.16;
  shadePivot.add(bulb);
  scene.add(lamp);

  // ---- the tall box the biscuit sits on
  const pedestalMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#efe7d6'), roughness: 0.85 });
  const ped = new THREE.Group();
  ped.position.set(STAGE.pedestal.x, 0, STAGE.pedestal.z);
  const pw = STAGE.pedestal.w, ph = STAGE.pedestal.h, pd = STAGE.pedestal.d;
  const pbox = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), pedestalMat);
  pbox.position.y = ph / 2; pbox.castShadow = true; pbox.receiveShadow = true;
  ped.add(pbox);
  // a lip around the top, so the tin has a place to sit and the box reads as a made object
  const lip = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.07, 0.07, pd + 0.07), new THREE.MeshStandardMaterial({ color: new THREE.Color('#e4dac5'), roughness: 0.8 }));
  lip.position.y = ph - 0.03; lip.castShadow = true; lip.receiveShadow = true;
  ped.add(lip);
  scene.add(ped);
  ped.userData.kind = 'pedestal';

  // ---- the biscuit tin on top of the box
  const tin = new THREE.Group();
  tin.position.set(STAGE.pedestal.x, STAGE.tin.y, STAGE.tin.z);
  const tinBody = new THREE.Mesh(
    new THREE.CylinderGeometry(STAGE.tin.r, STAGE.tin.r * 0.96, STAGE.tin.h, 30),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#e8b464'), roughness: 0.45, metalness: 0.1 }),
  );
  tinBody.position.y = STAGE.tin.h / 2;
  tinBody.castShadow = true; tinBody.receiveShadow = true;
  tin.add(tinBody);
  const tinLid = new THREE.Mesh(
    new THREE.CylinderGeometry(STAGE.tin.r * 1.04, STAGE.tin.r * 1.04, 0.06, 30),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#c98a3e'), roughness: 0.4, metalness: 0.15 }),
  );
  tinLid.position.y = STAGE.tin.h + 0.01;
  tinLid.castShadow = true;
  tin.add(tinLid);
  const tinKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshStandardMaterial({ color: new THREE.Color('#c98a3e'), roughness: 0.4 }));
  tinKnob.position.y = STAGE.tin.h + 0.08;
  tinKnob.castShadow = true;
  tin.add(tinKnob);
  scene.add(tin);

  // ---- the small crate he stands on: planks, so it catches the lamp with some texture
  const crate = new THREE.Group();
  crate.position.set(STAGE.crate.x, 0, STAGE.crate.z);
  const wood = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.9 });
  const cw = STAGE.crate.w;
  const cbox = new THREE.Mesh(new THREE.BoxGeometry(cw, cw, cw), wood);
  cbox.position.y = cw / 2; cbox.castShadow = true; cbox.receiveShadow = true;
  crate.add(cbox);
  const frameMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#b98d5c'), roughness: 0.85 });
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, cw + 0.01, 0.06), frameMat);
    post.position.set((sx * cw) / 2, cw / 2, (sz * cw) / 2);
    post.castShadow = true;
    crate.add(post);
  }
  scene.add(crate);

  // ---- a chalk line on the floor where the crate starts, a small marker-world prop that is only
  //      there so the room is not empty
  const tape = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.86),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#f3dd9a'), roughness: 1 }),
  );
  tape.rotation.x = -Math.PI / 2;
  tape.position.set(STAGE.crate.x, 0.004, STAGE.crate.z);
  tape.receiveShadow = true;
  scene.add(tape);

  return {
    floor, wall, lamp, lampSpot, tin, tinBody, tinLid, crate, pedestal: ped, tape,
    hemi, fill, glow,
  };
}

// A soft blob under the feet on top of the real shadow. The lamp's shadow is the truth; this only keeps
// the contact dark when the lamp is far away, which is what a real studio photographer does too.
export function contactShadow(scene) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const x = cv.getContext('2d');
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(40,32,20,0.55)');
  g.addColorStop(0.5, 'rgba(40,32,20,0.22)');
  g.addColorStop(1, 'rgba(40,32,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color('#000000'), transparent: true, depthWrite: false, opacity: 0.7 }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.006;
  scene.add(m);
  return m;
}
