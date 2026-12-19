#!/usr/bin/env python3
# Builds renders/bloxtales/project2/story.json for the BloxTales Short "The Paycheck".
# Plain Roblox story about the workers paid the same coin. No verse/gospel line is spoken;
# the last beat is a silent plain-text card (added after the voice is made).
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project2', 'story.json')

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

CORNER = "the corner"; FIELD = "the field"; ROAD = "the road home"

beats = [
 # ---------------- dawn at the corner ----------------
 B("I worked twelve hours in a field. Then the boss paid me the same as a guy who worked one.", ROAD, [
   S(0, "medium", ["me", "dad"], {"me": "determined", "dad": "neutral"}, "the kid holds up one gold coin on the road while his dad stands beside him", ["coin"]),
   S("one", "medium", ["me", "max"], {"me": "worried", "max": "grin"}, "Max flips his coin in the air and laughs while the kid watches and frowns", ["coin"])], time="evening", keys=["twelve", "one"]),
 B("At six in the morning, the boss climbed on a wooden crate at the corner.", CORNER, [
   S(0, "wide", ["boss", "me", "dad"], {"boss": "neutral", "me": "neutral", "dad": "neutral"}, "the boss climbs on a wooden crate and waves the line of workers over", ["box"]),
   S("corner", "medium", ["boss"], {"boss": "grin"}, "the boss points down the road with a big grin")], keys=["six"]),
 B("He held up one gold coin so everyone in line could see it.", CORNER, [
   S(0, "medium", ["boss", "me", "dad"], {"boss": "grin", "me": "happy", "dad": "neutral"}, "the boss holds up one gold coin high in the air", ["coin"]),
   S("coin", "face", ["me"], {"me": "grin"}, "the kid stares at the coin and grins", ["coin"])], keys=["coin"]),
 B("One coin for a whole day of picking berries. Who wants it?", CORNER, [
   S(0, "medium", ["boss", "me", "dad"], {"boss": "grin", "me": "happy", "dad": "happy"}, "the boss points at the field down the road and waves everyone forward"),
   S("wants", "medium", ["me", "dad"], {"me": "happy", "dad": "smile"}, "the kid and his dad step forward together")], keys=["wants"]),
 B("I raised my hand so fast I almost hit my dad in the face.", CORNER, [
   S(0, "medium", ["me", "dad"], {"me": "happy", "dad": "laugh"}, "the kid throws his hand up fast and his dad laughs"),
   S("face", "face", ["dad"], {"dad": "laugh"}, "the dad laughs and pushes the kid's hand down")], keys=["hand"]),
 B("Dad took the deal too. We both needed that coin.", CORNER, [
   S(0, "medium", ["dad", "boss"], {"dad": "determined", "boss": "neutral"}, "the dad nods at the boss and shakes his hand"),
   S("coin", "face", ["me"], {"me": "determined"}, "the kid nods and clenches his fist")], keys=["needed"]),
 B("My friend Max was still asleep when we started.", CORNER, [
   S(0, "wide", ["me", "dad"], {"me": "cool", "dad": "neutral"}, "the kid looks down the empty street and shrugs"),
   S("started", "face", ["me"], {"me": "smirk"}, "the kid smirks and points down the street")], keys=["Max"]),

 # ---------------- early morning in the field ----------------
 B("The sun was barely up when we started picking.", FIELD, [
   S(0, "wide", ["me", "dad"], {"me": "determined", "dad": "neutral"}, "the kid and his dad walk into the field carrying baskets", ["basket"]),
   S("picking", "medium", ["me"], {"me": "determined"}, "the kid picks berries off a bush into his basket", ["basket"])], time="morning", keys=["picking"]),
 B("The rows went on forever. The berries were small and hard to reach.", FIELD, [
   S(0, "wide", ["me", "dad"], {"me": "determined", "dad": "neutral"}, "the kid and his dad work down a long row of bushes with baskets", ["basket"]),
   S("reach", "face", ["me"], {"me": "sweat"}, "the kid leans into a bush and stretches for the berries", ["basket"])], keys=["rows"]),
 B("My basket was heavy by breakfast. Dad's basket was heavier.", FIELD, [
   S(0, "medium", ["me"], {"me": "sweat"}, "the kid lifts his heavy basket with both arms", ["basket"]),
   S("heavier", "medium", ["dad"], {"dad": "smile"}, "the dad lifts his full basket and smiles", ["basket"])], keys=["heavy"]),
 B("I didn't stop. I wanted the boss to see I was the best worker he had.", FIELD, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid wipes his head and keeps picking fast", ["basket"]),
   S("best", "face", ["me"], {"me": "smirk"}, "the kid smirks and looks back at the road", ["basket"])], keys=["stop"]),
 B("I picked faster than anyone. That coin was already mine.", FIELD, [
   S(0, "wide", ["me", "dad"], {"me": "determined", "dad": "neutral"}, "the kid races down the row with his basket while his dad watches", ["basket"]),
   S("mine", "face", ["me"], {"me": "grin"}, "the kid grins and rubs his hands together", ["basket"])], keys=["faster"]),

 # ---------------- mid-morning: more workers hired ----------------
 B("At mid-morning, the boss walked back to the corner.", CORNER, [
   S(0, "wide", ["boss"], {"boss": "neutral"}, "the boss walks back to the corner and looks around"),
   S("corner", "medium", ["boss"], {"boss": "grin"}, "the boss cups his hands and calls out")], time="morning", keys=["mid-morning"]),
 B("He found three more pickers and pointed them down the road.", CORNER, [
   S(0, "wide", ["boss", "marcus", "june", "troy"], {"boss": "grin", "marcus": "neutral", "june": "happy", "troy": "neutral"}, "the boss waves three new workers forward at the corner"),
   S("road", "medium", ["boss", "marcus"], {"boss": "neutral", "marcus": "determined"}, "the boss points down the road and the new workers hurry off")], keys=["three"]),
 B("Same deal. One coin for the whole day.", CORNER, [
   S(0, "medium", ["boss", "june"], {"boss": "grin", "june": "happy"}, "the boss holds up one coin in front of the new worker", ["coin"]),
   S("day", "face", ["june"], {"june": "smile"}, "the new worker nods and smiles")], keys=["deal"]),
 B("They ran to the field like it was a party.", CORNER, [
   S(0, "wide", ["marcus", "june", "troy"], {"marcus": "happy", "june": "happy", "troy": "happy"}, "the new workers run down the road toward the field"),
   S("party", "medium", ["troy"], {"troy": "laugh"}, "the new worker laughs and pumps his fist")], keys=["party"]),

 # ---------------- noon ----------------
 B("At noon, the sun was hot and my back was sore.", FIELD, [
   S(0, "wide", ["me", "dad", "marcus"], {"me": "sweat", "dad": "sweat", "marcus": "sweat"}, "the workers pick berries under the hot sun", ["basket"]),
   S("sore", "face", ["me"], {"me": "sweat"}, "the kid bends his back and winces")], time="noon", keys=["noon"]),
 B("That's when the boss went back to the corner again.", FIELD, [
   S(0, "wide", ["boss"], {"boss": "neutral"}, "the boss walks off down the road toward town"),
   S("again", "face", ["boss"], {"boss": "determined"}, "the boss nods and walks faster")], keys=["again"]),
 B("He came back with four more workers.", FIELD, [
   S(0, "wide", ["boss", "june", "troy"], {"boss": "grin", "june": "neutral", "troy": "neutral"}, "the boss leads four more workers into the field"),
   S("workers", "medium", ["boss", "troy"], {"boss": "neutral", "troy": "determined"}, "the boss points at the rows and the new workers start picking", ["basket"])], keys=["four"]),
 B("One coin for the whole day. The same as me.", FIELD, [
   S(0, "medium", ["boss", "troy"], {"boss": "grin", "troy": "happy"}, "the boss holds up a coin and the new worker takes it", ["coin"]),
   S("me", "face", ["me"], {"me": "mad"}, "the kid watches from the row and frowns")], keys=["same"]),
 B("The new workers picked slower than me. I didn't care.", FIELD, [
   S(0, "wide", ["me", "june"], {"me": "smirk", "june": "neutral"}, "the kid picks fast beside a slower new worker", ["basket"]),
   S("care", "face", ["me"], {"me": "cool"}, "the kid shrugs and keeps picking")], keys=["slower"]),
 B("We kept picking. The baskets kept getting heavier.", FIELD, [
   S(0, "medium", ["me", "dad"], {"me": "sweat", "dad": "sweat"}, "the kid and his dad carry two heavy baskets between them", ["basket"]),
   S("heavier", "wide", ["me", "dad", "marcus", "june"], {"me": "sweat", "dad": "sweat", "marcus": "sweat", "june": "sweat"}, "all the workers carry baskets down the rows", ["basket"])], time="day", keys=["kept"]),
 B("My hands were red. My arms were shaking.", FIELD, [
   S(0, "face", ["me"], {"me": "sweat"}, "the kid holds up his tired hands and rubs them"),
   S("shaking", "medium", ["me"], {"me": "sweat"}, "the kid tries to lift a full basket and his arms shake", ["basket"])], keys=["shaking"]),
 B("I kept thinking about that one gold coin.", FIELD, [
   S(0, "face", ["me"], {"me": "determined"}, "the kid stares ahead and smiles a little"),
   S("coin", "medium", ["me"], {"me": "grin"}, "the kid pictures a coin in the air and grins")], keys=["coin"]),
 B("Just before sunset, the boss went out one last time.", FIELD, [
   S(0, "wide", ["boss"], {"boss": "neutral"}, "the boss walks back toward town one last time"),
   S("last", "medium", ["boss"], {"boss": "determined"}, "the boss hurries down the road")], keys=["last"]),

 # ---------------- the last hour: Max ----------------
 B("He found one more worker at the corner. My friend Max.", CORNER, [
   S(0, "wide", ["boss", "max"], {"boss": "neutral", "max": "cool"}, "the boss finds Max leaning on the corner and points at him"),
   S("Max", "medium", ["max"], {"max": "grin"}, "Max grins and jogs over")], time="evening", keys=["Max"]),
 B("Max had been sleeping all day. Now he wanted a coin too.", CORNER, [
   S(0, "medium", ["max", "boss"], {"max": "happy", "boss": "neutral"}, "Max stretches and yawns at the boss"),
   S("coin", "face", ["max"], {"max": "smirk"}, "Max rubs his fingers together and smirks")], keys=["sleeping"]),
 B("The boss hired him for the last hour of the day.", CORNER, [
   S(0, "medium", ["boss", "max"], {"boss": "neutral", "max": "happy"}, "the boss taps his wrist and points at the field"),
   S("day", "wide", ["boss", "max"], {"boss": "neutral", "max": "cool"}, "the boss walks Max down the road toward the field")], keys=["hour"]),
 B("Max walked into the field with a big grin on his face.", FIELD, [
   S(0, "wide", ["max", "me", "dad"], {"max": "happy", "me": "neutral", "dad": "neutral"}, "Max walks into the field with an empty basket while everyone stares", ["basket"]),
   S("grin", "medium", ["max"], {"max": "grin"}, "Max waves at the kid and grins", ["basket"])], time="evening", keys=["grin"]),
 B("Max worked one hour. He picked one small basket.", FIELD, [
   S(0, "medium", ["max"], {"max": "cool"}, "Max picks a few berries slowly and checks the sky", ["basket"]),
   S("small", "medium", ["max", "me"], {"max": "happy", "me": "mad"}, "Max holds up his small basket while the kid watches", ["basket"])], keys=["hour"]),

 # ---------------- sunset pay ----------------
 B("Then the sun touched the hills, and the boss waved us to a table.", FIELD, [
   S(0, "wide", ["boss"], {"boss": "determined"}, "the boss stands behind a wooden table and waves everyone over", ["table"]),
   S("table", "medium", ["me", "dad", "max"], {"me": "neutral", "dad": "neutral", "max": "happy"}, "the workers stop and look up at the boss")], keys=["sun"]),
 B("Everyone lined up at the table, last one first.", FIELD, [
   S(0, "wide", ["me", "dad", "max", "boss", "marcus", "june", "troy"], {"me": "neutral", "dad": "neutral", "max": "happy", "boss": "determined", "marcus": "neutral", "june": "neutral", "troy": "neutral"}, "all the workers line up in front of the boss at the wooden table", ["table"]),
   S("table", "medium", ["boss", "max"], {"boss": "neutral", "max": "grin"}, "the boss opens a bag of coins on the table", ["coin bag", "table"])], keys=["table"]),
 B("He started with Max, who stood at the back for one hour.", FIELD, [
   S(0, "medium", ["boss", "max"], {"boss": "neutral", "max": "happy"}, "the boss drops one gold coin into Max's hand", ["coin"]),
   S("back", "wide", ["me", "dad", "max", "boss"], {"me": "neutral", "dad": "neutral", "max": "grin", "boss": "neutral"}, "Max holds up his coin at the back of the line")], keys=["Max"]),
 B("One coin. Max had worked one hour.", FIELD, [
   S(0, "medium", ["max"], {"max": "grin"}, "Max tosses his coin and grins", ["coin"]),
   S("hour", "face", ["me"], {"me": "neutral"}, "the kid watches Max and blinks")], keys=["one"]),
 B("Then the boss paid the workers who came at five.", FIELD, [
   S(0, "wide", ["boss", "june", "troy"], {"boss": "neutral", "june": "happy", "troy": "happy"}, "the boss gives one coin to each of the late workers", ["coin"]),
   S("five", "medium", ["june", "troy"], {"june": "happy", "troy": "grin"}, "the late workers hold up their coins and smile")], keys=["five"]),
 B("One coin each. Everybody got the same.", FIELD, [
   S(0, "wide", ["boss", "marcus", "june", "troy"], {"boss": "neutral", "marcus": "neutral", "june": "happy", "troy": "happy"}, "the boss hands out the same gold coin down the line", ["coin"]),
   S("same", "face", ["me"], {"me": "worried"}, "the kid watches the coin and bites his lip")], keys=["same"]),
 B("At noon, one coin.", FIELD, [
   S(0, "medium", ["boss", "troy"], {"boss": "neutral", "troy": "happy"}, "the boss drops a coin into the noon worker's hand", ["coin"]),
   S("coin", "face", ["dad"], {"dad": "neutral"}, "the dad watches and says nothing")], keys=["noon"]),
 B("At mid-morning, one coin.", FIELD, [
   S(0, "medium", ["boss", "marcus"], {"boss": "neutral", "marcus": "happy"}, "the boss hands a coin to the mid-morning worker", ["coin"]),
   S("mid-morning", "wide", ["me", "dad"], {"me": "worried", "dad": "neutral"}, "the line gets shorter and the kid's hands close tight")], keys=["morning"]),
 B("Then Dad got one coin. We had worked since six.", FIELD, [
   S(0, "medium", ["boss", "dad"], {"boss": "neutral", "dad": "neutral"}, "the boss puts one coin in the dad's hand", ["coin"]),
   S("six", "face", ["dad"], {"dad": "worried"}, "the dad looks at his one coin and frowns", ["coin"])], keys=["six"]),
 B("Then it was my turn.", FIELD, [
   S(0, "medium", ["boss", "me"], {"boss": "neutral", "me": "neutral"}, "the boss holds out one coin to the kid", ["coin"]),
   S("turn", "face", ["me"], {"me": "neutral"}, "the kid holds out his hand")], keys=["turn"]),
 B("The boss dropped one coin into my palm.", FIELD, [
   S(0, "medium", ["boss", "me"], {"boss": "neutral", "me": "neutral"}, "the boss drops a gold coin into the kid's hand", ["coin"]),
   S("palm", "face", ["me"], {"me": "shock"}, "the kid opens his palm and stares at one coin", ["coin"])], keys=["palm"]),
 B("One coin. I had worked twelve hours.", FIELD, [
   S(0, "face", ["me"], {"me": "sweat"}, "the kid holds the coin up next to his tired face", ["coin"]),
   S("hours", "medium", ["me", "max"], {"me": "sweat", "max": "grin"}, "the kid looks back at Max holding the same coin", ["coin"])], keys=["twelve"]),
 B("I looked at Max. He was still grinning at his coin.", FIELD, [
   S(0, "medium", ["max"], {"max": "grin"}, "Max tosses his coin and grins", ["coin"]),
   S("coin", "face", ["me"], {"me": "mad"}, "the kid's face turns red", ["coin"])], keys=["grinning"]),
 B("I did not put my coin away.", FIELD, [
   S(0, "face", ["me"], {"me": "mad"}, "the kid clenches the coin in his fist", ["coin"]),
   S("away", "medium", ["me", "boss"], {"me": "mad", "boss": "neutral"}, "the kid walks back up to the boss with his fist closed", ["coin"])], keys=["away"]),
 B("I walked back up to the boss with my fist closed.", FIELD, [
   S(0, "wide", ["me", "boss"], {"me": "mad", "boss": "neutral"}, "the kid stomps up to the boss and points at his coin", ["coin"]),
   S("closed", "medium", ["me", "boss"], {"me": "mad", "boss": "blank"}, "the kid holds his closed fist up to the boss", ["coin"])], keys=["fist"]),
 B("I asked why Max got the same as me. I worked all day.", FIELD, [
   S(0, "medium", ["me", "boss"], {"me": "mad", "boss": "neutral"}, "the kid points at Max and then at his own coin", ["coin"]),
   S("day", "wide", ["me", "boss", "max", "dad"], {"me": "mad", "boss": "neutral", "max": "worried", "dad": "worried"}, "the kid shouts and points at the field while the line watches")], keys=["Max"]),
 B("Max worked one hour. One hour!", FIELD, [
   S(0, "medium", ["me", "boss"], {"me": "mad", "boss": "neutral"}, "the kid holds up one finger and then points at Max", ["coin"]),
   S("hour", "face", ["me"], {"me": "mad"}, "the kid throws his arms out and shouts")], keys=["hour"]),
 B("My voice was loud. My dad grabbed my arm.", FIELD, [
   S(0, "medium", ["dad", "me"], {"dad": "worried", "me": "mad"}, "the dad grabs the kid's arm to pull him back"),
   S("arm", "face", ["dad"], {"dad": "worried"}, "the dad shakes his head and looks at the boss")], keys=["loud"]),
 B("The boss did not shout back.", FIELD, [
   S(0, "medium", ["boss"], {"boss": "blank"}, "the boss stands still and looks at the kid"),
   S("back", "face", ["boss"], {"boss": "stare"}, "the boss stares at the kid without moving")], keys=["shout"]),
 B("He looked at me for a long moment.", FIELD, [
   S(0, "face", ["boss"], {"boss": "stare"}, "the boss stares at the kid and says nothing"),
   S("moment", "wide", ["boss", "me"], {"boss": "stare", "me": "mad"}, "the whole line goes quiet behind them")], keys=["moment"]),
 B("Then he said one thing.", FIELD, [
   S(0, "medium", ["boss", "me"], {"boss": "neutral", "me": "mad"}, "the boss points at the coin in the kid's hand", ["coin"]),
   S("thing", "face", ["boss"], {"boss": "determined"}, "the boss leans in and speaks")], keys=["thing"]),
 B("Take your pay and go. I choose to give the last one the same as you.", FIELD, [
   S(0, "medium", ["boss", "me"], {"boss": "determined", "me": "shock"}, "the boss points at the road and then at Max at the back of the line", ["coin", {"thing": "speech bubble", "text": "Take your pay and go. I choose to give the last one the same as you."}]),
   S("same", "wide", ["boss", "me", "max", "dad", "marcus", "june", "troy"], {"boss": "determined", "me": "shock", "max": "worried", "dad": "worried", "marcus": "shock", "june": "shock", "troy": "shock"}, "the boss points at Max and the whole line stares", ["coin"])], keys=["pay", "same"]),
 B("I opened my mouth, but nothing came out.", FIELD, [
   S(0, "face", ["me"], {"me": "shock"}, "the kid opens his mouth and no words come out"),
   S("out", "medium", ["me", "max"], {"me": "sad", "max": "worried"}, "the kid lowers his head and looks at Max", ["coin"])], keys=["nothing"]),
 B("He never promised me more than one coin.", FIELD, [
   S(0, "face", ["me"], {"me": "sad"}, "the kid stares down at the coin in his hand", ["coin"]),
   S("coin", "medium", ["me", "dad"], {"me": "sad", "dad": "smile"}, "the dad puts a hand on the kid's shoulder", ["coin"])], keys=["promised"]),
 B("I was not mad about my coin. I was mad that Max got one.", FIELD, [
   S(0, "medium", ["me", "max"], {"me": "sad", "max": "worried"}, "the kid looks at Max across the field", ["coin"]),
   S("one", "face", ["me"], {"me": "sad"}, "the kid looks at his coin and closes his eyes", ["coin"])], keys=["mad"]),
 B("Max caught my eye and held up his coin with both hands.", FIELD, [
   S(0, "medium", ["max"], {"max": "worried"}, "Max holds up his one coin with both hands", ["coin"]),
   S("coin", "face", ["max"], {"max": "smile"}, "Max gives the kid a small smile", ["coin"])], keys=["Max"]),
 B("He had worked for one hour and he looked so proud.", FIELD, [
   S(0, "medium", ["max"], {"max": "smile"}, "Max holds his coin to his chest and stands tall", ["coin"]),
   S("proud", "face", ["me"], {"me": "neutral"}, "the kid watches Max and his face softens")], keys=["proud"]),
 B("I wanted to throw my coin at the boss. I didn't.", FIELD, [
   S(0, "face", ["me"], {"me": "mad"}, "the kid raises his hand with the coin", ["coin"]),
   S("didn't", "medium", ["me"], {"me": "sad"}, "the kid lowers his hand and holds the coin to his chest", ["coin"])], keys=["didn't"]),
 B("I closed my fist around it and stepped back in line.", FIELD, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid closes his fist and steps back next to his dad", ["coin"]),
   S("line", "wide", ["me", "dad", "boss"], {"me": "sad", "dad": "smile", "boss": "neutral"}, "the kid stands with his dad while the line breaks up")], keys=["fist"]),
 B("Dad put his arm around me and we walked to the road.", ROAD, [
   S(0, "wide", ["dad", "me"], {"dad": "smile", "me": "sad"}, "the dad puts an arm around the kid and they walk toward the road", ["coin"]),
   S("road", "medium", ["dad", "me"], {"dad": "smile", "me": "smile"}, "the kid puts his coin in his pocket and smiles a little", ["coin"])], keys=["Dad"]),
 B("For twelve hours I thought the boss had cheated me.", ROAD, [
   S(0, "face", ["me"], {"me": "sad"}, "the kid walks down the road with his dad"),
   S("cheated", "medium", ["me"], {"me": "determined"}, "the kid looks back at the field and shakes his head")], keys=["cheated"]),
 B("But he never lied. He gave me exactly what he promised.", ROAD, [
   S(0, "medium", ["me"], {"me": "neutral"}, "the kid holds up his one gold coin in the sunset light", ["coin"]),
   S("promised", "wide", ["me", "dad"], {"me": "smile", "dad": "smile"}, "the kid and his dad keep walking down the road together", ["coin"])], keys=["promised"]),
 B("I still didn't like it. But I put the coin in my pocket.", ROAD, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid looks at his coin and then at the road home", ["coin"]),
   S("pocket", "medium", ["me"], {"me": "smile"}, "the kid smiles and puts the coin away in his pocket", ["coin"])], keys=["pocket"]),
 B("Would you have taken the coin, or said something?", ROAD, [
   S(0, "medium", ["me"], {"me": "neutral"}, "the kid stops on the road and looks straight at the camera"),
   S("something", "face", ["me"], {"me": "smirk"}, "the kid raises his eyebrows and waits")], keys=["coin"]),
]

story = {
  "title": "The Paycheck 💵",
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
  "seed": 8452,
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "make": {
    "coin": [
      {"shape": "ball", "color": "#f2c94c", "size": 0.55, "at": [0, 0.35, 0]},
      {"shape": "ball", "color": "#e0b23a", "size": 0.3, "at": [0, 0.35, 0.3]},
    ],
    "coin bag": [
      {"shape": "egg", "color": "#b98a4a", "size": 1.1, "at": [0, 0.7, 0]},
      {"shape": "ball", "color": "#f2c94c", "size": 0.3, "at": [0, 1.25, 0.25]},
    ],
    "basket": [
      {"shape": "box", "color": "#b07a42", "w": 1.4, "h": 0.8, "d": 1.2, "at": [0, 0.45, 0]},
      {"shape": "box", "color": "#8a5a2e", "w": 1.5, "h": 0.16, "d": 1.3, "at": [0, 0.9, 0]},
      {"shape": "ball", "color": "#c8372d", "size": 0.28, "at": [-0.35, 1.0, 0.1]},
      {"shape": "ball", "color": "#c8372d", "size": 0.28, "at": [0.25, 1.0, -0.1]},
      {"shape": "ball", "color": "#7a2f8f", "size": 0.26, "at": [0, 1.05, 0.2]},
    ],
    "table": [
      {"shape": "box", "color": "#8a5a2e", "w": 2.8, "h": 0.22, "d": 1.3, "at": [0, 1.0, 0]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [-1.1, 0.5, 0]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [1.1, 0.5, 0]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [0, 0.5, -0.5]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [0, 0.5, 0.5]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "kid", "why": "the kid who works all day and gets one coin", "personality": "cocky"},
    {"name": "dad", "preset": "dad", "why": "the kid's dad who takes the same deal and keeps him calm", "personality": "kind"},
    {"name": "max", "preset": "drip teen", "why": "the kid's friend hired for the last hour who gets the same coin", "personality": "sly"},
    {"name": "boss", "preset": "businessman", "why": "the field owner who pays every worker one coin", "personality": "strict"},
    {"name": "marcus", "preset": "farmer", "role": "worker", "why": "a picker hired at mid-morning at the corner", "personality": "calm"},
    {"name": "june", "preset": "cozy girl", "role": "worker", "gender": "girl", "why": "a picker hired at mid-morning at the corner", "personality": "cheerful"},
    {"name": "troy", "preset": "track kid", "role": "worker", "why": "a picker hired at noon at the corner", "personality": "brave"},
  ],
  "places": [
    {"name": CORNER, "build": "city:street", "seed": 842},
    {"name": FIELD, "build": "world:meadow", "theme": "sunny", "seed": 915},
    {"name": ROAD, "build": "world:hills", "theme": "golden", "seed": 736},
  ],
  "beats": beats,
}

# place line ranges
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
