"""Builds script.json for lavalab7butter (Lava Lab Short 07, Butter vs Lava) with events and sound cues pinned to global times."""
import json
from pathlib import Path

START = [0.0, 10.5, 21.0, 32.0, 44.0, 56.0]
EV = {"butter": 0.62, "dryice": 11.55, "jar": 22.0, "bag": 32.85}

# global sound cues: (name, global_time, gain, pan)
CUES = [
    ("whoosh", 0.1, 0.32, 0.0),
    ("lava_splash", 0.62, 0.46, 0.06),
    ("sizzle", 0.74, 0.4, 0.08),
    ("flare", 0.85, 0.3, 0.0),
    ("lava_splash", 1.25, 0.16, -0.1),
    ("sizzle", 1.6, 0.24, -0.12),
    ("pop", 2.1, 0.18, 0.1),
    ("flare", 2.5, 0.44, 0.0),
    ("sizzle", 2.62, 0.34, 0.06),
    ("lava_splash", 2.9, 0.16, 0.1),
    ("flare", 3.3, 0.3, 0.0),
    ("pop", 3.7, 0.18, -0.1),
    ("flare", 4.1, 0.26, 0.0),
    ("lava_splash", 4.3, 0.15, 0.08),
    ("sizzle", 4.6, 0.24, -0.08),
    ("rumble", 5.3, 0.22, 0.0),
    ("sizzle", 6.1, 0.2, 0.1),
    ("rumble", 8.0, 0.18, 0.0),

    ("whoosh", 10.92, 0.34, 0.0),
    ("thud", 11.55, 0.5, -0.06),
    ("lava_splash", 11.55, 0.46, 0.08),
    ("sizzle", 11.72, 0.4, 0.1),
    ("sizzle", 12.4, 0.3, -0.1),
    ("sizzle", 13.1, 0.3, 0.12),
    ("sizzle", 13.8, 0.32, -0.08),
    ("sizzle", 14.5, 0.34, 0.1),
    ("rumble", 15.2, 0.28, 0.0),
    ("sizzle", 15.3, 0.36, -0.06),
    ("sizzle", 16.1, 0.38, 0.08),
    ("rumble", 16.6, 0.32, 0.0),
    ("explosion", 17.35, 0.62, 0.0),
    ("lava_splash", 17.4, 0.52, -0.06),
    ("flare", 17.44, 0.42, 0.0),
    ("sizzle", 17.7, 0.36, 0.1),
    ("rumble", 18.4, 0.26, 0.0),
    ("sizzle", 19.6, 0.26, -0.08),

    ("whoosh", 21.32, 0.34, 0.0),
    ("glass", 21.62, 0.2, -0.1),
    ("thud", 22.05, 0.44, 0.06),
    ("lava_splash", 22.05, 0.44, -0.06),
    ("sizzle", 22.2, 0.36, 0.1),
    ("pop", 22.6, 0.18, -0.12),
    ("rumble", 23.2, 0.22, 0.0),
    ("sizzle", 24.1, 0.3, 0.08),
    ("flare", 25.0, 0.26, 0.0),
    ("sizzle", 25.2, 0.3, -0.1),
    ("pop", 26.2, 0.2, 0.12),
    ("lava_splash", 27.0, 0.26, 0.06),
    ("sizzle", 28.0, 0.28, -0.08),
    ("flare", 28.8, 0.22, 0.0),
    ("lava_splash", 29.4, 0.24, 0.08),
    ("rumble", 30.0, 0.24, 0.0),
    ("sizzle", 30.6, 0.24, 0.1),

    ("whoosh", 32.3, 0.36, 0.0),
    ("thud", 32.85, 0.52, -0.05),
    ("lava_splash", 32.85, 0.48, 0.08),
    ("glass", 32.94, 0.3, 0.06),
    ("flare", 33.0, 0.34, 0.0),
    ("sizzle", 33.1, 0.36, 0.1),
    ("pop", 33.5, 0.18, -0.12),
    ("pop", 34.1, 0.18, 0.12),
    ("rumble", 34.8, 0.24, 0.0),
    ("sizzle", 35.4, 0.3, -0.08),
    ("pop", 36.3, 0.2, 0.1),
    ("flare", 36.9, 0.26, 0.0),
    ("pop", 38.7, 0.24, -0.1),
    ("flare", 38.8, 0.28, 0.0),
    ("pop", 39.2, 0.24, 0.12),
    ("pop", 39.7, 0.24, -0.08),
    ("flare", 39.9, 0.26, 0.0),
    ("pop", 40.3, 0.24, 0.1),
    ("pop", 40.8, 0.22, -0.1),
    ("lava_splash", 41.4, 0.32, 0.06),
    ("sizzle", 41.9, 0.26, -0.08),
    ("rumble", 42.5, 0.24, 0.0),

    ("flare", 45.2, 0.2, 0.0),
    ("rumble", 47.0, 0.22, 0.0),
    ("sizzle", 49.5, 0.16, 0.0),
]

LINES = [
    ["One: a whole stick of butter.", "It melts in seconds, and flares up bright.", "A tall yellow flame climbs off the lava.", "Then the butter is gone."],
    ["Two: a block of dry ice.", "It hisses, and thick white fog rolls out.", "The fog covers the whole pool.", "Then the block bursts with a loud bang."],
    ["Three: a jar of marshmallows.", "They land on the lava and puff up.", "They toast and char on top.", "Then, one by one, they sink."],
    ["Four: a bag of glass marbles.", "They sink. Then they glow orange.", "Then they pop back up like blobs of fire.", "And splash back down."],
    ["Which one would you drop in next?"],
]
MUSIC = [("tense", "D", 0.85), ("mystery", "G", 0.80), ("dread", "A", 0.82), ("playful", "D", 0.80), ("wonder", "D", 0.75)]
MIN_S = [10.5, 10.5, 11.0, 12.0, 12.0]
IDS = ["butter", "dryice", "jar", "bag", "outro"]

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
    "title": "Butter vs Lava 🌋", "aspect": "9:16", "render_profile": "cinematic",
    "seed": 97, "mood": "tense", "root": "D", "music_gain": 0.55,
    "caption_style": "word",
    "voice": {"gender": "male", "name": "am_fenrir", "rate": 0},
    "shots": shots, "scale": 4,
}
out = Path(__file__).resolve().parent.parent / "project" / "src" / "videos" / "lavalab7butter" / "script.json"
out.write_text(json.dumps(sc, indent=2, ensure_ascii=False), encoding="utf8")
print("wrote", out)
