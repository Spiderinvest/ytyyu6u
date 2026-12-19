#!/usr/bin/env python3
# Builds project6/story.json for BloxTales Short "The Tree".
# Plain Roblox story: a short, hated tax collector climbs a tree to see the one man everyone loves.
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'project6', 'story.json')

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

MARKET = "the market"; ROAD = "the road"; HOUSE = "my house"

beats = [
 # ---- hook ----
 B("I was the most hated man in town. So I climbed a tree to see him.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the short tax collector in a purple suit stands alone in the market and looks at the camera with a sad face"),
   S("tree", "wide", ["me", "max", "june", "troy"], {"me": "determined", "max": "mad", "june": "mad", "troy": "mad"}, "the short tax collector looks up at the tall tree beside the market while people glare at him", ["tree"])], keys=["tree"]),
 B("My name is not important. Everyone just called me the tax man.", MARKET, [
   S(0, "medium", ["me", "june"], {"me": "neutral", "june": "mad"}, "the tax collector walks past the baker's stall while she crosses her arms", ["coin"]),
   S("tax", "face", ["me"], {"me": "sad"}, "the tax collector looks down at the coin in his hand")], keys=["tax"]),
 B("I collected money for the city. People paid me, and they hated it.", MARKET, [
   S(0, "medium", ["me", "marcus"], {"me": "neutral", "marcus": "mad"}, "the tax collector holds out his hand for coins while a shopkeeper drops them in", ["coin"]),
   S("hated", "face", ["marcus"], {"marcus": "mad"}, "the shopkeeper scowls and turns away")], keys=["hated"]),
 B("I was rich. I had a big house, new shoes, and no friends.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the tax collector shows off his shiny new shoes and his heavy coin bag", ["coin bag"]),
   S("friends", "wide", ["me", "max", "troy"], {"me": "sad", "max": "angry", "troy": "mad"}, "the tax collector stands alone in the market while the kids walk away from him")], keys=["friends"]),
 B("Every morning I walked through the market and people turned their backs.", MARKET, [
   S(0, "wide", ["me", "june", "marcus", "max"], {"me": "neutral", "june": "mad", "marcus": "mad", "max": "angry"}, "the tax collector walks down the market street and every person turns their back to him"),
   S("backs", "face", ["me"], {"me": "sad"}, "the tax collector stops and looks at the backs of the crowd")], time="morning", keys=["backs"]),
 B("Here he comes, they whispered. The little thief.", MARKET, [
   S(0, "medium", ["june", "marcus", "me"], {"june": "mad", "marcus": "mad", "me": "sad"}, "the baker and the shopkeeper whisper to each other while the tax collector walks past"),
   S("thief", "face", ["marcus"], {"marcus": "angry"}, "the shopkeeper points at the tax collector and frowns")], time="morning", keys=["thief"]),
 B("I was short. They laughed at that too.", MARKET, [
   S(0, "medium", ["me", "max"], {"me": "sad", "max": "laugh"}, "the tax collector glares up at Max while Max laughs down at him"),
   S("too", "face", ["me"], {"me": "mad"}, "the tax collector folds his arms and looks up")], time="morning", keys=["too"]),
 B("Hey, shorty! Can you even see over the counter?", MARKET, [
   S(0, "medium", ["max", "troy", "me"], {"max": "laugh", "troy": "laugh", "me": "mad"}, "Max and Troy point down at the tax collector and laugh"),
   S("counter", "face", ["max"], {"max": "grin"}, "Max holds his hand above the tax collector's head and grins")], time="morning", keys=["counter"]),
 B("I told myself I did not care. I counted my coins and kept walking.", MARKET, [
   S(0, "medium", ["me"], {"me": "sad"}, "the tax collector pulls out his coin bag and counts the gold coins in his hand", ["coin bag"]),
   S("walking", "wide", ["me"], {"me": "determined"}, "the tax collector walks alone down the market street with his head high")], time="morning", keys=["walking"]),
 B("Then one day, the whole town started running in the same direction.", MARKET, [
   S(0, "wide", ["june", "marcus", "max", "troy", "me"], {"june": "happy", "marcus": "happy", "max": "happy", "troy": "happy", "me": "confused"}, "the whole market runs down the street in one direction while the tax collector watches"),
   S("direction", "medium", ["me"], {"me": "confused"}, "the tax collector stands still as people rush past him")], keys=["direction"]),
 B("He's here! a kid shouted. The teacher is coming through town!", MARKET, [
   S(0, "medium", ["troy", "max", "me"], {"troy": "shout", "max": "happy", "me": "confused"}, "Troy runs past shouting and waving while Max runs behind him"),
   S("town", "wide", ["troy", "max", "june", "me"], {"troy": "shout", "max": "happy", "june": "happy", "me": "confused"}, "the crowd runs toward the town gate cheering")], keys=["town"]),
 B("I had heard about him. People said he talked to everyone.", MARKET, [
   S(0, "medium", ["me", "june"], {"me": "neutral", "june": "happy"}, "the tax collector stops the baker and asks her a question while she smiles"),
   S("everyone", "face", ["me"], {"me": "worried"}, "the tax collector looks down the road and thinks")], keys=["everyone"]),
 B("Rich people. Poor people. People like me.", MARKET, [
   S(0, "wide", ["me", "june", "marcus", "max"], {"me": "neutral", "june": "happy", "marcus": "happy", "max": "happy"}, "the tax collector watches the whole town hurry toward the road"),
   S("me", "face", ["me"], {"me": "sad"}, "the tax collector points at himself and looks down")], keys=["me"]),
 B("I wanted to see him. Just once.", MARKET, [
   S(0, "medium", ["me"], {"me": "determined"}, "the tax collector tucks his coin bag away and starts walking after the crowd", ["coin bag"]),
   S("once", "face", ["me"], {"me": "determined"}, "the tax collector lifts his chin and nods")], keys=["once"]),
 B("I ran to the road and tried to push through the crowd.", MARKET, [
   S(0, "wide", ["me", "max", "june", "marcus"], {"me": "determined", "max": "mad", "june": "mad", "marcus": "mad"}, "the tax collector pushes into the crowd on the road while people block him"),
   S("crowd", "medium", ["me", "max"], {"me": "sweat", "max": "mad"}, "the tax collector squeezes between shoulders and gets pushed back")], keys=["crowd"]),
 B("Nobody moved. Nobody let me in.", MARKET, [
   S(0, "wide", ["me", "max", "troy", "june", "marcus"], {"me": "sad", "max": "angry", "troy": "mad", "june": "mad", "marcus": "mad"}, "the crowd stands shoulder to shoulder and blocks the tax collector from the road"),
   S("in", "face", ["me"], {"me": "sad"}, "the tax collector bumps into a wall of backs and stops")], keys=["in"]),
 B("Max stepped in front of me. We don't want you here.", MARKET, [
   S(0, "medium", ["max", "me"], {"max": "angry", "me": "sad"}, "Max steps in front of the tax collector and folds his arms"),
   S("here", "face", ["max"], {"max": "mad"}, "Max points back the way the tax collector came")], keys=["here"]),
 B("I stood on my toes. I still could not see over the shoulders.", MARKET, [
   S(0, "medium", ["me", "max"], {"me": "worried", "max": "neutral"}, "the tax collector stretches up on his toes behind Max and still cannot see"),
   S("shoulders", "face", ["me"], {"me": "sad"}, "the tax collector drops back down and sighs")], keys=["shoulders"]),
 # ---- the tree ----
 B("Then I saw it. A tall tree beside the road.", ROAD, [
   S(0, "wide", ["me", "max", "june", "troy", "marcus"], {"me": "shock", "max": "happy", "june": "happy", "troy": "happy", "marcus": "happy"}, "the tax collector looks up at a tall tree beside the road while the crowd waits below", ["tree"]),
   S("road", "medium", ["me"], {"me": "determined"}, "the tax collector looks up at the tall tree and smiles", ["tree"])], keys=["tree"]),
 B("If I could not get through the crowd, I could go above it.", ROAD, [
   S(0, "medium", ["me", "max"], {"me": "determined", "max": "neutral"}, "the tax collector points up at the branches and then at the crowd", ["tree"]),
   S("above", "face", ["me"], {"me": "smirk"}, "the tax collector grins up at the tree")], keys=["above"]),
 B("I climbed up the trunk and sat on a branch.", ROAD, [
   S(0, "wide", ["me"], {"me": "sweat"}, "the tax collector hugs the trunk of the tall tree and hauls himself up", ["tree"]),
   S("branch", "medium", ["me"], {"me": "determined"}, "the tax collector pulls himself onto a thick branch and looks down", ["tree"])], keys=["branch"]),
 B("I could see everything from up there. The crowd, the road, and him.", ROAD, [
   S(0, "wide", ["me", "tree", "max", "june", "troy", "marcus", "man"], {"me": "happy", "max": "happy", "june": "happy", "troy": "happy", "marcus": "happy", "man": "smile"}, "the tax collector looks down from the tree at the crowd and the kind teacher walking up the road", ["tree"]),
   S("him", "medium", ["man", "june", "troy"], {"man": "smile", "june": "happy", "troy": "happy"}, "the teacher walks slowly up the road greeting the crowd")], keys=["him"]),
 B("He was walking slowly and talking to people as he came.", ROAD, [
   S(0, "wide", ["man", "marcus", "june", "max"], {"man": "smile", "marcus": "happy", "june": "happy", "max": "happy"}, "the teacher stops to talk with the shopkeeper and the baker while the crowd smiles"),
   S("came", "medium", ["man"], {"man": "smile"}, "the teacher pats the shopkeeper's shoulder and keeps walking")], keys=["came"]),
 B("He stopped to help an old man pick up his bread.", ROAD, [
   S(0, "medium", ["man", "marcus"], {"man": "smile", "marcus": "happy"}, "the teacher bends down and helps the shopkeeper pick up a loaf of bread", ["bread"]),
   S("bread", "wide", ["man", "marcus", "me"], {"man": "smile", "marcus": "happy", "me": "happy"}, "the teacher hands the bread back and the crowd smiles up at him", ["bread"])], keys=["bread"]),
 B("He laughed with the kids. He put a hand on a man's shoulder.", ROAD, [
   S(0, "medium", ["man", "troy", "max"], {"man": "laugh", "troy": "happy", "max": "happy"}, "the teacher laughs with Max and Troy and puts a hand on Max's shoulder"),
   S("shoulder", "wide", ["man", "max", "june", "me"], {"man": "smile", "max": "smile", "june": "smile", "me": "sad"}, "the crowd follows the teacher while the tax collector watches from the tree")], keys=["shoulder"]),
 B("Everyone wanted a piece of him. And he gave it.", ROAD, [
   S(0, "wide", ["man", "june", "troy", "marcus", "max"], {"man": "happy", "june": "happy", "troy": "happy", "marcus": "happy", "max": "happy"}, "the whole crowd presses around the teacher and he greets each one"),
   S("gave", "medium", ["man"], {"man": "smile"}, "the teacher puts a hand on a child's head and smiles")], keys=["gave"]),
 B("Then he looked up. Right at me.", ROAD, [
   S(0, "medium", ["man", "me"], {"man": "neutral", "me": "shock"}, "the teacher stops under the tree and looks up into the branches at the tax collector", ["tree"]),
   S("me", "face", ["man"], {"man": "smile"}, "the teacher smiles straight up at the tax collector", ["tree"])], keys=["me"]),
 B("I froze. I thought he was going to tell me to get down.", ROAD, [
   S(0, "face", ["me"], {"me": "scared"}, "the tax collector clings to the branch with wide eyes", ["tree"]),
   S("down", "medium", ["me", "man"], {"me": "scared", "man": "smile"}, "the tax collector grips the branch while the teacher waits below", ["tree"])], keys=["down"]),
 B("Come down, he said. I know he said my name.", ROAD, [
   S(0, "medium", ["man", "me"], {"man": "smile", "me": "shock"}, "the teacher holds out a hand and calls up to the tax collector", ["tree"]),
   S("name", "face", ["me"], {"me": "shock"}, "the tax collector puts a hand on his chest and stares down", ["tree"])], keys=["name"]),
 B("He said my name. I had never told him my name.", ROAD, [
   S(0, "face", ["me"], {"me": "shock"}, "the tax collector mouths his own name in surprise", ["tree"]),
   S("name", "wide", ["me", "man", "max", "june", "troy"], {"me": "shock", "man": "smile", "max": "shock", "june": "shock", "troy": "shock"}, "the whole crowd looks up at the tax collector in the tree", ["tree"])], keys=["name"]),
 B("The whole crowd went quiet.", ROAD, [
   S(0, "wide", ["man", "max", "june", "troy", "marcus", "me"], {"man": "smile", "max": "shock", "june": "shock", "troy": "shock", "marcus": "shock", "me": "shock"}, "the crowd stands still and stares up at the tax collector in the tree", ["tree"]),
   S("quiet", "face", ["max"], {"max": "shock"}, "Max looks up with his mouth open")], keys=["quiet"]),
 B("Nobody called me by my name. They called me the tax man.", ROAD, [
   S(0, "face", ["me"], {"me": "sad"}, "the tax collector looks down at the crowd with wet eyes", ["tree"]),
   S("man", "medium", ["me", "max"], {"me": "sad", "max": "sad"}, "the tax collector looks at Max, who looks down at the ground", ["tree"])], keys=["man"]),
 B("I climbed down so fast I almost fell.", ROAD, [
   S(0, "wide", ["me", "man"], {"me": "sweat", "man": "smile"}, "the tax collector scrambles down the trunk of the tall tree and nearly slips", ["tree"]),
   S("fell", "medium", ["me", "max"], {"me": "shock", "max": "worried"}, "Max reaches out to steady the tax collector as he jumps down")], keys=["fell"]),
 B("My fancy shoes hit the dust. I did not even care.", ROAD, [
   S(0, "medium", ["me"], {"me": "happy"}, "the tax collector lands in the dust and looks down at his dusty shoes"),
   S("care", "face", ["me"], {"me": "smile"}, "the tax collector shrugs at his dirty shoes and looks up")], keys=["care"]),
 B("He was standing under the tree, smiling at me.", ROAD, [
   S(0, "medium", ["man", "me"], {"man": "smile", "me": "worried"}, "the teacher waits under the tree and smiles at the tax collector", ["tree"]),
   S("me", "face", ["man"], {"man": "smile"}, "the teacher nods at the tax collector")], keys=["me"]),
 B("I'm coming to your house today, he said.", ROAD, [
   S(0, "medium", ["man", "me"], {"man": "happy", "me": "shock"}, "the teacher points toward the tax collector's house and smiles"),
   S("today", "wide", ["man", "me", "max", "june", "troy", "marcus"], {"man": "smile", "me": "shock", "max": "shock", "june": "shock", "troy": "shock", "marcus": "shock"}, "the whole crowd stares at the teacher in shock")], keys=["today"]),
 B("The crowd gasped. Max's mouth fell open.", ROAD, [
   S(0, "wide", ["max", "june", "troy", "marcus"], {"max": "shock", "june": "shock", "troy": "shock", "marcus": "shock"}, "the crowd gasps and Max's jaw drops"),
   S("open", "face", ["max"], {"max": "shock"}, "Max points at the tax collector and then at the teacher")], keys=["open"]),
 B("He's going to a thief's house? someone said.", ROAD, [
   S(0, "medium", ["june", "marcus"], {"june": "confused", "marcus": "confused"}, "the baker and the shopkeeper lean their heads together and whisper"),
   S("house", "face", ["marcus"], {"marcus": "mad"}, "the shopkeeper shakes his head and points at the tax collector")], keys=["house"]),
 B("I did not understand it either. But I ran home ahead of him.", ROAD, [
   S(0, "medium", ["me"], {"me": "confused"}, "the tax collector looks at the teacher, then turns and runs toward home"),
   S("him", "wide", ["me", "man", "max"], {"me": "determined", "man": "smile", "max": "confused"}, "the tax collector runs down the road while the teacher follows with the crowd")], keys=["him"]),
 # ---- house ----
 B("I opened my big house and let him in.", HOUSE, [
   S(0, "wide", ["me", "man"], {"me": "nervous", "man": "smile"}, "the tax collector opens the big front door of his house and the teacher steps inside"),
   S("in", "medium", ["me", "man"], {"me": "nervous", "man": "smile"}, "the teacher walks into the big living room and looks around")], keys=["in"]),
 B("The neighbors stood outside and watched.", HOUSE, [
   S(0, "wide", ["max", "june", "troy", "marcus", "me", "man"], {"max": "confused", "june": "confused", "troy": "confused", "marcus": "mad", "me": "nervous", "man": "smile"}, "the neighbors crowd around the windows and stare inside at the teacher and the tax collector"),
   S("watched", "medium", ["max", "marcus"], {"max": "confused", "marcus": "mad"}, "Max and the shopkeeper peer through the window")], keys=["watched"]),
 B("They could not believe he would sit at my table.", HOUSE, [
   S(0, "wide", ["man", "me", "max", "june", "marcus"], {"man": "smile", "me": "happy", "max": "shock", "june": "shock", "marcus": "mad"}, "the teacher sits down at the tax collector's table while the neighbors watch through the window", ["table"]),
   S("table", "medium", ["man", "me"], {"man": "smile", "me": "happy"}, "the teacher takes a seat and the tax collector sits across from him", ["table"])], keys=["table"]),
 B("I did not care. I made tea. I brought out my best bread.", HOUSE, [
   S(0, "medium", ["me", "man"], {"me": "happy", "man": "smile"}, "the tax collector hurries around the table with a tray of tea and warm bread", ["bread"]),
   S("bread", "wide", ["me", "man"], {"me": "happy", "man": "smile"}, "the tax collector sets the best bread on the table and sits down", ["bread", "table"])], keys=["bread"]),
 B("Then I stood up and said something I never thought I would say.", HOUSE, [
   S(0, "medium", ["me", "man"], {"me": "determined", "man": "neutral"}, "the tax collector stands up beside the table while the teacher looks up at him"),
   S("say", "face", ["me"], {"me": "nervous"}, "the tax collector takes a breath and looks at the teacher")], keys=["say"]),
 B("I have been taking too much from people. I am sorry.", HOUSE, [
   S(0, "medium", ["me", "man"], {"me": "sad", "man": "smile"}, "the tax collector puts his hand on his chest and bows his head", ["coin bag"]),
   S("sorry", "face", ["me"], {"me": "sad"}, "the tax collector looks up with sorry eyes")], keys=["sorry"]),
 B("I will give half of everything I own to the poor.", HOUSE, [
   S(0, "medium", ["me", "man"], {"me": "determined", "man": "smile"}, "the tax collector holds up his heavy coin bag and pushes it across the table", ["coin bag"]),
   S("poor", "wide", ["me", "man", "max", "june", "marcus"], {"me": "determined", "man": "smile", "max": "shock", "june": "shock", "marcus": "shock"}, "the neighbors outside press their faces to the window in shock", ["coin bag"])], keys=["poor"]),
 B("And if I cheated anyone, I will pay them back four times.", HOUSE, [
   S(0, "medium", ["me", "man"], {"me": "determined", "man": "happy"}, "the tax collector holds up four fingers and then points at the shopkeeper outside", ["coin bag"]),
   S("times", "wide", ["me", "man", "marcus", "max"], {"me": "determined", "man": "happy", "marcus": "shock", "max": "shock"}, "the shopkeeper outside the window grabs Max's arm in shock", ["coin bag"])], keys=["times"]),
 B("The whole house went quiet.", HOUSE, [
   S(0, "wide", ["me", "man", "max", "june", "marcus"], {"me": "nervous", "man": "smile", "max": "shock", "june": "shock", "marcus": "shock"}, "the teacher and the neighbors all stare at the tax collector in silence"),
   S("quiet", "face", ["man"], {"man": "smile"}, "the teacher smiles and nods slowly")], keys=["quiet"]),
 B("The man smiled and said, Today, something good came to this house.", HOUSE, [
   S(0, "medium", ["man", "me"], {"man": "happy", "me": "worried"}, "the teacher reaches across the table and takes the tax collector's hand"),
   S("house", "wide", ["man", "me", "max", "june", "marcus"], {"man": "happy", "me": "smile", "max": "smile", "june": "smile", "marcus": "smile"}, "the neighbors outside begin to smile too")], keys=["house"]),
 B("Max was at the door. He had followed us. He did not look angry anymore.", HOUSE, [
   S(0, "medium", ["max", "me"], {"max": "sad", "me": "nervous"}, "Max stands in the open doorway of the house and looks at the tax collector"),
   S("angry", "face", ["max"], {"max": "sad"}, "Max shakes his head and softens")], keys=["angry"]),
 B("He looked at me like I was a person for the first time.", HOUSE, [
   S(0, "medium", ["max", "me"], {"max": "smile", "me": "sad"}, "Max walks up to the table and looks the tax collector in the eye"),
   S("time", "face", ["max"], {"max": "smile"}, "Max gives a small smile and nods")], keys=["time"]),
 B("You're giving it all back? he asked.", HOUSE, [
   S(0, "medium", ["max", "me"], {"max": "shock", "me": "smile"}, "Max points at the coin bag on the table and asks in surprise", ["coin bag"]),
   S("back", "face", ["max"], {"max": "shock"}, "Max looks from the bag to the tax collector")], keys=["back"]),
 B("Not all of it, I said. But I'm starting today.", HOUSE, [
   S(0, "medium", ["me", "man", "max"], {"me": "smile", "man": "smile", "max": "smile"}, "the tax collector smiles at Max and the teacher and pushes the coin bag toward the door", ["coin bag"]),
   S("today", "face", ["me"], {"me": "happy"}, "the tax collector nods and laughs a little")], keys=["today"]),
 B("The next morning, I walked to Max's house with a bag of coins.", HOUSE, [
   S(0, "wide", ["me", "max"], {"me": "smile", "max": "smile"}, "the tax collector walks up to Max's front door carrying a heavy bag of coins in the morning light", ["coin bag"]),
   S("coins", "medium", ["me", "max"], {"me": "smile", "max": "happy"}, "the tax collector holds out the heavy bag to Max", ["coin bag"])], time="morning", keys=["coins"]),
 B("I gave him back every coin I had taken from his mom's shop.", HOUSE, [
   S(0, "medium", ["me", "max", "june"], {"me": "determined", "max": "happy", "june": "happy"}, "the tax collector pours a pile of gold coins onto the table in front of Max and the baker", ["coin", "coin bag"]),
   S("shop", "face", ["max"], {"max": "shock"}, "Max stares at the pile of coins with wide eyes")], time="morning", keys=["shop"]),
 B("Four times over, just like I said.", HOUSE, [
   S(0, "medium", ["me", "max"], {"me": "smile", "max": "happy"}, "the tax collector adds four more coins to each pile while Max counts", ["coin"]),
   S("said", "face", ["me"], {"me": "smile"}, "the tax collector nods at Max")], time="morning", keys=["said"]),
 B("He stared at the bag. You really meant it.", HOUSE, [
   S(0, "medium", ["max", "me"], {"max": "shock", "me": "smile"}, "Max holds up a handful of coins and looks at the tax collector"),
   S("it", "face", ["max"], {"max": "smile"}, "Max smiles and shakes his head in disbelief")], time="morning", keys=["it"]),
 B("I did, I said. I think I finally see myself.", HOUSE, [
   S(0, "medium", ["me", "max"], {"me": "happy", "max": "smile"}, "the tax collector holds out his hand to Max"),
   S("myself", "face", ["me"], {"me": "happy"}, "the tax collector smiles and touches his chest")], time="morning", keys=["myself"]),
 B("Later that week, I walked through the market again.", MARKET, [
   S(0, "wide", ["me", "max", "june", "marcus", "troy"], {"me": "nervous", "max": "smile", "june": "smile", "marcus": "smile", "troy": "smile"}, "the tax collector walks into the market and people turn to look at him"),
   S("again", "medium", ["me"], {"me": "nervous"}, "the tax collector takes a deep breath and keeps walking")], keys=["again"]),
 B("People still stared. But this time, the baker called my name.", MARKET, [
   S(0, "medium", ["june", "me"], {"june": "happy", "me": "shock"}, "the baker waves from her stall and calls out to the tax collector"),
   S("name", "face", ["me"], {"me": "shock"}, "the tax collector stops and points at himself")], keys=["name"]),
 B("Good morning, she said. And she offered me bread.", MARKET, [
   S(0, "medium", ["june", "me"], {"june": "happy", "me": "smile"}, "the baker holds out a warm loaf of bread to the tax collector", ["bread"]),
   S("bread", "face", ["me"], {"me": "happy"}, "the tax collector takes the bread and smiles", ["bread"])], keys=["bread"]),
 B("I took it. I paid for it. And I said thank you.", MARKET, [
   S(0, "medium", ["me", "june"], {"me": "happy", "june": "happy"}, "the tax collector puts coins on the counter and takes the bread", ["bread", "coin"]),
   S("thank", "wide", ["me", "june", "max", "marcus"], {"me": "happy", "june": "happy", "max": "happy", "marcus": "happy"}, "the baker laughs and the whole market smiles with the tax collector")], keys=["thank"]),
 B("I did not need a tree to see him. He saw me first.", MARKET, [
   S(0, "medium", ["me", "june", "max"], {"me": "smile", "june": "smile", "max": "smile"}, "the tax collector stands in the market with his bread and his friends around him"),
   S("first", "face", ["me"], {"me": "love"}, "the tax collector smiles up at the sky and nods")], keys=["first"]),
 B("Would you have climbed the tree too?", MARKET, [
   S(0, "medium", ["me", "max"], {"me": "neutral", "max": "smile"}, "the tax collector stops in the market and looks straight at the camera", ["bread"]),
   S("too", "face", ["me"], {"me": "smirk"}, "the tax collector raises his eyebrows and waits", ["bread"])], keys=["too"]),
]

story = {
  "title": "The Tree 🌳",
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
  "seed": 9644,
  "pace": "quick plain story beats; the last shot is a quiet plain-text card",
  "make": {
    "tree": [
      {"shape": "box", "color": "#6b4a2a", "w": 1.0, "h": 5.0, "d": 1.0, "at": [0, 2.5, 0]},
      {"shape": "ball", "color": "#3f8f3a", "size": 3.4, "at": [0, 5.8, 0]},
      {"shape": "ball", "color": "#4aa344", "size": 2.4, "at": [-1.5, 5.0, 0.4]},
      {"shape": "ball", "color": "#357f32", "size": 2.4, "at": [1.5, 5.1, -0.3]},
      {"shape": "box", "color": "#5a3d22", "w": 2.2, "h": 0.3, "d": 0.4, "at": [-0.8, 3.7, 0]},
    ],
    "coin bag": [
      {"shape": "egg", "color": "#b8a078", "size": 1.2, "at": [0, 0.75, 0]},
      {"shape": "ball", "color": "#f2c94c", "size": 0.3, "at": [0, 1.45, 0.25]},
    ],
    "coin": [
      {"shape": "ball", "color": "#f2c94c", "size": 0.5, "at": [0, 0.35, 0]},
      {"shape": "ball", "color": "#e0b23a", "size": 0.28, "at": [0, 0.35, 0.25]},
    ],
    "bread": [
      {"shape": "egg", "color": "#c98a4a", "size": 0.95, "at": [0, 0.6, 0]},
      {"shape": "egg", "color": "#e0b070", "size": 0.7, "at": [0.35, 0.5, 0.1]},
    ],
    "table": [
      {"shape": "box", "color": "#8a5a2e", "w": 2.8, "h": 0.22, "d": 1.4, "at": [0, 1.0, 0]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [-1.1, 0.5, 0]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [1.1, 0.5, 0]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [0, 0.5, -0.5]},
      {"shape": "box", "color": "#6e4522", "w": 0.25, "h": 1.0, "d": 0.25, "at": [0, 0.5, 0.5]},
    ],
  },
  "cast": [
    {"name": "me", "preset": "businessman", "why": "the short, rich, hated tax collector who climbs a tree and tells the story", "personality": "sly", "look": {"scale": 0.65, "skin": "#f2c9a1", "top": {"kind": "suit", "color": "#5a3a8a", "tie": "#f2c230"}, "pants": {"kind": "plain", "color": "#2b2338"}, "hair": {"style": "slick", "color": "#2a1e1a"}}},
    {"name": "man", "preset": "teacher", "why": "the kind teacher everyone loves, who stops under the tree and calls the tax collector by name", "personality": "kind"},
    {"name": "max", "preset": "drip teen", "why": "the kid in town who hates the tax man until he pays back his mother's shop", "personality": "sly"},
    {"name": "june", "preset": "cozy girl", "role": "worker", "why": "the baker who gives the tax man a second chance and a loaf of bread", "personality": "cheerful"},
    {"name": "troy", "preset": "track kid", "role": "worker", "why": "the kid in the crowd who shouts that the teacher is coming", "personality": "brave"},
    {"name": "marcus", "preset": "farmer", "role": "worker", "why": "the shopkeeper who lost money to the tax man and gets paid back four times", "personality": "calm"},
  ],
  "places": [
    {"name": MARKET, "build": "world:market", "theme": "sunny", "seed": 4105},
    {"name": ROAD, "build": "city:street", "seed": 4213},
    {"name": HOUSE, "build": "building:house:living", "seed": 4317},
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
