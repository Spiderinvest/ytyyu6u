#!/usr/bin/env python3
# Patches the fitted project10/story.json after plan-scene's shot-fit pass:
# replaces the planner's generic filler shots with directed ones, fixes framing runs,
# and gives the records-room lines their blocking (marks from world.txt).
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'project10', 'story.json')

def S(on, frame, who, face, does, has=None, subject=None, camera=None, **kw):
    sh = {"on": on, "frame": frame, "who": who, "face": face, "does": does}
    if has:
        sh["has"] = [(h if isinstance(h, dict) else {"thing": h}) for h in has]
    if subject: sh["subject"] = subject
    if camera: sh["camera"] = camera
    sh.update(kw)
    return sh

def ONE(on, face, does, who, mood, frame="medium", has=None, cam="front", **kw):
    return S(on, frame, [who], {who: mood}, does, has, subject=who, camera=("front" if cam == 'front' else cam), **kw)

def TWO(on, who, faces, does, frame="wide", has=None, **kw):
    return S(on, frame, who, faces, does, has, **kw)

TOKEN = {"thing": "black token", "hold": True}
SNACK = {"thing": "snack bag", "hold": True}
HERO = {"thing": "legendary hero", "at": [0.4, -9.9], "facing": "camera"}
ARCH = {"thing": "awakening arch", "word": "LEGENDARY", "color": "#ffd21f"}

def main():
    s = json.load(open(P))
    b = s['beats']
    # --- framing fixes ---
    # line 2 arrives in my kitchen: open wide on the family at the table
    b[1]['shots'][0] = TWO(0, ["me", "mom", "dad", "cousin"],
        {"me": "neutral", "mom": "happy", "dad": "smile", "cousin": "blank"},
        "my family sits around the kitchen table as I talk to the camera", frame="wide")
    # line 8 shot 2: medium, not face (three faces in a row with line 9)
    if len(b[7]['shots']) > 1 and b[7]['shots'][1].get('frame') == 'face':
        b[7]['shots'][1]['frame'] = 'medium'
    # framing runs: line 4 shot 3 (li cousin pumps fist) as a close-up, line 16 shot 2 as medium (breaks the 3 wides)
    for sh in b[3]['shots']:
        if sh.get('on') == 'Registry': sh['frame'] = 'face'
    for sh in b[15]['shots']:
        if sh.get('on') == 'family' and sh.get('frame') == 'wide': sh['frame'] = 'medium'
    for sh in b[21]['shots']:
        if sh.get('on') == 'me' and sh.get('frame') == 'face': sh['frame'] = 'medium'
    for sh in b[51]['shots']:
        if sh.get('on') == 'snack' and sh.get('frame') == 'medium': sh['frame'] = 'face'
    for sh in b[32]['shots']:
        if sh.get('on') == 'golden' and sh.get('frame') == 'face': sh['frame'] = 'medium'
    if b[34]['shots'] and b[34]['shots'][0].get('frame') == 'face': b[34]['shots'][0]['frame'] = 'medium'
    for sh in b[58]['shots']:
        if sh.get('on') == 'hurt' and sh.get('frame') == 'face': sh['frame'] = 'medium'
    # line 32 arrives in the records room: open wide
    if b[31]['shots'][0].get('frame') != 'wide':
        sh = b[31]['shots'][0]; sh['frame'] = 'wide'
        sh['does'] = "the officer pulls an old card out of his pocket in the dark records room"
    # --- replace planner filler shots ---
    def repl(n, on, new):
        shots = b[n - 1]['shots']
        for k, sh in enumerate(shots):
            if sh.get('on') == on and sh.get('subject') is None:
                shots[k] = new
                return True
        return False
    repl(2, "started", ONE("started", "neutral", "I point at myself with a flat face across the kitchen table", "me", "neutral"))
    repl(6, "smile", ONE("smile", "happy", "my mum claps her hands at the kitchen table", "mom", "happy", frame="low"))
    repl(7, "everyone", TWO("everyone", ["me", "mom", "dad", "cousin"],
        {"me": "neutral", "mom": "happy", "dad": "smile", "cousin": "blank"},
        "my family looks around the busy hall as everyone waits", frame="medium"))
    repl(37, "too", ONE("too", "grin", "the officer points at his own chest with a proud grin", "officer2", "grin", frame="low"))
    repl(39, "gives", ONE("gives", "smirk", "the man in dark glasses taps the black token with one finger", "clerk", "smirk", has=[TOKEN]))
    repl(40, "offer", TWO("offer", ["officer2", "clerk"], {"officer2": "shock", "clerk": "smirk"},
        "the man in dark glasses leans in with the black token while the officer stares", frame="medium", has=[TOKEN]))
    repl(41, "one", ONE("one", "smirk", "the man in dark glasses grins and shakes the officer's hand", "clerk", "smirk"))
    repl(58, "then", ONE("then", "smirk", "the man in dark glasses takes a breath with a smirk", "clerk", "smirk"))
    repl(61, "cousin", ONE("cousin", "smirk", "I glance at my cousin and shake my head with a smirk", "me", "smirk"))
    # line 44: replace the "someone" filler with a real shot of the officer on "again"
    sh44 = b[43]['shots']
    for k, sh in enumerate(sh44):
        if sh.get('on') == "again" and sh.get('subject') is None:
            sh44[k] = ONE("again", "tear", "the officer looks up at the golden hero with wet eyes", "officer2", "tear",
                          has=[HERO, ARCH])
        elif sh.get('on') == "family":
            sh44[k] = ONE("family", "tear", "the officer points at me and back at the golden hero with wet eyes", "officer2", "tear", frame="face")
    # line 49 shot 2: an action, not an idle
    for sh in b[48]['shots']:
        if sh.get('on') == "Awakenings" and sh.get('who') == ['me']:
            sh['does'] = "I wipe my forehead and stare at the camera with a nervous face"
    # --- registry blocking (in front of the meeting table, not inside it) ---
    def stand(at): return {"at": list(at), "pose": "stand", "facing": "camera"}
    BL_REG = {"me": stand([0.4, -3.6]), "officer": stand([3.8, -3.8]), "officer2": stand([3.8, -3.8]),
              "mom": stand([-6.5, -3.4]), "dad": stand([-9.8, -4.0]), "cousin": stand([-3.4, -2.8]),
              "kid1": stand([8.8, -3.2]), "kid2": stand([11.2, -3.0]), "clerk": stand([5.8, -5.8])}
    BL_HOOK = dict(BL_REG); BL_HOOK["officer2"] = stand([0.4, -3.4]); BL_HOOK["me"] = stand([3.8, -3.8])
    REG = "the registry"
    for i, beat in enumerate(b):
        if beat.get('place') != REG: continue
        hook = (i == 0) or str(beat.get('line', '')).startswith("That was forty years of waiting")
        beat['blocking'] = BL_HOOK if hook else BL_REG
        for sh in beat['shots']:
            for h in sh.get('has', []):
                if h.get('thing') == 'legendary hero':
                    h['at'] = [0.4, -6.0]; h['facing'] = 'camera'
                elif h.get('thing') == 'awakening arch':
                    h['at'] = [0.4, -5.9]; h['facing'] = 'camera'
    # --- records room blocking (set after the world map is read) ---
    BL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blocking_records.json')
    if os.path.exists(BL) and len(sys.argv) > 1 and sys.argv[1] == '--with-blocking':
        blk = json.load(open(BL))
        for n in range(32, 47):
            b[n - 1]['blocking'] = blk
            for sh in b[n - 1]['shots']:
                for h in sh.get('has', []):
                    if h.get('thing') == 'legendary hero':
                        h['at'] = [-3.4, -6.2]; h['facing'] = 'camera'
                    elif h.get('thing') == 'awakening arch':
                        h['at'] = [-3.6, -8.3]; h['facing'] = 'camera'
    # --- plain bottom subtitles (custom/subtitle.js) on every shot of every spoken line ---
    s['captions'] = False
    s.setdefault('caption', {})['y'] = 1.5   # engine caption off-screen; custom/subtitle.js draws the plain bottom subtitles
    keys = {k.lower() for k in s.get('keys', [])}
    T = json.load(open(os.path.join(ROOT, 'project10', 'voice', 'timing.json')))
    for i, beat in enumerate(b):
        if not beat.get('line'):
            continue
        tl = T['lines'][i]
        words = tl.get('words') or []
        chunks, cur = [], []
        def flush():
            if cur:
                chunks.append({"t": round(max(0.0, cur[0][1] - tl['start']), 2), "w": [[t, k] for t, k, _ in cur]})
                cur.clear()
        for w in words:
            raw = w['word'].strip()
            disp = raw.replace('.', '').replace(',', '').replace('"', '').replace('“', '').replace('”', '')
            bare = ''.join(ch for ch in disp.lower() if ch.isalnum() or ch == "'")
            if not bare:
                continue
            key = bare in keys
            if key: disp = disp.upper()
            cur.append((disp, w['start'], key))
            if len(cur) >= 3 or raw[-1:] in '.,!?':
                flush()
        flush()
        if i == 0:   # no caption under the hook text in the first second
            chunks = [c for c in chunks if c['t'] >= 1.02]
        if not chunks:
            continue
        for sh in beat['shots']:
            hs = [h for h in sh.get('has', []) if h.get('thing') != 'subtitle']
            hs.append({"thing": "subtitle", "chunks": chunks})
            sh['has'] = hs
    json.dump(s, open(P, 'w'), ensure_ascii=False, indent=1)
    print('patched story.json')

if __name__ == '__main__':
    main()
