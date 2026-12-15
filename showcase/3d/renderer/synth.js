// synth.js — the little music bed for a rendered short. No audio files: every note is made with
// WebAudio oscillators and scheduled once, then recorded into the same file as the 3D picture.
//
// An AudioContext must be opened inside the click that starts a render (phone browsers block it
// otherwise), so the app calls openAudio() first and startBed() once the recorder is ready.

export function openAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    const ac = new AC();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  } catch {
    return null;
  }
}

const SPECS = {
  sticklabs: { wave: 'triangle', root: 261.63, notes: [0, 4, 7, 12, 7, 4, 0, 7], step: 0.3, vol: 0.19, kick: 0.6, kickVol: 0.2, hat: false },
  blitz: { wave: 'sawtooth', root: 110, notes: [0, 0, 7, 0, 3, 5, 7, 10], step: 0.1875, vol: 0.1, kick: 0.375, kickVol: 0.25, hat: true },
  blitzlabs: { wave: 'square', root: 196, notes: [0, 7, 12, 16, 12, 7, 14, 7], step: 0.25, vol: 0.075, kick: 0.5, kickVol: 0.19, hat: false },
  historycaps: { wave: 'sine', root: 130.81, notes: [0, 7, 12, 7, 5, 7, 0, 7], step: 0.5, vol: 0.22, kick: 1.0, kickVol: 0.1, fifth: true },
  weretheywrong: { wave: 'triangle', root: 146.83, notes: [0, 3, 7, 3, 0, 5, 3, 0], step: 0.375, vol: 0.19, kick: 0.375, kickVol: 0.26, low: true },
  bloxtales: { wave: 'square', root: 220, notes: [0, 7, 12, 7, 5, 7, 3, 7], step: 0.2143, vol: 0.082, kick: 0.4286, kickVol: 0.23, hat: true },
  ahapop: { wave: 'triangle', root: 329.63, notes: [0, 4, 7, 12, 7, 4, 9, 7], step: 0.1667, vol: 0.14, kick: 0.3333, kickVol: 0.21, hat: true },
};

function note(ac, out, type, freq, when, dur, vol) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.value = freq;
  const a = Math.min(0.02, dur * 0.2);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + a);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g).connect(out);
  o.start(when);
  o.stop(when + dur + 0.03);
  o.onended = () => {
    try {
      o.disconnect();
      g.disconnect();
    } catch {}
  };
}

function kick(ac, out, when, vol) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(128, when);
  o.frequency.exponentialRampToValueAtTime(44, when + 0.11);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.2);
  o.connect(g).connect(out);
  o.start(when);
  o.stop(when + 0.24);
  o.onended = () => {
    try {
      o.disconnect();
      g.disconnect();
    } catch {}
  };
}

function hat(ac, out, when, vol, buffer) {
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const hp = ac.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 6500;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
  src.connect(hp).connect(g).connect(out);
  src.start(when);
  src.stop(when + 0.06);
  src.onended = () => {
    try {
      src.disconnect();
      hp.disconnect();
      g.disconnect();
    } catch {}
  };
}

// music: optional per-engine overrides ({ wave, rootMul, stepMul, kickMul }) so each engine has
// its own tempo and sound for its cuts.
function scheduleBed(ac, master, channelId, duration, music = {}, startAt = 0.08) {
  const base = SPECS[channelId] || SPECS.sticklabs;
  const sp = {
    ...base,
    wave: music.wave || base.wave,
    root: base.root * (music.rootMul ?? 1),
    step: base.step * (music.stepMul ?? 1),
    kick: base.kick * (music.kickMul ?? 1),
  };

  let noiseBuf = null;
  if (sp.hat) {
    const len = Math.max(1, Math.floor(ac.sampleRate * 0.05));
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }

  const t0 = startAt;
  const dur = Math.max(1.5, duration - 0.15);
  const midi = (semi) => sp.root * Math.pow(2, semi / 12);

  for (let i = 0; i * sp.step < dur; i++) {
    const when = t0 + i * sp.step;
    const freq = midi(sp.notes[i % sp.notes.length]);
    note(ac, master, sp.wave, freq, when, sp.step * 0.86, sp.vol * (i % 4 === 0 ? 1.12 : 0.9));
    if (sp.fifth) note(ac, master, 'sine', freq * 1.5, when, sp.step * 0.95, sp.vol * 0.34);
    if (sp.low && i % 2 === 0) note(ac, master, 'sine', freq * 0.5, when, sp.step * 1.6, sp.vol * 0.42);
    if (sp.hat && noiseBuf && i % 2 === 1) hat(ac, master, when, 0.045, noiseBuf);
  }
  for (let t = 0; t < dur; t += sp.kick) kick(ac, master, t0 + t, sp.kickVol);

  // a small end chime on the end card
  const endAt = t0 + Math.max(0, dur - 0.95);
  const chimeRoot = midi(sp.notes[0] + 12);
  note(ac, master, 'sine', chimeRoot, endAt, 1.05, 0.16);
  note(ac, master, 'sine', chimeRoot * 1.5, endAt + 0.09, 0.95, 0.1);
}

// Render the same music bed offline into an exact-length stereo AudioBuffer, so the MP4
// export has sound with the same length as the story (no real-time recording needed).
export async function renderBedOffline(channelId, duration, music = {}, sampleRate = 48000) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return null;
  const frames = Math.max(1, Math.round(duration * sampleRate));
  const oac = new OAC(2, frames, sampleRate);
  const master = oac.createGain();
  master.gain.value = 0.82;
  master.connect(oac.destination);
  scheduleBed(oac, master, channelId, duration, music, 0.02);
  const buf = await oac.startRendering();
  return buf;
}

export function startBed(ac, channelId, duration, music = {}) {
  if (!ac) return null;
  const dest = ac.createMediaStreamDestination();
  const master = ac.createGain();
  master.gain.value = 0.82;
  master.connect(dest);
  scheduleBed(ac, master, channelId, duration, music, ac.currentTime + 0.08);
  return {
    stream: dest.stream,
    close() {
      // disconnect this bed only; the caller owns the shared AudioContext and closes it when the
      // whole batch is done, so later jobs can start without a new click.
      try {
        master.disconnect();
      } catch {}
      try {
        dest.disconnect();
      } catch {}
    },
  };
}
