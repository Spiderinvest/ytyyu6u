#!/usr/bin/env python3
# Builds project7/story.json for BloxTales Short 07 "Loading...".
# Plain Roblox story: on their 16th birthday twins roll their game characters. The brother rolls a Legendary
# and becomes a star. The narrator rolls a loading screen and stands in the living room still loading for weeks.
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project7', 'story.json')

def S(on, frame, who, face, does, has=None):
    sh = {"on": on, "frame": frame, "who": who, "face": face, "does": does}
    if has:
        sh["has"] = [({"thing": h} if isinstance(h, str) else h) for h in has]
    return sh

def B(line, place, shots, time=None):
    b = {"line": line, "place": place, "scene": "story", "style": "town", "shots": shots}
    if time: b["time"] = time
    toks = [re.sub(r"[^a-z0-9'-]", "", w.lower()) for w in line.split()]
    for sh in shots:
        if isinstance(sh["on"], str):
            if sh["on"].lower() not in toks:
                raise SystemExit(f"on word {sh['on']!r} not in line: {line}")
    return b

HOUSE = "my house"; REG = "the registry"; STAGE = "the stage"
LB = lambda pct: {"thing": "loading bar", "pct": pct, "hold": "lift", "size": 2.4}

beats = [
 # ---------------- hook ----------------
 B("On our sixteenth birthday, everyone turns into their game character. My twin got a Legendary. I got a loading screen.", HOUSE, [
   S(0, "medium", ["me"], {"me": "nervous"}, "the nervous twin in the blue hoodie looks at the camera on the morning of his sixteenth birthday"),
   S("got", "wide", ["me", "bro", "mom", "dad"], {"me": "blank", "bro": "grin", "mom": "happy", "dad": "happy"}, "the whole family cheers for the grinning twin in red while the twin in blue stares at a floating loading bar", [LB(1), {"thing": "gold star", "owner": "bro"}])], time="morning"),
 B("We are twins. Same face, same birthday, same everything.", HOUSE, [
   S(0, "wide", ["me", "bro"], {"me": "neutral", "bro": "happy"}, "the twins stand side by side in the living room, identical except for their hoodies", [LB(1)]),
   S("everything", "medium", ["me", "bro"], {"me": "blank", "bro": "grin"}, "the twins face the camera together, one winking and one not moving")], time="morning"),
 B("At least that is what I thought until nine in the morning.", HOUSE, [
   S(0, "medium", ["me", "mom"], {"me": "worried", "mom": "happy"}, "the twin in the blue hoodie looks at the wall clock while his mother pulls on her coat"),
   S("morning", "wide", ["me", "bro", "mom", "dad"], {"me": "nervous", "bro": "happy", "mom": "happy", "dad": "smile"}, "the whole family heads to the front door together on the birthday morning", [], )], time="morning"),
 B("The rules are simple. On your sixteenth birthday, you roll your character.", REG, [
   S(0, "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "nervous", "bro": "happy", "mom": "happy", "dad": "smile", "officer": "neutral"}, "the family walks into the registry hall where the officer waits beside a big glowing roll machine"),
   S("roll", "medium", ["officer"], {"officer": "neutral"}, "the Registry officer in a grey suit taps the roll machine with his clipboard", [{"thing": "clipboard", "hold": True}])]),
 # ---------------- registry ----------------
 B("One roll. One character. You keep it for life.", REG, [
   S(0, "medium", ["officer", "me"], {"officer": "neutral", "me": "nervous"}, "the officer holds up one finger and then points at the roll machine while the kid watches"),
   S("life", "wide", ["officer", "me", "bro", "mom", "dad"], {"officer": "smile", "me": "nervous", "bro": "happy", "mom": "happy", "dad": "smile"}, "the whole family stands in line in front of the glowing roll machine")]),
 B("The line was long. Every kid in town had a birthday today.", REG, [
   S(0, "medium", ["me", "max", "officer"], {"me": "bored", "max": "neutral", "officer": "neutral"}, "the kid in blue waits in line with Max from next door while the officer works the roll machine"),
   S("today", "medium", ["me", "max"], {"me": "bored", "max": "neutral"}, "the kid in blue sighs in line next to Max from next door")]),
 B("My brother went first. He always goes first.", REG, [
   S(0, "medium", ["bro", "officer"], {"bro": "cheerful" if False else "happy", "officer": "neutral"}, "the twin in the red hoodie steps up to the roll machine and puts his hand on it"),
   S("first", "face", ["me"], {"me": "sad"}, "the kid in blue watches from the back with a sad face")]),
 B("He put his hand on the machine and the whole room shook.", REG, [
   S(0, "medium", ["bro", "officer"], {"bro": "happy", "officer": "shock"}, "the red hoodie twin presses his hand on the roll machine and it lights up" ),
   S("shook", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "shock", "bro": "happy", "mom": "shock", "dad": "shock", "officer": "shock"}, "the whole family wobbles on their feet as the roll machine flashes bright gold")]),
 B("The screen turned gold and the officer dropped his clipboard.", REG, [
   S(0, "medium", ["officer", "bro"], {"officer": "shock", "bro": "happy"}, "the officer stares at the golden roll screen with his mouth open"),
   S({"thing": "clipboard", "hold": True}, "medium", ["officer"], {"officer": "shock"}, "the officer lets his clipboard fall from his hand", [{"thing": "clipboard", "hold": True}])]),
 B("My brother rolled a Legendary.", REG, [
   S(0, "wide", ["bro", "officer"], {"bro": "grin", "officer": "shock"}, "the red hoodie twin glows gold from head to toe beside the roll machine", ["gold star"]),
   S("Legendary", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "shock", "bro": "grin", "mom": "happy", "dad": "happy", "officer": "shock"}, "the twin shines gold with a big star spinning over his head while the whole family stares")]),
 B("He turned into the Star. Golden hair, golden boots, a golden star over his head.", REG, [
   S(0, "medium", ["bro", "mom"], {"bro": "cool", "mom": "happy"}, "the twin poses like a pop star with a gold star over his head while his mother claps", ["gold star", "crown"]),
   S("head", "wide", ["me", "bro", "mom", "dad"], {"me": "blank", "bro": "cool", "mom": "happy", "dad": "happy"}, "the golden twin stands in the middle of the registry hall with his family around him", ["gold star"])]),
 B("Mom cried. Dad took forty pictures.", REG, [
   S(0, "medium", ["mom"], {"mom": "tear"}, "the mother wipes a happy tear and hugs the golden twin"),
   S("pictures", "medium", ["dad", "bro"], {"dad": "happy", "bro": "grin"}, "the father holds up his phone and takes photo after photo of the golden twin", ["phone", "gold star"])]),
 B("My brother stood there shining. He winked at the whole line.", REG, [
   S(0, "wide", ["me", "bro", "max", "officer"], {"me": "blank", "bro": "wink", "max": "shock", "officer": "neutral"}, "the golden twin winks at the line of kids and they all stare at him", ["gold star"]),
   S("line", "medium", ["max", "bro"], {"max": "happy", "bro": "cool"}, "Max claps for the golden twin while the twin shines")]),
 B("Then the officer looked at me. You are up, kid.", REG, [
   S(0, "medium", ["officer", "me"], {"officer": "neutral", "me": "nervous"}, "the officer points at the kid in blue and calls him forward"),
   S("kid", "face", ["me"], {"me": "nervous"}, "the kid in blue swallows hard and steps toward the roll machine")]),
 B("I put my hand on the machine. It made a sound like an old computer.", REG, [
   S(0, "medium", ["me", "officer"], {"me": "nervous", "officer": "neutral"}, "the kid in blue lays his hand on the roll machine and it flickers"),
   S("computer", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "worried", "bro": "confused", "mom": "confused", "dad": "confused", "officer": "confused"}, "the roll machine rattles and squeaks while the whole family watches")]),
 B("Then the screen went dark. Then it showed one word. Loading.", REG, [
   S(0, "medium", ["me", "officer"], {"me": "confused", "officer": "confused"}, "the kid in blue looks at the dark roll screen and a loading bar appears in the air beside him", [LB(3)]),
   S("Loading", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "blank", "bro": "confused", "mom": "confused", "dad": "confused", "officer": "sweat"}, "the whole family stares at the tiny loading bar floating by the kid in blue", [LB(3)])]),
 B("The officer looked at the screen. Then he looked at my mom.", REG, [
   S(0, "medium", ["officer"], {"officer": "sweat"}, "the officer leans in and squints at the roll screen"),
   S("mom", "medium", ["officer", "mom"], {"officer": "nervous", "mom": "confused"}, "the officer turns to the mother with a nervous face")], ),
 B("That is not a character, he said. That is a loading screen.", REG, [
   S(0, "medium", ["officer", "me"], {"officer": "sweat", "me": "sad"}, "the officer scratches his head with the clipboard while the kid in blue stands still", [{"thing": "clipboard", "hold": True}, LB(5)]),
   S("screen", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "sad", "bro": "confused", "mom": "worried", "dad": "worried", "officer": "nervous"}, "everyone stares at the small loading bar floating next to the kid", [LB(5)])]),
 # ---------------- home: weeks of loading ----------------
 B("So I went home. On the bus. Still loading.", HOUSE, [
   S(0, "wide", ["me", "mom", "dad"], {"me": "blank", "mom": "worried", "dad": "smile"}, "the kid in blue walks into the living room and stands in the middle of it, a loading bar floating over his head", [LB(6)]),
   S("loading", "medium", ["me"], {"me": "blank"}, "the kid in blue stands completely still in the living room while the little ring spins", [LB(6)])], time="day"),
 B("One percent. The bar moved one percent on the bus.", HOUSE, [
   S(0, "medium", ["me", "mom"], {"me": "blank", "mom": "worried"}, "the mother leans in and squints at the loading bar over her still son", [LB(6)]),
   S("bus", "face", ["me"], {"me": "bored"}, "the kid in blue blinks slowly with a bored face", [LB(6)])]),
 B("My brother went on stage that same night. The whole town chanted his name.", STAGE, [
   S(0, "wide", ["bro", "max", "mom", "dad"], {"bro": "cool", "max": "happy", "mom": "happy", "dad": "happy"}, "the golden twin stands on a stage in the plaza while a crowd cheers and waves", ["gold star", "crown"]),
   S("name", "medium", ["bro", "max"], {"bro": "grin", "max": "laugh"}, "the golden twin waves to the cheering crowd with a big star over his head", ["gold star"])], time="night"),
 B("He signed his first autograph before dinner.", STAGE, [
   S(0, "medium", ["bro", "max"], {"bro": "cool", "max": "happy"}, "the golden twin signs Max's shirt with a flourish", ["gold star"]),
   S("dinner", "wide", ["bro", "max", "mom", "dad"], {"bro": "smile", "max": "happy", "mom": "happy", "dad": "happy"}, "the crowd lifts their hands while the golden twin bows on stage", ["trophy"])], time="night"),
 B("Back home, I stood in the living room. Still loading.", HOUSE, [
   S(0, "wide", ["me", "mom", "dad"], {"me": "blank", "mom": "worried", "dad": "smile"}, "the kid in blue stands in the middle of the living room again with his loading bar", [LB(9)]),
   S("loading", "face", ["me"], {"me": "blank"}, "the kid in blue stares straight ahead with a blank face", [LB(9)])], time="night"),
 B("Mom said, It is just nerves. A big character takes time.", HOUSE, [
   S(0, "medium", ["mom", "me"], {"mom": "happy", "me": "neutral"}, "the mother pats her still son on the shoulder and smiles", [LB(9)]),
   S("time", "face", ["mom"], {"mom": "happy"}, "the mother nods at the loading bar with a hopeful smile", [LB(9)])]),
 B("Dad said, Maybe he is loading a giant robot.", HOUSE, [
   S(0, "medium", ["me", "dad"], {"me": "neutral", "dad": "happy"}, "the father in the flannel shirt gives a thumbs up beside his still son", [LB(9)]),
   S("robot", "face", ["dad"], {"dad": "grin"}, "the father grins and flexes one arm", [LB(9)])]),
 B("My brother came home at midnight with a crown and a contract.", HOUSE, [
   S(0, "wide", ["me", "bro", "mom", "dad"], {"me": "blank", "bro": "cool", "mom": "happy", "dad": "happy"}, "the golden twin walks in the front door wearing a crown and holding a trophy while the family claps", ["crown", "gold star"]),
   S("contract", "medium", ["bro", "me"], {"bro": "grin", "me": "blank"}, "the golden twin shows off his crown next to his still brother", ["crown", LB(9)])], time="night"),
 B("Day three. Twelve percent.", HOUSE, [
   S(0, "medium", ["me"], {"me": "blank"}, "the kid in blue stands in the living room while the loading bar has crept forward", [LB(12)]),
   S("percent", "face", ["me"], {"me": "bored"}, "the kid in blue looks up at his loading bar with a bored face", [LB(12)])]),
 B("Day seven. Fifteen percent. I named the spinning circle Dave.", HOUSE, [
   S(0, "medium", ["me"], {"me": "neutral"}, "the kid in blue points up at the spinning ring on his loading bar", [LB(15)]),
   S("Dave", "face", ["me"], {"me": "smile"}, "the kid in blue gives a little smile and waves at the spinning ring", [LB(15)])]),
 B("Dave and I watched a lot of TV.", HOUSE, [
   S(0, "wide", ["me"], {"me": "bored"}, "the kid in blue stands in the living room facing the camera with his loading bar", [LB(16)]),
   S("TV", "face", ["me"], {"me": "blank"}, "the kid in blue stares with heavy bored eyes", [LB(16)])]),
 B("The neighbors came to look at me. Like a statue. With a bar.", HOUSE, [
   S(0, "medium", ["me", "max"], {"me": "blank", "max": "confused"}, "Max from next door walks up to the still kid in blue and looks him up and down", [LB(18)]),
   S("bar", "wide", ["me", "max", "mom"], {"me": "blank", "max": "confused", "mom": "sweat"}, "Max walks a full circle around the frozen kid while the mother watches", [LB(18)])]),
 B("Max asked, Is he okay?", HOUSE, [
   S(0, "medium", ["max", "mom"], {"max": "confused", "mom": "worried"}, "Max points at the still kid and asks the mother"),
   S("okay", "face", ["max"], {"max": "confused"}, "Max leans toward the still kid with a confused face", [LB(18)])]),
 B("Mom said, He is loading. Then she gave Max cake.", HOUSE, [
   S(0, "medium", ["mom", "max"], {"mom": "happy", "max": "neutral"}, "the mother holds out a plate with cake to Max while the still kid stands beside them", ["cake", LB(18)]),
   S("cake", "face", ["max"], {"max": "happy"}, "Max takes a big bite of cake and smiles", ["cake"])]),
 B("The Registry officer came to our house. He brought a clipboard and bad news.", HOUSE, [
   S(0, "medium", ["me", "mom"], {"me": "blank", "mom": "worried"}, "the kid in blue sits still on the sofa while his mother turns toward the front door with a worried face", [LB(23)]),
   S("news", "medium", ["me", "dad"], {"me": "blank", "dad": "worried"}, "the twins' father stands beside the still kid and listens with a worried face", [LB(23)])]),
 B("The system has never seen this, he said. It says you are loading everything.", HOUSE, [
   S(0, "medium", ["officer", "me"], {"officer": "nervous", "me": "blank"}, "the officer reads from his clipboard and points at the loading bar", [{"thing": "clipboard", "hold": True}, LB(27)]),
   S("everything", "wide", ["officer", "me", "mom", "dad", "bro"], {"officer": "sweat", "me": "blank", "mom": "shock", "dad": "shock", "bro": "confused"}, "the whole family stares at the officer while the loading bar spins", [LB(27)])]),
 B("Your brother got one star. You are downloading the whole sky.", HOUSE, [
   S(0, "medium", ["officer", "bro"], {"officer": "nervous", "bro": "neutral"}, "the officer points at the golden twin with his clipboard and then up at the loading bar", ["gold star", {"thing": "clipboard", "hold": True}, LB(29)]),
   S("sky", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "blank", "bro": "worried", "mom": "worried", "dad": "worried", "officer": "nervous"}, "everyone looks up at the loading bar over the still kid", [LB(29)])]),
 B("I asked how long. He looked at his clipboard for a long time.", HOUSE, [
   S(0, "medium", ["me", "officer"], {"me": "worried", "officer": "nervous"}, "the kid in blue turns his eyes to the officer while his body stays frozen", [LB(31)]),
   S("long", "medium", ["officer"], {"officer": "sweat"}, "the officer stares down at his clipboard in silence and sweat", [{"thing": "clipboard", "hold": True}])]),
 B("He said, It is at forty percent. You started at one.", HOUSE, [
   S(0, "medium", ["officer", "me"], {"officer": "nervous", "me": "neutral"}, "the officer taps the clipboard and points up at the loading bar", [{"thing": "clipboard", "hold": True}, LB(40)]),
   S("one", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "blank", "bro": "smile", "mom": "happy", "dad": "happy", "officer": "smile"}, "the family looks up at the loading bar, now almost half full", [LB(40)])]),
 B("Everyone stopped laughing after that.", HOUSE, [
   S(0, "wide", ["me", "max", "mom", "dad"], {"me": "blank", "max": "neutral", "mom": "worried", "dad": "smile"}, "Max stands quietly beside the still kid with his arms at his sides", [LB(42)]),
   S("laughing", "face", ["max"], {"max": "sad"}, "Max looks at the still kid with a sorry face", [LB(42)])]),
 B("My brother was on TV three times that week.", STAGE, [
   S(0, "wide", ["bro", "max", "mom", "dad"], {"bro": "cool", "max": "happy", "mom": "happy", "dad": "happy"}, "the golden twin poses on the stage in the plaza while a crowd cheers and takes pictures", ["gold star", "crown"]),
   S("week", "medium", ["bro"], {"bro": "grin"}, "the golden twin winks and holds up his trophy", ["trophy", "gold star"])], time="day"),
 B("He came home every night and stood next to me.", HOUSE, [
   S(0, "wide", ["me", "bro"], {"me": "blank", "bro": "smile"}, "the golden twin walks in and stands right beside his still brother in the living room", [LB(55), "gold star"]),
   S("me", "medium", ["bro", "me"], {"bro": "kind" if False else "smile", "me": "neutral"}, "the golden twin puts an arm around the frozen kid's shoulders", [LB(55)])], time="night"),
 B("The bar climbed. Sixty. Seventy. Eighty.", HOUSE, [
   S(0, "medium", ["me", "mom"], {"me": "neutral", "mom": "happy"}, "the mother watches the loading bar fill up past halfway", [LB(60)]),
   S("Eighty", "wide", ["me", "bro", "mom", "dad"], {"me": "neutral", "bro": "happy", "mom": "shock", "dad": "shock"}, "the whole family watches the loading bar fill toward eighty", [LB(80)])]),
 B("By week three, I was at ninety-nine percent.", HOUSE, [
   S(0, "wide", ["me", "mom", "dad", "officer"], {"me": "neutral", "mom": "shock", "dad": "shock", "officer": "shock"}, "the family and the officer all lean in around the still kid", [LB(99)]),
   S("percent", "medium", ["me"], {"me": "sweat"}, "the kid in blue has one drop of sweat while the loading bar sits almost full", [LB(99)])]),
 B("It stayed there for three whole days.", HOUSE, [
   S(0, "wide", ["me", "mom", "dad"], {"me": "sweat", "mom": "worried", "dad": "worried"}, "the mother and father sit near the still kid and watch the full loading bar", [LB(99)]),
   S("days", "medium", ["me"], {"me": "bored"}, "the kid in blue blinks slowly under the nearly full loading bar", [LB(99)])], time="night"),
 B("The officer slept on our sofa. He brought his own blanket.", HOUSE, [
   S(0, "wide", ["officer", "me"], {"officer": "sleep" if False else "bored", "me": "blank"}, "the officer slumps on the sofa beside the still kid with his clipboard on his chest", [{"thing": "clipboard", "hold": True}, LB(99)]),
   S("blanket", "medium", ["officer"], {"officer": "sleepy" if False else "sad"}, "the officer pulls a blanket up to his chin and yawns", [])], time="night"),
 B("My brother started getting nervous too.", HOUSE, [
   S(0, "medium", ["bro", "me"], {"bro": "worried", "me": "blank"}, "the golden twin looks at the ninety-nine percent bar with a worried face", [LB(99)]),
   S("nervous", "face", ["bro"], {"bro": "nervous"}, "the golden twin bites his lip and stares at the bar", [LB(99)])]),
 B("He said, What if you turn into a teapot?", HOUSE, [
   S(0, "medium", ["bro", "me"], {"bro": "worried", "me": "neutral"}, "the golden twin holds his hands up like a teapot next to his still brother", [LB(99)]),
   S("teapot", "face", ["me"], {"me": "confused"}, "the kid in blue raises one eyebrow at his brother", [LB(99)])]),
 B("Mom said, We will love the teapot.", HOUSE, [
   S(0, "medium", ["mom", "me"], {"mom": "love", "me": "neutral"}, "the mother puts a hand on her still son's shoulder and smiles warmly", [LB(99)]),
   S("teapot", "face", ["mom"], {"mom": "happy"}, "the mother nods with a loving face", [LB(99)])]),
 B("Dad said, A teapot would be useful.", HOUSE, [
   S(0, "medium", ["dad", "me"], {"dad": "grin", "me": "neutral"}, "the father gives a big thumbs up beside his still son", [LB(99)]),
   S("useful", "face", ["me"], {"me": "sideeye"}, "the kid in blue gives his dad a side eye", [LB(99)])]),
 B("The whole family sat around me on the last morning.", HOUSE, [
   S(0, "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "sweat", "bro": "worried", "mom": "worried", "dad": "smile", "officer": "nervous"}, "the whole family and the officer sit around the still kid in a circle on the floor", [LB(99), {"thing": "clipboard", "hold": True}]),
   S("morning", "medium", ["me"], {"me": "sweat"}, "the kid in blue looks straight ahead with a drop of sweat", [LB(99)])], time="morning"),
 B("The officer held my hand. He was shaking more than I was.", HOUSE, [
   S(0, "medium", ["officer", "me"], {"officer": "nervous", "me": "neutral"}, "the officer kneels beside the still kid and holds his hand", [LB(99)]),
   S("was", "face", ["officer"], {"officer": "sweat"}, "the officer wipes sweat from his forehead with his free hand", [LB(99)])]),
 B("Then the bar made a little beep.", HOUSE, [
   S(0, "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "shock", "bro": "shock", "mom": "shock", "dad": "shock", "officer": "shock"}, "everyone in the living room freezes and looks up at the loading bar", [LB(99)]),
   S("beep", "face", ["me"], {"me": "shock"}, "the kid in blue widens his eyes at the bar", [LB(99)])]),
 B("One hundred percent. Loading complete.", HOUSE, [
   S(0, "medium", ["me", "officer"], {"me": "shock", "officer": "shock"}, "the loading bar turns bright gold over the kid's head", [LB(100)]),
   S("complete", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "shock", "bro": "shock", "mom": "shock", "dad": "shock", "officer": "shock"}, "a golden light starts to glow all around the kid in blue", [LB(100)])]),
 B("And then the room went gold.", HOUSE, [
   S(0, "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "shine", "bro": "shock", "mom": "shock", "dad": "shock", "officer": "shock"}, "the kid in blue shines bright gold in the middle of the living room while everyone shields their eyes", [LB(100)]),
   S("gold", "medium", ["me"], {"me": "cool" if False else "grin"}, "the kid in blue grins as golden light wraps around him", [LB(100)])]),
 B("I turned into a Mythic. The only one in the whole game.", HOUSE, [
   S(0, "medium", ["me"], {"me": "cool"}, "the kid in blue stands tall in golden armor with a crown and a big star over his head", ["crown", "gold star", LB(100)]),
   S("game", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "cool", "bro": "shock", "mom": "shock", "dad": "shock", "officer": "shock"}, "everyone stares at the golden Mythic kid standing in the living room", ["crown", "gold star", LB(100)])]),
 B("The officer dropped his clipboard again.", HOUSE, [
   S(0, "medium", ["officer"], {"officer": "shock"}, "the officer's jaw drops and his clipboard falls out of his hands", [{"thing": "clipboard", "hold": True}]),
   S("again", "wide", ["officer", "me", "mom", "dad"], {"officer": "xd" if False else "shock", "me": "cool", "mom": "shock", "dad": "shock"}, "the officer stumbles backward with his hands on his head", [{"thing": "clipboard", "hold": True}, "crown"])]),
 B("My brother dropped his trophy.", HOUSE, [
   S(0, "medium", ["bro"], {"bro": "shock"}, "the golden twin stares with his mouth wide open"),
   S("trophy", "wide", ["bro", "me"], {"bro": "shock", "me": "smirk"}, "the golden twin drops his trophy on the floor next to his glowing brother", ["trophy", "gold star"])]),
 B("Mom said, We love you, giant golden son.", HOUSE, [
   S(0, "medium", ["mom", "me"], {"mom": "happy", "me": "smile"}, "the mother hugs the golden Mythic kid tightly", ["crown"]),
   S("son", "medium", ["mom", "me"], {"mom": "happy", "me": "smile"}, "the mother hugs the golden kid while the family gathers around them", ["crown", "gold star"])]),
 B("Dad said, I always believed in the teapot.", HOUSE, [
   S(0, "medium", ["dad", "me"], {"dad": "grin", "me": "smile"}, "the father pats the golden kid on the shoulder with a big grin"),
   S("teapot", "face", ["me"], {"me": "sideeye"}, "the golden kid rolls his eyes with a smile", ["crown"])]),
 B("My brother asked, Do you have a spare Legendary?", HOUSE, [
   S(0, "medium", ["bro", "me"], {"bro": "nervous", "me": "smirk"}, "the golden twin smiles nervously at his Mythic brother", ["gold star"]),
   S("Legendary", "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "smirk", "bro": "nervous", "mom": "happy", "dad": "happy", "officer": "happy"}, "the Mythic kid stands in the middle of the living room with his shy twin beside him", ["crown", "gold star", "trophy"])]),
 B("He waited one second for his. I waited a month for mine.", HOUSE, [
   S(0, "medium", ["me", "bro"], {"me": "neutral", "bro": "sad"}, "the two twins stand side by side, one golden Mythic and one small Legendary", ["crown", "gold star"]),
   S("mine", "face", ["me"], {"me": "smile"}, "the Mythic kid nods at his brother with a warm smile", ["crown"])]),
 B("And the long load was the rarest roll in the game.", HOUSE, [
   S(0, "wide", ["me", "bro", "mom", "dad", "officer"], {"me": "cool", "bro": "happy", "mom": "happy", "dad": "happy", "officer": "happy"}, "the whole family cheers around the golden Mythic kid in the living room", ["crown", "gold star"]),
   S("roll", "medium", ["me"], {"me": "grin"}, "the Mythic kid grins and holds up his gold star", ["gold star"])]),
 B("Every character in the game is strong. Mine just took longer to arrive.", HOUSE, [
   S(0, "medium", ["me"], {"me": "smile"}, "the Mythic kid stands proud in his crown and speaks to the camera", ["crown"]),
   S("arrive", "wide", ["me", "bro", "mom", "dad"], {"me": "cool", "bro": "smile", "mom": "happy", "dad": "happy"}, "the family stands around the Mythic kid and claps", ["crown", "gold star"])]),
 B("So if your screen is stuck loading, hang on. You might be downloading something huge.", HOUSE, [
   S(0, "medium", ["me"], {"me": "determined"}, "the Mythic kid points at the camera with a sure face", ["crown"]),
   S("huge", "wide", ["me", "bro", "mom", "dad"], {"me": "smile", "bro": "happy", "mom": "happy", "dad": "happy"}, "the family hugs the Mythic kid and his twin brother together", ["crown", "gold star"])]),
 B("Would you have waited a month for a Mythic?", HOUSE, [
   S(0, "medium", ["me", "bro"], {"me": "smirk", "bro": "happy"}, "the Mythic kid leans toward the camera with a smirk while his twin laughs beside him", ["crown"]),
   S("Mythic", "face", ["me"], {"me": "wink"}, "the Mythic kid winks at the camera", ["crown"])]),
]

story = {
  "title": "Loading… ⏳",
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
  "voice": {"provider": "free", "id": "en-US-AnaNeural", "speed": 1.7},
  "seed": 9757,
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "make": {
    None: [
      {"shape": "box", "color": "#2b3550", "w": 2.6, "h": 2.4, "d": 1.6, "at": [0, 1.2, 0]},
      {"shape": "box", "color": "#1f2740", "w": 0.5, "h": 2.6, "d": 1.7, "at": [-1.4, 1.3, 0]},
      {"shape": "box", "color": "#1f2740", "w": 0.5, "h": 2.6, "d": 1.7, "at": [1.4, 1.3, 0]},
      {"shape": "box", "color": "#141a2b", "w": 2.1, "h": 1.25, "d": 0.12, "at": [0, 1.8, 0.83]},
      {"shape": "box", "color": "#3ad1ff", "w": 1.85, "h": 1.0, "d": 0.1, "at": [0, 1.8, 0.88]},
      {"shape": "box", "color": "#444d63", "w": 1.9, "h": 0.36, "d": 0.95, "at": [0, 0.56, 1.0]},
      {"shape": "ball", "color": "#ff4b3a", "size": 0.34, "at": [-0.55, 0.82, 1.05]},
      {"shape": "ball", "color": "#ffd21f", "size": 0.34, "at": [0, 0.82, 1.05]},
      {"shape": "ball", "color": "#39c6ff", "size": 0.34, "at": [0.55, 0.82, 1.05]},
      {"shape": "box", "color": "#ffd21f", "w": 1.9, "h": 0.5, "d": 0.55, "at": [0, 2.95, 0.25]},
      {"shape": "cone", "color": "#ffd21f", "size": 0.5, "at": [-0.6, 3.4, 0.25]},
      {"shape": "cone", "color": "#ffd21f", "size": 0.5, "at": [0, 3.5, 0.25]},
      {"shape": "cone", "color": "#ffd21f", "size": 0.5, "at": [0.6, 3.4, 0.25]},
    ],
    "clipboard": [
      {"shape": "box", "color": "#b98a52", "w": 1.1, "h": 1.5, "d": 0.09, "at": [0, 0.95, 0]},
      {"shape": "box", "color": "#f2efe4", "w": 0.95, "h": 1.2, "d": 0.04, "at": [0, 0.9, 0.07]},
      {"shape": "box", "color": "#c9ced6", "w": 0.42, "h": 0.16, "d": 0.14, "at": [0, 1.72, 0.03]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "kid", "role": "teen", "why": "the narrator: the twin who rolls a loading screen on his sixteenth birthday and stands in the living room loading for weeks", "personality": "nervous",
     "look": {"skin": "#f2c9a1", "top": {"kind": "hoodie", "color": "#3f7fd0"}, "pants": {"kind": "plain", "color": "#2b3145"}, "hair": {"style": "messy", "color": "#3a2a1e"}}},
    {"name": "bro", "preset": "kid", "role": "teen", "why": "the narrator's twin brother who rolls a Legendary and becomes the town's golden star", "personality": "cheerful",
     "look": {"skin": "#f2c9a1", "top": {"kind": "hoodie", "color": "#d94a3a"}, "pants": {"kind": "plain", "color": "#31384a"}, "hair": {"style": "messy", "color": "#3a2a1e"}}},
    {"name": "mom", "preset": "mom", "why": "the twins' proud mother who cries at the Legendary and keeps loving her loading son", "personality": "sweet"},
    {"name": "dad", "preset": "flannel dad", "why": "the twins' calm dad who takes forty pictures and believes in his loading son", "personality": "calm"},
    {"name": "officer", "preset": "businessman", "role": "boss", "why": "the awkward Registry officer who runs the roll machine and has never seen a loading screen before", "personality": "nervous",
     "look": {"top": {"kind": "suit", "color": "#5a6478"}, "pants": {"kind": "plain", "color": "#2a2f3c"}}},
    {"name": "max", "preset": "drip teen", "why": "the neighbor kid who stares at the loading twin, gets cake, and later cheers the golden star", "personality": "sly"},
  ],
  "places": [
    {"name": HOUSE, "build": "building:house:living", "seed": 4701},
    {"name": REG, "build": "building:town hall:council hall", "seed": 4702},
    {"name": STAGE, "build": "world:plaza", "theme": "sunny", "seed": 4703},
  ],
  "beats": beats,
}

_T = {}
for _i in list(range(24, 40)) + [41, 42] + list(range(45, 65)): _T[_i] = "day"
for _i in [40, 43, 44]: _T[_i] = "night"
for _i, _tm in _T.items(): beats[_i - 1]["time"] = _tm

# silent reveal card beat (the voice step pads voice.mp3 for it): no line, one screen shot
beats.append({"line": "", "place": HOUSE, "scene": "story", "style": "town", "time": "morning",
  "shots": [{"on": 0, "frame": "medium", "who": ["me"], "face": {"me": "neutral"},
             "does": "the plain text card fills the screen while the kid stands still",
             "has": [{"thing": "reveal card"}]}], "holds": 1})

order = [b["place"] for b in beats]
for pl in story["places"]:
    idx = [i + 1 for i, p in enumerate(order) if p == pl["name"]]
    rs = []
    for n in idx:
        if rs and n == rs[-1][-1] + 1: rs[-1][-1] = n
        else: rs.append([n, n])
    pl["lines"] = [str(a) if a == b else f"{a}-{b}" for a, b in rs]

for pl in story["places"]:
    if pl["name"] == REG and pl.get("theme") is None: pass

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(story, f, ensure_ascii=False, indent=1)

words = sum(len(re.findall(r"[A-Za-z0-9']+", b["line"])) for b in beats)
print("beats", len(beats), "words", words, "places", len(story["places"]))
for pl in story["places"]:
    print(pl["name"], pl["lines"])
