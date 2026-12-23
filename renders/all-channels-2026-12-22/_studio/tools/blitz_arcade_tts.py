import asyncio, subprocess, sys
from pathlib import Path
import edge_tts
OUT = Path('/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/_studio/out/blitzarcade/audio')
OUT.mkdir(parents=True, exist_ok=True)
FF = '/workspace/chats/1ff437d6e7d95057e0dcae11/renders/lavalab/project/node_modules/ffmpeg-static/ffmpeg'
LINES = [
 ('m01', 'I tried the 40-second delivery run.'),
 ('m02', 'Neighborhood Mail. Twelve letters. Five hazards.'),
 ('m03', 'Clean jump. Plus sixty.'),
 ('m04', 'Perfect slide.'),
 ('m05', 'One letter smashed the barricade. Chain times three. Plus one hundred.'),
 ('m06', 'Miss the clock, and you get nothing.'),
 ('m07', 'Delivered. Ninety-two dollars.'),
 ('e1', 'Finding: the run is fair. The clock is not.'),
]
async def main():
    for lid, text in LINES:
        mp3 = OUT / f'{lid}.mp3'; wav = OUT / f'{lid}.wav'
        for attempt in range(6):
            try:
                await edge_tts.Communicate(text, 'en-US-AndrewNeural', rate='+12%').save(str(mp3)); break
            except Exception as e:
                print('retry', lid, e); await asyncio.sleep(2)
        subprocess.run([FF, '-y', '-hide_banner', '-loglevel', 'error', '-i', str(mp3), '-ar', '48000', '-ac', '1', '-af', 'silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse', str(wav)], check=True)
        import wave
        with wave.open(str(wav), 'rb') as w: d = w.getnframes() / w.getframerate()
        print(lid, round(d, 2), text)
asyncio.run(main())
