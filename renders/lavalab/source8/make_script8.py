"""Builds script.json for lavalab8ext (Lava Lab Short 08, Fire Extinguisher vs Lava) with events and sound cues pinned to global times."""
import json
from pathlib import Path

START = [0.0, 10.5, 21.0, 32.0, 44.0, 56.0]
EV = {"ext": 0.62, "rice": 11.55, "plates": 22.0, "tyre": 32.85}

# global sound cues: (name, global_time, gain, pan)
CUES = [
    ("whoosh", 0.1, 0.32, 0.0),
    ("thud", 0.62, 0.5, 0.06),
    ("lava_splash", 0.62, 0.46, 0.06),
    ("sizzle", 0.74, 0.4, 0.08),
    ("whoosh", 1.08, 0.44, 0.1),
    ("sizzle", 1.14, 0.44, 0.12),
    ("rumble", 1.4, 0.26, 0.0),
    ("pop", 1.8, 0.18, -0.1),
    ("sizzle", 2.1, 0.32, 0.08),
    ("sizzle", 2.9, 0.28, -0.1),
    ("flare", 3.3, 0.24, 0.0),
    ("rumble", 3.9, 0.24, 0.0),
    ("sizzle", 4.6, 0.26, 0.08),
    ("pop", 5.4, 0.18, 0.1),
    ("rumble", 6.4, 0.2, 0.0),
    ("sizzle", 7.6, 0.18, 0.06),
    ("rumble", 8.6, 0.18, 0.0),

    ("whoosh", 10.92, 0.34, 0.0),
    ("thud", 11.55, 0.5, -0.06),
    ("lava_splash", 11.55, 0.46, 0.08),
    ("sizzle", 11.72, 0.4, 0.1),
    ("sizzle", 12.4, 0.3, -0.1),
    ("crack", 13.25, 0.46, 0.0),
    ("sizzle", 13.4, 0.36, 0.1),
    ("pop", 13.9, 0.2, -0.12),
    ("sizzle", 14.3, 0.34, -0.08),
    ("pop", 15.25, 0.42, -0.06),
    ("lava_splash", 15.28, 0.42, 0.08),
    ("sizzle", 15.5, 0.36, 0.1),
    ("pop", 15.7, 0.34, 0.12),
    ("pop", 16.3, 0.34, -0.1),
    ("lava_splash", 16.34, 0.34, 0.06),
    ("rumble", 16.9, 0.3, 0.0),
    ("pop", 17.0, 0.36, 0.1),
    ("lava_splash", 17.04, 0.34, -0.06),
    ("sizzle", 17.6, 0.32, 0.08),
    ("rumble", 18.6, 0.24, 0.0),
    ("pop", 18.9, 0.2, -0.1),
    ("sizzle", 19.6, 0.24, -0.08),
    ("rumble", 20.3, 0.2, 0.0),

    ("whoosh", 21.32, 0.34, 0.0),
    ("thud", 22.0, 0.48, -0.05),
    ("glass", 22.03, 0.3, 0.08),
    ("lava_splash", 22.0, 0.42, 0.06),
    ("sizzle", 22.16, 0.34, 0.1),
    ("crack", 22.62, 0.3, -0.08),
    ("crack", 22.98, 0.32, 0.1),
    ("crack", 23.3, 0.34, -0.06),
    ("crack", 23.6, 0.5, 0.0),
    ("glass", 23.62, 0.4, 0.1),
    ("lava_splash", 23.66, 0.46, -0.06),
    ("flare", 23.72, 0.3, 0.0),
    ("glass", 23.95, 0.24, -0.12),
    ("glass", 24.3, 0.22, 0.12),
    ("sizzle", 24.6, 0.32, 0.08),
    ("lava_splash", 25.0, 0.26, 0.06),
    ("sizzle", 25.4, 0.28, -0.1),
    ("pop", 26.2, 0.2, 0.12),
    ("lava_splash", 27.0, 0.24, 0.08),
    ("sizzle", 28.0, 0.26, -0.08),
    ("pop", 28.9, 0.2, -0.1),
    ("rumble", 29.6, 0.22, 0.0),
    ("sizzle", 30.4, 0.22, 0.1),

    ("whoosh", 32.3, 0.36, 0.0),
    ("thud", 32.85, 0.54, -0.05),
    ("lava_splash", 32.85, 0.48, 0.08),
    ("sizzle", 33.05, 0.36, 0.1),
    ("pop", 33.5, 0.18, -0.12),
    ("sizzle", 33.9, 0.3, -0.08),
    ("rumble", 34.4, 0.28, 0.0),
    ("flare", 35.85, 0.44, 0.0),
    ("sizzle", 36.05, 0.4, 0.1),
    ("rumble", 36.7, 0.32, 0.0),
    ("flare", 37.5, 0.32, 0.0),
    ("pop", 38.0, 0.2, 0.12),
    ("flare", 38.5, 0.3, 0.0),
    ("sizzle", 39.2, 0.32, -0.08),
    ("rumble", 40.0, 0.3, 0.0),
    ("flare", 40.6, 0.26, 0.0),
    ("lava_splash", 41.3, 0.3, 0.06),
    ("sizzle", 41.9, 0.26, -0.08),
    ("rumble", 42.6, 0.24, 0.0),
    ("pop", 43.2, 0.18, 0.1),

    ("flare", 45.2, 0.2, 0.0),
    ("rumble", 47.0, 0.22, 0.0),
    ("sizzle", 49.5, 0.16, 0.0),
]

LINES = [
    ["One: a red fire extinguisher.", "It hits the lava and blasts out a cloud of white powder.", "The steam puffs up, and the canister scorches black.", "Then it sinks out of sight."],
    ["Two: a bag of dry rice.", "The bag splits open, and the grains spill out.", "They scorch on the hot lava.", "Then the lava pops and spits them back up."],
    ["Three: a stack of ceramic plates.", "They hit the lava and start to crack.", "Then the whole stack shatters into pieces.", "And the pieces sink one by one."],
    ["Four: a car tyre.", "The rubber softens and curls on the lava.", "Thick black smoke climbs into the sky.", "The rubber burns away, and the steel wire beads stay behind, glowing."],
    ["Which one would you drop in next?"],
]
MUSIC = [("tense", "D", 0.85), ("mystery", "G", 0.80), ("dread", "A", 0.82), ("playful", "D", 0.80), ("wonder", "D", 0.75)]
MIN_S = [10.5, 10.5, 11.0, 12.0, 12.0]
IDS = ["extinguisher", "rice", "plates", "tyre", "outro"]

shots = []
for i, sid in enumerate(IDS):
    a, b = START[i], START[i + 1]
    sfx = []
    for name, gt, gain, pan in CUES:
        if a - 0.001 <= gt < b - 0.001:
            sfx.append({"name": name, "at": round(gt - a, 3), "gain": gain, "pan": pan})
    mood, root, gain = MUSIC[i]
    shots.append({
        "id": sid, "scene": "crater", "no_captions": True,
        "ambience": "lavaroar", "amb_gain": 0.5,
        "music": {"mood": mood, "root": root, "gain": gain},
        "params": {"T0": a, "ev": EV},
        "sfx": sfx, "lines": LINES[i], "min_s": MIN_S[i],
    })

sc = {
    "title": "Fire Extinguisher vs Lava 🌋", "aspect": "9:16", "render_profile": "cinematic",
    "seed": 98, "mood": "tense", "root": "D", "music_gain": 0.55,
    "caption_style": "word",
    "voice": {"gender": "male", "name": "am_fenrir", "rate": 0},
    "shots": shots, "scale": 4,
}
out = Path(__file__).resolve().parent.parent / "project" / "src" / "videos" / "lavalab8ext" / "script.json"
out.write_text(json.dumps(sc, indent=2, ensure_ascii=False), encoding="utf8")
print("wrote", out)
