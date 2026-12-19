#!/usr/bin/env python3
# Builds project5/story.json for BloxTales Short "The Crowd".
# Plain Roblox story: a crowd with rocks, a woman on her knees, and one man who writes in the dirt.
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project5', 'story.json')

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

SQUARE = "the square"; SHOP = "the shop"; STREET = "the street"

beats = [
 # ---- hook ----
 B("They had rocks in their hands. And they wanted to hurt her.", SQUARE, [
   S(0, "wide", ["boss", "max", "troy", "me", "woman"], {"boss": "mad", "max": "angry", "troy": "angry", "me": "worried", "woman": "scared"}, "the crowd surrounds the woman in the square with rocks raised while she kneels in the dust", ["rock"]),
   S("hurt", "face", ["woman"], {"woman": "cry"}, "the woman covers her head and cries", ["rock"])], keys=["rock"]),
 B("I was twelve years old, standing in the town square with a rock of my own.", SQUARE, [
   S(0, "medium", ["me", "max"], {"me": "worried", "max": "angry"}, "the kid stands in the crowd holding a rock while Max shouts beside him", ["rock"]),
   S("rock", "face", ["me"], {"me": "nervous"}, "the kid looks down at the rock in his hand", ["rock"])], keys=["rock"]),
 B("The woman had been caught taking money from the shop till.", SQUARE, [
   S(0, "medium", ["boss", "woman"], {"boss": "mad", "woman": "scared"}, "the shop owner shakes a coin bag in the woman's face while she backs away", ["coin"]),
   S("till", "wide", ["boss", "woman", "max", "me"], {"boss": "mad", "woman": "sad", "max": "angry", "me": "worried"}, "the shop owner points at her and the crowd pushes closer")], keys=["till"]),
 B("She was on her knees in the dust, crying. My daughter is sick, she said.", SQUARE, [
   S(0, "medium", ["woman", "boss"], {"woman": "cry", "boss": "mad"}, "the woman kneels in the dust with her hands together"),
   S("sick", "face", ["woman"], {"woman": "cry"}, "the woman pleads with tears on her face")], keys=["sick"]),
 B("I needed medicine. I was going to pay it back.", SQUARE, [
   S(0, "medium", ["woman", "boss"], {"woman": "sad", "boss": "neutral"}, "the woman holds up a small bag with medicine bottles and shakes her head", ["medicine"]),
   S("back", "face", ["woman"], {"woman": "sad"}, "the woman holds the medicine to her chest", ["medicine"])], keys=["back"]),
 B("The shop owner did not want to hear it. She stole from me!", SQUARE, [
   S(0, "medium", ["boss", "woman"], {"boss": "mad", "woman": "scared"}, "the shop owner throws his arms out and shouts at the crowd"),
   S("me", "face", ["boss"], {"boss": "angry"}, "the shop owner points at the woman and bares his teeth")], keys=["me"]),
 B("Someone in the crowd shouted, Stone her!", SQUARE, [
   S(0, "wide", ["troy", "max", "me", "woman"], {"troy": "shout", "max": "angry", "me": "scared", "woman": "scared"}, "a man in the crowd lifts his rock and shouts while the others join in", ["rock"]),
   S("her", "face", ["troy"], {"troy": "shout"}, "the man in the crowd shakes his rock in the air", ["rock"])], keys=["Stone"]),
 B("Then everyone was shouting it. Including my friends.", SQUARE, [
   S(0, "wide", ["boss", "max", "troy", "me", "woman"], {"boss": "shout", "max": "angry", "troy": "shout", "me": "worried", "woman": "scared"}, "the whole crowd screams and raises their rocks while the kid stands frozen", ["rock"]),
   S("friends", "medium", ["max", "me"], {"max": "angry", "me": "worried"}, "Max shouts and lifts his rock while the kid looks at him", ["rock"])], keys=["friends"]),
 B("The rule in our town was clear. If you stole, you paid with your life.", SQUARE, [
   S(0, "medium", ["boss", "me", "max"], {"boss": "determined", "me": "worried", "max": "angry"}, "the shop owner nods at the crowd and points at the woman"),
   S("life", "face", ["me"], {"me": "scared"}, "the kid swallows hard and looks at his rock", ["rock"])], keys=["life"]),
 B("The shop owner grabbed her arm and pushed her into the middle of the square.", SQUARE, [
   S(0, "wide", ["boss", "woman", "max", "troy", "me"], {"boss": "mad", "woman": "scared", "max": "angry", "troy": "angry", "me": "worried"}, "the shop owner shoves the woman forward into the open middle of the square"),
   S("square", "medium", ["woman"], {"woman": "scared"}, "the woman stumbles and catches herself on the stones")], keys=["square"]),
 B("She fell down and covered her head with both hands.", SQUARE, [
   S(0, "medium", ["woman", "max", "troy"], {"woman": "cry", "max": "angry", "troy": "angry"}, "the woman curls up on the ground and covers her head while the crowd closes in"),
   S("hands", "face", ["woman"], {"woman": "cry"}, "the woman squeezes her eyes shut")], keys=["hands"]),
 B("I looked at my rock. It was heavy and cold.", SQUARE, [
   S(0, "medium", ["me"], {"me": "nervous"}, "the kid turns his rock over in his hands", ["rock"]),
   S("cold", "face", ["me"], {"me": "worried"}, "the kid stares at the rock and bites his lip", ["rock"])], keys=["cold"]),
 B("My friend Max held up his rock. Come on. Everyone's doing it.", SQUARE, [
   S(0, "medium", ["max", "me"], {"max": "angry", "me": "worried"}, "Max lifts his rock high and elbows the kid", ["rock"]),
   S("doing", "wide", ["max", "troy", "me", "woman"], {"max": "shout", "troy": "angry", "me": "scared", "woman": "scared"}, "Max and the crowd pump their rocks in the air", ["rock"])], keys=["doing"]),
 B("So I held up mine.", SQUARE, [
   S(0, "medium", ["me", "max"], {"me": "scared", "max": "smile"}, "the kid slowly raises his rock with the rest of the crowd", ["rock"]),
   S("mine", "face", ["me"], {"me": "nervous"}, "the kid holds the rock up and his hand shakes", ["rock"])], keys=["mine"]),
 # ---- the man ----
 B("Then a man walked into the middle of the crowd.", SQUARE, [
   S(0, "wide", ["man", "boss", "max", "woman", "me"], {"man": "neutral", "boss": "confused", "max": "confused", "woman": "scared", "me": "confused"}, "the quiet man in a long coat walks through the crowd into the open square"),
   S("crowd", "medium", ["man", "boss"], {"man": "neutral", "boss": "mad"}, "the man steps in front of the woman and the crowd pulls back")], keys=["man"]),
 B("He did not carry a rock. He did not shout.", SQUARE, [
   S(0, "medium", ["man", "max"], {"man": "neutral", "max": "confused"}, "the man holds up his empty hands while Max stares at him", ["rock"]),
   S("shout", "face", ["man"], {"man": "calm" if False else "neutral"}, "the man looks calmly at the crowd")], keys=["shout"]),
 B("He just knelt down in the dirt and started writing with his finger.", SQUARE, [
   S(0, "wide", ["man", "woman", "boss", "me", "max"], {"man": "neutral", "woman": "scared", "boss": "confused", "me": "confused", "max": "confused"}, "the man kneels in the dust in front of the woman and writes with one finger"),
   S("finger", "medium", ["man", "me"], {"man": "neutral", "me": "confused"}, "the kid leans in to watch the man write in the dirt")], keys=["finger"]),
 B("The crowd went quiet. I could hear my own breathing.", SQUARE, [
   S(0, "wide", ["boss", "max", "troy", "me", "man", "woman"], {"boss": "confused", "max": "confused", "troy": "confused", "me": "worried", "man": "neutral", "woman": "scared"}, "the whole crowd goes still with their rocks half raised", ["rock"]),
   S("breathing", "face", ["me"], {"me": "nervous"}, "the kid lowers his rock a little and stares")], keys=["breathing"]),
 B("The shop owner stepped closer. What are you writing?", SQUARE, [
   S(0, "medium", ["boss", "man"], {"boss": "mad", "man": "neutral"}, "the shop owner stomps up behind the man and looks over his shoulder", ["rock"]),
   S("writing", "face", ["boss"], {"boss": "confused"}, "the shop owner leans down and squints at the dirt", ["rock"])], keys=["writing"]),
 B("The man did not look up. He kept writing.", SQUARE, [
   S(0, "medium", ["man", "boss"], {"man": "neutral", "boss": "mad"}, "the man calmly keeps drawing letters in the dirt while the shop owner yells"),
   S("writing", "face", ["man"], {"man": "neutral"}, "the man lowers his eyes and keeps writing")], keys=["writing"]),
 B("I pushed to the front to see.", SQUARE, [
   S(0, "medium", ["me", "max", "boss"], {"me": "worried", "max": "confused", "boss": "neutral"}, "the kid squeezes between Max and the shop owner to look at the ground"),
   S("see", "wide", ["me", "man", "woman", "boss"], {"me": "worried", "man": "neutral", "woman": "scared", "boss": "neutral"}, "the kid steps to the front and looks down with the others")], keys=["see"]),
 B("There were names in the dust. One name was the shop owner's.", SQUARE, [
   S(0, "medium", ["boss", "me"], {"boss": "shock", "me": "confused"}, "the shop owner reads the name in the dirt and his face goes pale"),
   S("owner's", "face", ["boss"], {"boss": "shock"}, "the shop owner drops his jaw and stares at the ground")], keys=["owner's"]),
 B("The next name was Max's. Then one was mine.", SQUARE, [
   S(0, "medium", ["max", "me"], {"max": "shock", "me": "shock"}, "Max reads his own name in the dirt and Freezes"),
   S("mine", "face", ["me"], {"me": "shock"}, "the kid sees his own name written in the dust and turns red")], keys=["mine"]),
 B("I felt my face burn. How did he know?", SQUARE, [
   S(0, "face", ["me"], {"me": "shock"}, "the kid touches his hot cheek and stares at the name in the dirt"),
   S("know", "medium", ["man", "me"], {"man": "neutral", "me": "scared"}, "the man stays calm on his knees while the kid steps back")], keys=["know"]),
 B("Then the man stood up and looked at every one of us.", SQUARE, [
   S(0, "wide", ["man", "boss", "max", "troy", "me", "woman"], {"man": "determined", "boss": "scared", "max": "scared", "troy": "scared", "me": "scared", "woman": "scared"}, "the man stands up in the middle of the square and looks across the whole crowd"),
   S("us", "medium", ["man"], {"man": "determined"}, "the man looks straight at the crowd with steady eyes")], keys=["us"]),
 B("Whoever has never done wrong, let him throw the first stone.", SQUARE, [
   S(0, "medium", ["man", "boss", "max"], {"man": "determined", "boss": "scared", "max": "scared"}, "the man speaks quietly while the shop owner and Max lower their rocks", ["rock"]),
   S("stone", "face", ["man"], {"man": "stare"}, "the man looks at the crowd and waits")], keys=["stone"]),
 B("Nobody moved. Nobody spoke.", SQUARE, [
   S(0, "wide", ["boss", "max", "troy", "me", "man"], {"boss": "scared", "max": "scared", "troy": "scared", "me": "worried", "man": "neutral"}, "the whole square stands frozen with rocks in their hands", ["rock"]),
   S("spoke", "face", ["max"], {"max": "scared"}, "Max stares at the ground without blinking", ["rock"])], keys=["spoke"]),
 B("The shop owner stared at his rock. His hand started to shake.", SQUARE, [
   S(0, "medium", ["boss"], {"boss": "scared"}, "the shop owner holds his rock in both hands and his arms tremble", ["rock"]),
   S("shake", "face", ["boss"], {"boss": "sad"}, "the shop owner looks up at the man and then away", ["rock"])], keys=["shake"]),
 B("He bent down and set it on the ground.", SQUARE, [
   S(0, "medium", ["boss", "me"], {"boss": "sad", "me": "worried"}, "the shop owner slowly bends down and places his rock on the dirt", ["rock"]),
   S("ground", "wide", ["boss", "man", "woman"], {"boss": "sad", "man": "neutral", "woman": "shock"}, "the shop owner steps back from his rock on the ground", ["rock"])], keys=["ground"]),
 B("Max dropped his rock next. He would not look at me.", SQUARE, [
   S(0, "medium", ["max", "me"], {"max": "sad", "me": "sad"}, "Max lets his rock fall from his hand and looks away", ["rock"]),
   S("me", "face", ["max"], {"max": "sad"}, "Max turns his face from the kid")], keys=["me"]),
 B("Then I dropped mine. It landed louder than I expected.", SQUARE, [
   S(0, "medium", ["me"], {"me": "sad"}, "the kid opens his fingers and lets his rock drop", ["rock"]),
   S("expected", "wide", ["me", "man", "woman"], {"me": "sad", "man": "neutral", "woman": "shock"}, "the kid's rock rolls across the dirt and stops by the woman's knee", ["rock"])], keys=["expected"]),
 B("The oldest man in town went first. He turned and walked away.", SQUARE, [
   S(0, "wide", ["marcus", "boss", "max", "troy", "me", "man"], {"marcus": "sad", "boss": "sad", "max": "sad", "troy": "sad", "me": "sad", "man": "neutral"}, "the oldest man in town slowly walks away from the crowd with his head low"),
   S("away", "medium", ["marcus"], {"marcus": "sad"}, "the old man turns his back and walks out of the square")], keys=["away"]),
 B("Then the next one left. Then another.", SQUARE, [
   S(0, "wide", ["boss", "max", "troy", "man", "woman"], {"boss": "sad", "max": "sad", "troy": "sad", "man": "neutral", "woman": "shock"}, "the crowd breaks apart and people walk away in every direction"),
   S("another", "medium", ["troy", "boss"], {"troy": "sad", "boss": "sad"}, "Troy and the shop owner walk off without a word")], keys=["another"]),
 B("Rocks hit the dirt all around the square. Nobody threw a single one.", SQUARE, [
   S(0, "wide", ["boss", "max", "troy", "me", "man", "woman"], {"boss": "sad", "max": "sad", "troy": "sad", "me": "sad", "man": "neutral", "woman": "shock"}, "rocks lie on the ground all over the square while the last people leave", ["rock"]),
   S("one", "medium", ["man", "woman"], {"man": "neutral", "woman": "shock"}, "the woman lifts her head and looks around at the empty square")], keys=["one"]),
 B("I did not leave. I stood behind a cart and watched.", SQUARE, [
   S(0, "medium", ["me"], {"me": "worried"}, "the kid hides behind a wooden cart at the edge of the square and peeks out"),
   S("watched", "wide", ["me", "man", "woman"], {"me": "worried", "man": "neutral", "woman": "sad"}, "the kid watches from behind the cart while the man kneels by the woman")], keys=["watched"]),
 B("The man knelt down and wrote in the dirt again.", SQUARE, [
   S(0, "medium", ["man", "woman"], {"man": "neutral", "woman": "sad"}, "the man kneels beside the woman and writes more letters in the dust"),
   S("again", "face", ["man"], {"man": "neutral"}, "the man keeps writing with a soft smile")], keys=["again"]),
 B("Then he stood up and looked at the woman.", SQUARE, [
   S(0, "wide", ["man", "woman", "me"], {"man": "neutral", "woman": "sad", "me": "worried"}, "the man stands up in front of the kneeling woman and holds out his hand"),
   S("woman", "medium", ["man", "woman"], {"man": "kind" if False else "smile", "woman": "sad"}, "the man looks down at her with kind eyes")], keys=["woman"]),
 B("Where are they? he asked. Did anyone stay to judge you?", SQUARE, [
   S(0, "medium", ["man", "woman"], {"man": "neutral", "woman": "sad"}, "the man gestures at the empty square and then at the woman"),
   S("judge", "face", ["man"], {"man": "neutral"}, "the man waits for her answer")], keys=["judge"]),
 B("She looked around the empty square. No one.", SQUARE, [
   S(0, "wide", ["woman", "man", "me"], {"woman": "sad", "man": "neutral", "me": "worried"}, "the woman turns her head and looks at the empty square behind her"),
   S("one", "face", ["woman"], {"woman": "sad"}, "the woman looks up at the man and shakes her head")], keys=["one"]),
 B("Then neither will I, he said. Go home. And do not do it again.", SQUARE, [
   S(0, "medium", ["man", "woman"], {"man": "smile", "woman": "shock"}, "the man holds out his hand and the woman stares up at him"),
   S("again", "face", ["man"], {"man": "determined"}, "the man nods once and points toward the road")], keys=["again"]),
 B("She stared at him. You do not even know what I did.", SQUARE, [
   S(0, "medium", ["woman", "man"], {"woman": "shock", "man": "smile"}, "the woman gets to her feet and holds her bag tight", ["bag"]),
   S("did", "face", ["woman"], {"woman": "sad"}, "the woman looks at the ground in shame", ["bag"])], keys=["did"]),
 B("I know, he said. Go home to your daughter.", SQUARE, [
   S(0, "medium", ["man", "woman"], {"man": "smile", "woman": "cry"}, "the man picks up her medicine bag and holds it out to her", ["medicine"]),
   S("daughter", "face", ["woman"], {"woman": "cry"}, "the woman takes the bag and tears run down her face", ["medicine"])], keys=["daughter"]),
 B("The woman got up slowly and picked up her bag with the medicine.", SQUARE, [
   S(0, "wide", ["woman", "man", "me"], {"woman": "sad", "man": "smile", "me": "worried"}, "the woman walks across the empty square with her medicine bag", ["medicine"]),
   S("medicine", "medium", ["woman"], {"woman": "sad"}, "the woman holds the medicine close and keeps walking", ["medicine"])], keys=["medicine"]),
 B("She looked back once. The man was already writing in the dirt again.", SQUARE, [
   S(0, "medium", ["woman", "man"], {"woman": "sad", "man": "neutral"}, "the woman stops at the edge of the square and looks back at the man"),
   S("again", "wide", ["woman", "man", "me"], {"woman": "sad", "man": "neutral", "me": "worried"}, "the man kneels in the dirt and writes while the woman walks away")], keys=["again"]),
 B("I ran home. I did not tell anyone what I saw.", STREET, [
   S(0, "wide", ["me"], {"me": "scared"}, "the kid runs out from behind the cart and sprints home through the square"),
   S("saw", "face", ["me"], {"me": "worried"}, "the kid stops at the edge of the square and looks back")], time="day", keys=["saw"]),
 # ---- next morning ----
 B("The next morning, I went back to the square.", STREET, [
   S(0, "wide", ["me"], {"me": "neutral"}, "the kid walks into the quiet square in the morning light"),
   S("square", "medium", ["me"], {"me": "neutral"}, "the kid looks around at the empty square and the marks in the dirt")], time="morning", keys=["square"]),
 B("The man was gone. The dirt was full of footprints.", SQUARE, [
   S(0, "wide", ["me"], {"me": "sad"}, "the kid stands alone in the square and looks at the footprints in the dust"),
   S("footprints", "face", ["me"], {"me": "sad"}, "the kid kneels down and touches the dirt")], time="morning", keys=["footprints"]),
 B("I went to the shop. The shop owner was standing at the counter.", SHOP, [
   S(0, "medium", ["me", "boss"], {"me": "neutral", "boss": "sad"}, "the kid walks into the shop and finds the shop owner staring at the counter"),
   S("counter", "wide", ["me", "boss", "woman"], {"me": "neutral", "boss": "sad", "woman": "nervous"}, "the woman walks into the shop with her head down while the kid watches")], time="morning", keys=["counter"]),
 B("The woman was there too. She had come back.", SHOP, [
   S(0, "medium", ["woman", "boss", "me"], {"woman": "nervous", "boss": "sad", "me": "surprised" if False else "shock"}, "the woman stands in front of the counter holding out a small pouch of coins", ["coin"]),
   S("back", "face", ["woman"], {"woman": "sad"}, "the woman lifts her chin and waits", ["coin"])], time="morning", keys=["back"]),
 B("I will work here until I pay back every coin, she said.", SHOP, [
   S(0, "medium", ["woman", "boss"], {"woman": "determined", "boss": "neutral"}, "the woman sets the coin pouch on the counter and stands tall"),
   S("coin", "face", ["woman"], {"woman": "determined"}, "the woman nods once and waits for his answer")], time="morning", keys=["coin"]),
 B("The shop owner looked at her for a long time.", SHOP, [
   S(0, "medium", ["boss", "woman"], {"boss": "sad", "woman": "nervous"}, "the shop owner stares at the woman and then at the coin pouch"),
   S("time", "face", ["boss"], {"boss": "sad"}, "the shop owner looks down and breathes out slowly")], time="morning", keys=["time"]),
 B("Then he put a loaf of bread in her bag. Start tomorrow.", SHOP, [
   S(0, "medium", ["boss", "woman"], {"boss": "smile", "woman": "shock"}, "the shop owner puts a loaf of bread into her bag and closes her fingers over it", ["bread", "bag"]),
   S("tomorrow", "face", ["woman"], {"woman": "cry"}, "the woman stares at the bread and starts to cry", ["bread"])], time="morning", keys=["tomorrow"]),
 B("I asked him why he changed his mind.", SHOP, [
   S(0, "medium", ["me", "boss"], {"me": "confused", "boss": "sad"}, "the kid walks up to the counter and asks the shop owner"),
   S("mind", "face", ["boss"], {"boss": "sad"}, "the shop owner looks at the door and thinks")], time="morning", keys=["mind"]),
 B("He said, Because I almost threw that rock.", SHOP, [
   S(0, "medium", ["boss", "me"], {"boss": "sad", "me": "sad"}, "the shop owner shakes his head and looks at his own hands"),
   S("rock", "face", ["boss"], {"boss": "sad"}, "the shop owner closes his hand like he is holding a rock")], time="morning", keys=["rock"]),
 B("And because somebody wrote my name in the dirt.", SHOP, [
   S(0, "medium", ["boss", "woman", "me"], {"boss": "smile", "woman": "smile", "me": "neutral"}, "the shop owner smiles at the woman and then at the kid"),
   S("dirt", "face", ["boss"], {"boss": "smile"}, "the shop owner nods slowly")], time="morning", keys=["dirt"]),
 B("I never saw the man again. Nobody even knew his name.", SHOP, [
   S(0, "medium", ["me", "boss", "woman"], {"me": "sad", "boss": "neutral", "woman": "smile"}, "the kid looks out the shop window at the square and the empty road"),
   S("name", "face", ["me"], {"me": "sad"}, "the kid shrugs and looks back at the others")], time="morning", keys=["name"]),
 B("But I never forgot what he did.", SHOP, [
   S(0, "face", ["me"], {"me": "smile"}, "the kid touches his chest and smiles"),
   S("did", "medium", ["me", "woman"], {"me": "smile", "woman": "smile"}, "the woman puts bread on the shelf and waves at the kid")], time="morning", keys=["did"]),
 B("He did not tell us we were wrong. He made us see it ourselves.", SHOP, [
   S(0, "medium", ["me", "boss", "woman"], {"me": "determined", "boss": "neutral", "woman": "neutral"}, "the kid looks at the shop owner wiping the counter and the woman stacking bread", ["bread"]),
   S("ourselves", "face", ["me"], {"me": "determined"}, "the kid nods to himself")], time="morning", keys=["ourselves"]),
 B("He did not have a rock in his hand. He had something better.", SHOP, [
   S(0, "medium", ["me", "boss"], {"me": "smile", "boss": "smile"}, "the kid holds up his empty hands and the shop owner smiles"),
   S("better", "face", ["me"], {"me": "smile"}, "the kid opens his empty hand to the camera")], time="morning", keys=["better"]),
 B("A second chance.", SHOP, [
   S(0, "face", ["woman"], {"woman": "smile"}, "the woman smiles as she puts a loaf of bread on the shelf", ["bread"]),
   S("chance", "wide", ["woman", "boss", "me"], {"woman": "happy", "boss": "smile", "me": "smile"}, "the kid, the shop owner, and the woman stand together in the sunny shop", ["bread"])], time="morning", keys=["chance"]),
 B("I stopped picking up rocks after that. Even when everyone else did.", SHOP, [
   S(0, "medium", ["me", "max"], {"me": "determined", "max": "neutral"}, "Max holds out a rock to the kid outside the shop and the kid shakes his head", ["rock"]),
   S("did", "wide", ["me", "max", "boss"], {"me": "determined", "max": "sad", "boss": "smile"}, "the kid pushes the rock back and Max looks down at it", ["rock"])], time="day", keys=["did"]),
 B("Because I know what is written in the dirt when nobody is looking.", SHOP, [
   S(0, "face", ["me"], {"me": "determined"}, "the kid looks straight at the camera and taps his chest"),
   S("looking", "medium", ["me", "boss", "woman"], {"me": "smile", "boss": "smile", "woman": "smile"}, "the kid smiles and looks at the bright square outside the shop")], time="day", keys=["looking"]),
 B("Then neither will I. Those were the best words I ever heard.", SHOP, [
   S(0, "medium", ["me", "woman"], {"me": "smile", "woman": "smile"}, "the kid watches the woman laugh with her bag of bread and medicine", ["bread"]),
   S("heard", "face", ["me"], {"me": "smile"}, "the kid closes his eyes and remembers the quiet square")], time="day", keys=["heard"]),
 B("Would you have thrown the first stone?", SHOP, [
   S(0, "medium", ["me", "max"], {"me": "neutral", "max": "neutral"}, "the kid stands in front of the shop and looks straight at the camera", ["rock"]),
   S("stone", "face", ["me"], {"me": "smirk"}, "the kid raises his eyebrows and waits", ["rock"])], time="day", keys=["stone"]),
]

story = {
  "title": "The Crowd 🪨",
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
  "seed": 9533,
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "make": {
    "rock": [
      {"shape": "ball", "color": "#8f8a84", "size": 0.55, "at": [0, 0.4, 0]},
      {"shape": "ball", "color": "#77726c", "size": 0.3, "at": [0.18, 0.55, 0.12]},
    ],
    "coin": [
      {"shape": "ball", "color": "#f2c94c", "size": 0.5, "at": [0, 0.35, 0]},
      {"shape": "ball", "color": "#e0b23a", "size": 0.28, "at": [0, 0.35, 0.25]},
    ],
    "medicine": [
      {"shape": "box", "color": "#c98a4a", "w": 0.9, "h": 1.1, "d": 0.45, "at": [0, 0.6, 0]},
      {"shape": "ball", "color": "#e8eef2", "size": 0.42, "at": [-0.2, 1.32, 0]},
      {"shape": "ball", "color": "#d9534a", "size": 0.42, "at": [0.22, 1.32, 0]},
    ],
    "bag": [
      {"shape": "box", "color": "#b8a078", "w": 1.0, "h": 1.0, "d": 0.5, "at": [0, 0.6, 0]},
      {"shape": "box", "color": "#6b4a2a", "w": 0.3, "h": 0.45, "d": 0.2, "at": [0, 1.3, 0]},
    ],
    "bread": [
      {"shape": "egg", "color": "#c98a4a", "size": 0.95, "at": [0, 0.6, 0]},
      {"shape": "egg", "color": "#e0b070", "size": 0.7, "at": [0.35, 0.5, 0.1]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "kid", "why": "the twelve-year-old who holds a rock in the crowd and tells the story", "personality": "kind"},
    {"name": "man", "preset": "teacher", "why": "the quiet stranger who kneels and writes in the dirt and stops the crowd", "personality": "calm"},
    {"name": "woman", "preset": "mom", "why": "the woman caught taking money for her sick daughter", "personality": "kind"},
    {"name": "boss", "preset": "businessman", "why": "the shop owner who accuses the woman and picks up the first rock", "personality": "mean"},
    {"name": "max", "preset": "drip teen", "why": "the kid's friend who pushes him to throw a rock", "personality": "sly"},
    {"name": "troy", "preset": "track kid", "role": "worker", "why": "a man in the crowd who shouts for the woman to be stoned", "personality": "brave"},
    {"name": "marcus", "preset": "grandpa", "role": "elder", "why": "the oldest man in town who is the first to drop his rock and walk away", "personality": "calm"},
  ],
  "places": [
    {"name": SQUARE, "build": "world:plaza", "theme": "sunny", "seed": 3101},
    {"name": SHOP, "build": "city:store", "seed": 3211},
    {"name": STREET, "build": "city:street", "seed": 3319},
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
