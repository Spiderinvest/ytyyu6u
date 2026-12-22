"""Builds script.json for lavalab5 (Lava Lab Short 05) with events and sound cues pinned to global times."""
import json
from pathlib import Path

START = [0.0, 10.5, 21.0, 32.0, 44.0, 56.0]
EV = {"jaw": 0.62, "pop": 11.55, "gum": 22.0, "copper": 32.85}

# global sound cues: (name, global_time, gain, pan)
CUES = [
    ("whoosh", 0.12, 0.34, 0.0),
    ("thud", 0.62, 0.50, 0.0),
    ("lava_splash", 0.62, 0.48, 0.08),
    ("flare", 0.64, 0.45, 0.0),
    ("sizzle", 0.78, 0.40, 0.12),
    ("sparkle", 0.98, 0.32, 0.1),
    ("sizzle", 1.7, 0.22, -0.15),
    ("flare", 2.55, 0.26, 0.0),
    ("pop", 2.9, 0.22, 0.15),
    ("rumble", 3.1, 0.22, 0.0),

    ("whoosh", 11.0, 0.34, 0.0),
    ("thud", 11.55, 0.50, 0.1),
    ("lava_splash", 11.55, 0.46, -0.08),
    ("flare", 11.62, 0.40, 0.0),
    ("sizzle", 11.78, 0.38, 0.1),
    ("sparkle", 12.3, 0.26, -0.12),
    ("pop", 13.4, 0.22, 0.12),
    ("sizzle", 14.2, 0.30, -0.1),
    ("flare", 15.2, 0.28, 0.0),
    ("rumble", 16.0, 0.22, 0.0),

    ("whoosh", 21.5, 0.30, 0.0),
    ("tick", 22.0, 0.18, -0.1),
    ("lava_splash", 22.0, 0.30, 0.08),
    ("boing", 22.12, 0.26, 0.15),
    ("boing", 22.5, 0.20, -0.18),
    ("boing", 22.9, 0.17, 0.12),
    ("lava_splash", 22.62, 0.20, -0.1),
    ("sparkle", 22.2, 0.28, 0.0),
    ("pop", 23.0, 0.22, 0.14),
    ("sizzle", 23.1, 0.30, 0.08),
    ("lava_splash", 23.4, 0.20, 0.12),
    ("sizzle", 24.5, 0.26, -0.12),
    ("flare", 25.0, 0.26, 0.0),
    ("rumble", 26.5, 0.22, 0.0),

    ("whoosh", 32.32, 0.36, 0.0),
    ("thud", 32.85, 0.52, -0.05),
    ("lava_splash", 32.85, 0.50, 0.08),
    ("flare", 32.90, 0.45, 0.0),
    ("sizzle", 33.0, 0.40, 0.1),
    ("rumble", 33.6, 0.30, 0.0),
    ("flare", 33.9, 0.50, 0.0),
    ("whoosh", 34.2, 0.26, -0.1),
    ("sparkle", 34.4, 0.30, 0.12),
    ("sizzle", 36.0, 0.30, -0.08),
    ("rumble", 37.2, 0.28, 0.0),

    ("flare", 45.2, 0.20, 0.0),
    ("rumble", 47.0, 0.22, 0.0),
]

LINES = [
    ["One: a giant rainbow jawbreaker.", "It hits the lava and starts to spin.", "Pink and blue sparks fly everywhere.", "The candy shrinks, and sinks."],
    ["Two: an ice popsicle, pink and blue.", "It melts fast, but it does not sink right away.", "The stick goes up in flames.", "Then it is gone too."],
    ["Three: a jar of forty gumballs.", "They bounce like rubber balls.", "Green, yellow, purple, every colour.", "One by one, they melt into the lava."],
    ["Four: a big copper pipe.", "Watch the flame.", "It burns bright green.", "That is copper, turning the fire green.", "Then the pipe glows, bends, and sinks."],
    ["Which one would you drop in next?"],
]
MUSIC = [("tense", "D", 0.85), ("playful", "G", 0.80), ("mystery", "A", 0.80), ("dread", "D", 0.90), ("wonder", "D", 0.75)]
MIN_S = [10.5, 10.5, 11.0, 12.0, 12.0]
IDS = ["jaw", "pop", "gum", "copper", "outro"]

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
    "title": "Candy vs Lava 🌋", "aspect": "9:16", "render_profile": "cinematic",
    "seed": 95, "mood": "tense", "root": "D", "music_gain": 0.55,
    "caption_style": "word",
    "voice": {"gender": "male", "name": "am_fenrir", "rate": 0},
    "shots": shots, "scale": 4,
}
out = Path(__file__).resolve().parent.parent / "project" / "src" / "videos" / "lavalab5" / "script.json"
out.write_text(json.dumps(sc, indent=2, ensure_ascii=False), encoding="utf8")
print("wrote", out)
