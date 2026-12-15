// heroes.js — the one place a channel's character is registered.
//
// The playable page, the film and the renderer all ask for a hero by name here. A new channel does not
// copy this folder: it writes one new file next to this one that exports three things —
//
//   build(opts)   returns a three.js Group with named joints, added to the scene by stage.js
//   pose(model, p)  applies one plain-object pose to those joints
//   PROP (optional) how the channel's prop attaches to a hand
//
// and registers it below with its own ink colour. Everything else (the studio lights, the cameras, the
// render path, the page) is shared, which is why the channels stay one family without being copies.

import { buildStickman, pose as poseStickman } from './stickman.js';
import { WORLD } from './config.js';

export const HEROES = {
  sticky: {
    channel: 'Sticklabs',
    look: 'Marker World',
    build: (o = {}) => buildStickman({ height: 1.8, ink: WORLD.ink, edge: WORLD.edge, paper: WORLD.paper, ...o }),
    pose: poseStickman,
    height: 2.05,
  },
};

export function getHero(name = 'sticky') {
  const h = HEROES[name];
  if (!h) throw new Error(`no hero "${name}" in heroes.js (have: ${Object.keys(HEROES).join(', ')})`);
  return h;
}
