import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import numpy as np
from scipy.io import wavfile
import voice
OUT = Path('out/mb-ep05'); OUT.mkdir(parents=True, exist_ok=True)
LINES = [
 (0.15, "I looked into a fight where one fighter never threw a punch."),
 (4.30, "Seven fighters. One of him. Seven to one."),
 (8.70, "I watched the replay. The seven charged at once."),
 (12.70, "The first one swung wide. He just leaned back."),
 (16.70, "The second one swung harder. He blocked it with one arm."),
 (20.70, "By minute three, the seven were swinging at each other."),
 (24.70, "I checked the scoreboard. Zero punches from the quiet one."),
 (28.70, "By minute six, four of the seven were on the floor."),
 (32.70, "One of them charged. The quiet one stepped aside."),
 (36.70, "The last one ran straight past him and fell."),
 (40.05, "The finding: zero punches. Seven on the floor."),
 (43.85, "I looked into it. He won without throwing a single punch."),
 (46.30, "Would you throw the first punch?"),
]
takes = voice.synth([t for _, t in LINES], "male", 1, 0, Path('.cache/takes'), "bm_george")
for i, ((t0, text), (y, words)) in enumerate(zip(LINES, takes)):
    wavfile.write(OUT / f"line_{i:02d}.wav", 44100, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    print(i, round(t0, 2), round(len(y) / 44100, 2), text)
