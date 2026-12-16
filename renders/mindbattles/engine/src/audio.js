// audio.js — original procedural battle score and effects rendered offline (no external audio files).
const BPM = 112;
const BEAT = 60 / BPM;

function noiseBuffer(ctx, seconds = 2) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let seed = 99173;
  for (let i = 0; i < len; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; d[i] = (seed / 2147483648) - 1; }
  return buf;
}

export async function renderBattleAudio(project, sampleRate = 48000) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) throw new Error('Offline audio is not supported in this browser.');
  const duration = Math.max(1, Number(project.duration) || 58);
  const ctx = new OAC(2, Math.ceil(duration * sampleRate), sampleRate);
  const master = ctx.createGain();
  master.gain.value = 0.86;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.16;
  master.connect(comp); comp.connect(ctx.destination);
  const noise = noiseBuffer(ctx, 2.5);
  const beats = project.beats || [];
  const revealStart = Number(project.reveal?.start ?? 1e9);

  const env = (g, t0, attack, hold, release, peak) => {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
    g.gain.setValueAtTime(Math.max(0.0002, peak), t0 + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
  };
  const kick = (t0, gain = 1) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t0);
    o.frequency.exponentialRampToValueAtTime(44, t0 + 0.14);
    env(g, t0, 0.004, 0.02, 0.22, 0.95 * gain);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.36);
    // click
    const n = ctx.createBufferSource(); n.buffer = noise;
    const nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 1400;
    const ng = ctx.createGain(); env(ng, t0, 0.002, 0.005, 0.03, 0.22 * gain);
    n.connect(nf); nf.connect(ng); ng.connect(master); n.start(t0, 0); n.stop(t0 + 0.06);
  };
  const taiko = (t0, gain = 1) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(105, t0); o.frequency.exponentialRampToValueAtTime(62, t0 + 0.28);
    env(g, t0, 0.006, 0.05, 0.42, 0.75 * gain);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.55);
    const n = ctx.createBufferSource(); n.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 240; f.Q.value = 1.2;
    const ng = ctx.createGain(); env(ng, t0, 0.003, 0.015, 0.16, 0.32 * gain);
    n.connect(f); f.connect(ng); ng.connect(master); n.start(t0, 0.2); n.stop(t0 + 0.22);
  };
  const snare = (t0, gain = 1) => {
    const n = ctx.createBufferSource(); n.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.8;
    const g = ctx.createGain(); env(g, t0, 0.002, 0.01, 0.14, 0.36 * gain);
    n.connect(f); f.connect(g); g.connect(master); n.start(t0, 0.1); n.stop(t0 + 0.2);
  };
  const hat = (t0, gain = 1) => {
    const n = ctx.createBufferSource(); n.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7200;
    const g = ctx.createGain(); env(g, t0, 0.002, 0.004, 0.05, 0.12 * gain);
    n.connect(f); f.connect(g); g.connect(master); n.start(t0, 0.4); n.stop(t0 + 0.08);
  };
  const bassNote = (t0, freq, dur, gain = 1) => {
    const o = ctx.createOscillator(); const o2 = ctx.createOscillator(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = freq; o2.frequency.value = freq * 0.5;
    f.type = 'lowpass'; f.frequency.setValueAtTime(520, t0); f.frequency.exponentialRampToValueAtTime(180, t0 + dur); f.Q.value = 3.5;
    env(g, t0, 0.008, dur * 0.55, dur * 0.4, 0.22 * gain);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(master);
    o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.1); o2.stop(t0 + dur + 0.1);
  };
  const brassStab = (t0, freqs, dur = 0.55, gain = 1) => {
    for (const fr of freqs) {
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
        o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = det;
        f.type = 'lowpass'; f.frequency.setValueAtTime(1400, t0); f.frequency.exponentialRampToValueAtTime(420, t0 + dur); f.Q.value = 1.5;
        env(g, t0, 0.015, dur * 0.35, dur * 0.55, 0.10 * gain);
        o.connect(f); f.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.08);
      }
    }
  };
  const subDrop = (t0, gain = 1) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(92, t0); o.frequency.exponentialRampToValueAtTime(26, t0 + 1.3);
    env(g, t0, 0.01, 0.15, 1.45, 0.95 * gain);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 1.8);
  };
  const crash = (t0, gain = 1, dur = 1.6) => {
    const n = ctx.createBufferSource(); n.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2400;
    const g = ctx.createGain(); env(g, t0, 0.004, 0.05, dur, 0.38 * gain);
    n.connect(f); f.connect(g); g.connect(master); n.start(t0, 0.15); n.stop(t0 + dur + 0.1);
  };
  const riser = (t0, dur, gain = 1) => {
    const n = ctx.createBufferSource(); n.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(320, t0); f.frequency.exponentialRampToValueAtTime(6400, t0 + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.26 * gain, t0 + dur); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.12);
    n.connect(f); f.connect(g); g.connect(master); n.start(t0, 0); n.stop(t0 + dur + 0.2);
  };
  const crowdSwell = (t0, dur, gain = 1) => {
    const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 720; f.Q.value = 0.55;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.16 * gain, t0 + dur * 0.35); g.gain.setValueAtTime(0.16 * gain, t0 + dur * 0.68); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    n.connect(f); f.connect(g); g.connect(master); n.start(t0, 0.1); n.stop(t0 + dur + 0.15);
  };
  const waterPour = (t0, dur, gain = 1) => {
    const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1550; f.Q.value = 1.6;
    const lfo = ctx.createOscillator(); const lg = ctx.createGain(); lfo.frequency.value = 7.2; lg.gain.value = 520;
    lfo.connect(lg); lg.connect(f.frequency);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.20 * gain, t0 + 0.25); g.gain.setValueAtTime(0.20 * gain, t0 + dur - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    n.connect(f); f.connect(g); g.connect(master);
    n.start(t0, 0.1); n.stop(t0 + dur + 0.1); lfo.start(t0); lfo.stop(t0 + dur + 0.1);
  };

  // ---------------- score by beat
  const beatDur = BEAT;
  const totalBeats = Math.ceil(duration / beatDur);
  const roots = [73.42, 73.42, 58.27, 65.41]; // D2, D2, Bb1, C2
  const chords = [[146.83, 174.61, 220.0], [146.83, 174.61, 220.0], [116.54, 146.83, 174.61], [130.81, 164.81, 196.0]];
  for (let b = 0; b < totalBeats; b++) {
    const t0 = b * beatDur;
    if (t0 >= revealStart) break;
    const beat = beats.find((x) => t0 >= x.start && t0 < x.end) || beats[beats.length - 1];
    const bi = Math.max(0, beats.indexOf(beat));
    const inBar = b % 4;
    const energy = bi === 0 ? 0.72 : bi === 1 ? 0.82 : bi <= 4 ? 0.9 : bi <= 8 ? 1.0 : bi <= 10 ? 0.95 : 1.08;
    // kick pattern
    if (inBar === 0 || inBar === 2 || bi >= 6) kick(t0, energy);
    if (inBar === 1 || inBar === 3) snare(t0, energy);
    if (bi >= 5 && inBar === 3) kick(t0 + beatDur * 0.5, energy * 0.75);
    hat(t0 + beatDur * 0.5, 0.8);
    if (bi >= 3) hat(t0 + beatDur * 0.25, 0.5);
    // taiko build on beat starts
    if (b % 4 === 0) taiko(t0, 0.8);
    if (bi === 7 || bi === 11) { taiko(t0 + beatDur * 0.5, 0.6); }
    // bass line: 8th notes root / octave / fifth
    const root = roots[Math.floor(bi / 4) % roots.length];
    const seq = bi >= 8 ? [1, 1.5, 1, 1.5, 1, 1.5, 1.5, 1.25] : [1, 1, 1.5, 1, 1, 1.5, 1, 1.5];
    for (let s = 0; s < 2; s++) {
      const f = root * seq[(b * 2 + s) % seq.length];
      bassNote(t0 + s * beatDur * 0.5, f, beatDur * 0.42, energy * (bi < 2 ? 0.72 : 1));
    }
    if (bi >= 3 && inBar === 0) brassStab(t0, chords[Math.floor(bi / 4) % chords.length], 0.7, energy * 0.9);
    if (bi >= 9 && inBar === 2) brassStab(t0, chords[Math.floor(bi / 4) % chords.length].map((f) => f * 1.5), 0.4, energy * 0.65);
  }

  // ---------------- per-beat cues
  for (const beat of beats) {
    const bi = beats.indexOf(beat);
    const dur = beat.end - beat.start;
    if (beat.rightAction === 'taunt' || beat.rightAction === 'cast' || beat.rightAction === 'charge' || beat.rightAction === 'strike') {
      crowdSwell(beat.start, Math.min(dur, 3.4), bi === 1 ? 1.0 : 0.8);
    }
    if (beat.fx === 'water') waterPour(beat.start + 0.25, Math.min(dur - 0.4, 3.4), 0.95);
    if (beat.fx === 'clash') {
      const hit = beat.start + 0.43 * dur;
      kick(hit, 1.2); taiko(hit, 1.1); crash(hit, 0.8, 0.8);
    }
    if (beat.fx === 'spark') {
      riser(beat.start + dur * 0.25, dur * 0.68, 0.8);
    }
    if (beat.fx === 'fire') {
      const hit = beat.start + 0.20 * dur;
      riser(beat.start, 0.20 * dur, 1.3);
      subDrop(hit, 1.25); kick(hit, 1.4); taiko(hit, 1.3); crash(hit, 1.2, 2.6);
      crowdSwell(hit + 0.1, 3.0, 0.9);
      // roar tail
      const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(520, hit); f.frequency.exponentialRampToValueAtTime(190, hit + 2.0); f.Q.value = 0.6;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, hit); g.gain.linearRampToValueAtTime(0.3, hit + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, hit + 2.2);
      n.connect(f); f.connect(g); g.connect(master); n.start(hit, 0.2); n.stop(hit + 2.3);
    }
  }

  // ---------------- reveal bed: soft resolving pad + gentle pulse
  const rv = revealStart;
  const rvLen = Math.max(1, duration - rv);
  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(0.0001, rv); padGain.gain.linearRampToValueAtTime(0.16, rv + 0.9); padGain.gain.setValueAtTime(0.16, rv + rvLen - 0.8); padGain.gain.exponentialRampToValueAtTime(0.0001, rv + rvLen - 0.1);
  const padFilter = ctx.createBiquadFilter(); padFilter.type = 'lowpass'; padFilter.frequency.value = 1100; padFilter.Q.value = 0.8;
  padGain.connect(padFilter); padFilter.connect(master);
  for (const fr of [146.83, 220.0, 293.66, 369.99, 440.0]) {
    for (const det of [-5, 5]) {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = fr; o.detune.value = det;
      const g = ctx.createGain(); g.gain.value = fr > 300 ? 0.13 : 0.22;
      o.connect(g); g.connect(padGain); o.start(rv); o.stop(rv + rvLen + 0.1);
    }
  }
  for (let k = 0; k < Math.floor(rvLen / 1.6); k++) {
    const t0 = rv + 0.4 + k * 1.6;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(118, t0); o.frequency.exponentialRampToValueAtTime(48, t0 + 0.22);
    env(g, t0, 0.006, 0.02, 0.32, 0.34);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.5);
  }
  // final chime
  for (const [fr, st] of [[587.33, 0.2], [880.0, 0.55], [1174.66, 0.9]]) {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = fr;
    env(g, rv + st, 0.01, 0.05, 1.4, 0.09);
    o.connect(g); g.connect(master); o.start(rv + st); o.stop(rv + st + 1.6);
  }

  const buffer = await ctx.startRendering();
  // normalise peak to a comfortable level without clipping
  let peak = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c);
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
  }
  if (peak > 0.001) {
    const target = 0.92;
    const k = Math.min(2.2, target / peak);
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const d = buffer.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k * 1.05) * 0.96;
    }
  }
  return buffer;
}

export function audioBufferToWav(buffer, sampleRate = 48000) {
  const ch = Math.min(2, buffer.numberOfChannels);
  const L = buffer.getChannelData(0);
  const R = ch > 1 ? buffer.getChannelData(1) : L;
  const n = buffer.length;
  const bytes = 44 + n * ch * 2;
  const ab = new ArrayBuffer(bytes);
  const dv = new DataView(ab);
  const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); wr(8, 'WAVE'); wr(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
  dv.setUint32(24, sampleRate, true); dv.setUint32(28, sampleRate * ch * 2, true);
  dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, L[i]));
    dv.setInt16(o, Math.round(l < 0 ? l * 32768 : l * 32767), true); o += 2;
    if (ch > 1) {
      const r = Math.max(-1, Math.min(1, R[i]));
      dv.setInt16(o, Math.round(r < 0 ? r * 32768 : r * 32767), true); o += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}
