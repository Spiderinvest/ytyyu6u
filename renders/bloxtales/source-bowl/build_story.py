#!/usr/bin/env python3
# Builds project4/story.json for BloxTales Short "The Bowl".
# Plain Roblox story: a starving older brother trades his whole future for one bowl of soup.
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project4', 'story.json')

def S(on, frame, who, face, does, has=None):
    sh = {"on": on, "frame": frame, "who": who, "face": face, "does": does}
    if has:
        sh["has"] = [( {"thing": h} if isinstance(h, str) else h) for h in has]
    return sh

def B(line, place, shots, time=None, keys=None, scene="story", style="town"):
    b = {"line": line, "place": place, "scene": scene, "style": style, "shots": shots}
    if time: b["time"] = time
    if keys: b["keys"] = keys
    for sh in shots:
        if isinstance(sh["on"], str):
            toks = [re.sub(r"[^a-z0-9'-]", "", w.lower()) for w in line.split()]
            if sh["on"].lower() not in toks:
                raise SystemExit(f"on word {sh['on']!r} not in line: {line}")
    return b

KITCHEN = "the kitchen"; LIVING = "the living room"; SHOP = "the shop"

beats = [
 # ---- hook ----
 B("I gave up my whole future for one bowl of soup.", KITCHEN, [
   S(0, "medium", ["me"], {"me": "sad"}, "the older brother sits at the kitchen table and stares at the camera with a sad face"),
   S("soup", "medium", ["me", "max"], {"me": "sad", "max": "smirk"}, "the older brother stares down at the bowl while Max holds up the signed paper", ["bowl", "paper"])], keys=["soup"]),
 B("I had not eaten all day. I came home from the track starving.", KITCHEN, [
   S(0, "wide", ["me", "max"], {"me": "sweat", "max": "neutral"}, "the older brother drags himself into the kitchen in running clothes while Max stands at the stove"),
   S("starving", "face", ["me"], {"me": "hungry"}, "the older brother grabs his stomach and groans")], keys=["starving"]),
 B("My younger brother Max was standing at the stove with a pot.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "smile", "me": "hungry"}, "Max lifts the lid off a big pot and steam rolls out", ["pot"]),
   S("pot", "medium", ["max"], {"max": "smirk"}, "Max stirs the pot slowly and watches his brother", ["pot"])], keys=["pot"]),
 B("The whole kitchen smelled like garlic, tomatoes, and warm bread.", KITCHEN, [
   S(0, "wide", ["me", "max"], {"me": "hungry", "max": "smile"}, "the older brother leans over the stove and smells the soup while Max watches", ["pot"]),
   S("bread", "face", ["me"], {"me": "hungry"}, "the older brother closes his eyes and breathes in the smell")], keys=["bread"]),
 B("Smells good, doesn't it? Max said, and he stirred it slowly.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "hungry"}, "Max lifts the spoon and lets the soup drip back into the pot", ["spoon", "pot"]),
   S("slowly", "face", ["max"], {"max": "smirk"}, "Max smiles at his brother like he knows something")], keys=["slowly"]),
 B("I said I would eat anything. I did not care what it cost.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "hungry", "max": "neutral"}, "the older brother slams his hands on the counter and leans toward the pot", ["pot"]),
   S("cost", "face", ["me"], {"me": "determined"}, "the older brother points at the pot and nods")], keys=["cost"]),
 B("Max smiled. Anything?", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "grin", "me": "neutral"}, "Max raises one eyebrow and grins at his brother"),
   S("Anything", "face", ["max"], {"max": "smirk"}, "Max tilts his head and waits for an answer")], keys=["Anything"]),
 B("He pulled a folded paper from his pocket and set it down.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "confused"}, "Max unfolds a paper and lays it flat on the kitchen table", ["paper"]),
   S("down", "medium", ["me", "max"], {"me": "confused", "max": "grin"}, "the older brother looks down at the paper and frowns", ["paper"])], keys=["paper"]),
 B("Dad said the house and the shop go to you one day. Everything.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "neutral"}, "Max taps the paper and points around the kitchen", ["paper"]),
   S("Everything", "face", ["max"], {"max": "grin"}, "Max spreads his arms wide and grins")], keys=["Everything"]),
 B("I know, I said. I don't want the house. I want to run.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "cool", "max": "neutral"}, "the older brother leans back and points at his running shoes"),
   S("run", "face", ["me"], {"me": "smile"}, "the older brother smiles and looks out the window")], keys=["run"]),
 B("Max set a pen on the paper. Sign it over. For one bowl.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "shock"}, "Max sets a pen on the paper and slides it toward his brother", ["paper", "pen"]),
   S("bowl", "medium", ["max", "me"], {"max": "grin", "me": "worried"}, "Max points at the pot and then at the paper", ["pot", "paper"])], keys=["bowl"]),
 B("I laughed. I thought he was joking.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "laugh", "max": "stare"}, "the older brother laughs and shakes his head while Max stares back"),
   S("joking", "face", ["me"], {"me": "smile"}, "the older brother stops laughing and looks at Max")], keys=["joking"]),
 B("He filled a bowl and set it in front of me.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "neutral", "me": "hungry"}, "Max ladles soup into a bowl and slides it across the counter", ["bowl", "pot"]),
   S("front", "medium", ["me", "max"], {"me": "hungry", "max": "smirk"}, "the older brother stares at the steaming bowl in front of him", ["bowl"])], keys=["steaming"]),
 B("My stomach made a noise so loud we both heard it.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "shy", "max": "laugh"}, "the older brother clutches his stomach while Max laughs"),
   S("heard", "face", ["max"], {"max": "grin"}, "Max cups a hand to his ear and grins")], keys=["heard"]),
 B("One bowl, Max said. And the house, the shop, and Dad's savings are mine.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "determined", "me": "worried"}, "Max points at the bowl and then at the paper on the table", ["bowl", "paper"]),
   S("mine", "face", ["max"], {"max": "smirk"}, "Max folds his arms and smiles")], keys=["mine"]),
 B("I picked up the pen.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "hungry", "max": "smirk"}, "the older brother lifts the pen and looks at the bowl", ["pen", "bowl"]),
   S("pen", "face", ["me"], {"me": "nervous"}, "the older brother turns the pen over in his fingers")], keys=["pen"]),
 B("I did not even read the paper.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "hungry", "max": "neutral"}, "the older brother signs the paper without looking at it", ["paper", "pen"]),
   S("paper", "face", ["me"], {"me": "smile"}, "the older brother smiles and keeps signing")], keys=["paper"]),
 B("It was two pages long. I signed both pages in big letters.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "grin", "me": "hungry"}, "Max flips the page and the older brother signs the second one too", ["paper", "pen"]),
   S("letters", "medium", ["me", "max"], {"me": "smile", "max": "smirk"}, "the older brother pushes the signed paper back to Max", ["paper"])], keys=["letters"]),
 B("Max smiled and slid the bowl across the table.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "happy"}, "Max takes the paper and pushes the bowl to his brother", ["paper", "bowl"]),
   S("table", "medium", ["me"], {"me": "happy"}, "the older brother pulls the bowl close with both hands", ["bowl"])], keys=["bowl"]),
 B("It was the best thing I had ever eaten.", KITCHEN, [
   S(0, "wide", ["me", "max"], {"me": "happy", "max": "smile"}, "the older brother takes a big spoonful of soup and closes his eyes", ["bowl", "spoon"]),
   S("eaten", "face", ["me"], {"me": "love"}, "the older brother grins with soup on his lips")], keys=["eaten"]),
 B("I finished it in four bites and wiped the bowl with bread.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "happy", "max": "smile"}, "the older brother tips the bowl up and drinks the last drop", ["bowl"]),
   S("bread", "medium", ["me"], {"me": "happy"}, "the older brother wipes the bowl clean with a piece of bread", ["bowl", "bread"])], keys=["bread"]),
 B("Max folded the paper and put it in his pocket. Thanks, brother.", KITCHEN, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "happy"}, "Max folds the paper neatly and tucks it into his pocket", ["paper"]),
   S("brother", "face", ["max"], {"max": "wink"}, "Max taps his pocket and gives a wink")], keys=["brother"]),
 B("It's just soup, I said. He smiled. It's not the soup.", KITCHEN, [
   S(0, "medium", ["me", "max"], {"me": "smile", "max": "smirk"}, "the older brother shrugs at his empty bowl while Max shakes his head", ["bowl"]),
   S("soup", "face", ["max"], {"max": "smirk"}, "Max pats his pocket and walks away smiling")], keys=["soup"]),
 # ---- next morning ----
 B("The next morning, Dad called us into the living room.", LIVING, [
   S(0, "wide", ["dad", "me", "max"], {"dad": "mad", "me": "confused", "max": "neutral"}, "the dad stands in the living room holding a paper while both sons walk in", ["paper"]),
   S("room", "medium", ["me", "max"], {"me": "worried", "max": "neutral"}, "the older brother and Max sit down on the sofa")], time="morning", keys=["living"]),
 B("He held up the paper. Why is your name on this, Max?", LIVING, [
   S(0, "medium", ["dad", "max"], {"dad": "mad", "max": "blank"}, "the dad holds the paper up in front of Max", ["paper"]),
   S("Max", "face", ["dad"], {"dad": "mad"}, "the dad points at Max and waits")], time="morning", keys=["Max"]),
 B("Why did your brother sign it?", LIVING, [
   S(0, "medium", ["dad", "me"], {"dad": "mad", "me": "scared"}, "the dad turns to the older brother with the paper shaking in his hand", ["paper"]),
   S("sign", "face", ["me"], {"me": "nervous"}, "the older brother looks down at his hands")], time="morning", keys=["sign"]),
 B("I told him it was a joke. It was just for soup.", LIVING, [
   S(0, "medium", ["me", "dad"], {"me": "nervous", "dad": "mad"}, "the older brother holds up his hands and gives a weak smile"),
   S("soup", "face", ["dad"], {"dad": "shock"}, "the dad closes his eyes and takes a long breath")], time="morning", keys=["soup"]),
 B("Dad sat down slowly. The house. The shop. Everything I built.", LIVING, [
   S(0, "medium", ["dad", "me", "max"], {"dad": "sad", "me": "sad", "max": "neutral"}, "the dad sinks into his chair and looks around the living room", ["paper"]),
   S("built", "face", ["dad"], {"dad": "sad"}, "the dad stares at the paper and shakes his head")], time="morning", keys=["built"]),
 B("I reached for the paper. Dad stopped my hand. It's signed.", LIVING, [
   S(0, "medium", ["me", "dad"], {"me": "mad", "dad": "sad"}, "the older brother grabs for the paper and the dad catches his wrist", ["paper"]),
   S("signed", "face", ["dad"], {"dad": "sad"}, "the dad holds the paper out of reach")], time="morning", keys=["signed"]),
 B("Dad said Max had asked him about the rule weeks ago.", LIVING, [
   S(0, "medium", ["dad", "max"], {"dad": "mad", "max": "neutral"}, "the dad points at Max while the older brother turns to stare", ["paper"]),
   S("weeks", "face", ["max"], {"max": "cool"}, "Max sits back on the sofa and does not blink")], time="morning", keys=["weeks"]),
 B("Max knew I would say yes. He just had to wait until I was hungry.", LIVING, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "shock"}, "Max shrugs while the older brother stares at him in shock"),
   S("hungry", "face", ["max"], {"max": "smirk"}, "Max taps his stomach and smiles")], time="morning", keys=["hungry"]),
 B("I looked at Max. He was eating the last of the soup.", LIVING, [
   S(0, "wide", ["max", "me", "dad"], {"max": "smile", "me": "mad", "dad": "sad"}, "Max sits on the sofa eating soup from the pot while his brother and dad stare", ["pot"]),
   S("soup", "face", ["max"], {"max": "smirk"}, "Max lifts the pot and takes the last spoonful")], time="morning", keys=["pot"]),
 B("You planned this? He shrugged. You said you'd eat anything.", LIVING, [
   S(0, "medium", ["me", "max"], {"me": "mad", "max": "cool"}, "the older brother stands over Max and points at the pot", ["pot"]),
   S("anything", "face", ["max"], {"max": "smirk"}, "Max shrugs and licks the spoon")], time="morning", keys=["anything"]),
 # ---- new normal ----
 B("By dinner, Max had taken my room. I slept on the couch.", LIVING, [
   S(0, "wide", ["me", "max"], {"me": "sad", "max": "happy"}, "Max walks past the older brother carrying a pillow and a box into his old room"),
   S("couch", "medium", ["me"], {"me": "sad"}, "the older brother sits down on the couch with a thin blanket")], time="evening", keys=["couch"]),
 B("He did not even act mean. He just sat in my chair.", LIVING, [
   S(0, "wide", ["max", "me", "dad"], {"max": "happy", "me": "sad", "dad": "sad"}, "Max sits at the head of the dinner table while the older brother eats on the couch"),
   S("chair", "face", ["max"], {"max": "smile"}, "Max leans back in the big chair and smiles")], time="evening", keys=["chair"]),
 B("Dad still put food on my plate. He just looked tired.", LIVING, [
   S(0, "medium", ["dad", "me"], {"dad": "sad", "me": "sad"}, "the dad sets a plate of food in front of the older brother and sits down"),
   S("tired", "face", ["dad"], {"dad": "sad"}, "the dad rubs his eyes and looks older")], time="evening", keys=["tired"]),
 B("The big race came. I ran in borrowed shoes.", LIVING, [
   S(0, "medium", ["me"], {"me": "determined"}, "the older brother ties up a pair of old borrowed running shoes"),
   S("shoes", "wide", ["me"], {"me": "determined"}, "the older brother runs out the front door alone in old shoes")], time="morning", keys=["shoes"]),
 B("I won second place. My legs felt like they belonged to someone else.", LIVING, [
   S(0, "medium", ["me"], {"me": "sweat"}, "the older brother comes home with a silver medal around his neck and drops onto the sofa"),
   S("else", "face", ["me"], {"me": "sad"}, "the older brother stares at the medal and does not smile")], time="day", keys=["second"]),
 B("When I got home, Max was sitting in Dad's chair with a bowl of soup.", LIVING, [
   S(0, "wide", ["max", "me"], {"max": "smirk", "me": "sad"}, "Max sits in the dad's big chair with a bowl of soup while the older brother stands in the doorway", ["bowl"]),
   S("soup", "medium", ["max"], {"max": "grin"}, "Max lifts the bowl and takes a loud slurp", ["bowl"])], time="day", keys=["soup"]),
 B("Want some? It costs one signed paper.", LIVING, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "mad"}, "Max holds out the bowl and points at the paper on the table", ["bowl", "paper"]),
   S("paper", "face", ["max"], {"max": "grin"}, "Max waves the paper and laughs")], time="day", keys=["paper"]),
 B("I wanted to hit him. I did not.", LIVING, [
   S(0, "face", ["me"], {"me": "mad"}, "the older brother clenches his fists and steps toward Max", ["bowl"]),
   S("not", "medium", ["me", "max"], {"me": "sad", "max": "neutral"}, "the older brother stops himself and drops his hands")], time="day", keys=["not"]),
 B("I wanted to rip up the paper. I could not.", LIVING, [
   S(0, "medium", ["me", "max"], {"me": "mad", "max": "neutral"}, "the older brother reaches for the paper on the table", ["paper"]),
   S("not", "face", ["me"], {"me": "sad"}, "the older brother pulls his hand back and looks away")], time="day", keys=["not"]),
 B("I went out to Dad's shop and stood in front of the sign.", SHOP, [
   S(0, "wide", ["me"], {"me": "sad"}, "the older brother stands alone in front of the family shop sign"),
   S("sign", "medium", ["me"], {"me": "sad"}, "the older brother looks up at the shop sign and puts his hands in his pockets")], time="day", keys=["sign"]),
 B("Dad found me there. He did not shout.", SHOP, [
   S(0, "medium", ["dad", "me"], {"dad": "sad", "me": "sad"}, "the dad walks up beside the older brother and stands quietly"),
   S("shout", "face", ["dad"], {"dad": "sad"}, "the dad puts a hand on his son's shoulder")], time="day", keys=["shout"]),
 B("I lost everything for soup, I said.", SHOP, [
   S(0, "face", ["me"], {"me": "sad"}, "the older brother looks down at the ground"),
   S("soup", "medium", ["dad", "me"], {"dad": "neutral", "me": "sad"}, "the dad turns his son toward him")], time="day", keys=["soup"]),
 B("No, he said. You gave it away because you were hungry.", SHOP, [
   S(0, "medium", ["dad", "me"], {"dad": "determined", "me": "sad"}, "the dad points at the shop door and then at his son"),
   S("hungry", "face", ["dad"], {"dad": "sad"}, "the dad looks his son in the eye")], time="day", keys=["hungry"]),
 B("Your brother did not beat you, Dad said. Your hunger did.", SHOP, [
   S(0, "medium", ["dad", "me"], {"dad": "determined", "me": "shock"}, "the older brother looks up at his dad in surprise"),
   S("hunger", "face", ["dad"], {"dad": "neutral"}, "the dad taps his own head and then his stomach")], time="day", keys=["hunger"]),
 B("I asked if I could earn it back.", SHOP, [
   S(0, "medium", ["me", "dad"], {"me": "determined", "dad": "neutral"}, "the older brother stands tall and holds out his hand"),
   S("back", "face", ["me"], {"me": "determined"}, "the older brother nods and waits")], time="day", keys=["back"]),
 B("Maybe, Dad said. Not with a bowl. With years.", SHOP, [
   S(0, "medium", ["dad", "me"], {"dad": "neutral", "me": "determined"}, "the dad opens the shop door and points inside", ["broom"]),
   S("years", "face", ["dad"], {"dad": "determined"}, "the dad nods slowly and holds the door")], time="day", keys=["years"]),
 B("So I worked at the shop for free.", SHOP, [
   S(0, "wide", ["me", "dad"], {"me": "determined", "dad": "smile"}, "the older brother sweeps the shop floor while his dad watches from the counter", ["broom"]),
   S("free", "medium", ["me"], {"me": "sweat"}, "the older brother wipes his forehead and keeps sweeping", ["broom"])], time="day", keys=["free"]),
 B("Max was the boss now. He loved saying it.", SHOP, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "sad"}, "Max leans on the counter with his arms crossed while the older brother sweeps", ["broom"]),
   S("saying", "face", ["max"], {"max": "grin"}, "Max grins and taps the counter")], time="day", keys=["boss"]),
 B("Clean the counter, little brother. I was older. I cleaned it anyway.", SHOP, [
   S(0, "medium", ["max", "me"], {"max": "smirk", "me": "mad"}, "Max points at a dirty spot on the counter and the older brother wipes it", ["cloth"]),
   S("anyway", "face", ["me"], {"me": "sad"}, "the older brother bites his lip and keeps wiping", ["cloth"])], time="day", keys=["anyway"]),
 B("Weeks turned into months. I learned to eat before I was starving.", SHOP, [
   S(0, "wide", ["me", "max"], {"me": "neutral", "max": "neutral"}, "the older brother eats a sandwich behind the counter before his shift while Max counts coins"),
   S("starving", "face", ["me"], {"me": "determined"}, "the older brother finishes his sandwich and nods")], time="day", keys=["months"]),
 B("I read every paper before I signed it.", SHOP, [
   S(0, "medium", ["me"], {"me": "determined"}, "the older brother reads a delivery paper slowly under the shop light", ["paper"]),
   S("signed", "face", ["me"], {"me": "smirk"}, "the older brother signs it only after he finishes reading")], time="day", keys=["read"]),
 # ---- Max falls ----
 B("One night, Max came home late with a paper of his own.", LIVING, [
   S(0, "wide", ["max", "me"], {"max": "worried", "me": "neutral"}, "Max walks into the living room late at night holding a paper and looking sick", ["paper"]),
   S("paper", "medium", ["max"], {"max": "scared"}, "Max stares at the paper in his hands and his hands shake")], time="night" if False else "evening", keys=["paper"]),
 B("He had traded the shop for a sure thing. The sure thing was a lie.", LIVING, [
   S(0, "medium", ["max", "me"], {"max": "sad", "me": "shock"}, "Max drops onto the couch and holds out the paper to his brother", ["paper"]),
   S("lie", "face", ["max"], {"max": "cry"}, "Max covers his face with both hands")], time="evening", keys=["lie"]),
 B("He sat on the couch. I brought him a bowl of soup.", LIVING, [
   S(0, "medium", ["me", "max"], {"me": "neutral", "max": "sad"}, "the older brother sets a warm bowl of soup in Max's hands", ["bowl"]),
   S("soup", "medium", ["max"], {"max": "shock"}, "Max stares at the bowl and then up at his brother", ["bowl"])], time="evening", keys=["soup"]),
 B("He looked up. How much?", LIVING, [
   S(0, "face", ["max"], {"max": "sad"}, "Max looks up with red eyes and asks quietly"),
   S("much", "medium", ["max", "me"], {"max": "worried", "me": "neutral"}, "Max holds the bowl out like he is afraid to take it", ["bowl"])], time="evening", keys=["much"]),
 B("Nothing, I said. It's just soup.", LIVING, [
   S(0, "medium", ["me", "max"], {"me": "smile", "max": "shock"}, "the older brother pushes the bowl back toward Max and smiles", ["bowl"]),
   S("soup", "face", ["me"], {"me": "smile"}, "the older brother sits down beside his brother")], time="evening", keys=["soup"]),
 B("It's not the soup, Max said. And he finally got it.", LIVING, [
   S(0, "medium", ["max", "me"], {"max": "smile", "me": "smile"}, "Max laughs through his tears and takes a spoonful of soup", ["bowl"]),
   S("got", "face", ["max"], {"max": "smile"}, "Max nods and looks at his brother")], time="evening", keys=["got"]),
 B("We walked into the shop together the next morning.", SHOP, [
   S(0, "wide", ["me", "max"], {"me": "happy", "max": "happy"}, "the two brothers walk into the shop together in the morning sun"),
   S("together", "medium", ["me", "max"], {"me": "smile", "max": "smile"}, "the older brother unlocks the shop door and Max flips the sign")], time="morning", keys=["together"]),
 B("Fifty fifty, Max said. And we read every paper.", SHOP, [
   S(0, "medium", ["max", "me"], {"max": "smile", "me": "smile"}, "Max holds out his hand to his brother across the counter"),
   S("paper", "medium", ["me", "max"], {"me": "smirk", "max": "grin"}, "the older brother shakes Max's hand and holds up a paper in the other", ["paper"])], time="morning", keys=["paper"]),
 B("Dad came by and saw us both behind the counter. He smiled.", SHOP, [
   S(0, "wide", ["dad", "me", "max"], {"dad": "happy", "me": "happy", "max": "happy"}, "the dad steps into the shop and sees both sons working behind the counter"),
   S("smiled", "face", ["dad"], {"dad": "love"}, "the dad smiles and nods at his sons")], time="day", keys=["smiled"]),
 # ---- question ----
 B("Would you have done the same for a bowl of soup?", SHOP, [
   S(0, "medium", ["me", "max"], {"me": "neutral", "max": "neutral"}, "the older brother stops behind the counter and looks straight at the camera", ["bowl"]),
   S("soup", "face", ["me"], {"me": "smirk"}, "the older brother raises his eyebrows and waits", ["bowl"])], time="day", keys=["soup"]),
]

story = {
  "title": "The Bowl 🍲",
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
  "voice": {"provider": "free", "id": "en-US-AnaNeural", "speed": 1.7},
  "seed": 9422,
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "make": {
    "bowl": [
      {"shape": "box", "color": "#f4f1e8", "w": 1.15, "h": 0.32, "d": 1.15, "at": [0, 0.35, 0]},
      {"shape": "ball", "color": "#c8502a", "size": 0.72, "at": [0, 0.52, 0]},
      {"shape": "ball", "color": "#e2b13a", "size": 0.22, "at": [0.12, 0.62, 0.1]},
    ],
    "pot": [
      {"shape": "box", "color": "#7f8792", "w": 1.6, "h": 1.1, "d": 1.6, "at": [0, 0.75, 0]},
      {"shape": "ball", "color": "#c8502a", "size": 0.95, "at": [0, 1.32, 0]},
      {"shape": "box", "color": "#5a626d", "w": 2.1, "h": 0.16, "d": 0.3, "at": [0, 1.42, 0]},
    ],
    "spoon": [
      {"shape": "box", "color": "#c9ced6", "w": 0.16, "h": 0.9, "d": 0.1, "at": [0, 0.45, 0]},
      {"shape": "ball", "color": "#c9ced6", "size": 0.36, "at": [0, 0.95, 0]},
    ],
    "paper": [
      {"shape": "box", "color": "#f6f2e6", "w": 1.05, "h": 1.35, "d": 0.08, "at": [0, 0.7, 0]},
      {"shape": "box", "color": "#9a958a", "w": 0.7, "h": 0.08, "d": 0.1, "at": [0, 1.05, 0.05]},
      {"shape": "box", "color": "#9a958a", "w": 0.55, "h": 0.08, "d": 0.1, "at": [-0.07, 0.8, 0.05]},
    ],
    "pen": [
      {"shape": "box", "color": "#22242c", "w": 0.14, "h": 0.9, "d": 0.14, "at": [0, 0.45, 0]},
      {"shape": "ball", "color": "#d4a63a", "size": 0.16, "at": [0, 0.92, 0]},
    ],
    "bread": [
      {"shape": "egg", "color": "#c98a4a", "size": 0.9, "at": [0, 0.55, 0]},
      {"shape": "egg", "color": "#e0b070", "size": 0.7, "at": [0.45, 0.5, 0.1]},
    ],
    "broom": [
      {"shape": "box", "color": "#8a5a2e", "w": 0.14, "h": 2.4, "d": 0.14, "at": [0, 1.2, 0]},
      {"shape": "box", "color": "#d9b45a", "w": 0.7, "h": 0.5, "d": 0.2, "at": [0, 0.25, 0]},
    ],
    "cloth": [
      {"shape": "box", "color": "#7fb6ff", "w": 0.7, "h": 0.5, "d": 0.18, "at": [0, 0.3, 0]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "brother", "why": "the older brother who gives up his whole future for one bowl of soup and tells the story", "personality": "cocky"},
    {"name": "max", "preset": "kid", "why": "the younger brother who cooks the soup and takes the deal", "personality": "sly"},
    {"name": "dad", "preset": "dad", "why": "the father who built the house and the shop and cannot undo a signed deal", "personality": "kind"},
  ],
  "places": [
    {"name": KITCHEN, "build": "building:house:kitchen", "seed": 2111},
    {"name": LIVING, "build": "building:house:living", "seed": 2213},
    {"name": SHOP, "build": "city:store", "seed": 2311},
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
