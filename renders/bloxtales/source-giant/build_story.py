#!/usr/bin/env python3
# Builds project3/story.json for BloxTales Short "The Giant".
# Plain Roblox story: a scared army, one loud giant, a teenager with a sling.
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project3', 'story.json')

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

VALLEY = "the valley"; CAMP = "the camp"; CREEK = "the creek"; ROAD = "the road home"

beats = [
 # ---- hook ----
 B("Every soldier in our army was hiding from one man. One giant.", VALLEY, [
   S(0, "medium", ["giant"], {"giant": "shout"}, "the giant stands in the valley roaring with his spear and shield in the morning light"),
   S("giant", "wide", ["giant", "boss", "max", "troy"], {"giant": "shout", "boss": "scared", "max": "scared", "troy": "scared"}, "the giant roars while the whole army hides behind their shields", ["shield"])], keys=["giant"]),
 B("He was twice my size, covered in armor, and he came out every morning.", VALLEY, [
   S(0, "wide", ["giant", "boss"], {"giant": "shout", "boss": "nervous"}, "the giant stomps across the valley in armor while the captain backs away", ["shield"]),
   S("armor", "face", ["giant"], {"giant": "teeth"}, "the giant grins through his helmet and bangs his chest")], keys=["armor"]),
 B("Send one man to fight me. Winner takes the war.", VALLEY, [
   S(0, "medium", ["giant", "boss", "max"], {"giant": "shout", "boss": "scared", "max": "scared"}, "the giant points his spear at the army line and bellows", ["spear"]),
   S("Winner", "wide", ["giant", "troy", "marcus"], {"giant": "grin", "troy": "scared", "marcus": "scared"}, "the giant slams his spear on the ground and the soldiers fall back")], keys=["Winner"]),
 B("For forty days he shouted the same thing. Nobody moved.", VALLEY, [
   S(0, "wide", ["giant", "max", "troy", "marcus"], {"giant": "shout", "max": "nervous", "troy": "scared", "marcus": "scared"}, "the giant shouts across the valley while the whole army stands frozen", ["spear"]),
   S("Nobody", "face", ["max"], {"max": "scared"}, "Max stares at the giant and swallows hard")], keys=["forty"]),
 # ---- camp ----
 B("I was only a teenager. I came to camp to bring bread to my brothers.", CAMP, [
   S(0, "wide", ["me", "max", "troy"], {"me": "happy", "max": "neutral", "troy": "neutral"}, "the kid walks into the army camp carrying a bag of bread while his brothers wave", ["bag"]),
   S("bread", "medium", ["me", "max"], {"me": "smile", "max": "worried"}, "the kid holds up the bread and his brother Max frowns", ["bread"])], keys=["teenager"]),
 B("My brother Max saw me and grabbed my arm. Go home. Now.", CAMP, [
   S(0, "medium", ["max", "me"], {"max": "worried", "me": "confused"}, "Max grabs the kid's arm and pulls him away from the camp", ["bag"]),
   S("home", "face", ["max"], {"max": "mad"}, "Max points back down the road and shouts")], keys=["home"]),
 B("I heard the giant shout from the valley. Why is nobody going out?", CAMP, [
   S(0, "wide", ["me", "max", "troy"], {"me": "shock", "max": "nervous", "troy": "scared"}, "the kid spins toward the valley and then back at his brothers"),
   S("nobody", "face", ["me"], {"me": "shock"}, "the kid throws his hands out and stares at the silent camp")], keys=["nobody"]),
 B("Max laughed. Look at him. Look at us. He has armor.", CAMP, [
   S(0, "medium", ["max", "me"], {"max": "sad", "me": "worried"}, "Max points toward the valley and then at his own thin shirt"),
   S("armor", "face", ["max"], {"max": "scared"}, "Max shakes his head and looks down at the ground")], keys=["armor"]),
 B("Our captain called the whole army together. He held up a bag of gold.", CAMP, [
   S(0, "wide", ["boss", "max", "troy", "marcus", "me"], {"boss": "determined", "max": "neutral", "troy": "neutral", "marcus": "neutral", "me": "neutral"}, "the captain stands on a crate and holds up a heavy bag of gold in front of the army", ["gold"]),
   S("gold", "medium", ["boss", "max"], {"boss": "determined", "max": "worried"}, "the captain shakes the gold bag and the soldiers whisper", ["gold"])], keys=["gold"]),
 B("The man who beats him gets this gold. And his family never pays taxes again.", CAMP, [
   S(0, "medium", ["boss", "me", "troy"], {"boss": "grin", "me": "determined", "troy": "neutral"}, "the captain holds out the gold bag toward the soldiers", ["gold"]),
   S("taxes", "wide", ["boss", "max", "marcus", "troy"], {"boss": "neutral", "max": "nervous", "marcus": "nervous", "troy": "worried"}, "the soldiers look at each other and step backward")], keys=["taxes"]),
 B("Nobody raised a hand. Not one soldier.", CAMP, [
   S(0, "wide", ["boss", "max", "troy", "marcus"], {"boss": "worried", "max": "scared", "troy": "scared", "marcus": "scared"}, "the captain looks down the line of soldiers and every head drops"),
   S("soldier", "face", ["max"], {"max": "nervous"}, "Max keeps his hands behind his back and bites his lip")], keys=["soldier"]),
 B("I raised mine.", CAMP, [
   S(0, "medium", ["me", "max", "boss"], {"me": "determined", "max": "shock", "boss": "shock"}, "the kid lifts his hand high while Max and the captain stare"),
   S("mine", "face", ["me"], {"me": "determined"}, "the kid keeps his hand up and stares straight ahead")], keys=["mine"]),
 B("Max pulled me back. You are a kid. You herd sheep.", CAMP, [
   S(0, "medium", ["max", "me"], {"max": "mad", "me": "determined"}, "Max yanks the kid back by the shoulder and points at the sheep hills", ["sling"]),
   S("sheep", "face", ["max"], {"max": "worried"}, "Max grabs the kid's face and makes him look at him")], keys=["sheep"]),
 B("I told him I fight bears and lions that steal my sheep.", CAMP, [
   S(0, "medium", ["me", "max"], {"me": "determined", "max": "worried"}, "the kid points at his sling and then at the hills", ["sling"]),
   S("lions", "face", ["me"], {"me": "teeth"}, "the kid bares his teeth and swings his sling")], keys=["lions"]),
 B("If I can beat a lion, I can beat one loud giant.", CAMP, [
   S(0, "medium", ["me", "troy", "max"], {"me": "smirk", "troy": "shock", "max": "worried"}, "the kid smirks and taps his sling while his brothers stare", ["sling"]),
   S("giant", "face", ["me"], {"me": "grin"}, "the kid grins like he already won")], keys=["giant"]),
 B("The captain looked at me and shook his head. You cannot even wear armor.", CAMP, [
   S(0, "medium", ["boss", "me"], {"boss": "worried", "me": "determined"}, "the captain lifts a heavy metal chest piece and looks the kid up and down", ["armor"]),
   S("armor", "wide", ["boss", "me", "max"], {"boss": "neutral", "me": "determined", "max": "worried"}, "the captain drops the armor over the kid and it hangs down to his knees", ["armor"])], keys=["armor"]),
 B("He put his own armor on me. I could barely walk.", CAMP, [
   S(0, "medium", ["me", "boss"], {"me": "sweat", "boss": "neutral"}, "the kid wobbles in a huge suit of armor while the captain holds his helmet", ["armor"]),
   S("walk", "wide", ["me", "max", "troy"], {"me": "sweat", "max": "worried", "troy": "laugh"}, "the kid takes two tiny steps and nearly falls over", ["armor"])], keys=["walk"]),
 B("It was too heavy. I took it off.", CAMP, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid pulls the heavy armor off his shoulders and drops it", ["armor"]),
   S("off", "face", ["me"], {"me": "grin"}, "the kid stretches and grins with relief")], keys=["off"]),
 B("I did not take a sword. I took my sling.", CAMP, [
   S(0, "medium", ["me", "boss"], {"me": "determined", "boss": "worried"}, "the kid pushes away a sword on the table and picks up his small sling", ["sword", "sling"]),
   S("sling", "face", ["me"], {"me": "smirk"}, "the kid holds up his sling and smiles", ["sling"])], keys=["sling"]),
 # ---- creek ----
 B("I picked five smooth stones from the creek and put them in my bag.", CREEK, [
   S(0, "wide", ["me"], {"me": "determined"}, "the kid kneels by the creek and picks up smooth grey stones", ["bag"]),
   S("bag", "face", ["me"], {"me": "smirk"}, "the kid drops a stone into his bag and nods")], keys=["five"]),
 # ---- valley ----
 B("The whole army watched me walk down the hill. Nobody talked.", VALLEY, [
   S(0, "wide", ["me", "max", "boss", "troy", "marcus"], {"me": "determined", "max": "worried", "boss": "worried", "troy": "scared", "marcus": "nervous"}, "the kid walks down the hill alone while the whole army watches from above"),
   S("hill", "medium", ["max", "troy"], {"max": "worried", "troy": "scared"}, "Max grips his shield and watches the kid walk toward the giant")], keys=["army"]),
 B("The giant saw me and laughed so loud the birds flew away.", VALLEY, [
   S(0, "wide", ["giant", "me"], {"giant": "laugh", "me": "determined"}, "the giant throws his head back laughing as the kid keeps walking toward him"),
   S("birds", "medium", ["giant"], {"giant": "laugh"}, "the giant slaps his knee and points at the kid")], keys=["birds"]),
 B("He looked at my sling. Am I a dog, that you come at me with a stick?", VALLEY, [
   S(0, "medium", ["giant", "me"], {"giant": "smirk", "me": "determined"}, "the giant bends down to squint at the kid's sling", ["sling"]),
   S("stick", "face", ["giant"], {"giant": "shout"}, "the giant roars with laughter and points at the sling")], keys=["stick"]),
 B("Come closer, boy. I will feed you to the birds.", VALLEY, [
   S(0, "wide", ["giant", "me"], {"giant": "shout", "me": "determined"}, "the giant spreads his arms wide and stomps one foot"),
   S("birds", "face", ["giant"], {"giant": "grin"}, "the giant grins down at the kid")], keys=["birds"]),
 B("My hands were shaking. I made my voice loud anyway.", VALLEY, [
   S(0, "face", ["me"], {"me": "nervous"}, "the kid looks down at his shaking hand"),
   S("loud", "medium", ["me", "giant"], {"me": "shout", "giant": "neutral"}, "the kid plants his feet and shouts back at the giant")], keys=["loud"]),
 B("You come with a sword and a spear. I come with a sling.", VALLEY, [
   S(0, "medium", ["me", "giant"], {"me": "determined", "giant": "smirk"}, "the kid points at the giant's sword and then holds up his sling", ["sling", "sword"]),
   S("sling", "face", ["me"], {"me": "teeth"}, "the kid lifts his chin and stares up at the giant", ["sling"])], keys=["sling"]),
 B("And I did not come out here alone.", VALLEY, [
   S(0, "wide", ["me", "giant", "max", "boss"], {"me": "determined", "giant": "neutral", "max": "worried", "boss": "worried"}, "the kid stands alone in the valley but looks back at his army on the hill"),
   S("alone", "face", ["me"], {"me": "smile"}, "the kid smiles a little and turns back to the giant")], keys=["alone"]),
 B("The giant ran at me. I ran toward him.", VALLEY, [
   S(0, "wide", ["giant", "me"], {"giant": "shout", "me": "determined"}, "the giant charges across the valley while the kid runs straight at him", ["sword"]),
   S("him", "medium", ["me", "giant"], {"me": "determined", "giant": "shout"}, "the kid sprints forward and digs a stone out of his bag", ["bag"])], keys=["toward"]),
 B("I put a stone in my sling and spun it once.", VALLEY, [
   S(0, "medium", ["me"], {"me": "focused" if False else "determined"}, "the kid loads a stone into his sling and starts to spin it", ["sling", "stone"]),
   S("spun", "wide", ["me", "giant"], {"me": "determined", "giant": "shout"}, "the kid whirls the sling over his head while the giant closes in", ["sling"])], keys=["spun"]),
 B("I let go.", VALLEY, [
   S(0, "face", ["me"], {"me": "teeth"}, "the kid screams and lets the sling fly", ["sling"]),
   S("go", "wide", ["me", "giant"], {"me": "shock", "giant": "shock"}, "the stone flies across the valley toward the giant's face")], keys=["go"]),
 B("The stone hit him right in the forehead.", VALLEY, [
   S(0, "face", ["giant"], {"giant": "shock"}, "the giant's eyes go wide as the stone strikes his forehead"),
   S("forehead", "wide", ["giant", "me"], {"giant": "dead", "me": "shock"}, "the giant's head snaps back and he starts to fall")], keys=["forehead"]),
 B("He stopped. He fell face down on the ground.", VALLEY, [
   S(0, "wide", ["giant", "me"], {"giant": "dead", "me": "shock"}, "the giant wobbles for one second and then crashes face down in the dirt"),
   S("ground", "medium", ["me"], {"me": "shock"}, "the kid stands frozen with his sling still in his hand", ["sling"])], keys=["ground"]),
 B("The whole valley went quiet.", VALLEY, [
   S(0, "wide", ["me", "giant", "max", "boss", "troy", "marcus"], {"me": "shock", "giant": "dead", "max": "shock", "boss": "shock", "troy": "shock", "marcus": "shock"}, "the whole valley stands still around the fallen giant"),
   S("quiet", "face", ["max"], {"max": "shock"}, "Max stares down the hill with his mouth open")], keys=["quiet"]),
 B("Then our army roared and ran down the hill.", VALLEY, [
   S(0, "wide", ["boss", "max", "troy", "marcus"], {"boss": "shout", "max": "happy", "troy": "shout", "marcus": "happy"}, "the whole army lifts their shields and charges down the hill", ["shield"]),
   S("hill", "medium", ["max", "troy"], {"max": "happy", "troy": "shout"}, "Max and the soldiers sprint past the kid cheering")], keys=["hill"]),
 B("Max reached me first. He grabbed my shoulders and shook me.", VALLEY, [
   S(0, "medium", ["max", "me"], {"max": "happy", "me": "shock"}, "Max runs up and grabs the kid by both shoulders"),
   S("shook", "face", ["max"], {"max": "laugh"}, "Max shakes the kid and laughs in his face")], keys=["shook"]),
 B("You did it. You actually did it.", VALLEY, [
   S(0, "medium", ["max", "me"], {"max": "laugh", "me": "smile"}, "Max throws his arms around the kid and laughs"),
   S("did", "face", ["me"], {"me": "smile"}, "the kid hugs his brother back and lets out a breath")], keys=["did"]),
 B("Soldiers ran past me after the giant's army.", VALLEY, [
   S(0, "wide", ["boss", "troy", "marcus", "me"], {"boss": "shout", "troy": "shout", "marcus": "happy", "me": "neutral"}, "soldiers run past the kid chasing the giant's fleeing army", ["shield"]),
   S("army", "medium", ["me", "max"], {"me": "neutral", "max": "happy"}, "the kid watches them go while Max keeps an arm around him")], keys=["army"]),
 B("I stood over the giant's sword. It was taller than me.", VALLEY, [
   S(0, "medium", ["me"], {"me": "neutral"}, "the kid walks up to the giant's huge sword stuck in the ground and looks up at it", ["sword"]),
   S("taller", "wide", ["me", "giant"], {"me": "worried", "giant": "dead"}, "the kid stands beside the giant's sword and it is taller than him", ["sword"])], keys=["taller"]),
 B("I did not pick it up. I did not need it.", VALLEY, [
   S(0, "medium", ["me"], {"me": "determined"}, "the kid touches the giant's sword, then pulls his hand back", ["sword"]),
   S("need", "face", ["me"], {"me": "smile"}, "the kid smiles and turns away from the sword")], keys=["need"]),
 B("The giant had armor, a spear, and a shield.", VALLEY, [
   S(0, "wide", ["giant", "me"], {"giant": "dead", "me": "neutral"}, "the kid looks down at the fallen giant's armor, spear, and shield", ["shield", "spear"]),
   S("shield", "medium", ["me"], {"me": "neutral"}, "the kid picks up the giant's heavy shield and drops it", ["shield"])], keys=["shield"]),
 B("He had been a soldier his whole life.", VALLEY, [
   S(0, "face", ["giant"], {"giant": "dead"}, "the giant's helmet lies in the dust"),
   S("whole", "medium", ["me", "max"], {"me": "neutral", "max": "neutral"}, "the kid looks at Max and then back at the fallen giant")], keys=["soldier"]),
 B("I had a sling and five stones. That was all.", VALLEY, [
   S(0, "medium", ["me"], {"me": "smile"}, "the kid holds up his little sling and opens his bag with four stones left", ["sling", "bag", "stone"]),
   S("all", "face", ["me"], {"me": "smile"}, "the kid shrugs and smiles at the camera", ["sling"])], keys=["stones"]),
 B("Our captain lifted me onto his shoulders and called me a hero.", VALLEY, [
   S(0, "wide", ["boss", "me", "max", "troy", "marcus"], {"boss": "happy", "me": "shock", "max": "happy", "troy": "happy", "marcus": "happy"}, "the captain lifts the kid up onto his shoulders while the soldiers cheer"),
   S("hero", "medium", ["boss", "me"], {"boss": "laugh", "me": "happy"}, "the kid sits high on the captain's shoulders and laughs")], keys=["hero"]),
 # ---- camp fire ----
 B("That night, the camp had a fire and everyone wanted to hear my story.", CAMP, [
   S(0, "wide", ["me", "max", "boss", "troy", "marcus"], {"me": "happy", "max": "smile", "boss": "happy", "troy": "happy", "marcus": "happy"}, "the whole camp sits around a glowing campfire while the kid stands in the middle"),
   S("story", "medium", ["me", "max"], {"me": "happy", "max": "smile"}, "the kid acts out the stone throw while Max laughs")], time="evening", keys=["fire"]),
 B("They asked how I aimed. They asked how I was not scared.", CAMP, [
   S(0, "medium", ["troy", "me"], {"troy": "happy", "me": "smile"}, "a soldier leans in and asks the kid a question while the kid shrugs"),
   S("scared", "face", ["me"], {"me": "worried"}, "the kid's smile fades a little")], time="evening", keys=["scared"]),
 B("I told them the truth. My hands were shaking.", CAMP, [
   S(0, "medium", ["me", "boss", "max"], {"me": "nervous", "boss": "neutral", "max": "neutral"}, "the kid holds up both hands to show they were shaking"),
   S("shaking", "face", ["me"], {"me": "nervous"}, "the kid looks down at his hands")], time="evening", keys=["shaking"]),
 B("I was scared when the giant ran at me.", CAMP, [
   S(0, "face", ["me"], {"me": "scared"}, "the kid remembers and his eyes go wide"),
   S("ran", "medium", ["me", "max"], {"me": "scared", "max": "neutral"}, "the kid hugs himself and shivers")], time="evening", keys=["scared"]),
 B("I was scared when the stone left my sling.", CAMP, [
   S(0, "face", ["me"], {"me": "nervous"}, "the kid stares ahead and breathes out slowly"),
   S("sling", "medium", ["me", "troy"], {"me": "nervous", "troy": "neutral"}, "the kid lifts his hand like he is letting go of a sling", ["sling"])], time="evening", keys=["sling"]),
 B("I was scared when he stopped moving.", CAMP, [
   S(0, "face", ["me"], {"me": "sad"}, "the kid looks down at the fire and says nothing for a moment"),
   S("moving", "wide", ["me", "max", "boss", "troy", "marcus"], {"me": "sad", "max": "neutral", "boss": "neutral", "troy": "neutral", "marcus": "neutral"}, "the whole camp goes quiet around the fire")], time="evening", keys=["moving"]),
 B("Everyone laughed. The hero was scared.", CAMP, [
   S(0, "wide", ["boss", "troy", "marcus", "me"], {"boss": "laugh", "troy": "laugh", "marcus": "laugh", "me": "sad"}, "the soldiers burst out laughing and the kid looks down"),
   S("scared", "face", ["me"], {"me": "sad"}, "the kid forces a small smile")], time="evening", keys=["scared"]),
 B("Max put a hand on my shoulder. He did not laugh.", CAMP, [
   S(0, "medium", ["max", "me"], {"max": "kind" if False else "smile", "me": "sad"}, "Max puts a hand on the kid's shoulder and looks him in the eye"),
   S("laugh", "face", ["max"], {"max": "smile"}, "Max shakes his head and gives a small smile")], time="evening", keys=["laugh"]),
 B("He asked me what I was thinking when I let go.", CAMP, [
   S(0, "medium", ["max", "me"], {"max": "neutral", "me": "neutral"}, "Max leans in and asks the kid something quietly"),
   S("let", "face", ["me"], {"me": "neutral"}, "the kid looks into the fire and thinks")], time="evening", keys=["thinking"]),
 B("I told him I was not thinking about the giant.", CAMP, [
   S(0, "medium", ["me", "max"], {"me": "neutral", "max": "neutral"}, "the kid shakes his head and points at the fire"),
   S("giant", "face", ["me"], {"me": "sad"}, "the kid looks up at his brother")], time="evening", keys=["giant"]),
 B("I was thinking about the sheep. About our dad. About going home.", CAMP, [
   S(0, "face", ["me"], {"me": "sad"}, "the kid looks up at the stars and smiles a little"),
   S("home", "medium", ["me", "max"], {"me": "smile", "max": "smile"}, "Max nods and puts an arm around the kid")], time="evening", keys=["home"]),
 B("I was thinking I could not let that giant hurt my brothers.", CAMP, [
   S(0, "medium", ["me", "max"], {"me": "determined", "max": "love"}, "the kid looks at Max and then at Troy across the fire"),
   S("brothers", "wide", ["me", "max", "troy", "boss", "marcus"], {"me": "determined", "max": "smile", "troy": "smile", "boss": "smile", "marcus": "smile"}, "the whole camp looks at the kid and the laughter stops")], time="evening", keys=["brothers"]),
 # ---- morning ----
 B("The next morning, the giant's army was gone.", VALLEY, [
   S(0, "wide", ["me", "max", "boss"], {"me": "neutral", "max": "happy", "boss": "happy"}, "the kid and Max look across the empty valley in the morning light"),
   S("gone", "medium", ["max", "boss"], {"max": "happy", "boss": "grin"}, "the captain points at the empty hills and grins")], time="morning", keys=["gone"]),
 B("Our soldiers were packing up and laughing.", CAMP, [
   S(0, "wide", ["troy", "marcus", "boss", "me"], {"troy": "happy", "marcus": "happy", "boss": "smile", "me": "neutral"}, "soldiers roll up tents and laugh while the kid watches"),
   S("laughing", "medium", ["troy", "marcus"], {"troy": "laugh", "marcus": "happy"}, "Troy and Marcus trade jokes and slap each other on the back")], time="morning", keys=["laughing"]),
 B("Max asked if I wanted to stay and be a soldier.", CAMP, [
   S(0, "medium", ["max", "me"], {"max": "smile", "me": "neutral"}, "Max puts a hand on the kid's shoulder and points at the army"),
   S("soldier", "face", ["max"], {"max": "grin"}, "Max grins and raises his eyebrows")], time="morning", keys=["soldier"]),
 B("I said no. My sheep were waiting.", CAMP, [
   S(0, "medium", ["me", "max"], {"me": "smile", "max": "smile"}, "the kid shakes his head and laughs"),
   S("waiting", "face", ["me"], {"me": "grin"}, "the kid points back toward the hills and smiles")], time="morning", keys=["waiting"]),
 B("I walked home with my sling in my pocket and five stones in my bag.", ROAD, [
   S(0, "wide", ["me"], {"me": "happy"}, "the kid walks down the golden road alone with his bag over his shoulder", ["bag"]),
   S("bag", "medium", ["me"], {"me": "smile"}, "the kid swings his bag and keeps walking", ["sling", "bag"])], time="evening", keys=["bag"]),
 B("Everyone in town had heard. Kids ran behind me asking how I did it.", ROAD, [
   S(0, "wide", ["me", "troy", "marcus"], {"me": "happy", "troy": "happy", "marcus": "happy"}, "two kids run down the road behind the kid waving their arms"),
   S("did", "medium", ["me", "troy"], {"me": "smile", "troy": "grin"}, "the kid stops and turns around to answer them")], time="evening", keys=["heard"]),
 B("I told them the same thing I told Max.", ROAD, [
   S(0, "medium", ["me", "max", "troy"], {"me": "determined", "max": "smile", "troy": "neutral"}, "the kid stands on the road with Max and the town kids listening"),
   S("Max", "face", ["me"], {"me": "smile"}, "the kid smiles at his brother and then at the camera")], time="evening", keys=["same"]),
 B("You came with a sword. I came with a sling. And I did not come out here alone.", ROAD, [
   S(0, "medium", ["me", "max", "troy", "marcus"], {"me": "determined", "max": "smile", "troy": "smile", "marcus": "smile"}, "the kid holds up his sling and stands with his brothers and the town kids"),
   S("alone", "wide", ["me", "max", "troy", "marcus"], {"me": "smile", "max": "smile", "troy": "happy", "marcus": "happy"}, "the kid and the others look up at the bright sky together", ["sling"])], time="evening", keys=["sword", "alone"]),
 B("Would you have walked out to face the giant?", ROAD, [
   S(0, "medium", ["me"], {"me": "neutral"}, "the kid stops on the road and looks straight at the camera", ["sling"]),
   S("giant", "face", ["me"], {"me": "smirk"}, "the kid raises his eyebrows and waits with his sling on his shoulder")], time="evening", keys=["giant"]),
]

story = {
  "title": "The Giant 🪨",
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
  "voice": {"provider": "free", "id": "en-US-AnaNeural", "speed": 1.65},
  "seed": 9311,
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "make": {
    "sling": [
      {"shape": "box", "color": "#8a5a2e", "w": 0.18, "h": 0.9, "d": 0.18, "at": [0, 0.45, 0]},
      {"shape": "ball", "color": "#8f949c", "size": 0.32, "at": [0, 0.95, 0]},
    ],
    "stone": [
      {"shape": "ball", "color": "#9aa0a8", "size": 0.42, "at": [0, 0.35, 0]},
    ],
    "sword": [
      {"shape": "box", "color": "#c9ced6", "w": 0.22, "h": 2.2, "d": 0.12, "at": [0, 1.3, 0]},
      {"shape": "box", "color": "#6b4a2a", "w": 0.7, "h": 0.18, "d": 0.22, "at": [0, 0.2, 0]},
    ],
    "armor": [
      {"shape": "box", "color": "#7b8494", "w": 1.5, "h": 1.9, "d": 0.8, "at": [0, 1.15, 0]},
      {"shape": "ball", "color": "#8b94a4", "size": 0.95, "at": [0, 2.45, 0]},
    ],
    "shield": [
      {"shape": "box", "color": "#8a5a2e", "w": 1.7, "h": 2.1, "d": 0.2, "at": [0, 1.15, 0]},
      {"shape": "box", "color": "#d4a63a", "w": 0.55, "h": 0.55, "d": 0.24, "at": [0, 1.15, 0.05]},
    ],
    "spear": [
      {"shape": "box", "color": "#6b4a2a", "w": 0.16, "h": 3.2, "d": 0.16, "at": [0, 1.6, 0]},
      {"shape": "box", "color": "#c9ced6", "w": 0.36, "h": 0.7, "d": 0.1, "at": [0, 3.45, 0]},
    ],
    "gold": [
      {"shape": "egg", "color": "#b98a4a", "size": 1.1, "at": [0, 0.7, 0]},
      {"shape": "ball", "color": "#f2c94c", "size": 0.3, "at": [0, 1.25, 0.25]},
    ],
    "bread": [
      {"shape": "egg", "color": "#c98a4a", "size": 0.9, "at": [0, 0.55, 0]},
      {"shape": "egg", "color": "#b8793a", "size": 0.8, "at": [-0.5, 0.5, 0.1]},
    ],
    "bag": [
      {"shape": "egg", "color": "#b8a078", "size": 1.2, "at": [0, 0.75, 0]},
      {"shape": "box", "color": "#6b4a2a", "w": 0.3, "h": 0.5, "d": 0.2, "at": [0, 1.45, 0]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "kid", "why": "the shepherd teenager who walks out to face the giant and tells the story", "personality": "brave"},
    {"name": "max", "preset": "brother", "why": "the kid's older brother in the army who tells him to go home", "personality": "kind"},
    {"name": "boss", "preset": "businessman", "why": "the scared army captain who offers gold to anyone who fights the giant", "personality": "strict"},
    {"name": "giant", "preset": "gorilla dad", "why": "the loud giant who dares the whole army to send one man", "personality": "tough", "look": {"scale": 1.4, "skin": "#c98f62", "top": {"kind": "tank", "color": "#4a4238"}, "pants": {"kind": "plain", "color": "#3a2f28"}, "hair": {"style": "buzz", "color": "#2a1e1a"}}},
    {"name": "troy", "preset": "track kid", "role": "worker", "why": "a young soldier in the army who watches the kid walk down the hill", "personality": "brave"},
    {"name": "marcus", "preset": "farmer", "role": "worker", "why": "a soldier in the army who laughs around the camp fire", "personality": "calm"},
  ],
  "places": [
    {"name": VALLEY, "build": "world:forest", "theme": "sunny", "seed": 1103},
    {"name": CAMP, "build": "world:meadow", "theme": "sunny", "seed": 1207},
    {"name": CREEK, "build": "world:park", "theme": "sunny", "seed": 1319},
    {"name": ROAD, "build": "world:hills", "theme": "golden", "seed": 1423},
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
