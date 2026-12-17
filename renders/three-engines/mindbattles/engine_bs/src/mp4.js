// mp4.js — fixed-clock WebCodecs H.264 + Opus MP4 writer (no server needed).
import { Muxer, ArrayBufferTarget } from '../vendor/mp4-muxer.mjs';

function waitForDequeue(encoder, limit) {
  if (encoder.encodeQueueSize <= limit) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    let timer = 0;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      encoder.removeEventListener('dequeue', on);
      resolve();
    };
    const on = () => { if (encoder.encodeQueueSize <= limit || encoder.state !== 'configured') finish(); };
    timer = setTimeout(() => {
      if (settled) return;
      try { if (encoder.state === 'configured') encoder.flush().catch(() => {}); } catch {}
      setTimeout(finish, 1000);
    }, 12000);
    encoder.addEventListener('dequeue', on);
  });
}

export async function openMp4Writer({ width, height, fps = 30, duration, audioBuffer = null, bitrate = null }) {
  const totalFrames = Math.round(duration * fps);
  const totalUs = Math.round((totalFrames / fps) * 1_000_000);
  const target = new ArrayBufferTarget();
  const muxerOpts = {
    target,
    video: { codec: 'avc', width, height, frameRate: fps },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'strict',
  };
  if (audioBuffer) muxerOpts.audio = { codec: 'opus', numberOfChannels: 2, sampleRate: 48000 };
  const muxer = new Muxer(muxerOpts);

  let firstError = null;
  const fail = (err) => { if (!firstError) firstError = err; };
  const big = width * height > 1280 * 720;
  const br = bitrate || (big ? 4_600_000 : 2_500_000);
  const codecs = big
    ? ['avc1.640028', 'avc1.4d4028', 'avc1.420028', 'avc1.640032', 'avc1.42001f']
    : ['avc1.42001f', 'avc1.4d401f', 'avc1.42001e'];
  let vcfg = null;
  for (const codec of codecs) {
    const cfg = { codec, width, height, bitrate: br, framerate: fps, avc: { format: 'avc' } };
    try { const sup = await VideoEncoder.isConfigSupported(cfg); if (sup && sup.supported) { vcfg = cfg; break; } } catch {}
  }
  if (!vcfg) throw new Error('This browser cannot encode H.264 video for MP4.');
  const venc = new VideoEncoder({
    output: (chunk, meta) => { try { muxer.addVideoChunk(chunk, meta); } catch (err) { fail(err); } },
    error: fail,
  });
  venc.configure(vcfg);

  let aenc = null;
  if (audioBuffer) {
    const sampleRate = 48000;
    const aCfg = { codec: 'opus', sampleRate, numberOfChannels: 2, bitrate: 160000 };
    let ok = false;
    try { ok = (await AudioEncoder.isConfigSupported(aCfg)).supported; } catch {}
    if (!ok) throw new Error('This browser cannot encode Opus audio for MP4.');
    let audioStart = null;
    aenc = new AudioEncoder({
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
    const L = audioBuffer.getChannelData(0);
    const R = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : L;
    const totalSamples = Math.min(audioBuffer.length, Math.round((totalFrames / fps) * sampleRate));
    const CHUNK = 4800;
    for (let off = 0; off < totalSamples; off += CHUNK) {
      const n = Math.min(CHUNK, totalSamples - off);
      const data = new Float32Array(n * 2);
      data.set(L.subarray(off, off + n), 0);
      data.set(R.subarray(off, off + n), n);
      const ad = new AudioData({
        format: 'f32-planar', sampleRate, numberOfFrames: n, numberOfChannels: 2,
        timestamp: Math.round((off * 1_000_000) / sampleRate), data,
      });
      aenc.encode(ad);
      ad.close();
      await waitForDequeue(aenc, 12);
      if (firstError) throw firstError;
    }
    await aenc.flush();
    if (firstError) throw firstError;
  }

  let framesAdded = 0;
  return {
    async addFrame(index, canvas) {
      if (firstError) throw firstError;
      if (index !== framesAdded) throw new Error('Frame order broken at ' + index);
      const ts = Math.round((index * 1_000_000) / fps);
      const next = Math.round(((index + 1) * 1_000_000) / fps);
      const frame = new VideoFrame(canvas, { timestamp: ts, duration: next - ts });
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
      try { aenc?.close?.(); } catch {}
      return blob;
    },
    cancel() { try { venc.close(); } catch {} try { aenc?.close?.(); } catch {} },
  };
}
