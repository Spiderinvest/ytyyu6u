#!/usr/bin/env python3
# Builds renders/bloxtales/project/story.json for the BloxTales Short "The Suitcase".
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project', 'story.json')

def S(on, frame, who, face, does, has=None):
    sh = {"on": on, "frame": frame, "who": who, "face": face, "does": does}
    if has:
        sh["has"] = [({"thing": h} if isinstance(h, str) else h) for h in has]
    return sh

def B(line, place, shots, time=None, keys=None, scene="story", style="town"):
    b = {"line": line, "place": place, "scene": scene, "style": style, "shots": shots}
    if time: b["time"] = time
    if keys: b["keys"] = keys
    return b

HOME = "home"; STREET = "the street"; DINER = "the diner"; PARTY = "the party hall"; MARKET = "the market"; ROAD = "the road home"

beats = [
 B("I told my dad to give me my whole savings. Today. Not when I'm older.", HOME, [
   S(0, "medium", ["me", "dad"], {"me": "determined", "dad": "shock"}, "the kid points at his dad across the room while his dad stares"),
   S("Today", "face", ["me"], {"me": "smirk"}, "the kid smirks with his hand out")], keys=["savings"]),
 B("He just stared at me across the kitchen table.", HOME, [
   S(0, "medium", ["dad", "me"], {"dad": "blank", "me": "neutral"}, "the dad stares at the kid across the table without moving"),
   S("table", "face", ["dad"], {"dad": "stare"}, "the dad stares at the kid and lowers his head")], keys=["stared"]),
 B("I told him I was old enough to make my own choices.", HOME, [
   S(0, "medium", ["me", "dad"], {"me": "determined", "dad": "sad"}, "the kid points at himself and stands tall"),
   S("choices", "face", ["me"], {"me": "smirk"}, "the kid crosses his arms and smirks")], keys=["choices"]),
 B("I said I could spend it better than he ever could.", HOME, [
   S(0, "medium", ["me", "dad"], {"me": "smirk", "dad": "sad"}, "the kid points at himself and laughs"),
   S("better", "face", ["dad"], {"dad": "sad"}, "the dad looks down and shakes his head")], keys=["better"]),
 B("So he opened the safe and gave me every single coin.", HOME, [
   S(0, "medium", ["dad"], {"dad": "sad"}, "the dad holds up a heavy bag of coins", ["coin bag"]),
   S("coin", "medium", ["dad", "me"], {"dad": "neutral", "me": "grin"}, "the dad gives the kid the bag of coins", ["coin bag"])], keys=["coin"]),
 B("I packed one suitcase and walked out the front door.", HOME, [
   S(0, "medium", ["me"], {"me": "happy"}, "the kid lifts a suitcase and walks out", ["suitcase"]),
   S("door", "wide", ["me"], {"me": "grin"}, "the kid walks out of the house carrying the suitcase", ["suitcase"])], keys=["suitcase"]),

 B("I didn't look back. Not once.", STREET, [
   S(0, "wide", ["me"], {"me": "cool"}, "the kid walks down the street carrying his suitcase without turning around", ["suitcase"]),
   S("once", "face", ["me"], {"me": "grin"}, "the kid grins and keeps walking forward", ["suitcase"])], keys=["back"]),
 B("The city was huge and loud, and I was finally free.", STREET, [
   S(0, "wide", ["me"], {"me": "happy"}, "the kid walks along the busy city street with his suitcase", ["suitcase"]),
   S("free", "medium", ["me"], {"me": "laugh"}, "the kid throws his arms up and laughs", ["suitcase"])], keys=["free"]),
 B("Nobody could tell me what to do anymore.", STREET, [
   S(0, "medium", ["me"], {"me": "cool"}, "the kid walks down the street with his suitcase and shrugs", ["suitcase"]),
   S("anymore", "face", ["me"], {"me": "grin"}, "the kid smiles and looks ahead", ["suitcase"])], keys=["nobody"]),
 B("My friend Max was waiting on the corner.", STREET, [
   S(0, "wide", ["me", "max"], {"me": "happy", "max": "cool"}, "the kid runs up to Max on the corner"),
   S("Max", "medium", ["max", "me"], {"max": "smirk", "me": "grin"}, "Max waves at the kid")], keys=["Max"]),

 B("First stop was the burger place. I paid for everyone inside.", DINER, [
   S(0, "wide", ["me", "max"], {"me": "happy", "max": "grin"}, "the kid and Max walk into the diner"),
   S("paid", "medium", ["me"], {"me": "grin"}, "the kid holds up a bag of coins and points around the room", ["coin bag"])], keys=["paid"]),
 B("We ate until we couldn't move, and I ordered one more round.", DINER, [
   S(0, "medium", ["me", "max"], {"me": "laugh", "max": "laugh"}, "the kid and Max laugh while eating at the table"),
   S("round", "medium", ["me"], {"me": "happy"}, "the kid waves his hand and points at his plate")], keys=["round"]),
 B("Max said I was the most generous friend in the world.", DINER, [
   S(0, "medium", ["max", "me"], {"max": "grin", "me": "happy"}, "Max pats the kid on the shoulder and grins"),
   S("world", "face", ["me"], {"me": "smile"}, "the kid smiles and points at himself")], keys=["generous"]),
 B("By the second day, half my money was gone.", STREET, [
   S(0, "wide", ["me"], {"me": "worried"}, "the kid holds his coin bag upside down and shakes it", ["coin bag"]),
   S("half", "face", ["me"], {"me": "worried"}, "the kid looks into the coin bag and frowns", ["coin bag"])], keys=["half"]),
 B("Max said we should throw a party. A huge one.", STREET, [
   S(0, "medium", ["max", "me"], {"max": "grin", "me": "happy"}, "Max points at the kid and grins"),
   S("huge", "medium", ["me"], {"me": "laugh"}, "the kid jumps and throws his arms up")], keys=["party"]),

 B("We rented a whole party hall and invited the school.", PARTY, [
   S(0, "wide", ["me", "max"], {"me": "happy", "max": "grin"}, "the kid and Max walk into the party hall"),
   S("school", "medium", ["me"], {"me": "laugh"}, "the kid waves both arms to welcome a crowd")], keys=["party"]),
 B("Everyone cheered my name. Nobody asked who paid.", PARTY, [
   S(0, "wide", ["me", "max"], {"me": "laugh", "max": "happy"}, "everyone cheers while the kid dances in the middle"),
   S("paid", "face", ["me"], {"me": "smirk"}, "the kid smirks and points at himself")], keys=["paid"]),
 B("I paid for the music, the cake, and every light in the room.", PARTY, [
   S(0, "wide", ["me", "max"], {"me": "laugh", "max": "happy"}, "the kid dances in the party hall and waves his arms"),
   S("paid", "medium", ["me"], {"me": "grin"}, "the kid holds up his coin bag and points at the room", ["coin bag"])], keys=["paid"]),
 B("By the third day, I had ten coins left.", PARTY, [
   S(0, "medium", ["me"], {"me": "worried"}, "the kid counts a few coins in his hand", ["coins"]),
   S("ten", "face", ["me"], {"me": "sad"}, "the kid holds up the coins and stares at them", ["coins"])], keys=["ten"]),
 B("I bought one last snack, and my pockets were empty.", STREET, [
   S(0, "wide", ["me"], {"me": "sad"}, "the kid holds up a coin bag and turns it over", ["coin bag"]),
   S("empty", "face", ["me"], {"me": "shock"}, "the kid pulls his empty pockets out and stares")], keys=["empty"]),
 B("I turned around, and Max was gone.", STREET, [
   S(0, "wide", ["me"], {"me": "confused"}, "the kid looks around the street and turns in a circle"),
   S("gone", "face", ["me"], {"me": "worried"}, "the kid looks left and right with his mouth open")], keys=["gone"]),
 B("I called his name. Only the street answered.", STREET, [
   S(0, "medium", ["me"], {"me": "nervous"}, "the kid cups his hands around his mouth and calls out"),
   S("answered", "wide", ["me"], {"me": "sad"}, "the kid stands alone in the street and looks around")], keys=["alone"]),
 B("He left me one message. Text me when you're rich again.", STREET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid holds up his phone and stares at it", ["phone"]),
   S("Text", "face", ["me"], {"me": "shock"}, "the kid drops his arm and stares at the phone", ["phone"])], keys=["message"]),
 B("I had no money. No food. No ride home. And the sky was getting dark.", STREET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid sits on the kerb alone and hugs his bag", ["bag"]),
   S("home", "face", ["me"], {"me": "cry"}, "the kid cries into his hands"),
   S("dark", "wide", ["me"], {"me": "sad"}, "the kid sits on the kerb under the street lights", ["bag"])], keys=["no"]),
 B("I was too proud to call my dad.", STREET, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid holds his phone, then puts it away", ["phone"]),
   S("proud", "face", ["me"], {"me": "sad"}, "the kid shakes his head and looks down")], keys=["proud"]),

 B("I told myself I could fix this alone.", STREET, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid stands up from the kerb and nods"),
   S("alone", "face", ["me"], {"me": "worried"}, "the kid looks down the street and bites his lip")], keys=["alone"]),
 B("So I walked until I found a market.", MARKET, [
   S(0, "wide", ["me"], {"me": "sad"}, "the kid walks into the busy market carrying his bag", ["bag"]),
   S("market", "medium", ["me"], {"me": "neutral"}, "the kid stops in the market and looks around", ["bag"])], keys=["market"]),
 B("A shop owner said he had one job for me.", MARKET, [
   S(0, "wide", ["me", "boss"], {"me": "nervous", "boss": "neutral"}, "the boss walks up to the kid and points at some boxes"),
   S("job", "medium", ["boss", "me"], {"boss": "neutral", "me": "worried"}, "the boss points at the kid, then at the boxes")], keys=["job"]),
 B("Carry these boxes all day, and you get one meal.", MARKET, [
   S(0, "medium", ["boss", "me"], {"boss": "neutral", "me": "nervous"}, "the boss points at the boxes on the ground"),
   S("meal", "medium", ["me"], {"me": "sad"}, "the kid looks down at the boxes")], keys=["boxes"]),

 B("I took it. My hands were soft. The boxes were not.", MARKET, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid lifts a heavy box and walks", ["box"]),
   S("boxes", "face", ["me"], {"me": "sweat"}, "the kid struggles to hold the box with shaking arms", ["box"])], keys=["soft"]),
 B("My back hurt. My arms shook. The work never ended.", MARKET, [
   S(0, "medium", ["me"], {"me": "sweat"}, "the kid carries another box across the market and bends over", ["box"]),
   S("never", "face", ["me"], {"me": "sad"}, "the kid stops and wipes his head")], keys=["never"]),
 B("All day I carried hot food past my nose.", MARKET, [
   S(0, "medium", ["me"], {"me": "hungry"}, "the kid carries a box past the food stalls", ["box"]),
   S("food", "face", ["me"], {"me": "hungry"}, "the kid closes his eyes and sniffs the air", ["box"])], keys=["hot"]),
 B("One evening I sat behind the shop, holding my one bowl.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid sits on the ground behind the shop holding a bowl", ["bowl"]),
   S("bowl", "face", ["me"], {"me": "sad"}, "the kid looks down at the bowl in his hands", ["bowl"])], time="evening", keys=["bowl"]),
 B("It was cold. And it was not enough.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid eats from the bowl slowly", ["bowl"]),
   S("enough", "face", ["me"], {"me": "cry"}, "the kid looks into the empty bowl and cries", ["bowl"])], keys=["cold"]),
 B("That night my stomach hurt more than my back.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid curls up on the ground behind the shop", ["bowl"]),
   S("hurt", "face", ["me"], {"me": "cry"}, "the kid holds his stomach and frowns")], keys=["stomach"]),
 B("Then I remembered my dad's house.", MARKET, [
   S(0, "face", ["me"], {"me": "stare"}, "the kid stares ahead and thinks"),
   S("house", "medium", ["me"], {"me": "sad"}, "the kid puts the bowl down and looks up", ["bowl"])], keys=["dad"]),
 B("Even the workers there ate warm dinner every night.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid sits on the ground and hugs his knees"),
   S("dinner", "face", ["me"], {"me": "cry"}, "the kid looks down and tears up")], keys=["warm"]),
 B("I had said I didn't need him.", MARKET, [
   S(0, "face", ["me"], {"me": "sad"}, "the kid covers his face with his hands"),
   S("him", "medium", ["me"], {"me": "cry"}, "the kid wipes his eyes")], keys=["need"]),
 B("Now I would beg to be his worker.", MARKET, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid stands up and nods"),
   S("worker", "face", ["me"], {"me": "determined"}, "the kid points at himself and nods")], keys=["worker"]),
 B("I wrote a speech on a piece of paper.", MARKET, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid writes on a piece of paper", ["paper"]),
   S("paper", "medium", ["me"], {"me": "neutral"}, "the kid holds up the piece of paper", ["paper"])], keys=["paper"]),
 B("Dad, I'm sorry. I don't deserve to be your son.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid holds the paper and points at the words", ["paper"]),
   S("son", "face", ["me"], {"me": "cry"}, "the kid looks down at the paper and cries", ["paper"])], keys=["sorry"]),
 B("I said it to the boxes until I knew it by heart.", MARKET, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid stands in front of the boxes and holds up the paper", ["paper", "box"]),
   S("heart", "face", ["me"], {"me": "determined"}, "the kid nods and puts the paper away")], keys=["heart"]),

 B("Then I picked up my empty bag and started walking home.", ROAD, [
   S(0, "wide", ["me"], {"me": "determined"}, "the kid picks up his bag and walks down the road", ["bag"]),
   S("home", "medium", ["me"], {"me": "nervous"}, "the kid walks along the road carrying his bag", ["bag"])], keys=["home"]),
 B("I walked past the hills. I walked past the shops.", ROAD, [
   S(0, "wide", ["me"], {"me": "neutral"}, "the kid walks along the road past the hills", ["bag"]),
   S("shops", "medium", ["me"], {"me": "nervous"}, "the kid keeps walking along the road", ["bag"])], keys=["walked"]),
 B("I expected the gate locked. I expected him angry. I expected a list of everything I broke.", ROAD, [
   S(0, "medium", ["me"], {"me": "nervous"}, "the kid walks slowly and looks ahead", ["bag"]),
   S("angry", "face", ["me"], {"me": "scared"}, "the kid stops and bites his lip"),
   S("broke", "face", ["me"], {"me": "sad"}, "the kid looks down at his bag and shakes his head", ["bag"])], keys=["angry"]),
 B("But when I reached the top of the road, I stopped.", ROAD, [
   S(0, "wide", ["me"], {"me": "neutral"}, "the kid reaches the top of the road and stops", ["bag"]),
   S("stopped", "face", ["me"], {"me": "shock"}, "the kid freezes with his mouth open")], keys=["stopped"]),
 B("My dad was standing at the end of the road.", ROAD, [
   S(0, "wide", ["me", "dad"], {"me": "shock", "dad": "neutral"}, "the dad stands in the middle of the road looking out"),
   S("dad", "medium", ["dad"], {"dad": "sad"}, "the dad looks down the road and holds his hand above his eyes")], keys=["dad"]),
 B("Not inside. Not asleep. Standing there, looking out.", ROAD, [
   S(0, "medium", ["dad"], {"dad": "sad"}, "the dad stands at the end of the road and looks around"),
   S("looking", "face", ["dad"], {"dad": "worried"}, "the dad squints down the road")], keys=["standing"]),
 B("He had come out there every single morning.", ROAD, [
   S(0, "wide", ["dad", "me"], {"dad": "shock", "me": "cry"}, "the dad sees the kid and gasps"),
   S("morning", "face", ["me"], {"me": "cry"}, "the kid cries and covers his mouth")], keys=["morning"]),
 B("Every morning since the day I left.", ROAD, [
   S(0, "medium", ["dad"], {"dad": "sad"}, "the dad takes a step toward the kid"),
   S("left", "face", ["dad"], {"dad": "cry"}, "the dad tears up and holds out his arms")], keys=["left"]),
 B("He had waited for me. Not to punish me. Just to see me.", ROAD, [
   S(0, "medium", ["dad", "me"], {"dad": "smile", "me": "cry"}, "the dad holds the kid by the shoulders and smiles"),
   S("see", "face", ["dad"], {"dad": "cry"}, "the dad smiles with tears in his eyes")], keys=["waited"]),
 B("Before I could say my speech, he ran.", ROAD, [
   S(0, "wide", ["dad", "me"], {"dad": "happy", "me": "shock"}, "the dad runs toward the kid"),
   S("ran", "medium", ["dad"], {"dad": "happy"}, "the dad runs along the road toward the kid")], keys=["ran"]),
 B("My dad ran to me. My dad never runs.", ROAD, [
   S(0, "wide", ["dad", "me"], {"dad": "happy", "me": "cry"}, "the dad runs up to the kid"),
   S("runs", "face", ["me"], {"me": "cry"}, "the kid wipes his tears and laughs")], keys=["runs"]),
 B("He threw his arms around me and wouldn't let go.", ROAD, [
   S(0, "medium", ["dad", "me"], {"dad": "happy", "me": "cry"}, "the dad hugs the kid tightly"),
   S("go", "face", ["me"], {"me": "cry"}, "the kid hugs the dad back and cries")], keys=["hugs"]),
 B("Dad, I'm sorry. I don't deserve to be your son.", ROAD, [
   S(0, "medium", ["me", "dad"], {"me": "sad", "dad": "smile"}, "the kid looks up at his dad and holds up the paper", ["paper", {"thing": "speech bubble", "text": "Dad, I'm sorry. I don't deserve to be your son."}]),
   S("son", "face", ["me"], {"me": "cry"}, "the kid wipes his tears")], keys=["sorry"]),
 B("He didn't even answer that.", ROAD, [
   S(0, "medium", ["dad", "me"], {"dad": "smile", "me": "confused"}, "the dad shakes his head and hugs the kid again"),
   S("answer", "face", ["dad"], {"dad": "smile"}, "the dad smiles at the kid")], keys=["answer"]),

 B("He gave me a new jacket and a ring for my finger.", HOME, [
   S(0, "wide", ["dad", "me"], {"dad": "happy", "me": "shock"}, "the dad holds up a jacket and gives it to the kid", ["jacket"]),
   S("ring", "medium", ["dad", "me"], {"dad": "smile", "me": "happy"}, "the dad puts a ring on the kid's finger", ["ring"])], keys=["ring"]),
 B("He lit every lamp in the house and opened the gate to the town.", HOME, [
   S(0, "wide", ["dad", "me"], {"dad": "happy", "me": "happy"}, "the dad and the kid walk into the house and the dad points at the lamps"),
   S("gate", "medium", ["dad"], {"dad": "laugh"}, "the dad claps and waves the kid inside")], keys=["lamp"]),
 B("My son was gone, and now he is home.", HOME, [
   S(0, "medium", ["dad", "me"], {"dad": "smile", "me": "happy"}, "the dad puts his arm around the kid", [{"thing": "speech bubble", "text": "My son was gone, and now he is home."}]),
   S("home", "face", ["me"], {"me": "smile"}, "the kid smiles at his dad")], keys=["home"]),
 B("I lost everything I took. I almost lost everything that mattered.", HOME, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid holds up his empty bag and looks at it", ["bag"]),
   S("mattered", "medium", ["me", "dad"], {"me": "smile", "dad": "smile"}, "the kid looks at his dad and smiles")], keys=["lost"]),

 B("It's your story too.", HOME, [
   S(0, "medium", ["me"], {"me": "neutral"}, "the plain text card fills the screen while the kid stands still", [{"thing": "reveal card", "part": "1"}])], keys=["story"]),
 B("We all walked away from God and wasted what he gave us.", HOME, [
   S(0, "face", ["me"], {"me": "neutral"}, "the plain text card fills the screen while the kid stands still", [{"thing": "reveal card", "part": "2"}])], keys=["God"]),
 B("Jesus took our punishment, rose again, and everyone who comes home is forgiven.", HOME, [
   S(0, "medium", ["me"], {"me": "neutral"}, "the plain text card fills the screen while the kid stands still", [{"thing": "reveal card", "part": "2"}]),
   S("and", "medium", ["me"], {"me": "neutral"}, "the plain text card fills the screen while the kid stands still", [{"thing": "reveal card", "part": "2"}])], keys=["Jesus"]),
]

story = {
  "title": "The Suitcase 🧳",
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
  "voice": {"provider": "free", "id": "en-US-AnaNeural", "speed": 1.6},
  "seed": 7318,
  "pace": "quick story beats, plain-text verse and one gospel line in the last few seconds",
  "make": {
    "coin bag": [{"shape": "egg", "color": "#b98a4a", "size": 1.1, "at": [0, 0.7, 0]}, {"shape": "ball", "color": "#f2c94c", "size": 0.3, "at": [0, 1.25, 0.25]}],
    "suitcase": [{"shape": "box", "color": "#3a6fb0", "w": 1.5, "h": 1.0, "d": 0.6, "at": [0, 0.6, 0]}, {"shape": "box", "color": "#1c2a4a", "w": 0.5, "h": 0.16, "d": 0.14, "at": [0, 1.25, 0]}],
    "box": [{"shape": "box", "color": "#b07a42", "w": 1.2, "h": 1.0, "d": 1.2, "at": [0, 0.55, 0]}],
    "bowl": [{"shape": "box", "color": "#d9d4c8", "w": 1.0, "h": 0.4, "d": 1.0, "at": [0, 0.3, 0]}],
    "paper": [{"shape": "box", "color": "#f4f1e8", "w": 1.1, "h": 0.06, "d": 1.4, "at": [0, 0.1, 0]}],
    "phone": [{"shape": "box", "color": "#16181f", "w": 0.55, "h": 0.95, "d": 0.12, "at": [0, 0.6, 0]}],
    "bag": [{"shape": "box", "color": "#7a5a3a", "w": 1.0, "h": 1.1, "d": 0.6, "at": [0, 0.6, 0]}],
    "jacket": [{"shape": "box", "color": "#2e7a3a", "w": 1.5, "h": 1.2, "d": 0.4, "at": [0, 0.7, 0]}],
    "ring": [{"shape": "ball", "color": "#f2c94c", "size": 0.34, "at": [0, 0.2, 0]}],
    "coins": [{"shape": "ball", "color": "#f2c94c", "size": 0.3, "at": [0, 0.3, 0]}, {"shape": "ball", "color": "#f2c94c", "size": 0.3, "at": [0.3, 0.3, 0.1]}],
  },
  "cast": [
    {"name": "me", "preset": "kid", "why": "the kid who takes his savings early and comes home", "personality": "cocky"},
    {"name": "dad", "preset": "dad", "why": "the dad who gives him the money and waits at the road every morning", "personality": "kind"},
    {"name": "max", "preset": "drip teen", "why": "the friend who celebrates while the money lasts", "personality": "sly"},
    {"name": "boss", "preset": "businessman", "why": "the market shop owner who gives him one job for one meal", "personality": "strict"},
  ],
  "places": [
    {"name": HOME, "build": "building:house:living", "seed": 118},
    {"name": STREET, "build": "city:street", "seed": 207},
    {"name": DINER, "build": "building:diner:diner", "seed": 331},
    {"name": PARTY, "build": "building:party hall:party", "seed": 412},
    {"name": MARKET, "build": "world:market", "theme": "sunny", "seed": 523},
    {"name": ROAD, "build": "world:hills", "theme": "golden", "seed": 617},
  ],
  "beats": beats,
}

# place line ranges
order = [b["place"] for b in beats]
for pl in story["places"]:
    idx = [i + 1 for i, p in enumerate(order) if p == pl["name"]]
    # compress to ranges
    rs = []
    for n in idx:
        if rs and n == rs[-1][-1] + 1:
            rs[-1][-1] = n
        else:
            rs.append([n, n])
    pl["lines"] = [str(a) if a == b else f"{a}-{b}" for a, b in rs]

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(story, f, ensure_ascii=False, indent=1)

words = sum(len(re.findall(r"[A-Za-z0-9']+", b["line"])) for b in beats)
print("beats", len(beats), "words", words, "places", len(story["places"]))
for pl in story["places"]:
    print(pl["name"], pl["lines"])
