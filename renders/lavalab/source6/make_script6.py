"""Builds script.json for lavalab6cement (Lava Lab Short 06, Cement vs Lava) with events and sound cues pinned to global times."""
import json
from pathlib import Path

START = [0.0, 10.5, 21.0, 32.0, 44.0, 56.0]
EV = {"pour": 0.62, "block": 11.55, "rebar": 22.0, "cinder": 32.85}

# global sound cues: (name, global_time, gain, pan)
CUES = [
    ("whoosh", 0.12, 0.32, 0.0),
    ("lava_splash", 0.62, 0.44, 0.08),
    ("sizzle", 0.78, 0.36, 0.1),
    ("lava_splash", 1.3, 0.16, -0.1),
    ("lava_splash", 2.1, 0.15, 0.12),
    ("sizzle", 1.7, 0.22, -0.14),
    ("pop", 2.2, 0.18, 0.12),
    ("lava_splash", 2.9, 0.15, -0.08),
    ("flare", 3.3, 0.22, 0.0),
    ("pop", 3.7, 0.18, 0.1),
    ("lava_splash", 3.8, 0.14, 0.1),
    ("rumble", 4.6, 0.22, 0.0),
    ("crack", 7.25, 0.34, 0.0),
    ("thud", 7.45, 0.3, -0.06),
    ("lava_splash", 7.7, 0.34, 0.08),
    ("sizzle", 8.1, 0.28, 0.1),
    ("flare", 8.8, 0.2, 0.0),
    ("rumble", 9.2, 0.2, 0.0),

    ("whoosh", 10.95, 0.34, 0.0),
    ("thud", 11.55, 0.52, 0.1),
    ("lava_splash", 11.55, 0.46, -0.08),
    ("flare", 11.62, 0.42, 0.0),
    ("sizzle", 11.78, 0.38, 0.1),
    ("sparkle", 12.3, 0.24, -0.12),
    ("crack", 14.55, 0.34, 0.05),
    ("sizzle", 15.0, 0.26, -0.1),
    ("crack", 17.0, 0.42, 0.0),
    ("thud", 17.08, 0.36, 0.06),
    ("flare", 17.1, 0.3, 0.0),
    ("lava_splash", 18.4, 0.3, -0.08),
    ("sizzle", 19.0, 0.3, 0.1),
    ("flare", 19.9, 0.22, 0.0),
    ("rumble", 20.3, 0.22, 0.0),

    ("whoosh", 21.35, 0.34, 0.0),
    ("thud", 22.0, 0.5, -0.05),
    ("lava_splash", 22.0, 0.48, 0.08),
    ("flare", 22.05, 0.4, 0.0),
    ("sizzle", 22.2, 0.4, 0.1),
    ("rumble", 22.7, 0.3, 0.0),
    ("pop", 23.6, 0.22, 0.12),
    ("sizzle", 24.2, 0.32, -0.1),
    ("flare", 25.4, 0.26, 0.0),
    ("lava_splash", 25.8, 0.3, 0.06),
    ("sizzle", 26.8, 0.26, -0.08),
    ("rumble", 27.6, 0.24, 0.0),

    ("whoosh", 32.28, 0.36, 0.0),
    ("thud", 32.85, 0.52, -0.05),
    ("lava_splash", 32.85, 0.5, 0.08),
    ("flare", 32.9, 0.42, 0.0),
    ("sizzle", 33.0, 0.4, 0.1),
    ("rumble", 33.6, 0.3, 0.0),
    ("sizzle", 35.2, 0.32, -0.1),
    ("pop", 36.3, 0.2, 0.12),
    ("sparkle", 36.6, 0.22, 0.0),
    ("sizzle", 38.0, 0.3, 0.1),
    ("flare", 39.3, 0.26, 0.0),
    ("thud", 40.3, 0.36, 0.05),
    ("lava_splash", 40.4, 0.38, -0.08),
    ("sizzle", 41.4, 0.26, 0.08),
    ("rumble", 42.2, 0.26, 0.0),

    ("flare", 45.2, 0.2, 0.0),
    ("rumble", 47.0, 0.22, 0.0),
]

LINES = [
    ["One: a bucket of wet concrete.", "It pours in, soft and grey.", "It spreads over the lava, and sets.", "Then it cracks, and sinks in chunks."],
    ["Two: a cured block of concrete.", "It lands hard, and the lava licks it.", "A crack runs right through it.", "It splits in two, and both halves sink."],
    ["Three: a steel rebar rod.", "It glows red almost at once.", "Then it bends like rubber.", "The steel sinks, and the lava closes over it."],
    ["Four: a hollow cinder block.", "It floats! The holes keep it up.", "Lava pours into the holes, and steam shoots out.", "It tips over, and slowly goes down."],
    ["Which one would you drop in next?"],
]
MUSIC = [("tense", "D", 0.85), ("mystery", "G", 0.80), ("dread", "A", 0.82), ("playful", "D", 0.80), ("wonder", "D", 0.75)]
MIN_S = [10.5, 10.5, 11.0, 12.0, 12.0]
IDS = ["pour", "block", "rebar", "cinder", "outro"]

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
    "title": "Cement vs Lava 🌋", "aspect": "9:16", "render_profile": "cinematic",
    "seed": 96, "mood": "tense", "root": "D", "music_gain": 0.55,
    "caption_style": "word",
    "voice": {"gender": "male", "name": "am_fenrir", "rate": 0},
    "shots": shots, "scale": 4,
}
out = Path(__file__).resolve().parent.parent / "project" / "src" / "videos" / "lavalab6cement" / "script.json"
out.write_text(json.dumps(sc, indent=2, ensure_ascii=False), encoding="utf8")
print("wrote", out)
