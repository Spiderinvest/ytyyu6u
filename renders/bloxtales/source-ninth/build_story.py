#!/usr/bin/env python3
# Builds project9/story.json for BloxTales Short 09 "The Nobody".
# World bible (seed 1): everyone turns into their game character on their 16th birthday at 16:00 at a public
# Awakening run by the Registry. The Roll gives a class: Legendary, Rare, Common, NPC or Glitch. NPC means
# nobody remembers your face. The narrator rolls NPC, is invisible to everyone, and starts taking re-roll
# tokens out of the Registry vault. Twist: the vault is full of other NPCs filling bags, and one is the officer.
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project9', 'story.json')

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

def B(line, place, shots, time=None, blocking=None):
    b = {"line": line, "place": place, "scene": "story", "style": "town", "shots": shots}
    if time: b["time"] = time
    if blocking: b["blocking"] = blocking
    toks = [re.sub(r"[^a-z0-9'-]", "", w.lower()) for w in line.split()]
    for sh in shots:
        if isinstance(sh["on"], str):
            if sh["on"].lower() not in toks:
                raise SystemExit(f"on word {sh['on']!r} not in line: {line}")
    return b

REG = "the registry"; CLASS = "my classroom"; KITCHEN = "my kitchen"; VAULT = "the vault"
CLIP = {"thing": "clipboard", "hold": True}
SHEET = {"thing": "paper", "hold": True}
TOKEN = {"thing": "token", "hold": True}
def M(word, color=None):
    d = {"thing": "awakening machine", "word": word}
    if color: d["color"] = color
    return d
def BAG(full, hold=True):
    d = {"thing": "token bag", "full": full}
    if hold: d["hold"] = True
    return d
CLOCK = {"thing": "clock", "at": "wall", "from": "15:55", "to": "16:00", "spin": 0.8, "size": 1.35}
DESK = {"thing": "vault desk", "at": [2.5, 4.6], "facing": "camera"}
DOOR = {"thing": "vault door", "at": [-1.0, -22.8], "facing": "camera"}
MIRROR = {"thing": "security mirror", "at": [8.4, 1.6], "facing": "camera"}
PLATES = {"thing": "plates", "at": "dining", "hold": False}

# floor places for the vault props (tuned from world.txt)
VAULT_P = {"desk": [0.0, -4.0], "door": [0.0, -8.0], "mirror": [7.0, -2.0]}

beats = [
 # ---------------- HOOK: the guard stares while the narrator lifts a token ----------------
 B("A guard stared straight at me while I lifted a glowing token out of his desk drawer.", VAULT, [
   TWO(0, ["guard", "me"], {"guard": "blank", "me": "neutral"},
     "the guard behind the vault desk stares straight ahead while I stand in front of the open drawer",
     has=[DESK]),
   ONE("lifted", "blank", "the guard stares straight ahead at me through dark glasses", "guard", "blank", frame="face"),
   ONE("out", "smirk", "I hold a glowing gold token up beside my face with a smirk", "me", "smirk", has=[TOKEN])]),
 B("He did not blink. He did not shout. He did not see me.", VAULT, [
   ONE(0, "blank", "the guard stares straight at me through dark glasses without moving", "guard", "blank", frame="face"),
   TWO("shout", ["guard", "me"], {"guard": "blank", "me": "smirk"},
     "I wave the glowing token right in front of the guard's face while he stays still", has=[TOKEN]),
   ONE("see", "stare", "the guard's eyes look straight through me with a blank face", "guard", "stare", frame="face")]),
 B("Let me explain.", VAULT, [
   ONE(0, "neutral", "I look at the camera and get ready to explain with a straight face", "me", "neutral")]),
 # ---------------- THE REGISTRY: the Awakening ----------------
 B("In this world, everyone turns into their game character on their sixteenth birthday.", REG, [
   TWO(0, ["me", "mom", "dad", "npc1"], {"me": "neutral", "mom": "happy", "dad": "smile", "npc1": "happy"},
     "my mum, my dad, a girl from my class and I stand in the registry hall in the morning"),
   TWO("turns", ["npc1", "mom"], {"npc1": "happy", "mom": "happy"},
     "a girl from my class and my mum smile at the glowing machine", frame="medium"),
   ONE("birthday", "nervous", "I look at the camera in my grey hoodie on my birthday", "me", "nervous")], time="morning"),
 B("At sixteen hundred hours. In public. Run by the Registry.", REG, [
   S(0, "face", [], {}, "the registry wall clock sweeps to four o'clock at the end of the day", [CLOCK], subject="clock", camera="front"),
   TWO("hours", ["me", "officer", "npc1", "npc2"], {"me": "nervous", "officer": "neutral", "npc1": "happy", "npc2": "neutral"},
     "the line of kids waits in the middle of the registry hall", frame="medium"),
   TWO("public", ["npc1", "npc2", "max"], {"npc1": "happy", "npc2": "neutral", "max": "grin"},
     "the crowd waits in the registry hall in front of the glowing machine", frame="medium"),
   ONE("Run", "neutral", "the officer taps his clipboard beside the glowing awakening machine", "officer", "neutral", has=[CLIP])], time="day"),
 B("A machine reads you, and the Roll gives you a class.", REG, [
   S(0, "wide", [], {}, "the awakening machine hums and glows on the stage", [M("SCANNING")], subject="awakening machine", camera="front"),
   ONE("class", "neutral", "the officer points at the machine with his clipboard", "officer", "neutral", has=[CLIP])]),
 B("Legendary. Rare. Common. NPC. Or Glitch.", REG, [
   S(0, "wide", [], {}, "the awakening machine screen flashes the word LEGENDARY in gold", [M("LEGENDARY", "#ffd21f")], subject="awakening machine", camera="front"),
   S("Rare", "face", [], {}, "the machine screen flashes the word RARE in blue", [M("RARE", "#4bb8ff")], subject="awakening machine", camera="front"),
   S("Common", "face", [], {}, "the machine screen flashes the word COMMON in green", [M("COMMON", "#6be06b")], subject="awakening machine", camera="front"),
   S("Glitch", "wide", [], {}, "the machine screen glitches red and flashes the word GLITCH", [M("GLITCH", "#ff4b3a")], subject="awakening machine", camera="front")]),
 B("Legendary kids get a crowd. Rare kids get a crowd. Common kids get a small crowd.", REG, [
   TWO(0, ["npc1", "npc2", "max", "officer"], {"npc1": "happy", "npc2": "happy", "max": "grin", "officer": "neutral"},
     "kids in the hall cheer and clap around the awakening machine while the officer nods"),
   TWO("Rare", ["npc1", "max"], {"npc1": "happy", "max": "grin"},
     "two kids from my class clap for the machine in the registry hall", frame="medium"),
   TWO("Common", ["npc2", "officer"], {"npc2": "neutral", "officer": "neutral"},
     "one boy and the officer clap for the machine", frame="medium"),
   TWO("small", ["npc2", "officer"], {"npc2": "neutral", "officer": "bored"},
     "only the officer and one boy clap slowly at the machine")]),
 B("An Unrolled is a kid whose Awakening failed. Nobody talks about the Unrolled.", REG, [
   ONE(0, "sad", "a sad kid in the registry hall looks at the floor", "npc2", "sad"),
   TWO("Awakening", ["npc1", "npc2"], {"npc1": "blank", "npc2": "sad"},
     "a girl stands beside the sad boy and looks away", frame="medium"),
   TWO("Nobody", ["npc1", "npc2", "max"], {"npc1": "blank", "npc2": "sad", "max": "blank"},
     "the kids in the hall turn their backs on the sad boy and say nothing")]),
 B("I was sixteen at four o'clock. I put my hand on the machine.", REG, [
   ONE(0, "nervous", "I stand in front of the awakening machine with a nervous face", "me", "nervous", frame="wide"),
   ONE("o'clock", "nervous", "I look at the camera with a nervous face on my birthday", "me", "nervous", frame="face"),
   S("hand", "medium", ["me"], {"me": "nervous"},
     "I press my palm on the glowing scanner pad of the awakening machine", [M("SCANNING")], subject="awakening machine", camera="front")]),
 B("The machine made a sound like a dying computer.", REG, [
   S(0, "wide", [], {}, "the awakening machine rattles and its screen flickers", [M("SCANNING")], subject="awakening machine", camera="front"),
   ONE("computer", "worried", "I pull my hand back and stare at the machine", "me", "worried", frame="face")]),
 B("Then it printed one word. NPC.", REG, [
   S(0, "wide", [], {}, "the machine screen goes still and shows one grey word: NPC", [M("NPC", "#e8e8ea")], subject="awakening machine", camera="front"),
   ONE("NPC", "blank", "I stare at the machine with a blank face", "me", "blank", frame="face")]),
 B("The officer read it out loud. Nobody. Then he shrugged.", REG, [
   ONE(0, "neutral", "the officer reads from his clipboard and looks up at the machine", "officer", "neutral", has=[CLIP]),
   TWO("Nobody", ["officer", "me"], {"officer": "neutral", "me": "blank"},
     "the officer reads the result out loud on his clipboard while I stand beside the machine", has=[CLIP], frame="medium"),
   ONE("shrugged", "bored", "the officer shrugs with a bored face", "officer", "bored", frame="face")]),
 B("The crowd went quiet for about one second.", REG, [
   TWO(0, ["me", "npc1", "npc2", "max", "mom", "dad", "officer"],
     {"me": "sad", "npc1": "blank", "npc2": "blank", "max": "blank", "mom": "worried", "dad": "worried", "officer": "bored"},
     "everyone in the registry hall stops and stares at me in complete silence"),
   TWO("second", ["npc1", "npc2", "max"], {"npc1": "bored", "npc2": "bored", "max": "bored"},
     "the kids in the hall blink and look away from me", frame="medium")]),
 B("Then somebody clapped. For the kid behind me.", REG, [
   TWO(0, ["npc2", "officer"], {"npc2": "happy", "officer": "smile"},
     "one boy starts clapping and the officer joins in", frame="medium"),
   ONE("kid", "sad", "I turn around and watch the kid behind me take the applause", "me", "sad")]),
 B("NPC means nobody remembers your face.", REG, [
   ONE(0, "neutral", "I look straight at the camera and point at my own face", "me", "neutral"),
   ONE("face", "confused", "the officer looks right at me and squints like he is trying to place me", "officer", "confused", frame="face")]),
 B("Not your name. Not your voice. Not even that you are standing there.", REG, [
   TWO(0, ["officer", "me"], {"officer": "confused", "me": "blank"},
     "the officer scratches his head and looks right past me while I stand beside him"),
   TWO("voice", ["officer", "me"], {"officer": "confused", "me": "blank"},
     "the officer frowns and looks straight through me while I speak", frame="medium"),
   TWO("standing", ["me", "officer"], {"me": "blank", "officer": "confused"},
     "I wave my hand right in front of the officer's face while he stares ahead", subject="me", camera="front")]),
 # ---------------- THE INVISIBLE LIFE ----------------
 B("Monday morning, my teacher marked me absent while I sat in my chair.", CLASS, [
   TWO(0, ["teacher", "me"], {"teacher": "neutral", "me": "neutral"},
     "my teacher stands at her desk with the class register while I sit at my desk with my hand up", has=[CLIP]),
   ONE("absent", "determined", "my teacher reads the register and marks me absent with her pen", "teacher", "determined", has=[CLIP])], time="morning"),
 B("I answered every question. My paper came back with no name on it.", CLASS, [
   ONE(0, "determined", "I raise my hand high at my classroom desk", "me", "determined"),
   ONE("paper", "neutral", "my teacher sets my paper down with a blank face", "teacher", "neutral"),
   ONE("name", "sad", "I look down at the blank name line on my paper", "me", "sad", has=[SHEET])], time="morning"),
 B("At home, my mum set down four plates for three people.", KITCHEN, [
   S(0, "wide", ["mom", "dad", "me"], {"mom": "happy", "dad": "smile", "me": "neutral"},
     "my dad and I sit at the kitchen table with four plates set out in front of us", [PLATES], subject="dad", camera="front"),
   S("four", "medium", [], {}, "four plates sit on the kitchen table, one in front of an empty chair", [PLATES], subject="plates", camera="front")], time="day"),
 B("She counted us. She counted again. Then she sat down.", KITCHEN, [
   ONE(0, "confused", "my mum points at each chair and counts us silently with a confused face", "mom", "confused"),
   ONE("again", "confused", "my mum counts us again on her fingers with a confused face", "mom", "confused", frame="face"),
   ONE("then", "confused", "my mum gives up and sits down at the table", "mom", "confused")], time="day"),
 B("My best friend Max walked straight through the space where I stood.", CLASS, [
   TWO(0, ["max", "me"], {"max": "neutral", "me": "neutral"},
     "Max walks across the classroom right past me while I stand between the desks"),
   ONE("space", "blank", "Max walks right past the camera without looking at me", "max", "blank")], time="morning"),
 B("I said his name. His eyes slid right past me.", CLASS, [
   ONE(0, "determined", "I wave and call out to Max across the classroom", "me", "determined"),
   ONE("eyes", "blank", "Max looks right through me and keeps walking", "max", "blank", frame="face")], time="morning"),
 B("He asked my mum where I was. I was standing next to him.", KITCHEN, [
   S(0, "wide", ["max", "mom", "me"], {"max": "confused", "mom": "confused", "me": "blank"},
     "Max stands at the kitchen table asking my mum a question while I stand right beside him", subject="max", camera="front"),
   TWO("was", ["max", "me"], {"max": "confused", "me": "blank"},
     "Max looks at my mum while I stand shoulder to shoulder with him", frame="medium"),
   ONE("him", "blank", "I stand right beside Max and he does not see me", "me", "blank")], time="day"),
 B("Nobody could hold my name for more than a second.", CLASS, [
   TWO(0, ["teacher"], {"teacher": "confused"}, "my teacher opens the register and stops with a confused face", frame="wide", has=[CLIP]),
   ONE("second", "blank", "my teacher blinks, forgets, and turns the page", "teacher", "blank", frame="face")]),
 B("I stood one inch from my teacher's face and waved. She fixed her hair.", CLASS, [
   S(0, "wide", ["me", "teacher"], {"me": "blank", "teacher": "neutral"},
     "I stand right beside my teacher's desk and wave my hand in front of her face", subject="teacher", camera="front"),
   ONE("waved", "blank", "I wave my hand right in front of my teacher's face", "me", "blank"),
   ONE("hair", "neutral", "my teacher smooths her hair and looks away", "teacher", "neutral", frame="face")]),
 # ---------------- THE IDEA ----------------
 B("So I did what any invisible sixteen-year-old would do.", CLASS, [
   ONE(0, "smirk", "I sit at my desk with a slow smirk on my face", "me", "smirk"),
   ONE("do", "grin", "my eyes light up and a glowing light bulb pops on beside me", "me", "grin", has=["bulb"])]),
 B("I asked myself what being invisible is actually good for.", CLASS, [
   ONE(0, "neutral", "I tap my chin and look up at the ceiling", "me", "neutral", has=["bulb"]),
   ONE("good", "smirk", "I lean toward the camera with a sly smirk", "me", "smirk", frame="face")]),
 # ---------------- THE VAULT: the walk in -------------
 B("The answer was in a building I had already visited once. The Registry vault.", VAULT, [
   TWO(0, ["guard", "guard2", "me"], {"guard": "blank", "guard2": "neutral", "me": "neutral"},
     "I walk into the bright Registry vault past two guards toward a huge round steel vault door", has=[DOOR]),
   ONE("visited", "neutral", "I look around the vault with a neutral face", "me", "neutral"),
   S("vault", "wide", [], {}, "a huge round steel vault door sits at the back of the Registry vault with a sign above it", [DOOR], subject="vault door", camera="front")], time="day"),
 B("It is where they keep the extra rolls. The re-roll tokens.", VAULT, [
   S(0, "wide", [], {}, "the vault desk with its open drawer full of glowing gold tokens", [DESK], subject="vault desk", camera="front"),
   ONE("rolls", "grin", "I hold a glowing re-roll token up in the vault and grin", "me", "grin", has=[TOKEN]),
   ONE("tokens", "happy", "I smile at the glowing token in my hand", "me", "happy", has=[TOKEN])]),
 B("New class. New face. New life.", VAULT, [
   ONE("class", "grin", "I hold the glowing token beside my face with a big grin", "me", "grin", has=[TOKEN]),
   ONE("life", "happy", "I smile wide and look up at the ceiling", "me", "happy", frame="face", has=[TOKEN])]),
 B("And nobody looks at me. Nobody stops me.", VAULT, [
   TWO(0, ["guard", "me"], {"guard": "blank", "me": "neutral"},
     "the guard at the desk stares straight ahead while I stand right in front of him"),
   TWO("stops", ["guard2", "me"], {"guard2": "neutral", "me": "smirk"},
     "the guard by the door stares at the wall while I walk past him")]),
 B("So I walked in through the front door.", VAULT, [
   TWO(0, ["guard2", "me"], {"guard2": "neutral", "me": "neutral"},
     "I walk in through the front door of the Registry vault right past the second guard", frame="medium"),
   ONE("door", "smirk", "I look back over my shoulder with a smirk", "me", "smirk")]),
 B("The first guard looked at his clipboard. Not at me.", VAULT, [
   ONE(0, "neutral", "the first guard holds his clipboard and reads it carefully", "guard", "neutral", has=[CLIP]),
   TWO("me", ["guard", "me"], {"guard": "neutral", "me": "blank"},
     "I stand right beside the guard while he keeps reading his clipboard", has=[CLIP])]),
 B("The second guard stared straight at me. Then he scratched his head and looked at the wall.", VAULT, [
   ONE(0, "stare", "the second guard stares straight at me from the doorway", "guard2", "stare", frame="face"),
   ONE("straight", "stare", "the second guard leans closer and stares straight at me through dark glasses", "guard2", "stare", frame="face"),
   ONE("Then", "confused", "the second guard scratches his head with a confused face", "guard2", "confused"),
   ONE("wall", "bored", "the second guard looks straight ahead and forgets me", "guard2", "bored", frame="face")]),
 B("I opened the desk drawer.", VAULT, [
   S(0, "wide", [], {}, "the open vault desk drawer glows full of gold tokens", [DESK], subject="vault desk", camera="front"),
   ONE("drawer", "smirk", "I pull a glowing token out of the open drawer", "me", "smirk", has=[TOKEN])]),
 B("One token. Two tokens. Three.", VAULT, [
   ONE(0, "grin", "I drop a glowing token into my bag", "me", "grin", frame="face", has=[TOKEN]),
   ONE("Three", "happy", "I hold my bag of three glowing tokens up with a happy face", "me", "happy", has=[BAG(3)])]),
 B("Nobody looked at me. Nobody even looked at the drawer.", VAULT, [
   S(0, "wide", ["guard", "me"], {"guard": "blank", "me": "smirk"},
     "the guard at the desk stares straight ahead while I scoop tokens into my bag right beside him", [DESK], subject="me", camera="front"),
   ONE("drawer", "bored", "the guard does not move and does not look at the open drawer", "guard", "bored")]),
 B("The vault is supposed to be the safest room in town.", VAULT, [
   TWO(0, ["guard", "guard2", "me"], {"guard": "blank", "guard2": "neutral", "me": "smirk"},
     "two guards stand zoned out in the middle of the vault while I fill my bag at the desk"),
   S("town", "wide", [], {}, "the big round vault door and the vault desk with two bored guards", [DOOR], subject="vault door", camera="front")]),
 B("It is very safe. If you can see people.", VAULT, [
   ONE(0, "blank", "the first guard stares straight ahead with a blank face", "guard", "blank", frame="face"),
   ONE("people", "smirk", "I walk right in front of the guard with my bag and smile at the camera", "me", "smirk", has=[BAG(3)])]),
 B("I took the tokens one by one.", VAULT, [
   ONE(0, "smile", "I hold up a glowing token and show it to the camera", "me", "smile", has=[TOKEN]),
   ONE("one", "smile", "I lift my open bag of shining tokens up to show it", "me", "smile", has=[BAG(4)])]),
 B("By Thursday I had eighteen. By Friday I had the whole tray.", VAULT, [
   S(0, "wide", [], {}, "the vault desk drawer is full in the morning light", [DESK], subject="vault desk", camera="front"),
   ONE("eighteen", "happy", "I count a handful of glowing tokens with a happy face", "me", "happy", has=[TOKEN]),
   S("tray", "medium", ["me"], {"me": "grin"}, "my bag is stuffed full of glowing gold tokens",
     [BAG(5)], subject="token bag", camera="front")], time="morning"),
 B("It was the easiest job in history.", VAULT, [
   ONE(0, "smile", "I lean on the desk with a relaxed smile", "me", "smile"),
   ONE("history", "bored", "the guard sits at the desk with a bored face", "guard", "bored")]),
 B("I almost felt bad. Then I remembered the fourth plate.", VAULT, [
   ONE(0, "neutral", "I look at the camera with a pretend sad face", "me", "neutral", frame="face"),
   ONE("plate", "smirk", "I shrug with a smirk and look at the camera", "me", "smirk", frame="face")]),
 B("On Saturday morning, I filled my bag and walked out.", VAULT, [
   ONE(0, "happy", "I hold my full bag of glowing tokens up with a happy face", "me", "happy", has=[BAG(5)]),
   TWO("walked", ["me", "guard"], {"me": "happy", "guard": "blank"},
     "I lift my full bag and walk toward the door with a big smile")], time="morning"),
 # ---------------- THE TWIST: the security mirror ----------------
 B("Past the second guard. Past the first guard. Past the desk.", VAULT, [
   TWO(0, ["me", "guard2"], {"me": "happy", "guard2": "neutral"},
     "I walk past the second guard with my bag while he stares at the wall"),
   ONE("guard", "happy", "I tiptoe past the second guard with my bag and a big smile", "me", "happy", has=[BAG(5)]),
   TWO("first", ["me", "guard"], {"me": "smirk", "guard": "blank"},
     "I walk right past the first guard at the desk", frame="medium"),
   S("desk", "wide", ["me", "guard"], {"me": "happy", "guard": "blank"},
     "I walk past the desk with my full bag while the guard stays zoned out", has=[DESK])]),
 B("And then I passed the security mirror.", VAULT, [
   S(0, "wide", [], {}, "the oval security mirror on its post shines in the vault", [MIRROR], subject="security mirror", camera="front"),
   TWO("security", ["me", "guard2"], {"me": "happy", "guard2": "blank"},
     "I walk right past the big oval security mirror with my bag", frame="medium")]),
 B("I stopped. Because the mirror did not show me.", VAULT, [
   S(0, "wide", [], {}, "the security mirror shows only the empty vault behind me", [MIRROR], subject="security mirror", camera="front"),
   ONE("mirror", "confused", "I stop and look into the mirror with a confused face", "me", "confused", has=[BAG(5)])]),
 B("It showed the whole vault behind me.", VAULT, [
   S(0, "wide", ["me", "npc1", "npc2", "npc3", "npc4", "npc5", "max", "officer"],
     {"me": "confused", "npc1": "smile", "npc2": "grin", "npc3": "smirk", "npc4": "smile", "npc5": "grin", "max": "happy", "officer": "smirk"},
     "in the wide vault behind me, other kids and the officer are all busy with bags of glowing tokens",
     [DESK]),
   ONE("behind", "smile", "a girl from my class holds up her bag of glowing tokens at the vault desk", "npc1", "smile", has=[BAG(4)])]),
 B("The vault was full of other NPCs.", VAULT, [
   TWO(0, ["npc1", "npc2", "npc3", "npc4", "npc5", "max"], {"npc1": "smile", "npc2": "grin", "npc3": "smirk", "npc4": "smile", "npc5": "grin", "max": "happy"},
     "more invisible kids stand in the vault with bags of glowing tokens"),
   ONE("NPCs", "shock", "I stare at the kids with bags with a shocked face", "me", "shock", frame="face")]),
 B("All of them invisible. All of them filling bags.", VAULT, [
   S(0, "medium", ["npc1"], {"npc1": "smile"}, "the girl from my class holds a bag of glowing tokens",
     [BAG(4)], subject="npc1", camera="front"),
   S("bags", "medium", ["npc3"], {"npc3": "smirk"}, "the goth kid shakes a full bag of glowing tokens",
     [BAG(5)], subject="npc3", camera="front")]),
 B("The girl who never got picked. The quiet kid from the back. My best friend Max.", VAULT, [
   ONE(0, "smile", "the girl from my class holds her bag of glowing tokens up beside her face", "npc1", "smile", frame="wide", has=[BAG(4)]),
   ONE("picked", "smile", "the girl from my class grins and lifts her bag of tokens higher", "npc1", "smile", has=[BAG(4)]),
   ONE("quiet", "grin", "the quiet kid from the back of the class holds his bag of glowing tokens up high", "npc2", "grin", has=[BAG(3)]),
   ONE("best", "happy", "my best friend Max grins and holds his big bag of tokens up high", "max", "happy", has=[BAG(5)])]),
 B("Nobody was watching them. Nobody had to.", VAULT, [
   TWO(0, ["guard", "guard2"], {"guard": "blank", "guard2": "bored"},
     "the two guards stare blankly at the wall while the kids fill bags behind them", frame="medium"),
   TWO("had", ["guard", "me"], {"guard": "blank", "me": "smirk"},
     "the guard stares at the wall while I grin right beside him")]),
 B("And behind the desk, with a bag of his own, was the Registry officer.", VAULT, [
   S(0, "wide", ["officer"], {"officer": "smirk"}, "the Registry officer stands behind the vault desk holding a bag of glowing tokens",
     [BAG(4), DESK], subject="officer", camera="front"),
   S("own", "medium", ["officer"], {"officer": "smirk"}, "the officer lifts his bag of glowing tokens behind the desk",
     [BAG(4)], subject="officer", camera="front"),
   ONE("officer", "smirk", "the officer gives a little shrug with his bag in one hand", "officer", "smirk", frame="face", has=[BAG(4)])]),
 B("The same officer who read my result and shrugged.", VAULT, [
   S(0, "medium", ["officer", "me"], {"officer": "smirk", "me": "shock"},
     "the officer holds his bag in front of the vault desk and looks toward me",
     [BAG(4), DESK], subject="officer", camera="front"),
   ONE("shrugged", "smirk", "the officer shrugs again with a knowing smirk", "officer", "smirk", frame="face")]),
 B("He saw me in the mirror. He winked.", VAULT, [
   ONE(0, "wink", "the officer looks at me and winks while holding his bag up", "officer", "wink", has=[BAG(4)]),
   ONE("winked", "shock", "I blink in surprise in front of the mirror with my bag in my hand", "me", "shock", has=[BAG(5)])]),
 B("Then he lifted his bag and gave me a nod.", VAULT, [
   ONE(0, "smirk", "the officer lifts his bag of glowing tokens beside his face", "officer", "smirk", has=[BAG(4)]),
   ONE("nod", "smile", "I nod back at him with a small smile", "me", "smile", has=[BAG(5)])]),
 B("So that is the twist. We are all invisible. We are all taking tokens.", VAULT, [
   TWO(0, ["me", "npc1", "npc2", "npc3", "npc4", "npc5", "max", "officer"],
     {"me": "smile", "npc1": "smile", "npc2": "grin", "npc3": "smirk", "npc4": "smile", "npc5": "grin", "max": "happy", "officer": "smirk"},
     "all the invisible kids and the officer stand in the vault holding bags of glowing tokens"),
   ONE("all", "smile", "I hold my bag of glowing tokens up and smile at the camera", "me", "smile", has=[BAG(5)]),
   TWO("tokens", ["npc1", "npc2", "npc3"], {"npc1": "happy", "npc2": "grin", "npc3": "laugh"},
     "the invisible kids hold their bags of glowing tokens up together")]),
 B("The Registry never notices a thing.", VAULT, [
   TWO(0, ["guard", "officer"], {"guard": "blank", "officer": "smirk"},
     "the guard stares straight ahead while the officer holds a bag of tokens right behind him", has=[BAG(4)]),
   ONE("thing", "bored", "the guard stays zoned out with a blank face", "guard", "bored", frame="face")]),
 B("Why would it? Half the staff is in here with a bag.", VAULT, [
   TWO(0, ["officer", "npc2", "npc3"], {"officer": "smirk", "npc2": "grin", "npc3": "smirk"},
     "the officer and two invisible kids hold their bags of tokens together"),
   ONE("bag", "smirk", "the officer lifts his bag and smiles at the camera", "officer", "smirk", has=[BAG(4)])]),
 B("For the first time all week, someone saw me. He had a bigger bag than mine.", VAULT, [
   ONE(0, "smile", "I smile at the camera with my bag of tokens", "me", "smile", has=[BAG(5)]),
   ONE("all", "happy", "I grin at the camera and hold my bag of tokens up", "me", "happy", frame="face", has=[BAG(5)]),
   TWO("saw", ["me", "officer"], {"me": "smile", "officer": "smirk"},
     "the officer looks right at me and sees me in front of the security mirror", frame="medium"),
   S("had", "medium", ["officer"], {"officer": "smirk"}, "the officer holds up a huge bag stuffed with glowing tokens",
     [{"thing": "token bag", "hold": True, "full": 5, "size": 1.4}], subject="officer", camera="front")]),
]

# silent plain-text card beat at the end (no voice reads it)
beats.append({
 "line": "", "place": VAULT, "scene": "story", "style": "town", "time": "morning",
 "shots": [{"on": 0, "frame": "medium", "who": ["me"], "face": {"me": "neutral"},
            "does": "the plain text card fills the screen while I stand still",
            "has": [{"thing": "reveal card"}]}],
 "holds": 1,
})

# ---------------- blocking ----------------
def bl(base, **over):
    d = {k: dict(v) for k, v in base.items()}
    for k, v in over.items():
        d[k] = dict(v)
    return d

def stand(at): return {"at": list(at), "pose": "stand", "facing": "camera"}
def sit(at): return {"at": list(at), "pose": "sit", "facing": "camera"}

BL_KIT = {"mom": sit([3.1, -3.5]), "dad": sit([-2.4, -7.1]), "me": sit([-7.9, -3.5]), "max": stand([4.2, -0.5])}
BL_CLASS = {"teacher": stand([-1.9, -13.4]), "me": sit([2.5, -1.6]), "max": stand([9.5, 1.5])}
BL_REG = {"me": stand([0.0, -3.2]), "mom": stand([-6.5, -3.4]), "dad": stand([-9.8, -4.0]),
          "npc1": stand([5.8, -3.2]), "npc2": stand([9.2, -3.0]), "max": stand([12.4, -3.8]), "officer": stand([3.6, -7.4])}
REG_M = bl(BL_REG, me=stand([1.5, -4.1]), officer=stand([3.7, -7.2]))
V_BASE = {"me": stand([4.8, 8.0]), "guard": stand([1.0, 2.0]), "guard2": stand([-3.2, 7.6]),
          "officer": stand([3.8, 2.0]), "npc1": stand([-2.2, 2.6]), "npc2": stand([-0.4, 0.8]),
          "npc3": stand([-4.6, 4.8]), "npc4": stand([1.4, 9.2]), "npc5": stand([-6.2, 2.4]), "max": stand([7.2, 8.6])}
V_TWIST = bl(V_BASE, me=stand([5.6, 2.8]))

def setbl(n, b):
    beats[n - 1]["blocking"] = b

for n in (18, 19, 25, 27, 28): setbl(n, BL_CLASS)
for n in (20, 21): setbl(n, BL_KIT)
setbl(22, bl(BL_CLASS, me=stand([2.5, -1.6]), max=stand([7.5, -1.6])))
beats[21]["shots"][0]["move"] = {"max": {"to": [-1.5, 3.0], "speed": "walk", "after": 0.15}}
setbl(23, bl(BL_CLASS, me=stand([2.5, -1.6]), max=stand([-1.5, 3.0])))
setbl(24, bl(BL_KIT, mom=stand([2.6, -5.4]), me=stand([6.0, -1.4])))
setbl(26, bl(BL_CLASS, me=stand([-5.6, -11.8])))

setbl(4, BL_REG)
setbl(5, BL_REG)
for n in (6, 7, 10, 11, 12, 13, 16): setbl(n, REG_M)
setbl(8, bl(BL_REG, me=stand([-2.4, -1.2]), npc1=stand([2.0, -3.6]), npc2=stand([4.8, -3.2]), max=stand([7.4, -4.0])))
setbl(9, bl(BL_REG, npc2=stand([0.0, -4.0]), npc1=stand([-3.2, -4.2]), max=stand([3.4, -4.4]), me=stand([6.5, -2.4])))
setbl(14, BL_REG)
setbl(15, bl(REG_M, npc2=stand([2.0, -3.8])))
setbl(17, bl(BL_REG, officer=stand([3.9, -6.8]), me=stand([2.2, -6.0])))

for n in (1, 2, 3, 29, 30, 31, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45): setbl(n, V_BASE)
setbl(32, bl(V_BASE, me=stand([4.6, 7.2])))
beats[31]["shots"][1]["blocking"] = bl(V_BASE, me=stand([-0.8, 9.0]))
setbl(33, bl(V_BASE, me=stand([-6.0, 5.0])))
setbl(34, bl(V_BASE, me=stand([4.4, 7.4])))
setbl(35, bl(V_BASE, me=stand([-5.2, 6.2]), guard2=stand([-3.2, 5.0])))
setbl(46, bl(V_BASE, me=stand([-1.2, 9.0])))
beats[45]["shots"][1]["blocking"] = bl(V_BASE, me=stand([4.8, 8.0]))
for n in range(47, 63): setbl(n, V_TWIST)
setbl(52, bl(V_TWIST, npc2=stand([-2.6, 4.6]), max=stand([6.2, 4.2])))
beats[-1]["blocking"] = V_TWIST

story = {
  "title": "The Nobody 👻",
  "format": "vertical",
  "genre": "comedy",
  "fps": 30,
  "captions": True,
  "captionWords": 2,
  "captionCase": "lower",
  "captionPunct": False,
  "captionActive": False,
  "captionKeyColor": "#E8452C",
  "music": "audio/bg.mp3",
  "musicVolume": 0.12,
  "sound": {"bed": "none", "music": -14},
  "voice": {"provider": "free", "id": "en-US-AnaNeural", "speed": 1.8},
  "seed": 6939,
  "device": "token",
  "taste": {"life": {"people": 0}},
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "repeat": "same BloxTales recipe as the previous Shorts; the brief asks for the BloxTales world bible Awakening and the invisible NPC vault twist",
  "make": {
    "clipboard": [
      {"shape": "box", "color": "#b98a52", "w": 1.1, "h": 1.5, "d": 0.09, "at": [0, 0.95, 0]},
      {"shape": "box", "color": "#f2efe4", "w": 0.95, "h": 1.2, "d": 0.04, "at": [0, 0.9, 0.07]},
      {"shape": "box", "color": "#c9ced6", "w": 0.42, "h": 0.16, "d": 0.14, "at": [0, 1.72, 0.03]},
    ],
    "paper": [
      {"shape": "box", "color": "#f7f3e8", "w": 1.15, "h": 1.45, "d": 0.05, "at": [0, 0.75, 0]},
      {"shape": "box", "color": "#e2574c", "w": 0.9, "h": 0.09, "d": 0.06, "at": [0, 1.3, 0.0]},
      {"shape": "box", "color": "#b9c0c9", "w": 0.8, "h": 0.05, "d": 0.06, "at": [0, 1.05, 0.0]},
      {"shape": "box", "color": "#b9c0c9", "w": 0.8, "h": 0.05, "d": 0.06, "at": [0, 0.85, 0.0]},
      {"shape": "box", "color": "#b9c0c9", "w": 0.6, "h": 0.05, "d": 0.06, "at": [-0.1, 0.65, 0.0]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "kid", "role": "teen", "face": "dots-plain", "why": "the narrator: he rolls NPC, nobody remembers his face, so he takes re-roll tokens from the Registry vault", "personality": "bored",
     "look": {"skin": "#f2c9a1", "top": {"kind": "hoodie", "color": "#8a95a3"}, "pants": {"kind": "plain", "color": "#2b3145"}, "hair": {"style": "messy", "color": "#3a2a1e"}}},
    {"name": "officer", "preset": "businessman", "role": "boss", "why": "the Registry officer who reads out NPC, shrugs, and is later caught behind the vault desk with a bag of tokens", "personality": "sly",
     "look": {"top": {"kind": "suit", "color": "#5a6478"}, "pants": {"kind": "plain", "color": "#2a2f3c"}}},
    {"name": "guard", "preset": "cop", "role": "tough", "why": "the vault desk guard who stares straight at the narrator and sees nothing", "personality": "strict"},
    {"name": "guard2", "preset": "businessman", "role": "tough", "why": "the second guard at the vault door who stares at the wall", "personality": "lazy",
     "look": {"top": {"kind": "uniform", "color": "#22314f"}, "pants": {"kind": "plain", "color": "#1d2433"}, "hair": {"style": "buzz", "color": "#2a211c"}, "wear": [["cap", "#22314f"]]}},
    {"name": "teacher", "preset": "teacher", "why": "the teacher who marks the narrator absent while he sits in his chair", "personality": "strict"},
    {"name": "mom", "preset": "mom", "why": "the narrator's mum who sets down four plates for three people", "personality": "sweet"},
    {"name": "dad", "preset": "flannel dad", "why": "the narrator's dad at the kitchen table", "personality": "calm"},
    {"name": "max", "preset": "drip teen", "role": "teen", "why": "the narrator's best friend who walks right past him and turns out to be an NPC in the vault", "personality": "cheerful"},
    {"name": "npc1", "preset": "cozy girl", "role": "teen", "why": "the girl from class who never gets picked and fills a bag in the vault", "personality": "sweet"},
    {"name": "npc2", "preset": "gen alpha kid", "role": "kid", "why": "the quiet kid from the back who fills a bag in the vault", "personality": "shy"},
    {"name": "npc3", "preset": "goth", "role": "teen", "why": "another invisible NPC filling a bag in the vault", "personality": "sly"},
    {"name": "npc4", "preset": "skater", "role": "teen", "why": "another invisible NPC filling a bag in the vault", "personality": "sly"},
    {"name": "npc5", "preset": "cozy boy", "role": "teen", "why": "another invisible NPC filling a bag in the vault", "personality": "sneaky"},
  ],
  "places": [
    {"name": VAULT, "build": "building:library:library", "seed": 6915},
    {"name": REG, "build": "building:town hall:council hall", "seed": 6912},
    {"name": CLASS, "build": "building:school:classroom", "seed": 6913},
    {"name": KITCHEN, "build": "building:house:kitchen", "seed": 6914},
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
print("beats", len(beats), "words", words, "places", len(story["places"]))
for pl in story["places"]:
    print(pl["name"], pl["lines"])
