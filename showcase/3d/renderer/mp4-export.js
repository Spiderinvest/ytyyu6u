// mp4-export.js — fixed-clock MP4 export for the Renderer page.
// Frames are handed in with an exact 1/30 s index, encoded with WebCodecs H.264, and the
// channel's music bed is rendered offline to AAC of exactly the same length. Both tracks go
// into a real MP4 with mp4-muxer. No wall-clock recording is used, so a slow machine and a
// fast machine produce the same timing, with no dropped, repeated or skipped frames.

import { Muxer, ArrayBufferTarget } from '../vendor/mp4-muxer.mjs';
import { renderBedOffline } from './synth.js';

export function canExportMp4() {
  return typeof window.VideoEncoder === 'function' && typeof window.AudioEncoder === 'function' && typeof window.VideoFrame === 'function';
}

function waitForDequeue(encoder, limit) {
  if (encoder.encodeQueueSize <= limit) return Promise.resolve();
  return new Promise((resolve) => {
    const on = () => {
      encoder.removeEventListener('dequeue', on);
      if (encoder.encodeQueueSize <= limit || encoder.state !== 'configured') resolve();
      else encoder.addEventListener('dequeue', on);
    };
    encoder.addEventListener('dequeue', on);
  });
}

export async function openMp4Writer({ width, height, fps, duration, channelId, music = {} }) {
  const totalFrames = Math.round(duration * fps);
  const totalUs = Math.round((totalFrames / fps) * 1_000_000);
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: 'avc', width, height, frameRate: fps },
    audio: { codec: 'opus', numberOfChannels: 2, sampleRate: 48000 },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'strict',
  });

  let firstError = null;
  const fail = (err) => { if (!firstError) firstError = err; };

  const videoConfigs = [
    { codec: 'avc1.42001f', width, height, bitrate: 2_500_000, framerate: fps, latencyMode: 'quality', avc: { format: 'avc' } },
    { codec: 'avc1.4d401f', width, height, bitrate: 2_500_000, framerate: fps, avc: { format: 'avc' } },
    { codec: 'avc1.42001f', width, height, bitrate: 2_500_000, framerate: fps, avc: { format: 'avc' } },
  ];
  let vcfg = null;
  for (const cfg of videoConfigs) {
    try {
      const sup = await VideoEncoder.isConfigSupported(cfg);
      if (sup && sup.supported) { vcfg = sup.config || cfg; break; }
    } catch {}
  }
  if (!vcfg) throw new Error('This browser cannot encode H.264 video for MP4.');

  const venc = new VideoEncoder({
    output: (chunk, meta) => {
      try { muxer.addVideoChunk(chunk, meta); } catch (err) { fail(err); }
    },
    error: fail,
  });
  venc.configure(vcfg);

  // ---- audio: render the channel's bed offline to exact length, then encode AAC
  const sampleRate = 48000;
  const buf = await renderBedOffline(channelId, totalFrames / fps, music, sampleRate);
  if (!buf) throw new Error('This browser cannot render the music bed for MP4.');
  // Opus encodes reliably in Chromium's WebCodecs; mp4-muxer writes it as a standard MP4 audio track.
  const aCfg = { codec: 'opus', sampleRate, numberOfChannels: 2, bitrate: 160000 };
  let acfgOk = false;
  try { acfgOk = (await AudioEncoder.isConfigSupported(aCfg)).supported; } catch {}
  if (!acfgOk) throw new Error('This browser cannot encode Opus audio for MP4.');

  let audioStart = null;
  const aenc = new AudioEncoder({
    output: (chunk, meta) => {
      try {
        if (audioStart === null) audioStart = chunk.timestamp || 0;
        let ts = Math.round(chunk.timestamp - audioStart);
        if (ts < 0) ts = 0;
        if (ts >= totalUs) return;
        let dur = Math.round(chunk.duration || 21333);
        if (ts + dur > totalUs) dur = totalUs - ts;
        if (dur <= 0) return;
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        muxer.addAudioChunkRaw(data, chunk.type, ts, dur, meta);
      } catch (err) { fail(err); }
    },
    error: fail,
  });
  aenc.configure(aCfg);

  const L = buf.getChannelData(0);
  const R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
  const totalSamples = Math.round(buf.duration * sampleRate);
  const CHUNK = 4800;
  for (let off = 0; off < totalSamples; off += CHUNK) {
    const n = Math.min(CHUNK, totalSamples - off);
    const data = new Float32Array(n * 2);
    data.set(L.subarray(off, off + n), 0);
    data.set(R.subarray(off, off + n), n);
    const ad = new AudioData({
      format: 'f32-planar',
      sampleRate,
      numberOfFrames: n,
      numberOfChannels: 2,
      timestamp: Math.round((off * 1_000_000) / sampleRate),
      data,
    });
    aenc.encode(ad);
    ad.close();
    await waitForDequeue(aenc, 12);
    if (firstError) throw firstError;
  }
  await aenc.flush();
  if (firstError) throw firstError;

  let framesAdded = 0;
  return {
    totalFrames,
    async addFrame(index, canvas) {
      if (firstError) throw firstError;
      if (index !== framesAdded) throw new Error('Frame order broken at ' + index);
      const ts = Math.round((index * 1_000_000) / fps);
      const next = Math.round(((index + 1) * 1_000_000) / fps);
      const frame = new VideoFrame(canvas, { timestamp: ts, duration: next - ts });
      // A key frame every second keeps the MP4 easy to seek.
      venc.encode(frame, { keyFrame: index % fps === 0 });
      frame.close();
      framesAdded++;
      await waitForDequeue(venc, 6);
      if (firstError) throw firstError;
    },
    async finish() {
      if (firstError) throw firstError;
      if (framesAdded !== totalFrames) throw new Error(`Expected ${totalFrames} frames, got ${framesAdded}.`);
      await venc.flush();
      if (firstError) throw firstError;
      muxer.finalize();
      const blob = new Blob([target.buffer], { type: 'video/mp4' });
      try { venc.close(); } catch {}
      try { aenc.close(); } catch {}
      return blob;
    },
    cancel() {
      try { venc.close(); } catch {}
      try { aenc.close(); } catch {}
    },
  };
}
