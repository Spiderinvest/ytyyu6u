"""Validate video scripts and their scene references before expensive audio/render work.

Run from the mini-engine root: python tools/preflight.py [video-slug]
Uses only the Python standard library.
"""
import json
import re
import sys
from pathlib import Path

ASPECTS = {
    "retro": {"9:16": (270, 480, 4), "16:9": (480, 270, 4), "1:1": (360, 360, 3), "4:5": (216, 270, 5)},
    "cinematic": {"9:16": (540, 960, 2), "16:9": (960, 540, 2), "1:1": (720, 720, 1), "4:5": (432, 540, 2)},
}
ROOT = Path("src") / "videos"


def validate(folder: Path):
    errors = []
    script_path = folder / "script.json"
    scenes_path = folder / "scenes.js"
    if not script_path.is_file():
        return [f"{folder.name}: missing script.json"], None
    if not scenes_path.is_file():
        return [f"{folder.name}: missing scenes.js"], None
    try:
        script = json.loads(script_path.read_text(encoding="utf-8-sig"))
    except Exception as exc:
        return [f"{folder.name}: invalid JSON: {exc}"], None

    profile = script.get("render_profile", "retro")
    aspect = script.get("aspect", "9:16")
    if profile not in ASPECTS:
        errors.append(f"unknown render_profile {profile!r}; choose retro or cinematic")
        size = None
    elif aspect not in ASPECTS[profile]:
        errors.append(f"unsupported aspect {aspect!r} for profile {profile!r}")
        size = None
    else:
        w, h, scale = ASPECTS[profile][aspect]
        size = f"{w * scale}x{h * scale}"

    shots = script.get("shots")
    if not isinstance(shots, list) or not shots:
        errors.append("script must contain a non-empty shots array")
        shots = []
    ids = [shot.get("id") for shot in shots if isinstance(shot, dict)]
    if len(ids) != len(set(ids)):
        errors.append("shot ids must be unique")

    source = scenes_path.read_text(encoding="utf-8")
    block = source.split("export const scenes = {", 1)[-1]
    scene_block = block.split("\n};", 1)[0]
    scene_names = set(re.findall(r"^  ([A-Za-z_$][\w$]*)\s*\(ctx\b", scene_block, re.M))
    for index, shot in enumerate(shots):
        if not isinstance(shot, dict):
            errors.append(f"shot {index}: expected an object")
            continue
        sid = shot.get("id", f"#{index}")
        scene = shot.get("scene")
        if not isinstance(scene, str) or scene not in scene_names:
            errors.append(f"shot {sid}: scene {scene!r} is not defined in scenes.js")
        lines = shot.get("lines", [])
        if not isinstance(lines, list) or any(not isinstance(line, str) for line in lines):
            errors.append(f"shot {sid}: lines must be an array of strings")
        if shot.get("min_s", 0) < 0:
            errors.append(f"shot {sid}: min_s cannot be negative")
        for field in ["amb_gain"]:
            value = shot.get(field, 0.5)
            if not isinstance(value, (int, float)) or not 0 <= value <= 1:
                errors.append(f"shot {sid}: {field} must be between 0 and 1")
        for cue in shot.get("sfx", []):
            value = cue.get("gain", 0.6)
            if not isinstance(value, (int, float)) or not 0 <= value <= 1:
                errors.append(f"shot {sid}: SFX gain must be between 0 and 1")

    return errors, {"slug": folder.name, "profile": profile, "aspect": aspect, "delivery": size, "shots": len(shots), "scenes": len(scene_names)}


def main():
    if len(sys.argv) > 2:
        raise SystemExit("usage: python tools/preflight.py [video-slug]")
    folders = [ROOT / sys.argv[1]] if len(sys.argv) == 2 else sorted(p for p in ROOT.iterdir() if p.is_dir())
    if not folders:
        raise SystemExit("No video projects found.")
    failed = False
    for folder in folders:
        errors, summary = validate(folder)
        if errors:
            failed = True
            print(f"FAIL {folder.name}")
            for error in errors:
                print(f"  - {error}")
        else:
            print(f"OK   {summary['slug']}: {summary['profile']} / {summary['aspect']} / {summary['delivery']} / {summary['shots']} shots / {summary['scenes']} scenes")
    if failed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
