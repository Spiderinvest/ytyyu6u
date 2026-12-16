#!/usr/bin/env python3
"""Generate narration lines with the Microsoft Edge neural voices (edge-tts).
Usage: PYTHONPATH=<edge-tts deps> python3 renders/blitzarcade/tts.py renders/blitzarcade/audio/vo_scrap.json
Writes mp3 + 48 kHz mono wav files and durations.json next to the script file.
"""
import asyncio
import json
import os
import subprocess
import sys
import wave

import edge_tts

ROOT = os.path.dirname(os.path.abspath(__file__))
FF = os.path.join(ROOT, '..', '..', 'engine-packages', 'ffm', 'node_modules', 'ffmpeg-static', 'ffmpeg')


async def synth(job, outdir, ff):
    os.makedirs(outdir, exist_ok=True)
    durations = {}
    for line in job['lines']:
        lid = line['id']
        mp3 = os.path.join(outdir, lid + '.mp3')
        wav = os.path.join(outdir, lid + '.wav')
        if not os.path.exists(wav) or line.get('force'):
            last = None
            for attempt in range(10):
                try:
                    c = edge_tts.Communicate(
                        line['text'], line.get('voice', job['voice']),
                        rate=line.get('rate', job.get('rate', '+10%')),
                        pitch=line.get('pitch', job.get('pitch', '+0Hz')),
                    )
                    await c.save(mp3)
                    last = None
                    break
                except Exception as e:  # network hiccup: retry
                    last = e
                    await asyncio.sleep(3.0)
            if last:
                raise last
            subprocess.run([
                ff, '-y', '-hide_banner', '-loglevel', 'error', '-i', mp3, '-ar', '48000', '-ac', '1',
                '-af', 'silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,'
                       'areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse',
                wav,
            ], check=True)
        with wave.open(wav, 'rb') as w:
            dur = w.getnframes() / w.getframerate()
        durations[lid] = round(dur, 3)
        print(f'{lid:10s} {dur:5.2f}s  {line["text"]}')
    total = sum(durations.values())
    with open(os.path.join(outdir, 'durations.json'), 'w') as f:
        json.dump({'voice': job['voice'], 'rate': job.get('rate', '+10%'), 'durations': durations, 'total': round(total, 2)}, f, indent=1)
    print(f'TOTAL {total:.2f}s')
    return durations


def main():
    script = sys.argv[1]
    job = json.load(open(script))
    outdir = os.path.join(os.path.dirname(script), job.get('outdir', '.'))
    asyncio.run(synth(job, outdir, FF))


if __name__ == '__main__':
    main()
