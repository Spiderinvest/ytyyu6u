// ffmpeg from the engine's own dependencies (no system ffmpeg needed).
import { spawnSync } from 'node:child_process'
import ffstatic from 'ffmpeg-static'
export async function ffmpegPath() { return ffstatic }
export async function ffmpeg(...args) { const r = spawnSync(ffstatic, ['-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status) throw new Error('ffmpeg failed: ' + (r.stderr || '').slice(0, 400)) }
