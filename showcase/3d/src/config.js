// config.js — the knobs of Sticklabs Marker World.
//
// Every number a person would want to change lives here, so the model, the set and the render all read
// one file. Open this page in a browser and you are looking at exactly what the mp4 renders.

export const WORLD = {
  // How fast the little film runs. 1 is the cut we shipped; 0.8 is a calmer one, 1.15 a busier one.
  // The playable page reads this too, so the buttons wobble at the same speed as the clip.
  speed: 1.0,

  // The stop-motion feel. The body is sampled 14 times a second and held between samples, then mixed
  // back toward the smooth motion, so the hand shows but the motion still reads. 0 = smooth computer
  // animation, 1 = full 14 fps stop motion.
  stopMotionFps: 14,
  stopMotion: 0.62,

  // A hair of unevenness on every joint and on the camera. This is what makes two takes different.
  jitter: 1.0,

  // Marker black, the slightly lighter bleed around it, paper white, warm lamp.
  ink: '#191811',
  edge: '#3d3a30',
  paper: '#fdf7e9',
  studio: '#fbf9f4',
  lamp: '#ffb877',
  biscuit: '#d99a4e',

  // Format of the rendered file.
  width: 1080,
  height: 1920,
  fps: 30,
};
