"""Builds script.json for whatif1 (What If Lab Short 01: Moon 10 km above Earth)."""
import json
from pathlib import Path

START = [0.0, 6.0, 12.0, 19.0, 27.0, 36.0, 45.0]
MIN_S = [6.0, 6.0, 7.0, 8.0, 9.0, 8.8]
IDS = ["hook", "gap", "roche", "break", "sea", "ring"]
MUSIC = [("wonder", "D", 0.85), ("mystery", "G", 0.78), ("uneasy", "A", 0.82), ("tense", "D", 0.90), ("dread", "E", 0.90), ("wonder", "D", 0.82)]

CUES = [
    ("whoosh", 0.15, 0.26, 0.0), ("sparkle", 0.5, 0.16, 0.0),
    ("whoosh", 6.1, 0.20, 0.0), ("tick", 6.35, 0.16, -0.1), ("tick", 8.55, 0.16, 0.1),
    ("crack", 13.0, 0.30, 0.0), ("rumble", 13.3, 0.42, 0.0), ("crack", 14.4, 0.34, -0.15),
    ("crack", 15.6, 0.30, 0.15), ("rumble", 16.2, 0.34, 0.0), ("crack", 17.2, 0.34, 0.0),
    ("riser", 18.2, 0.36, 0.0), ("explosion", 20.5, 0.46, 0.0), ("rumble", 20.6, 0.50, 0.0),
    ("whoosh", 21.0, 0.34, 0.1), ("rumble", 22.6, 0.30, -0.1),
    ("whoosh", 22.2, 0.20, 0.12), ("splash", 22.7, 0.36, 0.12),
    ("whoosh", 23.8, 0.20, -0.15), ("splash", 24.3, 0.32, -0.15),
    ("whoosh", 25.2, 0.20, 0.1), ("splash", 25.7, 0.34, 0.1),
    ("whoosh", 26.6, 0.20, -0.1), ("splash", 27.1, 0.34, -0.1),
    ("tick", 27.3, 0.16, 0.0), ("rumble", 27.9, 0.38, 0.0),
    ("whoosh", 28.5, 0.20, 0.15), ("splash", 29.0, 0.36, 0.15),
    ("whoosh", 30.0, 0.20, -0.12), ("splash", 30.5, 0.32, -0.12),
    ("tick", 30.9, 0.16, 0.0), ("rumble", 31.2, 0.36, 0.0),
    ("whoosh", 31.8, 0.20, 0.1), ("splash", 32.3, 0.34, 0.1),
    ("whoosh", 33.4, 0.20, -0.1), ("splash", 33.9, 0.32, -0.1),
    ("whoosh", 35.5, 0.20, 0.12), ("splash", 36.0, 0.34, 0.12),
    ("whoosh", 37.6, 0.20, -0.12), ("splash", 38.1, 0.32, -0.12),
    ("tick", 37.6, 0.18, 0.0), ("sparkle", 38.7, 0.20, 0.0),
    ("whoosh", 40.55, 0.26, 0.22), ("thud", 41.35, 0.42, 0.25), ("crack", 41.36, 0.20, 0.30),
    ("sparkle", 42.6, 0.16, 0.0), ("rumble", 43.2, 0.20, 0.0),
]

LINES = [
    ["What if the Moon was ten kilometers above Earth?", "Let's test it."],
    ["Ten kilometers up.", "Centre to centre: 8,118 kilometers."],
    ["That's inside the Roche limit.", "Solid Moon limit: 9,500 kilometers.", "Too close."],
    ["Tidal pull: 2.6 meters per second squared.", "The Moon's own gravity: 1.6.", "The Moon loses."],
    ["You wouldn't float.", "The Moon's pull on you is under one percent of gravity.", "But the sea rises, and the ground shakes."],
    ["So ten kilometers is far too close.", "The Moon can't stay a Moon.", "It breaks apart into a ring."],
]

OVERLAYS = [
    {"from": 0.18, "to": 4.90, "kind": "question", "text": "What if the Moon was 10 km above Earth?"},
    {"from": 6.35, "to": 8.35, "kind": "number", "text": "Gap: 10 km"},
    {"from": 8.55, "to": 11.65, "kind": "number", "text": "Centre to centre: 8,118 km"},
    {"from": 12.35, "to": 15.35, "kind": "number", "text": "Roche limit: 9,500 km"},
    {"from": 15.65, "to": 18.55, "kind": "number", "text": "8,118 km is inside it"},
    {"from": 19.25, "to": 22.15, "kind": "number", "text": "Tidal pull: 2.6 m/s²"},
    {"from": 22.40, "to": 25.30, "kind": "number", "text": "Moon's own gravity: 1.6 m/s²"},
    {"from": 27.30, "to": 30.40, "kind": "number", "text": "Ocean tide: about 38 km"},
    {"from": 30.90, "to": 34.20, "kind": "number", "text": "Moon's pull on you: 0.7% of gravity"},
    {"from": 37.60, "to": 44.30, "kind": "finding", "text": "At 10 km, the Moon can't stay a Moon. It breaks into a ring."},
    {"from": 42.60, "to": 44.85, "kind": "signature", "text": "What If Lab"},
]

shots = []
for i, sid in enumerate(IDS):
    a, b = START[i], START[i + 1]
    sfx = []
    for name, gt, gain, pan in CUES:
        if a - 0.001 <= gt < b - 0.001:
            sfx.append({"name": name, "at": round(gt - a, 3), "gain": gain, "pan": pan})
    mood, root, gain = MUSIC[i]
    shots.append({
        "id": sid, "scene": "coast", "no_captions": True,
        "ambience": "sea", "amb_gain": 0.42,
        "music": {"mood": mood, "root": root, "gain": gain},
        "params": {"T0": a},
        "sfx": sfx, "lines": LINES[i], "min_s": MIN_S[i],
    })

sc = {
    "title": "What if the Moon was 10 km above Earth?", "aspect": "9:16", "render_profile": "cinematic",
    "seed": 101, "mood": "wonder", "root": "D", "music_gain": 0.52,
    "caption_style": "phrase",
    "voice": {"gender": "male", "name": "am_michael", "rate": 0},
    "shots": shots, "scale": 2, "overlays": OVERLAYS,
}
out = Path(__file__).resolve().parent.parent / "project" / "src" / "videos" / "whatif1" / "script.json"
out.write_text(json.dumps(sc, indent=2, ensure_ascii=False), encoding="utf8")
print("wrote", out)
