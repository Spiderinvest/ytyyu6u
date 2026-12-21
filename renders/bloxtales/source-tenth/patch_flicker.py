#!/usr/bin/env python3
# Patch one flicker frame in the 15 fps engine draft: replace frame K by the 50/50 blend of frames K-1 and K+1 (streaming raw frames).
import subprocess, sys
FF = 'node_modules/ffmpeg-static/ffmpeg'
ORIG, OUT, K, W, H, FPS = 'out/video_engine_orig.mp4', 'out/video_patched.mp4', int(sys.argv[1]), 540, 960, 15
n = W * H * 3
dec = subprocess.Popen([FF, '-hide_banner', '-loglevel', 'error', '-i', ORIG, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen([FF, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-framerate', str(FPS), '-i', '-',
                        '-i', ORIG, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
prev = None; i = 0; done = False
while True:
    buf = dec.stdout.read(n)
    if len(buf) < n: break
    if i < K - 1:
        enc.stdin.write(buf)
    elif i == K - 1:
        prev = buf
    elif i == K:
        pass                      # the flicker frame is dropped
    elif i == K + 1:
        mix = bytes((a + b) // 2 for a, b in zip(prev, buf))
        enc.stdin.write(prev); enc.stdin.write(mix); enc.stdin.write(buf); done = True
    else:
        enc.stdin.write(buf)
    i += 1
enc.stdin.close(); enc.wait(); dec.wait()
print('frames read', i, 'blend_done', done)
