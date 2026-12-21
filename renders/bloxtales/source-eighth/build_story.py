#!/usr/bin/env python3
# Builds project8/story.json for BloxTales Short 08 "The Confession".
# ACEwb's story in his own words: a wife confesses a ten-year-old affair (one time, she ended it herself,
# faithful since, two kids, a good marriage). He listens and says he will decide by Friday. Thursday night:
# Friday is tomorrow and a suitcase is by the door. Last line: "I thought honesty would free us." Then the
# call to action "Subscribe for part two." and a plain silent end card.
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project8', 'story.json')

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

LIV = "our living room"; KIT = "our kitchen"; BED = "our bedroom"
SUIT = {"thing": "suitcase", "at": [7.9, 2.2], "facing": "camera"}
DOOR = {"thing": "front door", "at": [6.5, -2.0], "facing": "camera"}
CLOCK = {"thing": "clock", "at": "wall", "from": "11:48", "to": "11:50", "spin": 0.5, "size": 1.35}
CTA = {"thing": "subscribe cta"}

BL_STAND_LIV = {"me": {"at": [2.4, 3.2], "pose": "stand", "facing": "camera"},
                "husband": {"at": [9.6, 2.0], "pose": "stand", "facing": "camera"},
                "leo": {"at": [6.0, 4.2], "pose": "stand", "facing": "camera"}}
BL_KIT_SIT = {"me": {"at": "dining:d", "pose": "sit", "facing": "camera"},
              "husband": {"at": "dining:c", "pose": "sit", "facing": "camera"}}
BL_KIT_BREAK = {"me": {"at": "stove:front", "pose": "stand", "facing": "camera"},
                "husband": {"at": "counter#2:front", "pose": "stand", "facing": "camera"},
                "ella": {"at": "dining:b", "pose": "sit", "facing": "camera"},
                "leo": {"at": "dining:c", "pose": "sit", "facing": "camera"}}
BL_BED_SIT = {"me": {"at": "bed:1", "pose": "sit", "facing": "camera"},
              "husband": {"at": "bed:3", "pose": "sit", "facing": "camera"}}

beats = [
 # ---------------- HOOK: Thursday night, suitcase by the front door ----------------
 B("A packed suitcase stands by our front door, and my husband's hand is on the handle.", LIV, [
   S(0, "wide", ["husband", "me"], {"husband": "sad", "me": "worried"},
     "my husband stands beside a packed suitcase by our front door at night with his hand on the handle while I watch from across the living room",
     [SUIT, DOOR]),
   S("handle", "wide", ["husband"], {"husband": "sad"},
     "my husband looks down at his hand on the handle and grips it tight",
     [SUIT], subject="suitcase", camera="front")],
   time="night", blocking=BL_STAND_LIV),
 B("It is Thursday night. Tomorrow is Friday. He said he would decide by Friday.", LIV, [
   ONE(0, "worried", "I stand in the living room at night and look toward my husband by the door", "me", "worried"),
   ONE("decide", "sad", "my husband looks down without answering", "husband", "sad")], time="night"),
 # ---------------- THE CONFESSION (Sunday night, kitchen table) ----------------
 B("Let me go back to Sunday night, when I told him the truth.", KIT, [
   S(0, "wide", ["me", "husband"], {"me": "sad", "husband": "neutral"},
     "my husband and I sit across from each other at the kitchen table at night while I look at the camera"),
   TWO("truth", ["me", "husband"], {"me": "sad", "husband": "neutral"},
       "I fold my hands on the kitchen table and begin to speak")], time="night", blocking=BL_KIT_SIT),
 B("Ten years ago, I had an affair.", KIT, [
   ONE(0, "sad", "I look straight at the camera with a sad face at the kitchen table", "me", "sad", frame="face"),
   ONE("affair", "shock", "my husband goes very still across the kitchen table with wide eyes", "husband", "shock", frame="face")], time="night"),
 B("It happened one time. One time only.", KIT, [
   ONE(0, "sad", "I hold up one finger at the kitchen table and keep my voice low", "me", "sad"),
   ONE("only", "tear", "I look down with teary eyes at the kitchen table", "me", "tear", frame="face")], time="night"),
 B("I ended it myself. Nobody found out. Nobody made me stop.", KIT, [
   ONE(0, "determined", "I sit up straight at the kitchen table and speak clearly", "me", "determined"),
   ONE("stop", "sad", "I press my lips together and look at the camera", "me", "sad", frame="face")], time="night"),
 B("I have been faithful ever since. Every single day since.", KIT, [
   ONE(0, "sad", "I speak quietly across the kitchen table with my hands in my lap", "me", "sad"),
   ONE("day", "determined", "I lift my chin and look straight at the camera", "me", "determined", frame="face")], time="night"),
 B("We have two kids. A good marriage. A real one.", KIT, [
   ONE(0, "smile", "I smile softly at the kitchen table at night", "me", "smile"),
   ONE("real", "tear", "a tear runs down my cheek at the kitchen table", "me", "tear", frame="face")], time="night"),
 B("I did not tell him because I was caught. I was not caught.", KIT, [
   ONE(0, "sad", "I shake my head slowly at the kitchen table", "me", "sad"),
   ONE("caught", "determined", "I look straight into the camera with a firm face", "me", "determined", frame="face")], time="night"),
 B("After the kids went to bed, I sat him down at the kitchen table.", KIT, [
   ONE(0, "nervous", "I sit across from him at the kitchen table at night", "me", "nervous"),
   ONE("table", "nervous", "I fold my hands on the table and look across at him", "me", "nervous")], time="night"),
 B("He put his coffee down. He looked at me.", KIT, [
   ONE(0, "neutral", "my husband sets his coffee cup down on the table", "husband", "neutral"),
   ONE("me", "worried", "my husband looks at me with a worried face", "husband", "worried", frame="face")], time="night"),
 B("I said, I need to tell you something.", KIT, [
   ONE(0, "nervous", "I look at my husband with a nervous face", "me", "nervous", frame="face"),
   ONE("something", "worried", "my husband leans forward a little in his chair", "husband", "worried")], time="night"),
 B("I told him about the affair. One time. Ten years ago.", KIT, [
   ONE(0, "sad", "I speak slowly across the kitchen table while my husband listens without moving", "me", "sad"),
   ONE("ago", "shock", "my husband stares at me with a shocked face from his chair", "husband", "shock", frame="face")], time="night"),
 B("He listened to every word. He did not shout. He did not cry.", KIT, [
   ONE(0, "stare", "my husband sits still and listens with his hands together on the table", "husband", "stare"),
   ONE("cry", "sad", "my husband swallows hard and looks down at the table", "husband", "sad", frame="face")], time="night"),
 B("He just sat there with his hands flat on the table.", KIT, [
   ONE(0, "sad", "my husband sits at the kitchen table with his hands flat on the tabletop", "husband", "sad"),
   ONE("table", "worried", "I watch him from my chair with a worried face", "me", "worried", frame="face")], time="night"),
 B("Then he asked one question. Was it a mistake?", KIT, [
   ONE(0, "sad", "my husband looks up from the kitchen table and asks me one question", "husband", "sad"),
   ONE("mistake", "shock", "I stare back at him from across the table with a shocked face", "me", "shock")], time="night"),
 B("I said yes. The worst mistake of my life.", KIT, [
   ONE(0, "cry", "I speak across the kitchen table with tears in my eyes", "me", "cry", frame="face"),
   ONE("life", "sad", "my husband closes his eyes and lowers his head at the table", "husband", "sad", frame="face")], time="night"),
 B("I said I was sorry. I said it again.", KIT, [
   ONE(0, "sad", "I lean across the kitchen table with a sad face", "me", "sad"),
   ONE("again", "sad", "my husband looks at me with tired sad eyes", "husband", "sad", frame="face")], time="night"),
 B("He nodded slowly. He did not look at me.", KIT, [
   ONE(0, "sad", "my husband nods very slowly at the kitchen table and looks away", "husband", "sad"),
   ONE("me", "blank", "my husband stares into the corner of the kitchen with a blank face", "husband", "blank", frame="face")], time="night"),
 B("Then he said, I need time. I will decide by Friday.", KIT, [
   ONE(0, "sad", "my husband sits back in his chair at the kitchen table and speaks quietly", "husband", "sad"),
   ONE("Friday", "scared", "I look up at him from the kitchen table with a scared face", "me", "scared", frame="face")], time="night"),
 B("No shouting. No slammed doors. Just a quiet house and a long week.", KIT, [
   ONE(0, "sad", "I sit at the kitchen table in a quiet house at night", "me", "sad"),
   ONE("week", "tear", "I sit alone at the kitchen table with a tired stare", "me", "tear", frame="face")], time="night"),
 # ---------------- THE WEEK: Monday morning ----------------
 B("Monday morning, I made the kids breakfast. He made his own coffee.", KIT, [
   S(0, "wide", ["husband", "ella", "leo"],
     {"husband": "blank", "ella": "neutral", "leo": "neutral"},
     "I make breakfast for our two kids in the kitchen while my husband makes his own coffee at the counter"),
   ONE("coffee", "blank", "my husband holds his coffee cup by the counter and does not look at me", "husband", "blank")],
   time="morning", blocking=BL_KIT_BREAK),
 B("Our daughter asked why Daddy was so quiet.", KIT, [
   ONE(0, "confused", "our daughter looks up from the kitchen table with a confused face", "ella", "confused"),
   ONE("quiet", "confused", "our daughter tilts her head with a confused face", "ella", "confused", frame="face")], time="morning"),
 B("I told her he was just tired. She nodded and ate her toast.", KIT, [
   ONE(0, "smile", "I set a plate of toast in front of our daughter at the kitchen table", "me", "smile"),
   ONE("toast", "neutral", "our daughter nods and picks up her toast", "ella", "neutral", frame="face")], time="morning"),
 B("Our son drew a picture of the four of us and put it on the fridge.", KIT, [
   ONE(0, "happy", "our son holds up a drawing of four stick people", "leo", "happy"),
   S("fridge", "wide", ["leo", "me"], {"leo": "happy", "me": "sad"},
     "our son sticks his drawing on the kitchen fridge while I watch with a sad smile",
     subject="leo", camera="front")],
   time="morning", blocking={"leo": {"at": "fridge:front", "pose": "stand", "facing": "camera"},
                             "me": {"at": [-6.4, 2.6], "pose": "stand", "facing": "camera"}}),
 B("I looked at that picture for a long time.", KIT, [
   ONE(0, "sad", "I stand in the kitchen and look at the drawing of our family", "me", "sad"),
   ONE("time", "tear", "I touch the corner of the drawing with a tear in my eye", "me", "tear", frame="face")],
   time="morning", blocking={"me": {"at": [-8.0, 2.2], "pose": "stand", "facing": "camera"}}),
 # ---------------- THE WEEK: nights and Wednesday ----------------
 B("On Monday night, he slept on the sofa.", LIV, [
   S(0, "wide", ["husband"], {"husband": "sad"},
     "my husband sits awake on the sofa in the dark living room", subject="husband", camera="front"),
   ONE("sofa", "sad", "I stand by the living room doorway holding a blanket", "me", "sad")],
   time="night", blocking={"husband": {"at": "sofa:2", "pose": "sit", "facing": "camera"},
                           "me": {"at": [2.6, -14.0], "pose": "stand", "facing": "camera"}}),
 B("On Wednesday, he laughed at our son's joke. Then he stopped himself.", LIV, [
   S(0, "wide", ["husband", "leo"], {"husband": "laugh", "leo": "grin"},
     "my husband laughs at our son in the living room while our son grins up at him",
     subject="husband", camera="front"),
   ONE("stopped", "sad", "my husband smiles, then his face falls and he looks down at the floor", "husband", "sad", frame="face")],
   time="day", blocking={"husband": {"at": [9.9, 2.0], "pose": "stand", "facing": "camera"},
                         "leo": {"at": [8.1, 3.4], "pose": "stand", "facing": "camera"}}),
 B("Every truth has a price. Ours is standing by the door.", LIV, [
   ONE(0, "sad", "I stand in the living room and look toward the front door with a sad face", "me", "sad"),
   ONE("door", "sad", "I look across the living room toward the door and sigh", "me", "sad")],
   time="day", blocking={"me": {"at": [2.4, 3.2], "pose": "stand", "facing": "camera"}}),
 # ---------------- BEDROOM: Wednesday night ----------------
 B("On Wednesday night, I touched his hand on the bed.", BED, [
   S(0, "wide", ["me", "husband"], {"me": "worried", "husband": "sad"},
     "my husband and I sit apart on our bed in the dark bedroom at night", subject="me", camera="wide"),
   ONE("bed", "worried", "I reach over toward my husband on the bed", "me", "worried")], time="night", blocking=BL_BED_SIT),
 B("He pulled it back. Not hard. Just away.", BED, [
   ONE(0, "sad", "my husband pulls his hand back to his side on the bed", "husband", "sad"),
   ONE("away", "cry", "I close my eyes and a tear runs down my cheek", "me", "cry", frame="face")], time="night"),
 B("He is a good man. He has always been a good man.", BED, [
   ONE(0, "sad", "I look ahead in the dark bedroom", "me", "sad"),
   ONE("man", "tear", "I look at my husband with soft sad eyes", "me", "tear", frame="face")], time="night"),
 B("And I am the one who hurt him.", BED, [
   ONE(0, "cry", "I cry quietly in the dark bedroom", "me", "cry", frame="face"),
   ONE("him", "sad", "my husband sits on his side of the bed and looks away", "husband", "sad")], time="night"),
 # ---------------- Thursday morning ----------------
 B("Thursday morning, he got up early and made the kids lunch.", KIT, [
   S(0, "wide", ["husband", "me", "ella", "leo"],
     {"husband": "blank", "me": "worried", "ella": "neutral", "leo": "neutral"},
     "my husband packs lunch boxes at the kitchen counter in the morning while I watch and the kids sit at the table"),
   ONE("lunch", "sad", "my husband packs a lunch box and closes it on the counter", "husband", "sad")],
   time="morning", blocking={"husband": {"at": "counter:front", "pose": "stand", "facing": "camera"},
                             "me": {"at": [-3.2, -0.8], "pose": "stand", "facing": "camera"},
                             "ella": {"at": "dining:b", "pose": "sit", "facing": "camera"},
                             "leo": {"at": "dining:c", "pose": "sit", "facing": "camera"}}),
 B("He still kissed them goodbye. He did not look at me.", KIT, [
   S(0, "wide", ["husband", "ella", "leo"], {"husband": "smile", "ella": "happy", "leo": "happy"},
     "my husband leans down and kisses our daughter and son goodbye"),
   ONE("me", "sad", "I watch him with a sad face", "me", "sad")], time="morning"),
 # ---------------- THURSDAY NIGHT: suitcase, clock, door ----------------
 B("Thursday night, the kids are asleep.", LIV, [
   S(0, "wide", ["me", "husband"], {"me": "worried", "husband": "sad"},
       "the living room is dark and quiet at night while I stand near the sofa and my husband stands by the front door",
     [DOOR]),
   ONE("asleep", "worried", "I look toward the dark hallway with a worried face", "me", "worried")],
   time="night", blocking=BL_STAND_LIV),
 B("He carried a suitcase down the stairs. He packed it himself.", LIV, [
   S(0, "wide", ["husband", "me"], {"husband": "sad", "me": "worried"},
     "my husband sets a packed suitcase down on the floor by the front door at night while I watch",
     [SUIT], subject="suitcase", camera="front"),
   ONE("himself", "sad", "I stand still and watch him with a sad face", "me", "sad")], time="night"),
 B("Now it stands by our front door. Packed. Full. Real.", LIV, [
   S(0, "medium", ["husband", "me"], {"husband": "sad", "me": "worried"},
     "the packed suitcase stands on the floor by the front door at night",
     [SUIT], subject="suitcase", camera="front"),
   ONE("real", "sad", "I look toward my husband by the door with a worried face", "me", "worried")], time="night"),
 B("His hand is on the handle. He has not picked it up yet.", LIV, [
   S(0, "wide", ["husband"], {"husband": "sad"},
     "my husband rests his hand on the handle of the packed suitcase by the front door",
     [SUIT], subject="husband", camera="front"),
   ONE("picked", "worried", "I watch his hand with worried eyes", "me", "worried", frame="face")], time="night"),
 B("The clock on the wall says eleven fifty.", LIV, [
   S(0, "face", ["me"], {"me": "worried"}, "the clock on the living room wall reads eleven fifty at night",
     [CLOCK], subject="clock", camera="front"),
   S("fifty", "medium", ["me"], {"me": "worried"}, "the clock on the living room wall at night",
     [CLOCK], subject="clock", camera="front")], time="night"),
 B("Friday is ten minutes away.", LIV, [
   ONE(0, "worried", "I look away from the wall toward my husband with a worried face", "me", "worried"),
   ONE("away", "sad", "my husband looks down without moving", "husband", "sad")], time="night"),
 B("He has not said yes. He has not said no.", LIV, [
   ONE(0, "sad", "I stand in the living room with my arms crossed and look at him", "me", "sad"),
   ONE("no", "blank", "my husband keeps a still blank face and says nothing", "husband", "blank", frame="face")], time="night"),
 B("Our two kids are asleep down the hall. They do not know.", LIV, [
   ONE(0, "sad", "I look toward the dark hallway where our kids are asleep", "me", "sad"),
   ONE("know", "tear", "I cover my mouth with my hand and hold back tears", "me", "tear", frame="face")], time="night"),
 B("In the morning, they will ask where Daddy is going.", LIV, [
   ONE(0, "cry", "I cry quietly in the living room and look down at the floor", "me", "cry", frame="face"),
   ONE("going", "sad", "my husband looks down the hallway toward the kids' rooms with a heavy face", "husband", "sad")], time="night"),
 B("Maybe he stays. Maybe he goes. I do not get to choose.", LIV, [
   ONE(0, "sad", "I look from my husband to the door and back with a sad face", "me", "sad"),
   ONE("choose", "worried", "I let my shoulders drop and look down", "me", "worried", frame="face")], time="night"),
 B("I broke something that took years to build.", LIV, [
   ONE(0, "sad", "I look around our living room with a sad face", "me", "sad"),
   ONE("build", "tear", "I close my eyes and a tear runs down my cheek", "me", "tear", frame="face")], time="night"),
 B("One mistake. One night. Ten years ago.", LIV, [
   ONE(0, "sad", "I look straight at the camera with a sad face", "me", "sad", frame="face"),
   ONE("ago", "sad", "I stay quiet in the dark living room and look down", "me", "sad")], time="night"),
 B("And one honest sentence, ten years late.", LIV, [
   ONE(0, "sad", "I hold my hands together in front of me and speak quietly", "me", "sad"),
   ONE("late", "tear", "I look at the camera with wet eyes", "me", "tear", frame="face")], time="night"),
 B("I told myself the truth would fix it.", LIV, [
   ONE(0, "worried", "I look at the camera with a worried face in the dark living room", "me", "worried", frame="face"),
   ONE("fix", "sad", "I look toward my husband by the door with a sad face", "me", "sad")], time="night"),
 B("But truth does not promise a happy ending.", LIV, [
   ONE(0, "sad", "I shake my head slowly and look down", "me", "sad"),
   ONE("ending", "tear", "I wipe a tear from my cheek", "me", "tear", frame="face")], time="night"),
 B("Maybe it just ends the hiding.", LIV, [
   ONE(0, "determined", "I look up at the camera with a firm tired face", "me", "determined", frame="face"),
   ONE("hiding", "sad", "I let out a slow breath and stand up straight", "me", "sad")], time="night"),
 B("He looks at me. He looks at the door. He looks at the suitcase.", LIV, [
   ONE(0, "sad", "my husband looks at me from the front door", "husband", "sad", frame="face"),
   ONE("door", "sad", "my husband turns his head toward the door", "husband", "sad"),
   S("suitcase", "medium", ["husband", "me"], {"husband": "sad", "me": "worried"},
     "my husband looks down at the packed suitcase by the door while I watch",
     [SUIT], subject="suitcase", camera="front")], time="night"),
 B("Then he looks at the clock.", LIV, [
   S(0, "face", ["husband"], {"husband": "sad"},
     "the clock on the living room wall at night", [CLOCK], subject="clock", camera="front")], time="night"),
 B("I have been faithful for ten years. I ended it myself, one time.", LIV, [
   ONE(0, "determined", "I look at the camera with an honest face in the living room", "me", "determined", frame="face"),
   ONE("one", "sad", "I hold up one finger and then lower my hand", "me", "sad")], time="night"),
 B("I have two kids and a good marriage. And a suitcase by the door.", LIV, [
   ONE(0, "sad", "I speak to the camera with my hands open by my sides", "me", "sad"),
   S("suitcase", "medium", ["me", "husband"], {"me": "sad", "husband": "sad"},
     "my husband stands by the door and the packed suitcase sits at his feet while I speak",
     [SUIT], subject="suitcase", camera="front")], time="night"),
 B("Was honesty a mistake? I still do not know.", LIV, [
   ONE(0, "worried", "I look at the camera with a worried face", "me", "worried", frame="face"),
   ONE("know", "sad", "I shrug slowly and look down at the floor", "me", "sad")], time="night"),
 B("What I know is this. I am done hiding.", LIV, [
   ONE(0, "determined", "I stand in the living room and speak clearly to the camera", "me", "determined"),
   ONE("hiding", "determined", "I look straight into the camera and nod once", "me", "determined", frame="face")], time="night"),
 B("He does not shout. He does not cry. He just thinks.", LIV, [
   ONE(0, "blank", "my husband stands by the door with a still face and stares at the floor", "husband", "blank"),
   ONE("thinks", "sad", "my husband presses his lips together and looks away", "husband", "sad", frame="face")], time="night"),
 B("I have never been so quiet in my own house.", LIV, [
   ONE(0, "sad", "I stand in the quiet living room and look around", "me", "sad"),
   S("house", "wide", ["me"], {"me": "sad"}, "I stand alone in the dark living room with the front door behind me",
     subject="me", camera="wide")], time="night"),
 B("Every second, that handle gets closer to the door.", LIV, [
   ONE(0, "worried", "I watch my husband by the front door", "me", "worried"),
   S("handle", "wide", ["husband"], {"husband": "sad"},
     "my husband shifts his grip on the handle of the suitcase by the door",
     [SUIT], subject="suitcase", camera="front")], time="night"),
 B("I thought honesty would free us.", LIV, [
   ONE(0, "cry", "I look at the camera with tears running down my face", "me", "cry", frame="face"),
   S("free", "wide", ["husband"], {"husband": "sad"},
     "my husband stands at the front door with the suitcase, not moving",
     [SUIT], subject="suitcase", camera="front")], time="night"),
 B("Subscribe for part two.", LIV, [
   ONE(0, "smile", "I look at the camera and give a small hopeful smile in the living room", "me", "smile", has=[CTA]),
   ONE("two", "determined", "I wipe my tears and look straight at the camera", "me", "determined", frame="face", has=[CTA])], time="night"),
]

# silent plain-text card beat at the end (no voice reads it)
beats.append({
 "line": "", "place": LIV, "scene": "story", "style": "town", "time": "night",
 "shots": [{"on": 0, "frame": "medium", "who": ["me"], "face": {"me": "neutral"},
            "does": "the plain text card fills the screen while the wife stands still",
            "has": [{"thing": "reveal card"}]}],
 "holds": 1,
})

story = {
  "title": "The Confession 🤫",
  "format": "vertical",
  "genre": "heartfelt",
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
  "seed": 5828,
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "repeat": "same BloxTales house recipe as the previous Short; the brief asks for the front-door suitcase hook at night",
  "cast": [
    {"name": "me", "preset": "mom", "why": "the narrator and wife who confesses a ten-year-old affair and waits by the door on Thursday night", "personality": "kind",
     "look": {"skin": "#e8b48c", "top": {"kind": "zip", "color": "#c96f5a", "inner": "#f4ead8"}, "pants": {"kind": "jeans", "color": "#3a4a63"}, "hair": {"style": "bun", "color": "#3a2a1e"}}},
    {"name": "husband", "preset": "flannel dad", "why": "the wife's husband who listens, says he needs time, and will decide by Friday", "personality": "calm"},
    {"name": "ella", "preset": "kid", "role": "kid", "why": "the couple's daughter who asks why Daddy is so quiet", "personality": "sweet",
     "look": {"skin": "#e8b48c", "top": {"kind": "tee", "color": "#f2a6c0"}, "pants": {"kind": "jeans", "color": "#4a6a9a"}, "hair": {"style": "long", "color": "#5a3a24"}}},
    {"name": "leo", "preset": "kid", "role": "kid", "why": "the couple's son who draws a picture of the four of them", "personality": "cheerful",
     "look": {"skin": "#e8b48c", "top": {"kind": "tee", "color": "#6fc7e8"}, "pants": {"kind": "plain", "color": "#3a4a63"}, "hair": {"style": "messy", "color": "#3a2a1e"}}},
  ],
  "places": [
    {"name": LIV, "build": "building:house:living", "seed": 5801},
    {"name": KIT, "build": "building:house:kitchen", "seed": 5802},
    {"name": BED, "build": "building:house:bedroom", "seed": 5803},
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
