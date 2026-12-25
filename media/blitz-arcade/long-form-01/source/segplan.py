#!/usr/bin/env python3
"""segplan.py — 4 encode segment boundaries at shot starts near the quarter marks."""
import json, os
t = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timeline.json')))
F = t['frames']; starts = [s['f0'] for s in t['shots']] + [F]
def near(x): return min(starts, key=lambda s: abs(s - x))
print(near(F * 0.25), near(F * 0.5), near(F * 0.75), F)
