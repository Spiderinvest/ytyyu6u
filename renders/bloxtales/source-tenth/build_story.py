#!/usr/bin/env python3
# Builds project10/story.json for BloxTales Short 10 "The Officer".
# World bible (seed 3): everyone turns into their game character on their 16th birthday, at 16:00, at a public
# Awakening run by the Registry. The Roll gives a class: Legendary, Rare, Common, NPC or Glitch. A re-roll is illegal
# and sold on the black market. The narrator rolls LEGENDARY. The tired officer who has done ten thousand Awakenings
# stops, takes his glasses off, asks the narrator's full name and the grandfather's name, and cries: the golden hero is
# the officer's own old Legendary, lost to a black-market re-roll forty years ago, and the machine has been putting it
# back into the same family line ever since for the one kid who will keep it.
# Run with --no-card first (for the voice), then run pad_card.py, then run without the flag.
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project10', 'story.json')
NO_CARD = '--no-card' in sys.argv

def S(on, frame, who, face, does, has=None, subject=None, camera=None, **kw):
    sh = {"on": on, "frame": frame, "who": who, "face": face, "does": does}
    if has:
        sh["has"] = [(h if isinstance(h, dict) else {"thing": h}) for h in has]
    if subject: sh["subject"] = subject
    if camera: sh["camera"] = camera
    sh.update(kw)
    return sh

def ONE(on, face, does, who, mood, frame="medium", has=None, cam="front", **kw):
    """single-person shot, directed straight on so the face always reads"""
    return S(on, frame, [who], {who: mood}, does, has, subject=who, camera=cam, **kw)

def TWO(on, who, faces, does, frame="wide", has=None, **kw):
    """two or more people in one picture: the room-aware group camera, never a directed subject"""
    return S(on, frame, who, faces, does, has, **kw)

def B(line, place, shots, time=None, blocking=None, **kw):
    b = {"line": line, "place": place, "scene": "story", "style": "town", "shots": shots}
    if time: b["time"] = time
    if blocking: b["blocking"] = blocking
    b.update(kw)
    toks = [re.sub(r"[^a-z0-9'-]", "", w.lower()) for w in line.split()]
    for sh in shots:
        if isinstance(sh["on"], str):
            if sh["on"].lower() not in toks:
                raise SystemExit(f"on word {sh['on']!r} not in line: {line}")
    return b

REG = "the registry"; HOME = "my kitchen"; ARCHV = "the records room"
CLIP = {"thing": "clipboard", "hold": True}
TOKEN = {"thing": "black token", "hold": True}
CARD = {"thing": "old card", "hold": True}
SNACK = {"thing": "snack bag", "hold": True}
GLASSES = {"thing": "officer glasses", "hold": True}
HOOKTXT = {"thing": "hook text", "text": "HAPPY BIRTHDAY"}
CLOCK = {"thing": "clock", "at": "wall", "from": "15:55", "to": "16:00", "spin": 0.8, "size": 1.35}
def ARCH(word, color=None):
    d = {"thing": "awakening arch", "word": word, "at": [0.4, -5.9]}
    if color: d["color"] = color
    return d
def HERO(size=None):
    d = {"thing": "legendary hero", "at": [0.4, -6.0], "facing": "camera"}
    if size: d["size"] = size
    return d

KNEEL = [{"on": 0, "pose": "kneel", "ease": "smooth"}]
EAT = [{"on": 0, "pose": "eat_at_face"}]

beats = [
 # ---------------- HOOK: the officer on his knees, the glowing hero above him, the family filming ----------------
 B("My sixteenth birthday ended with a grown man crying on the Registry floor.", REG, [
   S(0, "wide", ["officer2", "me", "mom", "dad", "cousin"], {"officer2": "cry", "me": "blank", "mom": "shock", "dad": "happy", "cousin": "blank"},
     "the Registry officer kneels on the hall floor in tears under my glowing golden hero while my family films him",
     has=[HOOKTXT, HERO()], subject="officer2", camera="front", act={"officer2": KNEEL}),
   TWO("crying", ["mom", "dad", "cousin"], {"mom": "shock", "dad": "happy", "cousin": "blank"},
     "my mum and dad hold up their phones filming while my cousin stays by her snack bag", has=[SNACK]),
   ONE("floor", "shock", "I stare down at the crying officer with my mouth open", "me", "shock", frame="face")]),
 B("Let me explain. It started that morning.", REG, [
   ONE(0, "neutral", "I look straight into the camera with a flat face", "me", "neutral", frame="face"),
   ONE("explain", "sweat", "I take a breath and point at the camera", "me", "sweat", frame="medium")]),
 # ---------------- HOME: the morning of the Awakening ----------------
 B("In this world, everyone turns into their game character on their sixteenth birthday.", HOME, [
   TWO(0, ["mom", "dad", "me", "cousin"], {"mom": "happy", "dad": "smile", "me": "neutral", "cousin": "blank"},
     "my family sits around the kitchen table on my sixteenth birthday", frame="wide"),
   ONE("turns", "happy", "my mum beams at me across the kitchen table", "mom", "happy"),
   ONE("birthday", "nervous", "I look at the camera with a nervous face on my birthday", "me", "nervous", frame="face")], time="morning"),
 B("At sixteen hundred hours. In public. Run by the Registry.", HOME, [
   S(0, "face", [], {}, "the kitchen wall clock sweeps to four o'clock in the afternoon", [CLOCK], subject="clock", camera="front"),
   TWO("public", ["mom", "dad", "cousin"], {"mom": "happy", "dad": "smile", "cousin": "grin"},
     "my mum, my dad and my cousin get up from the kitchen table ready to go", frame="medium"),
   ONE("Registry", "excited", "my cousin pumps her fist with her red snack bag", "cousin", "grin", has=[SNACK])], time="morning"),
 B("The whole family came to watch.", HOME, [
   ONE(0, "happy", "my mum smiles proudly at the camera", "mom", "happy"),
   ONE("family", "smile", "my dad gives me a thumbs up at the table", "dad", "smile"),
   ONE("watch", "grin", "my cousin grins with a crisp in her hand", "cousin", "grin", has=[SNACK])], time="morning"),
 B("My mum brought a big smile. My dad brought his phone. My cousin brought snacks.", HOME, [
   ONE(0, "happy", "my mum smiles wide at the kitchen table", "mom", "happy"),
   ONE("phone", "smile", "my dad holds up his phone at the table", "dad", "smile"),
   ONE("snacks", "grin", "my cousin shakes her red snack bag with a grin", "cousin", "grin", has=[SNACK])], time="morning"),
 # ---------------- THE REGISTRY: the hall, the arch, the Roll ----------------
 B("The Registry hall was full. Everyone was waiting for their Awakening.", REG, [
   TWO(0, ["me", "mom", "dad", "cousin", "officer", "kid1", "kid2"], {"me": "neutral", "mom": "happy", "dad": "smile", "cousin": "blank", "officer": "bored", "kid1": "happy", "kid2": "grin"},
     "families wait in the Registry hall in front of the big golden awakening arch", frame="wide"),
   S("Awakening", "wide", [], {}, "the golden awakening arch glows at the back of the Registry hall", [ARCH("SCANNING", "#49b6ff")], subject="awakening arch", camera="front")]),
 B("The officer running the machine had done ten thousand Awakenings.", REG, [
   ONE(0, "bored", "the tired officer in glasses stands beside the arch holding a clipboard", "officer", "bored", frame="wide", has=[CLIP]),
   ONE("thousand", "blank", "the officer stares ahead with a flat, tired face", "officer", "blank", frame="face"),
   ONE("Awakenings", "bored", "the officer taps his clipboard without looking up", "officer", "bored")]),
 B("He never changed his face once.", REG, [
   ONE(0, "blank", "the officer's face stays completely flat", "officer", "blank", frame="face"),
   ONE("face", "smirk", "I squint and copy the officer's flat face", "me", "smirk", frame="face"),
   ONE("once", "bored", "my cousin rolls her eyes with her snack bag", "cousin", "bored", has=[SNACK])]),
 B("The machine reads you, and the Roll gives you a class.", REG, [
   S(0, "wide", [], {}, "the awakening arch hums and its golden ring pulses", [ARCH("SCANNING", "#49b6ff")], subject="awakening arch", camera="front"),
   ONE("class", "bored", "the officer points his clipboard at the glowing arch", "officer", "bored", has=[CLIP])]),
 B("Legendary. Rare. Common. NPC. Or Glitch.", REG, [
   S(0, "wide", [], {}, "the arch screen flashes LEGENDARY in gold", [ARCH("LEGENDARY", "#ffd21f")], subject="awakening arch", camera="front"),
   S("Rare", "face", [], {}, "the arch screen flashes RARE in blue", [ARCH("RARE", "#49b6ff")], subject="awakening arch", camera="front"),
   S("Common", "face", [], {}, "the arch screen flashes COMMON in green", [ARCH("COMMON", "#7ee08a")], subject="awakening arch", camera="front"),
   S("Glitch", "wide", [], {}, "the arch screen glitches red and flashes GLITCH", [ARCH("GLITCH", "#ff4b3a")], subject="awakening arch", camera="front")]),
 B("Everyone in the hall was hoping for Legendary. Especially my mum.", REG, [
   TWO(0, ["kid1", "kid2"], {"kid1": "happy", "kid2": "grin"}, "two kids bounce on their heels in the hall waiting for their turn", frame="medium"),
   ONE("Legendary", "happy", "my dad grins up at the golden arch", "dad", "happy"),
   ONE("Especially", "love", "my mum clasps her hands together with a dreamy smile", "mom", "love", act={"mom": [{"on": 0, "pose": "adore_chin"}]})]),
 B("My turn. I put my hand on the scanner.", REG, [
   ONE(0, "nervous", "I step up to the awakening arch with a nervous face", "me", "nervous", frame="wide", has=[ARCH("SCANNING", "#49b6ff")]),
   S("hand", "medium", ["me"], {"me": "nervous"}, "I press my palm flat on the glowing scanner pad", [ARCH("SCANNING", "#49b6ff")], subject="awakening arch", camera="front"),
   ONE("scanner", "sweat", "I look at the scanner with a sweating face", "me", "sweat", frame="face")]),
 B("The machine made a sound like a hundred angry modems.", REG, [
   S(0, "wide", [], {}, "the awakening arch rattles and its golden ring flickers", [ARCH("SCANNING", "#49b6ff")], subject="awakening arch", camera="front"),
   ONE("sound", "worried", "I pull my hand back from the scanner", "me", "worried"),
   ONE("modems", "confused", "my dad raises one eyebrow at the noisy arch", "dad", "confused", frame="face")]),
 B("Then the screen went gold, and one word came out.", REG, [
   S(0, "wide", [], {}, "the arch screen goes bright gold", [ARCH("LEGENDARY", "#ffd21f")], subject="awakening arch", camera="front"),
   ONE("gold", "shock", "I stare up at the golden screen with my mouth open", "me", "shock", frame="face"),
   ONE("word", "shock", "my mum gasps and covers her mouth", "mom", "shock", frame="face")]),
 B("Legendary. My whole family screamed.", REG, [
   S(0, "wide", [], {}, "the arch screen shows one huge word: LEGENDARY", [ARCH("LEGENDARY", "#ffd21f")], subject="awakening arch", camera="front"),
   TWO("family", ["mom", "dad", "cousin"], {"mom": "happy", "dad": "grin", "cousin": "grin"}, "my mum, my dad and my cousin jump and cheer", frame="wide"),
   ONE("screamed", "shock", "I stare up at the golden screen with my mouth open", "me", "shock", frame="face")]),
 B("A golden hero appeared in the arch, and the whole hall went up.", REG, [
   S(0, "wide", [], {}, "the golden hero character appears glowing in front of the arch", [HERO(), ARCH("LEGENDARY", "#ffd21f")], subject="legendary hero", camera="front"),
   TWO("hall", ["mom", "dad", "cousin", "kid1", "kid2"], {"mom": "happy", "dad": "grin", "cousin": "grin", "kid1": "happy", "kid2": "happy"}, "my family and two kids cheer and film with their phones", frame="wide"),
   S("up", "wide", [], {}, "the glowing golden hero hovers above the scanner pad", [HERO(), ARCH("LEGENDARY", "#ffd21f")], subject="legendary hero", camera="front"),
   ONE("appeared", "shock", "I stare at the glowing golden hero with my mouth open", "me", "shock", frame="medium", has=[HERO()])]),
 B("My mum was already filming. My dad was already crying.", REG, [
   ONE(0, "happy", "my mum holds her phone up high, filming the golden hero", "mom", "happy"),
   ONE("filming", "grin", "my mum grins behind her phone", "mom", "grin", frame="face"),
   ONE("crying", "tear", "my dad wipes a happy tear with a big smile", "dad", "tear", frame="face")]),
 B("Then the officer stopped.", REG, [
   ONE(0, "blank", "the officer freezes with his clipboard in mid air", "officer", "blank", has=[CLIP]),
   ONE("stopped", "shock", "the officer's flat face cracks and his eyes go wide", "officer", "shock", frame="face")]),
 B("He took his glasses off.", REG, [
   ONE(0, "confused", "the officer reaches up to his face with a confused look", "officer", "confused"),
   ONE("glasses", "shock", "the officer lifts his hand to his glasses", "officer", "shock", frame="face"),
   ONE("off", "tear", "the officer without his glasses stares at the golden hero with watery eyes", "officer2", "tear", frame="face", has=[GLASSES])]),
 B("He stared at the golden hero like he had seen a ghost.", REG, [
   ONE(0, "shock", "the officer without his glasses stares at the golden hero", "officer2", "shock", frame="face", has=[GLASSES]),
   ONE("hero", "tear", "the officer looks at the golden hero with a tearful face", "officer2", "tear", frame="medium", has=[GLASSES]),
   ONE("ghost", "cry", "the officer's eyes fill with tears and his lip trembles", "officer2", "cry", frame="face", has=[GLASSES])]),
 B("He looked at the golden hero. Then at me. Then back at the hero.", REG, [
   ONE(0, "tear", "the officer stares at the golden hero with wide wet eyes", "officer2", "tear", frame="face", has=[GLASSES]),
   ONE("me", "shock", "the officer turns his head to stare at me", "officer2", "shock", frame="face", has=[GLASSES]),
   ONE("hero", "cry", "the officer looks back at the golden hero and his chin wobbles", "officer2", "cry", frame="face", has=[GLASSES])]),
 B("He asked my full name. I told him.", REG, [
   ONE(0, "worried", "the officer leans in and asks me something with a shaking voice", "officer2", "worried", has=[GLASSES]),
   ONE("name", "confused", "I answer with a confused face", "me", "confused", frame="face"),
   ONE("told", "tear", "the officer nods slowly with wet eyes", "officer2", "tear", frame="face", has=[GLASSES])]),
 B("He wrote my name on his clipboard. His hand shook.", REG, [
   ONE(0, "worried", "the officer writes on his clipboard with a shaky hand", "officer2", "worried", has=[CLIP], act={"officer2": [{"on": 0, "pose": "write_lap"}, {"on": "shook", "loop": "scribble"}]}),
   ONE("hand", "tear", "the officer stares at his own shaking hand", "officer2", "tear", frame="face", has=[CLIP])]),
 B("Then he asked for my grandfather's name.", REG, [
   ONE(0, "worried", "the officer asks me another question with a trembling lip", "officer2", "worried", has=[GLASSES]),
   ONE("grandfather's", "confused", "I blink at the officer with a confused face", "me", "confused", frame="face"),
   ONE("name", "cry", "the officer's eyes fill with tears as he waits for my answer", "officer2", "cry", frame="face", has=[GLASSES])]),
 B("I told him. The whole hall went quiet.", REG, [
   ONE(0, "neutral", "I say my grandfather's name with a straight face", "me", "neutral", frame="face"),
   TWO("hall", ["mom", "dad", "cousin", "kid1", "kid2"], {"mom": "worried", "dad": "confused", "cousin": "blank", "kid1": "blank", "kid2": "confused"}, "the hall goes quiet and everyone looks at the officer", frame="wide"),
   ONE("quiet", "blank", "the officer stares at me in silence", "officer2", "blank", frame="face", has=[GLASSES])]),
 B("One cousin kept eating her snack. The room could have caught fire.", REG, [
   ONE(0, "blank", "my cousin calmly eats from her red snack bag", "cousin", "blank", has=[SNACK], act={"cousin": EAT}),
   ONE("snack", "happy", "my cousin crunches a crisp with a happy face", "cousin", "happy", has=[SNACK]),
   ONE("fire", "shock", "my dad stares at my cousin with a shocked face", "dad", "shock", frame="face")]),
 B("Then the officer cried.", REG, [
   ONE(0, "cry", "the officer's face crumples and tears run down his cheeks", "officer2", "cry", frame="face", has=[GLASSES]),
   ONE("cried", "tear", "a big tear rolls down the officer's chin", "officer2", "tear", frame="face", has=[GLASSES])]),
 B("Not a little. He sat down on the floor and cried like a baby.", REG, [
   ONE(0, "cry", "the officer kneels down on the hall floor with a crying face", "officer2", "cry", frame="wide", act={"officer2": KNEEL}, has=[GLASSES]),
   ONE("floor", "blank", "the officer is on his knees on the floor, sobbing", "officer2", "blank", frame="medium", act={"officer2": KNEEL}, has=[GLASSES]),
   ONE("baby", "cry", "the officer cries harder with his head down", "officer2", "cry", frame="face", act={"officer2": KNEEL}, has=[GLASSES])]),
 B("My mum offered him a tissue. My dad offered him a chair.", REG, [
   ONE(0, "worried", "my mum steps forward holding her phone out like a tissue", "mom", "worried"),
   ONE("tissue", "confused", "my dad points at an empty chair in the hall", "dad", "confused"),
   ONE("chair", "cry", "the officer stays on his knees and cries", "officer2", "cry", frame="medium", act={"officer2": KNEEL}, has=[GLASSES])]),
 B("My cousin offered him a crisp.", REG, [
   ONE(0, "happy", "my cousin holds her red snack bag out toward the officer", "cousin", "happy", has=[SNACK]),
   ONE("crisp", "cry", "the officer cries even harder at the crisp", "officer2", "cry", frame="face", act={"officer2": KNEEL}, has=[GLASSES])]),
 B("He pulled a card out of his pocket. It was old and cracked.", REG, [
   ONE(0, "worried", "the officer pulls an old card out of his pocket", "officer2", "worried", has=[CARD]),
   ONE("pocket", "tear", "the officer holds up the old cracked card with a shaking hand", "officer2", "tear", frame="medium", has=[CARD]),
   S("cracked", "face", ["officer2"], {"officer2": "tear"}, "the old cracked card in the officer's hand shows a golden hero and the word LEGENDARY", [CARD], subject="old card", camera="front")]),
 B("It had a picture of my golden character on it.", REG, [
   S(0, "face", ["officer2"], {"officer2": "tear"}, "close on the old card: a golden hero and the word LEGENDARY", [CARD], subject="old card", camera="front"),
   ONE("golden", "shock", "I lean in and stare at the card with wide eyes", "me", "shock", frame="face"),
   ONE("character", "shock", "my mum covers her mouth in shock", "mom", "shock", frame="face")]),
 B("The officer held the card up beside the golden hero. They matched.", REG, [
   ONE(0, "tear", "the officer holds the old card up beside the golden hero", "officer2", "tear", has=[CARD, HERO()], frame="medium"),
   S("card", "face", ["officer2"], {"officer2": "tear"}, "the old card shows the same golden hero that hovers beside it", [CARD], subject="old card", camera="front"),
   ONE("matched", "shock", "I look from the card to the golden hero in shock", "me", "shock", frame="face", has=[HERO()])]),
 B("And a date. Forty years ago.", REG, [
   S(0, "face", ["officer2"], {"officer2": "tear"}, "the cracked old card in the officer's hand", [CARD], subject="old card", camera="front"),
   ONE("date", "tear", "the officer nods with tears in his eyes", "officer2", "tear", frame="face", has=[CARD]),
   ONE("ago", "confused", "my dad scratches his head", "dad", "confused", frame="face")]),
 B("Because forty years ago, that character was his.", REG, [
   ONE(0, "tear", "the officer presses the old card to his chest and nods with tears", "officer2", "tear", has=[CARD]),
   ONE("his", "shock", "I look from the golden hero to the officer with a shocked face", "me", "shock", frame="face", has=[HERO()]),
   S("character", "wide", ["officer2", "me"], {"officer2": "tear", "me": "shock"}, "the glowing golden hero hovers beside the crying officer and me", [HERO()], subject="legendary hero", camera="front")]),
 B("He rolled Legendary too. He was the pride of the whole town.", REG, [
   ONE(0, "grin", "the officer stands tall beside the golden hero with a proud grin", "officer2", "grin", has=[HERO()]),
   S("Legendary", "wide", ["officer2"], {"officer2": "grin"}, "the golden hero glows beside the grinning officer", [HERO(), ARCH("LEGENDARY", "#ffd21f")], subject="legendary hero", camera="front"),
   ONE("town", "smile", "the officer pats his chest with a proud smile", "officer2", "smile")]),
 B("Then a man with dark glasses offered him a re-roll.", REG, [
   ONE(0, "smirk", "a man in dark glasses and a dark suit steps forward holding a black glowing token", "clerk", "smirk", has=[TOKEN]),
   ONE("offered", "nervous", "the officer stares at the black token with a nervous face", "officer2", "nervous", frame="face")]),
 B("A re-roll is illegal. It gives you a new class. For a price.", REG, [
   S(0, "face", ["clerk"], {"clerk": "smirk"}, "the man in dark glasses holds up the black glowing RE-ROLL token", [TOKEN], subject="black token", camera="front"),
   ONE("illegal", "smirk", "the man in dark glasses grins a sly grin", "clerk", "grin", frame="face"),
   ONE("price", "worried", "the officer looks at the black token with a worried face", "officer2", "worried", frame="face")]),
 B("The man in dark glasses had a special offer. One re-roll, any class.", REG, [
   ONE(0, "smirk", "the man in dark glasses holds up the black token with a sly grin", "clerk", "smirk", has=[TOKEN]),
   S("any", "face", ["clerk"], {"clerk": "grin"}, "close on the black glowing RE-ROLL token in his hand", [TOKEN], subject="black token", camera="front"),
   ONE("class", "nervous", "the officer bites his lip and looks at the token", "officer2", "nervous", frame="face")]),
 B("He took the deal. One re-roll, for his Legendary.", REG, [
   ONE(0, "determined", "the officer reaches out and takes the black token", "officer2", "determined", has=[TOKEN]),
   ONE("deal", "grin", "the man in dark glasses grins and shakes the officer's hand", "clerk", "grin", frame="medium"),
   S("Legendary", "wide", ["officer2"], {"officer2": "nervous"}, "the black token glows red in the officer's hand", [TOKEN], subject="black token", camera="front")]),
 B("The re-roll took his Legendary. It gave him a Common.", REG, [
   S(0, "wide", [], {}, "the arch screen flashes COMMON in green", [ARCH("COMMON", "#7ee08a")], subject="awakening arch", camera="front"),
   ONE("Legendary", "shock", "the officer stares at his empty hands in shock", "officer2", "shock", frame="face"),
   ONE("Common", "sad", "the officer's face falls as he looks at the green screen", "officer2", "sad")]),
 B("The machine kept the Legendary safe. And it has been waiting ever since.", REG, [
   S(0, "wide", [], {}, "the golden hero hovers in front of the arch screen that reads LEGENDARY", [HERO(), ARCH("LEGENDARY", "#ffd21f")], subject="legendary hero", camera="front"),
   ONE("safe", "tear", "the officer looks up at the golden hero with watery eyes", "officer2", "tear"),
   ONE("ever", "sad", "the officer lowers his head with a sad face", "officer2", "sad", frame="face")]),
 B("So the machine tried again. Same family. New kid. Every single time.", REG, [
   S(0, "wide", [], {}, "the golden hero hovers in front of the arch screen that reads LEGENDARY", [HERO(), ARCH("LEGENDARY", "#ffd21f")], subject="legendary hero", camera="front"),
   ONE("family", "tear", "the officer looks at my family with wet eyes", "officer2", "tear"),
   ONE("kid", "confused", "I look at the golden hero with a confused face", "me", "confused", frame="face")]),
 B("Waiting for one kid in the same family line who would keep it.", REG, [
   ONE(0, "tear", "the officer turns and looks at me with wet eyes", "officer2", "tear"),
   ONE("kid", "confused", "I point at myself with a confused face", "me", "confused", frame="face"),
   S("keep", "wide", ["me"], {"me": "confused"}, "the glowing golden hero hovers right beside me", [HERO()], subject="legendary hero", camera="front")]),
 B("Because every other kid in my family sold it for a re-roll too.", REG, [
   ONE(0, "nervous", "my mum laughs nervously and hides her face", "mom", "nervous"),
   ONE("family", "smirk", "my dad shrugs with a guilty smirk", "dad", "smirk"),
   ONE("too", "blank", "my cousin freezes with a crisp halfway to her mouth", "cousin", "blank", has=[SNACK], act={"cousin": EAT})]),
 B("That was forty years of waiting. In one hall. In front of everyone.", REG, [
   S(0, "wide", ["officer2", "me", "mom", "dad", "cousin"], {"officer2": "cry", "me": "blank", "mom": "shock", "dad": "smile", "cousin": "blank"},
     "the officer kneels on the hall floor crying while the golden hero floats above him and my family films", [HERO()], subject="officer2", camera="front", act={"officer2": KNEEL}),
   ONE("hall", "cry", "the officer kneels on the floor sobbing with the golden hero behind him", "officer2", "cry", frame="medium", act={"officer2": KNEEL}),
   ONE("everyone", "shock", "my mum films with her mouth open", "mom", "shock")]),
 B("Ten thousand Awakenings. He had never seen his hero come back.", REG, [
   ONE(0, "tear", "the officer wipes his eyes and looks up at the golden hero", "officer2", "tear", frame="medium", has=[HERO()]),
   ONE("never", "shock", "I watch the officer with a shocked face", "me", "shock", frame="face"),
   ONE("back", "cry", "the officer smiles through tears at the golden hero", "officer2", "cry", frame="face")]),
 B("He asked if I had ten thousand more Awakenings in me.", REG, [
   ONE(0, "cry", "the officer on his knees looks up at me with a tearful face", "officer2", "cry", act={"officer2": KNEEL}),
   ONE("Awakenings", "nervous", "I sweat and look at the camera", "me", "nervous", frame="face")]),
 B("I told him I would try.", REG, [
   ONE(0, "smile", "I give the officer a small smile", "me", "smile"),
   ONE("try", "cry", "the officer cries harder and nods", "officer2", "cry", frame="face", act={"officer2": KNEEL})]),
 B("He wiped his nose on his sleeve. My mum kept filming.", REG, [
   ONE(0, "cry", "the officer wipes his nose on his sleeve", "officer2", "cry", act={"officer2": KNEEL}),
   ONE("sleeve", "determined", "the officer sniffs and sets his jaw", "officer2", "determined", frame="face"),
   ONE("filming", "happy", "my mum keeps her phone up and films every second", "mom", "happy")]),
 B("He cried harder. My cousin finished her snack.", REG, [
   ONE(0, "cry", "the officer kneels on the floor crying into his hands", "officer2", "cry", act={"officer2": KNEEL}),
   ONE("snack", "happy", "my cousin shakes the last crisps out of her red bag", "cousin", "happy", has=[SNACK])]),
 B("My mum filmed the whole thing in portrait mode.", REG, [
   ONE(0, "happy", "my mum holds her phone sideways, then turns it upright with a grin", "mom", "happy"),
   ONE("portrait", "grin", "my mum grins as she films the crying officer", "mom", "grin"),
   ONE("mode", "bored", "my dad films too with a flat face", "dad", "bored")]),
 B("Then the officer stood up and wiped his eyes.", REG, [
   ONE(0, "cry", "the officer gets up from the floor with a tearful face", "officer2", "cry", frame="wide", has=[GLASSES]),
   ONE("eyes", "determined", "the officer stands tall and wipes his face with a determined look", "officer2", "determined", frame="medium", has=[GLASSES])]),
 B("He put his glasses back on and looked at the whole hall.", REG, [
   ONE(0, "neutral", "the officer lifts his glasses toward his face with a flat face", "officer2", "neutral", frame="medium", has=[GLASSES]),
   ONE("hall", "determined", "the officer with his glasses on looks out at the whole hall", "officer", "determined", frame="wide")]),
 B("He said that character is the only Legendary the machine ever kept.", REG, [
   ONE(0, "determined", "the officer holds up his clipboard and speaks to the hall", "officer", "determined", has=[CLIP]),
   ONE("kept", "cry", "the officer's eyes fill with tears again", "officer", "cry", frame="face")]),
 B("Then he told me to keep it safe.", REG, [
   ONE(0, "determined", "the officer points at me with a stern face", "officer", "determined", has=[CLIP]),
   ONE("safe", "nervous", "I nod slowly with a nervous face", "me", "nervous", frame="face")]),
 B("The whole hall went quiet. Then the man in dark glasses booed.", REG, [
   TWO(0, ["mom", "dad", "cousin", "kid1", "kid2"], {"mom": "blank", "dad": "blank", "cousin": "blank", "kid1": "blank", "kid2": "blank"}, "the whole hall stands still and quiet", frame="wide"),
   ONE("booed", "mad", "the man in dark glasses boos with his arms crossed", "clerk", "mad", frame="face", act={"clerk": [{"on": 0, "pose": "arms_crossed"}]}),
   ONE("glasses", "smirk", "I glance at the man in dark glasses with a smirk", "me", "smirk", frame="face")]),
 B("He smiled. It looked like it hurt.", REG, [
   ONE(0, "smile", "the officer tries a small smile", "officer", "smile", frame="face"),
   ONE("hurt", "confused", "the officer's smile wobbles into a confused frown", "officer", "confused", frame="face")]),
 B("The hall clapped. My cousin asked if she could trade it for a crisp.", REG, [
   ONE(0, "sad", "the man in dark glasses sulks with folded arms while the hall claps", "clerk", "sad", act={"clerk": [{"on": 0, "pose": "arms_crossed"}]}),
   ONE("asked", "happy", "my cousin holds her snack bag up toward me with a hopeful grin", "cousin", "happy", has=[SNACK]),
   ONE("crisp", "smirk", "I look at my cousin and shrug with a smirk", "me", "smirk", frame="face")]),
 B("He waited forty years to hand me his Legendary. My cousin asked if it was still for sale.", REG, [
   ONE(0, "tear", "the officer wipes his eyes with a soft tearful smile", "officer", "tear", frame="face"),
   ONE("hand", "smile", "I stand next to the glowing golden hero with a proud smile", "me", "smile", has=[HERO()]),
   ONE("sale", "grin", "my cousin grins and holds up her snack bag", "cousin", "grin", has=[SNACK])]),
]

if not NO_CARD:
    beats.append({
        "line": "", "place": REG, "scene": "story", "style": "town", "time": "morning",
        "shots": [{"on": 0, "frame": "medium", "who": ["me"], "face": {"me": "neutral"},
                   "does": "the plain text card fills the screen",
                   "has": [{"thing": "reveal card"}]}],
        "holds": 1,
    })

# ---------------- blocking ----------------
def bl(base, **over):
    d = {k: dict(v) for k, v in base.items()}
    for k, v in over.items():
        d[k] = dict(v)
    return d

def stand(at, facing="camera"): return {"at": list(at), "pose": "stand", "facing": facing}
def sit(at, facing="camera"): return {"at": list(at), "pose": "sit", "facing": facing}

BL_HOME = {"mom": sit([3.1, -3.5]), "dad": sit([-2.4, -7.1]), "me": sit([-7.9, -3.5]), "cousin": stand([4.2, -0.5])}
BL_REG = {"me": stand([0.4, -3.6]), "officer": stand([3.8, -3.8]), "officer2": stand([3.8, -3.8]),
          "mom": stand([-6.5, -3.4]), "dad": stand([-9.8, -4.0]), "cousin": stand([-3.4, -2.8]),
          "kid1": stand([8.8, -3.2]), "kid2": stand([11.2, -3.0]), "clerk": stand([5.8, -5.8])}
BL_HOOK = bl(BL_REG, officer2=stand([0.4, -3.4]), me=stand([3.8, -3.8]))

def setbl(n, b):
    beats[n - 1]["blocking"] = b

PLACE_OF = {}
for n in range(2, 7): PLACE_OF[n] = HOME
for n in range(32, 47): PLACE_OF[n] = ARCHV
for n, pl in PLACE_OF.items():
    if n <= len(beats) and beats[n - 1]["line"] != "": beats[n - 1]["place"] = pl

for n, b in enumerate(beats, 1):
    if b["line"] == "":
        setbl(n, BL_REG)
    elif b["place"] == HOME:
        setbl(n, BL_HOME)
    elif n == 1 or b["line"].startswith("That was forty years of waiting"):
        setbl(n, BL_HOOK)
    else:
        setbl(n, BL_REG)

story = {
  "title": "The Officer 😭",
  "format": "vertical",
  "genre": "comedy",
  "fps": 30,
  "captions": False,
  "caption": {"words": 3, "keyColors": ["#F2C230"], "keyCase": "upper", "y": 1.5, "style": "low"},
  "keys": ["legendary", "cried", "crying", "cry", "re-roll", "glasses", "hero", "golden", "snack"],
  "music": "score",
  "musicVolume": 0.12,
  "sound": {"bed": "none", "music": -14, "mood": "playful"},
  "voice": {"provider": "free", "id": "en-US-AnaNeural", "speed": 1.8},
  "seed": 6939,
  "device": "legendary hero",
  "taste": {"life": {"people": 0}},
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "repeat": "same BloxTales world and recipe; the Registry hall and the Awakening, new story: the officer's own lost Legendary",
  "make": {
    "clipboard": [
      {"shape": "box", "color": "#b98a52", "w": 1.1, "h": 1.5, "d": 0.09, "at": [0, 0.95, 0]},
      {"shape": "box", "color": "#f2efe4", "w": 0.95, "h": 1.2, "d": 0.04, "at": [0, 0.9, 0.07]},
      {"shape": "box", "color": "#c9ced6", "w": 0.42, "h": 0.16, "d": 0.14, "at": [0, 1.72, 0.03]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "kid", "role": "teen", "face": "dots-plain", "why": "the narrator: he turns sixteen, rolls the Legendary, and finds out it was the officer's all along", "personality": "bored",
     "acting": {"style": "normal"},
     "look": {"skin": "#f2c9a1", "top": {"kind": "hoodie", "color": "#1f8a70"}, "pants": {"kind": "plain", "color": "#2b3145", "shoes": "sneakers"}, "hair": {"style": "messy", "color": "#3a2a1e"}, "freckles": True, "wear": [["badge", "#f2c230"]]}},
    {"name": "officer", "preset": "businessman", "role": "boss", "face": "tired-plain", "why": "the tired Registry officer who has done ten thousand Awakenings and never changes his face, until he takes his glasses off", "personality": "bored",
     "acting": {"style": "proper"},
     "look": {"top": {"kind": "uniform", "color": "#3b4a72"}, "pants": {"kind": "plain", "color": "#242a3a", "shoes": "#1c1c22"}, "hair": {"style": "slick", "color": "#6a6a70"}, "stubble": True, "wear": [["nerd", "#4a3a2a"], ["badge", "#f2c230"]]}},
    {"name": "officer2", "preset": "businessman", "role": "boss", "face": "tired-plain", "why": "the same officer with his glasses off, crying in front of the whole hall", "personality": "bored",
     "acting": {"style": "proper"},
     "look": {"top": {"kind": "uniform", "color": "#3b4a72"}, "pants": {"kind": "plain", "color": "#242a3a", "shoes": "#1c1c22"}, "hair": {"style": "slick", "color": "#6a6a70"}, "stubble": True, "wear": [["badge", "#f2c230"]]}},
    {"name": "mom", "preset": "mom", "why": "the narrator's mum, who was hoping for a Legendary and films everything in portrait mode", "personality": "sweet",
     "acting": {"style": "sassy"},
     "look": {"top": {"kind": "blouse", "color": "#e2588f"}, "pants": {"kind": "jeans", "color": "#2f3a5c"}, "hair": {"style": "bun", "color": "#3a2a1e"}, "wear": [["necklace", "#f2c230"], ["bracelet", "#f2c230"], "phone"]}},
    {"name": "dad", "preset": "dad", "why": "the narrator's dad, calm, on his phone, and easily shocked by the cousin", "personality": "calm",
     "acting": {"style": "swagger"},
     "look": {"top": {"kind": "zip", "color": "#a8404c"}, "pants": {"kind": "jeans", "color": "#33405c"}, "hair": {"style": "swept", "color": "#5b4636"}, "wear": [["moustache", "#3a2a1e"], ["cap", "#2f6a5a"], "phone"]}},
    {"name": "cousin", "preset": "sister", "role": "teen", "why": "the narrator's cousin, who eats snacks through the whole thing and asks if the Legendary is for sale", "personality": "silly",
     "acting": {"style": "bouncy"},
     "look": {"top": {"kind": "tee", "color": "#f2b233"}, "pants": {"kind": "shorts", "color": "#2f5aa8", "shoes": "sneakers"}, "hair": {"style": "pigtails", "color": "#3a2620"}, "freckles": True, "wear": [["clips", "#ff5fb0"], ["bracelet", "#19b6a6"]]}},
    {"name": "clerk", "preset": "businessman", "role": "boss", "why": "the man in dark glasses selling illegal re-roll tokens on the black market", "personality": "sly",
     "acting": {"style": "swagger"},
     "look": {"top": {"kind": "suit", "color": "#22242c"}, "pants": {"kind": "plain", "color": "#1a1c22", "shoes": "#111114"}, "hair": {"style": "slick", "color": "#16161c"}, "wear": ["shades", ["necklace", "#f2c230"]]}},
    {"name": "kid1", "preset": "cozy girl", "role": "teen", "why": "a girl from the narrator's street, filming the Awakening on her phone", "personality": "cheerful",
     "acting": {"style": "sassy"},
     "look": {"wear": [["headband", "#ff5fb0"], ["backpack", "#7d5bd6"], "phone"]}},
    {"name": "kid2", "preset": "drip teen", "role": "teen", "why": "a boy from the narrator's street waiting for his Awakening", "personality": "cocky",
     "acting": {"style": "swagger"},
     "look": {"wear": [["cap", "#d8322c"], ["necklace", "#e6e6ea"], "phone"]}},
  ],
  "places": [
    {"name": REG, "build": "building:town hall:council hall", "seed": 6912},
    {"name": HOME, "build": "building:house:kitchen", "seed": 6914},
    {"name": ARCHV, "build": "building:town hall:mayor office", "seed": 6917},
  ],
  "beats": beats,
}

order = [b["place"] for b in beats]
for pl in story["places"]:
    idx = [i + 1 for i, p in enumerate(order) if p == pl["name"]]
    rs = []
    for n in idx:
        if rs and n == rs[-1][-1] + 1: rs[-1][-1] = n
        else: rs.append([n, n])
    pl["lines"] = [str(a) if a == b else f"{a}-{b}" for a, b in rs]

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(story, f, ensure_ascii=False, indent=1)

words = sum(len(re.findall(r"[A-Za-z0-9']+", b["line"])) for b in beats)
shots = sum(len(b["shots"]) for b in beats)
print("beats", len(beats), "spoken", sum(1 for b in beats if b["line"]), "words", words, "shots", shots, "places", len(story["places"]))
for pl in story["places"]:
    print(pl["name"], pl["lines"])
